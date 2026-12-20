import { atIndex } from "../game/required";
import assert from "node:assert/strict";
import { level1SceneFactory, level1SceneData } from "../spec/index";
import { localeFor, languages, type Locale } from "../game/i18n";
import { setLanguage } from "../game/panels";
import { songs } from "../game/course";
import { node } from "../game/feedback";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Run } from "../game/state";
import messages from "../game/messages.json";

assert.equal(localeFor("zh_TW"), "zh-Hant");
assert.equal(localeFor("zh-Hans-CN"), "zh-Hans");
assert.equal(localeFor("ko-KR"), "ko");
assert.equal(localeFor("ja-JP"), "ja");
assert.equal(localeFor("fr"), "en");
assert.equal(localeFor("en-US", "ko"), "ko");
for (const values of Object.values(messages)) {
  assert.equal(values.length, 4);
  assert.ok(values.every((v) => v.trim()));
}
const scene = level1SceneFactory(true);
scene.load(structuredClone(level1SceneData));
const w = scene.world,
  b = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
const state = b.data.run as Run;
function step(command: string) {
  b.set("command", command);
  w.currentFrameInput = {
    axes: { horizontal: 0, vertical: 0 },
    actions: { jump: false },
  };
  scene.step();
}
const pages: [number, number][] = [
  [0, 6],
  [6, 9],
  [9, 15],
  [15, 21],
];
for (const code of Object.keys(languages) as Locale[]) {
  setLanguage(w, code);
  const check = (...ids: string[]) => {
    for (const id of ids) {
      const text = node(w, id).text;
      assert.ok(text, id);
      if (code === "en" || code === "ko")
        assert.doesNotMatch(text, /\p{Script=Han}/u, id + " = " + text);
    }
  };
  step("home");
  check("outfitNext", "terrainNext", "chooseTrack", "coverShop");
  step("guide");
  check("starsGuide", "keysGuide", "guideSubtitle", "explain3");
  step("back");
  step("settings");
  check("tuneTitle", "tuneInfo", "tuneReport", "language");
  step("language");
  assert.notEqual(b.get("language"), code);
  setLanguage(w, code);
  step("tune-back");
  step("shop");
  check(
    "shopAction",
    "shopNote",
    "shopHelp",
    "shopTag0",
    "shopTotal",
    "shopName2",
  );
  step("shop-exit");
  step("select");
  for (const [page, [start, end]] of pages.entries()) {
    step("page" + page);
    for (let i = 0; i < 6; i++) {
      const btn = node(w, "choose" + i);
      assert.equal(btn.visible, start + i < end);
      if (!btn.visible) continue;
      assert.equal(btn.action, "song" + (start + i));
      step(btn.action);
      assert.equal(state.track, start + i);
      assert.ok(
        node(w, "sleeve" + i).spriteId.endsWith("album" + state.track + ".png"),
      );
      check(
        "songName",
        "artist",
        "itemDesc",
        "kitTag",
        "currentNumber",
        "mixTag",
        "listen",
        "tab" + page,
      );
    }
    step("journal");
    check("bookTitle", "bookGear", "bookHelp", "bookStats", "bookRoute6");
    step("select");
  }
  atIndex(state.records, state.track - 1).stars = 1;
  step("start");
  step("");
  check("phase", "hint", "halt");
  step("halt");
  check("again", "over", "toSelect");
  step("select");
}
assert.equal(songs.length, pages.at(-1)![1]);
console.log(
  songs.length,
  "tracks checked across",
  Object.keys(languages).length,
  "languages",
);
