import { atIndex } from "./required";
import type { IWorld } from "@engine/simulation/types";
import { sprite, hide, grass, clamp, smooth, ride } from "./pieces";
import { makeRoute, songs, type Step } from "./course";
import type { Run } from "./state";
import type { Renderable } from "@engine/components/built-in/renderable";
import { branchStatus, inventory } from "./inventory";
import { pickup } from "./collect";
import { slope } from "./slopes";

// Stable IDs belong to the physical upper/lower decks. The default mask can
// change on a quake and again at input without swapping either landing.
export function terrain(w: IWorld, s: Run, t: number, cx: number) {
  deck(w, s, t, cx, 0, s.route, "floor0", 1, 1, false);
  for (const [i, e] of s.route.entries()) {
    const id = "floor" + (i + 1);
    if (!e.section) {
      deck(w, s, t, cx, i + 1, s.route, id, 1, 1, false);
      continue;
    }
    const slot = e.section - 1,
      bit = 1 << slot,
      at = atIndex(s.choiceAt, slot);
    for (const upper of [true, false]) {
      const selected = !!(s.mask & bit) === upper;
      const path = selected ? s.route : makeRoute(s.mask ^ bit, s.track);
      const age = at < 0 ? 0 : t - at;
      const detail = selected ? smooth(clamp(age / 20)) : 0;
      const opacity = selected
        ? 0.6 + 0.4 * detail
        : 0.6 * (1 - smooth(clamp((age - 5) / 37)));
      const cue = selected ? 1 : 1 - smooth(clamp(age / 18));
      // The fork surfaces never fade. Distant gear and obstacle cues belong to the chosen continuation.
      deck(
        w,
        s,
        t,
        cx,
        i + 1,
        path,
        id + (upper ? "u" : "d"),
        e.shaft ? detail : e.fork ? 1 : opacity,
        e.fork ? cue : detail,
        !!e.shaft ||
          (upper && i - atIndex(atIndex(songs, s.track).forks, slot) < 3),
        detail,
      );
    }
  }
}
function deck(
  w: IWorld,
  s: Run,
  t: number,
  focus: number,
  i: number,
  path: Step[],
  id: string,
  opacity: number,
  cue: number,
  suspended: boolean,
  detail = 1,
) {
  const a = path[i - 1],
    b = path[i];
  if (!a && !b) return;
  const start = a
    ? (a.kind === "down" && !a.drop) ||
      a.chain ||
      a.kind === "tap" ||
      a.type === "vault"
      ? a.x + 50
      : a.x + a.dx - 35
    : -42;
  const end = b
    ? b.x + (b.fork || b.drop ? 28 : b.chain || b.kind === "tap" ? 50 : 55)
    : start + 820;
  // The hill and the slide share a continuous slab across the event seam.
  const finish =
    !s.track && i === 2 && b?.type === "slide" ? atIndex(path, 3).x + 50 : end;
  const width = finish - start,
    mid = (start + finish) / 2;
  const visible = opacity > 0 && start < focus + 1050 && finish > focus - 1050;
  if (!i && !visible) hide(w, "runway");
  if (a)
    pickup(
      w,
      s,
      t,
      id + "-prize",
      i - 1,
      a,
      visible ? cue : 0,
      path === s.route ? s.mask : s.mask ^ (1 << (a.section - 1)),
    );
  let parts = 0;
  if (visible && !(a?.shaft && a.shaft < 4)) {
    const base = b ? b.y : atIndex(path, i - 1).y + atIndex(path, i - 1).dy;
    const y = base + (a?.lift && b ? ride(t, a.at + a.span, b.at, a.lift) : 0);
    parts = drawDeck(
      w,
      s,
      id,
      i,
      a,
      b,
      t,
      start,
      y,
      width,
      mid,
      suspended,
      cue,
      detail,
    );
    if (opacity < 1)
      for (let k = 0; k < parts; k++) {
        const tile = w
          .getEntity(id + "_" + k)
          ?.getComponent<Renderable>("Renderable");
        if (tile) tile.alphaPct = Math.round(tile.alphaPct * opacity);
      }
  }
  for (let k = parts; w.getEntity(id + "_" + k); k++) hide(w, id + "_" + k);
}
function drawDeck(
  w: IWorld,
  state: Run,
  id: string,
  i: number,
  a: Step | undefined,
  b: Step | undefined,
  t: number,
  start: number,
  y: number,
  width: number,
  mid: number,
  suspended: boolean,
  cue: number,
  detail: number,
) {
  let count = 0,
    highlight = 1;
  const prop = (
    file: string,
    x: number,
    py: number,
    sx: number,
    sy: number,
    z = 0,
    angle = 0,
  ) => {
    const r = sprite(w, id + "_" + count++, z, x, py, sx, sy, "land-" + file);
    r.sortingLayer = z;
    r.rotationDeg = Math.round(angle);
    r.alphaPct = Math.round(100 * highlight);
    return r;
  };
  if (!state.track && i === 3 && a?.type === "slide") return count;
  if (b && (!i || (!state.track && i === 2 && b.type === "slide"))) {
    const base = y + (i ? -74 : 0);
    if (!i) grass(w, "runway", start - 500, y + slope(state, start).dy, 506, 0);
    for (const sign of [-1, 1])
      prop(
        "tower",
        mid + (sign * width) / 4,
        base + 437,
        width / 2 - 6,
        454,
        -2,
      );
    prop(i ? "chute" : "rise" + b.at * 5, mid, base + 85, width, 260, 2);
    if (i) {
      // Pivot the suspended gate around its lower edge to keep the clearance
      // constant along the normal of the sloping floor.
      const x = b.x + 92;
      const { dy, deg } = slope(state, x);
      const angle = (Math.round(deg) * Math.PI) / 180;
      prop(
        "gate",
        x + 130 * Math.sin(angle),
        y + dy - 86 - 130 * Math.cos(angle),
        104,
        260,
        3,
        deg,
      );
    }
  } else
    baseDeck(
      w,
      () => id + "_" + count++,
      a,
      b,
      a?.fork && cue === 0 ? a.at : t,
      start,
      y,
      width,
      mid,
      i,
      prop,
      suspended,
    );
  highlight = detail;
  decorate(a, b, t, start, y, width, i, prop);
  if (a?.fork && t < a.at + 20) {
    highlight = cue;
    const arrow = prop(
      a.drop ? "down" : "up",
      a.x + 88,
      y + (a.drop ? -37 : 34),
      48,
      50,
      4,
    );
    const bit = 1 << (a.fork - 1);
    const mask = a.drop ? state.mask & ~bit : state.mask | bit;
    const status = branchStatus(inventory(w), state.track, mask, a.fork);
    const mark =
      status === "未探索" ? "fresh" : status === "已走过" ? "seen" : "done";
    const badge = sprite(
      w,
      id + "_" + count++,
      5,
      a.x + 39,
      y + (a.drop ? -37 : 34),
      36,
      36,
      "ui-path-" + mark,
    );
    badge.sortingLayer = 5;
    arrow.flipY = a.drop;
    arrow.alphaPct = Math.round(
      arrow.alphaPct * (1 - smooth(clamp((t - a.at) / 17))),
    );
    badge.alphaPct = arrow.alphaPct;
  }
  highlight = detail;
  if (
    b &&
    !b.shaft &&
    !b.fork &&
    !b.zip &&
    b.type !== "vault" &&
    b.kind === "up" &&
    t < b.at + b.span - 5
  )
    starsPath(b, t, prop);
  return count;
}
type Prop = (
  file: string,
  x: number,
  py: number,
  w: number,
  h: number,
  z?: number,
  angle?: number,
) => import("@engine/components/built-in/renderable").Renderable;
function baseDeck(
  w: IWorld,
  nextId: () => string,
  a: Step | undefined,
  b: Step | undefined,
  t: number,
  start: number,
  y: number,
  width: number,
  mid: number,
  i: number,
  prop: Prop,
  suspended: boolean,
) {
  if (a?.lift && b) {
    for (const sign of [-1, 1])
      prop("wire", mid + sign * (width / 2 - 16), y - 330, 720, 6, -3, 90);
    prop("lift", mid, y + 35, width, 72, 2);
  } else if (b?.fall) {
    const pieces = Math.ceil(width / 72),
      bw = width / pieces;
    for (let j = 0; j < pieces; j++) {
      const age =
        clamp((t - b.at + Math.min(35, (pieces - 1 - j) * 9) + 4) / 64) * 64;
      prop(
        "board",
        start + bw * (j + 0.5) + age * 0.15,
        y + 15 + age * age * 0.27,
        bw + 3,
        35,
        2,
        age * (j % 2 ? -1 : 1) * 1.65,
      );
    }
  } else {
    const roof = a?.kind === "up";
    if (suspended) prop("truss", mid, y + 68, width - 4, 94, -1);
    else if (roof || i % 4 === 0 || !b) {
      prop("tower", mid, y + 257, width - 12, 454, -2);
      prop("tower", mid, y + 707, width - 12, 454, -2);
    } else if (width > 270) prop("arch", mid, y + 223, width - 6, 403, -1);
    else prop("truss", mid, y + 76, width - 4, 111, -1);
    const roofId = nextId();
    const tile = grass(
      w,
      roofId,
      start,
      y,
      width,
      b?.fork || b?.kind === "up" || b?.kind === "left" ? 2 : 0,
    );
    tile.sortingLayer = 2;
  }
}
function decorate(
  a: Step | undefined,
  b: Step | undefined,
  t: number,
  start: number,
  y: number,
  width: number,
  i: number,
  prop: Prop,
) {
  if (a?.kind === "down" && !a.drop)
    prop("gate", a.x + 92, y - 207, 104, 260, 3);
  if (b?.spring) {
    const age = t - b.at,
      press = age >= -5 && age < 5 ? (1 - Math.abs(age) / 5) * 12 : 0;
    prop("pad", b.x, y + 18 + press * 0.5, 104, 45 - press, 3);
    if (age < 0)
      prop("up", b.x + 24, y - 60 + Math.sin(t * 0.16) * 5, 46, 48, 3);
  }
  if (b?.drop && !b.fork && t < b.at + 8)
    prop("down", b.x + 66, y - 42 + Math.sin(t * 0.12) * 6, 52, 51, 3).flipY =
      true;
  if (!b)
    prop("sign", start + (i === 0 ? 218 : width * 0.52), y - 43, 74, 95, -1);
  if (b?.zip) {
    const len = Math.hypot(b.dx, b.dy),
      dz = (Math.atan2(b.dy, b.dx) * 180) / Math.PI;
    for (const u of [0, 1])
      prop("mast", b.x + u * b.dx, b.y + u * b.dy - 89, 52, 209, -1);
    prop("wire", b.x + b.dx / 2, b.y + b.dy / 2 - 168, len, 7, 1, dz);
    const u = clamp((t - b.at) / b.span);
    prop(
      "pulley",
      b.x + b.dx * u - 24 * Math.sin((dz * Math.PI) / 180),
      b.y + b.dy * u - 168 + 24 * Math.cos((dz * Math.PI) / 180),
      62,
      77,
      3,
      dz,
    );
  }
}
function starsPath(b: Step, t: number, prop: Prop) {
  const countStars = b.spring ? 5 : 3;
  for (let n = 1; n <= countStars; n++) {
    const u = n / (countStars + 1);
    if (t - b.at > u * b.span - 5) continue;
    const h = starHeight(b);
    prop(
      "spark",
      b.x + b.dx * u,
      b.y - 43 + b.dy * u - 4 * u * (1 - u) * h + 3 * Math.sin(t * 0.15 + n),
      16 + (n % 2) * 3,
      22,
      3,
    );
  }
}
function starHeight(b: Step) {
  return b.spring ? 151 : b.type === "climb" ? 70 : 102;
}
