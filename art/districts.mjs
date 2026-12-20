// Separate, tileable spot-colour plates. The 960-unit repeat is 1440 game pixels.
import { slope } from "../game/slopes.ts";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
const dir = join(process.env.P || process.cwd(), "assets/sprites");
await mkdir(dir, { recursive: true });
const ink = "#180e2e",
  paper = "#fff6da",
  lime = "#e6ff00",
  mint = "#49ffeb";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, f, s = "none", w = 1) =>
  `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const line = (d, s, w = 1) => path(d, "none", s, w);
const rect = (x, y, w, h, f) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const circ = (x, y, r, f) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const group = (x, y, art, k = 1, rot = 0, opacity = 1) =>
  `<g opacity="${opacity}" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${art}</g>`;
const grad = (a, b) =>
  `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
async function save(id, w, h, art, defs = "", ratio = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * ratio)}" height="${Math.round(h * ratio)}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>${defs}<pattern id="dot" width="5" height="5" patternUnits="userSpaceOnUse">${circ(2, 2, 1.1, ink)}</pattern></defs><g stroke-linejoin="round">${art}</g></svg>`;
  await sharp(Buffer.from(svg))
    .png(
      id.endsWith("-sky")
        ? { compressionLevel: 9 }
        : { palette: true, colours: 64, dither: 0, compressionLevel: 9 },
    )
    .toFile(join(dir, id + ".png"));
}
const cut = (w, h, c) =>
  path(`M15 2H${w - 3}L${w - 16} ${h - 3}H2Z`, c, ink, 4);
await save(
  "ui-market",
  189,
  68,
  cut(189, 68, lime) +
    path("M35 26H63L66 49H31Z", ink) +
    line("M41 30V24A8 8 0 1 1 57 24V30", ink, 4) +
    path("M50 29L41 39H48L46 47L56 35H50Z", lime) +
    path("M150 24L159 34L149 45H156L167 34L157 24Z", ink),
  "",
  1.5,
);
await save(
  "ui-shop-sheet",
  566,
  720,
  path("M0 0H558L519 720H0Z", ink) +
    path("M536 0H548L509 720H497Z", "#fe287d") +
    path("M558 0H563L525 720H520Z", mint) +
    path("M0 0H335L102 102H0ZM0 720V640L390 720Z", "#301748") +
    many(12, (i) =>
      path(`M${i * 16} 712l6 -10h10l-6 10Z`, i % 3 ? mint : lime),
    ),
);
await save(
  "ui-shop-wallet",
  487,
  68,
  cut(487, 68, ink) +
    line("M23 5H182M315 63H458", mint, 3) +
    line("M169 17L161 52M323 17L315 52", "#634477", 2),
);
await save(
  "ui-shop-bill",
  679,
  178,
  path("M19 4H675L652 174H2Z", ink, ink, 3) +
    path("M23 3H286L273 10H20Z", mint) +
    path("M638 3H670L649 175H629L640 147Z", "#f6277f") +
    line("M36 65H626", "#543b6d", 2) +
    many(6, (i) => path(`M${510 + i * 17} 157l7 -9h10l-7 9Z`, lime)),
);
const palettes = {
  sunset: ["#ff6074", "#ffdf81", "#cd496d", "#692a61", "#fff6aa", "#ff9743"],
  synth: ["#302872", "#d378ff", "#712eae", "#321862", "#6fffe8", "#cf4cff"],
  bass: ["#32204e", "#ff9663", "#a73367", "#411d45", "#ffed60", "#ffa520"],
  tide: ["#51e4e6", "#1755b0", "#1464a3", "#153978", "#a4fff4", "#27d6de"],
  blaze: ["#741744", "#ff9960", "#be2f3d", "#481333", "#ffdc54", "#ff5325"],
  maple: ["#ff9d8f", "#ffe4ad", "#ec6d55", "#782949", "#fff5cb", "#db414f"],
  bloom: ["#5cc6ec", "#fff7ae", "#76b97b", "#226865", "#ffeb44", "#ffc939"],
};
const fan = (n, art) => many(n, (i) => group(0, 0, art, 1, (360 * i) / n));
const twinkle = (x, y, r, c) =>
  group(x, y, path("M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z", c), r);
function drawing(id, [top, base, mid, dark, light, accent]) {
  const city = many(34, (i) => {
    const h = 35 + ((i * 71) % 87);
    return group(
      i * 29,
      360 - h,
      rect(0, 0, 30, h, mid) +
        rect(6, -9, 13, 13, mid) +
        many(4, (j) => rect(4, 6 + j * 9, 14, 2, base)),
      1,
      0,
      0.63,
    );
  });
  const disc =
    circ(0, 0, 74, light) +
    group(0, 0, circ(0, 0, 79, "url(#dot)"), 1, 0, 0.12);
  const dots = many(42, (i) =>
    twinkle((i * 293) % 953, (i * 71) % 188, 0.18 + (i % 5) * 0.108, light),
  );
  const hills =
    path(
      "M0 300L90 242L169 271L265 195L347 259L421 222L575 309L742 194L896 273L960 300V360H0Z",
      mid,
    ) +
    path("M0 320L132 280L314 346L498 263L686 306L788 275L960 320V360H0Z", dark);
  const palm =
    path("M-8 0Q-11 -75 5 -134Q-3 -76 10 0Z", dark) +
    many(7, (i) =>
      group(
        4,
        -132,
        path("M0 0Q24 -36 66 2L44 -5L49 1L31 -5L35 0L14 -2Z", dark),
        1,
        i * 37 - 110,
      ),
    );
  const box =
    rect(-42, -147, 84, 147, dark) +
    rect(-37, -141, 74, 136, mid) +
    many(2, (i) =>
      group(
        0,
        -39 - 69 * i,
        circ(0, 0, 33, dark) +
          circ(0, 0, 27, accent) +
          circ(0, 0, 24, dark) +
          circ(0, 0, 17, mid) +
          circ(0, 0, 12, dark) +
          circ(0, 0, 5, light),
      ),
    );
  const ray =
    path(
      "M-94 -27Q-54 -24 -17 -7L-11 -23L-4 -12H5L12 -23L16 -7Q49 -23 94 -27Q68 -11 53 17Q20 10 3 25Q-19 13 -49 18Q-70 -11 -94 -27Z",
      dark,
    ) +
    path("M-75 -20L-16 0L-44 8ZM74 -20L44 8L15 0Z", mid) +
    line("M1 18Q-5 48 39 58T57 94", dark, 3) +
    circ(-8, -2, 2, light) +
    circ(8, -2, 2, light);
  const gate =
    rect(-56, -130, 12, 130, dark) +
    rect(44, -130, 12, 130, dark) +
    rect(-72, -107, 144, 9, dark) +
    rect(-12, -129, 24, 35, accent) +
    path("M-89 -144Q0 -125 89 -144L76 -125H-76Z", dark) +
    line("M-49 -99Q0 -62 49 -99", dark, 2) +
    many(5, (i) =>
      rect(-33 + i * 16, -85 + 5 * Math.sin((Math.PI * i) / 4), 4, 12, light),
    );
  const flower =
    fan(14, path("M0 -12Q-11 -26 0 -37Q11 -26 0 -12Z", light, accent, 1.4)) +
    circ(0, 0, 17, dark) +
    circ(0, 0, 11, "url(#dot)");
  const mill =
    path("M-38 0L-24 -120H24L38 0Z", paper, dark, 3) +
    path("M-35 -119L0 -158L35 -119Z", mid, dark, 3) +
    rect(-7, -53, 14, 25, dark) +
    group(
      0,
      -112,
      fan(4, path("M-3 -5L-14 -83H5L4 -5Z", light, dark, 3)) +
        circ(0, 0, 11, dark),
      1,
      31,
    );
  const volcano =
    path(
      "M-195 0L-88 -85L-41 -166L-21 -151L-8 -158L21 -147L39 -161L90 -88L195 0Z",
      dark,
    ) +
    path(
      "M-41 -165L-21 -151L-8 -158L21 -147L39 -161L61 -126L26 -137L62 -68L7 -128L-11 -51L-19 -119L-80 -67Z",
      accent,
    ) +
    line("M-35 -156L-91 -56L-128 -31M19 -136L50 -98L67 -94L87 -44", light, 3) +
    many(16, (i) =>
      group(
        ((i * 53) % 150) - 75,
        -170 - ((i * 71) % 81),
        path("M-3 0L0 -13L3 0Z", light),
        0.5 + (i % 3) * 0.3,
        i * 35,
      ),
    );
  const eq = many(
    24,
    (i) =>
      rect(i * 18 - 216, -((i * 37) % 140), 13, 140, mid) +
      rect(i * 18 - 216, -((i * 37) % 140) - 6, 13, 3, light),
  );
  const star =
    group(0, 0, disc, 0.8) +
    group(
      0,
      0,
      '<ellipse rx="110" ry="15" fill="none" stroke="' +
        light +
        '" stroke-width="6"/>',
      1,
      -24,
    );
  const stamp = {
    sunset: palm,
    synth: star,
    bass: box,
    tide: ray,
    blaze: volcano,
    maple: gate,
    bloom: mill,
  }[id];
  let far = dots,
    near = "",
    icon = "";
  switch (id) {
    case "sunset":
      far +=
        group(
          715,
          166,
          disc + many(6, (i) => rect(-76, i * 12, 152, 2 + i, base)),
          1.28,
        ) + city;
      near +=
        many(7, (i) =>
          group(70 + i * 138, 184, palm, 0.72 + (i % 3) * 0.19, i % 2 ? 8 : -5),
        ) +
        line("M0 160H960", light, 3) +
        many(45, (i) =>
          rect((i * 37) % 940, 164 + ((i * 27) % 35), 21, 2, light),
        );
      break;
    case "synth":
      far +=
        group(683, 128, star, 1.18) +
        group(269, 275, eq) +
        group(743, 275, eq) +
        city;
      near += many(7, (i) =>
        group(
          55 + i * 143,
          195,
          rect(-14, -101, 28, 110, dark) +
            path("M-3 -95V-180H3V-95Z", dark) +
            circ(0, -153, 8, light) +
            many(3, (j) =>
              line(
                `M-18 ${-153 - j * 9}Q0 ${-181 - j * 9} 18 ${-153 - j * 9}`,
                light,
                3,
              ),
            ),
          0.55 + (i % 3) * 0.2,
        ),
      );
      break;
    case "bass":
      far +=
        group(700, 157, disc + fan(20, rect(-4, -101, 8, 19, light))) +
        city +
        group(257, 300, eq);
      near += many(8, (i) =>
        group(
          63 + i * 120,
          197,
          box,
          0.7 + ((i * 7) % 5) * 0.14,
          i % 2 ? 6 : -4,
        ),
      );
      break;
    case "tide":
      far +=
        many(11, (i) =>
          path(`M${i * 103} 0l-164 335 41 0 161 -335Z`, "#ffffff19"),
        ) +
        many(6, (i) =>
          group(
            95 + i * 150,
            85 + ((i * 61) % 155),
            ray,
            0.4 + (i % 3) * 0.31,
            -13,
            0.75,
          ),
        ) +
        many(49, (i) =>
          circ((i * 373) % 960, (i * 53) % 330, 2 + (i % 7), light + "63"),
        );
      near += many(22, (i) =>
        group(
          i * 44,
          199,
          line(
            "M0 0Q12 -42 1 -75T8 -134M4 -43Q-25 -60 -22 -90M2 -71Q35 -82 26 -113",
            dark,
            9,
          ) +
            circ(8, -134, 7, light) +
            circ(-22, -90, 4, light),
          0.4 + (i % 5) * 0.22,
        ),
      );
      break;
    case "blaze":
      far +=
        group(729, 148, disc, 1.16) +
        hills +
        group(697, 304, volcano, 1.07) +
        group(232, 306, volcano, 0.82);
      near += many(15, (i) =>
        group(
          32 + i * 65,
          204,
          path("M-36 0L-32 -123L-8 -138L33 -119L35 0Z", dark) +
            path("M-27 -115L-8 -131L22 -118L-4 -109L-10 -47L-13 -101Z", accent),
          0.51 + ((i * 13) % 6) * 0.13,
        ),
      );
      break;
    case "maple":
      far +=
        group(712, 157, disc, 1.12) +
        hills +
        group(700, 271, gate, 1.19) +
        group(277, 278, gate, 0.87);
      near +=
        many(8, (i) =>
          group(
            60 + i * 121,
            209,
            path("M-9 0L-3 -107L6 -112L9 0Z", dark) +
              many(7, (j) =>
                circ(
                  Math.sin(j * 4) * 47,
                  -106 + Math.cos(j) * 23,
                  32,
                  j % 2 ? accent : mid,
                ),
              ),
            0.57 + (i % 3) * 0.24,
          ),
        ) +
        many(23, (i) =>
          group(
            (i * 133) % 960,
            17 + ((i * 47) % 146),
            path(
              "M0 0L-16 -6L-10 -8L-13 -18L-5 -14L0 -24L4 -13L14 -17L10 -8L15 -6Z",
              accent,
            ),
            0.6,
            i * 67,
          ),
        );
      break;
    case "bloom":
      far +=
        group(661, 130, disc, 0.85) +
        many(8, (i) =>
          group(
            i * 152,
            35 + ((i * 29) % 90),
            circ(1, 0, 16, paper) +
              circ(34, -9, 25, paper) +
              rect(0, -5, 81, 21, paper),
          ),
        ) +
        hills +
        group(730, 285, mill, 1.14) +
        group(175, 282, mill, 0.79);
      near += many(20, (i) =>
        group(
          27 + i * 48,
          194,
          rect(-4, -105, 8, 110, dark) +
            path("M0 -33Q-28 -26 -36 -62Q-14 -65 0 -33Z", mid) +
            group(0, -111, flower),
          0.51 + ((i * 7) % 5) * 0.17,
          i % 2 ? 8 : -9,
        ),
      );
      break;
  }
  icon =
    group(52, 46, disc, 0.48) +
    group(
      50,
      id === "tide" || id === "synth" ? 41 : 91,
      stamp,
      id === "blaze"
        ? 0.35
        : id === "synth"
          ? 0.42
          : id === "tide"
            ? 0.52
            : 0.51,
    );
  return { far, near: near + rect(0, 190, 960, 38, dark), icon };
}
// Use exactly the same ramp contour as the simulation. Different tempi have different run-ups.
const ramps = new Map();
const levels = JSON.parse(
  await readFile(join(dir, "../../game/levels/playable.json"), "utf8"),
);
for (const { pool, order } of levels) {
  const route = order[0].map((i) => pool[i]);
  ramps.set("rise" + route[0].x, route);
  if (route[2].type === "slide") ramps.set("chute", route);
}
for (const [id, c, symbol] of [
  [
    "fresh",
    paper,
    path("M24 8L28 20L40 24L28 28L24 40L20 28L8 24L20 20Z", ink),
  ],
  ["seen", "#ffc541", path("M16 11H21V16H36L30 22L36 28H21V37H16Z", ink)],
  ["done", mint, line("M11 23L21 33L37 14", ink, 6)],
]) {
  await save(
    "ui-path-" + id,
    48,
    48,
    circ(24, 24, 23, ink) + circ(24, 24, 19, c) + symbol,
    "",
    1.5,
  );
}
// Each surface has its own silhouette below the shared collision edge.
function insignia(id, dark, light, accent) {
  const ring = (r) => circ(0, 0, r, ink) + circ(0, 0, r - 3, light);
  switch (id) {
    case "sunset":
      return (
        ring(22) +
        many(4, (i) => rect(-22, i * 4, 44, 2, ink)) +
        path("M-25 11Q-16 6 -5 13T26 7L15 20H-15Z", accent, ink, 2)
      );
    case "synth":
      return (
        line("M-30 2H-15L-8 -17L0 19L9 -10L16 2H30", ink, 10) +
        line("M-30 2H-15L-8 -17L0 19L9 -10L16 2H30", light, 4)
      );
    case "bass":
      return (
        ring(22) +
        circ(0, 0, 15, dark) +
        circ(0, 0, 10, ink) +
        circ(0, 0, 6, accent) +
        circ(-2, -2, 2, light)
      );
    case "tide":
      return (
        path(
          "M-36 -12Q-20 -12 0 -5Q20 -12 36 -12L16 7L6 10L1 20L-6 10L-16 7Z",
          light,
          ink,
          3,
        ) + path("M-21 -6L-8 3L-2 1L6 4L22 -6L0 -1Z", dark)
      );
    case "blaze":
      return (
        path(
          "M-2 23Q-25 19 -17 -9L-9 -3L-5 -24L8 -8L13 -15Q30 18 -2 23Z",
          light,
          ink,
          3,
        ) + path("M-8 19L-5 -1L0 6L6 -7L10 14L1 21Z", accent)
      );
    case "maple":
      return (
        path(
          "M0 -24L7 -10L17 -16L14 -4L26 -5L16 7L22 11L3 14L0 22L-3 14L-22 11L-16 7L-26 -5L-14 -4L-17 -16L-7 -10Z",
          light,
          ink,
          2.5,
        ) + line("M0 14V-11M0 7L11 -2M0 7L-11 -2", dark, 2)
      );
    case "bloom":
      return (
        fan(10, path("M0 -4Q-13 -18 0 -24Q13 -18 0 -4Z", light, ink, 2)) +
        circ(0, 0, 10, ink) +
        circ(0, 0, 6, dark)
      );
    case "dusk":
      return ring(21) + circ(7, -5, 16, ink) + twinkle(11, -8, 1, light);
  }
}
async function structure(key, seal, dark, light, accent) {
  const rim = (width, y = 2) =>
    rect(0, y, width, 12, ink) + rect(3, y + 3, width - 6, 6, light);
  const rod = (d) => line(d, ink, 13) + line(d, accent, 6);
  const beam = "M5 12L88 77H212L295 12M86 10L147 76L203 9";
  await save(
    key + "truss",
    300,
    110,
    rod(beam) +
      rect(3, 3, 294, 17, ink) +
      rect(75, 65, 150, 23, dark) +
      rect(81, 69, 138, 5, light) +
      group(150, 65, seal, 0.91),
  );
  const pillars = many(2, (i) =>
    group(
      10 + i * 264,
      0,
      rect(0, 0, 36, 324, ink) +
        rect(6, 0, 24, 324, dark) +
        rect(10, 0, 5, 324, accent) +
        many(4, (j) => rect(-6, j * 85 + 27, 48, 9, ink)),
    ),
  );
  await save(
    key + "arch",
    320,
    324,
    pillars +
      path("M1 0H319V132H271Q160 -30 49 132H1Z", dark, ink, 5) +
      line("M44 120Q160 -49 276 120", accent, 6) +
      rect(0, 8, 320, 12, ink) +
      group(160, 35, seal, 1.12),
  );
  await save(
    key + "board",
    72,
    35,
    path("M2 7H70V23L54 31L38 24L26 33L3 25Z", accent, ink, 3) +
      rim(72) +
      line("M46 13L31 21L41 28", dark, 3),
  );
  await save(
    key + "step",
    104,
    36,
    path("M2 6H102L96 31H8Z", dark, ink, 3) +
      many(5, (i) =>
        path("M" + (10 + i * 17) + " 26l7 -11h10l-7 11Z", accent),
      ) +
      rim(104),
  );
  await save(
    key + "grip",
    23,
    454,
    rect(0, 0, 23, 454, ink) +
      rect(4, 0, 15, 454, accent) +
      many(13, (i) =>
        path("M4 " + (i * 35 + 4) + "l15 -8v16l-15 8Z", light, ink, 2),
      ),
  );
  await save(
    key + "lift",
    230,
    72,
    path("M3 4H227L217 39L181 66H49L13 39Z", dark, ink, 4) +
      rect(16, 20, 198, 16, accent) +
      many(5, (i) => rect(62 + i * 23, 47, 15, 6, light)) +
      group(115, 32, seal, 0.83) +
      rim(230),
  );
  await save(
    key + "pad",
    104,
    45,
    rod("M9 14L23 32L38 14L52 32L67 14L80 32L95 14") +
      rect(3, 31, 98, 12, ink) +
      rect(10, 34, 84, 5, accent) +
      rim(104, 4),
  );
}
for (const [id, pal] of Object.entries({
  ...palettes,
  dusk: ["#7036af", "#ffae88", "#bd65e6", "#3e265b", "#ffecaf", "#ac75ef"],
})) {
  const [top, base, , dark, light, accent] = pal;
  const key = id === "dusk" ? "dusk-" : "zone-" + id + "-";
  const seal = insignia(id, dark, light, accent);
  if (id !== "dusk") {
    const { far, near, icon } = drawing(id, pal);
    await save(
      key + "sky",
      4,
      512,
      rect(0, 0, 4, 512, "url(#sky)"),
      grad(top, base),
    );
    await save(key + "far", 960, 360, far);
    await save(key + "near", 960, 224, near);
    await save(
      "ui-map-" + id,
      100,
      92,
      rect(0, 0, 100, 92, "url(#sky)") + icon,
      grad(top, base),
      1.3,
    );
    await structure(key, seal, dark, light, accent);
    const frame =
      rect(0, 0, 180, 310, ink) +
      rect(5, 0, 170, 310, dark) +
      many(5, (i) =>
        group(
          14,
          9 + i * 61,
          rect(0, 0, 152, 49, ink) +
            many(
              4,
              (j) =>
                rect(6 + j * 37, 4, 29, 41, dark) +
                rect(6 + j * 37, 4, 29, 6, j === i % 4 ? accent : pal[2]),
            ) +
            path("M3 45L52 4H62L16 45Z", "url(#dot)"),
        ),
      );
    await save(
      key + "tower",
      180,
      310,
      frame + group(90, 84, seal, 1.6, 0, 0.8),
    );
  }
  for (const [name, route] of ramps) {
    const slide = name === "chute",
      from = slide ? route[1].x + 50 : -42,
      to = slide ? route[3].x + 50 : route[0].x + 55,
      width = to - from;
    const h = (x) => 45 + slope({ route }, from + x).dy + (slide ? 74 : 0);
    const n = Math.ceil(width / 6);
    const edge = many(n + 1, (i) => {
      const x = (width * i) / n;
      return (i ? "L" : "M") + x.toFixed(2) + " " + h(x).toFixed(2);
    });
    const band = (offset, color, weight) =>
      group(0, offset, line(edge, color, weight));
    const art =
      path(edge + "V260H0Z", dark, ink, 5) +
      band(43, ink, 74) +
      band(43, accent, 63) +
      band(49, "url(#dot)", 46) +
      band(6, ink, 14) +
      band(6, light, 8) +
      many(Math.floor(width / 99), (i) => {
        const x = i * 99 + 39;
        return group(x, h(x) + 43, seal, 1, slope({ route }, from + x).deg);
      }) +
      many(3, (i) => line("M0 " + (222 + i * 15) + "H" + width, ink, 4));
    await save(key + name, width, 260, art, "", 0.58);
  }
  // The walkable rim is always at 40/142, as in the original track.
  for (let j = 0; j < 3; j++) {
    const plate =
      path("M2 43H338L327 88L283 96L264 112H72L58 98L15 90Z", dark, ink, 4) +
      path("M17 57H323L315 79L279 86L258 101H83L55 84H22Z", accent, ink, 3) +
      path("M21 63H275L217 97H83L62 82H26Z", "url(#dot)") +
      many(3, (i) => group(109 + 61 * i, 78, seal, i === 1 ? 1 : 0.72)) +
      group(
        170,
        113,
        {
          sunset: line("M-97 0Q-77 28 -56 0T-14 0T28 0T70 0T112 0", dark, 5),
          synth: many(15, (i) =>
            rect(i * 12 - 88, -4, 7, 7 + ((i * 7) % 23), i % 2 ? dark : accent),
          ),
          bass: group(-92, -3, seal, 0.9) + group(92, -3, seal, 0.9),
          tide: many(6, (i) =>
            group(
              -84 + i * 32,
              -7,
              line("M0 0Q-15 11 3 24", dark, 5) + circ(3, 24, 4, light),
            ),
          ),
          blaze: many(11, (i) =>
            path("M" + (i * 19 - 104) + " -6l8 26 11 -26Z", accent, ink, 2),
          ),
          maple:
            line("M-95 -5Q0 28 95 -5", ink, 3) +
            many(3, (i) => group((i - 1) * 72, i === 1 ? 14 : 5, seal, 0.55)),
          bloom: many(8, (i) =>
            group(
              -91 + i * 26,
              -2,
              path("M0 0Q0 18 17 21Q17 4 0 0Z", dark, ink, 2),
            ),
          ),
          dusk: many(5, (i) => twinkle(-74 + i * 37, 9, 1, light)),
        }[id],
      ) +
      many(2, (i) => circ(39 + i * 259, 71, 6, ink)) +
      rect(1, 40, 338, 14, ink) +
      rect(4, 43, 332, 8, light) +
      many(4, (i) => path(`M${16 + j * 108 + 13 * i} 51l5 -8h6l-5 8Z`, ink));
    await save(key + "slabs" + j, 340, 142, plate);
  }
}
for (const [key, sky, land, accent] of [
  ["metro", "#ff87be", "#8c3469", "#52ffec"],
  ["green", "#74dcbb", "#166361", "#ccff55"],
  ["dusk", "#a085f1", "#54377c", "#ff9e79"],
]) {
  const towers = many(6, (i) =>
    rect(i * 18, 43 + ((i * 23) % 35), 17, 53, land),
  );
  const mark =
    key === "metro"
      ? line("M0 32H100M18 33V86M80 33V87", ink, 6) +
        group(
          49,
          29,
          rect(-29, -14, 59, 28, accent) +
            many(4, (j) => rect(-25 + j * 14, -9, 9, 12, ink)),
          1,
          -10,
        )
      : many(3, (i) => circ(i * 41 + 5, 60 + (i % 2) * 18, 17, accent));
  await save(
    "ui-map-" + key,
    100,
    92,
    rect(0, 0, 100, 92, sky) + circ(63, 32, 25, paper) + towers + mark,
  );
}
