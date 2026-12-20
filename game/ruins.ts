import { atIndex } from "./required";
import { arcY, rescue, shaftHeight } from "./flight";
import type { Step } from "./course";
import type { Run } from "./state";
import { clamp, smooth } from "./pieces";

// The chart specifies the instant at which the roof crosses the foot line.
// Negative age is the incoming slab. It keeps its velocity through contact,
// then accelerates into the void. The same surface carries feet and pickups.
export function fallOffset(age: number) {
  return age * (2.4 + age * (age < 0 ? 0.009 : 0.072));
}
export function ruinLeap(
  e: Step,
  elapsed: number,
  delay: number,
  u: number,
  missed: boolean,
) {
  const sinking = e.shaft > 1 ? fallOffset(Math.min(elapsed, delay)) : 0;
  const position = missed
    ? rescue(e, u, sinking)
    : { x: e.x + e.dx * u, y: e.y + arcY(e.dy, shaftHeight(e), u, sinking) };
  return {
    ...position,
    move: "jump" as const,
    tick: u * 34,
    leap: Math.sign(e.dx),
    exit: e.shaft === 4,
  };
}

type Draw = (
  asset: string,
  layer: number,
  x: number,
  y: number,
  width: number,
  height: number,
  angle?: number,
  alpha?: number,
) => void;

export function fallingRoof(s: Run, i: number, t: number, draw: Draw) {
  const e = atIndex(s.route, i);
  const age = t - e.at - e.span;
  if (age < -95 || age > 67) return;
  const sign = Math.sign(e.dx);
  const x = e.x + e.dx;
  const y = e.y + e.dy + fallOffset(age);
  const width = e.shaft === 2 ? 158 : 176;
  // The slab levels out underfoot. Only tip and tumble after the next
  // takeoff (or after the emergency tether has pulled the runner free).
  const next = s.route[i + 1];
  const release =
    !next || atIndex(s.hits, i + 1) < 0
      ? 12 + Math.max(0, s.offset)
      : Math.max(0, atIndex(s.hits, i + 1) - next.at);
  const loose = Math.max(0, age - release);
  const angle = sign * (12 * smooth(clamp(-age / 84)) - loose * 1.45);
  const fade = clamp((age + 95) / 12) * clamp((67 - age) / 18);
  draw("slabs" + (e.shaft % 3), 2, x, y + 19, width, 88, angle, fade);
  for (const side of [-1, 1]) {
    // Short streaks and chips hanging behind the leading edge read downwards.
    const edge = x + side * width * 0.5;
    draw("speed", 1, edge, y - 22, 57, 6, 90, fade * 0.78);
    for (let k = 0; k < 3; k++) {
      const cycle = ((t + k * 11 + side * 7 + i) % 33) / 33;
      const d = 9 + 5 * k;
      draw(
        "rock",
        1,
        edge + side * (6 + cycle * 23),
        y + 16 - 102 * cycle,
        d,
        d,
        sign * 170 * cycle,
        fade * Math.sin(cycle * Math.PI),
      );
    }
  }
  if (age < 0 || age > 24 || atIndex(s.hits, i) < 0) return;
  // Kick off a fan of fragments at contact, anchored in world space.
  for (let j = 0; j < 8; j++) {
    const dx = (j % 2 ? 1 : -1) * (9 + age * (2.5 + (j % 3)));
    const dy = age * (-5.6 + (j % 4) + 0.24 * age);
    const size = 9 + (j % 3) * 3;
    draw(
      j % 3 ? "rock" : "chip",
      6,
      x + dx,
      e.y + e.dy + dy,
      size,
      size,
      age * (12 + j),
      clamp((24 - age) / 10),
    );
  }
}
