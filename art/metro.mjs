// Spot-colour plates for the Pink Line. Coordinates are in stage pixels, with
// separate sheets for parallax and for the carriage hanging from the cables.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const output = join(process.env.P || process.cwd(), "assets", "sprites");
await mkdir(output, { recursive: true });
const many = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const path = (d, f, s = "none", w = 1) =>
  `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const line = (d, s, w = 1) => path(d, "none", s, w);
const box = (x, y, w, h, f, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const group = (x, y, data, extra = "") =>
  `<g transform="translate(${x} ${y}) ${extra}">${data}</g>`;
const grad = (id, stops) =>
  `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="100%">${stops.map(([level, color, a = 1]) => `<stop offset="${level}%" stop-color="${color}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const dots = (id, color, step, r) =>
  `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${step}" height="${step}">${dot(step * 0.25, step * 0.25, r, color)}${dot(step * 0.75, step * 0.75, r, color)}</pattern>`;
const svg = (w, h, art, defs) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
async function save(name, w, h, art, defs = "", colours = 24) {
  const bytes = await sharp(Buffer.from(svg(w, h, art, defs)))
    .png({
      palette: colours > 0,
      colours: colours || 256,
      effort: 9,
      compressionLevel: 9,
      dither: 0,
    })
    .toFile(join(output, "metro-" + name + ".png"));
  console.log(name, bytes.size);
}

const powder = "#ffd7ad",
  peach = "#ff997e",
  rose = "#fa4480",
  coral = "#f685b4",
  mint = "#91fff2";
await save(
  "glaze",
  8,
  850,
  box(0, 0, 8, 850, "url(#sky)"),
  grad("sky", [
    [0, "#782fc1"],
    [22, "#cf44be"],
    [31, "#ff73bf"],
    [41, "#ff85b7"],
    [52, "#ffafad"],
    [58, "#ff99b0"],
    [69, "#f95ea9"],
    [78, "#da43aa"],
    [100, "#733bb7"],
  ]),
  0,
);
// A windblown screen of Ben-Day dots and tiny floating highlights, printed
// with an offset warm edge. Not a perspective element or a playable surface.
const cloud =
  "M3 108Q95 103 147 80L207 75 237 62 267 61 310 33 360 34 391 17 453 17 469 8 523 2 492 19 560 15 516 38 466 42 386 74 428 78 324 91 274 90 232 87 121 102Z";
await save(
  "haze",
  580,
  124,
  path(cloud, "url(#screen)") +
    path("M78 110L156 98L250 91L179 104ZM351 86L386 79L458 75ZM455 60L532 45L501 55Z", powder) +
    path("M32 115l45 -6 -22 6ZM457 68l60 -9 -19 5Z", rose) +
    path("M259 25l4 11 9 1 -10 4 -4 10 -1 -11 -9 -2 10 -4Z", powder) +
    dot(266, 19, 2, powder),
  dots("screen", "#d03098", 8, 1.5),
  10,
);
const rays =
  "M14 141L297 100L193 119L298 109L257 118L213 125L0 151L71 139ZM85 159L150 147L112 157Z";
await save(
  "halo",
  302,
  250,
  dot(155, 125, 124, "url(#halftone)") +
    path("M52 147A103 103 0 1 1 256 122L249 122L260 134L228 148Z", "#ffec96") +
    path(
      "M65 175l188 -31 -7 16 -166 30ZM88 196L241 168L231 181L98 205ZM112 212L221 190L208 201L124 219ZM141 224L194 213Q169 229 141 224Z",
      "#ffc881",
    ) +
    path(rays, "#fffac2"),
  dots("halftone", "#ffe591", 9, 1.8),
  18,
);

// Exposed steel and concrete floors. Gaps in the silhouette let the pink
// wash or the next band of buildings through, including the hanging rebar.
function building(x, bottom, floors, bays, step, rise, seed, body, trim, light, near) {
  const w = step * bays + 5;
  let top = bottom - rise * floors,
    br = near ? 6 : 4;
  let out = box(0, rise * floors, w, 310, body);
  for (let r = 0; r < floors; r++) {
    const y = r * rise;
    const missing = r === 0 && seed % 3 !== 1 ? Math.min(bays - 1, 1 + (seed % 2)) : 0;
    const left = seed % 2 ? missing * step : 0;
    const right = w - (seed % 2 ? 0 : missing * step);
    out += path(`M${left} ${y}h${right - left}v${br}l-4 1 -2 -2 -4 2H${left + 2}Z`, body);
    for (let b = 0; b <= bays; b++) {
      const i = b * step;
      if (i < left || i >= right) continue;
      const key = r * 19 + seed * 23 + b * 13;
      const broken = b < bays && b > 0 && r < floors - 2 && key % 9 === 1;
      if (broken) out += path(`M${i} ${y + 2}h4v5l-3 4Z`, body);
      else out += box(i, y - 1, br + 1, rise + 2, body);
      if (r === 0 || (r === 1 && left === 0 && seed % 2)) {
        out += box(i + 1, y - ((key % 7) + 4), 1.5, (key % 7) + 5, body);
        if (key % 2) out += box(i + 4, y - (key % 8), 1, key % 8, body);
      }
      if (i + step >= right) continue;
      if (!near && key % 6 === 3)
        out += path(`M${i} ${y + rise}h${step}v-7l-8 -2 -3 4 -4 -2Z`, body);
      if ((key % 8 < 3 && r > 0) || (r === floors - 1 && key % 5 > 0)) {
        out += box(i + br, y + br, step - br, rise - br, body);
        if (key % 2) out += box(i + br + 2, y + br + 1, step - br - 5, 3, trim);
      } else if (key % 5 === 0 || near) {
        out += path(`M${i + br} ${y + br}h${step - br}v${rise - br - 1}h-${step - br}Z`, trim);
        if (key % 3 === 0) out += box(i + br + 1, y + br + 1, step - br - 3, near ? 6 : 3, light);
        if (near && key % 2) out += line(`M${i + step * 0.6} ${y + br}v${rise - br}`, body, 2);
      } else if (key % 6 === 0) out += line(`M${i} ${y + rise}l${step} -${rise - 1}`, body, 2);
    }
    if (r === 0 && seed % 5 === 1) {
      out += box(left + 3, -7, 12, 8, body, 1);
      out += line(`M${left + 10} -7v-20m-6 4h16m-11 -4h5`, body, 2);
      out += dot(left + 10, -28, 2, light);
    }
  }
  return group(x, top, out);
}
function skyline(near) {
  const heights = near
    ? [3, 4, 2, 6, 5, 5, 2, 3, 5, 3, 2, 2, 1, 4, 4, 5, 3, 2]
    : [5, 3, 4, 4, 6, 3, 2, 2, 4, 3, 3, 4, 4, 3, 3, 7, 4, 2, 4, 3, 2, 5, 4, 7, 2];
  const base = near ? 213 : 229;
  const body = near ? "#552882" : "#7a43be",
    trim = near ? "#774294" : "#d066ac";
  let x = -3,
    out = box(-3, base, 1450, 200, body);
  const shell = (x, y, angle, n) =>
    group(
      x,
      y,
      path(
        "M1 33V3H17V0H52V5H62V40H74V88H85V184H0V50H-4V34ZM10 12V27H23V12ZM30 11V27H42V11ZM48 11V31H57V12ZM7 35V53H18V35ZM28 34V49L43 37V34ZM49 41V54H64V41ZM11 61V78H21V61ZM30 58V82H44V58ZM54 62V78L68 68V59Z",
        body,
      ) +
        box(0, 53, 66, 5, body) +
        box(19, 3, 33, 4, body) +
        line("M13 2v-11 M17 3v-6 M53 8v-12 M67 49v-14M70 46v-11", body, 2) +
        many(n, (k) => box(10 + k * 10, 89, 6, 18, trim)) +
        path("M44 6H54V40H66V81H74V140L63 150V87H51V51H44Z", trim) +
        line("M-3 48l22 2 8 13 -1 10M42 3l-6 29 -5 7", body, 2),
      "rotate(" + angle + ")",
    );
  if (!near) out += shell(268, 34, 6, 3) + shell(632, 67, -4, 5) + shell(1163, 81, 3, 3);

  for (let i = 0; x < 1440; i++) {
    const bays = 2 + ((i * 3) % 4),
      step = near ? 23 : 16 + (i % 3) * 2,
      rise = near ? 26 : 22 + (i % 2) * 4;
    const bottom = base + ((i * 13) % 37) - 10;
    out += building(
      x,
      bottom,
      heights[i % heights.length],
      bays,
      step,
      rise,
      i * 13 + 3,
      body,
      trim,
      i % 2 ? "#ffd493" : "#9ff5ef",
      near,
    );
    x += step * bays + 3;
  }
  return out;
}
await save(
  "district",
  1440,
  322,
  `<g mask="url(#fade)">${skyline(false)}</g>`,
  grad("edge", [
    [0, "white"],
    [54, "white", 0.86],
    [83, "white", 0.4],
    [100, "white", 0],
  ]) + '<mask id="fade"><rect width="1440" height="322" fill="url(#edge)"/></mask>',
  156,
);

// The Pink Line viaduct. The gantry is interrupted by two ruined bays;
// subsequent spans share their horizontal datum but not their silhouette.
const steel = "#642b89",
  iron = "#833281",
  lilac = "#d45aa8",
  plum = "#672565",
  edge = "#bc4ca0";
function pier(x, broken) {
  return group(
    x,
    0,
    path(
      "M-53 118H51L43 123Q17 129 15 175L12 180 11 333H-11L-13 179 -16 175Q-17 132 -45 125Z",
      steel,
    ) +
      path("M7 135l10 -5 -5 44 -4 5v149H1V179L5 174Z", lilac) +
      path("M-8 125h19l-4 23 -14 7Z", "url(#pitting)") +
      box(-17, 165, 34, 6, steel) +
      box(-17, 172, 33, 4, iron) +
      box(4, 165, 12, 3, coral) +
      (broken ? path("M-13 192L-5 217 1 218 -5 224 -1 237 -10 232 -12 249Z", edge) : ""),
  );
}
function span(x, w, k) {
  const half = w * 0.5;
  const s = group(
    x,
    0,
    path(
      `M0 101l7 -4 14 2 62 -2 6 2 11 -2 ${w - 100} 0v27h-32l-9 -4 -5 3 -20 -1 -6 5 -14 -5H75l-7 4 -4 -4 -16 1 -5 -3 -9 3 -7 -1 -2 4 -12 -5H0Z`,
      steel,
    ) +
      line(`M2 102h${w - 4}`, lilac, 2.5) +
      many(6, (i) => box((i * w) / 6 + 9, 106, 11, 4, i % 2 ? iron : edge)) +
      path(`M${k % 2 ? 3 : half} 101h28l-4 5 3 6 -12 4 -11 3Z`, "url(#pitting)") +
      path(`M${half - 35} 120l-9 13 8 -4 9 -7Z`, steel) +
      (k % 3 === 1
        ? line(`M${half + 14} 119q0 43 22 3m-9 16v12`, steel, 1.6) + dot(half + 27, 151, 2.5, iron)
        : "") +
      (k % 3 === 2 ? line(`M${half + 19} 120l-6 13 3 4 -7 13v12m3 -20l-3 -6`, iron, 2) : "") +
      many(5, (i) => {
        const u = (i * (w - 20)) / 5,
          missing = (k + i * 3) % 9 === 0;
        return missing
          ? line(`M${u + 6} 99l4 -7 13 -3`, iron, 3)
          : group(
              u,
              0,
              box(2, 78, 4, 23, iron) +
                box(0, 80, (w - 20) / 5 + 7, 3, iron) +
                box(0, 89, (w - 20) / 5 + 7, 3, iron) +
                box(0, 78, (w - 20) / 5 + 7, 1.7, coral),
            );
      }) +
      (k % 2 ? box(w - 26, 91, 32, 9, steel) : ""),
  );
  return s;
}
const substation = (x, y) =>
  group(
    x,
    y,
    path(`M-3 -4H2L4 ${99 - y}H-4Z`, steel) +
      box(-19, 1, 41, 4, steel) +
      box(-21, 13, 42, 3, steel) +
      line("M-15 4L0 23L14 3 M-10 15L1 29 M11 15L1 29", steel, 2) +
      many(3, (i) => line(`M${i * 15 - 15} 1v-5`, steel, 2.5) + dot(i * 15 - 15, -4, 2, steel)) +
      line("M-14 16v16m0 6v9", iron, 1.5) +
      many(4, (i) => dot(-14, 30 + i * 4, 1.9, plum)) +
      dot(0, -6, 2, "#ffe890") +
      box(-3, 39, 7, 4, mint),
  );
const towers = [
  [236, 21],
  [441, 46],
  [645, 54],
  [894, 15],
  [1100, 35],
  [1340, 24],
  [1600, 46],
];
let flyover = "";
for (const [k, x] of [210, 417, 624, 1038, 1245, 1452, 1659].entries()) flyover += pier(x, k % 2);
flyover +=
  span(124, 92, 1) +
  span(210, 207, 3) +
  span(417, 207, 2) +
  span(624, 118, 0) +
  span(864, 176, 1) +
  span(1038, 207, 0) +
  span(1245, 207, 4) +
  span(1452, 207, 2) +
  span(1659, 92, 0);
flyover += path(
  "M743 97l7 5H765L758 110V123L738 117M862 97l-7 -2 -21 18 5 14 30 -6 M123 99l-9 -3 -8 10 4 8 -4 5 21 3M1750 97l17 5 -4 7 8 9 -27 4Z",
  steel,
);
flyover += line(
  "M109 118q10 48 23 1M1730 118q36 52 33 -2M1742 140v19 M743 117l4 16 26 2 16 14 9 -5 M751 96l26 6 38 -1 32 13M731 92l30 4 35 3 41 -4 31 -12",
  steel,
  2,
);
flyover += line(
  "M717 117Q746 206 777 116Q783 149 823 126M867 119q1 58 -32 43l-26 -9M777 120L743 199M753 122l5 18 -7 19 -5 28M819 117Q821 179 862 137L881 110M877 126L860 184M722 120v40l-6 22",
  plum,
  2,
);
flyover += path("M768 121L792 90L807 94L797 109L809 123L792 139Z", "url(#pitting)");
for (const [i, [x, y]] of towers.entries()) {
  if (i > 0 && i !== 3) {
    const [x0, y0] = towers[i - 1];
    const sag = (y + y0) / 2 + 46 + (i % 3) * 12;
    flyover += line(
      `M${x0} ${y0 + 2}Q${(x0 + x) / 2} ${sag} ${x} ${y + 2}M${x0 - 13} ${y0 + 1}Q${(x0 + x) / 2} ${sag + 20} ${x - 13} ${y + 1}`,
      iron,
      1.64,
    );
  }
  flyover += substation(x, y);
}
flyover += line(
  "M640 58q25 24 33 0l9 8 4 32 9 7 M877 18q-59 12 -36 78l-2 35 M897 18 Q1010 82 1094 53 M1644 94q43 0 60 -32l29 35M221 22q-36 23 -31 105",
  iron,
  1.5,
);
await save(
  "flyover",
  1824,
  334,
  '<g mask="url(#erosion)">' + flyover + "</g>",
  grad("fall", [
    [0, "white"],
    [38, "white"],
    [66, "white", 0.64],
    [98, "white", 0],
  ]) +
    '<mask id="erosion"><rect width="1824" height="334" fill="url(#fall)"/></mask>' +
    dots("pitting", coral, 4.7, 1.1),
  144,
);

// The carriage was torn off the track at the coupler. Side windows follow
// the changing length of the car, with the windscreen on a separate plane.
const grape = "#642659",
  cobalt = "#574594",
  ocean = "#66d9d9",
  glow = "#fff7a2";
let car =
  line(
    "M121 12l2 -9h15l2 9 -8 10 M156 31q17 36 -1 54l-4 5 -3 14M134 87q13 28 23 -5 M125 96l-2 22 -7 9 M84 137q3 27 19 0M71 151Q68 166 55 163L56 176 M35 155v15l-5 9",
    grape,
    2.2,
  ) +
  path("M42 138L152 50L155 67L83 149L55 160Z", grape, grape, 2.4) +
  path("M18 78L104 11Q108 8 115 7L142 6L71 74Z", "#ffada4", grape, 2.4) +
  path("M24 77L105 15L111 14L28 79ZM48 73L120 15L131 13L62 76Z", powder) +
  path("M48 58L92 24L108 21L63 55Z", lilac, grape, 1.4) +
  many(6, (i) => line(`M${53 + 6 * i} ${57 - 4.8 * i}l11 -2`, grape, 1.4)) +
  path("M66 72L140 7Q146 7 149 13L163 55L81 145Z", ocean, grape, 2.8) +
  path("M73 78L148 12L150 17L75 86ZM79 112L157 37L163 56L81 145Z", coral) +
  path("M86 109L159 38L160 44L84 122Z", powder) +
  path("M93 112L162 47L163 55L89 135Z", cobalt);
for (let i = 0; i < 5; i++) {
  const left = 74 + i * 14.8,
    top = 86 - i * 13.4,
    hh = 25 - i * 1.3;
  car +=
    path(`M${left} ${top}l11 -10 7 ${hh} -11 10Z`, cobalt, grape, 1.9) +
    path(`M${left + 1} ${top}l9 -9 -5 17Z`, i % 2 ? lilac : "#9d85d4");
  if (i === 1 || i === 3) car += line(`M${left - 3} ${top - 6}l17 ${hh + 19}`, grape, 1.3);
}
car += group(
  9,
  83,
  path("M0 14Q0 0 14 0H47Q60 0 60 15V68H0Z", ocean, grape, 3) +
    path("M1 38L59 32V41L1 48Z", mint) +
    box(1, 51, 58, 16, "#fb639c") +
    box(1, 54, 58, 3, powder) +
    box(22, 0, 16, 7, grape, 2) +
    box(25, 2, 10, 2.5, glow, 1) +
    many(2, (i) =>
      group(
        i * 27 + 5,
        10,
        box(0, 0, 22, 27, grape, 3) +
          box(2, 2, 18, 23, cobalt, 2) +
          path("M2 3h15L2 17Z", lilac) +
          line("M15 3L3 18M18 6L7 19", coral, 1.7) +
          dot(10, 36, 4.1, grape) +
          dot(10, 36, 2.6, glow),
      ),
    ) +
    line("M1 45H6M54 45h5M28 9v31m3 -33v55", grape, 1.5) +
    path("M0 62h60v9h-26l-4 -3 -5 4H0Z", cobalt, grape, 2) +
    box(23, 61, 14, 10, grape, 1) +
    many(4, (i) => box(5 + i * 14, 50, 3, 2, grape)),
  "rotate(-17)",
);
car +=
  line(
    "M38 161l-5 3 -2 5 M70 153l7 0 2 -6M115 121v8l-2 5M96 82l5 -18 8 -1L126 36l-3 -9 12 -24",
    grape,
    1.5,
  ) +
  path("M113 129l3 5 -3 7 -3 -7Z M54 171l3 6 -3 6 -3 -6Z M29 176l4 4 -4 7 -2 -6Z", grape) +
  many(4, (i) => dot(36 + 27 * i, 185 - 11 * i, 1.6, grape));
await save("car", 176, 190, car, "", 64);

// Rooftop water supply, antenna and a magenta menu sign in the last two
// parallax planes; the upper windows remain below the path of a falling player.
function tank(x, y) {
  return group(
    x,
    y,
    line(
      "M-13 6L-23 156 M14 6L23 156M-18 43L19 78M18 43L-19 78M-19 81L20 126M19 81L-20 126",
      grape,
      4,
    ) +
      box(-19, 3, 38, 40, iron) +
      box(-13, 3, 10, 40, lilac) +
      box(5, 3, 13, 40, steel) +
      many(3, (i) => box(-20, 6 + i * 15, 40, 3, grape)) +
      path("M-25 4L0 -13L24 4Z", steel, grape, 2) +
      path("M-20 3L-3 -9 -10 3Z", lilac) +
      line("M-21 44H22M20 39v-40h6v62", grape, 2) +
      many(8, (i) => line(`M20 ${i * 7}h6`, grape, 1.5)),
  );
}
function aerial(x, y) {
  return group(
    x,
    y,
    line("M0 0V196 M-15 28L6 8 M-8 16L11 27 M-4 6L12 14 M-16 22L3 33", grape, 2.5) +
      dot(0, 0, 3, "#ffba79"),
  );
}
await save(
  "roofs",
  1440,
  385,
  tank(436, 50) +
    tank(1158, 47) +
    aerial(217, 69) +
    aerial(856, 32) +
    aerial(1301, 107) +
    line("M219 92Q552 310 853 61 M853 63Q1089 192 1304 120", iron, 2) +
    skyline(true) +
    box(157, 121, 30, 87, grape, 2) +
    many(5, (i) => box(161, 130 + i * 8, 21, 3, i % 2 ? coral : mint, 1)) +
    box(791, 92, 16, 73, grape, 2) +
    many(4, (i) => box(795, 96 + i * 9, 8, 5, coral)) +
    line("M392 151v76M452 151v76", grape, 3) +
    path("M391 125h61v28h-61Z", steel, lilac, 2) +
    path("M399 144l18 -17 -3 10 28 -7 -26 18 2 -7Z", coral),
  "",
  28,
);

const midnight = "#372059",
  gum = "#f3328b",
  lime = "#e7fb64",
  blue = "#413392";
let foreground =
  path(
    "M0 130H55V114H109V155H162V121H213V184H261V146H301V200H348V160H418V96H454V140H525V128H547V93H608V187H717V151H773V122H838V149H863V190H928V127H1009V168H1098V146H1140V128H1221V177H1264V130H1360V280H0Z",
    midnight,
  ) +
  path(
    "M0 140H50V118H108V122H58V180H0ZM564 104H609V168H593V120H564ZM780 130H832V240H805V140H780ZM949 137H982V206H952V267H931V198H944Z",
    blue,
  ) +
  path("M230 198H460V294H230ZM1060 172H1200V225H1060Z", "url(#mesh)") +
  many(5, (i) => box(75, 125 + 12 * i, 17, 6, i % 2 ? peach : mint)) +
  many(3, (i) => box(103, 127 + 12 * i, 9, 5, lilac)) +
  many(7, (i) => box(557, 100 + 13 * i, 20, 5, i % 4 ? lilac : mint)) +
  many(6, (i) => box(792, 135 + 10 * i, 27, 3, coral)) +
  box(1159, 133, 9, 38, rose) +
  box(1171, 139, 9, 56, lilac) +
  group(
    926,
    41,
    line("M0 0V140 M16 0V140 M-10 4H23 M-10 13H22M-9 4L16 26", midnight, 3) +
      line("M0 5q-72 63 -148 89m147 -84q-40 67 -151 93", midnight, 2) +
      many(4, (i) => box(12, 21 + i * 13, 8, 6, i % 2 ? gum : lime)),
  ) +
  group(
    376,
    32,
    box(-43, 52, 12, 194, midnight) +
      box(42, 53, 7, 139, midnight) +
      path("M-65 32H-10L0 17H52L70 57L61 81H-65Z", blue, midnight, 6) +
      path("M-55 40H48L57 56L52 73H-55Z", "url(#mesh)", gum, 3) +
      path("M-19 20H8L-17 51H3L-39 89L-27 60H-48Z", lime, midnight, 3) +
      path("M14 43l13 13 -13 11h10l13 -11 -12 -13ZM29 43L43 56L30 67H41L54 56L40 43Z", mint),
    "rotate(-8)",
  ) +
  line("M124 176l-6 -109h-20 M118 82l20 8 14 38 M3 140v-49h19v38 M1057 162v-78h9v62", midnight, 4);
await save("eaves", 1360, 283, foreground, dots("mesh", "#b333a5", 6, 1.4), 32);
await save(
  "swift",
  210,
  63,
  many(3, (i) =>
    group(
      6 + 60 * i,
      [25, 0, 32][i],
      path("M0 16Q15 14 23 22Q29 13 50 12L37 18L24 29Q11 19 0 16Z", steel) +
        path("M6 13L20 19L18 15Z", powder),
      i === 0 ? "scale(.8)" : i === 2 ? "scale(.59)" : "",
    ),
  ),
  "",
  12,
);
// A brief blue arc from an exposed wire. Its narrow shape and timing keep it
// distinct from the larger collectible stars in the player's layer.
await save(
  "arc",
  42,
  39,
  path(
    "M21 21L22 0L26 13L39 7L28 20L41 24L26 25L28 36L19 28L15 38L15 25L1 27L13 20L5 8L19 18Z",
    mint,
  ) + path("M21 22L24 10L25 21L33 23L24 24L22 30L19 24L11 25L18 22L16 16Z", "#ffffcc"),
  "",
  12,
);
