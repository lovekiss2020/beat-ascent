import { atIndex } from "../game/required";
import { tr } from "../game/i18n";
import type { RunGameHandle } from "@engine/presentation";
import type { IWorld } from "@engine/simulation/types";
import type { Run } from "../game/state";
import { songs } from "../game/course";

type Stage = "load" | "decode" | "playing" | "error";
type Stream = {
  display?: (phase?: Stage, percent?: number, start?: boolean) => void;
  cancel?: () => void;
  retry?: () => void;
};

// This is browser feedback only. Neither the loader nor the display drives
// the clock: the song's decoded audio remains the authority for gameplay.
export function songPanel(world: IWorld, run: Run, game: RunGameHandle) {
  const root = document.getElementById("song-state");
  if (!root) return;
  const stream = (globalThis as { beatStream?: Stream }).beatStream;
  const name = root.querySelector<HTMLElement>(".song-name")!;
  const phase = root.querySelector("b")!;
  const rate = root.querySelector<HTMLElement>(".rate")!;
  const tape = root.querySelector<HTMLElement>(".tape")!;
  const action = root.querySelector("button")!;
  let frame = 0;

  function display(stage?: Stage, amount = 0, start = false) {
    cancelAnimationFrame(frame);
    if (!stage) {
      root!.hidden = true;
      return;
    }
    const track = atIndex(songs, run.track);
    const bad = stage === "error";
    const ready = stage === "playing";
    const note = bad
      ? "加载失败"
      : ready
        ? "正在试听"
        : start
          ? "准备开跑"
          : "加载曲目";
    const words = bad
      ? "载入中断"
      : ready
        ? "已就绪"
        : stage === "decode"
          ? "解码中"
          : "";
    const title = tr(world, track.name);
    if (name.textContent !== title) {
      name.textContent = title;
      name.classList.toggle("long", title.length > 15);
      root!.style.setProperty("--period", 30 / track.level.bpm + "s");
    }
    phase.textContent = tr(world, note);
    rate.textContent = tr(world, words) || amount + "%";
    rate.classList.toggle("words", !!words);
    tape.style.setProperty("--fill", amount + "%");
    if (stage === "load" || ready)
      tape.setAttribute("aria-valuenow", String(amount));
    else tape.removeAttribute("aria-valuenow");
    tape.setAttribute("aria-valuetext", rate.textContent);
    action.hidden = ready || !stream;
    action.textContent = tr(world, bad ? "重试" : "取消");
    root!.dataset.phase = stage;
    root!.toggleAttribute("data-center", run.mode !== "select");
    root!.hidden = false;
  }
  if (stream) {
    stream.display = display;
    action.onclick = () => {
      const retry = root.dataset.phase === "error";
      game.audioManager?.playSfx(retry ? "ui-confirm" : "ui-back", { volume: 0.36 });
      if (retry) stream.retry?.();
      else stream.cancel?.();
      document.getElementById("game")?.focus({ preventScroll: true });
    };
  }
  world.on("music-stop", () => display());
  world.on("music", (event) => {
    if (run.mode !== "select" || !event?.name || !run.preview) return;
    const track = run.track;
    const sample = "bgm:" + atIndex(songs, track).audio;
    let readyAt: number | undefined;
    const check = (now: number) => {
      if (run.mode !== "select" || track !== run.track || !run.preview)
        return display();
      if (readyAt !== undefined) {
        if (now - readyAt > 560) return display();
      } else if (!game.audioManager || game.audioManager.hasSample(sample)) {
        readyAt = now;
        display("playing", 100);
      } else if (root.hidden) display("decode", 100);
      frame = requestAnimationFrame(check);
    };
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(check);
  });
}
