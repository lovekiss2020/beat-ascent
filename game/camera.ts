import { atIndex } from "./required";
import { slope } from "./slopes";
import { air } from "./anim/kinetics";
import { clamp, smooth } from "./pieces";
import { songs, speed, distance } from "./course";
import type { Run } from "./state";

// Ease into a fixed horizontal centre so both walls stay visible for all four kicks.
// Start panning toward the exit on the last leap, before the next fork comes into view.
function horizontal(t: number, track: number) {
  const { level, extra } = atIndex(songs, track);
  for (const a of level.shafts) {
    const lead = 324 + a.width / 2,
      span = (2 * lead) / speed,
      center = a.x - a.width / 2;
    const before = a.start - t + (extra(a.start) - extra(t)) / speed,
      after = t - a.end;
    if (before > 0 && before < span)
      return center - (speed * before * before) / (2 * span);
    if (before <= 0 && after < -58) return center;
    if (after >= -58 && after <= 20) {
      // A charge can start before the pan finishes. Carry its travel through
      // the exit so the handoff to distance() and the follow lag agree.
      const sprint = extra(t) - extra(a.end);
      return (
        center + (lead + speed * after) * smooth((after + 58) / 78) + sprint
      );
    }
  }
  return distance(t, track) + 324;
}
function rise(t: number) {
  const w = 14;
  return t < -w ? 0 : t > w ? t : (t + w) ** 2 / (4 * w);
}
export function camera(s: Run, t: number) {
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
    return { cx: 830, cy: 358 };
  let y = atIndex(s.route, 0).y;
  for (const [i, e] of s.route.entries()) {
    if (t < e.at - 28) break;
    if (e.shaft) continue;
    const choice = e.fork ? atIndex(s.choiceAt, e.fork - 1) : e.at - 9;
    if (e.fork && choice < 0) break;
    // On a dive keep the lip steady past takeoff. Following the full
    // descent immediately makes a falling runner appear to float upward.
    // Let the camera settle through the landing and the next stride.
    const start = Math.max(choice, e.at + (e.drop ? 7 : -12));
    const end = e.at + e.span;
    const settle = e.drop ? 25 : 9;
    const u = clamp((t - start) / (end + settle - start));
    const progress = smooth(u);
    y += e.dy * progress;
    if (e.drop && !e.fork) {
      // Reveal the top of deep elevator decks before the player commits.
      const preview = smooth(clamp((t - e.at + 28) / 28));
      y += Math.max(0, e.dy - 187) * preview * (1 - progress);
    }
    if (e.spring) y -= 58 * Math.sin(Math.PI * u) ** 2;
    // Stay on the chart clock. A single downward overshoot starts when the
    // deck is reached, even when the player triggered the dive early.
    const age = t - end;
    if (age >= 0 && age < 16 && (e.drop || e.spring || e.fall)) {
      const weight = e.drop ? clamp((e.dy - 48) / 160) : 0.55;
      y += weight * air("landingPan", age);
    }
    const next = s.route[i + 1];
    if (e.lift && next)
      y -= e.lift * smooth(clamp((t - end + 2) / (next.at - end + 3)));
  }
  for (const a of atIndex(songs, s.track).level.shafts)
    y -= 3 * (rise(t - a.start) - rise(t - a.end));
  for (const q of atIndex(songs, s.track).level.quakes) {
    const d = t - q;
    if (d >= 0 && d < 31)
      y += 2.6 * Math.sin(d * 0.55) * Math.sin((Math.PI * d) / 31) ** 2;
  }
  // A soft look-ahead over the crest keeps the gate and landing in view.
  const road = distance(t, s.track);
  y +=
    0.28 * slope(s, road - 45).dy +
    0.41 * slope(s, road).dy +
    0.31 * slope(s, road + 45).dy;
  // Under acceleration the runner moves into the frame. Follow the extra
  // distance with a short delay, then settle without slowing the runner.
  const { extra } = atIndex(songs, s.track);
  const lag = (extra(t) - extra(t - 12)) * 0.8;
  return { cx: horizontal(t, s.track) - lag, cy: y - 126 };
}
