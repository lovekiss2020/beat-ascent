import { atIndex } from "./required";
import { tr } from "./i18n";
import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { items, songs } from "./course";
import {
  inventory,
  branch,
  journals,
  type Category,
  type Inventory,
} from "./inventory";
import { currentStyle, styles, type Style } from "./style";
import { node, ui } from "./feedback";
import type { Run } from "./state";

type Price = [number, number, number];
const maps = [
  "sunset",
  "synth",
  "bass",
  "tide",
  "blaze",
  "maple",
  "bloom",
] as const;
const runners = Object.keys(styles.outfit) as Style["outfit"][];
const titles = { gear: "齿轮", tape: "磁带", seed: "种子" };
export const prices: Record<string, Price> = {
  green: [6, 0, 0],
  dusk: [10, 0, 0],
  sunset: [8, 0, 0],
  synth: [14, 4, 0],
  bass: [24, 6, 4],
  tide: [32, 8, 6],
  blaze: [40, 8, 8],
  maple: [18, 0, 4],
  bloom: [26, 4, 6],
  pulse: [10, 2, 0],
  hound: [24, 4, 4],
  ray: [30, 6, 6],
  raven: [42, 8, 8],
  sun: [12, 0, 2],
};
type Shop = {
  at: number;
  equipped: Style;
  tab: Category;
  index: number;
  confirm: boolean;
  note: string;
};
const board = (w: IWorld) =>
  w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
const listing = (tab: Category): string[] =>
  tab === "terrain" ? [...maps, "metro", "green", "dusk"] : runners;
