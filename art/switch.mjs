// Foreground inks, cut separately so the game can time them to a costume swap.
import sharp from "sharp";
import { join } from "node:path";
const dest = join(process.env.P || process.cwd(), "assets/sprites");
const ink = "#160b29",
  white = "#fffde9",
  lemon = "#efff12",
  cyan = "#14ffee",
  pink = "#ff2076";
const p = (d, f, w = 0, s = ink) =>
  '<path d="' +
  d +
  '" fill="' +
  f +
  '" stroke="' +
  s +
  '" stroke-width="' +
  w +
  '"/>';
const g = (t, a) => '<g transform="' + t + '">' + a + "</g>";
const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
async function exportFx(id, w, h, content, scale = 1) {
  const data =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    Math.round(w * scale) +
    '" height="' +
    Math.round(h * scale) +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '"><defs><pattern id="dots" patternUnits="userSpaceOnUse" width="16" height="16" patternTransform="rotate(35)"><circle cx="8" cy="8" r="4" fill="#6c3fc8"/></pattern></defs><g stroke-linejoin="round">' +
    content +
    "</g></svg>";
  await sharp(Buffer.from(data))
    .png({ palette: true, colours: 72, dither: 0 })
    .toFile(join(dest, "pop-" + id + ".png"));
}
const bolt = "M135 4L21 202L72 182L11 300L146 119L94 132Z";
await exportFx(
  "bolt",
  158,
  308,
  p(bolt, lemon, 9) + p("M128 23L52 155L95 141L37 265L131 134L80 149Z", white),
  0.72,
);
await exportFx(
  "flare",
  128,
  128,
  p("M4 62L51 51L62 3L72 50L124 65L78 71L63 124L53 74Z", white, 5) +
    p("M32 62L57 56L63 30L68 56L93 63L69 68L63 97L57 68Z", lemon),
  0.66,
);
// Each crescent has a different radius and a torn brush tip.
await exportFx(
  "orbit",
  580,
  580,
  repeat(3, (i) =>
    g(
      "rotate(" + i * 120 + " 290 290)",
      p(
        "M20 319C-3 167 110 23 268 15C142 41 69 115 42 215L57 188L33 266L30 233Z",
        [cyan, lemon, pink][i],
        5,
      ) +
        p("M16 212Q43 93 180 35Q47 114 16 212Z", white) +
        p("M64 223Q104 83 261 48L198 72L228 66Q128 93 64 223Z", white),
    ),
  ),
  0.82,
);
const core =
  "M334 72L326 145L443 108L370 186L554 227L405 254L541 354L372 304L408 445L322 358L291 542L234 369L119 484L177 329L33 378L150 275L5 217L177 218L79 97L240 178L243 10L287 152Z";
await exportFx(
  "pow",
  560,
  560,
  p(core, pink, 10) +
    g("translate(279 263) scale(.89) translate(-279 -263)", p(core, lemon, 8)) +
    g("translate(279 263) scale(.78) translate(-279 -263)", p(core, white)) +
    '<circle cx="274" cy="253" r="120" fill="' +
    white +
    '"/>',
  0.7,
);
// A comic speed panel with oblique, ragged edges, travelling behind the runner.
const curtain =
  "M174 -9H965L889 85L925 83L837 197L882 176L813 273L838 278L749 409H9L91 282L59 293L157 174L114 181L224 54L150 86Z";
const strips = repeat(35, (i) => {
  const x = 170 + ((i * 167) % 556),
    y = (i * 67) % 400,
    l = 41 + ((i * 17) % 153);
  return g(
    "translate(" + x + " " + y + ")",
    p(
      "M0 0L" + l + " -16L21 " + (1 + (i % 6)) + "Z",
      [pink, "#3d1b75", cyan, "#6637ab", white][i % 5],
    ),
  );
});
await exportFx(
  "shutter",
  980,
  400,
  p(curtain, ink, 14) +
    p(curtain, "url(#dots)") +
    p(
      "M207 -10H874L788 142L819 134L690 402H95L213 240L188 235L266 73L210 88Z",
      "#38116b",
    ) +
    strips +
    p(
      "M960 -4L841 123L880 111L726 309L796 187L770 202L835 90L822 95L882 -5Z M10 412L138 231L100 247L199 125L151 211L176 203L57 408Z",
      lemon,
      5,
    ) +
    p(
      "M969 11L848 169L897 131L781 289L867 143L826 180Z M117 10L70 81L113 58L16 212L75 85L42 112Z",
      cyan,
    ) +
    p(
      "M792 40L389 120L440 89L174 121L499 54L459 78Z M43 362L430 280L375 319L746 260L311 369L350 330Z",
      pink,
    ) +
    p(
      "M63 375L429 299L383 331L754 256L336 353L393 314Z M917 12L670 44L733 14L611 40L771 -5Z",
      white,
    ),
  0.84,
);
await exportFx(
  "contact",
  240,
  78,
  p(
    "M1 63L84 53L41 17L116 51L114 7L132 49L205 26L165 53L238 59L159 66L184 74L112 70L37 76L68 67Z",
    white,
  ) + p("M21 64L96 59L78 42L116 59L155 45L145 59L219 61L142 65L73 67Z", lemon),
);
await exportFx(
  "sole",
  150,
  21,
  '<ellipse cx="75" cy="10" rx="73" ry="9" fill="#1b0a32"/>',
);
