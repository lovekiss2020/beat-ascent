// Bass Hound. The hood frames a hollow mask; the near ear swivels on
// the fringe bone. A speaker cone and a row of teeth live on the pack.
export function houndArt({ path, dot, line, group }, base) {
  const ink = "#140f19",
    coal = "#28202b",
    grey = "#4d4050",
    paper = "#fff3d9",
    ivory = "#ffe6c6",
    shadow = "#cc9f85",
    white = "#fffdef",
    hot = "#ff5609",
    ember = "#be260f",
    fire = "#ff9a24",
    red = "#ed1438",
    lime = "#dcff00",
    skin = "#ab5233",
    dark = "#733327";
  const art = { ...base };
  const hood =
    path(
      "M-18 -12Q-22 -27 -10 -33L-16 -46L-4 -37L-2 -39L3 -34Q13 -34 22 -23L25 -17L20 -17L17 -4L6 2L-11 0Z",
      paper,
      2.25,
    ) +
    path(
      "M-14 -41L-7 -35L-10 -35Z M-11 -30Q-18 -21 -14 -13L-12 -17L-10 -11L0 -4L7 1L-10 -1L-17 -12Q-21 -24 -11 -30Z",
      shadow,
    ) +
    path("M-5 -32Q9 -33 18 -24Q8 -30 1 -28L3 -31Z", white) +
    path("M-7 -8Q-6 -25 10 -24L23 -18Q24 -3 12 0L4 1Z", ink, 1.5) +
    path("M-6 -10Q-2 -23 11 -22L16 -20L7 -20L-3 -14L-2 -8Z", grey) +
    path("M6 -19Q9 -12 16 -9L10 -8L7 -10Z M19 -14L22 -17L20 -10Z", lime) +
    path("M-12 -17L-6 -9L1 -5L-5 -5Z", ivory) +
    line("M-15 -13L-11 -10M-12 -9L-9 -7", 1.2);
  const ear =
    path("M-3 -3L-2 -21L8 -7L6 -5L11 -1L4 -2L1 0", paper, 1.85) +
    path("M-1 -14L4 -7L0 -6Z", ink) +
    path("M0 -4L5 -5L8 -2Z", shadow);
  art.head = hood;
  art.fringe = ear;
  for (const q of [false, true]) {
    art[q ? "quarter" : "front"] =
      path(
        "M-17 -18L-18 -43L-7 -32Q-1 -35 7 -32L17 -44L17 -23L20 -17L16 -5L6 1L-8 1L-18 -7Z",
        paper,
        2.1,
      ) +
      path("M-16 -37L-11 -31L-16 -28Z M15 -37L11 -31L15 -28Z", ink) +
      path("M-16 -22Q-10 -32 3 -31L-7 -28L-12 -22L-10 -24L-14 -14L-4 -3L6 0L-6 0L-16 -7Z", shadow) +
      group(
        q ? "translate(5 0) scale(.89 1)" : "translate(0 0)",
        path("M-14 -14Q-10 -29 4 -24Q14 -21 15 -14L12 -5Q0 4 -12 -5Z", ink, 2) +
          path("M-12 -15Q-8 -26 2 -23L8 -21Q-2 -23 -12 -15Z", grey) +
          path("M-10 -18L-1 -11L-7 -9L-9 -11Z M11 -18L3 -11L7 -9L10 -11Z", lime) +
          line("M-7 -6L-5 -5M-3 -4L-2 -4", 1.1, grey),
      ) +
      path("M-19 -12Q-16 -23 -10 -24L-12 -16L-16 -10Z", ivory, 1.6);
  }
  art.neck = path("M-6 -8H6V3H-5Z", coal, 1.8);
  art.collar =
    path("M-14 -4L-6 -6Q2 0 15 -6L13 1L14 4L7 6L-3 4L-13 1Z", hot, 2) +
    path("M-10 -3L-3 1L10 -2L4 2L12 2L8 5L-8 2Z", ember) +
    line("M-3 -3L2 -2", 1.4, fire);
  art.coat =
    path("M-13 -18L-3 -23L11 -21L14 -12L12 -4L15 2L9 6L-14 4L-11 0L-14 -4Z", paper, 2.1) +
    path("M-12 -15L-4 -18L11 -19L-4 -10L2 -6L8 -9L6 -5L-10 1L-13 -4Z", shadow) +
    path("M10 -20L12 -12L9 -7L12 -1L9 3L7 -8L10 -12Z", ink) +
    path("M-13 -2L0 1L13 -2L14 3L8 5L-12 3Z", ivory, 1.3) +
    path("M-13 -4L8 -21L11 -17L-9 -1Z", coal, 1.2) +
    line("M-4 2L-3 3M2 2L3 4M9 1L10 3", 1, shadow);
  art.strap = path("M-5 12L0 8L4 12L-2 17L-5 16Z", ivory, 1.5) + line("M-2 13L0 11", 1.55);
  const speaker =
    dot(-6, 0, 7.6, lime, 1.7) +
    dot(-6, 0, 5.36, ink) +
    dot(-6, 0, 4.43, lime) +
    dot(-5, 0, 2.4, ink) +
    dot(-4, -1, 0.68, white);
  art.pack =
    path("M-16 -10L-12 -14L4 -13L11 -9L12 10L7 14L-11 15L-16 11Z", coal, 2.35) +
    path("M5 -10L11 -7L11 9L7 13L4 12Z", grey, 1.2) +
    path("M-15 -7H3V10L-8 14L-15 11Z", ink) +
    speaker +
    path("M-13 8L-9 9L-11 12Z M-8 9H-3L-6 13Z M-2 8L3 5L1 11Z", paper) +
    line("M7 -4L8 2", 1.6, ivory);
  art.roll =
    path("M-11 -3L-10 -7L-6 -5L7 -5L10 -7L11 -2L6 1L-11 1Z", ink, 1.4) +
    line("M-7 -2L-4 -2", 1.1, grey) +
    dot(5, -2, 1, hot);
  art.waist =
    path("M-13 -7H11L15 4L9 7L-2 5L-12 7L-15 4Z", coal, 2.2) +
    path("M-11 -7H11L9 -1L-13 -3Z M-3 0L5 1L2 4Z", ink);
  for (const side of ["near", "far"]) {
    const near = side === "near",
      cloth = near ? paper : "#d1aa91",
      shade = near ? shadow : "#936d63",
      leg = near ? coal : "#1d1924",
      fist = near ? skin : dark;
    art[side + "Shoulder"] = dot(0, 0, 6.35, cloth, 1.9);
    art[side + "Arm"] =
      path("M-7 -2Q-5 -8 3 -6Q7 -5 7 0L6 5L8 11L6 15L7 19L-6 20L-7 15L-5 13L-7 8Z", cloth, 1.95) +
      path("M-6 4L0 8L-3 8L-1 13L5 10L0 16L-5 16L-4 12Z", shade) +
      path("M-5 -1Q-2 -5 2 -3L3 1L-2 5L-5 4Z", coal, 1.25) +
      line("M3 5L5 8", 1, shade);
    art[side + "Hand"] =
      path("M-6 -3L5 -4L7 2L5 7L-6 8L-7 4Z", cloth, 1.6) +
      path("M-6 4L5 3L5 9L-6 9Z", ivory, 1.5) +
      line("M-3 5V8M0 5V8M3 5V8", 1, shadow) +
      path("M-5 9H5L4 15H-5Z", ink, 1.5);
    art[side + "Glove"] =
      path("M-5 -3L4 -2L7 4L5 9L-3 11L-7 8L-6 3Z", fist, 1.95) +
      path("M-6 5L-2 7L4 6L4 9L-3 10Z", dark) +
      line("M-4 5L-3 8M0 5L1 8M5 1L2 2L4 5L6 4", 1.25);
    art[side + "Thigh"] =
      path("M-7 0Q-5 -8 3 -6Q8 -3 8 2L7 6L9 11L7 19L2 24L-7 22L-8 15L-6 10Z", leg, 1.85) +
      path("M-6 2L1 9L-4 8L-2 14L-6 19Z M3 14L8 11L6 15Z", ink) +
      path("M-3 1L0 4L1 10L4 13L1 12L3 19L-1 15Z", near ? ivory : shade);
    art[side + "Shin"] =
      path("M-4 6H4L5 21H-4Z", fist, 1.7) +
      path("M-6 -5L5 -4L8 0L6 6L8 8L4 12H-6L-8 6L-5 3Z", leg, 1.9) +
      path("M-6 2L1 7L6 5L4 10L-5 9Z", ink) +
      path("M-6 10H5V14L-6 13Z", grey, 1.6) +
      line("M-3 11V13M1 11V13", 1.1);
    art[side + "Knee"] = path("M-4 -3L3 -6L8 -4L6 4H-2Z", leg) + path("M-1 -2L3 -1L1 2Z", grey);
    art[side + "Boot"] =
      path("M-6.5 7.65L-8 2L-6 -6L-4 -8L2 -7L7 -4L12 -4Q16 -3 16 1L15 5L10 7.65Z", ink, 0.6) +
      path("M-6 2L-5 -6L1 -6L6 -2L11 -2Q15 -1 14 3L10 5L-5 5Z", near ? red : "#a51832") +
      path("M-6 3L11 2L14 1L14 4L9 6L-5 6Z", cloth, 0.67) +
      path("M-5 -5L0 -7L3 -5L-5 -3Z M-5 1L0 -4L3 -4L0 2Z", ivory, 0.72);
    art[side + "Toe"] =
      path("M6 -2H12L14 0V2L7 2Z", near ? red : "#a51832") +
      path("M0 -4L4 -6L9 -2L7 2H4Z", cloth, 0.98) +
      line("M3 -3L6 -4M4 -1L7 -2", 1.05);
  }
  for (const id of ["mid", "ribbon", "stream", "tip", "tail"]) {
    art[id] = base[id]
      .replaceAll("#e5ff0c", hot)
      .replaceAll("#98be0f", ember)
      .replaceAll("#618729", "#891e16")
      .replaceAll("#fcff9b", fire);
  }
  art.finish = group(
    "translate(225 265) scale(4.95)",
    group("translate(-9 1) rotate(17)", art.tail) +
      group("translate(-14 3) rotate(-19)", art.tip) +
      group("translate(-7 35) scale(1.42)", art.coat) +
      group("translate(-26 14) rotate(-8) scale(1.16)", art.pack) +
      group("translate(-14 11) rotate(16) scale(1.25)", art.nearArm) +
      group("translate(1 4) scale(1.45)", art.collar) +
      art.quarter,
  );
  return art;
}
