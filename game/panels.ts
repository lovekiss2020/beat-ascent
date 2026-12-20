import { atIndex } from "./required";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { tr, languages, type Locale } from "./i18n";
import type { IWorld } from "@engine/simulation/types";
import { transition, buttonPulse } from "./wardrobe";
import { currentStyle, styles } from "./style";
import { requiredTexture } from "./pieces";
import { timing, targets, landingBeat } from "./combat";
import { gateTimes } from "./portal";
import { holding as isHolding, perfectTicks, hitTicks } from "./input";
import {
  node,
  ui,
  place,
  beatFeedback,
  reward,
  digits,
  finishPanel,
} from "./feedback";
import { loadUIPanels } from "@engine/ui/ui-loader";
import { showShop, showJournal } from "./shop";
import { inventory, branchStatus, branch } from "./inventory";
import shop from "../assets/ui/shop.json";
import journal from "../assets/ui/journal.json";
import settings from "../assets/ui/settings.json";
import { showTuning } from "./calibration";
import cover from "../assets/ui/cover.json";
import hud from "../assets/ui/hud.json";
import { controls, margins } from "./controls";
import result from "../assets/ui/result.json";
import guide from "../assets/ui/guide.json";
import select from "../assets/ui/select.json";
import { SECOND, RESTART_TICKS, type Run } from "./state";
import reentry from "../assets/ui/reentry.json";
import { countdown } from "./feedback";
import { showTracks, unlocked, prerequisite } from "./playlist";
import { names, items, songs } from "./course";
function templates() {
  return [
    ["cover", cover],
    ["shop", shop],
    ["journal", journal],
    ["settings", settings],
    ["hud", hud],
    ["result", result],
    ["reentry", reentry],
    ["select", select],
    ["guide", guide],
  ] as const;
}
const backButtons = new Set([
  "guideBack",
  "bookExit",
  "toSelect",
  "home",
  "tuneBack",
  "shopExit",
  "halt",
]);
const confirmButtons = new Set([
  "start",
  "nextStage",
  "applyTuning",
  "startTuning",
]);
export function load(w: IWorld) {
  const panels = templates();
  loadUIPanels(
    w,
    panels.map(([id, panel]) => [id, panel]),
  );
  // Let the UI system play only committed clicks, never raw rhythm inputs.
  for (const [, panel] of panels) {
    for (const { id, kind } of panel) {
      if (kind !== "button") continue;
      const button = node(w, id);
      button.tapSound = backButtons.has(id)
        ? "ui-back"
        : confirmButtons.has(id)
          ? "ui-confirm"
          : "ui-tap";
      button.soundVolume =
        id === "listen" || id === "startTuning" ? 0.23 : 0.36;
    }
  }
}

export function setLanguage(w: IWorld, code: Locale) {
  const board = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  board.set("language", code);
  for (const [, panel] of templates())
    for (const n of panel) {
      if ("text" in n && n.text) node(w, n.id).text = tr(w, n.text);
    }
  node(w, "language").text = languages[code];
  node(w, "title").spriteId = ui(
    code.startsWith("zh") ? "pop-brand" : "brand-int",
  );
}

