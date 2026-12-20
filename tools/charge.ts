import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import type { FrameInput } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import { attack } from "../game/anim/strike";
import { courier } from "../game/anim/courier";
import { songs } from "../game/course";
import type { Run } from "../game/state";

const level = atIndex(songs, 0).level;
const route = atIndex(level.routes, 7);
const jump = atIndex(route, 0);
const first = atIndex(route, 3),
  second = atIndex(route, 4),
  third = atIndex(route, 5);
const core = atIndex(level.grid, atIndex(atIndex(songs, 0).coreBeats, 0)).at;
const devices = ["touch", "space"] as const;
type Device = (typeof devices)[number] | "x";

function input(device: Device, pressed: boolean, dy = 0): FrameInput {
  const f: FrameInput = {
    axes: { horizontal: 0, vertical: 0 },
    actions: { jump: device === "space" && pressed },
  };
  if (device === "touch")
    f.pointer = { x: 710, y: 436 + dy, pressed, hover: false };
  else if (pressed) f.rawKeys = [device === "space" ? "Space" : "KeyX"];
  return f;
}

function start(kit: number) {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world;
  const board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const s = board.data.run as Run;
  function step(f: FrameInput) {
    w.currentFrameInput = f;
    scene.step();
    return attack(s, s.song);
  }
  for (const command of ["select", "equip" + kit, "start"]) {
    board.set("command", command);
    step(input("space", false));
  }
  assert.equal(s.mode, "run");
  assert.equal(s.song, 0);
  assert.equal(s.kit, kit);
  function until(t: number) {
    const inputs = chart(level, 7);
    for (let i = 1; i < t; i++) step(atIndex(inputs, i));
    assert.equal(s.song, t - 1);
  }
  return { s, step, until };
}

function noTap(s: Run, action: ReturnType<typeof attack>) {
  assert.ok(s.swingAt < 0, "hold became a punch at " + s.song);
  assert.notEqual(action?.clip, "counter");
  assert.notEqual(action?.clip, "guard");
  assert.equal(s.blocked, 0);
}

// Confirm the actual skeleton stays folded, even if a clip is renamed or edited.
function tucked(s: Run, action: ReturnType<typeof attack>) {
  assert.equal(action?.clip, "charge", "punch while holding at " + s.song);
  if (!action || action.mix < 0.99) return;
  const parts = courier("run", s.song, s.song, 0, 0, 1, false, false, action);
  for (const side of ["near", "far"]) {
    const shoulder = parts.find((p) => p.id === side + "Shoulder")!;
    const glove = parts.find((p) => p.id === side + "Glove")!;
    const arm = parts.find((p) => p.id === side + "Arm")!;
    const hand = parts.find((p) => p.id === side + "Hand")!;
    assert.ok(glove.x - shoulder.x < 10, side + " glove extended at " + s.song);
    assert.ok(hand.deg - arm.deg < -80, side + " elbow straight at " + s.song);
  }
}
function walls(device: Device, release = false) {
  const { s, step, until } = start(0);
  const begin = first.at - 20;
  until(begin);
  assert.equal(s.landed, 3);
  const timings = [first.at, second.at, third.at];
  const expected = timings.map((t, i) =>
    device === "x" || (release && i === 1) ? -1 : t,
  );
  const contacts = [0, 0, 0];
  for (let t = begin; t <= third.at + 16; t++) {
    const held = !release || t < second.at - 2 || t > second.at + 2;
    const action = step(input(device, held));
    assert.equal(s.song, t);
    if (device === "x") {
      assert.equal(s.keys.ticks, 0);
      assert.notEqual(action?.clip, "charge");
      if (t === begin) assert.equal(action?.clip, "counter");
    }
    if (device !== "x" && (action || s.keys.ticks >= 10)) {
      tucked(s, action);
      if (action?.contact) {
        const i = action.strength - 1;
        contacts[i] = atIndex(contacts, i) + 1;
      }
    }
    const i = expected.indexOf(t);
    if (i >= 0) {
      assert.equal(action?.clip, "charge");
      assert.equal(action?.impact, 8);
      assert.equal(action?.strength, i + 1);
      assert.equal(action?.contact, true);
    }
  }
  assert.deepEqual(
    contacts,
    expected.map((at, i) => (at < 0 ? 0 : i + 2)),
  );
  assert.deepEqual(s.hits.slice(3, 6), expected);
  assert.equal(s.broken, expected.filter((t) => t >= 0).length);
}

function short(device: Device, kit: number, held: number) {
  const { s, step, until } = start(kit);
  until(30);
  for (let i = 0; i < held; i++) {
    const action = step(input(device, true));
    noTap(s, action);
    assert.notEqual(action?.clip, "charge");
  }
  const punch = step(input(device, false));
  assert.equal(
    punch?.clip,
    "counter",
    device + " single tap must punch on release",
  );
  assert.equal(s.swingAt, 30 + held);
  for (let i = 0; i < 20; i++) {
    const action = step(input(device, false));
    assert.notEqual(action?.clip, "charge");
    assert.notEqual(action?.clip, "guard");
    assert.equal(s.swingAt, 30 + held, "single tap triggered a second punch");
  }
}

function swipe(priorFrames: number) {
  const { s, step, until } = start(0);
  until(jump.at - priorFrames);
  for (let i = 0; i < priorFrames; i++) step(input("touch", true));
  // Keep the finger down after the up-swipe. It must not begin another hold.
  for (let i = 0; i <= 16; i++) {
    const action = step(input("touch", i < 16, -68));
    assert.equal(s.keys.ticks, 0);
    if (priorFrames < 10 || i >= 10) assert.notEqual(action?.clip, "charge");
    noTap(s, action);
  }
  assert.equal(atIndex(s.hits, 0), jump.at);
}

function straight(device: Device, kit: number, threshold: number) {
  const { s, step, until } = start(kit);
  const begin = core - 45;
  until(begin);
  for (let t = begin; t <= core + 12; t++) {
    const action = step(input(device, true));
    assert.equal(s.song, t);
    noTap(s, action);
    const age = t - begin + 1;
    assert.equal(s.keys.ticks, age);
    if (age < threshold) {
      assert.notEqual(action?.clip, "charge");
      continue;
    }
    const label = device + " kit " + kit + " hold frame " + age;
    assert.ok(action, label);
    assert.equal(action.clip, "charge", label);
    assert.equal(action.strength, 4, label);
    tucked(s, action);
  }
  assert.ok(Math.abs(atIndex(s.cores, 0) - core) <= 10, "missing first core");
  assert.ok(s.score > 0);
  assert.equal(s.broken, 0);
  for (let i = 1; i <= 12; i++) {
    const action = step(input(device, false));
    assert.equal(s.keys.ticks, 0);
    noTap(s, action);
    if (i >= 10)
      assert.notEqual(action?.clip, "charge", "recovery exceeded ten frames");
  }
}

for (const device of devices) {
  walls(device);
  walls(device, true);
}
walls("x");
swipe(9);
swipe(14);
console.log(
  "Swipe priority, three-wall sequences, interrupted holds and X passed.",
);
for (const device of devices) {
  short(device, 0, 1);
  short(device, 0, 9);
  short(device, 1, 3);
  straight(device, 0, 10);
  straight(device, 1, 4);
}
console.log(
  "Touch and space passed single tap, free charge, glove timing, first core and release.",
);
