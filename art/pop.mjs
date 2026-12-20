import sharp from "sharp";
import { strokes } from "./lettering.mjs";

const dir = (process.env.P || process.cwd()) + "/assets/sprites/";
const black = "#180d2c",
  plum = "#321951",
  berry = "#a82cea",
  pink = "#ff247f",
  blue = "#24f3f0",
  lime = "#dfff00",
  white = "#fffbe9",
  yellow = "#ffdf34";
const path = (d, c, b = 0, s = black) =>
  '<path d="' +
  d +
  '" fill="' +
  c +
  '" fill-rule="evenodd" stroke="' +
  s +
  '" stroke-width="' +
  b +
  '"/>';
const circle = (x, y, r, c, b = 0, s = black) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  c +
  '" stroke-width="' +
  b +
  '" stroke="' +
  s +
  '"/>';
const g = (t, x) => '<g transform="' + t + '">' + x + "</g>";
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
async function art(name, w, h, content, m = 1.4) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    Math.round(w * m) +
    '" height="' +
    Math.round(h * m) +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '"><defs><pattern id="dots" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(40)"><circle cx="5" cy="5" r="2.45" fill="#ff4382"/></pattern></defs><g stroke-linejoin="round">' +
    content +
    "</g></svg>";
  await sharp(Buffer.from(svg))
    .png({ palette: true, colours: 88, dither: 0, effort: 7 })
    .toFile(dir + (name === "wake" ? "" : "ui-") + "pop-" + name + ".png");
}
const flash = (x, y, s, c) =>
  g(
    "translate(" + x + " " + y + ") scale(" + s + ")",
    path("M-2 -30L4 -6L23 -2L4 3L0 31L-5 3L-25 1L-5 -6Z", c),
  );
const word = (ink, b) =>
  strokes
    .map((glyph, i) =>
      g(
        "translate(" +
          ((i % 2) * 110 + Math.floor(i / 2) * 36) +
          " " +
          (Math.floor(i / 2) * 103 - (i % 2) * 5) +
          ")",
        glyph.map((d) => path(d, ink(i), b, ink(i))).join(""),
      ),
    )
    .join("");
const title = g(
  "translate(62 68) rotate(-7 126 110) skewX(-9) scale(1.59)",
  g("translate(-3 8)", word(() => white, 16) + word(() => black, 12)) +
    word(() => white, 15) +
    word(() => black, 10) +
    g(
      "translate(-2 5)",
      word(() => pink, 3),
    ) +
    word(() => black, 3.5) +
    word((i) => (i < 2 ? lime : white), 0),
);
await art(
  "brand",
  508,
  428,
  path(
    "M35 303L128 125L90 120L352 19L298 89L491 45L384 210L470 220L313 353L16 381L94 285Z",
    pink,
    6,
  ) +
    title +
    path(
      "M40 415L168 359L163 379L447 312L407 339L502 329L232 403L277 378L94 421L116 399Z",
      blue,
      6,
    ) +
    path("M354 124L432 33L425 63L488 22L416 106L426 78Z", yellow, 5) +
    flash(42, 234, 0.91, white) +
    flash(461, 184, 0.7, white),
  1.6,
);

