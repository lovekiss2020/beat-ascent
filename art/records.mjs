// Screen-printed sleeves for the twelve Abstraction tracks.
import sharp from "sharp";
const ink = "#122434",
  cream = "#fff6d8";
function print(name, w, h, art) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${art}</svg>`;
  return sharp(Buffer.from(svg))
    .png({ palette: true, colours: 96 })
    .toFile("assets/sprites/ui-" + name + ".png");
}
const path = (d, c = ink) => `<path fill="${c}" d="${d}"/>`;
const dot = (x, y, r, c = cream) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const star = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path("M0 -38 Q3 -3 29 0 Q2 4 0 38 Q-3 3 -29 0 Q-3 -3 0 -38", cream)}</g>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const art = [
  [
    "#ff7250",
    times(
      8,
      (i) =>
        `<g transform="rotate(${i * 45} 150 150)">${path("M120 117L90 44 125 12 170 95", i % 2 ? ink : cream)}</g>`,
    ) +
      dot(150, 150, 56, ink) +
      dot(150, 150, 29, "#ffcc42") +
      dot(150, 150, 10, ink),
  ],
  [
    "#59d8b8",
    dot(149, 142, 111, ink) +
      times(
        4,
        (i) =>
          dot(149, 142, 105 - i * 8, "#286561") +
          dot(149, 142, 103 - i * 8, ink),
      ) +
      dot(149, 142, 47, "#ff7867") +
      dot(149, 142, 9) +
      path("M260 32h14v143l-64 79 -26 -19 21 -30 8 6 47 -52Z", cream) +
      star(49, 66, 1.4) +
      star(95, 25, 0.5),
  ],
  [
    "#ffc127",
    path(
      "M-4 199L84 181 24 93 109 115 144 -5 177 91 303 22 233 140 309 186 227 192 265 308 145 229 58 306 77 215Z",
      cream,
    ) +
      path("M15 163L129 103 98 191 278 86 169 204 194 133 38 210Z") +
      path(
        "M12 303L92 215 135 218 220 103 182 108 302 1 245 90 281 78 166 231 189 177 123 252 77 252Z",
      ),
  ],
  [
    "#7961dc",
    dot(149, 155, 110, "#f79287") +
      times(7, (i) => path(`M${i * 54} 0 h9 l-120 161Z`, cream)) +
      path("M14 221L274 57 205 249 135 201 91 257 98 186 245 82 88 198Z") +
      path("M135 201L245 82 99 188 95 245Z", cream) +
      star(252, 229, 0.8) +
      star(227, 266, 0.5),
  ],
  [
    "#eb4674",
    times(
      3,
      (i) =>
        dot(151, 153, 127 - i * 24, ink) +
        dot(151, 153, 117 - i * 24, "#eb4674"),
    ) +
      dot(151, 153, 56, ink) +
      path(
        "M102 185L178 92 177 52 218 7 215 58 260 49 211 98 184 105Z",
        cream,
      ) +
      star(65, 62, 1.1) +
      star(231, 234, 1.35),
  ],
  [
    "#49bfe9",
    dot(153, 127, 87, "#ffda4e") +
      path(
        "M-2 230Q44 175 87 161T202 124Q139 144 179 184T308 190V301H-2Z",
        cream,
      ) +
      path("M-2 262Q83 221 112 174T222 123Q165 129 186 178T312 172V300H-2Z") +
      path(
        "M-2 306Q98 207 162 212T307 204V218Q258 243 183 227T-2 306Z",
        "#49bfe9",
      ) +
      times(4, (i) => dot(165 + i * 31, 94 + i * 9, 6 + i)) +
      path("M26 46L59 53 85 25 60 64Z"),
  ],
  [
    "#e7fa41",
    path(
      "M9 22L95 72Q145 58 187 74L282 26 259 141 Q263 264 149 272Q30 270 31 161Z",
    ) +
      dot(92, 144, 34) +
      dot(206, 144, 34) +
      dot(103, 135, 19, ink) +
      dot(217, 135, 19, ink) +
      path("M75 189Q156 219 227 186Q163 290 75 189Z", cream) +
      star(143, 35, 0.75),
  ],
  [
    "#ff8263",
    dot(150, 150, 120) +
      times(13, (i) =>
        path(
          `M${i * 24 - 2} 150v-${20 + Math.round(Math.abs(Math.sin(i * 0.64)) * 96)}h14v${40 + Math.round(Math.abs(Math.sin(i * 0.64)) * 192)}h-14Z`,
        ),
      ) +
      star(233, 68, 1.1),
  ],
  [
    "#28b6de",
    path("M-2 65L300 4V297L-2 245Z") +
      dot(149, 155, 109, cream) +
      dot(149, 155, 99, ink) +
      dot(149, 155, 86, "#ffb527") +
      dot(149, 155, 71, ink) +
      dot(149, 155, 40, cream) +
      path(
        "M10 143L51 133 97 24 81 110Z M229 225L297 125 261 211 231 276Z",
        "#ff4e6e",
      ),
  ],
  [
    "#ffbf2f",
    times(
      8,
      (i) =>
        `<g transform="translate(150 150) rotate(${i * 45})">${path("M-11 2L-38 -126 6 -147 31 -120 19 -53Z", i % 2 ? ink : cream)}</g>`,
    ) +
      dot(150, 150, 76, ink) +
      path("M174 71L86 169H141L121 228 211 116 163 129Z", cream),
  ],
  [
    "#8864e3",
    dot(206, 97, 77) +
      path("M-2 299L45 178Q48 20 163 30Q235 25 254 177L300 300Z") +
      path(
        "M79 102L143 146Q95 170 79 102 M231 99L166 148Q216 172 231 99",
        cream,
      ) +
      path("M19 199L278 164 220 248 131 278Z", "#ed5063") +
      star(51, 41, 1.2),
  ],
  [
    "#62d6bc",
    dot(246, 60, 39, "#ffbd32") +
      path(
        "M-2 206L33 181Q35 22 155 33Q258 34 253 150L304 205 247 196 241 301H39L36 220Z",
      ) +
      dot(134, 137, 67) +
      dot(202, 128, 51) +
      dot(146, 124, 12, ink) +
      dot(206, 113, 12, ink) +
      path("M92 175L259 142 184 204Z", "#ffac24") +
      path("M22 227L280 183 251 246 47 284Z", "#f4406c") +
      star(50, 47, 0.84),
  ],
];
for (const [i, [bg, shape]] of art.entries())
  await print(
    "album" + (9 + i),
    300,
    300,
    `<rect width="300" height="300" fill="${bg}"/>` + shape,
  );
// Custom lettering for the international cover. Keep the same bolt and pop colours.
const letters = {
  B: "M0 0H49L70 18V47L58 58 70 69V100L49 117H0Z M25 22V48H42V22Z M25 70V95H42V70Z",
  E: "M0 0H66V25H28V46H58V69H28V92H66V117H0Z",
  A: "M0 117L17 0H55L72 117H44L40 90H29L26 117Z M31 69H40L35 26Z",
  T: "M0 0H72V28H50V117H22V28H0Z",
  S: "M65 0V25H26V39L65 59V99L48 117H0V92H38V77L0 55V19L18 0Z",
  C: "M66 0V27H28V90H66V117H17L0 99V20L19 0Z",
  N: "M0 0H26L46 58V0H70V117H46L24 60V117H0Z",
};
function word(str, y, scale, color) {
  const d = [...str]
    .map(
      (c, i) =>
        `<path transform="translate(${i * 78} 0)" fill-rule="evenodd" d="${letters[c]}"/>`,
    )
    .join("");
  return (
    `<g transform="translate(50 ${y}) scale(${scale} 1.19)" stroke-linejoin="round">` +
    [
      [cream, 22, 8],
      ["#1b0d26", 16, 8],
      ["#ff2379", 7, 6],
      ["#1b0d26", 9, 0],
      [color, 0, 0],
    ]
      .map(
        ([c, w, y]) =>
          `<g transform="translate(0 ${y})" fill="${c}" stroke="${c}" stroke-width="${w}">${d}</g>`,
      )
      .join("") +
    "</g>"
  );
}
await print(
  "brand-int",
  560,
  470,
  `<g transform="translate(45 64) rotate(-7) skewX(-12)">` +
    path(
      "M10 97L512 0 422 140 518 169 381 281 490 340 3 375 79 250 13 233 110 154Z",
      "#1b0d26",
    ) +
    path(
      "M22 99L501 10 397 157 496 170 345 275 448 333 18 364 92 237Z",
      "#ff2379",
    ) +
    word("BEAT", 30, 1.28, "#eeff00") +
    word("ASCENT", 184, 0.94, cream) +
    path(
      "M5 374L159 324 149 339 538 309 373 343 391 331 112 385 130 362Z",
      "#1b0d26",
    ) +
    path("M50 365L150 331 141 345 473 319 128 374 143 354Z", "#00efef") +
    star(469, 104, 1.1) +
    "</g>",
);

// Full-bleed launcher source. Each platform supplies its own corner mask.
const bolt = "M655 115L275 551H471L350 918L776 432H558Z";
const vinyl =
  dot(512, 512, 391, ink) +
  times(
    5,
    (i) =>
      dot(512, 512, 348 - i * 27, "#563578") + dot(512, 512, 339 - i * 27, ink),
  ) +
  dot(512, 512, 192, "#18efee");
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
<rect width="1024" height="1024" fill="#ff5089"/>
${path("M0 0L405 231 317 0ZM688 0L552 290 1024 111V0ZM0 826L440 480 0 1015ZM1024 480L620 718 1024 682Z", "#ff2b73")}
${vinyl}
<path fill="#eaff00" stroke="#160d2b" stroke-linejoin="round" stroke-width="39" d="${bolt}"/>
${star(216, 255, 2.5) + star(824, 739, 2.2) + star(893, 657, 0.95)}
</svg>`;
await sharp(Buffer.from(icon)).removeAlpha().png().toFile("art/launcher.png");
