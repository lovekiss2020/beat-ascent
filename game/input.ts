import type { FrameInput } from "@engine/simulation/types";
import type { Action } from "./course";
import { freshPad, readPad } from "./controls";
// Both the HUD and the judge use the same integer sample on the 60 Hz grid.
export const perfectTicks = 6;
export const hitTicks = 11;
export const wallLead = 6;
export const holdTicks = (kit: number, firstWall = false) =>
  kit === 1 ? 4 : firstWall ? wallLead : 10;
export const holding = (s: ReturnType<typeof freshInput>) =>
  s.ticks >= s.threshold;
export function freshInput() {
  return {
    pad: freshPad(),
    held: "",
    down: false,
    swiped: false,
    x: 0,
    y: 0,
    pause: false,
    button: false,
    ticks: 0,
    threshold: holdTicks(0),
    consumed: false,
    released: 0,
  };
}
// One press produces a swipe, a short release or a sustained shoulder charge.
export function readGesture(
  f: FrameInput,
  s: ReturnType<typeof freshInput>,
  kit = 0,
  firstWall = false,
  playing = false,
): Action | "" {
  const { horizontal: h, vertical: v } = f.axes;
  const key =
    v < -0.5
      ? "up"
      : v > 0.5
        ? "down"
        : h < -0.5
          ? "left"
          : h > 0.5
            ? "right"
            : "";
  let act: Action | "" = key === s.held ? "" : key;
  s.held = key;
  if (!playing && (s.pad.contacts.length || s.pad.frames)) s.pad = freshPad();
  const pad = playing ? readPad(f, s.pad) : undefined;
  if (pad?.direction) act = pad.direction;
  const p = pad ? pad.pointer : f.pointer;
  const scale = f.uiScale ?? 1;
  if (p?.pressed && !s.down) {
    s.x = p.x;
    s.y = p.y;
    s.swiped = false;
  }
  if (p && s.down && !s.swiped) {
    const dx = p.x - s.x,
      dy = p.y - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 12 * scale) {
      act =
        Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? "left"
            : "right"
          : dy < 0
            ? "up"
            : "down";
      s.swiped = true;
    }
  }
  s.down = !!p?.pressed;
  const pressed = !!f.actions.jump || s.pad.attack || (s.down && !s.swiped);
  if (pressed && !s.button) {
    s.threshold = holdTicks(kit, firstWall);
    s.consumed = false;
  }
  s.released = !pressed && s.button ? s.ticks : 0;
  const cancelled = f.touch?.changes.some((c) => c.kind === "cancel");
  if (!act && !cancelled && !s.swiped && s.released && !s.consumed && !holding(s))
    act = "tap";
  s.ticks = pressed ? s.ticks + 1 : 0;
  s.button = pressed;
  if (!s.down) s.swiped = false;
  return act || (holding(s) ? "hold" : "");
}
