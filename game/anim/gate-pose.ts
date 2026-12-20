import type { Pose } from "./angles";
import type { gravityFrame } from "../portal";
export type GatePose = ReturnType<typeof gravityFrame>;

const rad = Math.PI / 180;

// The two halves of a forward somersault use the same tuck with opposite
// legs leading. Twist through a front drawing while both soles are airborne.
export function gatePose(a: Pose, gate: GatePose) {
  const { turn, tuck, axis } = gate;
  const exiting = turn > 180;
  if (!tuck) {
    // Run low under the rail, with the pack and loose fabric hanging down.
    a.coat += 5 * rad;
    a.head -= 7 * rad;
    a.pack += 12 * rad;
    a.stream -= 17 * rad;
    a.ribbon -= 14 * rad;
    return;
  }
  const side = axis < 0 ? -1 : 1;
  const q = Math.abs(axis);
  const profile = q * q * (3 - 2 * q);
  const pull = (id: string, target: number) => {
    const old = a[id] ?? 0;
    a[id] = old + (target * rad - old) * tuck;
  };
  pull("coat", 13 * profile);
  pull("head", -7 * profile);
  pull("pack", -18 * profile);
  for (const [limb, lead] of [
    ["near", 1],
    ["far", -1],
  ] as const) {
    const stagger = lead * (exiting ? -1 : 1);
    const spread = stagger * side * (1 - profile);
    pull(limb + "Thigh", (-93 - stagger * 12) * profile - spread * 68);
    pull(limb + "Shin", (125 + stagger * 5) * profile + spread * 114);
    pull(limb + "Boot", -22 * profile - spread * 24);
    pull(limb + "Arm", (-65 + stagger * 11) * profile - spread * 57);
    pull(limb + "Hand", -54 * profile + spread * 82);
  }
  // Keep scarf roots in the airflow rather than winding them around the head.
  const wind = Math.asin(Math.sin(turn * rad));
  a.ribbon -= wind + 0.78 * a.coat * tuck;
  a.stream -= wind + 0.68 * a.coat * tuck;
}
