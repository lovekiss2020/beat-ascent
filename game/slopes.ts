import { atIndex } from "./required";
import type { Run } from "./state";

// Rounded transitions with a straight centre keep running and sliding at a
// steady pitch. The artwork is baked from the same curve in art/ramps.mjs.
function ramp(x: number, from: number, to: number, rise: number) {
  const span = to - from;
  const t = Math.min(1, Math.max(0, (x - from) / span));
  const ease = 0.2;
  const edge = Math.min(t, 1 - t);
  const area =
    (edge < ease ? (edge * edge) / (2 * ease) : edge - ease / 2) / (1 - ease);
  const gradient = ((rise / span) * Math.min(1, edge / ease)) / (1 - ease);
  return {
    dy: rise * (t < 0.5 ? area : 1 - area),
    deg: (Math.atan(gradient) * 180) / Math.PI,
  };
}

export function slope(s: Run, x: number): { dy: number; deg: number } {
  const start = atIndex(s.route, 0);
  const [, guard, slide] = s.route;
  if (x < start.x - 50) {
    const { dy, deg } = ramp(x, -42, start.x - 50, -112);
    return { dy: 112 + dy, deg };
  }
  if (
    !s.track &&
    guard &&
    slide?.type === "slide" &&
    x >= guard.x + 50 &&
    x < slide.x + ((slide.x - guard.x) * 2) / 3
  ) {
    if (x < slide.x) return ramp(x, guard.x + 50, slide.x, -74);
    const { dy, deg } = ramp(
      x,
      slide.x,
      slide.x + ((slide.x - guard.x) * 2) / 3,
      74,
    );
    return { dy: dy - 74, deg };
  }
  return { dy: 0, deg: 0 };
}
