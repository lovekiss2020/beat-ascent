import { atIndex } from "./required";
import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { startChange } from "./wardrobe";
import type { Inventory } from "./inventory";
import skins from "./skins.json";

export const styles = {
  outfit: {
    volt: "橙音",
    pulse: "脉冲",
    hound: "吞拍兽",
    ray: "电鳐",
    raven: "焰鸦",
    red: "红帽",
    sun: "向阳",
  },
  terrain: {
    metro: "霓虹高架",
    green: "绿野废城",
    dusk: "暮色遗迹",
    sunset: "落日唱港",
    synth: "极光电台",
    bass: "低音工厂",
    tide: "深海光廊",
    blaze: "烈焰山城",
    maple: "枫林神社",
    bloom: "向日花田",
  },
} as const;
export type Style = { [K in keyof typeof styles]: keyof (typeof styles)[K] };
export function currentStyle(w: IWorld): Style {
  const b = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  return {
    outfit:
      b.get<Style["outfit"]>("outfit") ||
      (skins.defaultOutfit as Style["outfit"]),
    terrain:
      b.get<Style["terrain"]>("terrain") ||
      (skins.defaultTerrain as Style["terrain"]),
  };
}
export function cycleStyle(w: IWorld, key: keyof Style) {
  startChange(w, key, currentStyle(w).outfit);
  const owned = w
    .getEntity("route")!
    .getComponent<Blackboard>("Blackboard")!
    .get<Inventory>("inventory")!.owned[key];
  const ids = Object.keys(styles[key]).filter((id) => owned.includes(id));
  if (!ids.length) return;
  const next = atIndex(ids, (ids.indexOf(currentStyle(w)[key]) + 1) % ids.length);
  w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!.set(key, next);
  w.emit("beat-style", currentStyle(w));
}
