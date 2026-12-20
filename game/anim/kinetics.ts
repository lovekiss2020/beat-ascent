import type { Pose, Channel } from "./angles";
import {
  defineAnimClip,
  evalHermite,
  type AnimClipDef,
} from "@engine/animation/types";
import type { Move } from "./courier";
import { clipAirWeight } from "./airWeight.clip";
import { clipParkour } from "./parkour.clip";
import { clamp } from "../pieces";

function curves(def: AnimClipDef) {
  const channels = new Map(def.tracks.map((tr) => [tr.path, tr]));
  return (name: string, t: number) => {
    const track = channels.get(name);
    return track?.kind === "num" ? evalHermite(track.keys, Math.max(0, t)) : 0;
  };
}
export const air = curves(defineAnimClip(clipAirWeight));
export const rollCurve = curves(defineAnimClip(clipParkour));
export type Momentum = {
  vy: number;
  load: number;
  ready: number;
  tuck: number;
  turn: number;
  lower: number;
  reach: number;
};
const rad = Math.PI / 180;


// Add weight to the keyed poses before solving the planted foot. Positive
// velocity is down. The cap also covers an emergency rope catch or a portal.
export function dynamics(
  a: Pose,
  move: Move,
  t: number,
  landed: number,
  m: Momentum,
  blend: number,
) {
  // Keep the upward pose intact. Give the scarf and pack room to trail
  // further through the last, faster part of a dive.
  const fall = Math.max(-1, Math.min(1, m.vy / (m.vy > 0 ? 16 : 12)));
  const drag = Math.max(0, fall);
  const leaning = move === "jump" || move === "up" || move === "plunge";
  let sink = m.ready;
  if (move === "run" && m.ready > 0) {
    a.coat += m.ready * 1.6 * rad;
    a.head -= m.ready * 1.25 * rad;
    a.pack -= m.ready * rad;
  }
  if (leaning) {
    const dive = move === "plunge";
    const k = blend * rad;
    const lift = air("launch", t) * blend;
    const curl = air("curl", t);
    const reach = air("reach", t);
    const brace = air("brace", t);
    // Knee lift and the follow-through of the trailing foot are staggered.
    a.nearThigh -= k * (curl * 0.84 + brace * 8);
    a.nearShin += k * (curl + 6 * brace);
    a.farThigh -= k * (curl * 0.72 - 5 * brace);
    a.farShin += k * (air("curl", t - 2) * 0.7 - 6 * brace);
    a.nearBoot -= k * (brace * 9);
    a.farBoot += k * (7 * fall - 3 * brace);
    a.coat += k * (dive ? air("plunge", t) : fall * 6 + lift);
    a.head += k * (dive ? -air("plunge", t) * 0.66 : fall * 2 - lift);
    a.nearArm -= reach * k;
    a.farArm += k * (reach * 0.83 + brace * 6);
    a.nearHand += k * (curl * 0.65);
    a.farHand -= k * (reach * 0.5);
    a.pack += k * (air("backpack", t) + 6 * drag);
    // Fabric responds to the actual flight rather than the running clock.
    a.ribbon += k * (fall * (dive ? 6 : 14) + 8 * drag);
    a.stream += k * (fall * (dive ? 3 : 11) + 5 * drag);
    a.tail += k * (9 * fall + air("backpack", t - 2));
    a.sink = (a.sink ?? 0) + lift;
  }
  if (landed >= 0 && landed <= 19) {
    const lag = air("follow", landed) * m.load * rad;
    const hit = air("load", landed) * m.load;
    sink += hit;
    a.coat += hit * 1.38 * rad;
    a.head -= lag * 0.64;
    a.pack -= lag;
    a.nearArm += lag;
    a.farArm += lag * 0.52;
    a.ribbon -= lag * 1.35;
    a.stream -= lag * 1.18;
    a.tail += lag * 0.8;
  }
  return sink;
}

// The head goes between the forearms and both knees flex during a shoulder
// roll. Keep the individual joint lengths, including the boot pivots.
export function tuckPose(a: Pose, m: Momentum) {
  const curl = m.tuck;
  if (curl <= 0) return;
  const pull = (name: Channel, angle: number) => {
    a[name] += curl * (angle * rad - a[name]);
  };
  pull("coat", 51);
  pull("head", 21);
  pull("pack", -22);
  pull("nearThigh", -109);
  pull("nearShin", 131);
  pull("nearBoot", -19);
  pull("farThigh", -92);
  pull("farShin", 120);
  pull("farBoot", -16);
  pull("nearArm", -67 - m.reach);
  pull("nearHand", -58);
  pull("farArm", -61 - m.reach);
  pull("farHand", -66);
  pull("ribbon", -23);
  pull("tail", 22);
  pull("stream", -17);
  // The scarf keeps following the airflow as the shoulders turn under it.
  const wind = (m.turn > 180 ? m.turn - 360 : m.turn) * rad;
  a.ribbon -= wind;
  a.stream -= wind;
}

export function momentum(
  vy: number,
  impact: number,
  prep: number,
  contact: number,
  rollLength: number,
): Momentum {
  const t = clamp((contact + 6) / rollLength) * 20;
  const tuck = rollCurve("tuck", t);
  return {
    vy,
    load: clamp((impact - 3) / 13),
    ready: prep >= 0 && prep < 6 ? rollCurve("prepare", 6 - prep) : 0,
    turn: rollCurve("turn", t),
    tuck,
    lower: rollCurve("lower", t),
    reach: rollCurve("reach", t),
  };
}
