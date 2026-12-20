import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { defineAnimClip, evalHermite } from "@engine/animation/types";
import { clipWardrobe } from "./anim/wardrobe.clip";
import { costume, neonRunner, sprite, hide } from "./pieces";
import { courier } from "./anim/courier";
import type { Style } from "./style";

const reel = defineAnimClip(clipWardrobe);
const prefix = "fx-change-";
type Change = { key: keyof Style; from: Style["outfit"]; at: number };
type Frame = Change & { age: number };
function board(w: IWorld) {
  return w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
}
function cue(name: string, age: number) {
  const tr = reel.tracks.find((t) => t.path === name);
  return tr?.kind === "num" ? evalHermite(tr.keys, Math.max(0, age)) : 0;
}

export function transition(w: IWorld) {
  const change = board(w).get<Change>("wardrobe");
  if (!change) return;
  const age = w.time.tick - change.at;
  return { ...change, age };
}
export function startChange(
  w: IWorld,
  key: keyof Style,
  outfit: Style["outfit"],
) {
  const active = transition(w);
  const from =
    active?.key === "outfit" && active.age < 8 ? active.from : outfit;
  if (active) endChange(w);
  board(w).set("wardrobe", { key, from, at: w.time.tick });
}
export function endChange(w: IWorld) {
  const b = board(w);
  if (!b.get("wardrobe")) return false;
  b.set("wardrobe", null);
  for (const id of w.entities.keys()) if (id.startsWith(prefix)) hide(w, id);
  return true;
}
export function activeChange(w: IWorld) {
  const f = transition(w);
  if (f && f.age >= reel.duration) {
    endChange(w);
    return;
  }
  return f;
}
export const buttonPulse = (f: Frame) => cue("stamp", f.age);

function heroAt(
  w: IWorld,
  cx: number,
  cy: number,
  outfit: Style["outfit"],
  f?: Frame,
) {
  const age = f?.age ?? 0;
  const swapping = f?.key === "outfit";
  const pulse = Math.sin(w.time.tick * 0.039);
  const z = 1 + (cue("zoom", age) - 1) * (swapping ? 1 : 0.65);
  const x = cx + 232 + (swapping ? cue("drift", age) : 0);
  const y = cy + 190 + pulse * 7 + cue("hop", age) * (swapping ? 1 : 0.44);
  const pivot = y - 207 * z;
  const deg = cue("lean", age) * (swapping ? 1 : 0.4);
  const co = Math.cos((deg * Math.PI) / 180),
    si = Math.sin((deg * Math.PI) / 180);
  const skin = swapping && age < 8 ? f.from : outfit;
  const parts = courier(
    "jump",
    12 + pulse * 1.6 + cue("stride", age) * (swapping ? 1 : 0.55),
    w.time.tick * 0.17,
    x,
    pivot + 207 * z,
    3.82 * z,
    true,
    false,
    undefined,
    0,
    -1,
    0,
    neonRunner(skin),
  );
  for (const p of parts) {
    const dx = p.x - x,
      dy = p.y - pivot;
    p.x = x + dx * co - dy * si;
    p.y = pivot + dx * si + dy * co;
    p.deg += deg;
  }
  return { skin, parts };
}

function echo(
  w: IWorld,
  cx: number,
  cy: number,
  outfit: Style["outfit"],
  frame: Frame,
) {
  const opacity = cue("trace", frame.age);
  if (opacity < 1) {
    if (frame.age === 21)
      for (const id of w.entities.keys())
        if (id.startsWith(prefix + "echo")) hide(w, id);
    return;
  }
  const lag = frame.age < 11 ? 2 : 3;
  const { skin, parts } = heroAt(w, cx - 31, cy + 7, outfit, {
    ...frame,
    age: frame.age - lag,
  });
  for (const p of parts) {
    const r = sprite(
      w,
      prefix + "echo-" + p.id,
      5,
      p.x,
      p.y,
      p.w,
      p.h,
      "rb-" + p.drawing,
    );
    r.spriteId = costume("rb-" + p.drawing, skin);
    r.orderInLayer = p.layer;
    r.noInterp = true;
    r.rotationDeg = p.deg;
    r.alphaPct = Math.round(opacity);
    r.visible = !p.hidden;
  }
}

function swish(w: IWorld, cx: number, cy: number, t: number, map: boolean) {
  const centerX = cx + 229,
    centerY = cy - 35;
  const size = cue("split", t);
  const opacity = cue("arcs", t);
  const ring = sprite(
    w,
    prefix + "orbit",
    5,
    centerX,
    centerY,
    490 * size,
    490 * size,
    "pop-orbit",
  );
  ring.alphaPct = Math.round(opacity);
  ring.rotationDeg = Math.round(size * 148);
  ring.visible = opacity > 0;
  if (map) {
    const panel = sprite(
      w,
      prefix + "panel",
      3,
      cx + cue("shutter", t) * 2830,
      cy,
      2940,
      1220,
      "pop-shutter",
    );
    panel.visible = t < 23;
    return;
  }
  const flash = cue("flash", t),
    k = 332 + Math.min(1, t / 9) * 294;
  const pop = sprite(
    w,
    prefix + "flash",
    35,
    centerX,
    centerY,
    k,
    k,
    "pop-pow",
  );
  pop.alphaPct = Math.round(flash);
  pop.visible = flash > 0;
  const bolt = sprite(
    w,
    prefix + "bolt",
    36,
    centerX + Math.min(9, t - 8) * 39,
    centerY,
    232,
    548,
    "pop-bolt",
  );
  bolt.rotationDeg = 7;
  bolt.visible = flash > 4;
  bolt.alphaPct = Math.round(Math.min(100, flash * 2.7));
}
function sparks(w: IWorld, cx: number, cy: number, t: number) {
  for (let i = 0; i < 14; i++) {
    const age = t - (i % 4),
      a = i * 2.39996;
    const u = cue("burst", age),
      fade = cue("sparks", age);
    const x = cx + 226 + Math.cos(a) * (92 + u * (221 + 19 * (i % 3)));
    const y =
      cy - 55 + Math.sin(a) * (76 + u * (178 + 18 * (i % 4))) + 48 * u * u;
    const d = (1 - u * 0.72) * (54 + (i % 3) * 16);
    const r = sprite(
      w,
      prefix + "spark" + i,
      37,
      x,
      y,
      d,
      d * (i % 4 ? 1 : 1.8),
      i % 4 ? "pop-flare" : "pop-bolt",
    );
    r.rotationDeg = Math.round(i * 31 + u * (i % 2 ? 138 : -126));
    r.visible = fade > 1;
    r.alphaPct = Math.round(fade);
  }
}

export function showcase(
  w: IWorld,
  cx: number,
  cy: number,
  outfit: Style["outfit"],
  f?: Frame,
) {
  if (f) {
    swish(w, cx, cy, f.age, f.key === "terrain");
    sparks(w, cx, cy, f.age);
    if (f.key === "outfit") echo(w, cx, cy, outfit, f);
  }
  return heroAt(w, cx, cy, outfit, f);
}
