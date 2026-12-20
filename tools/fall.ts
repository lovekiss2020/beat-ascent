import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { air } from "../game/anim/kinetics";
import { camera } from "../game/camera";
import { songs, distance } from "../game/course";
import { arcY, unsupported } from "../game/flight";
import { hitTicks } from "../game/input";
import { launchTick } from "../game/portal";
import { fresh } from "../game/state";
import { motion } from "../game/world";

// Ascending and descending ledges, including a sinking take-off surface.
for (const [dy, h, sunk] of [
  [0, 105, 0],
  [-180, 141, 17],
  [44, 105, 0],
] as const) {
  const height = h * (1 + dy / (4 * h)) ** 2;
  const top = dy - height;
  const peak = 1 / (1 + Math.sqrt(height / (1.42 * (sunk - top))));
  const sample = (u: number) => arcY(dy, h, u, sunk);
  assert.equal(sample(0), sunk);
  assert.equal(sample(peak), top);
  assert.equal(sample(1), dy);
  assert.ok(Math.abs(sample(peak / 2) - top - (sunk - top) / 4) < 1e-6);
  // The last quarter should travel farther than a constant-gravity arc.
  assert.ok(dy - sample(peak + (1 - peak) * 0.75) > 0.47 * height);
}

// The knees take the impact first. The camera follows one tick later.
assert.equal(air("landingPan", 0), 0);
assert.ok(air("load", 3) > air("load", 1));
assert.ok(air("landingPan", 4) > 0 && air("landingPan", 4) <= 4);
assert.ok(air("landingPan", 10) < 0);
assert.equal(air("landingPan", 16), 0);

let dives = 0;
for (const [track, song] of songs.entries()) {
  for (const mask of song.level.routes.keys()) {
    const s = fresh(mask, track);
    s.mode = "run";
    s.choiceAt = s.route.filter((e) => e.fork).map((e) => e.at);
    s.hits = s.route.map((e) => e.at);
    for (const [i, e] of s.route.entries()) {
      if (!e.drop) continue;
      s.index = i + 1;
      const end = e.at + e.span;
      const first = e.at + 7;
      assert.equal(unsupported(e, first - 1), 0);
      assert.ok(unsupported(e, first + 1) > 3 * unsupported(e, first));
      for (const offset of [-hitTicks, 0, hitTicks, hitTicks + 8]) {
        s.hits[i] = e.at + offset;
        if (e.fork) s.choiceAt[e.fork - 1] = atIndex(s.hits, i);
        const start = launchTick(s, e, atIndex(s.hits, i));
        let y = motion(s, start).y;
        let v = -Infinity;
        for (let t = start + 1; t <= end; t++) {
          const p = motion(s, t);
          assert.equal(p.x, distance(t, track));
          assert.ok(
            p.y - y >= v - 1e-6,
            `Dive decelerated on track ${track} at ${t}`,
          );
          v = p.y - y;
          y = p.y;
        }
        assert.equal(y, e.y + e.dy);
        if (offset === 0) assert.ok(v > (2.7 * e.dy) / e.span);
        const cy = (t: number) => camera(s, t).cy;
        let last = cy(end - 1);
        let velocity = last - cy(end - 2);
        for (let t = end; t <= end + 16; t++) {
          const next = cy(t);
          assert.ok(Math.abs(next - last - velocity) < 2);
          velocity = next - last;
          last = next;
        }
        dives++;
      }
      s.hits[i] = e.at;
      if (e.fork) s.choiceAt[e.fork - 1] = e.at;
    }
  }
}
assert.ok(dives > 0);
console.log({ songs: songs.length, dives });
