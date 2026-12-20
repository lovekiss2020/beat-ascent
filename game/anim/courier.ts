import { restPose } from "./angles";
import { gatePose, type GatePose } from "./gate-pose";
import { dynamics, tuckPose, type Momentum } from "./kinetics";
import { jointAngles } from "@engine/anim/joint-angles";
import { clipUppercut } from "./uppercut.clip";
import { clipCounter } from "./counter.clip";
import { clipLanding } from "./landing.clip";
import { stride } from "./stride";
import type { Attack } from "./strike";
import { clipShoulder } from "./shoulder.clip";
import { clipCharge } from "./charge.clip";
import { clipZip } from "./zip.clip";
import { clipPlunge } from "./plunge.clip";
import { computeWorldBones, type SkeletonDef } from "@engine/anim/skeleton";
import { defineAnimClip, evalHermite } from "@engine/animation/types";
import parts from "./joints.json";
import { clipSprint } from "./sprint.clip";
import { clipJump } from "./jump.clip";
import { clipClimb } from "./climb.clip";
import { clipSlide } from "./slide.clip";
import { clipDash } from "./dash.clip";
import { clipLeftWall } from "./leftWall.clip";
import { clipRightWall } from "./rightWall.clip";

const clips = {
  zip: defineAnimClip(clipZip),
  plunge: defineAnimClip(clipPlunge),
  run: defineAnimClip(clipSprint),
  jump: defineAnimClip(clipJump),
  up: defineAnimClip(clipClimb),
  down: defineAnimClip(clipSlide),
  dash: defineAnimClip(clipDash),
  left: defineAnimClip(clipLeftWall),
  right: defineAnimClip(clipRightWall),
};
const landing = defineAnimClip(clipLanding);
const upperBody = {
  counter: defineAnimClip(clipCounter),
  uppercut: defineAnimClip(clipUppercut),
  charge: defineAnimClip(clipCharge),
};
const shoulder = defineAnimClip(clipShoulder);
export type Move = keyof typeof clips;
type Part = keyof typeof parts;
const bone = (
  name: Part,
  parent: Part | "",
  ox: number,
  oy: number,
  length: number,
) => ({
  name,
  parent,
  ox,
  oy,
  angle: 0,
  length,
});
const rig: SkeletonDef = {
  clips: {},
  bones: [
    bone("waist", "", 0, 0, 5),
    bone("coat", "waist", 0, -6, 20),
    bone("neck", "coat", 1, -15, 6),
    bone("head", "neck", 0, -5, 28),
    bone("fringe", "head", 0, -26, 15),
    bone("collar", "coat", 0, -19, 10),
    bone("pack", "coat", -15, -10, 19),
    bone("roll", "pack", 0, -9, 9),
    bone("strap", "coat", -7, -18, 15),
    bone("ribbon", "collar", -6, 0, 20),
    bone("mid", "ribbon", -20, 0, 20),
    bone("tail", "mid", -20, 0, 24),
    bone("stream", "collar", -7, 4, 20),
    bone("tip", "stream", -20, 0, 24),
    ...limbs("near", -1),
    ...limbs("far", 1),
  ],
};
function limbs(side: "near" | "far", sign: number) {
  return [
    bone(`${side}Shoulder`, "coat", 4 * sign, -13, 5),
    bone(`${side}Arm`, `${side}Shoulder`, 0, 0, 18),
    bone(`${side}Hand`, `${side}Arm`, 0, 18, 14),
    bone(`${side}Glove`, `${side}Hand`, 0, 14, 10),
    bone(`${side}Thigh`, "", 3 * sign, 1, 19),
    bone(`${side}Shin`, `${side}Thigh`, 0, 19, 20),
    bone(`${side}Knee`, `${side}Shin`, -3, 1, 5),
    bone(`${side}Boot`, `${side}Shin`, 0, 20, 7),
    bone(`${side}Toe`, `${side}Boot`, 5, 0, 10),
  ];
}
const rad = Math.PI / 180;
type Angles = Record<string, number>;
function blend(x: number) {
  const f = Math.max(0, Math.min(1, x));
  return f * f * (3 - 2 * f);
}
function sample(move: Move, t: number) {
  const c = clips[move],
    a = restPose(),
    tick = c.loop ? t % c.duration : (t * c.duration) / 34;
  for (const tr of c.tracks)
    if (tr.kind === "num")
      a[tr.path] =
        evalHermite(tr.keys, Math.max(0, Math.min(c.duration, tick))) *
        (tr.target === "rot" ? rad : 1);
  return a;
}
export function jumpHeight(move: "jump" | "up", u: number) {
  const clip = clips[move];
  const path = clip.tracks.find((tr) => tr.path === "rise");
  return path?.kind === "num"
    ? evalHermite(path.keys, clip.duration * u)
    : 4 * u * (1 - u);
}
function pose(
  move: Move,
  t: number,
  clock: number,
  weight: number,
  scale: number,
  action?: Attack,
  landed = -1,
  momentum?: Momentum,
  gate?: GatePose,
) {
  const a = sample(move, t);
  if (weight < 1 && move !== "run") {
    const run = sample("run", clock);
    for (const [id, angle] of Object.entries(a)) {
      const from = run[id] ?? 0;
      a[id] = from + (angle - from) * weight;
    }
  }
  let sink = momentum ? dynamics(a, move, t, landed, momentum, weight) : 0;
  if (landed >= 0 && landed < landing.duration) {
    for (const tr of landing.tracks)
      if (tr.kind === "num") {
        const v = evalHermite(tr.keys, landed);
        if (tr.target === "y") sink += v;
        else a[tr.path] = (a[tr.path] ?? 0) + v * rad;
      }
  }
  // The same closed arm pose carries through every collision. A separate
  // additive curve only shifts weight into and back out of the braced shoulder.
  if (action) {
    const base =
      action.strikes === 3 ? upperBody.uppercut : upperBody[action.clip];
    for (const tr of base.tracks) {
      if (tr.kind !== "num") continue;
      const v = evalHermite(tr.keys, Math.min(base.duration, action.frame));
      if (tr.target === "y") sink = v * action.mix;
      else {
        const from = a[tr.path] ?? 0;
        a[tr.path] = from + (v * rad - from) * action.mix;
      }
    }
    if (action.strikes === 2) {
      const cross =
        action.mix * Math.sin(Math.PI * Math.min(1, action.frame / 14));
      a.coat += 9 * rad * cross;
      a.head -= 7 * rad * cross;
      a.nearArm -= 18 * rad * cross;
      a.nearHand += 11 * rad * cross;
    }
    if (action.impact !== undefined) {
      const power = (0.22 + action.strength * 0.26) * action.mix;
      for (const tr of shoulder.tracks) {
        if (tr.kind !== "num") continue;
        const shift =
          power *
          evalHermite(tr.keys, Math.min(shoulder.duration, action.impact));
        if (tr.target === "y") sink += shift;
        else a[tr.path] = (a[tr.path] ?? 0) + shift * rad;
      }
    }
  }
  const hips = stride(a, clock, scale, 1 - weight, sink);
  if (momentum?.tuck) tuckPose(a, momentum);
  if (gate) gatePose(a, gate);
  // Pin each palm to a different point on the sloping cable handle.
  if (move === "zip") {
    const reach = blend(Math.min((t - 2) / 4, (31 - t) / 4));
    const co = Math.cos(a.coat),
      si = Math.sin(a.coat);
    for (const id of ["near", "far"] as const) {
      const z = id === "near" ? -4 : 4;
      const dx = (z < 0 ? 23 : 13) / scale - (z * co + 13 * si);
      const dy = (z < 0 ? -90 : -88) / scale + 42 + 6 - (z * si - 13 * co);
      const [arm, elbow] = jointAngles(
        18,
        18,
        Math.min(35.96, Math.hypot(dx, dy)),
        Math.atan2(-dx, dy),
        1,
      );
      a[`${id}Arm`] += (arm - a.coat - a[`${id}Arm`]) * reach;
      a[`${id}Hand`] += (elbow - a[`${id}Hand`]) * reach;
    }
  }
  const phase = (clock * Math.PI) / 5;
  const wave = (lag: number) => Math.sin(phase - lag);
  const body = a.coat;
  a.waist = body * 0.46 + 0.04 * wave(1);
  a.coat -= a.waist;
  a.neck = a.head * 0.35;
  a.head -= a.neck;
  a.fringe = (3 * wave(1.6) + 2 * Math.sin(phase * 0.5)) * rad;
  a.pack += 0.035 * wave(0.5);
  a.roll = 0.09 * wave(1.6);
  a.strap = 0.06 * wave(1);
  a.collar = 0.025 * wave(1.1);
  a.mid = a.tail * 0.48 + 0.1 * wave(1.1);
  a.tail = a.tail * 0.52 + 0.18 * wave(2.5);
  a.tip = 0.24 * wave(2.1);
  a.ribbon += 0.06 * wave(0.1);
  for (const side of ["near", "far"] as const) {
    const arm = `${side}Arm` as const,
      s = side + "Shoulder",
      w = `${side}Hand` as const,
      k = `${side}Shin` as const;
    const shoulder = a[arm] * 0.32;
    a[s] = shoulder;
    a[arm] -= shoulder;
    a[side + "Glove"] = -a[w] * 0.09 + 0.04 * wave(0.9);
    a[side + "Knee"] = -a[k] * 0.35;
    a[side + "Toe"] = (a[side + "Toe"] ?? 0) + weight * 0.07 * wave(2);
  }
  return { rot: a, hips };
}
function sampleRig(
  move: Move,
  t: number,
  clock: number,
  scale: number,
  cover: boolean,
  exit: boolean,
  action?: Attack,
  approach = 0,
  landed = -1,
  leap = 0,
  momentum?: Momentum,
  gate?: GatePose,
) {
  const pivoting = move === "left" || move === "right" || leap !== 0;
  const u = (t * 60) / 34;
  const weight = cover
    ? 1
    : approach
      ? blend(approach)
      : move === "run"
        ? 0
        : pivoting
          ? exit
            ? blend((60 - u) / 12)
            : 1
          : blend(
              Math.min((t + 1) / 3, (34 - t) / (move === "plunge" ? 3 : 6)),
            );
  const { rot, hips } = pose(
    approach ? "left" : move,
    approach ? 0 : t,
    clock,
    weight,
    scale,
    action,
    landed,
    momentum,
    gate,
  );
  let hip = hips + (42 - hips) * weight - (rot.sink ?? 0);
  if (gate?.tuck) hip += (38 - hip) * gate.tuck;
  // Airborne feet relax towards the shin, preserving the directed slide toe.
  if (move !== "down")
    for (const id of ["nearBoot", "farBoot"] as const) {
      const curl = Math.min(0, rot[id] + 0.48);
      rot[id] -= curl * 0.83 * weight;
    }
  return { rot, hip };
}

