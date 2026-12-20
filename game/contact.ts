import { atIndex } from "./required";
import contours from "./anim/contacts.json";
import type { IWorld } from "@engine/simulation/types";
import { air, type Momentum } from "./anim/kinetics";
import { sprite, hide, clamp } from "./pieces";
import type { Style } from "./style";
import type { Move } from "./anim/courier";

// A short shock travels out from the actual point of contact. The player
// keeps running past it and the chips inherit a little forward momentum.
export function contact(
  w: IWorld,
  x: number,
  ground: number,
  age: number,
  m: Momentum,
  travel: number,
  move: Move,
  pitch: number,
  upside: boolean,
  scale: number,
) {
  const floor = move === "run" || move === "down";
  const d = upside ? -1 : 1;
  if (floor && scale > 0.85) {
    const r = sprite(
      w,
      "ground-shadow",
      3,
      x + 4,
      ground + d,
      move === "down" ? 97 : 59 + 13 * m.tuck,
      8,
      "pop-sole",
    );
    r.alphaPct = 38;
    r.rotationDeg = Math.round(pitch);
  } else hide(w, "ground-shadow");
  const visible = age >= 0 && age < 18 && !upside && scale > 0.85;
  if (!visible) {
    hide(w, "foot-snap");
    for (let i = 0; i < 6; i++) hide(w, "foot-chip" + i);
    return;
  }
  const reach = air("shock", age);
  const fade = air("dust", age);
  const power = 0.61 + 0.52 * m.load;
  const center = x - travel;
  const flash = sprite(
    w,
    "foot-snap",
    4,
    center,
    ground - 12 * power,
    184 * power * reach,
    41 * power,
    "pop-contact",
  );
  flash.rotationDeg = Math.round(pitch);
  flash.alphaPct = Math.round(fade * clamp(1 - age / 9));
  flash.visible = age < 9;
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? -1 : 1;
    const lift = age * (0.16 * age - 2.5 - (i % 3) * 1.42);
    const size = (7 + (i % 3) * 3) * (1 - 0.68 * reach);
    const shard = sprite(
      w,
      "foot-chip" + i,
      4,
      center + side * (10 + reach * (32 + 8 * i)) * power + age * 1.5,
      ground + d * Math.min(-3, lift * power - 5),
      size,
      size,
      i % 3 ? "land-chip" : "land-rock",
    );
    shard.alphaPct = Math.round(fade);
    shard.rotationDeg = (i * 74 + side * age * 17) % 360;
  }
}

// Generated alongside the sprite index, so a new costume can change the
// outline without changing the animation or the ankle pivots.
export function rollContact(
  parts: ReturnType<typeof import("./anim/courier").courier>,
  ground: number,
  outfit: Style["outfit"],
  phase: number,
) {
  const shape: Record<string, number[][]> = contours[outfit];
  let support = -Infinity;
  for (const p of parts) {
    const hull = shape[p.id];
    if (p.hidden || !hull) continue;
    const r = (p.deg * Math.PI) / 180;
    const w = ((p.flip ? -1 : 1) * p.w * Math.sin(r)) / 100;
    const h = (p.h * Math.cos(r)) / 100;
    for (const point of hull)
      support = Math.max(
        support,
        p.y + atIndex(point, 0) * w + atIndex(point, 1) * h,
      );
  }
  if (!Number.isFinite(support)) return;
  const settle = clamp(Math.min((phase - 1) / 4, (20 - phase) / 2));
  const shift = (ground - support) * settle;
  for (const p of parts) p.y += shift;
}
