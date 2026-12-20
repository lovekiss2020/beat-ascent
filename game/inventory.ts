import { atIndex } from "./required";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { IWorld } from "@engine/simulation/types";
import { items, songs, type Loot } from "./course";
import { styles, type Style } from "./style";

export type Category = keyof Style;
export type Inventory = {
  visited: Record<string, boolean>;
  balance: Record<Loot, number>;
  claimed: Record<string, number>;
  owned: Record<Category, string[]>;
};
export const inventory = (w: IWorld) =>
  w
    .getEntity("route")!
    .getComponent<Blackboard>("Blackboard")!
    .get<Inventory>("inventory")!;

// Only choices already made count. A quake may change future bits even on a replay.
export function point(track: number, mask: number, index: number) {
  const song = atIndex(songs, track);
  let prefix = 0;
  for (const fork of song.level.forks) {
    if (atIndex(atIndex(song.level.routes, mask), index).at < fork) break;
    prefix = prefix * 2 + 1;
  }
  return (
    song.audio +
    "." +
    (mask & prefix) +
    "." +
    atIndex(atIndex(song.level.routes, mask), index).slot
  );
}
export const journals = songs.map(({ level }, track) =>
  level.routes.map((route, mask) =>
    route.flatMap((e, i) => (e.item ? [point(track, mask, i)] : [])),
  ),
);
const knownPoints = new Set(journals.flat(2));
export function restoreInventory(
  data?: Partial<Inventory> | null,
  legacy = false,
): Inventory {
  const balance = { gear: 0, tape: 0, seed: 0 };
  const owned: Inventory["owned"] = {
    outfit: legacy ? Object.keys(styles.outfit) : ["volt", "red"],
    terrain: legacy ? ["metro", "green", "dusk"] : ["metro"],
  };
  for (const key of ["outfit", "terrain"] as const) {
    const saved = data?.owned?.[key];
    if (Array.isArray(saved))
      for (const id of Object.keys(styles[key]))
        if (saved.includes(id) && !owned[key].includes(id)) owned[key].push(id);
  }
  for (const key of items) {
    const value = data?.balance?.[key];
    if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0)
      balance[key] = value;
  }
  const claimed: Record<string, number> = {};
  for (const [id, n] of Object.entries(data?.claimed ?? {}))
    if (knownPoints.has(id) && (n === 1 || n === 2)) claimed[id] = n;
  const visited: Record<string, boolean> = {};
  for (const [track, song] of songs.entries())
    for (const mask of song.level.routes.keys())
      for (let depth = 1; depth <= 3; depth++) {
        const id = branch(track, mask, depth);
        if (data?.visited?.[id] === true) visited[id] = true;
      }
  return { balance, owned, claimed, visited };
}
export function collect(w: IWorld, key: string, item: Loot, amount: number) {
  const bag = inventory(w);
  if (bag.claimed[key]) return false;
  bag.claimed[key] = amount;
  bag.balance[item] += amount;
  w.emit("beat-inventory", bag);
  return true;
}

// A branch is identified by the choices up to and including this junction.
export function branch(track: number, mask: number, depth: number) {
  return (
    atIndex(songs, track).audio +
    "." +
    depth +
    "." +
    (mask & ((1 << depth) - 1))
  );
}
export function visit(w: IWorld, track: number, mask: number, depth: number) {
  const bag = inventory(w),
    id = branch(track, mask, depth);
  if (bag.visited[id]) return;
  bag.visited[id] = true;
  w.emit("beat-inventory", bag);
}
export function branchStatus(
  bag: Inventory,
  track: number,
  mask: number,
  depth: number,
) {
  if (!bag.visited[branch(track, mask, depth)]) return "未探索";
  // An early fork is complete only when all continuations have been explored.
  const prefix = (1 << depth) - 1;
  const first = atIndex(atIndex(songs, track).level.forks, depth - 1);
  const remaining = atIndex(songs, track).level.routes.some(
    (route, choice) =>
      (choice & prefix) === (mask & prefix) &&
      route.some(
        (e, i) =>
          e.item && e.at >= first && !bag.claimed[point(track, choice, i)],
      ),
  );
  return remaining ? "已走过" : "已集齐";
}
