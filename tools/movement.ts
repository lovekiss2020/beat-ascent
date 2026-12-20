import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { chart } from "../spec/trajectories/level-1";
import { songs, speed } from "../game/course";
import { clipSprint } from "../game/anim/sprint.clip";
import { styles } from "../game/style";
import type { Run } from "../game/state";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Position } from "@engine/components/built-in/position";
import type { Renderable } from "@engine/components/built-in/renderable";
import { gateTimes } from "../game/portal";
import { motion } from "../game/world";

const outfits = Object.keys(styles.outfit);
let frames = 0,
  contacts = 0,
  hits = 0;
for (const [track, { level }] of songs.entries()) {
  const scene = level1SceneFactory(true);
  scene.load(structuredClone(level1SceneData));
  const w = scene.world,
    board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!,
    s = board.data.run as Run;
  board.set("outfit", atIndex(outfits, track % outfits.length));
  board.set(
    "terrain",
    atIndex(["metro", "green", "dusk"], Math.floor(track / 3) % 3),
  );
  if (track > 0) atIndex(s.records, track - 1).stars = 1;
  s.track = track;
  const inputs = chart(level, 5);
  const touch = (at: number) => {
    atIndex(inputs, at - 2).actions.jump = true;
    atIndex(inputs, at - 1).actions.jump = true;
  };
  const targets = atIndex(songs, track).coreBeats;
  for (const [i, beat] of targets.entries()) {
    const at = atIndex(level.grid, beat).at;
    if (i % 2) atIndex(inputs, at - 5).rawKeys = ["KeyX"];
    else touch(at - 5);
  }
  const drops = atIndex(level.routes, 5).filter((e) => e.drop);
  for (const e of drops) touch(atIndex(level.grid, e.beat + 1).at);
  const part = (name: string) => w.getEntity("courier-" + name)!;
  const pos = (name: string) => part(name).getComponent<Position>("Position")!;
  const impulses: number[] = [];
  const stride = clipSprint.duration;
  const { start, end } = gateTimes(s);
  w.on("strike-haptic", () => impulses.push(s.song));
  for (const [t, f] of inputs.entries()) {
    w.currentFrameInput = f;
    scene.step();
    for (const side of ["near", "far"]) {
      const p = pos(side + "Boot");
      assert.ok(Number.isFinite(p.x + p.y));
      for (const id of ["Shin", "Toe"]) {
        const q = pos(side + id);
        assert.equal(q.x, p.x);
        assert.equal(q.y, p.y);
      }
    }
    if (t >= start - 6 && t <= end + 6) {
      for (const id of ["waist", "coat", "head", "nearBoot", "farBoot"]) {
        const r = part(id).getComponent<Renderable>("Renderable")!;
        assert.ok(!r.flipY && r.visible);
      }
      const torso = part("coat").getComponent<Renderable>("Renderable")!;
      assert.ok(
        Math.abs(torso.sizePx!.height / torso.sizePx!.width - 1) < 0.04,
      );
      if (t === start || t === end) {
        assert.ok(Math.abs(pos("head").x - pos("waist").x) / 65536 > 15);
        assert.ok(
          part("head")
            .getComponent<Renderable>("Renderable")!
            .spriteId?.endsWith("front.png"),
        );
      }
    }
    // Measure the planted ball of the foot against the drawn rail. Comparing
    // two bones alone cannot catch a translation of the whole character.
    const clock = (t + atIndex(songs, track).extra(t) / speed) % stride;
    if (t >= start + 7 && t <= end - 7 && clock % (stride / 2) <= 6) {
      const name = clock < stride / 2 ? "nearBoot" : "farBoot";
      const foot = part(name).getComponent<Renderable>("Renderable")!;
      const rail = w.getEntity("relay-rail")!;
      const image = rail.getComponent<Renderable>("Renderable")!;
      assert.ok(!foot.flipY && foot.flipX && image.visible);
      const edge =
        rail.getComponent<Position>("Position")!.y / 65536 +
        image.sizePx!.height / 2;
      if (motion(s, t).move === "jump") {
        assert.ok(
          pos("waist").y / 65536 > edge + 20,
          "inverted jump must leave the ceiling",
        );
        assert.equal(
          w.getEntity("ground-shadow")!.getComponent<Renderable>("Renderable")!
            .visible,
          false,
        );
        frames++;
        continue;
      }
      const angle = (foot.rotationDeg * Math.PI) / 180;
      const ball =
        pos(name).y / 65536 +
        (foot.sizePx!.height / 20) *
          (-8 * Math.sin(angle) + 7.65 * Math.cos(angle));
      assert.ok(
        Math.abs(ball - edge) < 1,
        `track ${track}, tick ${t}: sole ${ball} vs rail ${edge}`,
      );
      const shadow = w
        .getEntity("ground-shadow")!
        .getComponent<Position>("Position")!;
      assert.ok(Math.abs(shadow.y / 65536 - edge) <= 1);
      contacts++;
    }
    frames++;
  }
  assert.equal(s.mode, "won");
  const route = atIndex(level.routes, 5);
  assert.equal(s.perfect, route.length);
  assert.equal(s.life, 4);
  const base = route.reduce(
    (score, _, i) => score + 200 + 10 * Math.min(i + 1, 15),
    0,
  );
  assert.equal(s.score, base + (targets.length + drops.length) * 100);
  assert.deepEqual(
    s.cores,
    targets.map((beat) => atIndex(level.grid, beat).at),
  );
  assert.equal(
    impulses.length,
    targets.length + route.filter((e) => e.chain || e.kind === "tap").length,
  );
  for (const hit of s.cores) assert.ok(impulses.includes(hit));
  hits += s.cores.length;
}
console.log({ frames, hits, contacts, songs: songs.length });