export function courier(
  move: Move,
  t: number,
  clock: number,
  x: number,
  y: number,
  scale: number,
  cover: boolean,
  exit: boolean,
  action?: Attack,
  approach = 0,
  landed = -1,
  leap = 0,
  wideHead = false,
  momentum?: Momentum,
  gate?: GatePose,
) {
  const wall = move === "left" || move === "right";
  const pivoting = wall || leap !== 0;
  const u = (t * 60) / 34;
  const sampled = sampleRig(
    move,
    t,
    clock,
    scale,
    cover,
    exit,
    action,
    approach,
    landed,
    leap,
    momentum,
    gate,
  );
  const { rot } = sampled;
  let { hip } = sampled;
  if (cover) {
    // Keep the raised glove clear of the nose and chin through the idle loop.
    rot.nearShoulder = (rot.nearShoulder ?? 0) + 15 * rad;
    // The laces and paint rotate with the shoe in close-ups.
    rot.nearToe = rot.farToe = 0;
  }
  x += rot.advance ?? 0;
  // One pivot in the tucked pose. Keep the head, chest and scarf full-size.
  const turn = pivoting ? blend((u - 3) / 8) : 1;
  const right = leap > 0 || move === "right";
  const sign = !pivoting || right === turn >= 0.5 ? 1 : -1;
  const side = pivoting ? Math.abs(2 * turn - 1) : 1;
  const yaw = sign * (0.69 + 0.31 * side);
  const profile =
    gate?.tuck && gate.tuck > 0.8
      ? Math.abs(gate.axis) < 0.3
        ? "front"
        : "quarter"
      : pivoting && u >= 3.5 && u < 10.5
        ? Math.abs(u - 6.5) < 1.4
          ? "front"
          : "quarter"
        : undefined;
  const bones = computeWorldBones(rig, rot, { x: 0, y: 0 });
  const footPlant =
    momentum &&
    move === "run" &&
    landed >= 0 &&
    landed < 7 &&
    !action &&
    !momentum.tuck
      ? blend(1 - landed / 7)
      : 0;
  if (move === "down" || approach || leap || footPlant > 0) {
    // Drive the weight of the slide from the lower of the two rigid soles.
    const support = soleHeight(bones);
    hip +=
      (support - hip) *
      (footPlant || (leap ? blend(1 - Math.min(t, 34 - t) / 5) : 1));
  }
  return dress(
    bones,
    x,
    y,
    scale,
    hip,
    wideHead,
    cover,
    wall ||
      move === "jump" ||
      move === "up" ||
      move === "zip" ||
      move === "plunge",
    profile,
    sign,
    side,
    yaw,
  );
}

