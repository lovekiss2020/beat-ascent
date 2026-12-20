import type { Step } from "./course";
import { clamp, smooth } from "./pieces";

// Keep the ballistic arc through the apex or until both feet clear the lip.
// The extra term and its first two derivatives vanish at the join. It
// redistributes travel towards contact without changing the arrival tick.
function descent(u: number, join = 0.2) {
  const elapsed = Math.max(0, u - join);
  const v = elapsed / (1 - join);
  return u * u - 0.84 * elapsed * elapsed * v * (1 - v);
}

// Assets are authored with a midpoint clearance h above the line connecting
// the two feet contacts. For a parabola those contacts are (1±dy/4h)^2 * h
// below its apex. Preserve the apex, but make gravity stronger on descent.
// Solving both durations from the same zero-velocity apex avoids a flat spot
// and guarantees contact on the chart tick, even after a late takeoff.
export function arcY(dy: number, h: number, u: number, sinking = 0) {
  if (u <= 0) return sinking;
  if (u >= 1) return dy;
  const down = h * (1 + dy / (4 * h)) ** 2;
  const up = down - dy + sinking;
  const peak = 1 / (1 + Math.sqrt(down / (1.42 * up)));
  return (
    dy -
    down +
    (u < peak
      ? up * ((peak - u) / peak) ** 2
      : down * descent((u - peak) / (1 - peak)))
  );
}

// The moving slabs approach from above the player. Give the lead boot
// extra clearance until the fourth jump, which ends on a static deck.
export const shaftHeight = (e: Step) =>
  e.kind === "up" && e.shaft < 4
    ? Math.min(177, 2.35 * e.span + 18)
    : 1.9 * e.span;

// After the last supported stride a late input inherits the short free fall.
// The fork shares one lip, whichever route the player finally chooses.
const gravity = 0.36;
export function unsupported(e: Step, t: number) {
  if (e.shaft || e.chain || e.kind === "tap" || e.type === "slide" || e.zip)
    return 0;
  const lip = e.fork || e.drop ? 6 : e.fall ? 0 : 11;
  return 0.5 * gravity * Math.max(0, t - e.at - lip) ** 2;
}

export function diveY(e: Step, start: number, t: number) {
  const duration = e.at + e.span - start + 1;
  const u = clamp((t - start + 1) / duration);
  const origin = unsupported(e, start - 1);
  // Give an early press a little outward spring, staying clear of the rim.
  // A late press instead carries the downward velocity into the dive.
  const clearance = Math.max(0, e.at + 11 - start);
  const launch =
    origin > 0
      ? gravity * (start - 1 - e.at - 6)
      : -(e.dy / duration) * (clearance / (duration - clearance));
  // Carry the incoming velocity through the dive. Only the displacement
  // still needed to reach the deck is subject to the stronger late pull.
  const drift = launch * duration;
  return (
    origin +
    drift * u +
    (e.dy - origin - drift) * descent(u, clearance / duration)
  );
}

// A missed wall kick triggers the existing rescue line. Fall until it goes
// taut, let it haul the runner clear of the rim, then drop onto the ledge.
export function rescue(e: Step, u: number, sinking: number) {
  const slip = clamp(u / 0.2);
  const pull = clamp((u - 0.2) / 0.8);
  const clearance = e.kind === "up" && e.shaft < 4 ? 65 : 19;
  const low = sinking + 42 * slip ** 2 * (2 - slip ** 2);
  const peak = e.dy - clearance;
  return {
    x: e.x + e.dx * (0.12 * smooth(u) + 0.88 * smooth(pull)),
    y:
      e.y +
      (pull < 0.64
        ? low + (peak - low) * smooth(pull / 0.64)
        : peak + clearance * ((pull - 0.64) / 0.36) ** 2),
  };
}
