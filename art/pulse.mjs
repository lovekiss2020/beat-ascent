// Pulse uses the same articulated limbs and sole outline as Volt. The bill
// sits behind the head and the cyan forelock has its own moving joint.
export function pulseArt({ path, dot, line, group }, base) {
  const ink = "#110c17",
    black = "#191328",
    white = "#fff9ed",
    pink = "#ff2788",
    rose = "#ad1062",
    coral = "#ff92c6",
    cyan = "#17f3e7",
    ice = "#a4fff9",
    sea = "#009daa",
    violet = "#8f46df",
    light = "#c788ff",
    shade = "#492479",
    lime = "#e1ff07",
    acid = "#9ec610",
    skin = "#c06939",
    tan = "#853d2d",
    glow = "#ec9755";
  const art = { ...base };
  const headset = (x, y, sx = 1) =>
    group(
      `translate(${x} ${y}) scale(${sx} 1)`,
      dot(0, 0, 9.5, black, 1.9) +
        dot(-0.7, 0, 7.5, violet, 1.15) +
        line("M-7 -2 Q-6 -6 -2 -6.4", 1.5, light) +
        dot(-0.7, 0, 4.9, ink) +
        dot(-0.7, 0, 2.9, white) +
        dot(-0.7, 0, 1.36, "#4d2062") +
        path("M2 5L5 2L4 5L1 6Z", pink),
    );
  const hat =
    path("M-18 -19Q-20 -36 -9 -40Q4 -45 13 -35L17 -26L-13 -13Z", pink, 2.1) +
    path("M-17 -29L-12 -24Q-10 -37 -6 -40Q-11 -32 -7 -25L10 -30L13 -28L-15 -17Z", rose) +
    path("M-14 -35Q-10 -41 0 -40Q-11 -38 -13 -32Z", coral) +
    line("M-5 -40Q3 -37 4 -30", 0.96, rose) +
    path("M-16 -21L-4 -25L-2 -20L-18 -14Z", pink, 1.2) +
    path("M-19 -20Q-29 -18 -36 -12Q-31 -10 -18 -13L-10 -17L-11 -20Z", pink, 2) +
    path("M-33 -12Q-25 -17 -13 -17L-19 -14Z", shade, 1.1) +
    path("M4 -30Q4 -38 12 -34L16 -29Z", ink, 1.05) +
    line("M5 -31L14 -33", 1.5, cyan) +
    dot(-4, -41.3, 1.7, pink, 1.1) +
    dot(-12, -31.5, 1, ink);
  const band = line("M-12 -16 Q-11 -29 3 -32", 5.2) + line("M-12 -18 Q-10 -27 1 -31", 1.22, light);
  art.head =
    path(
      "M-19 -14Q-20 -36 4 -31Q19 -31 20 -22Q20 -18 19.1 -15.2C18.5 -13.2 20.2 -11.9 21.6 -9.8Q22.4 -8.5 19.3 -8.1L19 -7Q20 -6.2 19 -5.4Q19.5 -4.5 18.2 -3.8C17.3 -1 16.6 1.1 13.1 1Q7 .9 -7 -5Z",
      skin,
      2.1,
    ) +
    path("M-9 -19L17 -26L18 -20L13 -21L9 -18L6 -19L4 -12L5 -9Q6 -3 13 .5Q7 1 -6 -4Z", tan) +
    path("M18 -12.6L20.3 -9.5L18.5 -9.6Z M13 -.8L15.9 -2Q15 -.6 13 -.8Z", glow) +
    path("M16.6 -9.3Q17.7 -8.6 19.8 -9L18.3 -7.7Z", tan) +
    path(
      "M-19 -16Q-23 -32 -8 -32L9 -27L5 -21L5 -15L1 -17L-1 -7L-14 -6L-22 -8L-17 -11L-23 -10Z",
      ink,
      1.45,
    ) +
    hat +
    band +
    path("M0 -18L-3 -24L6 -31L17 -31L21 -20L14 -23L10 -20L11 -24L4 -17L4 -20Z", sea, 1.6) +
    path("M0 -22L8 -30L15 -26L7 -23L3 -19L4 -23Z", cyan) +
    path("M8.8 -18.3Q10.8 -19.3 13.7 -18.5L17.3 -17.3Q16.7 -16.1 14 -17Z", ink, .62) +
    path("M9.8 -14.9Q13.3 -15.7 16.3 -14.6Q16.6 -10.4 14.3 -10.8Q12 -11 9.8 -14.9Z", white, .94) +
    line("M9.5 -15Q12.4 -15.6 16.5 -14.7", 1.15) +
    dot(14.6, -13.2, 2.08, ink) +
    path("M13.3 -12.4L16 -12.7Q15.1 -11 13.3 -12.4Z", violet) +
    dot(15.2, -14, .68, white) +
    line("M8.2 -11.1L7.2 -10M10.1 -10.3L9.2 -9.2", .87, glow) +
    path("M12.6 -6.9Q15.2 -5.9 19.1 -6.2L18.8 -5.7Q14.9 -4.5 12.6 -6.9Z", ink, .5) +
    line("M15.8 -4.3L17.1 -4.2", .72, glow) +
    headset(-7.5, -13.7, 0.98);
  art.fringe =
    path(
      "M-3 0Q-2 -6 9 -7L5 -13Q12 -12 15 -8L24 -13L21 -6Q28 -5 29 3L22 0L22 4L15 -2L8 4L10 -2L2 3L4 -2Z",
      cyan,
      1.85,
    ) +
    path(
      "M7 -12L14 -7L10 -7Z M16 -6L22 -11L19 -5L26 -2L23 -2L20 -3L21 2L15 -3L10 1L11 -4L5 0L7 -4Z",
      sea,
    ) +
    path("M1 -3Q6 -7 13 -6L9 -5L10 -4Z M17 -5L23 -4L20 -4L20 -2Z", ice);

  // The profile fringe is hidden during a turn, so each angle includes
  // its own bangs, cap and a second earpiece behind the cheek.
  for (const quarter of [true, false]) {
    const face = group(
      quarter ? "translate(5 0) scale(.94 1)" : "translate(0 0)",
      path("M-14 -16Q-14 -29 0 -29Q15 -30 14 -15L12 -7Q7 2 0 2Q-9 1 -13 -9Z", skin, 1.88) +
        path("M-13 -14L-8 -16L-8 -11L-4 -10L-7 -8L-4 -3L2 1Q-11 0 -13 -14Z", tan) +
        path("M-12 -22L11 -25L11 -20L5 -17L6 -20L0 -18L-1 -16L-6 -20L-9 -15Z", tan) +
        path("M-10 -15L-3 -13Q-3 -8 -7 -10Z M4 -13L11 -15L9 -10Q4 -9 4 -13Z", white, 1.2) +
        line("M-10 -17L-3 -14.5M4 -14.5L11 -17", 1.9) +
        dot(-5.3, -12.4, 1.94, ink) +
        dot(7.8, -12.4, 1.94, ink) +
        dot(-5, -13, 0.58, white) +
        dot(8.1, -13, 0.58, white) +
        path("M1 -12L3 -9L.5 -9Z", glow) +
        path("M-5 -7Q1 -5 8 -8Q3 .7 -5 -7Z", white, 1.26) +
        line("M-9 -9L-10 -8M10 -9L11 -8", 1, tan),
    );
    art[quarter ? "quarter" : "front"] =
      path("M-20 -10L-18 -26L-9 -32L11 -32L18 -23L19 -8L14 -9L12 -5L-13 -4Z", ink, 1.6) +
      group(quarter ? "translate(-1 0)" : "translate(0 0) rotate(14 0 -23) scale(.96 1)", hat) +
      line("M-16 -13 Q-15 -32 -2 -33Q15 -36 17 -13", 4.5) +
      line("M-16 -16Q-15 -30 -2 -32Q14 -35 16 -17", 1.15, light) +
      headset(quarter ? 16 : 15, -14, 0.59) +
      face +
      group(
        quarter ? "translate(4 0)" : "translate(0 0)",
        path(
          "M-14 -16L-16 -24L-10 -28L-15 -30L-4 -31L-8 -37L2 -32L12 -37L10 -31L18 -27L14 -27L17 -19L9 -23L10 -19L2 -23L-4 -17L-3 -23L-11 -17L-10 -21Z",
          cyan,
          1.8,
        ) +
          path(
            "M-13 -19L-13 -23L-7 -26L-8 -21L1 -27L-1 -21L3 -25L8 -22L7 -26L15 -22L9 -28L4 -27L9 -33L8 -29L13 -28L15 -21L8 -24L9 -21L2 -24L-3 -19L-2 -25Z",
            sea,
          ) +
          path("M-11 -26L-6 -30L2 -30L-3 -29L-1 -28L-5 -26L-4 -28Z M3 -30L10 -34L6 -30Z", ice),
      ) +
      headset(quarter ? -11 : -15, -13.7, quarter ? 0.85 : 0.6);
  }

  art.neck = path("M-6 -9H7L4 2H-5Z", tan, 1.9);
  art.coat =
    path("M-11 -20L8 -23L14 -14L13 -4L16 2L11 6L-13 4L-10 -1L-14 -6Z", violet, 2) +
    path("M-12 -18L5 -21L-3 -14L4 -9L-5 -3L6 2L-11 2L-8 -2L-12 -6Z", shade) +
    path("M8 -19L14 -12L12 -6L15 -1L4 3L7 -8L5 -15Z", white, 1.45) +
    path("M7 -9L13 -12L9 -6L12 -6L7 -2Z", "#c7c2dc") +
    path("M-11 0Q1 3 14 -1L16 3Q7 6 -13 4Z", ink, 1.2) +
    line("M-10 2L3 3L12 2", 1.3, light) +
    path("M-12 -2L9 -20L12 -16L-8 3L-13 2Z", lime, 1.45) +
    line("M-10 1L-5 -3", 1.25, acid);
  art.strap = path("M-5 14L1 10L4 13L-2 18Z", black, 1.25) + line("M-3 14L0 12", 1.3, white);
  art.collar =
    path("M-13 4C-17 -4 -12 -9 -5 -6L3 -3L8 4L1 6L-6 4Z", violet, 1.9) +
    path("M-11 -3L3 4L-11 2Z", shade) +
    line("M-11 -4L-7 -4", 1.3, light) +
    path("M-6 -4L6 -1L14 -5L13 4L7 5L3 1Z", lime, 1.6) +
    path("M5 0L12 -2L9 1L12 1L11 4Z", acid);
  art.pack =
    path("M-15 -11L4 -12L11 -6L12 8L8 14L-9 15L-15 12L-16 -2Z", violet, 2.4) +
    path("M4 -10L11 -6L11 9L7 13L3 14Z", shade, 1.3) +
    path("M-14 -8L3 -9L2 9L-1 13L-12 13L-14 10Z", shade, 1.25) +
    path("M-13 -3L-10 -2L-12 9Z", pink) +
    path("M-7 -4L1 -4L-5 2L1 1L-12 13L-7 5L-12 6Z", lime, 1.1) +
    line("M5 6L8 4L9 7", 1.8, pink);
  art.roll =
    path("M-11 -2Q-10 -5 -3 -5L8 -4L10 0L8 3L-10 4Z", black, 1.85) +
    line("M-9 0Q-4 -2 6 -1", 1.8, violet) +
    path("M-7 0L-4 -1L-5 4L-8 5Z", cyan, 1.25);

  for (const side of ["near", "far"]) {
    const near = side === "near",
      cloth = near ? violet : shade,
      rim = near ? light : violet,
      fabric = near ? "#383045" : "#211932",
      sock = near ? white : "#c7bed4",
      limb = near ? skin : tan,
      neon = near ? lime : acid,
      blue = near ? cyan : "#0ebabd";
    art[side + "Shoulder"] = dot(0, 0, 6.15, cloth, 1.95);
    art[side + "Arm"] =
      path("M-7 7L-6 4Q-9 -3 -4 -5Q3 -8 7 -2L6 7L7.5 12L5 13L6 19L1 21L-6 20L-7 14L-5 13Z", cloth, 1.95) +
      path("M-6 -1L-1 4L1 -1L3 8L0 12L4 12L1 18L-6 17Z", shade) +
      path("M-3 -5Q4 -6 6 -1L5 5L2 1Z", rim) +
      path("M-6 1L4 -3L-1 4L4 2L-5 11L-2 5L-5 6Z", blue, 1) +
      path("M-6 10L6 5L0 11Z", pink, 0.8) +
      path("M-7 14L-1 12L5 13L7 18L1 20L-7 18Z", sock, 1.5) +
      line("M-5 16L0 15L4 16", 1.35, cloth);
    art[side + "Hand"] =
      path("M-4 -2Q0 -6 5 -2L4 13L-4 14L-5 4Z", limb, 1.9) +
      path("M-4 0L4 1L4 5L0 3L-3 9Z", near ? tan : "#652d31") +
      path("M-6 -3Q-1 -7 6 -3L7 0L4 2Q0 -1 -6 2Z", sock, 1.6) +
      path("M-6 11L5 10L6 14L-5 15Z", black, 1.7) +
      line("M-4 12L0 12", 1.5, blue);
    art[side + "Glove"] =
      path("M-6 -2L5 -3L7 3L6 8L2 11L-6 10L-7 6Z", fabric, 1.8) +
      path("M-6 8L-6 4L-3 2L-1 4L2 3L4 6L6 6L6 9L0 11L-5 11Z", limb, 1.55) +
      line("M-3 4L-2 7M1 4L2 7", 1.2) +
      path("M2 -1Q7 -2 7 3L5 6L3 5L4 3L2 3Z", limb, 1.4);
    art[side + "Thigh"] =
      path("M-8 1Q-7 -8 1 -7Q8 -7 8 3L7 9L8.5 13L8 21L2 24L-6 22L-8.5 18L-7 11Z", fabric, 2) +
      path("M-7 1L-3 6L1 7L-4 9L-1 14L-5 14L-3 20L-8 17L-6 10Z", "#201932") +
      path("M1 1L6 3L5 8L1 12L4 6Z M1 15L7 12L7 16Z", near ? "#66587e" : "#3f3451") +
      line("M-5 6L-3 14", 1.4, cloth);
    art[side + "Shin"] =
      path("M-4 5H5L4 21H-4Z", sock, 1.9) +
      path("M-3 8L2 10L0 19H-3Z", "#aca7c1") +
      path("M-7 -2L-3 -5L6 -5L8 0L6 4L6 8L1 11L-6 9L-8 5L-5 4Z", fabric, 1.9) +
      path("M-6 2L0 6L5 5L1 9L-5 8Z", "#191328") +
      path("M-6 6L5 5L5 9L-5 10Z", "#554868", 1.5) +
      line("M-3 12H3M-3 14H3", 1.1, cloth);

    // Keep the existing boot perimeter and all three contact points.
    art[side + "Boot"] =
      path("M-6.5 7.65L-8 2L-6 -6L-4 -8L2 -7L7 -4L12 -4Q16 -3 16 1L15 5L10 7.65Z", ink, 0.6) +
      path("M-6 2L-5 -5L-3 -6L2 -5L6 -2L11 -2Q15 -1 14 3L10 5L-5 5Z", cloth) +
      path("M-6 3L8 3L14 1L14 4L9 6L-5 6Z", sock, 0.75) +
      path("M-6 -4L-1 -5L0 -2L-4 0L-6 3Z", pink, 0.8) +
      path("M-4 2L-1 -3L5 -2L3 0L9 -1L5 3Z", blue, 0.7) +
      path("M-5 -6L1 -7L6 -4L5 -1L0 -3L-5 -3Z", neon, 1.1);
    art[side + "Toe"] =
      path("M6 -2L12 -2Q15 -1 14 2L10 3L5 2Z", blue, 0.85) +
      path("M0 -2L5 -5L8 -4L9 0L6 1L4 -1Z", neon, 0.85) +
      line("M2 -4L4 -2M5 -5L7 -2", 1.1) +
      line("M11 -1L12 -1", 1.06, ice);
  }
  return art;
}

export function pulseJacket({ path, line }, body) {
  return (
    body +
    path("M-9 12L15 8L18 13L9 30L-12 30Z", "#fff9ed", 1.7) +
    path("M-23 30L14 7L16 14L-11 30Z", "#e1ff07", 1.8) +
    line("M-18 29L-3 20", 1.6, "#9ec610") +
    path("M-33 19L-21 14L-27 20L-22 19L-34 27L-30 21L-34 23Z", "#17f3e7", 1.2) +
    path("M-29 27L-20 21L-23 26Z", "#ff2788", 1)
  );
}
