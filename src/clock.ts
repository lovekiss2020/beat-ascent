import { atIndex } from "../game/required";
import { sampleTime } from "./keyboard";
import type { RunGameHandle } from "@engine/presentation";
import type { RunGamePlatform } from "@engine/presentation/platform";
import type { FrameInput } from "@engine/simulation/types";

type Song = {
  mode: string;
  song: number;
  track: number;
  cal: { tick: number };
};
const HZ = 60;

// Only observe the context belonging to this game. Each real music source
// starts after decoding; the engine resumes it with start(when, offset).
export function bindSongClock(platform: RunGamePlatform, run: Song) {
  const create = platform.createAudioContext.bind(platform);
  let source: AudioBufferSourceNode | undefined;
  let zero = 0;
  let latency = 0;
  let supported = false;
  platform.createAudioContext = () => {
    const audio = create();
    if (!audio?.createBufferSource) return audio;
    const context = audio as unknown as AudioContext;
    const make = context.createBufferSource.bind(context);
    try {
      context.createBufferSource = () => {
        const node = make();
        if (!node.start || !node.stop || !Object.isExtensible(node))
          return node;
        const start = node.start.bind(node);
        const stop = node.stop.bind(node);
        node.start = (when = 0, offset = 0, length?: number) => {
          if (length === undefined) start(when, offset);
          else start(when, offset, length);
          if (!node.loop || (node.buffer?.duration ?? 0) < 6) return;
          source = node;
          zero = (when || context.currentTime) - offset;
          // A rendered frame still has to be presented. Compensate the
          // remainder of the hardware queue once per start, not every frame.
          const queue =
            (context.outputLatency || 0) + (context.baseLatency || 0);
          latency = Math.min(0.15, Math.max(0, queue - 1 / HZ));
        };
        node.stop = (when?: number) => {
          if (source === node) source = undefined;
          stop(when);
        };
        return node;
      };
      supported = true;
    } catch {
      // Hosts with immutable Web Audio objects keep native fixed stepping.
    }
    return audio;
  };

  return (handle: RunGameHandle) => {
    if (!supported || !handle.audioManager) return;
    let waitSince: number | undefined;
    let silent = false;
    let last: FrameInput | undefined;
    const pending: { frame: FrameInput; at: number }[] = [];
    const blur = () => {
      pending.length = 0;
      last = undefined;
      if (run.mode === "measure") {
        handle.stepExternally({
          axes: { horizontal: 0, vertical: 0 },
          actions: { cancelCalibration: true },
        });
        return;
      }
      if (run.mode !== "run" && run.mode !== "ready") return;
      // The engine stops scheduling frames while hidden. Pause the game and
      // soundtrack together before that gap; P resumes via the usual countdown.
      handle.stepExternally({
        axes: { horizontal: 0, vertical: 0 },
        actions: {},
        rawKeys: ["KeyP"],
      });
    };
    const hidden = () => {
      if (document.hidden) blur();
    };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", hidden);
    const dispose = platform.dispose;
    platform.dispose = () => {
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", hidden);
      dispose?.call(platform);
    };

    handle.setStepDriver(({ localInput: input, dueSteps, step }) => {
      let due = dueSteps;
      const cursor = run.mode === "measure" ? run.cal.tick : run.song;
      let edge = cursor + due;
      if (run.mode !== "run" && run.mode !== "measure") {
        waitSince = undefined;
        silent = false;
      } else if (!silent) {
        if (source && source.context.state === "running") {
          waitSince = undefined;
          const seconds = source.context.currentTime - zero - latency;
          const target = Math.round(seconds * HZ);
          const stamp = sampleTime(platform);
          const lag = stamp == null ? 0 : Math.max(0, platform.now() - stamp);
          edge = Math.round((seconds - Math.min(0.25, lag / 1000)) * HZ);
          // Keep the debt through a hitch, never skip simulation or judgement.
          due = Math.max(0, Math.min(12, target - cursor));
        } else {
          const now = platform.now();
          waitSince ??= now;
          // Missing/blocked audio cannot freeze the game indefinitely.
          if (now - waitSince < 2500) due = 0;
          else silent = true;
        }
      }

      // stepDriver samples on every render, even on a 120 Hz frame with no
      // simulation tick. Keep both edges of a quick tap and a swipe's origin.
      const prior = pending[pending.length - 1]?.frame ?? last;
      // The second thumb can press/release without moving the first pointer.
      const contacts = input.touch?.active;
      const priorContacts = prior?.touch?.active;
      const fingersChanged = (contacts?.length ?? 0) !== (priorContacts?.length ?? 0) ||
        contacts?.some((point, i) => point.id !== priorContacts?.[i]?.id);
      const moved =
        prior?.pointer?.pressed &&
        input.pointer?.pressed &&
        (prior.pointer.x !== input.pointer.x ||
          prior.pointer.y !== input.pointer.y);
      if (
        !prior ||
        fingersChanged ||
        moved ||
        prior.axes.horizontal !== input.axes.horizontal ||
        prior.axes.vertical !== input.axes.vertical ||
        prior.actions.jump !== input.actions.jump ||
        prior.pointer?.pressed !== input.pointer?.pressed ||
        prior.rawKeys?.join() !== input.rawKeys?.join()
      ) {
        // Retain the original down position, but coalesce extra pointer moves.
        const previous = pending[pending.length - 2]?.frame ?? last;
        if (
          moved &&
          !fingersChanged &&
          !prior?.touch?.changes.some((c) => c.kind !== "move") &&
          pending.length &&
          previous?.pointer?.pressed &&
          previous.rawKeys?.join() === input.rawKeys?.join()
        )
          pending.pop();
        if (pending.length === 16) pending.shift();
        pending.push({ frame: input, at: edge });
      }
      const mode = run.mode;
      for (let i = 0; i < due; i++) {
        // Replay each edge on the nearest available tick. A long frame must
        // neither turn a late press into an early one nor delay a real tap.
        const f = pending.length
          ? last &&
            atIndex(pending, 0).at > cursor + i + 1 &&
            (mode === "measure" || mode === "run")
            ? last
            : pending.shift()!.frame
          : input;
        if (!step(f)) break;
        last = f;
        if (run.mode !== mode) break;
      }
    });
  };
}