const ray = path(
  "M3 357L175 260L99 228L202 221L156 111L224 174L277 5L326 142L442 36L435 159L602 70L522 209L614 211L511 292L581 418L451 379L475 563L336 433L281 558L242 411L73 540L159 360Z",
  white,
);
await art(
  "nova",
  620,
  580,
  circle(321, 284, 279, "url(#dots)") +
    ray +
    circle(321, 284, 226, "#ffb72d", 7, white) +
    circle(321, 266, 211, "#ffe851") +
    path(
      "M3 373L111 261L99 292L236 230L70 374L106 321Z M452 189L566 66L557 107L619 71L542 155L549 130Z",
      blue,
      5,
    ) +
    path(
      "M351 519L529 342L514 393L612 325L469 474L486 430Z M67 179L31 101L69 110L50 42L127 163L79 137Z",
      pink,
      5,
    ) +
    flash(85, 414, 1.2, white) +
    flash(570, 255, 0.8, white) +
    flash(506, 62, 0.8, white),
  1,
);
await art(
  "wake",
  320,
  116,
  path("M1 64Q103 20 306 45L266 78L84 112L126 85L38 89L134 54Z", pink) +
    path("M0 78L177 21L130 47L294 9L228 61L85 87L127 60Z", blue) +
    path("M48 92L205 35L182 55L309 24L147 99L188 68Z", lime) +
    path(
      "M24 42Q148 -5 314 11L189 17L229 11Z M88 107L207 67L185 85L304 38L157 109L177 83Z",
      white,
    ),
  1,
);
for (const [name, col] of [
  ["outfit", blue],
  ["terrain", lime],
]) {
  await art(
    name,
    238,
    76,
    path("M17 10L235 7L219 72H3Z", black, 4) +
      path("M17 5L233 3L216 63L3 65Z", col, 4) +
      path("M20 9L165 7L30 12L14 43Z", white) +
      path("M200 23L212 34L196 46H189L203 34L193 23Z", black),
  );
}
await art(
  "score",
  184,
  116,
  path(
    "M8 25L0 22L28 7L127 5L95 10L178 4L168 15H183L175 52L182 50L171 92L182 90L164 109L49 111L73 106L6 111L14 93H1L8 75L0 78Z",
    black,
  ) +
    path("M20 58L169 53L162 56L18 60Z", pink) +
    path("M95 112L170 104L162 111Z", blue),
);
for (const i of [0, 1])
  await art(
    "life" + i,
    30,
    28,
    path(
      "M2 15L17 1L28 13L13 27Z",
      i ? lime : "#624578",
      1,
      i ? lime : "#a186b6",
    ) + (i ? path("M6 16L17 3L18 7Z", white) : ""),
  );
await art(
  "rail",
  832,
  120,
  path("M19 7H803L828 26L812 99L789 117H3L9 88L4 79Z", black, 4) +
    path("M21 5H192L190 12H811L819 18L805 91L789 104H4Z", blue, 4) +
    path("M26 4H178L164 72H13Z", lime, 3) +
    path("M12 68H168L156 103H6Z", black, 2) +
    path("M175 18H812L797 95H170Z", plum, 4) +
    path("M194 26H800L789 86H192Z", black) +
    path("M260 54H783V56H260Z", "#643573") +
    repeat(26, (i) =>
      g(
        "translate(" + (258 + i * 20) + " 0)",
        path("M0 33V41M0 71V78", "none", 1.5, "#61366e"),
      ),
    ) +
    path("M668 8H810L819 16H653Z M804 90L792 105H569L631 99H785Z", pink) +
    repeat(3, (i) =>
      g("translate(" + (745 + i * 16) + " 0)", path("M4 6H13L5 17H-4Z", white)),
    ),
);
await art(
  "bull",
  108,
  112,
  circle(54, 56, 50, black, 3) +
    circle(54, 56, 46, "none", 6, lime) +
    circle(54, 56, 38, "none", 2, pink) +
    path("M41 2H67L54 19Z M41 110H67L54 93Z", white, 2) +
    path("M1 49L14 56L1 63Z M107 49L94 56L107 63Z", blue, 2),
);
for (const [name, col, edge] of [
  ["perfect", lime, pink],
  ["combo", "#c41161", blue],
  ["pause", plum, blue],
  ["section", black, blue],
  ["fork", white, lime],
]) {
  await art(
    name,
    200,
    54,
    path("M15 6L198 4L185 48L7 52Z", edge, 3) +
      path("M12 4L195 2L182 45L3 48Z", col, 3) +
      path("M16 7H48L14 10Z M161 41L180 37L179 40Z", edge),
  );
}
// Dusk uses the same distant silhouettes with a warm, sunlit horizon.
const sunset =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="620"><defs><linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#593586"/><stop offset=".32" stop-color="#bd6fc1"/><stop offset=".45" stop-color="#ff9c76"/><stop offset=".54" stop-color="#ffdb89"/><stop offset=".72" stop-color="#9a729f"/><stop offset="1" stop-color="#543475"/></linearGradient></defs><rect width="12" height="620" fill="url(#sky)"/></svg>';
await sharp(Buffer.from(sunset))
  .png()
  .toFile(dir + "pop-dusk.png");
