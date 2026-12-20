// Ember-feather courier. The bill and brow rotate together. Only the flame
// growing out of the brow is on the loose forelock bone.
export function ravenArt({ path, dot, line, group }, base) {
  const ink = "#100c1a",
    plum = "#211632",
    coal = "#37244e",
    gloss = "#563577",
    edge = "#9274b8",
    blood = "#a31038",
    red = "#ff3923",
    orange = "#ff811b",
    gold = "#ffd13d",
    flash = "#fff5c3";
  const art = { ...base };
  const crest =
    path(
      "M-7 -19Q-10 -29 -27 -33L-20 -34Q-29 -36 -32 -46Q-26 -42 -13 -43L-15 -50Q-11 -44 -1 -42Q11 -41 15 -25L6 -19Z",
      ink,
      2,
    ) +
    path("M-24 -42Q-6 -40 2 -35L-4 -40Q8 -37 12 -26L-4 -26Q-8 -34 -21 -37L-14 -37Z", red) +
    path("M-16 -39Q0 -36 4 -30L3 -34Q10 -29 11 -26L3 -27Z", orange) +
    path("M-5 -34Q4 -31 9 -26L6 -26Z", gold) +
    path("M-27 -43L-19 -41L-21 -40Z M-2 -41L3 -39L2 -38Z", flash);
  const mantle =
    path(
      "M-20 -8L-30 -10L-21 -15L-31 -15L-27 -18Q-36 -20 -40 -27L-31 -25L-35 -29Q-23 -25 -18 -30Q0 -40 13 -30Q19 -26 19 -17L16 -5L8 2L-6 3L-14 -3L-22 -2L-17 -7Z",
      plum,
      2.2,
    ) +
    path("M-36 -25Q-27 -22 -15 -27Q-7 -32 3 -31L-14 -23L-11 -22L-25 -20Z", gloss) +
    path("M-27 -22L-13 -26L-17 -23Z M-20 -17L-7 -20L-11 -17Z", edge) +
    path(
      "M-27 -14L-4 -22L-9 -17L-3 -19L-12 -10L-10 -11L-15 -5L-6 1L6 -1L2 -13L14 -25L-5 -26Z",
      ink,
    ) +
    path("M-28 -12L-7 -19L-17 -12L-13 -12L-23 -10L-20 -12Z", red) +
    path("M-16 -15L-3 -20L-12 -14Z", orange);
  const flare =
    path(
      "M-3 -3Q5 -7 0 -20Q4 -19 8 -13L9 -18Q18 -15 18 -8L22 -10L19 -3L21 0L16 3Q11 -3 -3 -3Z",
      ink,
      1.8,
    ) +
    path("M2 -5Q7 -9 4 -15L11 -9L11 -15Q18 -11 16 -3L19 -6L16 1L12 -6L13 -2Z", red) +
    path("M7 -6L9 -9L14 -3L10 -5L11 -3Z", orange) +
    path("M13 -12L16 -9L16 -6Z", gold);
  art.fringe = flare;
  art.head =
    crest +
    mantle +
    path(
      "M-15 -25Q0 -37 13 -28L19 -20L17 -11L11 -4L1 -1L-11 -6L-3 -9L-12 -9L-4 -13L-21 -18L-10 -19Z",
      ink,
      1.45,
    ) +
    path("M-11 -24Q-2 -31 8 -29L3 -27L9 -24L-1 -26L-5 -24L4 -20Z M-4 -7L7 -9L-1 -4Z", coal) +
    path("M-15 -20Q1 -23 15 -15L6 -10Q1 -8 -4 -15Z", red) +
    path("M-7 -19L14 -15Q6 -5 1 -12L-1 -16Z", gold) +
    path("M1 -16L11 -15Q6 -9 4 -12Z", flash) +
    path("M8 -16L11 -15L7 -10Z", ink) +
    path("M-17 -22Q-4 -29 16 -16L13 -15Q-5 -21 -17 -22Z", ink) +
    path("M-3 -23L10 -20L15 -17Z", gloss) +
    path("M2 -6L13 -11L22 -6Q11 3 3 -1L-3 -4Z", plum, 1.7) +
    path("M-2 -5L6 -6L4 -4L11 -5L8 -2L1 -3Z", red) +
    path("M17 -19Q28 -14 25 -3Q21 -8 15 -8L6 -7Q14 -10 17 -19Z", gold, 2.05) +
    path("M14 -11L20 -13L24 -10L24 -6L22 -9L12 -9Z", orange) +
    path("M18 -17Q23 -14 24 -11L19 -14L16 -13Z", flash) +
    path("M17 -12L20 -13L18 -11Z", ink);

  // The turn uses a short front-view beak and a longer three-quarter bill.
  // Eyes stay clear of the side feathers even when the hood turns edge-on.
  const eye =
    path("M-17 -22L-9 -22L-.8 -15Q-5 -7 -12 -13Z", ink, 2) +
    path("M-15 -20L-10 -19L-2 -15Q-8 -9 -11 -14Z", red) +
    path("M-12 -18L-3 -15Q-8 -10 -10 -14Z", gold) +
    path("M-10 -17L-4 -15L-8 -14Z", flash) +
    path("M-7 -17L-5 -16L-7 -12Z", ink);
  const temple =
    path(
      "M-5 -30Q-14 -33 -23 -37L-20 -29L-25 -31Q-24 -25 -20 -21L-25 -17L-19 -17L-23 -9L-14 -11L-19 -4L-9 -7L-1 -1L0 -26Z",
      plum,
      1.9,
    ) +
    path(
      "M-21 -33L-7 -27L-11 -23L-17 -25Z M-22 -19L-15 -22L-17 -19Z M-20 -12L-12 -16L-16 -12Z",
      gloss,
    ) +
    path("M-19 -32L-11 -27L-16 -28Z", edge) +
    path("M-18 -9L-10 -12L-6 -8L-13 -7L-10 -10Z", red);
  for (const quarter of [true, false]) {
    const far = quarter ? ".55" : "1";
    const mask =
      path("M-17 -24Q-14 -34 0 -33Q14 -34 17 -24L15 -12L11 -4L0 3L-13 -4L-17 -13Z", ink, 1.8) +
      path(
        "M-16 -23Q-13 -32 0 -31L-3 -25L0 -19L-7 -23Z M5 -30Q13 -30 16 -24L8 -23L4 -20L6 -25Z",
        coal,
      ) +
      path("M-9 -11L-2 -7L0 1L-11 -6L-5 -6Z M9 -11L2 -7L0 1L12 -6L5 -6Z", gloss) +
      group(quarter ? "translate(2 0) scale(1.15 1)" : "translate(0 0)", eye) +
      group(quarter ? "translate(5 0) scale(-.7 1)" : "scale(-1 1)", eye) +
      (quarter
        ? path("M4 -16Q16 -13 16 1L11 -3L6 -2L-2 -9Z", gold, 1.95) +
          path("M4 -15L11 -5L6 -3L0 -9Z", orange) +
          path("M6 -14Q12 -11 14 -5L8 -11Z", flash) +
          path("M2 -10L7 -8L4 -8Z", ink)
        : path("M0 -16L7 -9L0 2L-7 -9Z", gold, 1.9) +
          path("M0 -13V0L-6 -9Z", orange) +
          path("M1 -13L5 -9L2 -7Z", flash) +
          path("M-5 -10L-2 -8V-7Z M5 -10L2 -8V-7Z", ink));
    art[quarter ? "quarter" : "front"] =
      group("translate(2 -1) scale(.83 1)", crest) +
      group(quarter ? "translate(4 0) scale(1.28 .98)" : "scale(1 1)", temple) +
      group(`translate(${quarter ? 8 : 0} 0) scale(-${far} 1)`, temple) +
      group(quarter ? "translate(6 0) scale(.94 1)" : "translate(0 0)", mask) +
      group(quarter ? "translate(3 -24) scale(.87 1)" : "translate(-10 -24) rotate(-8)", flare);
  }

  art.neck = path("M-6 -9H6L5 2H-4Z", plum, 1.7) + path("M-4 -6L5 -8L0 -2Z", gloss);
  art.coat =
    path(
      "M-12 -19L-8 -23L6 -24L12 -19L16 -10L13 -6L16 1L9 6L-12 4L-10 0L-14 -3L-12 -10Z",
      red,
      2.15,
    ) +
    path("M-12 -14L7 -22L-2 -12L3 -11L-8 -5L4 -4L-6 2L-12 -3L-10 -8Z", blood) +
    path("M1 -19L6 -23L12 -18L14 -11L11 -6L15 1L6 4L7 -5Z", plum, 1.6) +
    path("M6 -17L12 -14L11 -10L8 -13Z M9 -7L13 0L10 -1Z", gloss) +
    path("M-13 0Q0 3 14 -1L15 3Q2 8 -13 4Z", ink, 1.3) +
    line("M-10 2L1 4L10 2", 1.4, gold) +
    path("M0 -19L4 -17L7 -6L5 -1L5 -7Z", gold, 0.93);
  art.waist =
    path("M-13 -8L10 -7L15 5L11 7L1 5L-9 8L-15 5Z", plum, 2) +
    path("M-11 -6L8 -2L2 1L-3 0L-10 5Z", ink) +
    path("M-12 -5H11L12 -2L-12 -1Z", coal, 1) +
    path("M1 -5H8V-1H1Z", gold, 1.1) +
    line("M3 -3H6", 1.3);
  art.strap =
    path("M-4 -1L1 -2L4 17L-1 19Z", plum, 1.5) +
    path("M-4 9L2 8L3 13L-3 14Z", gold, 1.2) +
    line("M-2 11L1 10", 1.2);
  art.collar =
    path("M-14 -6L-5 -4L1 -1L5 -2L14 -6L13 4L7 6L3 3L-7 6L-12 3Z", red, 2) +
    path("M-12 -4L-4 2L4 1L11 -3L7 4L2 2L-8 5Z", blood) +
    path("M-11 -4L2 0L-5 0Z M6 0L13 -4L10 0Z", gold);

  // The bag's round open eye sits below the independent tuft on the roll bone.
  art.pack =
    path("M-16 -8L-13 -13L4 -12L11 -6L12 9L7 14L-2 13L-8 15L-15 11Z", coal, 2.25) +
    path("M4 -9L10 -6L11 9L6 12L3 9Z", red, 1.35) +
    path("M-15 -6L3 -8L4 10L-4 13L-13 10Z", ink, 1.4) +
    path("M-12 6L-8 9L-11 11L-7 11L-4 14L-2 10L3 6L-6 4Z", gloss, 0.95) +
    dot(-6.3, 1.7, 8.5, orange, 1.35) +
    dot(-6.3, 1.7, 6.85, gold, 0.74) +
    dot(-6.2, 1.4, 4.2, ink) +
    dot(-4.8, -0.35, 1.45, flash) +
    path("M-10 8L-6 7L-3 9L-6 13Z", orange, 1.25) +
    path("M-8 8L-4 9L-6 10Z", gold);
  art.roll =
    path("M-10.4 -8L-4 -4L-4 -10L2 -5L9 -7L10 1L6 6L2 1L-8 1Z", plum, 1.85) +
    path("M-9 -6L-2 -2L-2 -6L4 -2L8 -4L5 2L-2 -1L-6 0Z", red) +
    path("M-1 -4L5 0L3 -2L7 -3L5 1Z", gold);

  for (const side of ["near", "far"]) {
    const near = side === "near";
    const cloth = near ? red : blood,
      shade = near ? blood : "#551239",
      rim = near ? orange : red,
      pants = near ? coal : plum,
      seam = near ? gloss : coal,
      light = near ? flash : "#efaf79",
      accent = near ? gold : orange;
    const set = (id, image) => (art[side + id] = image);
    set("Shoulder", dot(0, 0, 6.3, cloth, 1.85));
    set(
      "Arm",
      path(
        "M-7 -1Q-6 -7 1 -6Q7 -6 7 1L6 8L7.6 12L6 14L7 19L1 21L-6 19L-7 13L-5 12L-7 8Z",
        cloth,
        2,
      ) +
        path("M-6 0L-3 6L4 9L-2 10L2 14L-6 16L-3 12L-6 8Z", shade) +
        path("M-4 -5Q5 -6 6 0L5 5L3 0Z", rim) +
        path("M-6 -1L5 3L-2 3L4 6L-3 5L1 8L-4 7Z", plum, 1.05) +
        path("M-5 0L1 2L-3 2Z M-3 4L1 5L-2 5Z", accent) +
        path("M-7 14L0 12L6 13L7 18L2 20L-6 19Z", pants, 1.6) +
        line("M-4 15L2 14L5 15", 1.4, rim),
    );
    set(
      "Hand",
      path("M-6 -1L-1 -5L5 -3L6 4L4 11L3 14H-5L-4 8L-6 5Z", cloth, 1.9) +
        path("M-5 0L3 2L-2 4L1 9L-4 8Z", shade) +
        path("M-4 -2L1 -4L4 -2L5 4L2 1Z", rim) +
        path("M-6 8L5 7L6 13L-5 14Z", plum, 1.7) +
        line("M-3 10L3 9", 1.45, accent),
    );
    set(
      "Glove",
      path("M-6 -2L4 -3L7 2L6 9L2 11L-5 10L-7 6Z", pants, 1.95) +
        path("M-5 3L-3 1L0 3L2 2L6 6L4 9L-5 8Z", ink) +
        path("M-5 -1L3 0L1 3L-3 3Z", cloth) +
        path("M-5 4L-3 5L-3 8L-5 7Z M-2 4L0 5L0 8L-2 7Z M1 5L3 6L3 8L1 8Z", accent) +
        path("M3 -1Q8 -1 7 5L4 6L2 4L4 3Z", seam, 1.22),
    );
    set(
      "Thigh",
      path(
        "M-8 0Q-8 -7 0 -7Q8 -7 8 3L7 8L8 12L8.5 20L3 24L-6 23L-8.5 18L-7 13L-8 9Z",
        pants,
        2.15,
      ) +
        path("M-7 1L0 5L-5 6L-1 10L-5 13L-2 18L-6 15L-6 19L-8 17L-6 12Z", ink) +
        path("M-3 -2L5 2L4 5L1 3Z M1 11L7 8L5 13L2 16L6 15L4 19Z", seam) +
        path("M-6 3L-3 4L-4 11L0 10L-2 19L-3 13L-6 14Z", cloth) +
        path("M-5 3L-4 4L-5 9Z M-3 12L-1 11L-2 14Z", accent),
    );
    set(
      "Knee",
      path("M-4 -3L2 -5L7 -4L8 1L3 5L-3 3Z", pants) + path("M-3 -1L3 -2L7 -4L5 0L-1 2Z", seam),
    );
    // The shin graphic starts at the knee. Its ankle-anchored sprite has
    // a 20-unit offset, shared with the physical lower-leg length.
    set(
      "Shin",
      path("M-4 5H4L4 21H-4Z", light, 1.9) +
        path("M-3 8L2 10L-2 14L-3 18Z", rim) +
        path("M-7 -1L-3 -5L5 -5L8 -1L6 3L7 6L5 9L-4 10L-8 6L-6 3Z", pants, 1.95) +
        path("M-6 0L2 4L5 3L3 7L-4 7L-6 4L-3 4Z", ink) +
        path("M-6 6L5 5L6 9L-5 10Z", seam, 1.4) +
        line("M-3 12H3M-3 14H3", 1.35, cloth),
    );

    // Heel, ball and toe match the rig's contact triangle exactly.
    set(
      "Boot",
      path("M-6.5 7.65L-8 2L-6 -6L-4 -8L2 -7L7 -4L12 -4Q16 -3 16 1L15 5L10 7.65Z", ink, 0.6) +
        path("M-6 2L-5 -5L-3 -6L2 -5L6 -2L11 -2Q15 -1 14 3L10 5L-5 5Z", cloth) +
        path("M-6 -5L-3 -7L2 -6L5 -4L2 -1L-3 -3L-6 1Z", pants, 0.95) +
        path("M-6 3L4 4L14 1L14 4L9 6L-5 6Z", light, 0.9) +
        path("M-6 -1L-1 -3L-2 0L4 -2L1 2L-5 2Z", accent, 0.85) +
        line("M-4 5H-1M1 5H3", 1.05),
    );
    set(
      "Toe",
      path("M5 -2L12 -2Q15 -1 14 2L8 3L5 1Z", cloth, 0.85) +
        path("M1 -2L5 -5L8 -4L9 1L5 2L3 0Z", ink, 0.84) +
        line("M2 -4L4 -1M5 -5L7 -2", 1.12, light) +
        path("M8 2L12 -1L10 1L14 0L13 2Z", accent),
    );
  }

  // Two independent feather chains. Open ends overlap the next bone,
  // keeping ink lines on the outer silhouette as the feathers bend.
  for (const id of ["ribbon", "mid", "stream"]) {
    const rear = id === "stream";
    const contour = "M2.7 -3Q-10 -6 -21 -4L-21 4L-16 3L-18 6L-7 4L-9 6L2.7 3Z";
    art[id] =
      path(contour, rear ? blood : red) +
      line("M2.7 -3Q-10 -6 -21 -4 M-21 4L-16 3L-18 6L-7 4L-9 6L2.7 3", 1.68) +
      path("M-21 -1L-10 -3L-14 0L-2 -2L2 1L-11 1L-18 3L-16 1Z", rear ? red : orange) +
      path("M-20 -2L-10 -2L-16 0Z M-11 1L-4 -1L1 0Z", rear ? orange : gold);
  }
  art.tail =
    path(
      "M2.7 -3Q-5 -8 -16 -6L-13 -4Q-21 -5 -29 -8Q-26 -1 -17 0L-21 3L-13 2L-19 8Q-10 3 2.7 4",
      red,
      1.74,
    ) +
    path("M-26 -6Q-14 -2 -8 -3L-11 -5L1 -2L-6 -1L1 1L-12 4L-8 0Z", orange) +
    path("M-21 -4L-9 -2L-12 -1Z M-8 1L-1 -1L-4 1Z", gold);
  art.tip =
    path(
      "M2.7 -4Q-6 -7 -16 -5L-13 -3Q-20 -3 -29 6L-18 3L-21 7L-11 4L-12 7Q-4 3 2.7 4",
      blood,
      1.75,
    ) +
    path("M-23 3L-12 -2L-14 0L-4 -3L1 -1L-10 2L-7 0Z", red) +
    path("M-11 1L-3 -2L1 -1Z", orange);

  // Leave the lower edge of the portrait under the medal banner.
  const feathers =
    path("M-12 5Q-34 -14 -44 -14L-38 -7L-49 -10L-39 3L-44 4Q-32 6 -23 16Z", red, 2.1) +
    path("M-44 -7L-30 -1L-37 -9L-20 5L-32 1L-28 6Z", orange) +
    path("M-40 -5L-32 0L-36 -1Z", gold);
  const bomber =
    path(
      "M-34 30L-36 24L-31 20L-33 17Q-29 11 -22 9L-26 -1L-22 -5L-7 -3L3 5L17 -3L22 1L20 10Q30 13 31 24L34 30Z",
      red,
      2.4,
    ) +
    path(
      "M-35 24L-26 22L-30 25L-19 22L-14 17L-6 23L-16 29H-33Z M-20 11L-25 1L-19 4L-14 13L-6 17L-12 17Z M17 10L21 15L24 24L31 25L32 29L21 28Z",
      blood,
    ) +
    path("M-31 17L-26 13L-16 12L-25 15L-23 16Z M-23 -1L-11 5L-17 5Z M20 12L25 15L28 20Z", orange) +
    path("M-11 5L9 8L19 3L16 17L18 30H-4L-7 17Z", plum, 1.7) +
    path("M-6 14L8 19L16 12L13 21L10 21L7 28L3 21L0 21Z", gold, 1.1) +
    path("M-3 17L7 21L14 16L10 21L7 24L5 20Z", orange) +
    path("M-22 9L-15 10L-10 14L-16 30H-24L-17 16Z", coal, 1.8) +
    path("M-19 17L-10 20L-13 25L-22 22Z", gold, 1.3) +
    line("M-18 20L-14 21M-30 20L-25 19M24 18L20 21L25 21", 1.6) +
    path("M-13 2L0 -2L16 2L10 10L-1 11L-9 7Z", blood, 1.7) +
    path("M-12 3L3 6L15 2L7 8L0 8Z", orange) +
    path("M-9 5L-3 12L-1 30H-4L-5 14Z M18 6L19 15L21 29H18L16 15Z", gold, 1.02);
  art.finish = group(
    "translate(250 273) scale(4.8)",
    feathers +
      group("translate(-29 7) rotate(11)", art.pack) +
      group("translate(-27 -2) rotate(11)", art.roll) +
      bomber +
      group("translate(1 2) rotate(-5) scale(1.1)", art.quarter),
  );
  return art;
}
