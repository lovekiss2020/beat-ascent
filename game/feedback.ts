import { atIndex } from "./required";
import { victory } from "./victory";
import { tr } from "./i18n";
import type { IWorld } from "@engine/simulation/types";
import type { UINode } from "@engine/components/built-in/ui-node";
import {
  defineAnimClip,
  evalHermite,
  type AnimClipDef,
} from "@engine/animation/types";
import hud from "../assets/ui/hud.json";
import { clipBeatPulse } from "./anim/beatPulse.clip";
import { clipReward } from "./anim/reward.clip";
import { clipCelebrate } from "./anim/celebrate.clip";
import { currentStyle } from "./style";
import { clamp, neonRunner, smooth, requiredTexture } from "./pieces";
import { items, songs } from "./course";
import type { Run } from "./state";

const beatPulse = defineAnimClip(clipBeatPulse),
  pickup = defineAnimClip(clipReward),
  celebration = defineAnimClip(clipCelebrate);
function curve(c: AnimClipDef, path: string, t: number) {
  const track = c.tracks.find((r) => r.path === path);
  return track?.kind === "num" ? evalHermite(track.keys, t) : 1;
}
export const ui = (key: string) => "assets/sprites/ui-" + key + ".png";
export const node = (w: IWorld, id: string) =>
  w.getEntity(id)!.getComponent<UINode>("UINode")!;
function centre(n: UINode): [number, number] {
  return [n.x + n.w * 0.5, n.y + n.h * 0.5];
}
export function place(
  n: UINode,
  x: number,
  y: number,
  width: number,
  height = width,
) {
  n.x = Math.round(x - width * 0.5);
  n.y = Math.round(y - height * 0.5);
  n.w = Math.max(1, Math.round(width));
  n.h = Math.max(1, Math.round(height));
}
// Apply the pulse about each authored centre, retaining editor placement.
function pulseBounds(id: string) {
  const { x = 0, y = 0, w, h } = hud.find((n) => n.id === id)!;
  return { x: x + w / 2, y: y + h / 2, w, h };
}
const ring = pulseBounds("target");
const lights = [0, 1, 2, 3].map((i) => pulseBounds("led" + i));

// The judgement ring reaches maximum compression exactly on the sampled beat.
export function beatFeedback(w: IWorld, s: Run) {
  const { grid, bpm } = atIndex(songs, s.track).level;
  const closest = Math.min(grid.length - 1, Math.round((s.song * bpm) / 3600));
  const beat = atIndex(grid, closest).at > s.song ? closest - 1 : closest;
  const current = atIndex(grid, beat);
  const next = grid[beat + 1];
  const near = next && next.at - s.song <= 3 ? next : current;
  const age = Math.min(beatPulse.duration, 3 + s.song - near.at);
  const intensity = 0.55 + 0.45 * clamp(near.accent / 1.65);
  const scale = 1 + (curve(beatPulse, "ring", age) - 1) * intensity;
  place(node(w, "target"), ring.x, ring.y, ring.w * scale, ring.h * scale);
  for (const [i, base] of lights.entries()) {
    const led = node(w, "led" + i);
    const on = i === beat % 4;
    led.bg = on ? atIndex(["#26ffe2", "#ecff00", "#ff4c9f", "#fff146"], i) : "#593878";
    const lit = Math.min(beatPulse.duration, 3 + s.song - current.at);
    const size = on ? curve(beatPulse, "light", lit) : 1;
    place(led, base.x, base.y, base.w, base.h * size);
  }
  return Math.floor(beat / 16);
}

