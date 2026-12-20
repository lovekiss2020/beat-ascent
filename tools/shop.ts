import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Renderable } from "@engine/components/built-in/renderable";
import type { Run } from "../game/state";
import { songs, items, type Loot } from "../game/course";
import {
  point,
  inventory,
  journals,
  branchStatus,
  restoreInventory,
  collect,
} from "../game/inventory";
import { prices } from "../game/shop";
import { styles, currentStyle } from "../game/style";

const all = new Map<string, Loot>();
for (const [track, song] of songs.entries()) {
  const distinct = new Set<string>();
  for (const [mask, route] of song.level.routes.entries()) {
    const personal: string[] = [];
    for (const [i, e] of route.entries()) {
      if (!e.item) continue;
      assert.ok(e.at + e.span <= song.level.finish);
      const id = point(track, mask, i);
      if (all.has(id)) assert.equal(all.get(id), e.item);
      all.set(id, e.item as Loot);
      if (e.at >= atIndex(song.level.forks, 2)) personal.push(id);
    }
    assert.ok(personal.length > 0);
    for (const id of personal) {
      assert.ok(!distinct.has(id));
      distinct.add(id);
    }
  }
}
const scene = level1SceneFactory(true);
scene.load(structuredClone(level1SceneData));
const w = scene.world,
  bb = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
const s = bb.data.run as Run;
function cmd(id: string) {
  bb.set("command", id);
  w.currentFrameInput = {
    axes: { horizontal: 0, vertical: 0 },
    actions: { jump: false },
  };
  scene.stepEnded();
}
function run(mask: number, miss = -1, kit = 0) {
  cmd("select");
  cmd("song0");
  cmd("equip" + kit);
  const level = atIndex(songs, 0).level,
    inputs = chart(level, mask);
  if (miss >= 0) atIndex(inputs, atIndex(atIndex(level.routes, mask), miss).at).axes.vertical = 0;
  for (const frame of inputs) {
    w.currentFrameInput = frame;
    scene.step();
  }
  assert.equal(s.mode, "won");
  assert.equal(s.mask, mask);
}
function buy() {
  cmd("shop-action");
  cmd("shop-action");
  cmd("shop-action");
}
assert.deepEqual(inventory(w).owned.terrain, ["metro"]);
assert.deepEqual(inventory(w).owned.outfit, ["volt", "red"]);
assert.deepEqual(restoreInventory(null, true).owned.terrain, ["metro", "green", "dusk"]);
const old = restoreInventory();
old.owned.terrain.push("green", "dusk", "tide");
assert.deepEqual(restoreInventory(old).owned.terrain, old.owned.terrain);
cmd("next-terrain");
assert.equal(s.mode, "shop");
for (const [index, id] of ["green", "dusk"].entries()) {
  cmd("shop-pick-" + (8 + index));
  assert.equal(currentStyle(w).terrain, id);
  buy();
  assert.deepEqual(inventory(w).owned.terrain, ["metro"]);
}
cmd("shop-exit");
assert.equal(currentStyle(w).terrain, "metro");
cmd("shop");
buy();
assert.deepEqual(inventory(w), restoreInventory());
cmd("shop-exit");
assert.equal(currentStyle(w).terrain, "metro");
run(5, 0);
assert.equal(s.loot.gear, 10);
assert.equal(branchStatus(inventory(w), 0, 5, 1), "已走过");
assert.equal(branchStatus(inventory(w), 0, 0, 1), "未探索");
cmd("shop");
cmd("shop-action");
assert.equal(inventory(w).balance.gear, 10);
cmd("shop-pick-1");
cmd("shop-pick-0");
cmd("shop-action");
assert.equal(inventory(w).balance.gear, 10);
cmd("shop-action");
cmd("shop-action");
assert.equal(inventory(w).balance.gear, 2);
cmd("shop-exit");
assert.equal(currentStyle(w).terrain, "sunset");
cmd("next-terrain");
assert.equal(currentStyle(w).terrain, "metro");
cmd("next-terrain");
assert.equal(currentStyle(w).terrain, "sunset");
const saved = JSON.parse(JSON.stringify(inventory(w)));
bb.set("inventory", restoreInventory(saved));
assert.deepEqual(inventory(w), saved);
run(5, -1, 3);
assert.deepEqual(s.loot, { gear: 1, tape: 0, seed: 0 });
assert.equal(s.stars, 3);
run(5);
assert.deepEqual(s.loot, { gear: 0, tape: 0, seed: 0 });
assert.deepEqual(inventory(w).balance, { gear: 3, tape: 4, seed: 2 });
run(1);
assert.equal(
  Object.keys(inventory(w).claimed).length,
  new Set([...atIndex(atIndex(journals, 0), 1), ...atIndex(atIndex(journals, 0), 5)]).size,
);
run(0);
assert.equal(branchStatus(inventory(w), 0, 0, 3), "已集齐");
assert.equal(branchStatus(inventory(w), 0, 0, 2), "已走过");
const bag = restoreInventory();
bb.set("inventory", bag);
bb.set("terrain", "metro");
bb.set("outfit", "volt");
for (const [id, k] of all) {
  assert.ok(collect(w, id, k, 1));
  assert.ok(!collect(w, id, k, 2));
}
const supply = { ...bag.balance };
const before = Object.keys(bag.claimed).length;
cmd("shop");
for (const tab of ["terrain", "outfit"] as const) {
  cmd("shop-" + tab);
  const list = Object.keys(styles[tab]);
  for (let i = 0; i < list.length; i++) {
    cmd("shop-pick-" + i);
    buy();
  }
  assert.deepEqual([...bag.owned[tab]].sort(), list.sort());
}
assert.equal(Object.keys(bag.claimed).length, before);
for (const [i, k] of items.entries()) {
  const cost = Object.values(prices).reduce((sum, p) => sum + atIndex(p, i), 0);
  assert.equal(bag.balance[k], supply[k] - cost);
  assert.ok(bag.balance[k] >= 0);
}
assert.deepEqual(
  restoreInventory(null, true).owned.outfit,
  Object.keys(styles.outfit),
);

// Sample across loop boundaries. The laces must never turn independently
// from the shoe, even on the sliding and jumping frames.
function checkCloseup(count: number, maxTurn: number) {
  const part = (id: string) =>
    w.getEntity("courier-" + id)!.getComponent<Renderable>("Renderable")!;
  let previous: number | undefined;
  let motion = 0;
  for (let i = 0; i < count; i++) {
    cmd("");
    for (const side of ["near", "far"]) {
      const boot = part(side + "Boot");
      const toe = part(side + "Toe");
      assert.equal(toe.rotationDeg, boot.rotationDeg);
    }
    const angle = part("head").rotationDeg;
    if (previous !== undefined) {
      const turn = Math.abs(angle - previous);
      assert.ok(turn < maxTurn, `${s.mode} head jumped ${turn} degrees at ${i}`);
      motion += turn;
    }
    previous = angle;
  }
  assert.ok(motion > 1);
}
cmd("shop-exit");
checkCloseup(365, 0.2);
cmd("shop");
cmd("shop-outfit");
for (let i = 0; i < Object.keys(styles.outfit).length; i++) {
  cmd("shop-pick-" + i);
  checkCloseup(182, 5);
}
console.log({
  routes: journals.flat().length,
  unique: all.size,
  supply,
  remaining: bag.balance,
});
