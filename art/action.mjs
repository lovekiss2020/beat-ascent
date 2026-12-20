import fs from "node:fs";
import sharp from "sharp";
const root = process.env.P || process.cwd(),
  dir = root + "/assets/sprites/";
const ink = "#18302d",
  dark = "#21423c",
  shadow = "#35574c",
  rust = "#b44d25",
  red = "#ff5a30",
  gold = "#ffcb42",
  cream = "#fff1b3",
  green = "#97cb24",
  sun = "#e6fa32",
  teal = "#49d8bb";
const P = (d, f = "none", s = 2, c = ink) =>
  `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${s}"/>`;
const R = (x, y, w, h, f, s = 2, r = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${ink}" stroke-width="${s}" rx="${r}"/>`;
const C = (x, y, r, f, s = 2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="${s}"/>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
async function save(id, w, h, art, m = 1.5) {
  const img = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * m)}" height="${Math.round(h * m)}" viewBox="0 0 ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
  for (const [prefix, image] of [
    ["land-", img],
    [
      "dusk-",
      img
        .replaceAll("#18302d", "#261a34")
        .replaceAll("#21423c", "#422944")
        .replaceAll("#35574c", "#694763")
        .replaceAll("#83917a", "#995868")
        .replaceAll("#485d51", "#512939")
        .replaceAll("#315e57", "#833e4c")
        .replaceAll("#507f72", "#b95d4e")
        .replaceAll("#908871", "#ac5948")
        .replaceAll("#ffcb42", "#50f6fc")
        .replaceAll("#49d8bb", "#ff9282")
        .replaceAll("#b44d25", "#973278")
        .replaceAll("#e5a04d", "#56bbd2")
        .replaceAll("#97cb24", "#ea6b45"),
    ],
  ])
    if (prefix === "land-" || image !== img)
      await sharp(Buffer.from(image))
        .png({ palette: true, colours: 96, effort: 8 })
        .toFile(dir + prefix + id + ".png");
}
function ivy(x, y, n) {
  return (
    `<g transform="translate(${x} ${y})">` +
    P("M0 0 Q-7 30 2 " + n * 10, "none", 2.6) +
    many(n, (i) => {
      let yy = i * 10,
        s = i % 2 ? 1 : -1,
        xx = (i % 3) - 2;
      return (
        P(
          `M${xx} ${yy}q${12 * s} -2 ${12 * s} 13q${-13 * s} -1 ${-12 * s} -13Z`,
          i % 3 === 0 ? green : "#59902c",
          1,
        ) + P(`M${xx} ${yy}l${7 * s} 7`, "none", 1.2, sun)
      );
    }) +
    "</g>"
  );
}
const hazard = (x, y, n) =>
  R(x, y, n * 22, 15, ink, 1) +
  many(n, (i) => P(`M${x + 1 + i * 22} ${y + 14}l9 -13h10l-9 13Z`, gold, 0));
const bolt = (x, y) => C(x, y, 4, dark, 1) + C(x - 1, y - 1, 2, cream, 0);
await save(
  "wall",
  72,
  166,
  R(2, 3, 68, 161, "#803525", 3) +
    many(8, (i) => {
      let y = 5 + i * 20,
        x = i % 2 ? 25 : 43;
      return (
        R(4, y, x - 4, 19, i % 2 ? "#de4a27" : "#f87634", 1.8) +
        R(x, y, 68 - x, 19, i % 2 ? "#ff7f3f" : "#cf4122", 1.8) +
        P("M6 " + (y + 2) + "h59", "none", 2, "#ffc059")
      );
    }) +
    hazard(3, 2, 3) +
    hazard(3, 149, 3) +
    P(
      "M32 16L44 34L25 62L44 74L33 93L49 104L33 133L38 150L20 130L34 106L17 97L23 73L12 62L34 35Z",
      "#fff5b7",
      2.5,
    ) +
    P("M10 85L22 60H51L64 85L50 109H22Z", "#54291c", 3) +
    P(
      "M19 70L33 84L19 99H29L43 84L29 70Z M34 70L48 84L34 99H44L58 84L44 70Z",
      "#ffdb34",
      0,
    ),
);
await save(
  "brick",
  36,
  24,
  P("M2 5L30 1L35 16L26 22L5 21Z", "#d84a28", 2) +
    P("M4 6L29 3L30 8L19 11L15 8L4 12Z", "#ffb251", 0),
);
await save(
  "impact",
  160,
  160,
  P(
    "M2 45L60 62L50 4L83 47L119 10L109 53L157 43L119 78L156 110L101 100L112 155L75 115L35 153L53 97L6 100L39 81Z",
    "#ffbf27",
    2.5,
  ) +
    P(
      "M17 54L70 72L62 29L86 65L108 29L95 74L133 60L108 83L135 101L93 90L101 134L77 106L44 135L65 89L12 92L64 82Z",
      "#ffffdf",
      0,
    ),
);
await save(
  "shield",
  84,
  150,
  P("M6 2Q124 52 60 117L12 148Q75 74 6 2Z", "#18e2ee", 3) +
    P("M16 12Q110 60 45 124Q93 64 16 12Z", "#fffddb", 1, "#fff"),
  2,
);
await save(
  "scrap",
  82,
  82,
  many(
    8,
    (i) =>
      '<g transform="rotate(' +
      i * 45 +
      ' 41 41)">' +
      R(34, 2, 14, 23, "#ff6a26", 3) +
      "</g>",
  ) +
    C(41, 41, 30, "#f95925", 3) +
    C(41, 41, 22, dark, 2) +
    P("M36 25H46L44 45H38Z", cream, 0) +
    C(41, 52, 4, cream, 0),
);
await save(
  "step",
  114,
  48,
  P("M2 3H112V30L78 45H26L2 24Z", dark, 3) +
    R(2, 3, 110, 10, sun, 2) +
    hazard(2, 14, 5) +
    bolt(10, 23) +
    bolt(103, 23) +
    P("M28 35H80", "none", 3, teal),
);
await save(
  "grip",
  28,
  180,
  R(3, 0, 21, 180, shadow, 2) +
    many(
      6,
      (j) =>
        R(1, j * 30 + 3, 26, 15, gold, 2) + R(5, j * 30 + 6, 18, 4, cream, 0),
    ),
);
const ids = Object.fromEntries(
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".png"))
    .map((f) => [f.slice(0, -4), "assets/sprites/" + f]),
);
fs.writeFileSync(root + "/game/textures.json", JSON.stringify(ids, null, 2));
