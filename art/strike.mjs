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
const hazard = (x, y, n) =>
  R(x, y, n * 22, 15, ink, 1) +
  many(n, (i) => P(`M${x + 1 + i * 22} ${y + 14}l9 -13h10l-9 13Z`, gold, 0));
// The wrist plate inherits the short / long arrows painted on each gate.
await save(
  "bracer",
  42,
  32,
  P("M3 6L15 7L22 3L33 4L39 9V22L33 29L18 28L12 24H4Z", dark, 2.6) +
    P("M12 10L21 5H34L39 10V21L34 25H20L11 21Z", red, 1.6) +
    P("M14 10L23 6H33L37 10H25L20 12Z", cream, 0) +
    P(
      "M14 12H19L24 17L18 22H13L18 17ZM22 11H28L33 16L27 22H22L27 16Z",
      gold,
      0,
    ) +
    R(4, 6, 6, 19, gold, 1.5, 2) +
    C(7, 10, 1.3, ink, 0),
  2.5,
);
await save(
  "slab",
  72,
  59,
  P("M2 3H70V45L60 42L49 55L36 46L22 56L17 43L3 47Z", "#d94524", 3) +
    P(
      "M4 17H42V35H3ZM23 36H42L37 43L25 52Z M43 36H68L58 41L49 53L39 44Z",
      "#ff823e",
      1.7,
    ) +
    P("M6 19H40M45 19H66M4 38H19M27 38H62", "none", 2, "#ffc059") +
    P("M28 16L37 30L24 42L22 51L36 42L46 29L40 16Z", cream, 2) +
    hazard(3, 2, 3),
);
await save(
  "split",
  72,
  166,
  P(
    "M2 92L15 87L7 68L44 54L52 45L68 37L57 49L55 55L27 73L41 76L66 59L62 71L52 81L69 87L49 89L39 100L68 124L52 118L33 107L26 128L12 155L19 119L18 104L3 113Z",
    gold,
    2,
  ) +
    P(
      "M1 80L15 88L12 72L30 85L55 72L40 90L68 99L36 95L25 116L23 97L2 109Z",
      "#fffce6",
      0,
    ),
);
await save(
  "chip",
  28,
  21,
  P("M2 11L22 2L27 5L13 20Z", gold, 1.6) + P("M4 10L21 4L10 12Z", cream, 0),
);
await save(
  "wake",
  172,
  42,
  P(
    "M165 14L137 4L139 9L45 3L115 14L2 19L109 24L76 31L126 30L118 39L170 28Z",
    red,
    0,
  ) +
    P("M165 20L129 9L134 15L49 16L99 20L10 30L149 25L143 30Z", gold, 0) +
    P(
      "M162 21L142 16L83 21Z M36 11L70 9L91 12Z M67 35L123 31L101 36Z",
      cream,
      0,
    ),
);
await save(
  "burst",
  180,
  120,
  P(
    "M10 60L87 15L78 31L170 4L102 39L157 34L108 53L178 59L99 67L153 90L110 82L131 116L72 85L83 101Z",
    red,
    0,
  ) +
    P(
      "M9 59L72 25L60 42L150 14L81 51L113 47L98 54L165 58L79 64L128 81L94 77L115 99Z",
      gold,
      0,
    ) +
    P(
      "M4 56L56 40L49 51L112 32L68 55L145 59L52 66L78 81L34 68Z M134 27L176 12L159 24Z M136 91L176 106L157 94Z",
      "#fffde8",
      0,
    ),
);
await save(
  "shock",
  100,
  140,
  P(
    "M31 3Q84 17 95 58Q69 28 31 3ZM94 71Q95 124 28 137Q81 117 94 71ZM14 37Q-4 72 12 94Q5 66 14 37Z",
    gold,
    1.2,
  ) +
    P(
      "M51 16Q82 37 83 82L77 75Q73 106 37 128Q74 92 65 55L74 62Q71 39 51 16Z",
      "#fffad3",
      0,
    ),
);
await save(
  "snap",
  112,
  112,
  P(
    "M49 5L61 37L90 18L79 46L108 52L74 62L90 82L68 76L56 108L47 75L14 94L32 67L3 58L36 47L21 23L46 38Z",
    gold,
    2.3,
  ) +
    P(
      "M53 14L61 45L81 36L73 49L105 53L65 60L72 70L61 66L56 95L49 66L22 84L43 60L9 58L46 52L35 37L53 46Z",
      "#fffef0",
      0,
    ),
);
await save(
  "pulley",
  62,
  77,
  C(31, 14, 12, gold) +
    C(31, 14, 6, rust) +
    R(26, 18, 10, 44, shadow) +
    R(3, 58, 56, 10, gold, 2, 5) +
    C(31, 19, 3, cream, 1) +
    P("M9 60H53", "none", 1.5, cream),
);
await save(
  "sweep",
  128,
  140,
  P("M17 136Q109 100 98 46L104 52L94 7Q155 106 17 136Z", teal, 2) +
    P(
      "M21 135Q83 112 104 75Q93 117 21 135Z M115 43Q133 85 95 109Q118 81 115 43Z",
      "#ffffe5",
      0,
    ) +
    P("M51 105Q77 87 82 57L85 72L87 51Q97 81 51 105Z", "#cbfffa", 0),
);
await save(
  "braceBlue",
  39,
  31,
  P("M3 7L23 3L33 6L37 15L30 26L20 28L4 24Z", teal, 2.6) +
    P("M2 15L15 9L10 14L32 12L20 20L23 16L9 20Z", cream, 1.4) +
    R(4, 7, 6, 17, dark, 1.3, 1.8),
);
await save(
  "counterFlash",
  135,
  91,
  P("M2 47L71 7L51 33L131 15L88 42L132 51L81 55L106 79L57 66L73 87Z", teal, 0) +
    P("M2 47L59 22L41 40L118 21L62 47L122 53L45 54L76 74Z", "#ffffdf", 0),
);
await save(
  "core",
  70,
  76,
  P("M17 5H53L67 22V54L51 70H19L3 55V22Z", dark, 3) +
    P("M21 10H49L60 25V51L48 64H21L10 51V26Z", teal, 2) +
    P("M11 27L36 36L58 21L46 11H23Z", "#afffee", 0) +
    P("M37 14L16 42H31L27 62L55 31H38Z", gold, 2.5) +
    P(
      "M3 24V15L14 3H23L20 12L12 22Z M49 3H57L67 15V23L59 21L51 11Z M5 53L16 56L24 69H16L4 60Z M46 69L54 57L66 53L64 61L56 70Z",
      rust,
      2,
    ),
);
await save(
  "pulse",
  110,
  110,
  '<circle cx="55" cy="55" r="49" fill="none" stroke="#173b34" stroke-width="7"/><circle cx="55" cy="55" r="49" fill="none" stroke="#54ffe1" stroke-width="4" stroke-dasharray="61 16"/>' +
    P("M48 8L55 2L62 8L55 14Z M48 102L55 96L62 102L55 108Z", gold, 1),
);
const ids = Object.fromEntries(
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".png"))
    .map((f) => [f.slice(0, -4), "assets/sprites/" + f]),
);
fs.writeFileSync(root + "/game/textures.json", JSON.stringify(ids, null, 2));
