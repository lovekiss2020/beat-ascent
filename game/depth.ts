import type { IWorld } from "@engine/simulation/types";
import { hide, sprite } from "./pieces";
import { songs } from "./course";

// Include enough tiles for the longest chart. Retain the full range when
// revisiting a shorter track so that previously visible tiles can be hidden.
const longestRun = Math.max(
  ...songs.map(({ level,extra }) => level.finish * level.speed+extra(level.finish)),
);

// Layers follow the continuous camera, including the turns in vertical shafts.
// Tile IDs are bound to a location, so a recycled tile never interpolates across the screen.
export function depth(w: IWorld, cx: number, cy: number, menu: boolean) {
  const run = cx - 324,
    climb = Math.tanh((364 - cy) / 1020);
  const blit = (
    id: string,
    art: string,
    z: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => {
    return sprite(
      w,
      "vista-" + id,
      z,
      cx + x - 640,
      cy + y - 360,
      width,
      height,
      art,
    );
  };
  blit("sky", "paperSky", -24, 640, 360, 3200, 1700);
  blit("sun", "sunrise", -23, 700 - run * 0.027, 242 + climb * 44, 190, 190);
  blit("birds", "birds", -20, 849 - run * 0.044, 236 + climb * 65, 183, 67);
  const band = (
    art: string,
    z: number,
    dx: number,
    dy: number,
    ratio: number,
    lift: number,
    width: number,
    height: number,
    pitch: number,
  ) => {
    const anchor = dx - run * ratio;
    const first = Math.floor((-770 - width / 2 - anchor) / pitch);
    const last = Math.ceil((2050 + width / 2 - anchor) / pitch);
    // The bounds of every authored road fit in these fixed tile ranges.
    for (let j = -3; j <= Math.ceil((longestRun * ratio) / pitch) + 4; j++) {
      const id = art + j,
        x = anchor + j * pitch;
      if (
        j < first ||
        j > last ||
        x + width / 2 < -570 ||
        x - width / 2 > 1850
      ) {
        hide(w, "vista-" + id);
        continue;
      }
      const stagger =
        (art === "grove" || art === "leaves0" || art === "cloudbank") &&
        j % 2 !== 0;
      const h = stagger ? height * 0.82 : height;
      const s = blit(
        id,
        art,
        z,
        x,
        dy + climb * lift + (height - h) / 2,
        stagger ? width * 0.82 : width,
        h,
      );
      if (stagger) s.flipX = true;
      if (art === "grove") s.alphaPct = 85;
    }
  };
  band("cloudbank", -22, 203, 164, 0.054, 55, 355, 72, 784);
  band("ruins", -19, 514, 491, 0.115, 113, 1201, 560, 1200);
  band("grove", -17, 1038, 459, 0.22, 142, 380, 493, 980);
  band("viaduct", -16, 570, 583, 0.32, 155, 1169, 311, 1168);
  band("canopy", -14, 641, 755, 0.44, 80, 1201, 376, 1200);
  band("leaves0", 45, 73, 698, 1.21, 18, 308, 162, 855);
  if (menu) blit("menu", "city", 49, 640, 360, 2280, 1285);
  else hide(w, "vista-menu");
}
