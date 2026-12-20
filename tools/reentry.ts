import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneData, level1SceneFactory } from "../spec/index";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { UINode } from "@engine/components/built-in/ui-node";
import { GameState } from "@engine/simulation/types";
import { songs } from "../game/course";
import type { Run } from "../game/state";
function exercise(track: number) {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world,
    board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const s = board.data.run as Run;
  const ui = (id: string) => w.getEntity(id)!.getComponent<UINode>("UINode")!;
  const kit = track % 4,
    music: string[] = [];
  for (const key of ["music", "music-stop", "music-resume", "music-pause"])
    w.on(key, () => {
      music.push(key);
    });
  function tick(command = "", key = false, first = false) {
    if (command) board.set("command", command);
    w.currentFrameInput = {
      rawKeys: key ? ["KeyP"] : [],
      actions: { jump: false },
      axes: { horizontal: 0, vertical: first ? -1 : 0 },
    };
    if (scene.state === GameState.Lost) scene.stepEnded();
    else scene.step();
  }
  function wait(n: number) {
    for (let i = 0; i < n; i++) tick();
  }
  if (track > 0) atIndex(s.records, track - 1).stars = 1;
  tick("select");
  tick("song" + track);
  tick("equip" + kit);
  tick("start");
  const first = atIndex(atIndex(atIndex(songs, track).level.routes, 7), 0);
  wait(first.at - 1);
  tick("", false, true);
  wait(first.span + 5);
  assert.equal(s.loot.gear, 1);
  assert.equal(s.score, kit === 2 ? 260 : 210);
  const before = s.song,
    points = s.score;
  music.length = 0;
  tick("halt");
  wait(15);
  assert.equal(s.mode, "paused");
  tick("again");
  wait(70);
  assert.equal(s.mode, "ready");
  assert.equal(s.resumeLeft, 110);
  tick("", true);
  wait(182);
  assert.equal(s.mode, "paused");
  assert.equal(s.song, before);
  assert.deepEqual(music, ["music-pause"]);
  tick("", true);
  for (let j = 180; j > 0; j--) {
    assert.equal(s.resumeLeft, j);
    assert.equal(s.mode, "ready");
    assert.equal(s.song, before);
    assert.equal(s.score, points);
    assert.equal(
      ui("countNumber").spriteId,
      "assets/sprites/ui-digit" + Math.ceil(j / 60) + ".png",
    );
    assert.equal(ui("lootPrize").visible, true);
    assert.equal(music.length, 1);
    tick();
  }
  assert.equal(s.mode, "run");
  assert.equal(s.song, before);
  assert.deepEqual(music, ["music-pause", "music-resume"]);
  tick();
  assert.equal(s.song, before + 1);
  function lose() {
    for (let i = 0; i < 700 && s.mode === "run"; i++) tick();
    assert.equal(s.mode, "lost");
    assert.equal(s.life, 0);
    assert.equal(scene.state, GameState.Lost);
    assert.equal(ui("reentryRoot").visible, true);
    assert.equal(ui("resultRoot").visible, false);
  }
  lose();
  assert.equal(atIndex(s.records, track).score, points);
  const final = s.song;
  wait(59);
  assert.equal(s.mode, "lost");
  assert.equal(s.song, final);
  tick();
  assert.equal(s.mode, "run");
  assert.equal(s.song, 0);
  assert.equal(s.life, 4);
  assert.equal(s.score, 0);
  assert.equal(s.combo, 0);
  assert.equal(s.perfect, 0);
  assert.equal(s.shieldUsed, false);
  assert.equal(s.track, track);
  assert.equal(s.kit, kit);
  assert.equal(atIndex(s.records, track).score, points);
  assert.deepEqual(s.loot, { gear: 0, tape: 0, seed: 0 });
  assert.deepEqual(music.slice(-2), ["music-stop", "music"]);
  assert.equal(scene.state, GameState.Playing);
  assert.equal(ui("reentryRoot").visible, false);
  lose();
  wait(59);
  tick("halt");
  wait(190);
  assert.equal(s.mode, "select");
  assert.equal(atIndex(s.records, track).score, points);
  assert.deepEqual(music.slice(-2), ["music-stop", "music"]);
}
for (let j = 0; j < songs.length; j++) exercise(j);
console.log(
  `${songs.length} songs passed pause, re-pause, 180 frozen frames, one audio resume, 60-frame auto retry, preserved records and exit on the final frame.`,
);
