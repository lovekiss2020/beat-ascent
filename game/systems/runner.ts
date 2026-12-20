import { atIndex } from "../required";
import {
  collect,
  inventory,
  restoreInventory,
  point,
  visit,
} from "../inventory";
import { openShop, shopCommand } from "../shop";
import { tune } from "../calibration";
import { combat, landingBeat } from "../combat";
import { counterFrame } from "../anim/strike";
import { gateTimes } from "../portal";
import { camera } from "../camera";
import { GameState, type ISystem, type IWorld } from "@engine/simulation/types";
import { endChange } from "../wardrobe";
import { cycleStyle } from "../style";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { songs, items, makeRoute } from "../course";
import { fresh, SECOND, RESUME_TICKS, RESTART_TICKS, type Run } from "../state";
import { hitTicks, perfectTicks, readGesture, wallLead } from "../input";
import { selectTrack, previewTicks, unlocked, prerequisite } from "../playlist";
import { nextLanguage } from "../i18n";
import { display, load, setLanguage } from "../panels";
import { paint } from "../world";
// Trim the two loudest masters. Leave headroom for hit sounds on the others.
function musicVolume(name: string) {
  return name === "penguin" ? 0.75 : name === "august" ? 0.81 : 0.93;
}
function board(w: IWorld) {
  return w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
}
function enter(w: IWorld, s: Run) {
  if (!unlocked(s)) {
    s.mode = "select";
    w.gameState = GameState.Playing;
    return;
  }
  const records = s.records,
    keys = s.keys;
  Object.assign(s, fresh(7, s.track, s.kit), {
    mode: "run",
    records,
    keys,
    offset: s.offset,
  });
  w.emit("music-stop", {});
  w.gameState = GameState.Playing;
  const name = atIndex(songs, s.track).audio;
  w.emit("music", { name, volume: musicVolume(name) });
}
// Only the presentation tick advances while paused. Never call play() on a
// countdown frame, even on the transition back to the running state.
function pause(w: IWorld, s: Run) {
  if (s.mode === "paused") {
    s.mode = "ready";
    s.resumeLeft = RESUME_TICKS;
    w.emit("sfx", { name: "blip", volume: 0.14 });
    return;
  }
  if (s.mode === "run") w.emit("music-pause", {});
  s.buffered = "";
  s.mode = "paused";
  s.resumeLeft = 0;
}
function resume(w: IWorld, s: Run) {
  --s.resumeLeft;
  if (s.resumeLeft === 0) {
    s.mode = "run";
    w.emit("music-resume", {});
  } else if (s.resumeLeft % SECOND === 0)
    w.emit("sfx", { name: "blip", volume: 0.14 });
}
function play(w: IWorld, s: Run, act: string) {
  const t = ++s.song,
    input = t - s.offset,
    step = s.route[s.index];
  const flash = (msg: string, ticks: number) => {
    s.message = msg;
    s.until = t + ticks;
  };
  const { finish, quakes, goals } = atIndex(songs, s.track).level;
  if (t === finish - 3 * SECOND) w.emit("beat-finale-soon", {});
  if (s.keys.ticks === 1 || (act && act !== "hold")) s.inputAt = t;
  if (quakes.includes(t)) {
    // Refresh only routes beyond the current fault. Two beats of warning precede the fork.
    const bit = 1 << s.quakes;
    s.mask = (s.mask & ~bit) | (w.rngInt(0, 2) * bit);
    s.route = makeRoute(s.mask, s.track);
    s.quakes++;
    flash("地震！注意断层", 34);
  }

  // Keep one early direction for this note only. A later direction replaces
  // it. A wrong key, a pause or a new obstacle must not replay it.
  if (step && act && act !== "hold") s.buffered = "";
  if (
    step &&
    step.at - input > hitTicks &&
    step.at - input <= hitTicks + 4 &&
    (act === step.kind || (step.fork && (act === "up" || act === "down"))) &&
    act !== "tap" &&
    act !== "hold"
  ) {
    s.buffered = act;
    s.bufferedIndex = s.index;
    flash("已接收", 5);
    act = "";
  }
  if (
    s.buffered &&
    s.bufferedIndex === s.index &&
    step &&
    step.at - input === hitTicks
  ) {
    act = s.buffered;
    s.buffered = "";
  }

  if (
    step?.fork &&
    Math.abs(input - step.at) <= hitTicks &&
    (act === "up" || act === "down")
  ) {
    const bit = 1 << (step.fork - 1);
    s.mask = act === "up" ? s.mask | bit : s.mask & ~bit;
    s.route = makeRoute(s.mask, s.track);
  }
  // Mandatory taps belong to the down edge, not the eventual key-up.
  // Elsewhere retain swipe, free punch and sustained-charge disambiguation.
  if (
    t >= 6 &&
    !act &&
    s.keys.ticks === 1 &&
    ((step?.kind === "tap" && Math.abs(input - step.at) <= hitTicks) ||
      Math.abs(input - landingBeat(s)) <= perfectTicks)
  ) {
    act = "tap";
    s.keys.consumed = true;
  }
  if (t < 6) act = "";
  const key = !!w.currentFrameInput.rawKeys?.includes("KeyX");
  // The glove has no swipe ambiguity. Punch on contact and let the same
  // finger wind up a charge. At a wall, preserve the dedicated wind-up.
  const punch = s.keys.pad.attack && s.keys.ticks === 1 && !step?.chain;
  if (punch) s.keys.consumed = true;
  if (t >= 6) act = combat(w, s, t, act, punch || (key && !s.attackDown));
  s.attackDown = key;
  if (act === "tap") s.deflectAt = t;
  // Short free moves when the entire landing fits before the next input
  // window. They never spend a chart note or collect a route pickup.
  const before = s.route[s.index - 1];
  const gates = gateTimes(s);
  const onRail = t >= gates.start + 6 && t + 18 <= gates.end - 6;
  if (
    (act === "up" || act === "down") &&
    t - s.freeAt >= 18 &&
    (!step || step.at - t > 18 + hitTicks + Math.max(0, -s.offset)) &&
    (!before || t >= before.at + before.span) &&
    (onRail || t + 18 < gates.start - 6 || t > gates.end + 6)
  ) {
    s.freeAt = t;
    s.freeMove = act;
    w.emit("sfx", { name: "pulse-snare", volume: 0.15 });
    act = "";
  }
  if (!s.track) {
    const jump = atIndex(atIndex(songs, 0).level.grid, 31).at;
    const charge = atIndex(atIndex(songs, 0).level.grid, 33).at;
    const vault =
      !s.railJump &&
      s.freeAt === t &&
      s.freeMove === "up" &&
      Math.abs(input - jump) <= hitTicks;
    const smash =
      !s.railSmash &&
      act === "hold" &&
      t >= charge &&
      t <= charge + perfectTicks;
    if (vault || smash) {
      if (vault) s.railJump = true;
      else s.railSmash = true;
      s.score += 100;
      flash(vault ? "弹跳" : "冲碎  +100", 14);
      w.emit("sfx", { name: vault ? "pulse-kick" : "explosion", volume: 0.26 });
      if (smash) w.emit("camera-shake", { mag: 4.2, dur: 6 });
    }
  }
  if (step) judge(w, s, act, flash);
  const prev = s.route[s.index - 1];
  if (
    prev?.kind === "tap" &&
    atIndex(s.hits, s.index - 1) >= 0 &&
    t === atIndex(s.hits, s.index - 1) + counterFrame
  ) {
    w.emit("camera-shake", { mag: 3.2, dur: 6 });
    w.emit("strike-haptic", { strength: 0 });
  }
  // A light tremor on a fully charged wind-up. The stronger impulse
  // belongs exclusively to the successful collision on the music grid.
  if (step?.chain && act === "hold" && t === step.at - 5)
    w.emit("camera-shake", { mag: 1.4, dur: 4 });
  if (prev?.fork && atIndex(s.choiceAt, prev.fork - 1) < 0)
    s.choiceAt[prev.fork - 1] = t;

  // A buffered wall kick may already be judged as the previous foot touches the ledge.
  for (const [i, e] of s.route.entries()) {
    if (t !== e.at + e.span) continue;
    if (e.fork) visit(w, s.track, s.mask, e.fork);
    if (!e.item) continue;
    const id = point(s.track, s.mask, i);
    const previous = inventory(w).claimed[id];
    // Prior discoveries count toward the route goal without paying again.
    if (previous) {
      s.prior[e.item] += previous;
      continue;
    }
    if (atIndex(s.hits, i) < 0) continue;
    const amount = s.kit === 3 && e.item !== "gear" ? 2 : 1;
    if (!collect(w, id, e.item, amount)) continue;
    const { cx, cy } = camera(s, t);
    s.pickX = 640 + e.x + e.dx - cx;
    s.pickY = 360 + e.y + e.dy - 57 - cy;
    s.pickType = items.indexOf(e.item);
    s.amount = amount;
    s.loot[e.item] += s.amount;
    s.obtained[i] = true;
    s.pickedAt = t;
  }
  if (!s.life || t >= finish) {
    s.mode = s.life ? "won" : "lost";
    s.stars = s.life
      ? 1 +
        Number(s.perfect * 27 >= s.route.length * 20) +
        Number(items.every((k) => s.loot[k] + s.prior[k] >= goals[k]))
      : 0;
    const record = atIndex(s.records, s.track);
    s.openedNext =
      !!s.life && !!songs[s.track + 1] && !unlocked(s, s.track + 1);
    record.score = Math.max(s.score, record.score);
    record.stars = Math.max(s.stars, record.stars);
    w.emit("beat-records", { records: s.records });
    w.gameState = s.life ? GameState.Won : GameState.Lost;
    w.emit("music-stop", {});
    if (s.life) w.emit("sfx", { name: "powerup", volume: 0.32 });
  }
}
function judge(
  w: IWorld,
  s: Run,
  act: string,
  flash: (msg: string, ticks: number) => void,
) {
  const t = s.song,
    step = atIndex(s.route, s.index);
  const dt = t - step.at;
  const error = dt - s.offset;
  const wall = step.kind === "hold";
  // A pre-charged shoulder still hits exactly on the beat. For the first
  // wall only, a press on the beat gets time to prove it really is a hold.
  // A release between walls is still a missed link.
  if (wall && dt < 0) return;
  const first = step.chain === 1;
  const began = t - s.keys.ticks + 1;
  const wallGrace = Math.max(0, s.offset);
  const deadline = first
    ? perfectTicks + wallGrace + wallLead - 1
    : wall
      ? 0
      : hitTicks + wallGrace;
  const valid = wall
    ? dt <= deadline && (!first || began <= step.at + perfectTicks + wallGrace)
    : Math.abs(error) <= hitTicks;
  if (valid && act === step.kind) {
    // A sustained charge is resolved on impact. Directional and attack
    // judgements use the player's calibrated down edge, never the key-up.
    const perfect = wall || Math.abs(error) <= perfectTicks;
    s.hitAt = t;
    s.hits[s.index] = t;
    if (wall) {
      s.broken++;
      w.emit("camera-shake", {
        mag: atIndex([3.8, 5.2, 7], step.chain - 1),
        dur: atIndex([6, 7, 10], step.chain - 1),
      });
      w.emit("strike-haptic", { strength: step.chain });
    }
    if (step.kind === "tap") s.blocked++;
    if (step.shaft) s.kicks++;
    s.combo++;
    s.best = Math.max(s.combo, s.best);
    s.perfect += Number(perfect);
    s.score +=
      (perfect ? (s.kit === 2 ? 250 : 200) : 100) + 10 * Math.min(15, s.combo);
    s.index++;
    s.landed++;
    flash(
      (perfect ? "完美  ·  " : "踩中  ·  ") + actionLabel(step),
      wall ? 19 : 25,
    );
    if (wall) {
      w.emit("sfx", {
        name: atIndex(
          ["pulse-snare", "pulse-kick", "explosion"],
          step.chain - 1,
        ),
        volume: atIndex([0.29, 0.33, 0.39], step.chain - 1),
      });
    } else if (step.kind === "tap") {
      w.emit("sfx", { name: "parry", volume: 0.27 });
      if (s.strikes === 3) w.emit("sfx", { name: "pulse-kick", volume: 0.36 });
    } else if (step.kind === "up" || step.shaft) {
      w.emit("sfx", {
        name: step.spring ? "pulse-kick" : "pulse-snare",
        volume: step.spring ? 0.26 : 0.14,
      });
    }
  } else if (wall ? dt >= deadline : dt > deadline) {
    const saved = s.kit === 0 && !s.shieldUsed;
    if (saved) s.shieldUsed = true;
    else s.life--;
    s.combo = 0;
    s.index++;
    s.missAt = t;
    flash(
      saved
        ? "护盾抵消"
        : wall
          ? "未蓄力  −1"
          : step.shaft
            ? "失足  −1"
            : step.kind === "tap"
              ? "撞上杂物  −1"
              : "失拍  −1",
      25,
    );
  } else if (act && act !== "hold") {
    if (valid)
      flash(
        wall ? "按住冲撞" : step.kind === "tap" ? "单击攻击" : "换个方向",
        12,
      );
    else if (dt < -hitTicks && t - s.hitAt > 12)
      flash(t - s.missAt < 8 ? "晚了" : "早了", 14);
  }
}
function actionLabel(e: Run["route"][number]) {
  if (e.fork) return e.drop ? "下层 · 种子" : "屋顶 · 磁带";
  if (e.chain) return "破墙 " + e.chain + "/3";
  if (e.kind === "tap") return "反击";
  if (e.shaft && e.kind === "up") return "踏石 " + e.shaft + "/4";
  if (e.shaft) return e.kind === "left" ? "左跳" : "右跳";
  if (e.zip) return "跃起挂索";
  if (e.spring) return "弹跳";
  if (e.drop) return "俯冲";
  if (e.fall) return "断桥跳跃";
  return e.kind === "down" ? "滑铲" : "跳跃";
}
export class Runner implements ISystem {
  readonly name = "runner";
  readonly dependencies = ["ui"];
  readonly runWhenEnded = true;
  init(w: IWorld) {
    load(w);
    const b = board(w);
    b.set("run", fresh(0));
    b.set("inventory", restoreInventory());
    w.on("ui-click", (d: unknown) => {
      board(w).set("command", (d as { action: string }).action || "");
    });
  }
  update(w: IWorld) {
    const b = board(w),
      s = b.data.run as Run,
      f = w.currentFrameInput;
    b.set("cameraZoom", f.uiScale ?? 1);
    if (s.mode === "won" && s.finale < 120) ++s.finale;
    const cue = s.route[s.index];
    const nearWall =
      s.mode === "run" &&
      cue?.chain === 1 &&
      cue.at - (s.song + 1 - s.offset) <= hitTicks;
    const press = !!f.pointer?.pressed && !s.keys.down;
    const act = readGesture(f, s.keys, s.kit, nearWall, s.mode === "run");
    const key = f.axes.horizontal || f.axes.vertical ? act : "";
    const rawCommand =
      b.get<string>("command") || (s.mode === "cover" && key ? "select" : "");
    const command =
      s.mode === "select"
        ? selectTrack(s.track, rawCommand, key)
        : s.mode === "lost" && rawCommand === "halt"
          ? "select"
          : rawCommand;
    b.set("command", "");
    const p = !!f.rawKeys?.includes("KeyP");
    const toggle = p && !s.keys.pause;
    s.keys.pause = p;
    const space = !!f.actions.jump && s.keys.ticks === 1;
    const browsing = s.mode === "select" && !s.preview;
    if (s.preview > 0 && !--s.preview) w.emit("music-stop", {});
    if (s.mode === "shop") {
      shopCommand(w, s, space ? "shop-action" : command, key);
    } else if (
      command === "next-stage" &&
      s.mode === "won" &&
      unlocked(s, s.track + 1)
    ) {
      s.track++;
      enter(w, s);
    } else if (
      command === "prerequisite" &&
      s.mode === "select" &&
      !unlocked(s)
    ) {
      if (s.preview) w.emit("music-stop", {});
      s.preview = 0;
      s.track = prerequisite(s);
      s.route = makeRoute(s.mask, s.track);
    } else if (command === "shop" && (s.mode === "cover" || s.mode === "won")) {
      w.gameState = GameState.Playing;
      openShop(w, s);
    } else if (command === "journal" && s.mode === "select") {
      w.emit("music-stop", {});
      s.preview = 0;
      s.mode = "journal";
    } else if (s.mode === "journal") {
      if (command === "select" || space) s.mode = "select";
    } else if (
      s.mode === "cover" &&
      (command === "next-outfit" || command === "next-terrain")
    ) {
      const category = command === "next-outfit" ? "outfit" : "terrain";
      if (inventory(w).owned[category].length === 1) openShop(w, s, category);
      else cycleStyle(w, category);
    } else if (command === "language" && s.mode === "settings") {
      const code = nextLanguage(w);
      setLanguage(w, code);
      w.emit("beat-language", { code });
    } else if (
      s.mode === "settings" ||
      s.mode === "measure" ||
      (command === "settings" && (s.mode === "cover" || s.mode === "select"))
    ) {
      tune(
        w,
        s,
        f.actions.cancelCalibration ? "tune-back" : command,
        space || press,
      );
    } else if (
      command === "select" ||
      command === "home" ||
      command === "back" ||
      command === "guide"
    ) {
      if (!browsing || command !== "select") w.emit("music-stop", {});
      s.preview = 0;
      if (command === "guide") s.previous = s.mode;
      s.mode =
        command === "back"
          ? s.previous
          : command === "home"
            ? "cover"
            : command;
      w.gameState = GameState.Playing;
    } else if (s.mode === "lost") {
      if (++s.finale >= RESTART_TICKS) enter(w, s);
    } else if (s.mode === "run" || s.mode === "paused" || s.mode === "ready") {
      if (command === "halt" || command === "again" || toggle) pause(w, s);
      else if (s.mode === "run") play(w, s, act);
      else if (s.mode === "ready") resume(w, s);
    } else if (
      s.mode === "select" &&
      (command.startsWith("song") || command === "listen")
    ) {
      const stop = s.preview > 0 && command === "listen";
      if (command.startsWith("song")) {
        const track = Number(command.slice(4));
        if (!songs[track]) return;
        s.track = track;
        s.route = makeRoute(s.mask, s.track);
      }
      w.emit("music-stop", {});
      s.preview = stop ? 0 : previewTicks;
      const name = atIndex(songs, s.track).audio;
      if (!stop) w.emit("music", { name, volume: musicVolume(name) });
    } else if (s.mode === "select" && command.startsWith("equip")) {
      s.kit = Number(command.slice(5));
      s.kitAt = w.time.tick;
    } else if (
      command === "start" ||
      command === "again" ||
      (space && s.mode !== "guide")
    )
      enter(w, s);
    // Decide after handling input so an expiring preview cannot interrupt
    // a stage that starts on the same tick.
    if (!browsing && s.mode === "select" && !s.preview)
      w.emit("music", { name: "planet-menu", volume: 0.8 });
    const cancelled = s.mode !== "cover" && endChange(w);
    if (
      cancelled ||
      !["ready", "paused", "measure", "settings"].includes(s.mode)
    )
      paint(w, s);
    display(w, s);
  }
}
