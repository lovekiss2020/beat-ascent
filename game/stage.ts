import type { IWorld } from "@engine/simulation/types";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import { clamp, neonRunner, smooth, sprite } from "./pieces";
import { fittingLoop } from "./anim/courier";
import type { Attack } from "./anim/strike";
import type { Style } from "./style";

const stageRunner = fittingLoop((phase) => {
  const slide = phase >= 104 && phase <= 138;
  const swing = phase - 62,
    charge = phase - 147;
  let hit: Attack | undefined;
  if (swing >= 0 && swing < 20)
    hit = {
      clip: "counter",
      frame: swing,
      mix: smooth(clamp(Math.min((swing + 1) / 4, (20 - swing) / 5))),
      strength: 1,
      contact: false,
    };
  if (charge >= 0 && charge < 28)
    hit = {
      clip: "charge",
      frame: charge,
      mix: smooth(clamp(Math.min((charge + 1) / 6, (28 - charge) / 6))),
      strength: 3,
      contact: false,
      impact: charge,
    };
  return {
    move: phase < 35 ? "jump" : slide ? "down" : "run",
    tick: slide ? phase - 104 : phase,
    hit,
  };
});

// Every card gets its own entrance. The stride clock keeps ticking through
// attacks and landings, so the hands, feet and scarf stay on the same rig.
export function fittingRoom(
  w: IWorld,
  cx: number,
  cy: number,
  skin: Style["outfit"],
) {
  const shop = w
    .getEntity("route")!
    .getComponent<Blackboard>("Blackboard")!
    .get<{ at: number }>("shop")!;
  const age = w.time.tick - shop.at,
    phase = age % 180;
  const intro = 1 - smooth(clamp(age / 18)),
    beat = (1 - (age % 30) / 30) ** 3;
  const x = cx + 247 - 110 * intro + 14 * Math.sin((phase * Math.PI) / 90);
  const floor = cy + 80,
    center = cx + 257;
  const jump = phase < 35;
  const slide = phase >= 104 && phase <= 138;
  const u = clamp(phase / 34),
    height = Math.sin(Math.PI * u) ** 2 * (skin === "ray" ? 54 : 44);
  const swing = phase - 62;
  const zoom = 2.33 + 0.05 * intro + 0.035 * Math.sin((phase * Math.PI) / 30);
  const parts = stageRunner(phase, x, floor - height, zoom, neonRunner(skin));
  const fx = (
    id: string,
    z: number,
    a: number,
    b: number,
    width: number,
    h: number,
    file: string,
    alpha = 100,
    deg = 0,
  ) => {
    const r = sprite(w, "fit-" + id, z, a, b, width, h, "ui-fx-" + file);
    r.alphaPct = Math.round(alpha);
    r.rotationDeg = deg;
    r.visible = alpha > 0;
  };
  const radius = 342 + 12 * beat + 46 * intro;
  fx(
    "disc",
    -3,
    center,
    cy - 82,
    radius,
    radius,
    "deck",
    87,
    ((age * 0.75) % 360) + intro * 87,
  );
  for (const side of [-1, 1]) {
    const sway = side * (127 + 52 * Math.sin(age * 0.039 + side));
    fx(
      "beam" + side,
      -2,
      center + sway,
      cy - 168,
      268,
      552,
      "beam",
      85,
      side * 23 + 6 * Math.sin(age * 0.052),
    );
    for (let j = 0; j < 4; j++) {
      const k = (age + 31 * j) % 96,
        px = center + side * (151 + 33 * Math.sin(j + k * 0.057));
      fx(
        "spark" + side + j,
        5,
        px,
        cy + 45 - k * 3.3,
        24 + 24 * beat,
        24 + 24 * beat,
        "spark",
        90 * Math.sin((k * Math.PI) / 96),
      );
    }
  }
  fx("pool", 3, x, floor, 308 - height, 46, "pool", 93 - height * 0.65);
  const wake = sprite(
    w,
    "preview-wake",
    4,
    x - 107,
    floor - height - 91,
    236 + intro * 128,
    82,
    "pop-wake",
  );
  wake.rotationDeg = jump ? -15 : slide ? 3 : -6;
  wake.alphaPct = slide ? 34 : 91;
  const slash = 1 - clamp(age / 15);
  fx(
    "slash",
    5,
    center + 150 - 410 * slash,
    cy - 71,
    668,
    352,
    "flash",
    slash * 98,
  );
  const glove = parts.find((p) => p.id === "nearGlove")!;
  const flash = 1 - clamp(Math.abs(swing - 6) / 7);
  fx("punch", 38, glove.x + 19, glove.y, 116, 116, "spark", flash * 100);
  return { skin, parts };
}
