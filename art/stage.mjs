// Print plates shared by the fitting stage, the victory ticket and count-in.
import sharp from "sharp";
const ink = "#190e32",
  milk = "#fff6dc",
  pink = "#ff267d",
  aqua = "#36fff5",
  lime = "#eaff16",
  gold = "#ffd048";
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const path = (d, f, s = "none", w = 0) =>
  `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const circle = (r, s, w, f = "none", dash = "") =>
  `<circle r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-dasharray="${dash || "none"}"/>`;
const defs = `<defs>
<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffffea" stop-opacity=".97"/><stop offset=".44" stop-color="#fff5b5" stop-opacity=".42"/><stop offset="1" stop-color="#fff9dd" stop-opacity=".03"/></linearGradient>
<linearGradient id="wash" x2=".95" y2=".12"><stop stop-color="#ff2298"/><stop offset="1" stop-color="#673ce5"/></linearGradient>
<radialGradient id="flare"><stop stop-color="#ffffea"/><stop offset=".22" stop-color="#ffdf61" stop-opacity=".94"/><stop offset="1" stop-color="#ff6992" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#fff" opacity=".2"/></pattern>
</defs>`;
async function save(id, w, h, art) {
  const data = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${defs}${art}</svg>`,
  );
  await sharp(data)
    .png({ palette: true, colours: 128, dither: 0.1 })
    .toFile("assets/sprites/ui-fx-" + id + ".png");
}
await save(
  "beam",
  380,
  580,
  path("M172 0H208L380 580H0Z", "url(#cone)") +
    path("M182 0H196L284 580H60Z", "url(#cone)") +
    path("M164 0L20 534 151 19 M216 0L363 534 225 55", "url(#cone)"),
);
await save(
  "spark",
  128,
  128,
  `<circle cx="64" cy="64" r="64" fill="url(#flare)"/>` +
    path("M64 0Q68 60 117 64Q68 68 64 128Q60 68 11 64Q60 60 64 0", "#fff"),
);
await save(
  "pool",
  400,
  68,
  `<g transform="translate(200 34) scale(1 .16)">` +
    circle(199, "none", 0, "url(#flare)") +
    circle(173, milk, 4) +
    circle(154, aqua, 6, "none", "206 61 84 145") +
    "</g>",
);
await save(
  "deck",
  540,
  540,
  `<g transform="translate(270 270)">` +
    circle(218, ink, 12, "#251146") +
    circle(218, aqua, 5) +
    circle(205, "#7d478a", 2) +
    circle(194, pink, 10, "none", "537 24 218 24") +
    circle(179, "#a663c6", 2) +
    circle(169, "#6a4989", 3) +
    circle(152, "#3b1d69", 21) +
    circle(126, ink, 8, "url(#wash)") +
    circle(119, milk, 3) +
    circle(42, lime, 10, ink) +
    circle(231, ink, 8, "none", "124 13 8 12") +
    circle(231, milk, 4, "none", "124 13 8 12") +
    repeat(
      84,
      (i) =>
        `<g transform="rotate(${(360 * i) / 84})">${path("M-4 -237H4V-" + (243 + Math.round(18 * Math.sin(i * 0.42) ** 4)) + "H-4Z", i % 7 < 3 ? lime : i % 7 < 5 ? pink : aqua, ink, 2)}</g>`,
    ) +
    `</g>`,
);
await save(
  "crown",
  96,
  64,
  path("M4 13L29 30 48 3 67 30 92 13 81 52 15 52Z", gold, ink, 6) +
    path("M17 58H79", ink, ink, 5) +
    path("M28 38L48 14 41 37Z", milk),
);
await save(
  "lock",
  90,
  90,
  `<g transform="translate(45 45)">${circle(41, ink, 4, ink)}${circle(36, aqua, 2, "none", "146 18 18 28")}</g>` +
    path("M31 45V33A14 14 0 0 1 59 33V45", "none", milk, 7) +
    path("M22 39H68V68H22Z", milk) +
    path("M47 40L33 55H43L41 66 57 50H47Z", ink),
);
await save(
  "ticket",
  1140,
  480,
  path("M14 66L1125 30 1080 468 18 462Z", aqua, ink, 10) +
    path("M32 23L1132 37 1068 452 4 434Z", pink, ink, 8) +
    path("M64 28L1113 10 1060 443 21 438Z", "#25123e", ink, 13) +
    path("M65 31L1109 14 1056 438 24 433Z", "none", gold, 4) +
    path("M68 35L554 27 414 432 30 430Z", "url(#wash)") +
    path("M68 35L554 27 414 432 30 430Z", "url(#dots)") +
    path("M528 15L464 234 505 187 397 449 444 262 408 302Z", lime, ink, 7) +
    path("M580 33L1086 26 1073 124 957 156 547 145Z", "url(#dots)") +
    path("M1091 67L1072 223 1036 289Z", aqua) +
    path("M482 328L1046 328 1035 414 466 414Z", "#130c2a", "#633a7a", 3) +
    repeat(6, (i) => path(`M${40 + i * 20} 421l10 -20h12l-10 20Z`, milk)) +
    repeat(6, (i) => path(`M${951 + i * 18} 448l9 -14h10l-9 14Z`, gold)),
);
await save(
  "sun",
  570,
  540,
  `<g transform="translate(285 270)">` +
    circle(214, ink, 12, gold) +
    circle(209, milk, 7) +
    repeat(
      22,
      (i) =>
        `<g transform="rotate(${(i * 360) / 22})">${path("M-9 -110L-14 -" + (i % 2 ? 234 : 267) + " 15 -113Z", milk)}</g>`,
    ) +
    circle(165, "#fff5b4", 10, "#ffbf32") +
    "</g>",
);
await save(
  "flash",
  656,
  397,
  path("M2 274L330 17 290 104 651 0 370 258 405 194 36 396 198 224Z", milk) +
    path(
      "M61 242L293 77 248 137 599 26 287 246 329 185 109 335 216 202Z",
      aqua,
    ),
);
await save(
  "marked",
  238,
  96,
  path("M6 95V5H234V94Z", "none", lime, 4) +
    path("M177 0H237V65L226 38 198 44 216 21Z", lime) +
    path("M167 2L148 20 156 3Z", milk),
);
await save(
  "live",
  344,
  64,
  path("M16 4H343L323 60H1Z", ink) +
    path("M15 6H187L154 12H18L2 60Z", pink) +
    path("M305 20L294 44H301L312 20ZM320 20L309 44H316L327 20Z", aqua),
);
await save(
  "pulse",
  1200,
  156,
  `<g transform="translate(600 78)">` +
    repeat(
      2,
      (i) =>
        `<g transform="scale(${i ? 1 : -1},1)">` +
        repeat(34, (j) => {
          const h =
            5 +
            Math.round(
              (1 - j / 36) * 57 * (0.25 + 0.75 * Math.sin(j * 4.07) ** 2),
            );
          return path(
            `M${111 + 13 * j} -${h}h9v${2 * h}h-9Z`,
            j % 8 < 2 ? pink : aqua,
          );
        }) +
        "</g>",
    ) +
    "</g>",
);

for (const [i, color] of [pink, lime, aqua, gold].entries()) {
  await save(
    "chip" + i,
    40,
    40,
    path(
      i % 2 ? "M1 28L29 4 39 8 11 37Z" : "M3 12L10 4 37 24 30 35Z",
      color,
      ink,
      2,
    ),
  );
}
