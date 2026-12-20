import { localeFor, tr, type Locale } from "../game/i18n";
import { setLanguage } from "../game/panels";
import { restoreInventory } from "../game/inventory";
import { songPanel } from "./song-panel";
import textures from "../game/textures.json";
import { currentStyle, styles, type Style } from "../game/style";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { createShellStorage } from "@engine/platform/shell";
import type { Run } from "../game/state";
import { validOffset } from "../game/calibration";
import { runGame } from "@engine/presentation";
import type { Renderable } from "@engine/components/built-in/renderable";

import { isMinigameEnv } from "@engine/presentation/platform";
import { offlinePlatform } from "./offline";
import { bindSongClock } from "./clock";
import { bindBeatKeyboard } from "./keyboard";
import { bindStrikeFeedback } from "./feedback";
const mini = isMinigameEnv();
const platform = mini ? undefined : offlinePlatform();
const scene = level1SceneFactory(false);
scene.load(structuredClone(level1SceneData));
bindStrikeFeedback(scene.world);
const style = (
  globalThis as { rustStyle?: { outfit?: string; terrain?: string } }
).rustStyle;
const store = createShellStorage(),
  slot = "beat-ascent.records.v1";
const board = scene.world
  .getEntity("route")
  ?.getComponent<
    import("@engine/components/built-in/blackboard").Blackboard
  >("Blackboard");
const languageKey = "beat-ascent.language.v1";
function localizeShell(code: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = code;
  document.title = code.startsWith("zh")
    ? "逐拍而上 · BEAT ASCENT"
    : "Beat Ascent";
  document
    .getElementById("game")
    ?.setAttribute(
      "aria-label",
      document.title +
        " · " +
        tr(
          scene.world,
          "左侧拳头轻点攻击、长按蓄力　右侧方向键或滑动移动　键盘用方向键、空格和 P",
        ),
    );
  for (const selector of ["#song-state", "#song-state .tape"])
    document
      .querySelector(selector)
      ?.setAttribute("aria-label", tr(scene.world, "加载曲目"));
}
let savedLanguage = "";
try {
  savedLanguage = store.get(languageKey) || "";
} catch {
  /* Default to the device language. */
}
const device = (globalThis as { navigator?: { language?: string } }).navigator
  ?.language;
const locale = localeFor(device, savedLanguage);
setLanguage(scene.world, locale);
localizeShell(locale);
scene.world.on("beat-language", (event: unknown) => {
  const { code } = event as { code: Locale };
  localizeShell(code);
  try {
    store.set(languageKey, code);
  } catch {
    /* Session only. */
  }
});
const inventoryKey = "beat-ascent.inventory.v1";
function saveBag(data: unknown) {
  try {
    store.set(inventoryKey, JSON.stringify(data));
    board?.set("saveFailed", store.kind === "memory");
  } catch {
    board?.set("saveFailed", true);
  }
}
scene.world.on("beat-inventory", saveBag);
const styleKey = "beat-ascent.style.v1";
let stored: Partial<Style> | undefined;
try {
  stored = JSON.parse(store.get(styleKey) || "{}");
} catch {
  // Ignore an invalid or inaccessible save.
}
let bag = restoreInventory();
try {
  const raw = store.get(inventoryKey);
  const legacy =
    !raw &&
    !!(
      store.get(styleKey) ||
      store.get(slot) ||
      store.get("beat-ascent.offset.v1")
    );
  bag = restoreInventory(raw ? JSON.parse(raw) : null, legacy);
} catch {
  /* Malformed saves never grant paid gear. */
}
board?.set("inventory", bag);
saveBag(bag);
for (const key of ["outfit", "terrain"] as const) {
  const options = Object.keys(styles[key]);
  const value = [style?.[key], stored?.[key]].find(
    (v) => v && options.includes(v) && bag.owned[key].includes(v),
  );
  if (value) board?.set(key, value);
}
scene.world.on("beat-style", (d: unknown) => {
  try {
    store.set(styleKey, JSON.stringify(d));
  } catch {
    // Session selection still works with storage disabled.
  }
});
const run = board?.data.run as Run | undefined;
const offsetKey = "beat-ascent.offset.v1";
if (run) {
  try {
    const ticks = Number(store.get(offsetKey));
    if (validOffset(ticks)) run.offset = ticks;
  } catch {
    /* Use zero when the host has no storage. */
  }
  try {
    const data = JSON.parse(store.get(slot) || "[]");
    for (const [i, rec] of run.records.entries()) {
      if (Number.isSafeInteger(data[i]?.score) && data[i].score >= 0)
        rec.score = data[i].score;
      if (
        Number.isSafeInteger(data[i]?.stars) &&
        data[i].stars >= 0 &&
        data[i].stars <= 3
      )
        rec.stars = data[i].stars;
    }
  } catch {
    /* Corrupt local records do not block the game. */
  }
}
scene.world.on("beat-offset", (d: unknown) => {
  try {
    store.set(offsetKey, String((d as { ticks: number }).ticks));
  } catch {
    /* Keep the chosen offset for the current session. */
  }
});
scene.world.on("beat-records", (d: unknown) => {
  try {
    store.set(slot, JSON.stringify((d as { records: unknown }).records));
  } catch {
    /* session records remain available */
  }
});
if (platform) bindBeatKeyboard(platform);
const attachClock = platform && run ? bindSongClock(platform, run) : undefined;
const offline = platform && "rustFiles" in globalThis;
const { terrain: initialMap, outfit: initialOutfit } = currentStyle(scene.world);
const stream = (globalThis as {
  beatStream?: { ready(path: string): boolean; onWardrobeReady?: () => void };
}).beatStream;
const entries = Object.entries(textures);
// The wardrobe can switch to any outfit on its first frame. Only level
// geometry and map-specific obstacles are deferred until a course is chosen.
const sharedArt = (id: string) =>
  !/^(zone-|land-|sub-|dusk-)/.test(id) ||
  /^(zone-\w+-(sky|near|far|slabs1)|sub-slabs\d+|dusk-slabs\d+)$/.test(id);
