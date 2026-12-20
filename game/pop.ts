import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import type { Renderable } from "@engine/components/built-in/renderable";
import { depth } from "./depth";
import { district } from "./district";
import { metro } from "./metro";
import type { Move } from "./anim/courier";
import { sprite, hide, clamp } from "./pieces";

export function backdrop(
  w: IWorld,
  cx: number,
  cy: number,
  menu: boolean,
  t: number,
  neon: boolean,
  map: string,
  shop: boolean,
) {
  const b = w.getEntity("route")!.getComponent<Blackboard>("Blackboard")!;
  const stage = map + (shop ? "-shop" : menu ? "-menu" : "-run");
  if (b.get("paintedStage") !== stage) {
    // Clear the previous parallax strips and the level on return to the wardrobe.
    for (const e of w.entities.values()) {
      const r = e.getComponent<Renderable>("Renderable");
      if (r) r.visible = false;
    }
    b.set("paintedStage", stage);
  }
  sprite(w, "focus", 0, cx, cy, 1, 1, "");
  if (neon && map !== "metro") district(w, cx, cy, menu, map);
  else if (neon) metro(w, cx, cy, menu, t);
  else depth(w, cx, cy, false);
  if (menu) {
    if (!shop)
      sprite(w, "preview-sun", -4, cx + 225, cy - 24, 620, 580, "ui-pop-nova");
    sprite(
      w,
      "preview-ground",
      2,
      cx + (shop ? 257 : 376),
      cy + (shop ? 110 : 316),
      shop ? 538 : 655,
      shop ? 128 : 251,
      "slabs1",
    );
    if (!shop)
      sprite(
        w,
        "preview-wake",
        4,
        cx + 61,
        cy + 89,
        359,
        134,
        "pop-wake",
      ).rotationDeg = -24;
  }
}

// The trail tapers at the last contact so it never reads as another platform.
export function streak(
  w: IWorld,
  move: Move,
  frame: number,
  x: number,
  y: number,
  flip: boolean,
  charge: boolean,
  upside: boolean,
  clock: number,
  velocity: number,
) {
  const jump = ["jump", "left", "right", "up", "zip"].includes(move);
  const weight = charge
    ? 1
    : jump
      ? clamp(Math.min((frame - 1) / 6, (33 - frame) / 12))
      : 0;
  if (weight <= 0) {
    hide(w, "pop-streak");
    return;
  }
  const back = flip ? 1 : -1;
  const lift = upside ? -1 : 1;
  const length = (charge ? 240 + 16 * Math.sin(clock * 0.66) : 136) * weight;
  const incline =
    move === "zip" ? -10 : Math.max(-37, Math.min(37, -velocity * 3.2));
  const trail = sprite(
    w,
    "pop-streak",
    5,
    x + back * (27 + length * 0.43),
    y + lift * (charge ? -48 : -38 + 0.7 * incline),
    length,
    (charge ? 89 : 49) * weight,
    "pop-wake",
  );
  trail.rotationDeg = charge ? 0 : lift * back * incline;
  trail.flipX = flip;
  trail.flipY = upside;
  trail.alphaPct = Math.round(92 * weight);
}
