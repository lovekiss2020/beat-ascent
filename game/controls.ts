import type { FrameInput } from "@engine/simulation/types";
import hud from "../assets/ui/hud.json";

const keys = ["attack", "up", "right", "down", "left"] as const;
type Key = typeof keys[number];
type Contact = { id: number; key: Key | "ignore" | "gesture" };
export const freshPad = () => ({
  contacts: [] as Contact[],
  attack: false,
  flash: "" as Key | "",
  frames: 0,
});

type Pad = ReturnType<typeof freshPad>;
export const controls = keys.map((key) => {
  const id = "pad-" + key;
  const { x, y, w, alphaPct } = hud.find((n) => n.id === id)!;
  return { key, id, x: x! + w / 2, y: y! + w / 2, size: w, alpha: alphaPct! };
});
const pause = hud.find((n) => n.id === "haltSkin")!;
const up = controls.find((c) => c.key === "up")!;
const left = controls.find((c) => c.key === "left")!;

// hudRoot is centered. Extend only the controls into the extra landscape space.
export function margins(f: FrameInput) {
  const scale = f.uiScale || 1;
  const x = ((f.viewportW ?? 1280 * scale) / scale - 1280) / 2;
  const y = ((f.viewportH ?? 720 * scale) / scale - 720) / 2;
  return {
    x, y, scale,
    left: Math.round(x - Math.max(0, (f.safeLeft ?? 0) / scale - 35)),
    right: Math.round(x - Math.max(0, (f.safeRight ?? 0) / scale - 25)),
    bottom: Math.round(y - Math.max(0, (f.safeBottom ?? 0) / scale - 26)),
  };
}
function hit(f: FrameInput, px: number, py: number): Contact["key"] {
  const m = margins(f);
  const x = px / m.scale - m.x, y = py / m.scale - m.y;
  if (x >= pause.x! && x <= pause.x! + pause.w &&
      y >= pause.y! && y <= pause.y! + pause.h) return "ignore";
  for (const c of controls) {
    const dx = x - (c.x + (c.key === "attack" ? -m.left : m.right));
    const dy = y - (c.y + m.bottom);
    if (dx * dx + dy * dy <= (c.size / 2 + 8) ** 2) return c.key;
  }
  // The hub between the four arrows is neutral, never a punch.
  if (Math.abs(x - m.right - up.x) < up.x - left.x &&
      Math.abs(y - m.bottom - left.y) < left.y - up.y)
    return "ignore";
  return "gesture";
}

// Capture each finger on its down edge. Moving a held thumb or releasing
// another finger must not retrigger a note, drop a charge or cause a swipe.
export function readPad(f: FrameInput, pad: Pad): {
  direction: Exclude<Key, "attack"> | "";
  pointer: FrameInput["pointer"];
} {
  const p = f.pointer;
  const points = f.touch?.active ?? (p?.pressed ? [{ ...p, id: -1 }] : []);
  const old = pad.contacts;
  let direction: Exclude<Key, "attack"> | "" = "";
  if (pad.frames) pad.frames--;
  if (points.length || old.length) {
    pad.contacts = points.map(({ id, x, y }) => {
      const captured = old.find((c) => c.id === id);
      if (captured) return captured;
      const key = hit(f, x, y);
      if (key !== "ignore" && key !== "gesture") {
        if (key !== "attack") direction = key;
        pad.flash = key;
        pad.frames = 5;
      }
      return { id, key };
    });
  }
  pad.attack = pad.contacts.some((c) => c.key === "attack");
  const primary = pad.contacts[0] ?? old[0];
  const pointer = primary && primary.key !== "gesture" ? undefined : p;
  return { direction, pointer };
}
