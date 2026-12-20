import { familiars } from "./familiars.mjs";
import { ravenArt } from "./raven.mjs";
import { rayArt } from "./ray.mjs";
import { houndArt } from "./hound.mjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { pulseArt, pulseJacket } from "./pulse.mjs";

// Both headphone silhouettes use the same extended head and fringe boxes.
const root = process.env.P ?? process.cwd();
const joints = JSON.parse(readFileSync(join(root, "game/anim/joints.json")));
const box = {
  ...joints,
  head: { w: 70, h: 60, dx: 42, dy: 54 },
  fringe: { w: 36, h: 32, dx: 5, dy: 27 },
};
box.front = box.quarter = box.head;

const ink = "#110c17",
  white = "#fff8e8",
  acid = "#e5ff0c",
  lime = "#98be0f",
  hair = "#ff7605",
  ember = "#d63c0c",
  shine = "#ffb126",
  skin = "#e48a51",
  tan = "#ac5339",
  glow = "#ffbb77",
  jacket = "#9251c0",
  fold = "#572d73",
  light = "#c285f0",
  charcoal = "#423746",
  shadow = "#281e30",
  grey = "#675769",
  bone = "#e5cfaf",
  beige = "#b98e73",
  leather = "#684844";

const path = (d, fill, width = 0, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, w = 1.4, c) => path(d, "none", w, c);
const dot = (x, y, r, fill, w = 0, stroke = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const art = {};

// Irregular hand-shaped lobes and a hard under-light keep the outline
// readable even at the small in-game profile size.
const curls =
  path(
    "M-13 -6C-16 -12 -10 -14 -8 -12C-8 -17 -3 -17 -1 -14C1 -20 9 -18 8 -13C14 -15 16 -10 13 -8C20 -9 20 -3 17 -2C20 2 18 6 14 5C16 10 12 12 9 10C9 16 3 17 1 13C-1 19 -8 18 -8 13C-12 16 -17 13 -15 9C-21 11 -23 3 -17 2C-24 -1 -20 -9 -13 -6Z",
    hair,
    2.25,
  ) +
  path(
    "M-18 3Q-14 5 -12 2Q-13 7 -8 7L-10 10Q-6 9 -6 6Q-3 12 2 9Q5 13 8 7Q11 9 11 5Q15 6 15 1Q17 2 17 -1Q19 5 13 4Q15 10 8 9Q8 16 2 13Q-4 19 -7 12Q-14 16 -14 8Q-21 10 -18 3Z",
    ember,
  ) +
  line("M-12 -6Q-14 -10 -10 -10 M-6 -11Q-5 -14 -3 -13 M1 -13Q3 -17 6 -14", 2, shine) +
  path(
    "M-18 -1Q-19 -6 -14 -4L-13 -3Q-17 -4 -18 -1M-7 1Q-5 -2 -3 0Q-6 -1 -7 1M8 -6Q11 -9 13 -6Q10 -7 8 -6",
    shine,
  ) +
  line(
    "M-14 -6L-12 -4M-17 2L-15 1M-15 9L-13 8M-8 14L-8 11M2 13L2 11M13 -8L11 -7M14 5L12 4M8 -13L7 -11",
    1.1,
  ) +
  path(
    "M-3 14Q-5 10 0 9Q-3 10 -3 14 M5 8Q9 5 6 3Q10 4 5 8 M10 2Q11 -2 14 -1Q11 0 10 2",
    ink,
  );
const puff = (x, y, sx, sy, angle) =>
  group(`translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`, curls);
const phones = (x, y, rx = 1) =>
  group(
    `translate(${x} ${y}) scale(${rx} 1)`,
    dot(0, 0, 8, ink, 1) +
      dot(0, -0.3, 6.65, white, 1.55) +
      dot(0.4, -0.3, 3.85, ink) +
      path("M1 -3L-1 0H.3L-.3 2.8L2 0H.7Z", acid),
  );
const hoop = (x, y) =>
  dot(x, y, 3.35, ink, 2) +
  dot(x, y, 3.25, "none", 1.5, "#ffef49") +
  dot(x + 1.4, y - 2.9, 0.85, white);

art.head =
  puff(-20, -34, 0.95, 0.93, -12) +
  path(
    "M-13 -4Q-21 -19 -10 -26L-13 -29L-6 -28L-5 -32L-2 -29Q5 -35 13 -30L16 -31L15 -28Q22 -26 19 -17L12 -3Z",
    ink,
    1.75,
  ) +
  path("M-10 -7Q-14 -16 -6 -24Q5 -31 14 -26L17 -22Q6 -22 0 -12Z", hair) +
  line("M-6 -12Q-6 -26 6 -27", 5.5, ink) +
  line("M-6 -12Q-6 -26 6 -27", 2.7, white) +
  path(
    "M-2 -11Q0 -26 11 -25C16.8 -25 19.6 -21 19.4 -16.3Q18.6 -14.3 19.5 -12.8L21.3 -9.9C21.9 -8.7 21 -8 19 -8L18.9 -7Q19.5 -6.1 18.8 -5.2Q18.8 -4.4 17.7 -3.8C17 -1.3 16.3 1 12.5 .9Q6 .3 0 -5Z",
    skin,
    2.05,
  ) +
  path("M1 -17L6 -19L4 -13L7 -14L5 -9Q6 -4 14 0Q6 0 1 -7Z", tan) +
  path("M16 -20L18.6 -17L17.6 -15Z M18 -13Q18.6 -11 20.3 -9.5L18.7 -9.4Z M12.8 -.8Q14.2 -1 15.8 -2.4L15 -1.1Z", glow) +
  path("M16.8 -9Q18.2 -8.4 19.5 -9L18.4 -7.6Z", tan) +
  path(
    "M-1 -9C4 -11 2 -19 10 -22L7 -18Q10 -19 12 -22L17 -20Q14 -26 8 -24Q0 -23 -1 -9Z",
    ink,
  ) +
  path("M4 -19Q8 -25 13 -23Q7 -22 4 -19 M1 -17L4 -20L2 -15Z", hair) +
  // Keep a strip of skin between the brow, lashes and cheek at running scale.
  path("M9.3 -17.3Q12.7 -20.1 16.9 -17.4Q16.5 -16.5 15.2 -17Q12.7 -18.2 9.3 -17.3Z", ink, .36) +
  path("M10 -13.8Q13.6 -16.7 16.2 -14.7Q17 -10.9 14.5 -10.7Q12 -10.9 10 -13.8Z", white, .76) +
  path("M8.1 -14.7L10.3 -14.4Q13.8 -17.2 16.8 -15L16.4 -14.3Q13.3 -15.8 10.3 -12.6Z", ink, .4) +
  path("M13.1 -15Q16.6 -16 16.5 -13Q16.5 -10.6 14.7 -10.6Q12.6 -10.7 13.1 -15Z", ink) +
  path("M13.7 -12.2L16 -12.5Q15.2 -10.6 13.7 -12.2Z", "#bc6327") +
  dot(15.2, -14, .69, white) +
  path("M7 -9.3Q9 -11.7 11.7 -9.7Q11.3 -7.1 7.4 -7.5Z", "#eb734a") +
  dot(8.3, -9, .47, glow) + dot(9.9, -9.4, .4, glow) +
  path("M11.9 -7.1Q15 -5.9 18.3 -6.4L17.5 -4.5Q14.6 -3.9 11.9 -7.1Z", white, .96) +
  hoop(3, -4.9) +
  phones(-5.5, -13.6);

// The smaller puff is driven by the fringe joint. The turnaround drawings
// below include it because the joint disappears while the face turns.
art.fringe = puff(12, -9, 0.59, 0.59, 9);

for (const quarter of [false, true]) {
  const face = group(
    quarter ? "translate(6 0) scale(.88 1)" : "translate(-1 0)",
    path("M-13 -13Q-14 -26 0 -25Q15 -25 13 -12L12 -7Q8 2 0 2Q-9 1 -12 -8Z", skin, 1.9) +
      path("M-12 -15L-7 -12L-9 -9L-5 -4L1 1Q-9 0 -12 -10Z", tan) +
      path(
        "M-14 -10Q-11 -18 -5 -20L-7 -15Q0 -20 0 -23L6 -19L5 -22Q11 -19 14 -11L13 -24L-9 -27L-14 -20Z",
        ink,
      ) +
      path("M-11 -17Q-9 -23 -4 -22Q-9 -20 -11 -17M4 -24Q10 -24 12 -18Z", hair) +
      line("M-9 -16L-4 -15M5 -15L10 -16", 1.35) +
      path(
        "M-11 -13L-5 -14Q-2 -13 -5 -9Q-8 -9 -8 -12Z M4 -12Q4 -14 10 -13L8 -12Q8 -8 5 -9Z",
        ink,
        0.5,
      ) +
      dot(-5.4, -12.6, 0.65, white) +
      dot(6.8, -12.5, 0.65, white) +
      line("M1 -11L2 -9L1 -9", 1, tan) +
      path("M-5 -7Q1 -5 7 -8Q1 1 -5 -7Z", white, 1.15) +
      line("M-10 -9L-9 -10M9 -9L10 -10", 1.2, tan),
  );
  art[quarter ? "quarter" : "front"] =
    puff(-22, -35, 0.82, 0.85, -12) +
    puff(quarter ? 13 : 12, -35, 0.67, 0.73, 8) +
    path(
      "M-18 -14Q-19 -31 -4 -31L-1 -34L2 -31L8 -32L7 -30Q17 -27 18 -14L12 -6H-13Z",
      ink,
      1.6,
    ) +
    path("M-16 -15Q-14 -30 1 -28Q15 -29 16 -16L13 -18L8 -23H-8Z", hair) +
    line("M-16 -14C-16 -33 16 -34 16 -14", 4.8, ink) +
    line("M-16 -14C-16 -33 16 -34 16 -14", 2.2, white) +
    hoop(12, -5) +
    phones(14, -13, 0.52) +
    face +
    hoop(quarter ? -4 : -12, -5) +
    phones(quarter ? -11 : -15, -14, quarter ? 0.84 : 0.57);
}

art.neck = path("M-6 -9H7L4 2H-5Z", tan, 1.9);
art.coat =
  path(
    "M-13 -15Q-14 -23 -6 -24L9 -22L15 -13L13 -4L15 3L7 5L-12 4L-10 0L-14 -4L-10 -11Z",
    jacket,
    2.2,
  ) +
  path(
    "M-12 -15L-5 -20L11 -21L3 -16L-7 -13L1 -7L9 -9L3 -4L11 -2L-6 0L-12 -4L-8 -10Z",
    fold,
  ) +
  path("M10 -19L14 -13L12 -8L11 -13L8 -14Z M6 -2L12 -4L11 0Z", light) +
  path("M6 -22L11 -22L7 -17L10 -6L6 1L8 -8L4 -15Z", ink) +
  line("M-10 .5L7 2L12 .5", 1.3) +
  path("M-6 -19L-3 -20L-12 -2L-14 -6Z", ink) +
  path("M10 -17L14 -15L13 -13L11 -14Z", acid);
art.waist =
  path("M-12 -8L11 -8L12 -3L15 4L9 7L-1 5L-10 8L-15 6L-13 2Z", charcoal, 2.1) +
  path("M-12 -6L11 -5L5 1L10 4L5 5L1 3L-4 4L-10 7L-13 5Z", shadow) +
  path("M-13 -8H10L12 -2Q3 0 -13 -3Z", fold, 1.5) +
  path("M-11 -2L-2 -4L-4 2L-9 3Z", grey, 1.45) +
  line("M8 0L5 3M-10 0L-4 -1", 1.2);
art.collar =
  path("M-13.8 3C-16.2 -1 -13 -6.6 -9 -6.6Q-3 -7 5 -3L9 3L4 6L-7 4Z", jacket, 1.85) +
  path("M-13 -2L1 3L2 5L-12 2Z", fold) +
  path("M-8 -5Q-1 -2 6 -3L13 -6L15 -1L12 6L8 4L3 0Z", acid, 1.6) +
  path("M6 -1L13 -4L8 1L13 0L12 4Z", lime);
art.pack =
  path("M-15 -11L5 -12L10 -7L12 9L8 14L-9 15.5L-15 12L-16 -3Z", bone, 2.25) +
  path("M4 -9L10 -7L11 9L8 13L4 14Z", beige, 1.35) +
  path("M-14 7L-12 11L3 9L3 14L-9 15L-14 12Z", beige) +
  path("M-9 -8L-4 -9L-6 3L-10 4Z", leather, 1.4) +
  path("M-7 0L-2 -1L-6 4L-2 3L-10 12L-8 6L-11 7Z", acid, 0.65) +
  line("M7 -8L8 4L5 7", 1.6);
art.roll =
  path("M-10.5 -2Q-10 -7 -6 -6L9 -5L10.5 1L8 7L-4 7L-10 4Z", bone, 1.8) +
  path("M-9 0Q-3 4 5 3L9 1L7 6L-4 6L-9 3Z", beige) +
  path("M4 -5L7 -5L5 8L1 8Z", leather, 1.4) +
  line("M2 4L5 4", 1.6, white);
art.strap =
  path("M-4 -2L1 -2L3 17L-1 19Z", shadow, 1.55) + path("M-2 6L2 5L3 10L-2 10Z", grey, 1.1);

for (const side of ["near", "far"]) {
  const lightSide = side === "near",
    cloth = lightSide ? jacket : fold,
    limb = lightSide ? skin : tan,
    fabric = lightSide ? charcoal : shadow,
    edge = lightSide ? grey : charcoal,
    shoe = lightSide ? white : bone,
    neon = lightSide ? acid : lime,
    shade = lightSide ? fold : "#382140";
  art[side + "Shoulder"] = dot(0, 0, 6.15, cloth, 1.95);
  art[side + "Arm"] =
    path(
      "M-7 17L-7 7L-6 4Q-9 -1 -5 -5Q-1 -8 5 -5L7 -1L6 7L7.5 12L5 13L6 19L1 21L-6 20Z",
      cloth,
      1.95,
    ) +
    path("M-6 0L0 6L1 1L4 10L1 12L6 12L2 17L-6 17Z", shade) +
    path("M-2 -5Q5 -6 6 -1L5 4L1 -1Z", lightSide ? light : jacket) +
    path("M-7 14L-2 11L0 13L5 12L7 18L1 20L-7 18Z", cloth, 1.55);
  art[side + "Hand"] =
    path("M-4 -2Q0 -6 5 -2L4 13L-4 14L-5 4Z", limb, 1.9) +
    path("M-4 0L4 1L4 5L0 3L-3 9Z", lightSide ? tan : "#783d36") +
    path("M-6 -3Q-1 -7 6 -3L7 0L4 2Q0 -1 -6 2Z", cloth, 1.6) +
    path("M-6 11L5 10L6 14L-5 15Z", shadow, 1.7) +
    line("M-4 12L-3 13", 1.5, neon);
  art[side + "Glove"] =
    path("M-6 -2L5 -3L7 3L6 8L2 11L-6 10L-7 6Z", charcoal, 1.8) +
    path("M-6 8L-6 4L-3 2L-1 4L2 3L4 6L6 6L6 9L0 11L-5 11Z", limb, 1.55) +
    line("M-3 4L-2 7M1 4L2 7", 1.3) +
    path("M2 -1Q7 -2 7 3L5 6L3 5L4 3L2 3Z", limb, 1.4) +
    line("M-5 8L-2 9", 0.85, lightSide ? glow : skin);
  art[side + "Thigh"] =
    path("M-8 1Q-7 -8 1 -7Q8 -7 8 3L7 9L8.5 13L8 21L2 24L-6 22L-8.5 18L-7 11Z", fabric, 2) +
    path("M-7 1L-3 6L1 7L-4 9L-1 14L-5 14L-3 20L-8 17L-6 10Z", shadow) +
    path("M2 0L6 3L5 8L1 12L4 6Z M1 15L7 12L7 16Z", edge);
  // The shin, sole and laces all share the ankle-centred sprite space.
  art[side + "Shin"] =
    path("M-4 5H5L4 21H-4Z", limb, 1.9) +
    path("M-4 7L3 9L4 13L-3 12Z", lightSide ? tan : "#784339") +
    path("M-7 -2L-3 -5L6 -5L8 0L6 4L6 8L1 11L-6 9L-8 5L-5 4Z", fabric, 1.9) +
    path("M-6 2L0 6L5 5L1 9L-5 8Z", shadow) +
    path("M-6 6L5 5L5 9L-5 10Z", edge, 1.5) +
    path("M-5 17L5 16L6 20L-5 22Z", neon, 1.65);
  art[side + "Knee"] =
    path("M-3 -4L3 -6L8 -4L6 4L1 4L-4 2Z", fabric) +
    path("M-2 -3L1 -1L2 2L4 1L3 4L-1 2Z", edge);
  // Exact same ground contacts as the IK target in game/anim/stride.ts.
  art[side + "Boot"] =
    path("M-6.5 7.65L-8 2L-6 -6L-4 -8L2 -7L7 -4L12 -4Q16 -3 16 1L15 5L10 7.65Z", ink, 0.6) +
    path("M-5.8 3L-5 -5L-3 -6L2 -5L6 -2L11 -2Q15 -1 14 3L10 5L-5 5Z", shoe) +
    path("M-6 -5L0 -7L5 -4L7 -5L8 -1L3 1L-2 -1L-5 1Z", neon, 1.45) +
    path("M-6 2L0 2L-1 4L-6 4Z", neon) +
    line("M-5 2L-2 1", 1.2);
  art[side + "Toe"] =
    path("M6 -2L12 -2L14 0L14 2L9 3L5 1Z", shoe) +
    path("M3 -3L7 -5L8 -1L5 1Z", neon) +
    line("M1 -4L3 -1M4 -5L6 -2M7 -4L9 -1", 1.2);
}

for (const id of ["ribbon", "mid", "stream"]) {
  const rear = id === "stream";
  art[id] =
    path("M3 -3Q-8 -2 -21 -4L-22 4Q-13 5 3 3Z", rear ? lime : acid) +
    line("M3 -3Q-8 -2 -21 -4 M-22 4Q-13 5 3 3", 1.6) +
    path("M-21 1L-13 2L-1 0L-4 2L-19 3Z", rear ? "#618729" : lime) +
    path("M-19 -3L-4 -2L-9 -1Z", rear ? acid : "#fcff9b");
}
art.tail =
  path("M2.8 -4Q-12 -11 -29 -6Q-15 -5 -10 -1L-19 0Q-24 2 -29 8Q-14 1 2.8 4", acid, 1.65) +
  path("M-23 5L-11 0L-5 1L-8 -1L1 3Q-11 1 -23 5", lime);
art.tip =
  path("M3 -3L-13 -6L-8 -3Q-23 -5 -30 3L-19 2L-22 6L1 3", lime, 1.6) +
  path("M-22 1L-12 -2L1 1L-14 0Z", acid);

const draw = { path, dot, line, group };
const pulse = pulseArt(draw, art);
const pack = [
  ["hound", houndArt(draw, art)],
  ["ray", rayArt(draw, art)],
  ["raven", ravenArt(draw, art)],
];
for (const [outfit, layers] of [["volt", art], ["pulse", pulse], ...pack]) {
  let bytes = 0;
  for (const [name, { w, h, dx, dy }] of Object.entries(box)) {
    if (!layers[name]) throw new Error("Missing runner drawing: " + name);
    const source =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="${-dx} ${-dy} ${w} ${h}">` +
      `<g stroke-linejoin="round" stroke-linecap="round">${layers[name]}</g></svg>`;
    const file = join(root, "assets", "sprites", outfit + "-" + name + ".png");
    const meta = await sharp(Buffer.from(source))
      .png({
        palette: name !== "front" && name !== "quarter",
        colours: 96,
        quality: 99,
        dither: 0,
        effort: 8,
        compressionLevel: 9,
      })
      .toFile(file);
    bytes += meta.size;
  }
  console.log(outfit, Object.keys(layers).length, "sprites,", bytes, "bytes");
}

// The medal ribbon covers the last 62 display pixels. Draw a full bust behind
// it, with the performance rig's three-quarter face at a higher resolution.
const windswept =
  path("M-11 4Q-18 -3 -28 -7L-33 -10L-31 -6L-40 -8Q-32 0 -32 5L-28 2Q-23 2 -17 9Z", acid, 1.9) +
  path("M-36 -6Q-28 -4 -21 0L-31 -2L-24 -1L-30 1L-32 3Z", lime) +
  path("M-17 5Q-26 1 -39 10L-32 10L-35 16Q-25 11 -18 15Z", lime, 1.9) +
  path("M-34 9Q-26 4 -19 6L-31 9Z", acid);
const windbreaker =
  path("M-23 10Q-30 2 -21 -3L-11 -5L12 0Q19 4 15 10L20 13L25 21L23 24L26 28L22 30L-30 30L-36 27L-34 22Q-33 14 -23 10Z", jacket, 2.1) +
  path("M-34 25L-27 23L-30 21L-23 20L-16 13L-13 17L-10 16L-5 21L5 24L-7 24L2 28H-33Z M14 9L19 13L23 20L18 19L21 23L16 24L16 17L13 15L13 26L7 30L3 14Z", fold) +
  path("M-33 21Q-32 14 -24 13L-20 14L-26 16L-25 17L-30 18Z M14 11Q20 13 22 19L18 15Z M-24 4Q-25 -1 -18 -2L-11 -3L-21 1Z", light) +
  path("M-23 11Q-17 10 -11 13Q-11 19 -16 30L-23 30Q-17 20 -18 15Z", shadow, 1.6) +
  path("M-20 11Q-15 11 -13 14L-13 16L-16 15Z", grey) +
  path("M-20 18L-12 20L-14 25L-22 23Z", bone, 1.2) +
  line("M-19 21L-15 22", 1.65) +
  line("M-23 10L-19 10M-33 22L-28 21M-14 12L1 19L2 29M15 11L17 18L14 20L17 21", 1.5) +
  path("M-34 18L-29 16L-30 19L-26 18L-35 26L-32 21L-34 22Z", acid, 0.85) +
  path("M-2 15Q-1 18 -3 22L-5 23L-5 20Z", white, 1.2) +
  path("M8 15L14 13L10 18L13 17L6 25L8 20L5 21Z", acid, 0.92);
const neckerchief =
  path("M-8 -6H8L6 4L0 10L-10 5Z", tan, 1.85) +
  path("M-19 -2L-9 -4Q-7 3 2 3L12 0L13 6L8 12L5 16L-4 13L-13 9Z", acid, 1.9) +
  path("M-16 0L-8 5L-3 6L-7 7L2 10L10 6L5 11L5 14L-5 11L-13 8Z", lime) +
  path("M0 6L11 2L10 5Z", "#fcffb1") +
  path("M-24 3L-20 1L-13 4L-12 8L-3 13L-17 10Z", jacket, 1.4) +
  line("M-21 6L-16 7", 1.12, light);
for (const [outfit, face, body, bust] of [
  ...pack.map(([id, layers]) => [id, "", "", layers.finish]),
  ["volt", art.quarter, windbreaker],
  ["pulse", pulse.quarter, pulseJacket(draw, windbreaker)],
]) {
  const finish = bust ?? group(
    "translate(252 268) scale(4.63)",
    windswept + body + neckerchief + group("rotate(-4)", face),
  );
  const portrait =
    '<svg xmlns="http://www.w3.org/2000/svg" width="651" height="651" viewBox="0 0 434 434">' +
    '<g stroke-linejoin="round" stroke-linecap="round">' + finish + "</g></svg>";
  const finishMeta = await sharp(Buffer.from(portrait))
    .png({ palette: true, colours: 160, dither: 0, effort: 8, compressionLevel: 9 })
    .toFile(join(root, "assets", "sprites", outfit + "-finish.png"));
  console.log("Finish portrait", finishMeta.size, "bytes");
}

// Paired moving effects share a single authored viewport per layer.
for (const [name, images] of Object.entries(familiars(draw))) {
  for (const [index, content] of images.entries()) {
    const w = index ? 180 : 360, h = index ? 100 : 200;
    const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${w*1.5}" height="${h*1.5}" viewBox="0 0 ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${content}</g></svg>`;
    await sharp(Buffer.from(source)).png({palette:true,colours:72,dither:0,compressionLevel:9})
      .toFile(join(root, "assets/sprites", name + "-burst" + index + ".png"));
  }
}
