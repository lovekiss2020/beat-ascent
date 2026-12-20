import type { IWorld } from "@engine/simulation/types";
import type { Attack } from "./anim/strike";
import type { Style } from "./style";
import { clamp, hide, smooth, sprite } from "./pieces";

// A companion springs out of the speaker. Its jaw/wing anticipates the beat,
// snaps on actual contact and follows through during the shoulder recoil.
export function familiar(
  w: IWorld,
  outfit: Style["outfit"],
  action: Attack | undefined,
  x: number,
  y: number,
  upside: boolean,
  gate: number,
  t: number,
) {
  if (
    (outfit !== "hound" && outfit !== "ray" && outfit !== "raven") ||
    action?.clip !== "charge" ||
    action.mix <= 0 ||
    gate > 0
  ) {
    hide(w, "echo-body");
    hide(w, "echo-accent");
    return;
  }
  const phase = action.impact;
  const windup = phase === undefined ? 0 : smooth(clamp(phase / 8));
  const hit = action.contact
    ? 1
    : phase !== undefined && phase > 8
      ? smooth(clamp((16 - phase) / 8))
      : 0;
  const sustain = action.mix;
  const power =
    windup * (1 - hit) * (phase !== undefined && phase <= 8 ? 1 : 0);
  const size = (0.64 + 0.26 * power + 0.47 * hit) * (0.47 + 0.53 * sustain);
  const dy = upside ? -1 : 1;
  const cx = x - (64 - 25 * hit + 13 * power) * size;
  const cy = y - dy * (50 + 47 * size + 4 * Math.sin(t * 0.35));
  const body = sprite(
    w,
    "echo-body",
    6,
    cx,
    cy,
    360 * size,
    200 * size,
    outfit + "-burst0",
  );
  body.alphaPct = Math.round(sustain * (81 + 19 * hit));
  body.flipY = upside;
  const hound = outfit === "hound",
    ray = outfit === "ray";
  const accent = sprite(
    w,
    "echo-accent",
    7,
    cx + size * (hound ? 88 : ray ? 60 + 24 * hit : -66 - 38 * hit),
    cy +
      dy *
        size *
        (hound
          ? 22 + 10 * power - 20 * hit
          : ray
            ? 25 - 13 * hit
            : -48 - 10 * power),
    180 * size,
    100 * size,
    outfit + "-burst1",
  );
  accent.flipY = upside;
  accent.alphaPct = body.alphaPct;
  accent.rotationDeg = Math.round(
    dy *
      (hound
        ? 9 * power - 13 * hit
        : ray
          ? 6 * Math.sin(t * 0.83) - 14 * hit
          : 12 * Math.cos(t * 0.4) - 15 * power + 28 * hit),
  );
}
