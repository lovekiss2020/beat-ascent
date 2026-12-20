import assert from "node:assert/strict";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { FrameInput } from "@engine/simulation/types";
import { controls } from "../game/controls";
import { freshInput, readGesture, holding } from "../game/input";
import { node } from "../game/feedback";
import { songs } from "../game/course";
import type { Run } from "../game/state";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";

type Key = typeof controls[number]["key"];
const frame = (...buttons: Key[]): FrameInput => {
  const active = buttons.map(key => {
    const { x, y } = controls.find(c => c.key === key)!;
    return { id: key === "attack" ? 1 : 2, x, y };
  });
  return {
    axes: { horizontal: 0, vertical: 0 }, actions: {},
    touch: { active, changes: [] },
    pointer: active.length ? { ...active[0]!, pressed: true } : undefined,
  };
};
for (const key of ["up", "left", "right", "down"] as const) {
  const state = freshInput();
  const step = (...keys: Key[]) => readGesture(frame(...keys), state, 0, false, true);
  assert.equal(step(key), key);
  assert.equal(step(key), "");
  assert.equal(step(), "");
  assert.equal(state.ticks, 0);
  for (let i = 0; i < 12; ++i) step("attack");
  assert.equal(step("attack", key), key);
  assert.equal(step("attack"), "hold");
  assert(holding(state));
  assert.equal(step(), "");
  assert.equal(step(key), key);
  assert.equal(step(key, "attack"), "");
  assert.equal(step("attack"), "");
  assert.equal(state.ticks, 2);
  assert.equal(step(), "tap");
}
const scene = level1SceneFactory(true);
scene.load(structuredClone(level1SceneData));
const w = scene.world;
const board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
const run = board.data.run as Run;
const step = (input: FrameInput) => {
  w.currentFrameInput = input;
  scene.step();
};
for (const command of ["select", "start"]) {
  board.set("command", command);
  step(frame());
}
assert.equal(run.mode, "run");
// A full chart played entirely on the visible controls, with no keyboard input.
for (const tick of chart(songs[0]!.level, 5).slice(1)) {
  const { horizontal: h, vertical: v } = tick.axes;
  const key = h ? h < 0 ? "left" : "right" : v ? v < 0 ? "up" : "down" : undefined;
  const buttons: Key[] = tick.actions.jump ? ["attack"] : [];
  if (key) buttons.push(key);
  step(frame(...buttons));
  if (run.mode === "run") {
    assert.equal(node(w, "pad-charge").visible, !!tick.actions.jump);
    if (holding(run.keys))
      assert.match(node(w, "pad-charge").spriteId!, /charge10\.png$/);
  }
}
assert.equal(run.mode, "won");
assert.equal(run.mask, 5);
assert.equal(run.perfect, run.route.length);
console.log("Touch-only chart", run.perfect, "perfect notes. Both thumb orders passed.");