function soleHeight(bones: ReturnType<typeof computeWorldBones>) {
  return Math.max(
    ...bones
      .filter((b) => b.name.endsWith("Boot"))
      .map((b) => {
        const si = Math.sin(b.angle),
          co = Math.cos(b.angle);
        return (
          b.y +
          Math.max(-6.5 * si + 7.65 * co, 8 * si + 7.65 * co, 15 * si + 5 * co)
        );
      }),
  );
}

function dress(
  bones: ReturnType<typeof computeWorldBones>,
  x: number,
  y: number,
  scale: number,
  hip: number,
  wideHead: boolean,
  closeUp: boolean,
  armsBehind: boolean,
  profile?: "front" | "quarter",
  sign = 1,
  side = 1,
  yaw = 1,
) {
  const ankle = {
    near: bones.find((b) => b.name === "nearBoot")!,
    far: bones.find((b) => b.name === "farBoot")!,
  };
  return bones.map((b) => {
    const id = b.name as Part,
      p =
        wideHead && id === "head"
          ? { ...parts.head, w: 70, h: 60, dx: 42, dy: 54 }
          : wideHead && id === "fringe"
            ? { ...parts.fringe, w: 36, h: 32, dx: 5, dy: 27 }
            : parts[id],
      a = b.angle;
    const dx = p.w / 2 - p.dx,
      dy = p.h / 2 - p.dy,
      c = Math.cos(a),
      s = Math.sin(a);
    const leg = /(Thigh|Knee|Shin|Toe|Boot)$/.test(id);
    const foot = /(Shin|Boot|Toe)$/.test(id);
    const pivot = ankle[id.startsWith("near") ? "near" : "far"];
    const width = p.w * (leg ? 1 : 0.86 + 0.14 * side) * scale;
    return {
      id,
      drawing: id === "head" && profile ? profile : id,
      hidden: id === "fringe" && !!profile,
      layer: armsBehind && p.layer >= 30 ? (p.layer < 32 ? 24 : 25) : p.layer,
      w: width,
      h: p.h * scale,
      x:
        x +
        (leg ? sign : yaw) * (foot ? pivot.x : b.x + c * dx - s * dy) * scale,
      y: y + ((foot ? pivot.y : b.y + s * dx + c * dy) - hip) * scale,
      flip: sign < 0,
      deg: closeUp ? a / rad : Math.round((sign * a) / rad),
    };
  });
}

