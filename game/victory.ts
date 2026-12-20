import { atIndex } from "./required";
import type { IWorld } from "@engine/simulation/types";
import type { Run } from "./state";
import { clamp, smooth, requiredTexture } from "./pieces";
import { node, place, ui } from "./feedback";
import { items, songs } from "./course";
import { tr } from "./i18n";

const reveal = (t: number, start: number, duration: number) =>
  smooth(clamp((t - start) / duration));
const pct = (v: number) => Math.round(100 * clamp(v));

// The stage opens behind the last stride. At the flash the live skeleton
// hands off to the portrait, which breaks the left edge of the prize ticket.
export function victory(w: IWorld, s: Run) {
  const n = (id: string) => node(w, id);
  const win = s.mode === "won",
    t = s.finale,
    next = songs[s.track + 1];
  const all = s.records.every((r) => r.stars > 0);
  const hero = reveal(t, 6, 12),
    card = reveal(t, 8, 12),
    ribbon = reveal(t, 16, 10);
  const shine = Math.sin(w.time.tick * 0.059);
  const hasNext = win && !!next;
  const controls = [
    ["resultShopArt", "resultShop", 235, 198],
    ["toSelectSkin", "toSelect", 449, 204],
    ["againSkin", "again", 689, 258],
    ["nextArt", "nextStage", 980, 300],
  ] as const;
  for (const [j, [art, button, x, width]] of controls.entries()) {
    const present = j === 0 ? win : j === 3 ? hasNext : true;
    n(art).visible = n(button).visible = present;
    if (!present) continue;
    const mid = win ? x + (hasNext ? 0 : 151) : j === 1 ? 595 : 891;
    const size = win ? width : j === 1 ? 210 : 342;
    const v = win ? reveal(t, 19 + j * 2, 9) : 1;
    for (const id of [art, button]) {
      const control = n(id);
      place(
        control,
        mid,
        win ? 616 + 24 * (1 - v) : 595,
        size - (id === art ? 0 : 12),
        id === art ? 78 : 69,
      );
      control.alphaPct = pct(v);
      if (id === button) control.raycastTarget = v > 0.4;
    }
  }
  n("endDim").alphaPct = win ? Math.round(78 * reveal(t, 0, 15)) : 85;
  n("againSkin").spriteId = ui(hasNext ? "pop-pause" : "go");
  const portrait = n("ending");
  portrait.visible = !win || t >= 10;
  const size =
    230 +
    264 * hero +
    36 * Math.sin(Math.PI * clamp((t - 13) / 12)) +
    4 * shine;
  place(
    portrait,
    win ? 316 + 17 * hero : 381,
    win ? 345 - 75 * hero - 13 * Math.sin(hero * Math.PI) : 263,
    win ? size : 434,
  );
  const banner = n("band"),
    caption = n("over");
  const y = win ? 458 + 67 * (1 - ribbon) : 454;
  place(banner, win ? 331 : 381, y, win ? 474 : 441, 102);
  place(caption, win ? 331 : 381, y - 4, 367, 54);
  banner.alphaPct = caption.alphaPct = win ? pct(ribbon) : 100;
  n("scoreTitle").visible = !win;
  const banked = n("banked");
  banked.visible = win;
  if (win) {
    banked.text = tr(w, "本局新增");
    banked.alphaPct = pct(reveal(t, 19, 7));
    place(banked, 617, 441, 104, 43);
  }
  for (let i = 0; i < 16; i++) {
    const confetti = n("fan" + i);
    const age = t - 9 - (i % 4) * 3;
    confetti.visible = win && age > 0 && age < 72;
    if (!confetti.visible) continue;
    const u = age / 72,
      side = i % 2 === 0 ? -1 : 1;
    const x =
      (side === 1 ? 1010 : 224) +
      side * (1 - (1 - u) ** 3) * (105 + ((i * 127) % 177)) +
      26 * Math.sin(i + u * 8);
    const y = 364 - (212 + ((i * 73) % 124)) * 4 * u * (1 - u) + 201 * u * u;
    const d = 8 + Math.abs(Math.sin(i + age * 0.18)) * 21;
    place(confetti, x, y, d, d);
    confetti.alphaPct = pct(1 - u ** 3);
  }
  for (const id of [
    "stageCone0",
    "stageCone1",
    "victoryPlate",
    "victoryCrown",
    "victoryFloor",
    "winFlash",
    "wonSong",
    "unlockNote",
  ])
    n(id).visible = win;
  for (let i = 0; i < 3; i++)
    n("winCount" + i).visible = n("winItem" + i).visible = win;
  if (!win) return;
  const plate = n("victoryPlate");
  place(plate, 639 + 400 * (1 - card), 311, 1140, 480);
  plate.alphaPct = pct(card);
  const halo = n("halo");
  halo.spriteId = ui("fx-sun");
  halo.alphaPct = pct(hero);
  place(halo, 332, 263, 555 * hero, 526 * hero);
  for (let j = 0; j < 2; j++) {
    const cone = n("stageCone" + j);
    place(
      cone,
      330 + (j ? 1 : -1) * ((1 - reveal(t, 0, 7)) * 169 + 52 + 42 * shine),
      138,
      296 + j * 96 + hero * 123,
      904,
    );
    cone.alphaPct = pct(reveal(t, 0, 5) * (0.9 - 0.2 * hero));
  }
  const light = n("victoryFloor");
  place(light, 330, 474, 388 + hero * 130, 90);
  light.alphaPct = pct(reveal(t, 0, 5));
  const impact = n("winFlash");
  impact.alphaPct = pct(1 - Math.abs(t - 9) / 6);
  place(impact, 330 + 24 * (t - 9), 295, 827, 493);
  const crown = n("victoryCrown");
  crown.visible = s.stars === 3 && t >= 36;
  place(crown, 327, 54 + 3 * shine - 40 * (1 - reveal(t, 36, 8)), 86, 58);
  const title = n("wonSong");
  title.text = tr(
    w,
    "NO. " +
      String(s.track + 1).padStart(2, "0") +
      "    /    " +
      atIndex(songs, s.track).name,
  );
  title.alphaPct = pct(card);
  for (const [i, item] of items.entries()) {
    const icon = n("winItem" + i),
      amount = n("winCount" + i);
    const age = t - 23 - i * 6,
      fade = reveal(age, 0, 7);
    const k = 1 + 0.27 * Math.sin(Math.PI * clamp(age / 11));
    const x = 706 + i * 140,
      y = 441 + 36 * (1 - fade);
    icon.spriteId = requiredTexture(w, item);
    place(icon, x, y, 43 * k);
    place(amount, x + 57, y, 79, 46);
    amount.text = "+" + s.loot[item];
    amount.alphaPct = icon.alphaPct = pct(fade);
  }
  const note = n("unlockNote");
  note.alphaPct = pct(reveal(t, 39, 10));
  note.text = tr(
    w,
    s.openedNext && next
      ? "新关卡已解锁   ·   " + next.name
      : all
        ? "全部通关"
        : "完美   " +
          s.perfect +
          " / " +
          s.route.length +
          "     ·     " +
          s.best +
          " 连击",
  );
}
