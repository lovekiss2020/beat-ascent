import sharp from "sharp";
const out = (process.env.P || process.cwd()) + "/assets/sprites/ui-";
const ink = "#092c2b",
  sand = "#fff5d5",
  gold = "#ffcc37",
  mint = "#6befbb";
function asset(key, w, h, body) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w * 1.25 +
    '" height="' +
    h * 1.25 +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '"><g stroke-linejoin="round">' +
    body +
    "</g></svg>";
  return sharp(Buffer.from(svg))
    .png({ palette: true, colours: 56 })
    .toFile(out + key + ".png");
}
const path = (d, c, s = "none", b = 0) =>
  '<path d="' +
  d +
  '" fill="' +
  c +
  '" stroke="' +
  s +
  '" stroke-width="' +
  b +
  '"/>';
for (const [key, c] of [
  ["go", "#ff5128"],
  ["pine", "#10514a"],
  ["paper", sand],
  ["lime", gold],
]) {
  const d = "M25 6H351L332 93H5Z";
  const b =
    path("M25 7H354L335 101H4Z", ink, ink, 5) +
    path(d, c, ink, 5) +
    path("M28 10H344L342 15H30L16 68Z", "#ffffff50") +
    path("M10 88L325 82L334 51L329 89Z", "#19150f36") +
    path(
      "M22 76L34 27H42L29 76ZM37 76L49 27H54L41 76Z M306 27L322 51L296 76H283L307 51L293 27Z M325 27L338 51L315 76H308L329 51L317 27Z",
      key === "go" ? sand : "#092c2b4a",
    );
  await asset(key, 360, 105, b);
}
for (const on of [0, 1]) {
  await asset(
    "star" + on,
    90,
    90,
    path(
      "M45 6L57 31L85 35L65 55L69 83L45 69L19 83L25 55L4 35L32 31Z",
      on ? "#ffb01f" : "#bbccb3",
      ink,
      5,
    ) +
      path(
        "M45 13L54 34L78 37L58 50L45 61L25 74L29 52L12 37L36 35Z",
        on ? gold : "#e5e6d0",
      ) +
      path("M15 38L36 36L45 17L42 41Z", sand),
  );
}
let bits = "";
for (let j = 0; j < 52; j++)
  bits +=
    '<circle cx="' +
    ((j % 13) * 8 + 6) +
    '" cy="' +
    (Math.floor(j / 13) * 9 + 5) +
    '" r="' +
    (3.6 - (j % 13) * 0.24) +
    '" fill="#0c3632"/>';
await asset("dots", 112, 42, bits);
for (const [key, cc] of [
  ["rail", ink],
  ["slip", sand],
]) {
  await asset(
    key,
    752,
    105,
    path("M19 3H732L749 15L735 90L718 102H4L4 86Z", cc, ink, 5) +
      path("M31 7H721L704 11H30Z M20 23L13 78L26 17Z", "#ffffff45") +
      path("M733 46L726 90L654 97H721L733 87Z", "#00000045"),
  );
}
await asset(
  "badge",
  160,
  50,
  path("M1 42L14 9L8 4L158 1L150 8L159 6L147 37L150 44L7 49L16 42Z", ink) +
    path("M24 46L132 42L120 46Z", mint),
);
