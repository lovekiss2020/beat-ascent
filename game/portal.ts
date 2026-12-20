import { atIndex } from "./required";
import type { IWorld } from "@engine/simulation/types";
import { sprite, hide, clamp, smooth } from "./pieces";
import { songs, distance, type Step } from "./course";
import type { Run } from "./state";

// Floor to the underside of the rail. Only the portal artwork is centred
// halfway between the two running surfaces.
const gateHeight = 216;
const halfTurn = 6;

export function gateTimes(s: Run): { start: number; end: number } {
  const { grid, shafts } = atIndex(songs, s.track).level;
  return { start: atIndex(shafts, 0).end + 10, end: atIndex(grid, 34).at - 10 };
}

export function gravityFrame(s: Run, t: number, y: number) {
  const { start, end } = gateTimes(s);
  const phase = smooth(
    clamp((Math.min(t - start, end - t) + halfTurn) / (2 * halfTurn)),
  );
  // The centre travels between contact planes. The exit keeps the same
  // angular velocity direction as the entrance (180 -> 360 degrees).
  const entering = t < (start + end) / 2;
  const turn = phase === 0 ? 0 : 180 * (entering ? phase : 2 - phase);
  const age = Math.min(Math.abs(t - start), Math.abs(t - end));
  const tuck = smooth(clamp((halfTurn - age) / 4));
  return { ground: y - gateHeight * phase, axis: 1 - 2 * phase, turn, tuck };
}

// The fork is judged on input, including calibration. An early command
// leaves the exit feet first, with the original chart landing still fixed.
export function launchTick(s: Run, step: Step, hit: number) {
  return step.fork === 2 ? Math.max(hit, gateTimes(s).end + halfTurn) : hit;
}

const ids = [
  "rail",
  "runner",
  ...["a", "b"].flatMap((k) =>
    ["gate", "sign", "wave", "s0", "s1", "s2", "s3", "s4", "s5"].map(
      (part) => part + k,
    ),
  ),
];
export function portals(w: IWorld, s: Run, t: number, cx: number): void {
  const { start, end } = gateTimes(s);
  const a = distance(start, s.track),
    b = distance(end, s.track);
  // The upstream fork fixes the height. Keep IDs and surface positions across the second quake.
  if (
    atIndex(s.choiceAt, 0) < 0 ||
    a > cx + 1040 ||
    b < cx - 1040 ||
    t < start - 188 ||
    t > end + 160
  ) {
    if (w.getEntity("relay-rail")) for (const id of ids) hide(w, "relay-" + id);
    return;
  }
  const floor = atIndex(s.route, atIndex(atIndex(songs, s.track).forks, 1)).y,
    ceiling = floor - gateHeight;
  const growth = smooth(clamp((t - start + 188) / 21));
  const draw = (
    id: string,
    file: string,
    z: number,
    x: number,
    y: number,
    width: number,
    height: number,
    alpha = 1,
  ) => {
    const r = sprite(
      w,
      "relay-" + id,
      z,
      x,
      y,
      width,
      height,
      "portal-" + file,
    );
    r.alphaPct = Math.round(100 * clamp(alpha) * growth);
  };
  draw("rail", "rail", 2, (a + b) / 2, ceiling - 30, b - a + 28, 60);
  const u = clamp((t - start) / (end - start));
  draw(
    "runner",
    "pulse",
    3,
    a + 20 + (b - a - 40) * u,
    ceiling - 24,
    54,
    14,
    Math.sin(u * Math.PI),
  );
  for (const k of ["a", "b"]) {
    const entering = k === "a",
      x = entering ? a : b,
      age = t - (entering ? start : end);
    const dir = entering ? -1 : 1,
      cy = (floor + ceiling) / 2;
    const open = clamp((age + 5) / 24),
      flash = Math.sin(Math.PI * open);
    const pulse =
      1 +
      0.027 *
        Math.sin(
          ((t - start) * Math.PI * 2) /
            (3600 / atIndex(songs, s.track).level.bpm),
        );
    draw(
      "gate" + k,
      "gate-" + k,
      3,
      x,
      cy,
      104 * pulse + 19 * flash,
      gateHeight,
      0.95,
    );
    draw(
      "wave" + k,
      "wave-" + k,
      4,
      x,
      cy,
      111 + 84 * open,
      215 + 47 * open,
      flash,
    );
    draw(
      "sign" + k,
      "sign-" + k,
      5,
      x,
      cy + dir * (7 * Math.sin(t * 0.18) + 17 * flash),
      47,
      64,
      1 - 0.6 * flash,
    );
    for (let j = 0; j < 6; j++) {
      const p = ((t + j * 11) % 66) / 66,
        side = j % 2 === 0 ? 1 : -1;
      const offset = 47 * Math.sin(Math.PI * p) + 10 + flash * (12 + j * 3);
      const size = 8 + 7 * Math.sin(Math.PI * p) + flash * 7;
      draw(
        "s" + j + k,
        "spark-" + k,
        5,
        x + side * offset,
        cy + dir * (p - 0.5) * 205,
        size * 0.72,
        size,
        Math.sin(p * Math.PI),
      );
    }
  }
}

// The short relay is routed to the selected obstacle, not to an action
// animation. The next swipe still decides whether the obstacle is cleared.
export function relay(w: IWorld, s: Run, t: number) {
  const next = atIndex(s.route, atIndex(songs, s.track).relay),
    span = next.x - distance(next.at - 15, s.track),
    age = t - next.at;
  const u = clamp((age + 15) / 15);
  const fade = clamp((age + 51) / 17) * clamp((24 - age) / 17);
  for (const dir of ["a", "b"]) {
    const id = "shortGate" + dir,
      ring = id + "Ring",
      out = dir === "b";
    if (!fade) {
      hide(w, id);
      hide(w, ring);
      continue;
    }
    const x = next.x - (out ? 0 : span),
      y = next.y - 75,
      flash = clamp(1 - Math.abs(age + (out ? 0 : 15)) / 10);
    sprite(w, id, 3, x, y, 61, 151, "portal-gate-" + dir).alphaPct = Math.round(
      100 * fade,
    );
    sprite(
      w,
      ring,
      4,
      x,
      y,
      66 + flash * 45,
      155 + flash * 34,
      "portal-wave-" + dir,
    ).alphaPct = Math.round(100 * fade * flash);
  }
  return {
    shift: (smooth(u) - u) * span,
    scale: 1 - 0.91 * Math.sin(Math.PI * u) ** 4,
  };
}
