import { restPose } from "../game/anim/angles";
import assert from "node:assert/strict";
import { AnimClipDefSchema, evalHermite } from "@engine/animation/types";
import { clipSprint } from "../game/anim/sprint.clip";
import { stride } from "../game/anim/stride";
import { speed } from "../game/course";

const { duration, tracks } = AnimClipDefSchema.parse(clipSprint);
const rad = Math.PI / 180;
function angles(clock: number) {
  const pose = restPose();
  for (const tr of tracks)
    if (tr.kind === "num")
      pose[tr.path] = evalHermite(tr.keys, clock % duration) * rad;
  return pose;
}
let rawPeak = 0,
  peak = 0,
  maxSlide = 0,
  maxDepth = 0;
for (const scale of [1, 1.12, 1.42]) {
  for (const side of ["near", "far"] as const) {
    const offset = side === "near" ? 0 : duration / 2;
    let prev = 0,
      base = 0,
      contact = 0;
    for (let j = 0; j <= duration; j++) {
      const tick = j + offset,
        a = angles(tick);
      const raw = a[`${side}Thigh`];
      const hip = stride(a, tick, scale, 1);
      const thigh = a[`${side}Thigh`],
        shin = a[`${side}Shin`] + thigh;
      const boot = shin + a[`${side}Boot`],
        toe = boot + (a[side + "Toe"] ?? 0);
      const x = -19 * Math.sin(thigh) - 20 * Math.sin(shin);
      const y = 1 - hip + 19 * Math.cos(thigh) + 20 * Math.cos(shin);
      const ball = x + 8 * Math.cos(boot) - 7.65 * Math.sin(boot);
      const plane = y + 8 * Math.sin(boot) + 7.65 * Math.cos(boot);
      const depth =
        y +
        Math.max(
          8 * Math.abs(Math.sin(boot)) + 7.65 * Math.cos(boot),
          5 * Math.sin(boot) +
            Math.max(
              ...([
                [6, 7],
                [11, 6],
                [14, 5],
              ] as const).map(([u, v]) => u * Math.sin(toe) + v * Math.cos(toe)),
            ),
        );
      maxDepth = Math.max(maxDepth, scale * depth);
      if (!j) contact = ball * scale;
      if (j <= 6) {
        maxSlide = Math.max(
          maxSlide,
          Math.abs(ball * scale + j * speed - contact),
        );
        assert.ok(Math.abs(plane) < 1e-8, "support foot left the ground");
      }
      if (j > 0) {
        rawPeak = Math.max(rawPeak, Math.abs(raw - base) / rad);
        peak = Math.max(peak, Math.abs(thigh - prev) / rad);
      }
      prev = thigh;
      base = raw;
      const original = angles(tick);
      stride(original, tick, scale, 0);
      assert.deepEqual(
        original,
        angles(tick),
        "run correction leaked onto the airborne pose",
      );
    }
  }
}
console.log({ rawPeak, peak, maxSlide, maxDepth });
assert.ok(maxSlide < 1e-8 && maxDepth < 1e-8);
assert.ok(peak < 25);