function priceOf(id: string): Price {
  const price = prices[id];
  if (!price) throw new Error("Missing price for " + id);
  return price;
}
function shortages(bag: Inventory, price: Price) {
  return items.flatMap((k, i) =>
    bag.balance[k] < atIndex(price, i)
      ? [titles[k] + " × " + (atIndex(price, i) - bag.balance[k])]
      : [],
  );
}
function preview(w: IWorld, shop: Shop) {
  const b = board(w);
  b.set(
    "terrain",
    shop.tab === "terrain"
      ? atIndex(listing(shop.tab), shop.index)
      : shop.equipped.terrain,
  );
  b.set(
    "outfit",
    shop.tab === "outfit" ? atIndex(runners, shop.index) : shop.equipped.outfit,
  );
  shop.at = w.time.tick;
  shop.note = "";
  shop.confirm = false;
}
export function openShop(w: IWorld, s: Run, tab: Category = "terrain") {
  const equipped = currentStyle(w);
  const shop: Shop = {
    at: w.time.tick,
    equipped,
    tab,
    index: 0,
    confirm: false,
    note: "",
  };
  const bag = inventory(w);
  shop.index = listing(tab).findIndex((id) => !bag.owned[tab].includes(id));
  if (shop.index < 0) shop.index = listing(tab).indexOf(equipped[tab]);
  board(w).set("shop", shop);
  s.mode = "shop";
  preview(w, shop);
}
export function shopCommand(w: IWorld, s: Run, cmd: string, key: string) {
  const b = board(w),
    shop = b.get<Shop>("shop")!;
  if (cmd === "shop-exit" || cmd === "home") {
    b.set("terrain", shop.equipped.terrain);
    b.set("outfit", shop.equipped.outfit);
    b.set("shop", null);
    s.mode = "cover";
    return;
  }
  if (cmd === "shop-outfit" || cmd === "shop-terrain") {
    const tab = cmd === "shop-outfit" ? "outfit" : "terrain";
    if (tab !== shop.tab) {
      shop.tab = tab;
      shop.index = Math.max(
        0,
        listing(tab).findIndex((id) => !inventory(w).owned[tab].includes(id)),
      );
    }
    preview(w, shop);
    return;
  }
  const { tab, index } = shop,
    ids = listing(tab);
  const delta =
    key === "left"
      ? -1
      : key === "right"
        ? 1
        : key === "up"
          ? -2
          : key === "down"
            ? 2
            : 0;
  if (cmd.startsWith("shop-pick-") || delta) {
    const next = delta
      ? (index + delta + ids.length) % ids.length
      : Number(cmd.slice(10));
    if (Number.isInteger(next) && ids[next]) {
      shop.index = next;
      preview(w, shop);
    }
    return;
  }
  if (cmd !== "shop-action") return;
  const id = atIndex(ids, index),
    bag = inventory(w);
  if (shop.equipped[tab] === id) return;
  if (!bag.owned[tab].includes(id)) {
    const price = prices[id];
    if (!price || shortages(bag, price).length) return;
    if (!shop.confirm) {
      shop.confirm = true;
      return;
    }
    for (const [i, k] of items.entries()) bag.balance[k] -= atIndex(price, i);
    bag.owned[tab].push(id);
    w.emit("beat-inventory", bag);
    shop.note = "兑换成功，已装备";
  } else shop.note = "已切换装备";
  shop.confirm = false;
  shop.at = w.time.tick;
  shop.equipped = currentStyle(w);
  w.emit("beat-style", shop.equipped);
  w.emit("sfx", { name: "powerup", volume: 0.18 });
}
export function showShop(w: IWorld) {
  const b = board(w),
    shop = b.get<Shop>("shop")!,
    bag = inventory(w);
  const n = (id: string) => node(w, id);
  const { tab, index, equipped } = shop,
    ids = listing(tab),
    id = atIndex(ids, index);
  const owned = bag.owned[tab],
    active = id === equipped[tab],
    locked = !owned.includes(id);
  const title = (key: string) => (styles[tab] as Record<string, string>)[key] ?? key;
  const lime = "#e6ff00",
    mint = "#49ffeb",
    milk = "#fff6da",
    pink = "#ff8eb7";
  const focus = n("shopEdge" + index);
  const mark = n("shopMark");
  mark.x = focus.x - 5;
  mark.y = focus.y - 5;
  n("shopLive").text =
    tr(w, "动态预览") + "    /    " + String(index + 1).padStart(2, "0");
  n("shopDot").alphaPct = Math.round(
    70 + 30 * Math.cos(((w.time.tick - shop.at) * Math.PI) / 15),
  );
  n("shopTotal").text = tr(w, "已拥有   " + owned.length + " / " + ids.length);
  for (let j = 0; j < 2; j++) {
    const on = (tab === "terrain") === (j === 0);
    n("shopTab" + j).bg = on ? lime : "#443060";
    n("shopGenre" + j).fg = on ? "#180e2e" : milk;
  }
  for (let j = 0; j < 10; j++) {
    const key = ids[j];
    for (const field of ["Edge", "Tile", "Name", "Tag", "Art", "Pick"])
      n("shop" + field + j).visible = !!key;
    if (!key) continue;
    n("shopEdge" + j).bg = j === index ? lime : "#47325c";
    n("shopTile" + j).bg = j === index ? "#51316b" : "#2b1b43";
    n("shopName" + j).text = tr(w, title(key));
    n("shopArt" + j).spriteId =
      tab === "terrain"
        ? ui("map-" + key)
        : "assets/sprites/" +
          (key === "red"
            ? "rb-front"
            : key === "sun"
              ? "alt-front"
              : key + "-finish") +
          ".png";
    const tag = n("shopTag" + j);
    tag.text = tr(
      w,
      key === equipped[tab]
        ? "已装备"
        : owned.includes(key)
          ? "已拥有"
          : shortages(bag, priceOf(key)).length
            ? "待兑换"
            : "可兑换",
    );
    tag.fg =
      key === equipped[tab]
        ? lime
        : tag.text === tr(w, "待兑换")
          ? "#d7badf"
          : mint;
  }
  n("shopProduct").text = tr(w, title(id));
  n("shopPair").text = tr(
    w,
    tab === "outfit"
      ? "搭配地图  ·  " + styles.terrain[atIndex(maps, index)]
      : index < maps.length
        ? "主题角色  ·  " + styles.outfit[atIndex(runners, index)]
        : "经典地图",
  );
  const cost = locked ? priceOf(id) : undefined;
  for (const [j, k] of items.entries()) {
    n("shopBalance" + j).text = String(bag.balance[k]);
    const label = n("shopCost" + j);
    label.visible = n("shopCostCoin" + j).visible = locked;
    if (cost) {
      const amount = atIndex(cost, j);
      label.text = String(amount);
      label.fg = bag.balance[k] < amount ? pink : milk;
    }
  }
  n("shopStatus").visible = !locked;
  n("shopStatus").text = tr(w, active ? "正在使用" : "永久拥有");
  const lack = cost ? shortages(bag, cost) : [];
  // Successful purchases and equipment changes already play powerup.
  n("shopAction").tapSound = lack.length
    ? "ui-back"
    : locked && !shop.confirm ? "ui-tap" : undefined;
  n("shopAction").text = tr(
    w,
    active
      ? "已装备"
      : !locked
        ? "立即装备"
        : lack.length
          ? "材料不足"
          : shop.confirm
            ? "确认兑换"
            : "兑换并装备",
  );
  n("shopActionArt").spriteId = ui(
    active || lack.length ? "pop-outfit" : "pop-terrain",
  );
  n("shopNote").text = tr(
    w,
    b.get("saveFailed")
      ? "存档不可用，进度仅在本次运行保留"
      : shop.note ||
          (lack.length
            ? "还差  " + lack.join("   ")
            : shop.confirm
              ? "再次点击确认，切换商品可取消"
              : locked
                ? "兑换后永久拥有，角色和地图可自由搭配"
                : ""),
  );
}
export function showJournal(w: IWorld, s: Run) {
  const { claimed, visited } = inventory(w),
    paths = atIndex(journals, s.track),
    unique = [...new Set(paths.flat())];
  node(w, "bookTitle").text = tr(w, atIndex(songs, s.track).name + "  ·  路线图鉴");
  node(w, "bookStats").text = tr(
    w,
    "本曲已收集   " +
      unique.filter((k) => claimed[k]).length +
      " / " +
      unique.length +
      "    ·    共 8 条路线",
  );
  for (let j = 0; j < 8; j++) {
    const mask = ((j & 1) << 2) | (j & 2) | ((j & 4) >> 2);
    const route = atIndex(paths, mask),
      left = route.filter((k) => !claimed[k]).length;
    const cell = node(w, "bookRoute" + j);
    const arrows = [1, 2, 4].map((bit) => (mask & bit ? "↑" : "↓")).join("  ");
    const walked = visited[branch(s.track, mask, 3)];
    cell.text = tr(
      w,
      "0" +
        (j + 1) +
        "     " +
        arrows +
        "      " +
        (route.length - left) +
        " / " +
        route.length +
        "     " +
        (!walked ? "未探索" : left ? "已走过" : "已集齐"),
    );
    cell.fg = !walked ? "#d2bedf" : left ? "#ffdc60" : "#49ffeb";
    cell.bg = !walked ? "#33214f" : left ? "#563748" : "#114549";
  }
}
