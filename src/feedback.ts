import { isMinigameEnv, minigameGlobal } from "@engine/presentation/platform";
import type { IWorld } from "@engine/simulation/types";

type ShortVibration = {
  canIUse?(api: string): boolean;
  vibrateShort?(options: {
    type?: "light" | "medium" | "heavy";
    fail: () => void;
  }): void | Promise<unknown>;
};

// Parry, then the three escalating wall hits. Douyin only offers a fixed pulse.
const intensity = ["light", "light", "medium", "heavy"] as const;
const durationMs = [12, 16, 24, 36] as const;
const ignoreFailure = () => {};

export function bindStrikeFeedback(world: Pick<IWorld, "on">) {
  world.on("strike-haptic", (event: unknown) => {
    try {
      const strength = (event as { strength?: unknown } | null)?.strength;
      if (strength !== 0 && strength !== 1 && strength !== 2 && strength !== 3)
        return;
      if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
        return;

      if (isMinigameEnv()) {
        const host = minigameGlobal() as ShortVibration | null;
        const runtime = globalThis as {
          wx?: unknown;
          __AIGAME_DIAG?: { platform?: string };
        };
        // Some PC clients show a warning even when the API exists.
        const platform = runtime.__AIGAME_DIAG?.platform ?? "";
        if (/^(windows|win32|mac|macos|darwin|pc|devtools)$/i.test(platform))
          return;
        if (!host?.vibrateShort || host.canIUse?.("vibrateShort") === false)
          return;
        const result = host.vibrateShort(
          host === runtime.wx
            ? { type: intensity[strength], fail: ignoreFailure }
            : { fail: ignoreFailure },
        );
        result?.catch(ignoreFailure);
        return;
      }

      const nav = globalThis.navigator;
      if (globalThis.document?.hidden || nav?.userActivation?.hasBeenActive === false)
        return;
      nav?.vibrate?.(durationMs[strength]);
    } catch {
      // Host settings and browser policies can disable haptics at any time.
    }
  });
}