const essential = entries
  .filter(([id]) => sharedArt(id))
  .map(([, file]) => file);
function courseFiles(map: Style["terrain"]) {
  return entries
    .filter(
      ([id]) =>
        !sharedArt(id) &&
        (map === "green"
          ? id.startsWith("land-")
          : map === "dusk"
            ? id.startsWith("dusk-")
            : id.startsWith("sub-") || id.startsWith("zone-" + map + "-")),
    )
    .map(([, file]) => file);
}
const pendingSprite = { color: "#00000000" };
const normalStyle = { color: "#cccccc" };
// The streamed edition sends optional cosmetics after the first song.
// A returning player's saved outfit and map still belong to the first frame.
const starter = initialMap === "metro" && ["volt", "red"].includes(initialOutfit);
const firstArt = stream && starter ? essential.filter(stream.ready) : essential;
const handle = runGame({
  scene,
  platform,
  ...(offline
    ? {
        spriteCacheLimit: Object.keys(textures).length,
        spriteCacheBytes: 152 * 1024 * 1024,
        preloadSprites: [...firstArt, ...courseFiles(initialMap)],
        preloadStrict: true,
        loadingBackground: "#190e32",
        // A late texture should never paint a solid rectangle over the scene.
        styleFor: (entity) =>
          entity.getComponent<Renderable>("Renderable")?.spriteId
            ? pendingSprite
            : normalStyle,
      }
    : {}),
  sceneData: level1SceneData,
  sceneFactory: level1SceneFactory,
  resize: mini || "rustFiles" in globalThis,
  uiScale: { ref: [1280, 720], fit: "expand" },
  camera: { follow: "focus", smoothing: 1, zoom: 1 },
  touchControls: false,
});

if (offline) {
  // Keep all seven rigs, transformation and result sprites resident through
  // idle cache collection. The course scope is replaced when the map changes.
  const shared = handle.assets.createScope("wardrobe-and-ui");
  void shared.preload(firstArt);
  if (stream && firstArt.length !== essential.length) {
    const later = essential.filter((file) => !stream.ready(file));
    stream.onWardrobeReady = () => { void shared.preload(later); };
  }
  let active = handle.assets.createScope("course");
  let activeMap = initialMap;
  function loadMap(map: Style["terrain"]) {
    const files = courseFiles(map);
    const previous = active;
    if (activeMap !== map) {
      active = handle.assets.createScope("course");
      activeMap = map;
    }
    // Batch the decode before the scope's limited-concurrency queue runs.
    void handle.preloadAssets(files);
    void active.preload(files);
    if (previous !== active) previous.release();
  }
  loadMap(initialMap);
  scene.world.on("beat-style", (choice: unknown) =>
    loadMap((choice as Style).terrain),
  );
} else {
  void handle.preloadAssets([...essential, ...courseFiles(initialMap)]);
  scene.world.on("beat-style", (choice: unknown) => {
    void handle.preloadAssets(courseFiles((choice as Style).terrain));
  });
}
scene.world.on("beat-finale-soon", () => {
  void handle.preloadAssets(
    essential.filter((id) =>
      /\/(ui-(fx-|digit|star|finish|twinkle|ping|ribbon|market|go|pop-|blast)|.+-finish|.+-front)/.test(
        id,
      ),
    ),
  );
});
attachClock?.(handle);
if (platform && run && "rustFiles" in globalThis)
  songPanel(scene.world, run, handle);
if (platform && (globalThis as { rustReview?: boolean }).rustReview)
  Object.assign(globalThis, { review: { handle, scene } });
