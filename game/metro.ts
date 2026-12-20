import type { IWorld } from "@engine/simulation/types";
import { hide, sprite } from "./pieces";
import { songs } from "./course";

const longestRun = Math.max(
  ...songs.map(
    ({ level, extra }) => level.finish * level.speed + extra(level.finish),
  ),
);

// Each strip is keyed by its world column, so the engine never interpolates
// a recycled building through the runner on the first frame of a new tile.
export function metro(
  w: IWorld,
  cx: number,
  cy: number,
  menu: boolean,
  t: number,
) {
  const run = menu ? -380 : cx - 324;
  const lift = menu ? 0 : Math.tanh((364 - cy) / 1260);
  const draw = (
    key: string,
    j: number,
    z: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) =>
    sprite(
      w,
      "metro-" + key + j,
      z,
      cx + x - 640,
      cy + y - 360,
      width,
      height,
      "metro-" + key,
    );
  draw("glaze", 0, -24, 640, 360, 4300, 1700);
  if (menu) hide(w, "metro-halo0");
  else draw("halo", 0, -23, 389 - run * 0.0061, 224 + lift * 39, 270, 223);

  // Camera movement is applied directly, never integrated from the preceding
  // frame. This also returns the skyline exactly to its start on a retry.
  function band(
    key: string,
    rate: number,
    pitch: number,
    offset: number,
    fn: (x: number, j: number) => void,
  ) {
    const start = offset - rate * run;
    for (let j = -4; j <= Math.ceil((longestRun * rate) / pitch) + 5; j++) {
      const x = start + pitch * j;
      if (x + pitch < -980 || x > 2260) {
        hide(w, "metro-" + key + j);
        if (key === "flyover") {
          hide(w, "metro-car" + j);
          hide(w, "metro-arc" + j);
        }
      } else fn(x, j);
    }
  }
  band("haze", 0.046, 724, -80, (x, j) => {
    const cloud = draw(
      "haze",
      j,
      -22,
      x + 281,
      (j % 2 === 0 ? 78 : 115) + lift * 37,
      j % 2 === 0 ? 575 : 457,
      j % 2 === 0 ? 123 : 85,
    );
    cloud.alphaPct = 72;
  });
  band("district", 0.078, 1440, -515, (x, j) => {
    draw("district", j, -20, x + 720, 356 + lift * 71, 1440, 322).alphaPct = 43;
  });
  band("flyover", 0.208, 1824, 135, (x, j) => {
    const top = 103 + lift * 51;
    draw("flyover", j, -18, x + 912, top + 167, 1824, 334).alphaPct = 69;
    if (menu) {
      hide(w, "metro-car" + j);
      hide(w, "metro-arc" + j);
    } else {
      const sway = 1.5 * Math.sin(0.041 * t + j);
      const car = draw("car", j, -17, x + 792 - sway, top + 174, 139, 150);
      car.alphaPct = 78;
      car.rotationDeg = sway;
      const age = (t + 2380 + j * 47) % 119;
      const flicker =
        age < 6
          ? 1 - age / 6
          : age >= 8 && age < 14
            ? 0.8 - (age - 8) * 0.14
            : 0;
      if (flicker > 0) {
        const size = 10 + 24 * flicker;
        const flash = draw("arc", j, -16, x + 716, top + 182, size, size);
        flash.rotationDeg = age * 27;
        flash.alphaPct = Math.round(94 * flicker);
      } else hide(w, "metro-arc" + j);
    }
  });
  band("swift", 0.119, 1310, 463, (x, j) => {
    const birds = draw(
      "swift",
      j,
      -16,
      x + 95,
      283 + lift * 37 + Math.sin(t * 0.025 + j) * 8,
      147,
      44,
    );
    birds.alphaPct = 73;
  });
  band("roofs", 0.34, 1440, -310, (x, j) => {
    draw("roofs", j, -14, x + 720, 701 + lift * 42, 1440, 385).alphaPct = 53;
  });
  band("eaves", 0.63, 1360, -144, (x, j) => {
    if (menu) hide(w, "metro-eaves" + j);
    else
      draw("eaves", j, -8, x + 680, 722 + lift * 33, 1360, 283).alphaPct = 78;
  });
}