export function reward(w: IWorld, s: Run, equip: boolean) {
  const prefix = equip ? "claim" : "loot",
    age = equip ? w.time.tick - s.kitAt : s.song - s.pickedAt;
  const part = (id: string) => node(w, prefix + id),
    item = part("Prize"),
    burst = part("Burst");
  const visible = age >= 0 && age < pickup.duration;
  const [x, y]: [number, number] = equip ? centre(node(w, "kit" + s.kit)) : [s.pickX, s.pickY];
  const t = smooth(clamp((age - 13) / 21)),
    u = 1 - (1 - clamp(age / 9)) ** 3;
  if (equip)
    for (let j = 0; j < 4; j++)
      node(w, "kit" + j).visible = !visible || s.kit !== j;
  const ox = equip ? x : x - 50 * u,
    oy = equip ? y - 13 * u : y - Math.min(145, y - 265) * u;
  const [tx, ty]: [number, number] = equip
    ? [x, y]
    : centre(node(w, "goal-icon-" + items[s.pickType]));
  // Pull the icon clear of the runner before it flies to the inventory.
  const a = ox + (tx - ox) * t,
    b = oy + (ty - oy) * t - (equip ? 0 : 29) * Math.sin(Math.PI * t);
  item.visible = visible;
  if (visible) {
    item.spriteId = equip ? ui("item" + s.kit) : requiredTexture(w, atIndex(items, s.pickType));
    const size = equip
      ? 71 + 45 * (curve(pickup, "prize", age) - 0.38)
      : 82 * curve(pickup, "prize", age);
    place(item, a, b, size);
  }
  burst.visible = visible && age < 20;
  if (burst.visible) {
    burst.spriteId = ui("lootPop" + (equip ? [1, 0, 1, 2][s.kit] : s.pickType));
    place(burst, ox, oy, curve(pickup, "rays", age) * (equip ? 209 : 182));
    burst.alphaPct = Math.round(100 * clamp((20 - age) / 9));
  }
  for (let j = 0; j < 9; j++) {
    const f = part("Spark" + j),
      p = age - (j % 3);
    f.visible = visible && p >= 0 && p < 24;
    if (!f.visible) continue;
    const angle = (2 * Math.PI * j) / 9 + 0.22,
      r = 29 + (1 - (1 - p / 24) ** 3) * (66 + ((j * 43) % 64));
    place(
      f,
      ox + r * Math.cos(angle),
      oy + 0.89 * r * Math.sin(angle) + 0.085 * p * p,
      curve(pickup, "specks", p) * (j % 3 === 1 ? 39 : 26),
    );
  }
  if (equip) return;
  const tag = part("Label"),
    amount = node(w, "amount");
  tag.visible = amount.visible = visible && age < 25;
  if (tag.visible) {
    const k = curve(pickup, "badge", age);
    place(tag, ox + 69, oy - 32, 76 * k, 48 * k);
    place(amount, ox + 69, oy - 33, 76 * k, 48 * k);
    amount.text = "+" + s.amount;
  }
}
export function digits(
  w: IWorld,
  prefix: string,
  value: string,
  large = false,
) {
  const size = value.length === 6 ? 74 : 85;
  for (let i = 0; i < 6; i++) {
    const n = node(w, prefix + i);
    n.visible = i < value.length;
    if (!n.visible) continue;
    n.spriteId = ui("digit" + value[i]);
    if (large)
      place(
        n,
        865 + (i - (value.length - 1) / 2) * size,
        383,
        size,
        size * 1.46,
      );
  }
}
function time(t: number) {
  const sec = Math.floor(t / 60);
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}
export function finishPanel(w: IWorld, s: Run) {
  const paused = s.mode === "paused",
    win = s.mode === "won",
    t = s.finale;
  const label = (id: string) => node(w, id),
    song = atIndex(songs, s.track);
  const { outfit, terrain } = currentStyle(w);
  label("finishStarburst").visible = !win && neonRunner(outfit);
  label("ending").spriteId = neonRunner(outfit)
    ? requiredTexture(w, outfit + "-finish")
    : ui("finish" + (paused ? 1 : win ? 0 : 2));
  label("halo").visible = win;
  if (win && outfit === "sun")
    label("ending").spriteId = requiredTexture(w, "rb-front");
  victory(w, s);
  label("over").text = tr(
    w,
    paused
      ? "稍作休整"
      : win
        ? terrain !== "green" && terrain !== "dusk"
          ? "冲上天际！"
          : "抵达树冠！"
        : "挑战未完成",
  );
  label("again").text = tr(w, paused ? "继续奔跑" : "再跑一次");
  // Resume already sounds the first countdown beat.
  label("again").tapSound = paused ? undefined : "ui-confirm";
  label("pauseTrack").visible = label("pauseTime").visible = paused;
  label("pauseTrack").text = tr(w, song.name);
  label("pauseTime").text = time(s.song) + "   /   " + time(song.level.finish);
  const value = paused
    ? s.score
    : Math.round(s.score * curve(celebration, "score", t));
  digits(
    w,
    "points",
    String(value).padStart(String(s.score).length, "0"),
    true,
  );
  const reveal = win ? smooth(clamp((t - 10) / 10)) : 1;
  const stride = String(s.score).length === 6 ? 71 : 79;
  for (let j = 0; j < 6; j++) {
    const digit = label("points" + j);
    digit.alphaPct = Math.round(100 * reveal);
    if (win)
      place(
        digit,
        864 + (j - (String(s.score).length - 1) / 2) * stride,
        341 + 27 * (1 - reveal),
        stride * 0.82,
        stride * 1.16,
      );
  }
  for (let j = 0; j < 3; j++) {
    const medal = label("medal" + j),
      flash = label("shine" + j);
    const dt = t - 12 * (j + 1),
      lit = s.stars > j && dt >= 0;
    const x = 723 + 142 * j,
      y = win ? (j === 1 ? 195 : 214) : j === 1 ? 181 : 218;
    medal.alphaPct = win ? Math.round(100 * smooth(clamp((t - 7) / 6))) : 100;
    medal.visible = !paused;
    medal.spriteId = ui("star" + Number(lit));
    const size =
      (j === 1 ? 140 : 114) * (lit ? curve(celebration, "medal", dt) : 0.88);
    place(medal, x, y, size);
    flash.visible = lit && dt < 16;
    if (flash.visible) {
      place(flash, x, y, 130 + dt * 10);
      flash.alphaPct = Math.round(100 * (1 - dt / 16));
    }
  }
  for (let i = 0; i < 12; i++) {
    const spark = label("glint" + i),
      angle = (i * Math.PI) / 6 + 0.11;
    const dt = t - 12 - (i % 3) * 9;
    spark.visible = win && dt > 0;
    if (!spark.visible) continue;
    const f = 1 - (1 - clamp(dt / 29)) ** 3;
    const size = 13 + 8 * Math.sin(i + w.time.tick * 0.12) + 18 * (1 - f);
    place(
      spark,
      865 + (105 + 144 * f) * Math.cos(angle),
      211 + (48 + 42 * f) * Math.sin(angle),
      size,
    );
  }
}

export function countdown(
  w: IWorld,
  restart: boolean,
  left: number,
  second: number,
) {
  const label = (id: string) => node(w, id),
    n = Math.ceil(left / second);
  const elapsed = (second - (left % second)) % second;
  const mark = label("countNumber"),
    pulse = label("countHit");
  label("holdShade").alphaPct = restart
    ? 48
    : Math.round(37 * Math.min(1, left / 15));
  const k = curve(celebration, "medal", elapsed);
  label("rewindMark").visible =
    label("restartRibbon").visible =
    label("autoText").visible =
      restart;
  mark.visible = !restart;
  if (!restart) {
    mark.spriteId = ui("digit" + n);
    place(mark, 640, 336, 79 * k, 115 * k);
  } else {
    place(label("rewindMark"), 640, 339, 116 * k, 79 * k);
  }
  pulse.visible = elapsed < 18;
  if (pulse.visible) {
    place(pulse, 640, 339, 222 + elapsed * 9);
    pulse.alphaPct = Math.round(100 * (1 - elapsed / 18));
  }
  for (let i = 0; i < 3; i++) {
    const light = label("readyLight" + i);
    light.visible = !restart;
    light.bg = i < n ? "#ffd447" : "#466b58";
  }
}
