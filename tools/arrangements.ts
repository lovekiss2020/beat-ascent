import assert from "node:assert/strict";
import { atIndex } from "../game/required";
import { distance, songs } from "../game/course";
import { point } from "../game/inventory";
import { fresh, type Run } from "../game/state";
import { motion } from "../game/world";
import { gateTimes } from "../game/portal";
import base from "../game/levels/playable.json";
import { level1SceneData, level1SceneFactory } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import type { Blackboard } from "@engine/components/built-in/blackboard";

const signatures = new Set<string>();
let routes = 0;
for (const [track, song] of songs.entries()) {
  const source = atIndex(base, track);
  const opening = atIndex(song.level.routes, 0)
    .filter((e) => e.beat < 16)
    .map((e) => [e.beat, e.kind, e.type]);
  signatures.add(JSON.stringify(opening));
  for (const [mask, route] of song.level.routes.entries()) {
    ++routes;
    const state = fresh(mask, track);
    const gates = gateTimes(state);
    // A denser chart must not grant a second copy of an old pickup.
    const original = atIndex(source.order, mask).flatMap((id, i) => {
      const e = atIndex(source.pool, id);
      const prefix =
        (1 << source.header.forks.filter((t) => t <= e.at).length) - 1;
      return e.item
        ? [[song.audio + "." + (mask & prefix) + "." + i, e.item]]
        : [];
    });
    assert.deepEqual(
      route.flatMap((e, i) =>
        e.item ? [[point(track, mask, i), e.item]] : [],
      ),
      original,
    );
    for (const [i, e] of route.entries()) {
      if (!e.shaft) assert.equal(e.x + e.dx, distance(e.at + e.span, track));
      if (i)
        assert.ok(
          e.at >= atIndex(route, i - 1).at + atIndex(route, i - 1).span,
        );
      if (e.chain === 1)
        assert.deepEqual(
          route.slice(i, i + 3).map((e) => e.chain),
          [1, 2, 3],
        );
    }
    if (track) {
      const inverted = route.filter(
        (e) => e.at > gates.start && e.at < gates.end,
      );
      assert.ok(inverted.some((e) => e.type === "vault"));
      assert.ok(inverted.some((e) => e.kind === "tap"));
      assert.ok(
        route.some((e, i) => e.kind === "tap" && route[i + 1]?.kind === "tap"),
      );
    }
  }
}
assert.equal(signatures.size, songs.length);
const scene = level1SceneFactory(true);
scene.load(structuredClone(level1SceneData));
const world = scene.world;
const s = world.getEntity("route")!.getComponent<Blackboard>("Blackboard")!.data
  .run as Run;
const { level } = atIndex(songs, 0);
const frames = chart(level, 5);
atIndex(frames, 30).axes.vertical = -1;
atIndex(frames, 930).axes.vertical = -1;
for (const t of [145, 205, 955]) atIndex(frames, t).rawKeys = ["KeyX"];
for (let t = 974; t <= 991; t++) atIndex(frames, t).actions.jump = true;
for (const [t, f] of frames.entries()) {
  world.currentFrameInput = f;
  scene.step();
  if (t === 30 || t === 930) assert.equal(motion(s, t).move, "jump");
  if (t === 205) assert.equal(s.strikes, 3);
}
assert.ok(s.railJump && s.railSmash);
assert.equal(s.mode, "won");
assert.equal(s.life, 4);
assert.equal(s.score, 8400 + 500);
console.log({ routes, openings: signatures.size, score: s.score });
