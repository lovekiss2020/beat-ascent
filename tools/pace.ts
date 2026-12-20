import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Position } from "@engine/components/built-in/position";
import type { Renderable } from "@engine/components/built-in/renderable";
import { motion } from "../game/world";
import { songs } from "../game/course";
import type { Run } from "../game/state";

let samples = 0,
  decisions = 0,
  maxCameraStep = 0,
  maxCameraAccel = 0,
  maxHorizontal = 0;
function replay(track: number, mask: number, offset: number | "skip") {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world,
    bb = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const state = bb.data.run as Run;
  if (track > 0) atIndex(state.records, track - 1).stars = 1;
  state.track = track;
  const level = atIndex(songs, track).level,
    driver = chart(level, mask, offset === "skip" ? 0 : offset);
  const pos = (k: string) =>
    w.getEntity(k)!.getComponent<Position>("Position")!;
  const view = (k: string) =>
    w.getEntity(k)!.getComponent<Renderable>("Renderable")!;
  let lastX = 0,
    lastY = 0,
    lastCam = 0,
    lastVy = 0;
  const auto = level.routes.map((_, i) => chart(level, i));
  const previews = new Map<string, string>();
  for (let t = 0; t <= level.finish; t++) {
    const f =
      offset === "skip"
        ? atIndex(atIndex(auto, state.mask), t)
        : atIndex(driver, t);
    if (offset === "skip" && level.forks.includes(t)) f.axes.vertical = 0;
    w.currentFrameInput = f;
    scene.step();
    assert.equal(state.song, t);
    const { x, y } = motion(state, t),
      cx = pos("focus").x / 65536,
      cy = pos("focus").y / 65536;
    assert.ok(Number.isFinite(y) && Number.isFinite(cy));
    if (t) {
      for (const a of level.shafts)
        if (t >= a.start - 11 && t <= a.start)
          assert.equal(y, atIndex(state.route, a.index).y, "entry surface");
      const axis = x - lastX,
        well = level.shafts.find((a) => t > a.start && t <= a.end);
      const inSprint = atIndex(songs, track).boosts.some(
        ({ a, b }) => t > a && t <= b,
      );
      if (!well && inSprint) {
        assert.ok(axis >= level.speed && axis <= 3 * level.speed);
        if (state.route.some((e) => e.chain === 2 && t === e.at))
          assert.equal(axis, 3 * level.speed);
      } else if (!well) assert.equal(axis, level.speed);
      else {
        const step = state.route.find(
          (e) => e.shaft && t > e.at && t <= e.at + e.span,
        )!;
        assert.ok(axis * step.dx >= 0);
        if (offset === 0)
          assert.ok(Math.abs(axis - step.dx / step.span) < 1e-7);
      }
      if (
        !atIndex(songs, track).boosts.some(
          ({ a, b }) => t > a && t <= b + 12,
        ) &&
        !level.shafts.some((a) => t >= a.start - 194 && t <= a.end + 56)
      )
        assert.equal(cx - lastCam, level.speed);
      maxHorizontal = Math.max(maxHorizontal, Math.abs(cx - lastCam));
      maxCameraStep = Math.max(maxCameraStep, Math.abs(cy - lastY));
      maxCameraAccel = Math.max(maxCameraAccel, Math.abs(cy - lastY - lastVy));
      lastVy = cy - lastY;
      samples++;
    }
    lastX = x;
    lastCam = cx;
    lastY = cy;
    for (const i of atIndex(songs, track).forks) {
      const e = atIndex(state.route, i),
        d = t - e.at;
      if (d < -65 || d > 15) continue;
      if (d === 0) decisions++;
      for (const suffix of ["u", "d"]) {
        const key = "floor" + (i + 1) + suffix + "_0",
          p = pos(key),
          v = view(key);
        const surface = JSON.stringify([
          p.x,
          p.y,
          v.sizePx,
          v.spriteId,
          v.alphaPct,
          v.visible,
        ]);
        assert.ok(v.visible && v.alphaPct === 100);
        if (!previews.has(key)) previews.set(key, surface);
        assert.equal(surface, previews.get(key), key + " tick " + t);
      }
    }
  }
  assert.equal(state.mode, "won");
  assert.equal(state.life, offset === "skip" ? 2 : 4);
  if (offset !== "skip") assert.equal(state.mask, mask);
}
for (const track of songs.keys())
  for (const offset of [-11, 0, 11, "skip"] as const)
    replay(track, offset === -11 ? 2 : 5, offset);
console.log({
  samples,
  decisions,
  maxCameraStep,
  maxCameraAccel,
  maxHorizontal,
});
assert.ok(maxCameraStep < 12 && maxCameraAccel < 2 && maxHorizontal <= 16);