const packs = [
  "防护盾   ·   首次失误免扣生命",
  "冲击拳套   ·   蓄力缩短到 4 帧",
  "节拍耳机   ·   每次完美多得 50 分",
  "采集背包   ·   磁带与种子拾取翻倍",
];
export function display(w: IWorld, s: Run) {
  const overlay = s.mode === "ready" || s.mode === "lost";
  node(w, atIndex(reentry, 0).id).visible = overlay;
  const show =
    s.mode === "shop"
      ? shop
      : s.mode === "journal"
        ? journal
        : s.mode === "settings" || s.mode === "measure"
          ? settings
          : s.mode === "cover"
            ? cover
            : s.mode === "select"
              ? select
              : s.mode === "guide"
                ? guide
                : s.mode === "run" || overlay
                  ? hud
                  : result;
  for (const panel of [
    cover,
    select,
    guide,
    hud,
    result,
    settings,
    shop,
    journal,
  ])
    node(w, atIndex<{ id: string }>(panel, 0).id).visible = panel === show;
  const label = (id: string) => node(w, id);
  if (show === shop) return showShop(w);
  if (show === journal) return showJournal(w, s);
  if (show === settings) {
    label("language").visible = label("languageArt").visible =
      s.mode === "settings";
    return showTuning(w, s);
  }
  if (show === cover) {
    const { outfit, terrain } = currentStyle(w);
    const anim = transition(w);
    for (const id of ["outfitPlate", "terrainPlate"]) {
      const plate = cover.find((n) => n.id === id)!;
      const k = anim && id === anim.key + "Plate" ? buttonPulse(anim) : 1;
      place(
        label(id),
        plate.x! + plate.w / 2,
        plate.y! + plate.h / 2,
        plate.w * k,
        plate.h * k,
      );
    }
    label("outfitNext").text = tr(w, "角色  " + styles.outfit[outfit]);
    label("terrainNext").text = tr(w, "地图  " + styles.terrain[terrain]);
    for (let i = 0; i < 2; i++)
      label("wheel" + i).spriteId = ui(
        "wheel" + (Math.floor(w.time.tick / 3) % 8),
      );
    return;
  }
  if (show === guide) {
    const goal = Math.ceil((s.route.length * 20) / 27);
    label("starsGuide").text = tr(
      w,
      guide
        .find((n) => n.id === "starsGuide")!
        .text!.replace("{goal}", String(goal)),
    );
    return;
  }
  const song = atIndex(songs, s.track);
  if (show === select) {
    reward(w, s, true);
    showTracks(w, s);
    const visits = inventory(w).visited;
    const walked = song.level.routes.filter(
      (_, mask) => visits[branch(s.track, mask, 3)],
    ).length;
    label("kitTag").text = tr(w, "路线图鉴   " + walked + " / 8   ›");
    for (let j = 0; j < 4; j++)
      label("kitBorder" + j).bg = j === s.kit ? "#ff2480" : "#d4beda";
    label("currentNumber").text = tr(
      w,
      "NO. " +
        String(s.track + 1).padStart(2, "0") +
        "   /   " +
        song.level.bpm +
        " BPM    " +
        Math.round(song.level.finish / 60) +
        " 秒",
    );
    label("songName").text = tr(w, song.name);
    label("artist").text = tr(w, song.credit);
    const available = unlocked(s);
    label("best").text = tr(
      w,
      available
        ? "最高分   " + atIndex(s.records, s.track).score
        : "需通关   NO. " + String(s.track).padStart(2, "0"),
    );
    label("go").action = available ? "start" : "prerequisite";
    label("go").tapSound = available ? "ui-confirm" : "ui-tap";
    label("goSkin").spriteId = ui(available ? "go" : "pop-pause");
    label("go").text = tr(
      w,
      available
        ? "开始奔跑"
        : "前往关卡   " + String(prerequisite(s) + 1).padStart(2, "0"),
    );
    label("itemDesc").text = tr(w, atIndex(packs, s.kit));
    label("listen").text = tr(w, s.preview ? "停止" : "试听");
    return;
  }
  if (show === hud) {
    showControls(w, s);
    if (s.mode !== "ready") renderHud(w, s);
    label("halt").text = tr(w, s.mode === "lost" ? "选曲" : "暂 停");
    if (overlay)
      countdown(
        w,
        s.mode === "lost",
        s.mode === "lost" ? RESTART_TICKS - s.finale : s.resumeLeft,
        SECOND,
      );
    return;
  }
  finishPanel(w, s);
}
function showControls(w: IWorld, s: Run) {
  const m = margins(w.currentFrameInput);
  const pad = s.keys.pad;
  const ring = node(w, "pad-charge");
  ring.visible = false;
  for (const c of controls) {
    const n = node(w, c.id);
    n.visible = s.mode === "run";
    if (!n.visible) continue;
    const glove = c.key === "attack";
    const x = c.x + (glove ? -m.left : m.right),
      y = c.y + m.bottom;
    const down = pad.contacts.some((p) => p.key === c.key);
    const lit = down || (pad.frames > 0 && pad.flash === c.key);
    n.alphaPct = lit ? 100 : c.alpha;
    const size = lit ? c.size * 0.92 : c.size;
    place(n, x, y, size);
    if (glove && down) {
      const fill = Math.min(
        10,
        Math.ceil((10 * s.keys.ticks) / s.keys.threshold),
      );
      ring.visible = true;
      ring.spriteId = ui("pad-charge" + fill);
      ring.alphaPct = 100;
      place(ring, x, y, c.size + (fill === 10 ? 16 : 6));
    }
  }
}
function renderHud(w: IWorld, s: Run) {
  const label = (id: string) => node(w, id),
    t = s.song;
  const { finish, bpm, goals } = atIndex(songs, s.track).level;
  digits(w, "num", String(s.score).padStart(6, "0"));
  for (let i = 0; i < 4; i++)
    label("heart" + i).spriteId = ui(
      (currentStyle(w).terrain === "metro" ? "pop-life" : "heart") +
        Number(i < s.life),
    );
  reward(w, s, false);
  label("combo").visible = label("comboBg").visible = s.combo > 1;
  label("combo").text = tr(w, s.combo + " 连击");
  label("phase").text = tr(
    w,
    atIndex(atIndex(songs, s.track).phases, beatFeedback(w, s)),
  );
  label("progress").w = Math.max(1, Math.round((757 * t) / finish));
  label("verdict").visible = label("beatSkin").visible = s.until > t;
  label("verdict").text = tr(w, s.message);
  label("kitActive").spriteId = "assets/sprites/ui-item" + s.kit + ".png";
  label("kitActive").alphaPct = s.shieldUsed ? 32 : 100;
  const next = s.route[s.index];
  for (const k of items) {
    label("goal-icon-" + k).spriteId = requiredTexture(w, k);
    label("goal-" + k).text =
      s.loot[k] +
      s.prior[k] +
      " / " +
      goals[k] +
      (s.loot[k] + s.prior[k] >= goals[k] ? " ✓" : "");
  }
  label("fork").visible = label("forkBg").visible =
    !!next?.fork && next.at - t < Math.round((4 * 3600) / bpm);
  if (next?.fork && label("fork").visible) {
    const bit = 1 << (next.fork - 1),
      bag = inventory(w);
    const status = (mask: number) =>
      branchStatus(bag, s.track, mask, next.fork);
    label("fork").text = tr(
      w,
      "↑ 磁带 · " +
        status(s.mask | bit) +
        "       ↓ 种子 · " +
        status(s.mask & ~bit),
    );
  }
  const holding = isHolding(s.keys);
  if (holding && s.chargeAt >= 0) label("phase").text = tr(w, "冲撞中");
  label("hint").text = tr(
    w,
    !next
      ? "终点"
      : next.fork
        ? "上下选路"
        : next.chain
          ? holding
            ? "保持按住"
            : "长按冲撞"
          : next.zip
            ? "↑ 挂索"
            : next.drop
              ? "↓ 俯冲"
              : next.spring
                ? "↑ 弹跳"
                : names[next.kind],
  );
  if (next?.shaft && next.kind === "up") {
    label("hint").text = tr(w, "连跳 " + next.shaft + "/4");
    label("phase").text = tr(w, "落石连跳");
  }
  const absorb = landingBeat(s);
  // Optional actions used to change the text while leaving the next jump
  // as the first icon. Keep text, target and timing on the same cue.
  const core = targets(s).find((beat, i) => {
    const delta = timing(s, beat) - t;
    return (
      atIndex(s.cores, i) < 0 &&
      (!next || next.at > timing(s, beat)) &&
      delta <= 29 &&
      delta >= -perfectTicks - Math.max(0, s.offset)
    );
  });
  const landingCue =
    t >= absorb - 23 &&
    t <= absorb + perfectTicks + Math.max(0, s.offset) &&
    s.absorbAt !== absorb;
  const vault =
    !s.track &&
    !s.railJump &&
    t >= timing(s, 31) - 26 &&
    t <= timing(s, 31) + perfectTicks;
  const smash =
    !s.track &&
    !s.railSmash &&
    t >= timing(s, 33) - 26 &&
    t <= timing(s, 33) + perfectTicks;
  const extra = vault
    ? timing(s, 31)
    : smash
      ? timing(s, 33)
      : landingCue
        ? absorb
        : core
          ? timing(s, core)
          : undefined;
  const extraKind = vault ? "up" : smash ? "hold" : "tap";
  if (vault) label("hint").text = tr(w, names.up);
  else if (smash) label("hint").text = tr(w, holding ? "保持按住" : "长按冲撞");
  else if (landingCue) label("hint").text = tr(w, "点按卸力");
  else if (core) label("hint").text = tr(w, holding ? "保持冲撞" : "单击攻击");
  if (
    next?.chain === 1 &&
    s.keys.ticks > 0 &&
    !holding &&
    next.at - t <= hitTicks
  )
    label("hint").text = tr(w, "按住蓄力");
  const gates = gateTimes(s);
  if (t >= gates.start && t < gates.end)
    label("phase").text = tr(w, "反重力回廊");
  const relay = atIndex(s.route, atIndex(songs, s.track).relay),
    landing = atIndex(s.route, atIndex(atIndex(songs, s.track).forks, 1));
  if (t >= relay.at - 17 && t <= relay.at)
    label("hint").text = tr(
      w,
      relay.type === "slide" ? "出门下滑" : "出门跳跃",
    );
  if (
    next?.fork &&
    extra === undefined &&
    t >= landing.at - 24 &&
    t <= landing.at
  )
    label("phase").text = tr(w, "出门选路");
  const ping = label("impact"),
    age = t - Math.max(s.hitAt, s.inputAt);
  const confirmed = s.hitAt >= s.inputAt;
  ping.visible = age >= 0 && age < 13;
  if (ping.visible) {
    place(ping, 446, 67, confirmed ? 83 + age * 7 : 75 + age * 3);
    ping.alphaPct = Math.round((confirmed ? 100 : 58) * (1 - age / 13));
  }
  const link = label("chainLink");
  link.visible = false;
  let blocked = false;
  for (let j = 0; j < 4; j++) {
    const n = label("cue" + j),
      e =
        j === 0 && extra !== undefined
          ? { at: extra, kind: extraKind, fork: 0, chain: 0 }
          : s.route[s.index + j - Number(extra !== undefined)];
    n.visible = !!e && !blocked && e.at - t < 156;
    if (!e || !n.visible) continue;
    blocked = !!e.fork;
    const progress =
      e.chain === 1 && j === 0 ? Math.max(0, e.at - t) : e.at - t;
    const x = 446 + progress * 3.4;
    n.spriteId = ui(
      "note-" + (e.fork ? "fork" : e.chain && holding ? "ram" : e.kind),
    );
    const onBeat =
      Math.abs(e.at - t + (e.chain ? 0 : s.offset)) <= perfectTicks;
    place(n, x, 67, onBeat ? 66 : 60);
    if (e.chain && !link.visible) {
      const step = (3600 / bpm) * 3.4;
      const start = Math.max(446, x - step * (e.chain - 1)),
        end = Math.min(982, x + step * (3 - e.chain));
      if (end - start > 1) {
        link.visible = true;
        link.x = Math.round(start);
        link.w = Math.round(end - start);
      }
    }
  }
}
