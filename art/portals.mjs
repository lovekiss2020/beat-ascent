// Gravity relay, drawn in the same flat inks as the playable ruins.
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");
const root = process.env.P || process.cwd();
const ink = "#102f2d",
  dark = "#23463f",
  paper = "#fff7d8",
  leaf = "#91bc39",
  acid = "#d9e742";
const path = (d, f, s = ink, n = 2) =>
  '<path d="' +
  d +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  n +
  '"/>';
const ell = (x, y, a, b, f, s = ink, n = 2) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  a +
  '" ry="' +
  b +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  n +
  '"/>';
const group = (x, y, theta, body) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") rotate(" +
  theta +
  ')">' +
  body +
  "</g>";
const rep = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
async function save(id, w, h, svg) {
  const data =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    2 * w +
    '" height="' +
    2 * h +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '"><g stroke-linecap="round" stroke-linejoin="round">' +
    svg +
    "</g></svg>";
  await sharp(Buffer.from(data))
    .png({ palette: true, colours: 96 })
    .toFile(root + "/assets/sprites/portal-" + id + ".png");
}
const bolt = (x, y) => ell(x, y, 3, 3, paper, ink, 1.5);
const twig =
  path("M0 0Q-13 -1 -13 -12Q-2 -13 0 0Z", leaf) +
  path("M0 0Q1 -17 14 -16Q12 -3 0 0Z", acid);
const chevron = (x, y, c) =>
  group(x, y, 0, path("M-16 4L0 -9L16 4V13L0 1L-16 13Z", c, ink, 2.5));
for (const [id, c, shade, glow] of [
  ["a", "#2ff3dc", "#117d83", "#c0fff1"],
  ["b", "#ffcd32", "#d14d20", "#ff7b23"],
]) {
  // A glass opening with a wide clear centre and a broken brass outer ring.
  const ring =
    ell(52, 108, 42, 104, shade, ink, 4) +
    ell(52, 108, 40, 102, c, shade, 1) +
    ell(52, 108, 33, 95, shade, ink, 2) +
    ell(52, 108, 30, 90, "none", paper, 2) +
    path(
      "M32 35Q-2 129 42 188Q16 124 32 35Z M72 181Q106 87 62 28Q88 92 72 181Z",
      glow,
      "none",
      0,
    ) +
    path("M14 92Q20 29 41 13M90 124Q84 187 63 203", "none", paper, 3) +
    rep(2, (i) =>
      group(
        52,
        108,
        i * 180,
        path("M-34 -107H34L29 -96L16 -91H-16L-29 -96Z", dark) +
          path("M-19 -106H19L12 -98H-12Z", c, ink, 1.5) +
          bolt(-25, -102) +
          bolt(25, -102) +
          path("M-40 -42L-34 -36L-38 -7L-46 2L-49 -5L-45 -36Z", dark) +
          path("M-42 -35L-39 -32L-42 -12L-46 -8Z", c, "none", 0),
      ),
    );
  await save("gate-" + id, 104, 216, ring);
  await save(
    "sign-" + id,
    48,
    64,
    group(
      24,
      32,
      id === "b" ? 180 : 0,
      chevron(0, -14, paper) + chevron(0, 3, c) + chevron(0, 20, c),
    ),
  );
  await save(
    "wave-" + id,
    118,
    224,
    ell(59, 112, 56, 109, "none", shade, 3) +
      ell(59, 112, 53, 106, "none", c, 3) +
      path("M13 70Q15 41 35 26M105 154Q103 183 83 198", "none", paper, 4),
  );
  await save(
    "spark-" + id,
    24,
    34,
    path("M12 1L15 13L23 17L15 21L12 33L9 21L1 17L9 13Z", c, ink, 1.6) +
      ell(12, 17, 2, 4, paper, "none", 0),
  );
}
// The underside is exactly the last row, so the courier's soles meet the rail.
await save(
  "rail",
  480,
  60,
  path(
    "M3 30L16 20H53L67 12H129L140 20H180L193 15H231L236 21H321L333 12H392L401 18H449L476 29V54H3Z",
    "#899579",
    ink,
    3,
  ) +
    path("M6 33H473V50H6Z", dark) +
    path("M6 46H473V59H6Z", leaf) +
    path("M6 54H473V59H6Z", acid, ink, 1.6) +
    rep(7, (i) =>
      group(
        17 + 65 * i,
        0,
        0,
        path("M0 33L8 25H48L55 34L50 44H3Z", "#546751") +
          bolt(8, 35) +
          bolt(45, 35) +
          path(
            "M15 34H36V39H15Z",
            i < 3 ? "#54e3bf" : i > 3 ? "#ffb848" : paper,
            ink,
            1,
          ),
      ),
    ) +
    rep(4, (i) => group([59, 175, 312, 426][i], 23, i % 2 ? 14 : -21, twig)) +
    path("M111 16L101 23L105 28M370 14L355 24L362 31", "none", ink, 2),
);
await save(
  "pulse",
  60,
  16,
  path("M2 9L10 2H58L50 14H2Z", paper, ink, 2) +
    path("M13 5H50L46 10H9Z", "#66f1c3", "none", 0),
);
