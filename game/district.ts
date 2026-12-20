import type { IWorld } from "@engine/simulation/types";
import { hide, sprite } from "./pieces";

// Column-bound sprite IDs prevent interpolation through the playfield at a wrap.
export function district(
  w: IWorld,
  cx: number,
  cy: number,
  menu: boolean,
  map: string,
) {
  const lift = menu ? 0 : Math.tanh((364 - cy) / 1050);
  const distance = menu ? 0 : cx - 324;
  const key = "zone-" + map + "-";
  sprite(w, "districtSky", -24, cx, cy, 4000, 900, key + "sky");
  for (const far of [true, false]) {
    const name = far ? "far" : "near",
      pitch = 1440;
    const scroll = distance * (far ? 0.089 : 0.41);
    const center = Math.floor(scroll / pitch);
    const start = menu ? (far ? -25 : 0) : 0;
    for (let j = center - 3; j <= center + 3; j++) {
      const id = "district-" + name + j;
      if (Math.abs(j - center) > 2) {
        hide(w, id);
        continue;
      }
      const x = cx - 640 + start + (j + 0.5) * pitch - scroll;
      const y = cy + (far ? -14 : 230) + lift * (far ? 46 : 65);
      const plane = sprite(
        w,
        id,
        far ? -20 : -15,
        x,
        y,
        pitch + 1,
        far ? 540 : 336,
        key + name,
      );
      plane.alphaPct = menu ? 92 : far ? 68 : 76;
    }
  }
}
