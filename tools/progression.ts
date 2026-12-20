import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneData, level1SceneFactory } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Run } from "../game/state";
import { songs } from "../game/course";
import { unlocked, previewTicks } from "../game/playlist";
import { node } from "../game/feedback";
import { GameState } from "@engine/simulation/types";
import { readFileSync } from "node:fs";

const scene = level1SceneFactory(true);
scene.load(structuredClone(level1SceneData));
const w = scene.world,
  board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!,
  s = board.data.run as Run;
function tick(command = "", jump = false) {
  board.set("command", command);
  w.currentFrameInput = {
    axes: { horizontal: 0, vertical: 0 },
    actions: { jump },
  };
  if (w.gameState === GameState.Won) scene.stepEnded();
  else scene.step();
}
const playable = () => songs.flatMap((_, i) => (unlocked(s, i) ? [i] : []));
const soundtrack: string[] = [];
w.on("music", (d: unknown) => soundtrack.push((d as { name: string }).name));
w.on("music-stop", () => soundtrack.push("stop"));
assert.deepEqual(playable(), [0]);
tick("select");
assert.equal(soundtrack.at(-1), "planet-menu");
const atEntry = soundtrack.length;
tick("equip1");
tick("equip0");
assert.equal(soundtrack.length, atEntry);
tick("listen");
assert.deepEqual(soundtrack.slice(-2), ["stop", atIndex(songs, 0).audio]);
tick("listen");
assert.deepEqual(soundtrack.slice(-2), ["stop", "planet-menu"]);
tick("listen");
for (let t = 0; t < previewTicks; t++) tick();
assert.deepEqual(soundtrack.slice(-2), ["stop", "planet-menu"]);
tick("settings");
assert.equal(soundtrack.at(-1), "stop");
tick("tune-start");
assert.equal(soundtrack.at(-1), "calibration");
tick("tune-back");
tick("tune-back");
assert.equal(soundtrack.at(-1), "planet-menu");
for (let i = 1; i < songs.length; i++) {
  tick("song" + i);
  assert.equal(s.track, i);
  assert.ok(s.preview > 0);
  assert.equal(node(w, "go").action, "prerequisite");
  tick("start");
  tick("", true);
  tick();
  assert.equal(s.mode, "select");
  tick("prerequisite");
  assert.equal(s.track, 0);
  assert.equal(soundtrack.at(-1), "planet-menu");
}
tick("song20");
tick("home");
tick("", true);
tick();
assert.equal(s.mode, "select");
assert.deepEqual(playable(), [0]);
tick("prerequisite");
tick("start");
assert.deepEqual(soundtrack.slice(-2), ["stop", atIndex(songs, 0).audio]);
const seq = chart(atIndex(songs, 0).level, 5);
for (let t = 1; t <= atIndex(songs, 0).level.finish; t++) {
  w.currentFrameInput = atIndex(seq, t);
  scene.step();
}
assert.ok(s.openedNext);
assert.deepEqual(playable(), [0, 1]);
for (let t = 1; t <= 60; t++) {
  tick();
  if (t === 9) assert.equal(node(w, "ending").visible, false);
  if (t === 10) assert.equal(node(w, "ending").visible, true);
}
assert.ok(node(w, "nextStage").visible);
assert.ok(node(w, "unlockNote").text.includes(atIndex(songs, 1).name));
tick("next-stage");
assert.equal(s.track, 1);
assert.equal(s.mode, "run");
tick("select");
for (let i = 1; i < songs.length; i++) {
  assert.equal(unlocked(s, i), true);
  assert.equal(unlocked(s, i + 1), false);
  atIndex(s.records, i).stars = 1;
}
assert.equal(playable().length, songs.length);
for (const record of s.records) record.stars = 0;
atIndex(s.records, 9).stars = 1;
assert.deepEqual(playable(), [0, 9, 10]);
tick("settings");
tick("tune-start");
for (let i = 1; i <= 361; i++) {
  const onBeat = (i - 15) % 30 === 0;
  tick("", onBeat);
  if (i < 135 && onBeat)
    assert.ok(
      node(w, "tuneCount").spriteId.endsWith(
        "digit" + (4 - (i - 15) / 30) + ".png",
      ),
    );
  if (i === 134) assert.ok(s.cal.taps.every((t) => t === -99));
}
assert.equal(s.cal.suggested, 0);
assert.equal(s.cal.samples, 8);
const audio = readFileSync("assets/bgm/calibration.wav"),
  hz = audio.readUInt32LE(24);
assert.equal(hz, 24000);
for (let j = 0; j < 12; j++) {
  const at = 44 + 2 * (hz / 4 + (j * hz) / 2);
  const peak = (idx: number) =>
    Math.max(
      ...Array.from({ length: 240 }, (_, i) =>
        Math.abs(audio.readInt16LE(idx + 2 * i)),
      ),
    );
  assert.ok(peak(at) > 19000 && peak(at) > peak(at - 480) * 3);
}
console.log(
  "Fresh profile, locked tracks, first clear, unlock chain, legacy saves, count-in and 12 audio transients OK",
);
