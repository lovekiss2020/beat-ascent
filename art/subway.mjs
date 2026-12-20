import itch from "../game/itch.json" with { type: "json" };
// Metro line. Shape, ink separations and edge contacts are drawn in game pixels.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { slope } from '../game/slopes.ts'

const root = process.env.P || process.cwd()
const ink = '#190c26',
  pit = '#301732',
  coal = '#4e3553',
  gray = '#877282',
  slab = '#b9969f',
  cement = '#dfbdba',
  paper = '#fff6dc'
const lime = '#e3ff00',
  sun = '#ffc130',
  pink = '#ff188a',
  purple = '#8334db',
  blue = '#244f88',
  mint = '#66ffe3',
  pool = '#18c6ce',
  teal = '#168aab'
const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
const P = (d, f = 'none', width = 0, color = ink) =>
  `<path d="${d}" fill="${f}" stroke-width="${width}" stroke="${color}"/>`
const R = (x, y, w, h, f, b = 0, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${ink}" stroke-width="${b}" rx="${r}"/>`
const C = (x, y, r, f, b = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="${b}"/>`
const G = (x, y, art, sx = 1, sy = sx, deg = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${sx} ${sy})">${art}</g>`
const screen = 'url(#print)',
  mesh = 'url(#tiles)'
const defs = `<defs>
<pattern id="print" width="7" height="7" patternUnits="userSpaceOnUse">${C(1.6, 1.6, 1.28, ink) + C(5.1, 5.1, 1.28, ink)}</pattern>
<pattern id="tiles" width="25" height="25" patternUnits="userSpaceOnUse">${R(0, 0, 25, 25, pool) + P('M1 24V1H24', 'none', 2, ink) + P('M3 21V3H21', 'none', 1.5, mint) + P('M5 23H23V6', 'none', 1.9, teal)}</pattern></defs>`
async function save(key, width, height, art, ratio = 1, colours = 32) {
  const out = path.join(root, 'assets/sprites/sub-' + key + '.png')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(width * ratio)}" height="${Math.ceil(height * ratio)}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${defs}<g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`
  await sharp(Buffer.from(svg))
    .png({ palette: true, colours, dither: 0, effort: 8, compressionLevel: 9 })
    .toFile(out)
}
function chip(d, fill = cement) {
  return P(d, fill, 2) + P(d, screen)
}
const bolt = (x, y) => C(x, y, 3, slab, 1.8) + C(x - 1, y - 1, 1, paper)
const slash = (x, y, n = 4, tone = lime) =>
  G(x, y, R(-2, -1, n * 16 + 7, 13, ink) + repeat(n, (i) => P(`M${i * 16} 10l6 -9h9l-6 9Z`, tone)))
const flash = (x, y, scale = 1, fill = pink, angle = 0) =>
  G(
    x,
    y,
    P('M-85 39L-22 -15L-28 0L28 -40L20 -14L85 -40L31 16L35 3L-34 39L-18 13Z', fill, 2.6) +
      P('M-51 19L-19 5L-24 14L22 -15L1 2L3 -4Z', paper) +
      P('M40 -15L80 -38L55 -12L57 -20L40 -11Z', screen),
    scale,
    scale,
    angle,
  )
function cables(x, y, k = 1, dir = 1) {
  return G(
    x,
    y,
    P('M0 0Q3 81 35 45Q50 30 48 0M5 0Q7 120 31 75Q38 56 24 19M46 8L47 22M-3 -2V26', 'none', 3.3) +
      P('M7 44Q12 79 18 81M40 31L44 23', 'none', 1.25, pink) +
      P('M0 16L2 23L-1 30L-5 22ZM24 14L27 35L22 34L19 19Z', ink),
    dir * k,
    k,
  )
}
const chevron = (x, y, fill = lime, k = 1, angle = 0) =>
  G(
    x,
    y,
    P('M-24 -6V-18L0 -36L24 -18V-6L0 -23ZM-24 14V2L0 -16L24 2V14L0 -3Z', fill, 2.8) +
      P('M-16 -22L0 -34L13 -24', 'none', 1.5, paper),
    k,
    k,
    angle,
  )

// A layered lip lets the soles sit on a single luminous edge. A quarter of each
// frame above it is transparent, shared by fixed decks and collapsing roofs.
const rim = (width, y) =>
  R(1, y, width - 2, 12, lime, 3, 1) + P(`M5 ${y + 3}H${width - 5}`, 'none', 2, '#faff9a')
function roof(kind) {
  const front =
    'M4 45H336L334 54L331 57L333 65L327 73L327 85L322 88L323 97L308 98L302 103L292 102L289 108L278 110L271 105L263 111L250 112L248 117L238 116L233 123L225 118L220 116L217 108L209 107L205 102L189 105L182 100L179 106L165 108L156 103L142 105L134 99L122 103L113 100L107 103L95 102L86 109L74 106L70 100L63 99L60 94L49 97L38 92L29 98L21 94L17 87L11 84L10 73L6 69L8 60Z'
  let art =
    cables(kind === 0 ? 288 : 40, 76, 0.82, kind === 0 ? -1 : 1) +
    G(0, 6, P(front, ink, 3)) +
    P(front, slab, 3) +
    P('M14 53L38 55L45 51L70 54L82 57L79 64L91 69L69 79L51 79L49 85L24 90L26 78L17 74Z', screen) +
    P(
      'M196 72L275 55L329 57L310 75L298 73L286 91L268 94L254 92L241 104L235 98L222 107L214 100L204 99L200 94L178 95Z',
      coal,
    ) +
    P(
      'M26 80L36 75L34 70L51 59L64 60L69 53L91 54L98 48H265V60L253 73L257 76L238 78L228 88L214 84L193 87L183 96L173 90L158 94L152 89L141 89L137 85L122 93L102 91L97 97L87 95L83 87L65 85L42 89L36 86L29 88Z',
      mesh,
      2,
    ) +
    P(
      'M27 81L52 62L46 72L81 54H156L116 60L100 67L73 66L53 79L46 77L33 85Z M147 90L173 72L183 75L212 56L232 62L214 84L193 87L183 96L173 90L164 93Z',
      screen,
    ) +
    P(
      'M71 99L74 88L79 84L75 80L83 71M13 70L26 60L24 55L34 49M268 104L270 91L284 88L282 83L296 70M193 95L191 102L180 107M61 99L58 94L54 96M300 62L315 73L334 65',
      'none',
      1.8,
    ) +
    chip('M315 53L333 51L332 65L325 74L324 86L319 78L314 76L314 68L304 65Z') +
    P(
      'M316 92L305 96L300 102L289 101L281 105L268 98L250 110L248 106L239 106L232 116L225 115L213 102L204 102L197 96L214 97L220 94L226 99L239 98L251 91L264 94L277 87L287 95L300 91Z',
      cement,
      1.8,
    )
  if (kind === 0)
    art += flash(148, 76, 0.81, pink, -4) + flash(201, 69, 0.61, lime, -7) + slash(242, 53, 4)
  if (kind === 1) art += slash(53, 52, 4) + flash(178, 73, 0.68, sun, -4)
  if (kind === 2)
    art +=
      P(
        'M211 51H298L295 67L300 79L294 100L279 104L270 99L248 112L242 104L222 105L216 92L219 84Z',
        coal,
        2,
      ) +
      chevron(257, 86, lime, 0.9) +
      P('M218 59L236 54L229 69L211 75Z', screen)
  return art + rim(340, 40)
}
for (let i = 0; i < 3; i++) await save('slabs' + i, 340, 142, roof(i), 1, 32)

// Sample each song's authored easing at most eight world pixels apart. Wall
// tiles remain vertical instead of warping with the running surface.
async function ramp(route, slide) {
  const start = slide ? route[1].x + 50 : -42,
    end = slide ? route[3].x + 50 : route[0].x + 55
  const width = end - start
  const y = (x) => 45 + slope({ route }, start + x).dy + (slide ? 74 : 0)
  const n = Math.ceil(width / 8)
  const edge = repeat(n + 1, (i) => {
    const x = 1.6 + (i * (width - 3.2)) / n
    return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y(x).toFixed(2)
  })
  let art =
    `<defs><clipPath id="deck"><path d="${edge}V260H0Z"/></clipPath></defs><g clip-path="url(#deck)">` +
    P(
      edge +
        `V174L${width - 14} 180L${width - 17} 207L${width - 46} 213L${width - 57} 229H${width - 69}L${width - 82} 259H15L16 187L3 177Z`,
      pit,
      4,
    ) +
    P(
      edge +
        `V151L${width - 10} 163L${width - 8} 176L${width - 44} 193L${width - 68} 194L${width - 74} 221L${width - 114} 232L${width - 122} 260H45L24 199L9 190L4 181Z`,
      mesh,
      2,
    ) +
    P(
      `M8 173L66 205L78 191L97 201L108 222L136 221L164 238L210 236L231 250L258 236L266 238L300 216L316 219L332 195L378 206L405 189L438 195L447 189L${width - 77} 179L${width - 57} 166L${width - 31} 180L${width - 11} 152L${width - 4} 149L${width - 8} 182L${width - 60} 214L${width - 70} 228L${width - 126} 260H8Z`,
      slab,
      3,
    ) +
    P(
      'M107 222L132 224L164 239L210 237L213 244L198 249L199 260H129Z M325 234L342 212L363 220L397 204L380 238L347 242L328 259Z',
      screen,
    ) +
    P(
      `M${width - 3} ${y(width) + 9}l-8 41 -25 7 -22 -8 -15 3 -8 11 -22 1 -11 7 -15 -16 -20 -1 -13 -14 -26 1 -6 -12 10 -10Z`,
      slab,
      2,
    ) +
    P(
      `M${width - 3} ${y(width) + 9}l-8 41 -25 7 -22 -8 -15 3 -8 11 -22 1 -11 7 -15 -16 -20 -1 -13 -14 -26 1 -6 -12 10 -10Z`,
      screen,
    ) +
    P(
      `M30 228L50 208L44 196L68 159M303 260L301 224L284 219L295 196L283 184L299 170M${width - 95} 217l-3 -25 19 -29 -5 -11 18 -17`,
      'none',
      2.5,
    ) +
    flash(180, 185, 1.45, pink, -2) +
    flash(248, 163, 1, lime, -4) +
    flash(width - 152, slide ? 175 : 130, 1.22, pink, -8) +
    G(width - 78, y(width) + 32, slash(0, 0, 4)) +
    '</g>' +
    G(0, 7, P(edge, 'none', 14, ink) + P(edge, 'none', 8, lime) + P(edge, 'none', 2, paper))
  await save(slide ? 'chute' : 'rise' + route[0].x, width, 260, art, 0.72, 16)
}
const seen = new Set()
for (const name of [
  'skyline',
  'grove',
  'storm',
  'funk',
  'edm',
  'cipher',
  'cold',
  'lemon',
  'rock', ...itch.map(song => song.id),
]) {
  const route = JSON.parse(fs.readFileSync(path.join(root, 'game/levels/' + name + '.json')))
    .routes[0]
  if (!seen.has(route[0].x)) await ramp(route, false)
  seen.add(route[0].x)
  if (route[2].type === 'slide') await ramp(route, true)
}

// Pillars and bridgework use darker inks than the path. Towers are repeated
// vertically in the climbing shafts, so the two ends share the same profile.
const windows = repeat(4, (i) =>
  G(
    23,
    18 + 112 * i,
    repeat(3, (j) =>
      G(
        52 * j,
        0,
        R(0, 0, 47, 87, ink, 2) +
          R(3, 4, 40, 77, blue) +
          R(3, 4, 40, 5, teal) +
          P('M3 76L30 9H43L13 81H3Z', i === j ? teal : coal) +
          P('M2 45H44M2 19H44', 'none', 4) +
          (j === 1 && i % 2 === 1 ? P('M5 62L18 44L15 32L28 23L30 8H41V69L31 60L16 78Z', ink) : ''),
      ),
    ) +
      R(-12, 86, 176, 12, coal, 3) +
      P('M-9 88H163', 'none', 2, gray),
  ),
)
await save(
  'tower',
  200,
  454,
  R(2, 0, 196, 454, pit, 4) +
    windows +
    P(
      'M2 61L25 50L32 60L39 57L55 78L51 91L70 87L62 129L47 134L49 151L25 156L32 164L20 188L2 177Z M199 228L158 223L157 213L136 201L102 219L97 244L112 255L127 248L135 268L132 279L146 283L143 305L178 346L198 335Z',
      coal,
      3,
    ) +
    P(
      'M153 235L189 243V306L159 299L163 283L134 263L145 249Z M4 157V75L19 69L25 84L39 74L43 122L14 121L19 152Z',
      screen,
    ) +
    P('M148 201L178 214V184L198 178V246L178 238L173 250L139 241L119 215Z', gray, 3) +
    P('M6 0V40M6 195V440M192 0V156M192 335V454', 'none', 5, purple) +
    P('M13 194V275M187 347V407', 'none', 3, pink) +
    cables(125, 21, 1.05) +
    cables(18, 304, 1.21),
  0.75,
  16,
)
const pier =
  R(3, 0, 54, 406, pit, 5) +
  P('M7 0H25L16 22L25 32L22 104L34 123L21 153L28 179L21 213L23 278L11 296L17 304L17 403H7Z', coal) +
  R(42, 0, 11, 405, blue, 2) +
  repeat(3, (i) => G(0, 90 + i * 125, R(1, -1, 59, 14, coal, 3) + bolt(9, 5) + bolt(51, 5)))
await save(
  'arch',
  380,
  403,
  G(16, 0, pier) +
    G(364, 0, pier, -1, 1) +
    cables(83, 10, 1.4) +
    cables(230, 5, 1.15) +
    P(
      'M2 3H378V40L348 52L346 89L306 134L304 166H287V115L232 52H141L85 121L87 171L61 148L61 112L12 68Z',
      pit,
      5,
    ) +
    P('M23 42H131L79 96ZM356 42H245L297 96Z', coal, 4) +
    P('M37 43L69 76L100 42ZM334 43L296 81L271 42Z', screen) +
    P('M83 111L139 44H235L293 110', 'none', 3, purple) +
    R(3, 22, 374, 13, coal, 3) +
    repeat(12, (i) => bolt(18 + 31 * i, 28)),
  0.62,
  16,
)
await save(
  'truss',
  300,
  110,
  cables(44, 16, 0.97) +
    cables(279, 3, 0.93, -1) +
    P('M11 12L100 75H219L291 13M83 11L134 72L185 12L218 72', 'none', 14) +
    P('M11 11L100 74H219L291 12M83 10L134 71L185 11L218 71', 'none', 6, coal) +
    R(4, 5, 292, 17, coal, 4) +
    R(88, 66, 144, 17, pit, 3) +
    slash(128, 69, 3, pink) +
    bolt(99, 74) +
    bolt(218, 74),
  0.9,
  16,
)
await save(
  'board',
  72,
  35,
  P('M2 6H70V22L59 27L53 25L44 33L32 26L21 31L4 25Z', mesh, 3) +
    P('M42 9H70L66 23L57 28L49 26L53 20L44 18Z', slab, 2) +
    P('M14 29L21 22L17 17L27 6', 'none', 2) +
    rim(72, 2),
)
await save(
  'step',
  104,
  36,
  R(4, 8, 96, 21, coal, 3) + slash(17, 15, 4) + rim(104, 2) + bolt(10, 20) + bolt(94, 20),
)
await save(
  'grip',
  23,
  454,
  R(1, 0, 21, 454, ink) +
    R(4, 0, 15, 454, teal) +
    R(5, 0, 5, 454, mint) +
    repeat(12, (i) => G(0, i * 39, P('M3 3L20 -6V9L3 19Z', lime, 3))),
  1,
  16,
)
await save(
  'lift',
  230,
  72,
  P('M6 4H224V36L198 48L179 65H51L32 48L6 36Z', coal, 4) +
    R(19, 11, 192, 22, purple, 3) +
    R(51, 20, 128, 24, pool, 4) +
    R(62, 26, 106, 11, mint) +
    slash(75, 49, 5) +
    G(115, 33, flash(0, 0, 0.52)) +
    bolt(15, 21) +
    bolt(215, 21) +
    rim(230, 2),
)
await save(
  'pad',
  104,
  45,
  P('M4 37H99L92 26H14Z', purple, 4) +
    R(2, 32, 100, 10, coal, 3) +
    P('M15 13L29 29L40 13L52 29L63 13L75 29L88 13', 'none', 10) +
    P('M15 13L29 29L40 13L52 29L63 13L75 29L88 13', 'none', 5, pink) +
    rim(104, 4),
)
const hang =
  R(-5, -3, 10, 196, coal, 3) +
  R(-3, -3, 3, 188, purple) +
  repeat(3, (i) => R(-9, 14 + 58 * i, 18, 25, blue, 3, 4))
await save(
  'gate',
  104,
  260,
  G(24, 0, hang) +
    G(80, 0, hang) +
    P('M4 180L18 160H86L100 180V254H4Z', pit, 5) +
    R(10, 181, 84, 69, pink, 4) +
    P('M13 185L78 185L12 231Z', screen) +
    R(1, 236, 102, 22, ink, 2) +
    slash(9, 241, 5) +
    chevron(52, 202, lime, 0.94, 180) +
    bolt(20, 171) +
    bolt(84, 171) +
    R(8, 256, 88, 3, paper),
  1,
  24,
)
for (const [key, fill] of [
  ['up', lime],
  ['down', sun],
])
  await save(key, 50, 52, chevron(25, 36, fill, 0.96))
await save(
  'sign',
  74,
  95,
  R(30, 27, 12, 66, coal, 3) +
    P('M3 10H38V3L71 30L38 57V49H3Z', lime, 4) +
    chevron(29, 30, ink, 0.61, 90) +
    P('M4 15H24L4 37Z', screen) +
    R(21, 86, 31, 6, ink),
)
await save(
  'mast',
  52,
  209,
  P('M9 206L17 31H35L43 206Z', coal, 4) +
    R(21, 46, 8, 145, pool, 3) +
    R(3, 186, 46, 21, coal, 3) +
    slash(8, 190, 2) +
    C(26, 25, 23, purple, 4) +
    C(26, 25, 15, ink) +
    C(26, 25, 8, lime) +
    bolt(26, 25),
  1,
  16,
)
await save('wire', 128, 8, R(0, 0, 128, 8, ink) + R(0, 2, 128, 3, mint))
const wheel = C(29, 16, 14, pool, 4) + C(29, 16, 7, ink) + bolt(29, 16)
await save(
  'pulley',
  62,
  77,
  R(22, 17, 14, 46, purple, 3) +
    P('M6 54L11 68H50L56 54', 'none', 11) +
    P('M6 54L11 68H50L56 54', 'none', 5, lime) +
    wheel,
)
await save('trolley', 58, 55, R(9, 19, 40, 32, purple, 3, 6) + slash(11, 35, 2) + wheel)

// Breakable walls share their joints and ink with the flying halves.
const face =
  P('M4 18H63V68L51 66L47 74L36 71L29 82L22 71L12 74L4 68Z', purple, 4) +
  P('M8 24H55L5 68Z', screen) +
  P('M6 23H18L10 67L6 66Z', pink) +
  P('M7 28L32 40L20 47L43 65L31 44L41 35Z', pink, 2) +
  bolt(55, 26) +
  R(2, 3, 63, 20, ink, 3) +
  slash(7, 7, 3)
await save(
  'wall',
  67,
  163,
  face +
    G(0, 163, face, 1, -1) +
    R(3, 50, 61, 64, ink, 2, 6) +
    R(6, 53, 55, 58, pink, 2, 4) +
    chevron(24, 82, lime, 0.93, 90) +
    P('M9 58H30L9 77Z M59 106H38L59 87Z', screen),
)
await save('slab', 67, 84, face)
const fracture =
  'M3 84L24 92L34 76L42 89L65 79M27 90L22 108L34 115L25 159M39 81L49 56L34 61L40 28L29 4M19 107L6 124M35 61L2 43'
await save('split', 68, 161, P(fracture, 'none', 7, pink) + P(fracture, 'none', 3.5, paper), 1, 16)
for (const [key, f] of [
  ['chip', purple],
  ['rock', slab],
  ['brick', pool],
])
  await save(
    key,
    22,
    18,
    P('M2 6L8 2H19L20 9L13 16L3 13Z', f, 2.7) +
      P('M4 6L15 8L19 4L9 4Z', paper) +
      P('M14 9L19 6L13 15Z', pit),
    1,
    16,
  )
const cog = (n, f) =>
  repeat(n, (i) => G(0, 0, P('M-7 -14L-3 -26L10 -32L7 -16Z', f, 3), 1, 1, (i * 360) / n)) +
  C(0, 0, 22, f, 3)
await save(
  'scrap',
  70,
  70,
  G(
    35,
    35,
    cog(8, coal) +
      C(0, 0, 18, pink, 3) +
      P('M-10 -3L-2 0L-7 5L-9 3Z M10 -3L2 0L7 5L9 3Z', ink, 2) +
      P('M-9 10L-4 7L0 11L4 7L8 10', 'none', 2.5) +
      P('M-13 -6Q-10 -14 4 -15', 'none', 2, paper),
  ),
)
await save(
  'core',
  56,
  58,
  C(28, 29, 26, purple, 3.5) +
    C(28, 29, 21, pink, 3) +
    P('M11 32Q12 10 32 12', 'none', 2, paper) +
    flash(28, 29, 0.29, lime, -31),
)
const ring = (tint) =>
  repeat(4, (i) =>
    G(
      50,
      50,
      P('M-44 -2Q-44 -39 -8 -44', 'none', 8) +
        P('M-44 -2Q-44 -39 -8 -44', 'none', 4, tint) +
        P('M-32 4L-41 -10V10Z', paper, 2),
      1,
      1,
      i * 90,
    ),
  )
await save('pulse', 100, 100, ring(lime), 1, 16)
const sparkle =
  P('M0 -28L5 -6L25 -2L6 5L0 28L-5 5L-24 2L-6 -5Z', lime, 3) +
  P('M0 -16L3 -2L13 0L2 3L0 18L-3 2L-12 1L-2 -2Z', paper)
await save('spark', 18, 20, G(9, 10, sparkle, 0.33))
await save('speed', 112, 13, P('M1 8L110 2L90 9H62L71 6Z', paper) + P('M9 12L64 9L50 12Z', mint))
const blast =
  'M2 46L47 3L38 29L79 6L66 27L137 12L95 35L146 41L88 53L124 75L64 62L91 92L29 62L44 84Z'
await save(
  'burst',
  148,
  95,
  P(blast, pink, 3) +
    G(4, 9, P(blast, lime), 0.81, 0.79) +
    G(1, 21, P(blast, paper), 0.68, 0.51) +
    P('M3 46L105 41L36 49L70 58L26 53Z', mint),
)
const arc =
  P('M5 2Q87 56 7 117Q89 90 103 30L85 50L94 20L75 33Q47 5 5 2Z', mint, 3) +
  P('M15 5Q98 57 14 114Q64 89 78 57L70 59L75 39L63 44Q46 14 15 5Z', paper)
await save('sweep', 109, 119, arc)
await save('shock', 50, 90, G(0, 0, arc, 0.47, 0.75))
await save(
  'snap',
  64,
  64,
  G(32, 32, sparkle, 1.03) + G(32, 32, sparkle, 0.64, 0.64, 42) + C(32, 32, 8, paper),
)
await save(
  'counterFlash',
  134,
  86,
  G(63, 43, sparkle, 2.46, 1.42, -7) +
    G(60, 45, sparkle, 1.6, 0.85, 52) +
    G(60, 45, sparkle, 1.3, 0.76, -52) +
    C(60, 45, 12, paper),
)
await save(
  'wake',
  186,
  51,
  P('M0 4L153 14L107 1L167 8L184 21L167 41L8 50L61 39L1 36L89 23Z', pool) +
    P('M24 6L161 17L173 29L88 37L4 34L116 24Z', mint) +
    P('M36 18L152 18L181 23L62 32L102 24Z', paper),
)
for (const [key, f] of [
  ['bracer', lime],
  ['braceBlue', mint],
])
  await save(
    key,
    42,
    32,
    P('M3 6L21 2L32 5L39 14L36 26L12 30L6 24Z', purple, 3) +
      P('M12 5L22 3L30 6L37 16L34 23L21 25Z', f, 2) +
      P('M22 7L27 8L32 15', 'none', 2, paper) +
      bolt(11, 16),
  )
await save('shield', 70, 70, G(0, 0, ring(mint), 0.7) + G(35, 34, sparkle, 0.8))
await save('impact', 112, 88, G(0, 0, P(blast, sun, 3), 0.75, 0.9) + G(41, 45, sparkle, 1.36))

// Relay A and B have opposing arrows and distinct signal colours. The player
// remains visible through both apertures, even during the exit flash.
for (const k of ['a', 'b']) {
  const enter = k === 'a',
    tint = enter ? mint : lime,
    trim = enter ? pool : pink
  const ellipse = 'M52 10A42 98 0 1 1 51.99 10Z'
  const notch = P('M4 92L12 82L21 96L19 120L6 133Z', pit, 3) + P('M9 100L15 96V117L9 122Z', tint)
  await save(
    'portal-gate-' + k,
    104,
    216,
    P(ellipse, 'none', 19) +
      P(ellipse, 'none', 12, trim) +
      P(ellipse, 'none', 4, paper) +
      P('M51 26C88 29 86 115 74 136Q82 42 51 26Z M51 191Q21 183 26 95Q13 188 51 191Z', tint) +
      notch +
      G(104, 216, notch, 1, 1, 180) +
      P(
        'M33 7L46 2H59L72 8L66 19L47 16L40 19Z M33 209L49 214H59L72 208L66 196L47 200L40 196Z',
        ink,
      ) +
      C(52, 9, 5, tint) +
      C(52, 207, 5, tint),
    0.88,
    24,
  )
  await save(
    'portal-sign-' + k,
    47,
    64,
    chevron(23.5, enter ? 41 : 22, tint, 0.91, enter ? 0 : 180) +
      P(enter ? 'M12 55L23 47L35 55L23 62Z' : 'M12 9L23 1L35 9L23 17Z', paper, 2),
  )
  await save(
    'portal-wave-' + k,
    104,
    216,
    P(ellipse, 'none', 5, paper) +
      P('M3 98Q3 33 39 8M101 118Q101 183 65 208', 'none', 4, tint) +
      G(26, 48, sparkle, 0.53) +
      G(78, 167, sparkle, 0.48),
    0.67,
    16,
  )
  await save('portal-spark-' + k, 14, 20, P('M7 1L13 9L7 19L1 10Z', tint, 2) + C(7, 9, 2, paper))
}
await save(
  'portal-rail',
  480,
  60,
  P('M3 50L30 20H63L87 4H394L413 20H450L477 50Z', pit, 4) +
    R(94, 8, 292, 18, blue, 3) +
    R(102, 11, 276, 8, purple) +
    R(35, 28, 410, 16, pool, 3) +
    repeat(7, (i) => slash(46 + i * 56, 30, 3, i % 2 ? mint : lime)) +
    bolt(88, 16) +
    bolt(392, 16) +
    rim(480, 46),
  0.88,
  16,
)
await save('portal-pulse', 54, 14, P('M2 7L40 2L53 7L40 12Z', paper) + P('M3 7L31 1L24 6Z', lime))

// Keep silhouettes compatible with the three collectible mission icons.
await save('gear', 42, 42, G(21, 21, cog(8, sun) + C(0, 0, 15, lime, 4) + C(0, 0, 7, ink), 0.6))
await save(
  'tape',
  42,
  42,
  G(
    21,
    21,
    R(-18, -14, 36, 28, pink, 3, 3) +
      R(-14, -10, 28, 14, paper, 2, 4) +
      C(-7, -3, 4, pool, 2) +
      C(7, -3, 4, pool, 2) +
      P('M-12 13L-9 8H9L12 13Z', sun, 2),
    1,
    1,
    -12,
  ),
)
await save(
  'seed',
  42,
  42,
  P('M19 30Q-1 28 4 13Q21 14 19 30Z', mint, 3) +
    P('M19 25Q15 6 38 3Q38 27 19 25Z', lime, 3) +
    P('M10 19Q19 24 20 38Q19 22 31 12', 'none', 3) +
    P('M14 38Q13 32 20 31Q27 30 29 38Z', sun, 2),
)
