import { atIndex } from "./required";
import { tr } from "./i18n";
import type { IWorld } from "@engine/simulation/types";
import type { Run } from "./state";
import { node, place, ui } from "./feedback";

// calibration.wav has its first transient at 250 ms, then one every 500 ms.
// Keep all measurements on the same 60 Hz grid used by the actual judge.
const beat = 30,
  first = 15,
  warmup = 4,
  count = 8;
const start = first + warmup * beat;
const limit = 8;
export const validOffset = (n: number) =>
  Number.isInteger(n) && Math.abs(n) <= limit;
export const calibration = () => ({
  tick: 0,
  last: -100,
  taps: Array<number>(count).fill(-99),
  result: "",
  suggested: 0,
  samples: 0,
});
const ms = (ticks: number) => Math.round((Math.abs(ticks) * 1000) / 60) + " ms";
const describe = (ticks: number) =>
  ticks ? (ticks < 0 ? "提前 " : "延后 ") + ms(ticks) : "0 ms";
function median(a: number[]) {
  const b = [...a].sort((x, y) => x - y);
  return (atIndex(b, (b.length - 1) >> 1) + atIndex(b, b.length >> 1)) / 2;
}
function finish(s: Run) {
  const c = s.cal;
  const taps = c.taps.filter((t) => t !== -99);
  c.result = "retry";
  c.samples = taps.length;
  if (taps.length < 5) return;
  const mid = median(taps);
  const stable = taps.filter((t) => Math.abs(t - mid) <= 3);
  c.samples = stable.length;
  if (stable.length < Math.max(5, Math.ceil(taps.length * 0.7))) return;
  // Each test measures the raw timing, independent of a previous setting.
  c.suggested = Math.max(-limit, Math.min(limit, Math.round(median(stable))));
  c.result = "suggest";
}
export function tune(w: IWorld, s: Run, cmd: string, pressed: boolean) {
  if (cmd === "settings") {
    w.emit("music-stop", {});
    s.preview = 0;
    s.previous = s.mode;
    s.mode = "settings";
    s.cal = calibration();
    return;
  }
  if (cmd === "tune-back") {
    w.emit("music-stop", {});
    s.mode = s.mode === "measure" ? "settings" : s.previous;
    s.cal = calibration();
    return;
  }
  const c = s.cal;
  if (s.mode === "measure") {
    const t = ++c.tick;
    const i = Math.round((t - start) / beat);
    if (pressed && i >= 0 && i < count && c.taps[i] === -99) {
      const delta = t - start - i * beat;
      if (Math.abs(delta) <= 12) {
        c.last = t;
        c.taps[i] = delta;
      }
    }
    if (t >= start + count * beat - 14) {
      w.emit("music-stop", {});
      s.mode = "settings";
      finish(s);
    }
    return;
  }
  if (cmd === "tune-start") {
    s.cal = calibration();
    s.mode = "measure";
    w.emit("music", { name: "calibration", volume: 0.88 });
  } else if (
    cmd === "tune-reset" ||
    (cmd === "tune-apply" && c.result === "suggest")
  ) {
    s.offset = cmd === "tune-reset" ? 0 : c.suggested;
    w.emit("beat-offset", { ticks: s.offset });
    s.cal = calibration();
    s.cal.result = cmd === "tune-reset" ? "reset" : "saved";
  }
}

export function showTuning(w: IWorld, s: Run) {
  const c = s.cal,
    t = c.tick;
  const active = s.mode === "measure";
  const suggested = c.result === "suggest";
  const ready = t < start;
  const sample = c.taps.filter((t) => t !== -99).length;
  const n = (id: string) => node(w, id);
  n("tuneBack").text = tr(w, active ? "取消" : "返回");
  for (const id of ["resetTuning", "startTuning", "applyTuning"]) {
    n(id).visible = n(id + "Skin").visible =
      !active && (id !== "applyTuning" || suggested);
  }
  n("startTuning").text = tr(w, c.result ? "重新校准" : "开始校准");
  n("tuneTip").text = tr(
    w,
    active
      ? ready
        ? "先听四拍，准备跟上节奏"
        : "听到鼓点就按空格，或轻点屏幕"
      : suggested
        ? "校准完成"
        : c.result === "retry"
          ? "节拍不够稳定，再试一次"
          : "跟着鼓点，找到你的节奏",
  );
  n("tuneInfo").text = tr(
    w,
    active
      ? ready
        ? "预备拍不计入结果"
        : "每拍轻点一次，按下后记得松开"
      : suggested
        ? "已取 " + c.samples + " 个稳定拍点的中位数，保存后生效"
        : "先听 4 拍，再跟着声音轻点 8 次。使用平时玩游戏的耳机或扬声器。",
  );
  for (let i = 0; i < count; i++) {
    const bar = n("tapBar" + i);
    const lit = c.taps[i] !== -99;
    bar.bg = lit
      ? "#dbff00"
      : t > start + i * beat + 12
        ? "#ff4083"
        : "#755791";
    bar.h = lit ? 60 : 37;
    bar.y = 325 - Math.floor(bar.h / 2);
  }
  const age = (t + beat - first) % beat;
  const pop = active ? Math.max(0, 1 - age / 11) ** 2 : 0;
  place(n("tuneTarget"), 640, 325, 164 + 32 * pop);
  const countdown = n("tuneCount");
  countdown.visible = active && ready;
  n("tuneNote").visible = !countdown.visible;
  const left = warmup - Math.max(0, Math.floor((t - first) / beat));
  if (countdown.visible) {
    countdown.spriteId = ui("digit" + left);
    place(countdown, 640, 325, 62 + 16 * pop, 91 + 24 * pop);
  }
  const wave = n("countPulse"),
    sweep = n("beatSweep"),
    pointer = n("tapPointer");
  wave.visible = sweep.visible = active;
  pointer.visible = active && !ready;
  if (active) {
    wave.alphaPct = Math.round(24 + 47 * pop);
    place(wave, 640, 325, 1170, 65 + 127 * pop);
    place(sweep, 640, 405, 245 + 130 * pop, 32 + 11 * pop);
    if (!ready) {
      const target = n("tapBar" + Math.min(7, Math.floor((t - start) / beat)));
      place(pointer, target.x + target.w / 2, 325, 46 + pop * 39);
    }
  }
  const flash = n("tuneFlash");
  flash.visible = active && t - c.last < 11;
  if (flash.visible) {
    place(flash, 640, 325, 166 + 6 * (t - c.last));
    flash.alphaPct = Math.round(100 * (1 - (t - c.last) / 11));
  }
  n("tuneReport").text = tr(
    w,
    active
      ? ready
        ? "预备    " + left
        : "跟拍    " +
          (Math.min(7, Math.floor((t - start) / beat)) + 1) +
          " / 8     ·     已接收    " +
          sample
      : suggested
        ? "建议判定" +
          (c.suggested ? " " + describe(c.suggested) : "保持原拍点")
        : c.result === "retry"
          ? "有效节拍 " + c.samples + " / 8    ·    本次未更改"
          : c.result === "saved"
            ? "已应用    " + describe(s.offset)
            : c.result === "reset"
              ? "已恢复默认"
              : "当前补偿    " + describe(s.offset),
  );
  n("tuneStatus").text = tr(
    w,
    active
      ? ""
      : suggested
        ? "当前补偿    " + describe(s.offset)
        : "只调整输入判定，音乐和画面保持同步",
  );
  n("tuneFooter").text = tr(
    w,
    active
      ? "点击右上角可随时取消"
      : "设置保存在本机，切换音频设备后建议重新校准",
  );
}
