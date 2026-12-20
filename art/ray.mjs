// Ray wears a hard-shell diving suit. The swept wings meet the earpieces
// and two short cephalic fins ride the forelock joint above the visor.
export function rayArt({ path, dot, line, group }, base) {
  const ink = "#100f27",
    night = "#242053",
    cobalt = "#35468b",
    deep = "#124779",
    blue = "#107fb3",
    sea = "#05b7bf",
    cyan = "#21f4e1",
    foam = "#eafff6",
    mist = "#9adada",
    lemon = "#e8ff35",
    zest = "#9ac623";
  const art = { ...base };

  const wing =
    path("M-6 -32Q-20 -36 -39 -49C-34 -41 -36 -31 -27 -24L-35 -24Q-29 -12 -16 -11L-22 -8Q-10 -4 -5 -9L1 -20Z", blue, 2.25) +
    path("M-36 -45Q-22 -35 -7 -31L-10 -23L-22 -28L-17 -23Q-30 -25 -36 -45Z", cyan) +
    path("M-33 -42Q-24 -35 -13 -33L-19 -32L-17 -30Z", foam) +
    path("M-30 -36Q-26 -31 -17 -28L-20 -26L-12 -22L-17 -21Q-25 -25 -30 -36Z", deep) +
    path("M-32 -23L-15 -18L-18 -13Q-24 -14 -32 -23Z", sea) +
    path("M-30 -21L-21 -18L-24 -18L-18 -15Z", lemon) +
    path("M-22 -24L-11 -22L-17 -18Z M-25 -13L-12 -16L-10 -7L-17 -8L-14 -10Z", ink);
  const ear = (x, y, scale) =>
    group(
      `translate(${x} ${y}) scale(${scale} 1)`,
      dot(0, 0, 8.6, night, 2.1) +
        dot(0.45, -0.3, 6.9, sea, 1.1) +
        path("M-5 -2Q-3 -7 3 -6L-1 -4Z", foam) +
        dot(0.6, 0, 5, ink) +
        path("M0 -4H4L1 -.8L4 -1L-1 4L-.2 1L-3 1Z", lemon),
    );
  art.head =
    path("M-19 -9Q-26 -36 -8 -40Q12 -45 24 -28L26 -22L22 -19L21 -9L17 1L9 2L-8 -2Z", sea, 2.25) +
    path("M-19 -13L-10 -31L-6 -24L5 -25L2 -5L14 0L-7 -3Z", deep) +
    path("M-12 -36Q6 -46 20 -29L24 -24L10 -27L13 -24L-3 -28Z", cyan) +
    path("M-7 -37Q1 -41 10 -36L6 -36L10 -33L1 -35L3 -36Z", foam) +
    path("M-6 -14Q-3 -26 13 -25L24 -23L23 -12L19 -1Q18 3 12 2L2 -2L-4 -7Z", ink, 1.9) +
    path("M-2 -10L2 -18L4 -11L7 -13L12 -5L19 -7L17 -.5L11 -.2Z", night) +
    path("M16 -21L22 -22L22 -16Z M6 -23L12 -24L16 -20Z", cobalt) +
    path("M1 -23L13 -18L11 -21L21 -15L19 -9L11 -10L6 -16L10 -15Z", lemon) +
    path("M8 -19L15 -15L12 -18L19 -15L17 -13Z", foam) +
    line("M3 -8L5 -5M7 -6L8 -3", 1.3, cyan) +
    wing +
    ear(-8.3, -15.5, 1);
  art.fringe =
    path("M-2 -6Q4 -14 2 -23Q12 -18 13 -11Q17 -14 18 -19Q24 -16 23 -7L25 -4L15 -3L10 -5L11 -2L-2 1", cyan, 1.9) +
    path("M5 -19Q13 -14 10 -9L8 -6L8 -12L4 -8Z M20 -16L22 -9L19 -6L16 -8Z", blue) +
    path("M-1 -1L8 -6L6 -3L17 -7L15 -5L22 -6L24 -4L15 -4L10 -5L10 -3Z", sea) +
    path("M4 -19L8 -14L5 -15Z M18 -16L19 -11L14 -8Z", foam);

  // Draw the fins into the turnarounds where the forelock joint is hidden.
  const face =
    path("M-18 -16Q-21 -37 0 -39Q18 -38 19 -16L14 -6L-14 -7Z", sea, 2.1) +
    path("M-15 -25Q-10 -38 1 -37Q14 -36 16 -24L7 -26L1 -23L-6 -25Z", cyan) +
    path("M-14 -21Q-10 -27 0 -23Q11 -27 15 -21L13 -8L8 0L0 3L-9 0L-14 -9Z", ink, 1.9) +
    path("M-11 -22L-5 -22L-1 -16Z M4 -22L12 -22L13 -18Z", cobalt) +
    path("M-11 -8L-4 -7L0 -12L4 -7L11 -8L6 -.5L0 1L-6 -.5Z", night) +
    path("M-13 -20L-6 -16L-8 -19L-1.3 -14L-3 -10L-8 -10Z M13 -20L6 -16L8 -19L1.3 -14L3 -10L8 -10Z", lemon) +
    path("M-10 -17L-4 -14L-6 -13Z M10 -17L4 -14L6 -13Z", foam) +
    line("M-6 -6L-4 -4M6 -6L4 -4", 1.4, cyan) +
    path("M-17 -23Q-9 -31 -10 -46Q-2 -42 0 -33Q3 -42 10 -46Q9 -31 17 -23L9 -24L0 -21L-9 -24Z", cyan, 1.85) +
    path("M-8 -42L-5 -32L-11 -27L-6 -28L0 -23L6 -28L11 -27L5 -32L8 -42Q1 -35 0 -29Q-2 -36 -8 -42Z", blue) +
    path("M-8 -44L-3 -38L-6 -39Z M8 -43L7 -36L5 -39Z", foam);
  for (const quarter of [false, true]) {
    const far = quarter ? "translate(10 0) scale(-.38 .92)" : "scale(-.64 1)";
    const near = quarter ? "translate(-2 0) scale(.94 1)" : "scale(.64 1)";
    art[quarter ? "quarter" : "front"] =
      group(far, wing) +
      group(near, wing) +
      group(quarter ? "translate(5 0) scale(.94 1)" : "translate(0 0)", face) +
      ear(quarter ? 20 : 15.5, -15, quarter ? 0.42 : 0.61) +
      ear(quarter ? -13 : -15.5, -15, quarter ? 0.84 : 0.61);
  }

  art.neck = path("M-6 -9H7L5 2H-5Z", night, 1.9) + line("M-4 -4L4 0", 1.6, sea);
  art.coat =
    path("M-12 -19L-5 -24L9 -22L15 -15L13 -7L16 -3L14 4L8 6L-13 4L-10 -1L-14 -5Z", blue, 2.15) +
    path("M-12 -17L-3 -15L-4 -10L6 -4L1 -2L8 4L-11 3L-8 0L-12 -6L-7 -8Z", deep) +
    path("M-4 -22L9 -21L14 -14L8 -11L10 -14L-2 -13L1 -16L-9 -16Z", cyan) +
    path("M-6 -13L4 -12L1 -10L9 -7L4 -6Z", sea) +
    path("M9 -18L14 -13L12 -6L15 -3L9 2L5 -4L7 -9L5 -11Z", foam, 1.25) +
    path("M12 -12L10 -7L13 -4L9 -4L10 0L6 -5Z", mist) +
    path("M-11 0Q3 3 15 -1L14 4L6 5L-12 4Z", night, 1.4) +
    line("M-8 2L3 3", 1.25, cyan) +
    path("M-1 -14L5 -15L-3 -3L-8 -3Z", ink, 1) +
    path("M-5 -6L-1 -7L-2 -4L-6 -3Z", lemon);
  art.strap =
    path("M-4 -2H1L3 15L-1 18L-4 15Z", night, 1.6) +
    path("M-4 10L3 9L3 14L-4 15Z", mist, 1.3) +
    line("M-2 12L1 12", 1.3);
  art.waist =
    path("M-13 -8L11 -9L15 2L13 7L2 5L-8 8L-15 6Z", night, 2) +
    path("M-12 -4L8 -5L3 0L12 5L4 4L0 2L-7 7L-13 5Z", ink) +
    path("M-12 -8L11 -7L12 -3Q0 0 -13 -2Z", deep, 1.45) +
    path("M-12 -3L-3 -4L-3 1L-9 4L-13 2Z", cobalt, 1.4) +
    line("M-10 0L-6 -1", 1.6, lemon);
  art.collar =
    path("M-13 4Q-16 1 -13 -6L-4 -4L3 0L8 5L1 6Z", sea, 2) +
    path("M-13 -2L-6 0L-9 1L0 5L-12 3Z", deep) +
    path("M-10 -5L3 -1L14 -6L13 3L7 6L-2 2Z", lemon, 1.8) +
    path("M-5 -2L4 1L11 -2L8 1L12 1L8 4Z", zest);

  // A two-part capacitor with a luminous lightning cut-out on the back.
  art.pack =
    path("M-16 -7L-11 -13L5 -12L11 -7L12 7L7 14L-10 15L-16 10Z", night, 2.2) +
    path("M4 -10L10 -6L11 7L6 12L4 10Z", blue, 1.3) +
    line("M7 -4L8 4L6 7", 1.7, cyan) +
    path("M-14 -5L-9 -9L3 -8L3 9L-1 13L-11 12L-14 9Z", ink, 1.3, sea) +
    path("M-7 -6L1 -6L-5 1L1 0L-11 12L-7 4L-12 5Z", lemon) +
    path("M-6 -5L-2 -5L-9 2Z", foam) +
    line("M-14 10L-11 13M0 12L2 10", 1.7, cyan);
  art.roll =
    path("M-10 0L-9 -6L-5 -8L7 -7L10 -4L9 2L6 4L-7 3Z", deep, 1.9) +
    path("M-8 -4L-5 -6L7 -5L5 -1L-8 -2Z", cyan) +
    path("M-5 -6L-6 2L-3 3L-1 -7Z", night, 1.2) +
    line("M1 -4L4 -4", 1.3, foam);

  for (const side of ["near", "far"]) {
    const near = side === "near",
      shell = near ? sea : blue,
      rim = near ? cyan : sea,
      fold = near ? blue : deep,
      fabric = near ? night : "#1b193e",
      edge = near ? cobalt : "#2c3065",
      light = near ? foam : mist,
      flash = near ? lemon : zest;
    art[side + "Shoulder"] =
      dot(0, 0, 6.2, shell, 1.9) +
      path("M-3 -5Q1 -7 5 -2L0 -3Z", rim);
    art[side + "Arm"] =
      path("M-7 -1Q-5 -7 1 -6Q8 -5 7 2L6 7L8 10L6 14L7 17L4 20L-4 21L-7 18L-6 14L-8 12L-6 8Z", shell, 1.8) +
      path("M-6 0L0 5L-1 1L5 8L2 11L6 10L0 14L5 17L-6 18L-4 13L-7 12L-3 9Z", fold) +
      path("M-5 -2Q-2 -7 4 -4L6 1L1 -1L4 4L-1 1Z", rim) +
      path("M-6 2L3 -1L5 4L-4 8Z", fabric, 1.2) +
      path("M-4 3L0 1L-1 5L-4 6Z M1 1L3 1L2 4L0 5Z", flash) +
      path("M-5 12L-1 9L-2 12L5 10L2 15Z", rim) +
      path("M-6 14L-1 16L6 14L6 18L1 20L-6 18Z", light, 1.55);
    art[side + "Hand"] =
      path("M-7 -1L-3 -5L5 -4L7 1L5 11L2 14L-5 12L-5 8L-7 6Z", shell, 1.95) +
      path("M-6 -1L-2 3L4 -1L2 6L4 8L-4 10L-3 6L-6 5Z", fold) +
      path("M-4 -4L5 -3L5 0L-3 2Z", light, 1.3) +
      path("M-6 8L5 7L6 13L-5 15Z", fabric, 1.6) +
      line("M-4 11L0 10M3 10L4 10", 1.6, flash);
    art[side + "Glove"] =
      path("M-6 -2L4 -3L7 1L6 7L2 11L-4 10L-7 7Z", fabric, 1.9) +
      path("M-5 0L1 -2L3 1L-1 4L-5 3Z", shell) +
      path("M-6 5L-3 3L0 4L2 3L5 6L4 9L0 11L-5 9Z", light, 1.5) +
      line("M-3 4L-2 7M1 4L2 7", 1.15) +
      path("M2 0L5 -1L7 2L5 6L2 5L3 3L1 2Z", rim, 1.4);
    art[side + "Thigh"] =
      path("M-8 -2Q-6 -9 3 -6L8 -2L7 6L8.5 11L7 14L8 20L4 24L-5 23L-8 19L-7 13L-8.5 9Z", fabric, 2) +
      path("M-7 -1L-3 4L0 3L-3 8L2 13L-2 12L-4 17L-1 21L-7 19L-5 12L-8 8Z", ink) +
      path("M3 0L7 4L5 6L7 12L3 15L4 9L0 8Z", edge) +
      path("M-6 4L-2 6L-3 11L-5 10L-4 18L-7 13Z", rim) +
      path("M-2 13L5 10L2 14Z", flash);
    art[side + "Shin"] =
      path("M-5 6L5 5L4 22L-4 22Z", fabric, 1.9) +
      path("M-3 10L2 12L0 17L-3 16Z", edge) +
      path("M-7 -3L0 -5L7 -4L8 1L6 4L7 7L2 10L-6 9L-8 5L-6 3Z", fabric, 1.95) +
      path("M-6 0L0 5L6 2L2 8L-6 6Z", ink) +
      path("M-6 6L5 5L5 9L-5 10Z", edge, 1.4) +
      line("M-3 12H3M-3 14H3", 1.25, rim) +
      path("M-5 16L5 15L5 20L-4 21Z", flash, 1.55);
    art[side + "Knee"] =
      path("M-4 -2L2 -6L8 -4L7 2L0 4L-4 2Z", fabric) +
      path("M-3 -2L1 -4L6 -3L4 1L0 2Z", edge) +
      line("M0 -2L3 -2", 1.2, shell);
    // Only the fasteners and cap flex. Keep the ankle, heel, flat sole
    // and rising tip on the same three contacts used by stride.ts.
    art[side + "Boot"] =
      path("M-6.5 7.65L-8 2L-6 -6L-4 -8L2 -7L7 -4L12 -4Q16 -3 16 1L15 5L10 7.65Z", ink, 0.6) +
      path("M-6 1L-5 -5L-3 -6L2 -5L7 -2L12 -2L14 2L10 5L-6 5Z", shell) +
      path("M-5 -5L-1 -4L-4 0L-1 1L-6 4Z", fold) +
      path("M-6 2L3 3L14 1L14 4L9 6L-5 6Z", light, 0.85) +
      path("M-5 -6L-3 -7L2 -6L5 -4L2 -2L-5 -3Z", flash, 1.1) +
      path("M-5 2L1 -3L0 0L6 -2L0 3L1 1Z", rim, 0.7) +
      line("M-4 4L-2 4", 1.1, fold);
    art[side + "Toe"] =
      path("M4 -2L11 -2Q15 -1 14 2L10 3L6 3Z", rim, 0.9) +
      path("M0 -2L4 -5L8 -4L9 0L5 1Z", flash, 0.95) +
      line("M2 -4L4 -1M5 -5L7 -2", 1.15) +
      line("M10 -1L12 0", 1.25, light);
  }

  for (const id of ["ribbon", "mid", "stream"]) {
    const low = id === "stream";
    art[id] =
      path("M3 -3Q-10 -2 -21 -4L-21 4Q-11 5 3 3Z", low ? sea : lemon) +
      line("M3 -3Q-10 -2 -21 -4M-21 4Q-11 5 3 3", 1.7) +
      path("M-21 0L-13 2L-15 0L0 2L-9 3L-21 3Z", low ? blue : zest) +
      path("M-20 -3L-7 -1L-15 -1Z", low ? cyan : "#ffffc7");
  }
  art.tail =
    path("M3 -3L-13 -7L-10 -4L-29 -6L-19 1L-22 3L-10 3L-14 8L3 3", lemon, 1.65) +
    path("M-23 -4L-13 1L-4 0L-6 -2L2 2L-10 5L-8 2L-18 2L-16 1Z", zest);
  art.tip =
    path("M2 -3Q-8 -5 -16 -2L-13 0L-29 8L-14 5L-17 8L2 3", sea, 1.7) +
    path("M-20 5L-7 -1L-11 -2L0 -2L-5 1Z", cyan);

  // A victory sign and windblown hood fill the results medal. The runner's
  // three-quarter drawing gives the same shape to the helmet in close-up.
  const scarf =
    path("M-8 10Q-20 1 -30 -1L-29 -5L-43 -6L-36 1L-41 2L-27 7L-27 5L-13 12Z", lemon, 1.95) +
    path("M-38 -4L-29 -1L-34 -1L-25 3L-28 4L-18 7L-28 3L-28 6L-38 2L-34 1Z", zest) +
    path("M-17 11Q-29 5 -40 9L-35 11L-42 16L-33 14L-37 18Q-26 14 -19 16Z", sea, 1.85) +
    path("M-35 10Q-28 7 -21 12L-34 13L-30 11Z", cyan);
  const jacket =
    path("M-34 32L-38 28L-35 19Q-34 14 -25 10L-27 4L-21 -2L-13 -4L5 -1L16 7L24 9L28 17L32 30L26 32Z", blue, 2.3) +
    path("M-34 22L-28 16L-25 17L-15 12L-12 14L-4 16L2 30L-34 30L-36 28L-30 27Z", deep) +
    path("M-34 20Q-30 13 -24 13L-20 12L-15 14L-21 18L-20 16L-28 22L-28 19L-32 24Z M-12 14L-3 16L1 22L-9 20L-7 18Z M15 7L23 10L27 18L20 16L21 13L14 15Z", cyan) +
    path("M-25 9L-19 13L-14 9L-7 14Q-15 18 -17 32H-25L-20 18Z", night, 1.6) +
    path("M-19 18L-12 20L-14 25L-21 23Z", mist, 1.45) +
    line("M-18 21L-15 22", 1.5) +
    path("M-32 19L-24 17L-29 22L-24 21L-36 30L-32 24L-35 24Z", lemon, 1.05) +
    path("M2 15L13 9L17 20L13 19L18 29L16 32H6Z", foam, 1.75) +
    path("M13 13L11 19L14 19L10 24L15 23L16 30L8 31L5 20Z", mist) +
    line("M-3 13L0 18L5 31M-12 26L-6 28M19 15L18 23L22 27", 1.7) +
    path("M-26 5L-21 0L-11 -1L-3 11L-12 14L-24 10Z", sea, 1.8) +
    path("M-24 5L-21 2L-11 5L-16 6L-12 10L-21 6Z", cyan) +
    path("M-18 -4L0 -1L12 -2L16 5L6 16L-7 11L-16 6Z", lemon, 2) +
    path("M-14 0L-3 5L-6 5L5 10L13 5L6 14L-6 10L-13 5Z", zest) +
    path("M-2 4L10 2L5 6Z", foam) +
    path("M-2 14L-4 20L-6 21L-6 17Z", foam, 1.4);
  const victory =
    path("M20 29L18 24L20 19L19 16L23 9L34 7L38 14L36 17L39 24L37 28L32 32L22 32Z", sea, 2.2) +
    path("M22 18L28 15L35 17L29 19L36 20L29 24L33 24L27 31H22L19 25Z", blue) +
    path("M23 13L35 11L36 16L31 20L26 18L29 15L21 17Z", foam, 1.5) +
    path("M21 8L33 5L36 12L23 15Z", night, 1.9) +
    line("M25 12L31 10", 1.7, lemon) +
    path("M24 10L19 4L18 -2L21 -4L24 -4L21 -16Q21 -21 25 -18L29 -7L34 -18Q38 -21 39 -16L34 -4L37 -1L36 5L33 9Z", night, 2) +
    path("M22 -15Q21 -19 25 -17L27 -12L23 -10Z M33 -13L35 -17Q38 -19 38 -15L36 -11Z", cyan) +
    line("M24 -7L27 -8M32 -9L35 -8", 1.5, foam) +
    path("M19 1L19 -3L23 -5L26 -3L29 -5L32 -2L30 3L27 4L25 2L23 4Z", foam, 1.55) +
    line("M25 -3L25 2", 1.3) +
    path("M35 2L30 -1L26 1Q23 4 27 5L31 5L33 8Z", sea, 1.65) +
    path("M28 1L31 0L33 2L30 2Z", cyan);
  art.finish = group(
    "translate(228 263) scale(4.85)",
    scarf + jacket + group("rotate(-5)", art.quarter) + victory,
  );
  return art;
}
