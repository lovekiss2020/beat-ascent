import { atIndex } from "./required";
import { fittingRoom } from "./stage";
import { familiar } from "./familiars";
import { momentum } from "./anim/kinetics";
import { contact, rollContact } from "./contact";
import { activeChange, showcase } from "./wardrobe";
import { costume, neonRunner } from "./pieces";
import type { Style } from "./style";
import { arcY, diveY, rescue, shaftHeight, unsupported } from "./flight";
import { portals, gravityFrame, launchTick, relay } from "./portal";
import { slope } from "./slopes";
import { burstOffset, landingBeat } from "./combat";
import { currentStyle } from "./style";
import { backdrop, streak } from "./pop";
import { camera } from "./camera";
import { hazards } from "./hazards";
import { attack } from "./anim/strike";
import type { IWorld } from "@engine/simulation/types";
import { sprite, hide, clamp, smooth, ride } from "./pieces";
import { songs, speed, distance, type Step } from "./course";
import type { Run } from "./state";
import { terrain } from "./terrain";
import { fallOffset, ruinLeap } from "./ruins";
import { courier, jumpHeight, type Move } from "./anim/courier";
function dust(
  w: IWorld,
  s: Run,
  t: number,
  cx: number,
  cy: number,
  x: number,
  y: number,
  move: Move,
  velocity: number,
) {
  const time =
    t -
    (atIndex(songs, s.track)
      .level.quakes.filter((q) => q <= t)
      .at(-1) ?? -200);
  for (let j = 0; j < 15; j++) {
    const id = "rubble" + j;
    if (time > 111) {
      hide(w, id);
      continue;
    }
    const age = Math.max(0, time - j * 2);
    const d = 9 + ((j * 17) % 37);
    const rock = sprite(
      w,
      id,
      3,
      cx - 580 + ((j * 367) % 1300) - age * 1.3,
      cy - 396 - ((j * 89) % 240) + age * age * 0.24,
      d,
      d,
      "land-rock",
    );
    rock.rotationDeg = (age * 7 + j * 34) % 360;
  }
  for (let j = 0; j < 5; j++) {
    const id = "trail" + j;
    const sprint =
      move === "run" && (s.combo >= 3 || t < 85) && s.mode === "run";
    if (!sprint && !["dash", "plunge", "zip"].includes(move)) {
      hide(w, id);
      continue;
    }
    const dive = move === "plunge",
      z = (j * 39 + t * 13) % 99;
    const stroke = sprite(
      w,
      id,
      4,
      x + (dive ? j * 33 - 65 : -54 - z),
      y + (dive ? -120 - z : j * 24 - 100),
      (42 + z * 0.43) * (dive ? 0.36 + clamp(velocity / 11) : 1),
      7,
      "land-speed",
    );
    stroke.rotationDeg = dive ? 83 : move === "zip" ? 19 : 0;
    stroke.alphaPct = sprint
      ? Math.round((32 + Math.min(30, s.combo * 2)) * (1 - z / 99))
      : dive
        ? Math.round(82 * clamp(velocity / 9))
        : 84;
  }
}
type Movement = {
  x: number;
  y: number;
  move: Move;
  tick: number;
  leap?: number;
  exit?: boolean;
};
function kick(s: Run, t: number): Movement | undefined {
  for (const a of atIndex(songs, s.track).level.shafts) {
    if (t < a.start || t >= a.end) continue;
    for (let i = a.index; i < a.index + 4; i++) {
      const e = atIndex(s.route, i),
        elapsed = t - e.at;
      if (elapsed < 0 || elapsed >= e.span) continue;
      // Hold the contact until the swipe. Missing the window costs a heart
      // and triggers a visible slip followed by the emergency line.
      const expiry = 12 + Math.max(0, s.offset);
      const delay =
        atIndex(s.hits, i) < 0
          ? expiry
          : Math.max(0, atIndex(s.hits, i) - e.at);
      const u = clamp((elapsed - delay) / (e.span - delay));
      const missed = atIndex(s.hits, i) < 0 && elapsed >= expiry;
      if (e.kind === "up") return ruinLeap(e, elapsed, delay, u, missed);
      const position = missed
        ? rescue(e, u, 0)
        : { x: e.x + e.dx * u, y: e.y + arcY(e.dy, shaftHeight(e), u) };
      return {
        ...position,
        move: e.kind === "left" ? "left" : "right",
        tick: u * 34,
        exit: i === a.index + 3,
      };
    }
  }
}
export function motion(s: Run, t: number): Movement {
  const base = pathMotion(s, t);
  const age = t - s.freeAt;
  if (age < 0 || age >= 18 || base.move !== "run") return base;
  const u = (age + 1) / 19;
  const axis = gravityFrame(s, t, base.y).axis;
  return s.freeMove === "up"
    ? {
        ...base,
        y: base.y - axis * 70 * 4 * u * (1 - u),
        move: "jump",
        tick: u * 34,
      }
    : { ...base, move: "down", tick: u * 34 };
}
function pathMotion(s: Run, t: number): Movement {
  if (
    [
      "cover",
      "shop",
      "journal",
      "guide",
      "select",
      "settings",
      "measure",
    ].includes(s.mode)
  )
    return { x: 528, y: 417, move: "jump", tick: 12 };
  const airborne = kick(s, t);
  if (airborne) return airborne;
  const x = distance(t, s.track);
  // On the fastest tracks a calibrated early swipe can already be judged
  // several frames before the preceding contact. Finish the old flight,
  // then spend the buffered input on the very next frame.
  let i = s.index - 1;
  const previous = s.route[i - 1];
  if (previous && t <= previous.at + previous.span) --i;
  const e = s.route[i],
    prior = s.route[i - 1];
  if (!e)
    return {
      x,
      y: atIndex(s.route, 0).y + unsupported(atIndex(s.route, 0), t),
      move: "run",
      tick: t,
    };
  const ended = prior ? prior.at + prior.span : 0;
  const onLift = prior?.lift ? ride(t, ended, e.at, prior.lift) : 0;
  // A shaft can only begin on the launch deck, at the scheduled contact.
  if (e.shaft === 1 && t < e.at)
    return { x, y: e.y + onLift, move: "run", tick: t };
  const end = e.at + e.span;
  if (t >= end || e.kind === "tap" || e.chain || e.shaft) {
    const next = s.route[i + 1];
    const y = next
      ? next.y + ride(t, end, next.at, e.lift) + unsupported(next, t)
      : e.y + e.dy;
    return { x, y: y + onLift, move: "run", tick: t };
  }
  const missed = atIndex(s.hits, i) < 0;
  const start = Math.max(
    ended + 1,
    missed ? s.missAt : launchTick(s, e, atIndex(s.hits, i)),
  );
  if (e.fork === 2 && t < start)
    return { x, y: e.y + onLift, move: "run", tick: t };
  const u = clamp((t - start) / (end - start));
  if (missed && !e.drop) {
    if (e.type === "slide") return { x, y: e.y + onLift, move: "run", tick: t };
    // Lose height, recover over the broken rim, then land from above.
    const low = unsupported(e, start) + 34 * Math.sin(u * Math.PI) ** 2;
    const rescue = smooth(clamp((u - 0.12) / 0.59));
    const y =
      low + (e.dy - 19 - low) * rescue + 19 * clamp((u - 0.71) / 0.29) ** 2;
    return { x, y: e.y + y + onLift, move: "run", tick: t };
  }
  const move: Move = e.drop
    ? "plunge"
    : e.zip
      ? "zip"
      : e.kind === "down"
        ? "down"
        : e.type === "climb"
          ? "up"
          : "jump";
  // Show the first takeoff pose on the sampled input frame. Ease the
  // one-frame lead away by landing, without moving the authored endpoint.
  const phase = clamp(u + (1 - u) / (end - start + 1));
  return {
    x,
    y: crossing(e, move, phase, start, t) + onLift,
    move,
    tick: 34 * phase,
  };
}
function crossing(e: Step, move: Move, u: number, start: number, t: number) {
  if (e.type === "vault") return e.y + 4 * 76 * u * (1 - u);
  if (e.drop) return e.y + diveY(e, start, t);
  if (e.zip) {
    const hold = smooth(clamp(u * 6)) * (1 - clamp((u - 0.8) * 5) ** 2);
    const rail = clamp((t - e.at) / e.span);
    return e.y + e.dy * (u + (rail - u) * hold) - 36 * hold;
  }
  if (move !== "jump" && move !== "up") return e.y + e.dy * u;
  const arc = e.spring ? 141 : move === "up" ? 80 : 93;
  // Scale down the arc on a very late jump instead of playing an entire
  // high jump in half its original time. Keep enough height to clear the rim.
  const remaining = clamp((e.at + e.span - start + 3) / e.span);
  const height = Math.max(Math.abs(e.dy) * 0.5, arc * remaining ** 0.75);
  // Advance on the press frame. Blend in the rise curve near the apex,
  // preserving the ballistic launch and landing velocities at either end.
  const f = clamp((t - start + 1) / (e.at + e.span - start + 1));
  const base = 4 * f * (1 - f);
  const shape =
    base *
    ((jumpHeight(move, f - 1 / 34) +
      2 * jumpHeight(move, f) +
      jumpHeight(move, f + 1 / 34)) /
      4 -
      base);
  return (
    e.y +
    arcY(e.dy, height, f, unsupported(e, start - 1)) -
    height * shape * 0.35
  );
}
export function paint(w: IWorld, s: Run) {
  const cover = [
      "cover",
      "shop",
      "journal",
      "guide",
      "select",
      "settings",
      "measure",
    ].includes(s.mode),
    t = cover ? 0 : s.song;
  const { outfit, terrain: map } = currentStyle(w);
  const neon = map !== "green" && map !== "dusk";
  const { cx, cy } = camera(s, t);
  const f = s.mode === "cover" ? activeChange(w) : undefined;
  // The opaque centre of the diagonal panel covers the background swap.
  if (f?.key !== "terrain" || f.age >= 10)
    backdrop(w, cx, cy, cover, t, neon, map, s.mode === "shop");
  if (cover) {
    const { skin, parts } =
      s.mode === "shop"
        ? fittingRoom(w, cx, cy, outfit)
        : showcase(w, cx, cy, outfit, f);
    drawHero(w, parts, false, t, skin);
    wind(w, cx, cy, neon);
    return;
  }
  const { x: road, y: base, move, tick, exit, leap } = motion(s, t);
  const warp = relay(w, s, t);
  const x = road + burstOffset(s, t) + warp.shift;
  const ramp = slope(s, x);
  const y = base + ramp.dy;
  const gate = gravityFrame(s, t, y);
  const { ground, axis } = gate;
  const upside = axis < 0;
  const angle = (ramp.deg * Math.PI) / 180;
  terrain(w, s, t, cx);
  portals(w, s, t, cx);
  const action =
    move === "run" ||
    (t - s.swingAt < 20 && !leap && move !== "left" && move !== "right")
      ? attack(s, t)
      : undefined;
  const entry = atIndex(songs, s.track).level.shafts.find(
    (a) =>
      t < a.start &&
      t >= a.start - 9 &&
      atIndex(s.route, a.index).kind !== "up",
  );
  const prev = s.route[s.index - 1];
  const landed =
    move === "run" &&
    prev &&
    !prev.chain &&
    prev.kind !== "tap" &&
    prev.type !== "slide" &&
    atIndex(s.hits, s.index - 1) >= 0
      ? t - prev.at - prev.span
      : -1;
  const strideClock = t + atIndex(songs, s.track).extra(t) / speed;
  const next = s.route[s.index];
  const damp = landingBeat(s);
  const impactTime = prev ? prev.at + prev.span : 0;
  const elapsed = t - impactTime;
  const rolling =
    prev?.drop &&
    prev.dy >= 175 &&
    damp === s.absorbAt &&
    t >= damp &&
    elapsed >= -6 &&
    elapsed < 14;
  // Fast charts shorten the recovery, never the duration of the dive.
  const rollLength = Math.min(
    20,
    Math.max(13, (next?.at ?? impactTime + 20) - impactTime + 4),
  );
  const prep =
    move === "run" &&
    !action &&
    next &&
    next.kind === "up" &&
    !next.shaft &&
    !next.zip
      ? next.at - t
      : -1;
  const vy = move === "run" || move === "down" ? 0 : base - motion(s, t - 1).y;
  const impact =
    landed >= 0 && landed < 20
      ? motion(s, impactTime).y - motion(s, impactTime - 1).y
      : 0;
  const kinetics = momentum(
    vy,
    impact,
    prep,
    rolling ? elapsed : -7,
    rollLength,
  );
  const parts = courier(
    move,
    move === "run" ? strideClock + (s.mode === "won" ? s.finale : 0) : tick,
    strideClock + (s.mode === "won" ? s.finale : 0),
    x,
    y,
    1.12,
    false,
    !!exit,
    action,
    entry && move === "run" ? (t + 9 - entry.start) / 9 : 0,
    landed,
    leap,
    neonRunner(outfit),
    kinetics,
    gate.turn ? gate : undefined,
  );
  const runningLeft = atIndex(parts, 0).flip;
  const roll = gate.turn + kinetics.turn;
  const rotation = (roll * Math.PI) / 180;
  const cos = Math.cos(rotation),
    sin = Math.sin(rotation);
  const size = warp.scale * (1 - 0.095 * kinetics.tuck);
  const pivot = 54 - kinetics.tuck * 15;
  const side = upside ? -1 : 1;
  for (const p of parts) {
    // Rotate the skeleton about the moving centre of mass. The half twist
    // changes which side we see, not the vertical scale or the travel direction.
    const dx = (p.x - x) * side;
    const dy = p.y - y + pivot;
    const qx = dx * cos - dy * sin;
    const qy = dx * sin + dy * cos;
    const localY = qy * size - pivot * axis + kinetics.lower * 0.38;
    p.x = x + qx * size * Math.cos(angle) - localY * Math.sin(angle);
    p.y = ground + qx * size * Math.sin(angle) + localY * Math.cos(angle);
    p.deg = Math.round(ramp.deg + side * p.deg + roll);
    if (upside) p.flip = !p.flip;
    p.w *= size;
    p.h *= size;
  }
  if (rolling)
    rollContact(parts, ground, outfit, (20 * (elapsed + 6)) / rollLength);
  contact(
    w,
    x,
    ground,
    landed,
    kinetics,
    distance(t, s.track) - distance(t - landed, s.track),
    move,
    ramp.deg,
    upside,
    gate.tuck ? 0 : warp.scale,
  );
  hazards(
    w,
    s,
    t,
    x,
    ground,
    action,
    cx,
    parts.find(
      (p) =>
        p.id === (action?.clip === "charge" ? "nearShoulder" : "nearGlove"),
    )!,
    upside,
  );
  familiar(w, outfit, action, x, ground, upside, gate.tuck, t);
  if (s.mode === "won") {
    const zoom = smooth(clamp(s.finale / 11));
    for (const p of parts) {
      p.x = x + (p.x - x) * (1 + zoom * 1.38);
      p.y = ground + (p.y - ground) * (1 + zoom * 1.38) - zoom * 28;
      p.w *= 1 + zoom * 1.38;
      p.h *= 1 + zoom * 1.38;
      if (s.finale >= 10) p.hidden = true;
    }
  }
  drawHero(w, parts, t - s.missAt < 32, t);
  if (neon)
    streak(
      w,
      move,
      tick,
      x,
      ground,
      runningLeft,
      action?.clip === "charge",
      upside,
      t,
      vy,
    );
  dust(w, s, t, cx, cy, x, ground, move, vy);
  wind(w, cx, cy, neon);
  puffs(w, s, t);
}
function drawHero(
  w: IWorld,
  parts: ReturnType<typeof courier>,
  blink: boolean,
  t: number,
  outfit?: Style["outfit"],
) {
  for (const p of parts) {
    const r = sprite(
      w,
      "courier-" + p.id,
      p.layer,
      p.x,
      p.y,
      p.w,
      p.h,
      "rb-" + p.drawing,
    );
    // Keep position and angle on the same pose when a menu rig fills the screen.
    r.noInterp = !!outfit;
    if (outfit) r.spriteId = costume("rb-" + p.drawing, outfit);
    r.sortingLayer = p.layer;
    if (p.hidden) r.visible = false;
    r.flipX = p.flip;
    r.rotationDeg = p.deg;
    if (blink) r.alphaPct = Math.floor(t / 4) % 2 ? 55 : 96;
  }
}
function wind(w: IWorld, cx: number, cy: number, neon: boolean) {
  // White seed puffs and windblown leaves are foreground parallax, above the moving skyline.
  for (let i = 0; i < 12; i++) {
    const a = w.time.tick + i * 767;
    const px = cx + 702 - ((a * (0.9 + (i % 4) * 0.31)) % 1404);
    const py =
      cy -
      418 +
      ((a * (0.32 + (i % 3) * 0.12)) % 836) +
      Math.sin(a * 0.037) * 21;
    const leaf = sprite(
      w,
      "leaf" + i,
      1,
      px,
      py,
      15 + (i % 5),
      8 + (i % 3),
      "",
    );
    leaf.visible = true;
    leaf.rotationDeg = Math.floor(30 * Math.sin(a * 0.04) - 25);
    leaf.parts = [
      {
        shape: "polygon",
        points: [-1, 0, -0.1, -0.94, 1, 0, 0.16, 1],
        w: 1,
        h: 1,
        dx: 0,
        dy: 0,
        fill: neon
          ? ["#e1ff02", "#fcffff", "#25f6eb", "#ff3a88"][i % 4]
          : i % 3
            ? "#adce35"
            : "#f7ffb1",
      },
    ];
  }
}
function puffs(w: IWorld, s: Run, t: number) {
  const event = s.route[s.index - 1];
  const debris = event?.shaft && event.kind === "up";
  const age =
    t -
    (event?.shaft
      ? Math.max(s.hitAt, event.at) + (debris ? 0 : 6)
      : event
        ? launchTick(s, event, s.hitAt)
        : s.hitAt);
  const sinking =
    debris && event.shaft > 1 ? fallOffset(Math.max(0, s.hitAt - event.at)) : 0;
  for (let j = 0; j < 5; j++) {
    if (age >= 17 || age < 0 || !event || event.chain || event.kind === "tap") {
      hide(w, "puff" + j);
      continue;
    }
    const f = event,
      d = 7 + j * 2;
    const puff = sprite(
      w,
      "puff" + j,
      4,
      (f.shaft ? f.x : distance(t - age, s.track)) -
        (f.shaft && f.dx < 0 ? -1 : 1) * (j * 3 + age * 1.7),
      gravityFrame(s, t - age, f.y + sinking + slope(s, f.x).dy).ground -
        (f.type === "vault" ? -1 : 1) * (2 + age * (0.4 + (j % 3))),
      d,
      d,
      "",
    );
    puff.visible = true;
    puff.alphaPct = Math.round((1 - age / 17) * 96);
    puff.parts = [
      { shape: "circle", dx: 0, dy: 0, w: 1, h: 1, fill: "#ffffe0" },
    ];
  }
}
