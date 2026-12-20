import { atIndex } from "../game/required";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { items, songs } from "../game/course";
import { motion } from "../game/world";
import {restoreInventory} from "../game/inventory";
import { styles } from "../game/style";
import type { Run } from "../game/state";
import assert from "node:assert/strict";
import type { UINode } from "@engine/components/built-in/ui-node";
let rewards = 0,
  doubled = 0;
function run(track: number, mask: number, kit: number, miss = -1, offset = 0) {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world,
    bb = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const level = atIndex(songs, track).level,
    route = atIndex(level.routes, mask),
    inputs = chart(level, mask, offset);
  function cmd(id: string) {
    bb.set("command", id);
    w.currentFrameInput = {
      axes: { horizontal: 0, vertical: 0 },
      actions: { jump: false },
    };
    scene.step();
  }
  // Retain full outfit rotation for migrated saves. Fresh accounts are covered by test:shop.
  bb.set("inventory",restoreInventory(null,true));
  // Exercise all three maps, including starting before the wipe settles.
  const mapIndex = (mask + track) % 3;
  for (let i = 0; i < mapIndex; i++) cmd("next-terrain");
  const outfits = Object.keys(styles.outfit);
  const outfitIndex = (mask + 2 * track) % outfits.length;
  for (let i = 0; i < outfitIndex; i++) cmd("next-outfit");
  assert.equal(bb.get<string>("outfit") ?? "volt", outfits[outfitIndex]);
  const map = bb.get<string>("terrain") ?? "metro";
  assert.equal(map, ["metro", "green", "dusk"][mapIndex]);
  const prizeBase = map === "metro" ? "assets/sprites/sub-" : "assets/sprites/";
  if (track > 0) atIndex((bb.data.run as Run).records, track - 1).stars = 1;
  cmd("select");
  cmd("song" + track);
  cmd("equip" + kit);
  const s = bb.data.run as Run;
  assert.equal(s.track, track);
  assert.equal(s.kit, kit);
  const ui = (id: string) => w.getEntity(id)!.getComponent<UINode>("UINode")!;
  assert.ok(ui("claimBurst").visible && ui("claimPrize").visible);
  assert.equal(
    ui("claimPrize").spriteId,
    "assets/sprites/ui-item" + kit + ".png",
  );
  for (let i = 0; i < 37; i++) scene.step();
  assert.ok(!ui("claimPrize").visible && ui("kit" + kit).visible);
  const awards = new Map(
    route
      .filter((e, i) => e.item && i !== miss)
      .map((e) => [e.at + e.span, e.item]),
  );
  let last = -100;
  const pointer = mask % 2 === 0;
  if (pointer)
    for (let i = 1; i < inputs.length; i++) {
      const f = atIndex(inputs, i),
        { horizontal, vertical } = f.axes;
      const pos = { x: 735, y: 472 };
      if (f.actions.jump) {
        f.pointer = { ...pos, pressed: true };
        f.actions.jump = false;
        atIndex(inputs, i + 1).pointer = { ...pos, pressed: false };
      }
      if (horizontal || vertical) {
        atIndex(inputs, i - 1).pointer = { ...pos, pressed: true };
        f.pointer = {
          x: pos.x + horizontal * 70,
          y: pos.y + vertical * 65,
          pressed: true,
        };
        atIndex(inputs, i + 1).pointer = { ...f.pointer, pressed: false };
        f.axes = { horizontal: 0, vertical: 0 };
      }
    }
  if (miss === 5)
    for (let i = atIndex(route, 5).at - 1; i < atIndex(route, 5).at + 4; i++)
      atIndex(inputs, i).actions.jump = false;
  if (miss === 1)
    for (let i = atIndex(route, 1).at - 2; i <= atIndex(route, 1).at; i++)
      atIndex(inputs, i).actions.jump = false;
  if (miss === 9) atIndex(inputs, atIndex(route, 9).at).axes.horizontal = 1;
  if (miss === -2)
    for (let i = atIndex(route, 3).at - 20; i < atIndex(route, 3).at - 4; i++)
      atIndex(inputs, i).actions.jump = false;
  for (let i = 0; i <= level.finish; i++) {
    w.currentFrameInput = atIndex(inputs, i);
    scene.step();
    assert.equal(s.song, i, atIndex(songs, track).name + " tick " + i);
    if (i < level.finish) {
      const loot = awards.get(i);
      if (loot) {
        last = i;
        const bonus = kit === 3 && loot !== "gear";
        assert.equal(ui("lootPrize").spriteId, prizeBase + loot + ".png");
        assert.equal(ui("amount").text, bonus ? "+2" : "+1");
        if (miss === -1 && !offset) {
          rewards++;
          doubled += Number(bonus);
        }
      }
      assert.equal(ui("lootBurst").visible, i - last < 20);
      assert.equal(ui("lootPrize").visible, i - last < 36);
      assert.equal(ui("amount").visible, i - last < 25);
      if (i - last === 6)
        assert.ok(ui("lootPrize").w > 90 && ui("lootSpark8").visible);
    }
    if (!offset && miss === -1) {
      for (const e of route)
        if (e.at + e.span === i) {
          const { x, y } = motion(s, i);
          assert.equal(x, e.x + e.dx, e.type + " x");
          assert.equal(y, e.y + e.dy, e.type + " y");
        }
    }
  }
  assert.equal(s.mode, "won");
  assert.equal(s.mask, mask);
  const fail = miss >= 0;
  assert.equal(s.life, fail && kit !== 0 ? 3 : 4);
  assert.equal(s.shieldUsed, fail && kit === 0);
  const cleared = route.filter((_, i) => i !== miss);
  assert.equal(s.landed, cleared.length);
  assert.equal(s.broken, cleared.filter((e) => e.chain).length);
  assert.equal(s.blocked, cleared.filter((e) => e.kind === "tap").length);
  assert.equal(s.kicks, cleared.filter((e) => e.shaft).length);
  assert.equal(s.perfect, offset ? s.broken : cleared.length);
  if (!fail && !offset) {
    const baseScore = route.reduce(
      (score, _, i) =>
        score + (kit === 2 ? 250 : 200) + 10 * Math.min(i + 1, 15),
      0,
    );
    assert.equal(s.score, baseScore);
  }
  assert.deepEqual(
    s.obtained,
    route.map((e, i) => !!e.item && i !== miss),
  );
  for (const k of items) {
    const count = route.filter((e, i) => i !== miss && e.item === k).length;
    assert.equal(s.loot[k], count * (kit === 3 && k !== "gear" ? 2 : 1));
  }
  const complete = items.every((k) => s.loot[k] >= level.goals[k]);
  assert.equal(s.stars, 1 + Number(!offset) + Number(complete));
  assert.equal(atIndex(s.records, track).stars, s.stars);
  assert.equal(atIndex(s.records, track).score, s.score);
  for (let t = 1; t <= 60; t++) {
    scene.stepEnded();
    for (let j = 0; j < 3; j++)
      assert.equal(
        ui("medal" + j).spriteId,
        "assets/sprites/ui-star" +
          Number(t >= 12 * (j + 1) && s.stars > j) +
          ".png",
      );
    assert.equal(s.song, level.finish);
  }
  for (const [i, digit] of [...String(s.score)].entries())
    assert.equal(
      ui("points" + i).spriteId,
      "assets/sprites/ui-digit" + digit + ".png",
    );
}
const start = Number(process.argv[2] ?? 0), end = Number(process.argv[3] ?? songs.length);
assert.ok(Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= songs.length);
for (let j = start; j < end; j++) {
  for (let mask = 0; mask < 8; mask++) run(j, mask, mask % 4);
  console.log(atIndex(songs, j).name, "8 routes OK");
}
run(0, 5, 1, 5);
run(0, 5, 1, -2);
run(0, 5, 0, 1);
run(0, 5, 3, 9);
run(0, 7, 1, -1, 9);
console.log(
  "Releases, wrong direction, glove charge, shield and single-star checks passed",
);

console.log({ rewards, doubled });
