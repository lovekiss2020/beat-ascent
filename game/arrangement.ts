import type levels from "./levels/playable.json";
import { atIndex } from "./required";

type Chart = (typeof levels)[number];
type Note = Chart["pool"][number];
// Two phrases around the first fork, then the inverted bridge and the exit.
// Each letter is one beat. T punches, J jumps, S slides, B bounces, Z zips.
// C-- charges through three walls, X leaves a beat for an optional core.
const charts: Record<string, [string, string, string, string, number]> = {
  grove: ["JTTSJTC--B", "Z", "drive", "BTTTC--SJ", 1],
  storm: ["STTTC--TBT", "S", "rush", "STTC--TJB", 2],
  funk: ["TJTSTTC--T", "B", "break", "JTTBC--TS", 3],
  edm: ["BTTTC--TJT", "Z", "drive", "ZTTTC--TB", 4],
  cipher: ["TSTJTC--TT", "S", "rush", "STTTC--JT", 1],
  cold: ["JTTBC--TST", "J", "drive", "BTTJC--ST", 3],
  lemon: ["TTJTTSC--B", "Z", "break", "ZTTSC--JT", 2],
  rock: ["STTC--TBTJ", "B", "rush", "TTTC--TBS", 4],
  piece: ["TBTJTTC--S", "J", "break", "JTTC--TST", 1],
  smooth: ["ZTTTC--TST", "Z", "drive", "ZTTTC--JS", 3],
  crush: ["TTC--STTJB", "S", "rush", "TTTC--STB", 2],
  freefall: ["BTJTC--STT", "B", "break", "BTTTC--SJ", 4],
  fire: ["STTBC--TTJ", "J", "drive", "TTTBC--TJ", 1],
  seaside: ["JTC--TTSTB", "Z", "rush", "STTC--TTJ", 3],
  mischief: ["TTSJTTC--J", "S", "break", "TTJTC--SB", 4],
  octave: ["JTBTTC--TS", "B", "drive", "BTTC--STJ", 2],
  august: ["ZTTSC--BTT", "Z", "rush", "ZTTJC--TS", 4],
  july: ["TBC--TJTTS", "S", "break", "JTTC--STB", 1],
  cloak: ["TSTTC--BJT", "J", "drive", "STTTC--BT", 2],
  penguin: ["TTTC--STTJ", "B", "rush", "TTTC--TJS", 3],
};
const bridge: Record<string, [number, string]> = {
  drive: [26, "C--JTXT"],
  break: [26, "TJC--XT"],
  rush: [28, "TJTXT"],
};
const types: Record<string, [string, string, number, number]> = {
  T: ["tap", "guard", 0, 10],
  J: ["up", "jump", -24, 24],
  S: ["down", "slide", 0, 20],
  B: ["up", "bounce", -78, 28],
  Z: ["up", "zip", -44, 36],
  C: ["hold", "break", 0, 6],
};

// Expand each arrangement once, before simulation. Position is integrated from
// musical time, so changing one phrase cannot skew later notes or branch joins.
export function arrange(chart: Chart, indices: number[], mask: number) {
  const { grid, header } = chart;
  const old = indices.map((i) => atIndex(chart.pool, i));
  const rows: (Note & { slot: number })[] = [];
  const at = (beat: number) => atIndex(atIndex(grid, beat), 0);
  const original = (slot: number) => rows.push({ ...atIndex(old, slot), slot });
  const pattern = charts[chart.id];
  if (!pattern) {
    old.forEach((_, i) => original(i));
  } else {
    const [opening, ledge, rail, exit, style] = pattern;
    const [end, inverse] = bridge[rail]!;
    function phrase(
      start: number,
      score: string,
      section: number,
      awards: number[],
      inverted = false,
    ) {
      let chain = 0;
      const slots = awards.filter((i) => atIndex(old, i).item);
      let pickup = 0;
      for (const [i, letter] of [...score].entries()) {
        if (letter === "X") continue; // optional core
        const beat = start + i;
        const [kind, type, dy, span] = types[letter === "-" ? "C" : letter]!;
        chain = letter === "C" ? 1 : letter === "-" ? chain + 1 : 0;
        const slot =
          !chain && slots[pickup] !== undefined ? slots[pickup++]! : -1;
        const prior = old[slot];
        const rock = inverted && letter === "J";
        rows.push({
          ...atIndex(old, 0),
          slot,
          at: at(beat),
          beat,
          kind,
          type: rock ? "vault" : type,
          section,
          fork: 0,
          shaft: 0,
          chain,
          item: prior?.item ?? "",
          dy: rock ? 0 : dy,
          span: rock ? 16 : span,
          lift: 0,
          fall: false,
          drop: false,
          zip: letter === "Z",
          spring: letter === "B",
        });
      }
      if (slots.length !== pickup) throw Error("Missing pickup in " + chart.id);
    }
    original(0);
    phrase(5, opening, 0, [1, 2, 3, 4, 5, 6]);
    original(7);
    phrase(20, mask & 1 ? ledge : ledge === "S" ? "B" : "S", 1, [8]);
    function well(
      slot: number,
      start: number,
      finish: number,
      debris: boolean,
    ) {
      const beats = [start, start + 1, start + 2, finish - 1, finish];
      if (finish - start > 4) beats[2] = start + 3;
      if (finish - start === 8)
        beats.splice(1, 3, start + 2, start + 4, start + 6);
      for (let j = 0; j < 4; j++) {
        const beat = atIndex(beats, j),
          span = at(atIndex(beats, j + 1)) - at(beat);
        const direction = j % 2 ? "right" : "left";
        rows.push({
          ...atIndex(old, slot + j),
          slot: slot + j,
          at: at(beat),
          beat,
          span,
          dy: -3 * span,
          kind: debris ? "up" : direction,
          type: debris ? "debris" : direction,
        });
      }
    }
    well(9, 22, end, style === 2 || (style === 4 && !(mask & 1)));
    phrase(end + 1, inverse, 1, [], true);
    original(13);
    phrase(36, exit, 2, [14, 15, 16, 17, 18, 19]);
    original(20);
    original(21);
    phrase(52, mask & 4 ? "Z" : style % 2 ? "B" : "S", 3, [22]);
    well(23, 54, 62, style === 1 || (style === 4 && !!(mask & 4)));
    // Long mixes retain their authored set pieces, with extra attacks on
    // strong transients in open stretches between the larger obstacles.
    for (let i = 27; i < old.length; i++) {
      const e = atIndex(old, i);
      original(i);
      const next = old[i + 1];
      if (
        !next ||
        e.shaft ||
        e.chain ||
        e.lift ||
        e.drop ||
        next.chain ||
        next.shaft
      )
        continue;
      for (let b = e.beat + (e.kind === "tap" ? 1 : 2); b < next.beat; b++) {
        if (at(b) - e.at < e.span + 3) continue;
        const pulse = atIndex(grid, b);
        if (atIndex(pulse, 6) > 0.9 || atIndex(pulse, 4) > 1)
          phrase(b, "T", e.section, []);
      }
    }
  }
  for (const [i, e] of rows.entries()) {
    if (e.shaft) continue;
    const room = (rows[i + 1]?.at ?? header.finish) - e.at;
    const jump = e.kind === "up" && !e.zip;
    const limit = jump
      ? e.spring
        ? 30
        : e.type === "climb"
          ? 26
          : 24
      : e.type === "slide"
        ? 22
        : e.span;
    e.span = Math.min(e.span, limit, room - 3);
    if (e.span < 4) throw Error(chart.id + " overlaps at beat " + e.beat);
  }
  return rows;
}
