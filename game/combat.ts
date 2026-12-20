import { atIndex } from "./required";
import { hitTicks, holding, perfectTicks } from "./input";
import type { IWorld } from "@engine/simulation/types";
import { distance, songs } from "./course";
import type { Run } from "./state";
import { counterFrame } from "./anim/strike";
import { clamp, smooth } from "./pieces";
import { gateTimes } from "./portal";

// Optional breakables live in gaps shared by both branches. Missing one
// never costs a heart, changes the official note count or erases a combo.
export const targets = (s: Run) => atIndex(songs, s.track).coreBeats;
export const timing = (s: Run, beat: number) =>
  atIndex(atIndex(songs, s.track).level.grid, beat).at;
export function landingBeat(s: Run) {
  const e = s.route[s.index - 1];
  return e?.drop && atIndex(s.hits, s.index - 1) >= 0
    ? timing(s, e.beat + 1)
    : -200;
}
// Carry the shoulder through the landing instead of rolling in place.
// Resolve from the stored absorb beat so changing route index cannot snap
// the runner backwards. Ease back into stride before the next input window.
export function rollTravel(s: Run, t: number) {
  const beat = s.absorbAt;
  if (beat < 0 || t < beat || t > beat + 60) return 0;
  const i = s.route.findIndex(
    (e) => e.drop && e.dy >= 175 && timing(s, e.beat + 1) === beat,
  );
  if (i < 0) return 0;
  const e = atIndex(s.route, i);
  const age = t - e.at - e.span;
  const room = (s.route[i + 1]?.at ?? t + 45) - e.at - e.span;
  const rise = Math.min(10, room * 0.45);
  const settle = Math.min(26, room - rise - 2);
  if (age <= 0 || settle <= 0 || age >= rise + settle) return 0;
  const lead = Math.min(50, settle * 1.8);
  return (
    lead *
    smooth(clamp(age / rise)) *
    smooth(clamp((rise + settle - age) / settle))
  );
}
export function burstOffset(s: Run, t: number) {
  const slide = atIndex(s.route, 2);
  const down =
    slide.type === "slide" && atIndex(s.hits, 2) >= 0
      ? t - atIndex(s.hits, 2)
      : -1;
  const exit = t - gateTimes(s).end;
  const burst = (age: number, lead: number, span: number, strength: number) =>
    strength *
    smooth(clamp(age / lead)) *
    smooth(clamp((lead + span - age) / span));
  // Lunge once per press. The release has no discontinuity in world space.
  const drive = s.chargeBoost ? burst(t - s.chargeAt, 8, 31, 66) : 0;
  return (
    burst(down - 4, 11, 22, 24) +
    burst(exit, 7, 21, 17) +
    drive +
    rollTravel(s, t)
  );
}
export function combat(
  w: IWorld,
  s: Run,
  t: number,
  act: string,
  button: boolean,
) {
  const previous = s.route[s.index - 1];
  const absorb = landingBeat(s);
  const gap = t - s.offset - absorb;
  if (
    Math.abs(gap) <= perfectTicks &&
    s.absorbAt !== absorb &&
    (act === "tap" || act === "down")
  ) {
    s.absorbAt = absorb;
    s.score += 100;
    s.message = "卸力  +100";
    s.until = absorb + 21;
    return "";
  }
  if (
    previous?.drop &&
    t === previous.at + previous.span &&
    atIndex(s.hits, s.index - 1) >= 0
  ) {
    w.emit("camera-shake", { mag: s.absorbAt === absorb ? 2 : 4, dur: 6 });
  }
  const next = s.route[s.index];
  const busy =
    previous &&
    ((previous.shaft && t < previous.at + previous.span) ||
      (previous.chain && t < previous.at + 13 + previous.chain) ||
      ((previous.drop || previous.zip || previous.type === "slide") &&
        t < previous.at + previous.span));
  const grounded =
    t - s.freeAt >= 18 &&
    (!previous ||
      previous.kind === "tap" ||
      previous.chain ||
      t >= previous.at + previous.span) &&
    !atIndex(songs, s.track).level.shafts.some(
      (a) => t >= a.start && t < a.end,
    );
  const charging =
    grounded && (act === "hold" || (s.keys.pad.attack && holding(s.keys)));
  if (charging && (s.chargeAt < 0 || s.chargeEnd >= s.chargeAt)) {
    // Keep the beat-aligned wall burst in charge of the final approach.
    s.chargeAt = t;
    s.chargeBoost = !next || next.at - t > 39;
    s.swingAt = -100;
  } else if (!charging && s.chargeAt > s.chargeEnd) {
    s.chargeEnd = t;
  }
  // A fast follow-up can fall in the last frames of a slide or cable ride.
  const incoming =
    next?.kind === "tap" && Math.abs(t - s.offset - next.at) <= hitTicks;
  const punch = (!busy || incoming) && !charging && (button || act === "tap");
  if (punch) {
    s.strikes = t - s.swingAt <= 40 ? (s.strikes % 3) + 1 : 1;
    s.swingAt = t;
    s.swingPress = t - (button ? 0 : s.keys.released);
    s.chargeAt = s.chargeEnd = -100;
  }
  if (!grounded && s.chargeAt >= 0) s.chargeAt = s.chargeEnd = -100;
  const elapsed = t - s.swingAt;
  const connecting = elapsed >= counterFrame && elapsed <= counterFrame + 2;
  if (connecting || charging) {
    const hand =
      distance(t, s.track) + burstOffset(s, t) + (charging ? 49 : 56);
    for (const [j, beat] of targets(s).entries()) {
      const at = timing(s, beat),
        centre = distance(at, s.track) + 65;
      // A tap on the core is timed from the press. Its wind-up and the
      // player's key-up time must not push a good strike out of reach.
      const pressed = charging ? t - s.keys.ticks + 1 : s.swingPress;
      const aimed =
        Math.abs(pressed - s.offset - at) <= perfectTicks &&
        t >= at + Math.min(0, s.offset);
      if (atIndex(s.cores, j) >= 0 || (!aimed && Math.abs(hand - centre) > 33))
        continue;
      s.cores[j] = t;
      const pts =
        Math.abs(t - at) <= 3 ||
        aimed ||
        (connecting && Math.abs(s.swingAt - at) <= 3)
          ? 100
          : 50;
      s.score += pts;
      s.message = (charging ? "冲碎" : "击碎") + "  +" + pts;
      s.until = t + 18;
      w.emit("camera-shake", { mag: charging ? 5 : 4.2, dur: 7 });
      w.emit("strike-haptic", { strength: 2 });
      w.emit("sfx", {
        name: charging ? "pulse-kick" : "pulse-snare",
        volume: 0.29,
      });
    }
  }
  // Free punches never turn into a wrong-direction warning. Only the
  // incoming projectile note consumes the press as a chart judgement.
  if (
    punch &&
    next?.kind === "tap" &&
    Math.abs(t - s.offset - next.at) <= hitTicks
  )
    return "tap";
  if (charging && next?.chain) return "hold";
  return act === "tap" ? "" : act;
}
