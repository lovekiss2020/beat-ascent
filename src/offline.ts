import { browserPlatform } from "@engine/presentation/platform";
export function offlinePlatform() {
  const files = (globalThis as { rustFiles?: Record<string, string> })
    .rustFiles;
  const platform = browserPlatform();
  if (files) {
    // Fit the authored 16:9 scene to the physical pixels of the letterbox.
    // Keep CSS sizing responsive, even when the engine resizes the GL buffer.
    const canvas = document.getElementById("game")!;
    canvas.style.width = "min(100vw, 177.77778vh)";
    canvas.style.height = "min(56.25vw, 100vh)";
    const viewport = platform.viewport;
    platform.viewport = () => {
      const screen = viewport();
      const units = Math.max(
        80,
        Math.min(160, Math.round(Math.min(screen.w / 16, screen.h / 9))),
      );
      return { w: 16 * units, h: 9 * units, dpr: 1 };
    };
    Object.assign(globalThis, { __GAME_SPRITES: [] });
    let receive: Parameters<typeof platform.onHostMessage>[0] | undefined;
    platform.onHostMessage = (cb) => {
      receive = cb;
    };
    platform.postToHost = (msg) => {
      const { type, want, requestIds } = msg as {
        type: string;
        want?: string[];
        requestIds?: Record<string, number>;
      };
      if (type !== "assets-request" || !want?.length) return;
      const sprites: Record<string, string> = {};
      for (const id of want)
        if (id.endsWith(".png") && files[id]) sprites[id] = files[id];
      queueMicrotask(() => receive?.({ type: "sprites", sprites, requestIds }));
    };
    const read = platform.readAsset;
    platform.readAsset = async (path) => {
      const data = files[path];
      if (!data) return read!(path);
      const comma = data.indexOf(",");
      if (comma < 0) throw new Error("Invalid embedded asset " + path);
      return Uint8Array.from(atob(data.slice(comma + 1)), (c) => c.charCodeAt(0)).buffer;
    };
  }
  return platform;
}
