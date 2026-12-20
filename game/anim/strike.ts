import { atIndex } from "../required";
import { hitStop, isStopped } from "@engine/gameplay/juice";
import { clamp, smooth } from "../pieces";
import type { Run } from "../state";
import { holding as isHolding, hitTicks } from "../input";

export type Attack = {
  clip: "charge" | "counter";
  impact?: number;
  strikes?: number;
  frame: number;
  mix: number;
  strength: number;
  contact: boolean;
};

export const counterFrame = 5;
export const holdFrames = (chain: number) => 1 + chain;

// The contact frame is always frame 8, even when the input arrived early.
// Pin the tucked shoulder at impact while the feet and the track keep time.
export function attack(s: Run, t: number): Attack | undefined {
  const prev = s.route[s.index - 1],
    next = s.route[s.index];
  const hit = prev ? atIndex(s.hits, s.index - 1) : -1;
  const age = prev ? t - hit : 1000;
  const holding = isHolding(s.keys);
  const until = next?.chain ? next.at - t : 1000;
  const release = t - s.chargeEnd;
  const wall =
    prev?.chain &&
    hit >= 0 &&
    age < 13 + prev.chain &&
    until > 8;
  const approach = next && holding && until >= 0 && until <= 8;
  if (
    s.chargeAt >= 0 &&
    (holding || wall || (s.chargeEnd >= s.chargeAt && release < 9))
  ) {
    const stop = wall
      ? hitStop(null, hit, holdFrames(prev.chain))
      : undefined;
    const contact = !!stop && isStopped(stop, t);
    const impact = stop
      ? 8 + Math.max(0, t + 1 - stop.untilTick)
      : approach
        ? 8 - until
        : undefined;
    const elapsed = (holding ? t : s.chargeEnd) - s.chargeAt;
    const sustain = holding ? 1 : smooth(clamp((9 - release) / 9));
    const recoil = wall ? smooth(clamp((20 - impact!) / 7)) : 0;
    return {
      clip: "charge",
      frame: elapsed < 12 ? elapsed : 12 + ((elapsed - 12) % 20),
      impact,
      mix: Math.max(
        smooth(clamp((elapsed + 1) / 4)) * sustain,
        recoil,
        approach ? smooth(clamp((5 - until) / 5)) : 0,
      ),
      strength: wall ? prev.chain : approach ? next.chain : 4,
      contact,
    };
  }
  // A visible brace starts immediately. It cannot break the wall unless
  // the button stays down until the hold threshold.
  if (
    !holding &&
    next?.chain === 1 &&
    Math.abs(until) <= hitTicks &&
    s.keys.ticks > 0
  ) {
    const windup = s.keys.ticks / s.keys.threshold;
    return {
      clip: "charge",
      frame: 6 * windup,
      mix: 0.25 + 0.65 * windup,
      strength: 1,
      contact: false,
    };
  }
  const swing = t - s.swingAt;
  if (swing >= 0 && swing < 20) {
    const hit = s.cores.some((k) => k >= s.swingAt) || s.deflectAt >= s.swingAt;
    const stop = hit && swing >= counterFrame;
    return {
      clip: "counter",
      strikes: s.strikes,
      frame: swing - (stop && swing > counterFrame ? 1 : 0),
      mix: smooth(clamp((swing + 1) / 2)) * smooth(clamp((20 - swing) / 7)),
      strength: 0,
      contact: stop && swing <= counterFrame + 1,
    };
  }
}
