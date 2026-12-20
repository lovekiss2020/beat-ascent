import type {
  RunGamePlatform,
  TouchPointI,
} from "@engine/presentation/platform";
import type { FrameInput } from "@engine/simulation/types";

// UI and gestures still pass through the engine. This timestamp only tells
// the web clock which catch-up tick should receive the sampled transition.
const stamps = new WeakMap<RunGamePlatform, number>();
export const sampleTime = (platform: RunGamePlatform) => stamps.get(platform);

const directions: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
};

// Keep the native sampler for pointer, gamepad and held keys. If multiple key
// transitions fall between two simulation ticks, replay one per tick in order.
export function bindBeatKeyboard(
  platform: RunGamePlatform,
  filter?: (frame: FrameInput) => FrameInput,
) {
  const { input, dispose, activeTouches } = platform;
  const read = input.getFrameInput;
  const held = new Set<string>();
  const pending: { keys: string[]; direction: string; stamp: number }[] = [];
  const codes = new Set(["Space", "KeyX", "KeyP", ...Object.keys(directions)]);
  let direction = "";

  // A fast flick may already have moved by the first sampled frame. Keep its
  // origin for that frame, including the engine's active-touch projection.
  const canvas = platform.getCanvas?.() as HTMLCanvasElement | null;
  let start: TouchPointI | undefined, sampled: TouchPointI | undefined;
  // A quick second-finger press may finish between renders while the first
  // thumb is charging. Preserve its down position for one sample too.
  let second: TouchPointI | undefined, sampledSecond: TouchPointI | undefined;
  let pointerTime: number | undefined;
  function pointerEdge(event: PointerEvent) {
    if (event.type !== "pointermove" || (event.isPrimary && event.buttons))
      pointerTime ??= event.timeStamp;
  }
  function begin(event: PointerEvent) {
    pointerEdge(event);
    const touches = activeTouches.call(platform);
    if (touches.length === 1 && touches[0]) start = { ...touches[0] };
    else if (touches.length === 2 && touches[1]) second = { ...touches[1] };
  }
  function cancel() {
    start = sampled = undefined;
    second = sampledSecond = undefined;
    pointerTime = undefined;
    stamps.delete(platform);
  }
  canvas?.addEventListener("pointerdown", begin);
  canvas?.addEventListener("pointerup", pointerEdge);
  canvas?.addEventListener("pointermove", pointerEdge);
  canvas?.addEventListener("pointercancel", cancel);
  platform.activeTouches = () => {
    const points = activeTouches.call(platform);
    if (sampledSecond && points.length && points[0]?.id !== sampledSecond.id)
      return [sampled ?? points[0]!, sampledSecond, ...points.slice(2)];
    return sampled && points.length === 1 && sampled.id === points[0]?.id
      ? [sampled]
      : points;
  };

  function record(event: KeyboardEvent) {
    const { code } = event;
    if (!codes.has(code)) return;
    if (event.type === "keydown") {
      const el = event.target as HTMLElement | null;
      if (
        event.repeat ||
        held.has(code) ||
        el?.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? "")
      )
        return;
      held.add(code);
      // The newest direction wins. Releasing it must not replay an older,
      // still-depressed key as a fresh jump.
      if (directions[code]) direction = code;

      // The browser platform normally unlocks Web Audio on a pointer gesture.
      (
        globalThis as { __AIGAME_AUDIO?: { resume(): void } }
      ).__AIGAME_AUDIO?.resume();
    } else {
      if (!held.delete(code)) return;
      if (direction === code) direction = "";
    }
    if (pending.length >= 16) pending.shift();
    pending.push({ keys: [...held], direction, stamp: event.timeStamp });
  }
  function reset() {
    pending.length = 0;
    held.clear();
    direction = "";
    cancel();
  }
  function visibility() {
    if (document.hidden) reset();
  }
  window.addEventListener("keydown", record);
  window.addEventListener("keyup", record);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", visibility);

  input.getFrameInput = () => {
    const frame = read.call(input);
    sampled = start;
    start = undefined;
    sampledSecond = second;
    second = undefined;
    if (sampled && frame.pointer?.pressed) {
      frame.pointer.x = Math.round(sampled.x);
      frame.pointer.y = Math.round(sampled.y);
    }
    const snapshot = pending.shift();
    const stamp = snapshot?.stamp ?? pointerTime;
    pointerTime = undefined;
    if (stamp != null) stamps.set(platform, stamp);
    else stamps.delete(platform);
    if (snapshot && pending.length) {
      const { keys } = snapshot;
      frame.actions.jump =
        keys.includes("Space") || (frame.gamepad?.buttons[0] ?? 0) >= 0.5;
      frame.rawKeys = [
        ...(frame.rawKeys ?? []).filter((k) => !codes.has(k)),
        ...keys,
      ].sort();
    }
    const active = snapshot?.direction ?? direction;
    if (active || pending.length || frame.rawKeys?.some((k) => directions[k])) {
      const [horizontal, vertical] = directions[active] ?? [0, 0];
      frame.axes = { horizontal, vertical };
    }
    return filter ? filter(frame) : frame;
  };
  platform.dispose = () => {
    canvas?.removeEventListener("pointerdown", begin);
    canvas?.removeEventListener("pointerup", pointerEdge);
    canvas?.removeEventListener("pointermove", pointerEdge);
    canvas?.removeEventListener("pointercancel", cancel);
    platform.activeTouches = activeTouches;
    window.removeEventListener("keydown", record);
    window.removeEventListener("keyup", record);
    window.removeEventListener("blur", reset);
    document.removeEventListener("visibilitychange", visibility);
    input.getFrameInput = read;
    platform.dispose = dispose;
    dispose?.call(platform);
  };
}
