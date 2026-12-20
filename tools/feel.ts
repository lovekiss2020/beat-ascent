import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { FrameInput } from "@engine/simulation/types";
import { songs } from "../game/course";
import { validOffset } from "../game/calibration";
import type { Run } from "../game/state";
import { chart } from "../spec/trajectories/level-1";
import { level1SceneData, level1SceneFactory } from "../spec/index";

const level = atIndex(songs, 0).level;
function start() {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world;
  const b = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const s = b.data.run as Run;
  const empty = { axes: { horizontal: 0, vertical: 0 }, actions: {} };
  function step(f: FrameInput = empty, cmd = "") {
    if (cmd) b.set("command", cmd);
    w.currentFrameInput = f;
    scene.step();
  }
  function cmd(id: string) {
    step(empty, id);
  }
  const press = { ...empty, actions: { jump: true } };
  function measure(values: number[]) {
    cmd("tune-start");
    const hits = values.map((d, i) => 135 + 30 * i + d);
    for (let t = 1; t <= 361; t++) step(hits.includes(t) ? press : empty);
    assert.equal(s.mode, "settings");
  }
  return { s, step, cmd, measure, press };
}

for (const shift of [-8, 0, 8]) {
  const { s, cmd, measure, step, press } = start();
  cmd("settings");
  measure([shift, shift, shift, shift, shift, shift, -12, 12]);
  assert.equal(s.cal.result, "suggest");
  assert.equal(s.cal.suggested, shift);
  assert.equal(s.offset, 0);
  cmd("tune-apply");
  assert.equal(s.offset, shift);
  measure([0, 1, 0]);
  assert.equal(s.cal.result, "retry");
  cmd("tune-apply");
  assert.equal(s.offset, shift);
  cmd("tune-start");
  step({ ...press, actions: { cancelCalibration: true } });
  assert.equal(s.mode, "settings");
  cmd("tune-back");
  cmd("start");
  assert.equal(s.offset, shift);
  const frames = chart(level, 5, shift);
  for (let t = 1; t <= level.finish; t++) {
    const firstWall = atIndex(atIndex(level.routes, 5), 3).at;
    if (t >= firstWall - 20 && t < firstWall + shift)
      atIndex(frames, t).actions.jump = false;
    step(atIndex(frames, t));
    if (t === 180 + shift - 2) {
      assert.equal(s.blocked, 1);
      assert.equal(s.hitAt, t);
      assert.equal(s.swingAt, t);
    }
  }
  assert.equal(s.mode, "won");
  assert.equal(s.perfect, s.route.length);
  assert.equal(s.broken, 6);
  assert.equal(s.route.filter((e) => e.shaft && e.kind === "up").length, 4);
}
const { cmd, s, step } = start();
cmd("select");
cmd("equip2");
cmd("start");
const frames = chart(level, 5);
frames[105] = atIndex(frames, 120);
frames[120] = atIndex(frames, 121);
for (let t = 1; t <= level.finish; t++) {
  if (t >= 1620 && t <= 1800) atIndex(frames, t).axes = { horizontal: 0, vertical: -1 };
  step(atIndex(frames, t));
  if (t === 109) assert.equal(atIndex(s.hits, 0), 109);
}
assert.equal(s.life, 1);
assert.equal(s.kicks, 5);
assert.equal(s.hits.slice(-4).filter((t) => t >= 0).length, 1);
assert(!validOffset(NaN) && !validOffset(-9) && !validOffset(1.2));
console.log(
  "Early input, down-edge attack, on-beat hold, repeated jumps, calibration, cancellation and 3 complete replays passed.",
);
