import fs from "node:fs";
import sharp from "sharp";
const p = process.env.P ?? process.cwd(),
  out = p + "/assets/sprites/";
const parts = {};
const ink = "#0c3029",
  scarlet = "#fa4627",
  deep = "#b42d17",
  gold = "#ffcb37",
  shine = "#fff6dc";
const path = (d, c, w = 1.65) =>
  `<path d="${d}" fill="${c}" stroke="${w ? ink : "none"}" stroke-width="${w}"/>`;
const circ = (x, y, r, c, w = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${w ? ink : "none"}" stroke-width="${w}"/>`;
async function part(id, w, h, dx, dy, layer, slot, svg) {
  const img = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="${-dx} ${-dy} ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${svg}</g></svg>`;
  parts[id] = { w, h, dx, dy, layer, slot };
  const alt = img
    .replaceAll(scarlet, "#ffd02e")
    .replaceAll(deep, "#cb631d")
    .replaceAll("#802115", "#9b4016")
    .replaceAll("#617633", "#235067")
    .replaceAll("#3c4931", "#1a344a")
    .replaceAll("#845532", "#007575")
    .replaceAll("#61462d", "#142b31")
    .replaceAll("#a07536", "#28596a")
    .replaceAll("#302825", "#143947")
    .replaceAll("#ff5936", "#30f2ca");
  for (const [name, src] of [
    ["rb-", img],
    ["alt-", alt],
  ])
    if (name === "rb-" || src !== img)
      await sharp(Buffer.from(src))
        .png({ palette: true, colours: 96 })
        .toFile(out + name + id + ".png");
}
// Draw with negative space between the bangs and the scarf. Keep the physical joints in the rig.
const skin = "#ffc788",
  leaf = "#617633",
  boot = "#845532";
const pen = (d, n = 1.65) => path(d, "none", n);
const face = (x, y, rx, ry, fill) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  rx +
  '" ry="' +
  ry +
  '" fill="' +
  fill +
  '"/>';
// A three-quarter drawing and a front drawing bridge both profile views.
// Bangs are drawn into the turnaround, then handed back to the hair bone.
for (const quarter of [false, true]) {
  const q = quarter ? 6 : 0;
  const hood =
    path(
      "M-13 -1Q-16 -9 -22 -12Q-23 -37 0 -37Q22 -37 22 -14L14 0L7 3L-8 3Z",
      scarlet,
      2.25,
    ) +
    path("M-21 -16L-16 -22L-17 -15L-13 -18L-8 -3L-14 -4Z", deep, 0) +
    pen("M-15 -27Q-11 -33 -5 -33", 1.15);
  const visage =
    '<g transform="translate(' +
    q +
    " 0) scale(" +
    (quarter ? 0.89 : 1) +
    ' 1)">' +
    path(
      "M-15 -17Q-13 -31 2 -30Q17 -29 15 -15L14 -8Q11 2 0 2Q-12 2 -14 -9Z",
      skin,
      1.75,
    ) +
    path(
      "M-16 -21L-11 -27L-12 -11L-15 -15L-16 -9L-18 -16Z M14 -25L16 -15L14 -11L11 -21Z",
      ink,
      0,
    ) +
    face(-9, -8, 3, 1.8, "#f78650") +
    face(10, -8, 2.7, 1.8, "#f78650") +
    face(-5, -12, 2.1, 3.6, ink) +
    face(8, -12, 2, 3.6, ink) +
    pen("M-10 -18L-3 -16M5 -16L11 -18M-2 -5Q1 -4 5 -6", 1.6) +
    path(
      "M-16 -15L-17 -20Q-10 -33 0 -30C9 -32 11 -22 17 -28Q19 -20 11 -21L13 -18L5 -20L3 -24L1 -18L-5 -21L-4 -18L-10 -20L-12 -15L-13 -18Z",
      shine,
      1.7,
    ) +
    "</g>";
  await part(
    quarter ? "quarter" : "front",
    55,
    46,
    25,
    39,
    26,
    "hood",
    hood + visage,
  );
}