// Sample the surrounding poses across both ends of the three-second loop.
// Filter joint angles before forward kinematics to keep each attachment on
// its bone. The symmetric weights preserve the strike and landing times.
export function fittingLoop(
  sample: (phase: number) => {
    move: "jump" | "down" | "run";
    tick: number;
    hit?: Attack;
  },
) {
  const duration = 180;
  const poses = new Map<number, ReturnType<typeof sampleRig>>();
  const weights = [1, 4, 8, 12, 14, 12, 8, 4, 1];
  function frame(phase: number) {
    const existing = poses.get(phase);
    if (existing) return existing;
    const { move, tick, hit } = sample(phase);
    const raw = sampleRig(
      move,
      tick,
      phase,
      2.33,
      false,
      false,
      hit,
      0,
      phase - 34,
    );
    poses.set(phase, raw);
    return raw;
  }
  return (
    phase: number,
    x: number,
    y: number,
    zoom: number,
    wideHead: boolean,
  ) => {
    const rot: Angles = {};
    let hip = 0;
    for (const [i, weight] of weights.entries()) {
      const pose = frame((phase + duration + i - 4) % duration);
      hip += (pose.hip * weight) / 64;
      for (const name in pose.rot)
        rot[name] = (rot[name] ?? 0) + ((pose.rot[name] ?? 0) * weight) / 64;
    }
    rot.nearToe = rot.farToe = 0;
    const bones = computeWorldBones(rig, rot, { x: 0, y: 0 });
    // Preserve the airtime of a running stride, but never push a shoe
    // through the podium as the performer drops into the slide.
    const support = soleHeight(bones);
    hip = Math.max(hip, support);
    return dress(
      bones,
      x + (rot.advance ?? 0),
      y,
      zoom,
      hip,
      wideHead,
      true,
      phase < 35,
    );
  };
}
