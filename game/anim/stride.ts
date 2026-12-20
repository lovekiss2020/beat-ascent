import { restPose, type Pose } from "./angles";
import { atIndex } from "../required";
import { jointAngles } from "@engine/anim/joint-angles";
import { AnimClipDefSchema, evalHermite } from "@engine/animation/types";
import { speed } from "../course";
import { clamp, smooth } from "../pieces";
import { clipSprint } from "./sprint.clip";


const { duration, tracks } = AnimClipDefSchema.parse(clipSprint);
const rad = Math.PI / 180;

// Filter the swing through the *loop seam* once. Thigh, shin and boot share
// the same weights so the boot's world angle cannot drift out of phase.
const legs = tracks.filter((tr) => /Thigh|Shin|Boot/.test(tr.path));
function sampleSwing(t: number) {
  const raw = restPose(),
    swing = restPose();
  for (const tr of legs) {
    if (tr.kind !== "num") continue;
    raw[tr.path] = evalHermite(tr.keys, t) * rad;
    let v = 0;
    for (let i = -4; i <= 4; i++)
      v +=
        (5 - Math.abs(i)) * evalHermite(tr.keys, (t + i + duration) % duration);
    swing[tr.path] = (v * rad) / 25;
  }
  return { raw, swing };
}
const cycle = Array.from({ length: duration }, (_, tick) => sampleSwing(tick));

// The boot artwork has its sole 7.65 units below the ankle and the ball
// 8 units forward. During toe-off the ankle travels around the planted ball.
function support(phase: number, hip: number, scale: number) {
  const pitch = 0.23 * smooth(clamp((phase - 4) / 3));
  const c = Math.cos(pitch),
    s = Math.sin(pitch);
  const x = ((3 - phase) * speed) / scale + 8 * (1 - c) + 7.65 * s;
  const y = hip - 1 - 8 * s - 7.65 * c;
  // Use the engine's two-bone solver in the rig's +Y rest frame.
  const [thigh, shin] = jointAngles(
    19,
    20,
    Math.min(38.85, Math.hypot(x, y)),
    Math.atan2(-x, y),
    1,
  );
  return [thigh, shin, pitch - thigh - shin];
}

// Corrections are additive relative to the original sprint. This keeps a
// partially blended landing from applying the action / run blend twice.
export function stride(
  a: Pose,
  clock: number,
  scale: number,
  weight: number,
  sink = 0,
): number {
  const step = duration / 2,
    t = ((clock % duration) + duration) % duration;
  const hip =
    40.6 - sink - 2.45 * Math.cos((clock / step - 0.265) * 2 * Math.PI);
  if (weight <= 0) return hip;
  const { raw, swing } = cycle[t] ?? sampleSwing(t);
  for (const side of ["near", "far"] as const) {
    const j = (t + (side === "near" ? 0 : step)) % duration;
    const phase = j > duration * 0.75 ? j - duration : j;
    const stance = smooth(
      clamp(1 - Math.max(0, -phase / 1.6, (phase - 6) / 2.5)),
    );
    const pin = stance > 0 ? support(phase, hip, scale) : undefined;
    // Tuck the recovering heel while keeping the angle of the sole.
    const tuck = 0.21 * Math.sin(Math.PI * clamp((j - 7) / 12)) ** 2;
    for (const [i, bone] of (["Thigh", "Shin", "Boot"] as const).entries()) {
      const id = `${side}${bone}` as const;
      const target = pin
        ? swing[id] + (atIndex(pin, i) - swing[id]) * stance
        : swing[id];
      a[id] += weight * (target - raw[id] + tuck * (i === 1 ? 1 : -0.5));
    }
    // Let the toes trail the calf during recovery instead of folding into the knee.
    // The first seven stance samples are untouched.
    const release = Math.sin(Math.PI * clamp((j - 6) / 11)) ** 2;
    a[`${side}Boot`] += weight * 0.72 * release;
    a[side + "Toe"] = -0.12 * weight * Math.exp(-(((phase - 7) / 1.85) ** 2));
    const swingPhase = (j * Math.PI) / step;
    a[`${side}Arm`] += weight * 0.115 * Math.cos(swingPhase - 0.18);
    a[`${side}Hand`] -= weight * (0.19 - 0.06 * Math.cos(swingPhase - 0.6));
  }
  return hip;
}
