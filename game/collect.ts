import type { IWorld } from "@engine/simulation/types";
import { inventory, point } from "./inventory";
import { sprite, hide, clamp } from "./pieces";
import type { Run } from "./state";
import type { Step } from "./course";
import { fallOffset } from "./ruins";
export function pickup(
  w: IWorld,
  s: Run,
  t: number,
  id: string,
  i: number,
  e: Step,
  visibility: number,
  mask: number,
) {
  const dt = t - e.at - e.span;
  const falling = e.shaft && e.kind === "up" && e.shaft < 4;
  if (!visibility || !e.item || dt > 16 || (falling && dt < -95)) {
    hide(w, id);
    return;
  }
  if (s.obtained[i] || inventory(w).claimed[point(s.track, mask, i)]) {
    hide(w, id);
    return;
  }
  const offset = falling ? fallOffset(dt) : 0;
  const y = e.y + e.dy + offset - 57 + 5 * Math.sin(t * 0.115 + i);
  const size = e.fork ? 48 : 39;
  const r = sprite(w, id, 36, e.x + e.dx, y, size, size, e.item);
  const fade = falling ? clamp((dt + 95) / 12) : 1;
  r.alphaPct = Math.round(100 * visibility * fade * (1 - clamp(dt / 13)));
  r.rotationDeg = Math.round(8 * Math.sin(t * 0.09));
}
