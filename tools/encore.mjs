// Each start is a measured transient on the source recording, not a cut from
// another game track. Recheck the BPM on the full excerpt before using it.
export const encore = {
  cold: {
    master: "Cold Funk",
    start: 34.306,
    bpm: 112,
    beats: 336,
    walls: 1,
    gain: 0.46,
  },
  lemon: {
    master: "Digital Lemonade",
    start: 0.02,
    bpm: 120,
    beats: 360,
    walls: 2,
    gain: 0.62,
  },
  rock: {
    master: "Breakdown",
    start: 6.879,
    bpm: 140,
    beats: 416,
    walls: 3,
    gain: 0.75,
  },
};

const rank = (starts, score) =>
  [...starts].sort((a, b) => score(b) - score(a) || a - b);

// Start after the three route choices. Two bars make a playable phrase.
// Within each 16-bar section, reserve one treble run for wall kicks. Leave
// two beats after its exit and distribute shoulder charges over bass accents.
function plan(grid, id) {
  const shafts = new Set(),
    walls = new Set();
  const treble = (b) =>
    [0, 2, 4, 6].reduce(
      (s, i) => s + grid[b + i].high + grid[b + i].mid * 0.35,
      0,
    );
  const bass = (b) =>
    [0, 1, 2].reduce(
      (s, i) => s + grid[b + i].low + grid[b + i].accent * 0.52,
      0,
    );
  for (let from = 64; from < grid.length; from += 64) {
    const n = Math.min(8, (grid.length - from) / 8);
    const starts = Array.from({ length: n }, (_, i) => from + 8 * i);
    if (n >= 4) {
      const eligible = starts.slice(n > 4 ? 2 : 1, -1);
      shafts.add(rank(eligible, treble)[0]);
    }
    let quota = Math.max(1, Math.round((n * encore[id].walls) / 8));
    for (const b of rank(starts, bass)) {
      if (
        shafts.has(b) ||
        shafts.has(b - 8) ||
        walls.has(b - 8) ||
        walls.has(b + 8)
      )
        continue;
      walls.add(b);
      if (!--quota) break;
    }
  }
  return { shafts, walls };
}

export function encoreFinale(grid, id) {
  const result = [];
  const { shafts, walls } = plan(grid, id);
  const cue = (i, type, item = "", shaft = 0, chain = 0) =>
    result.push({ r: grid[i], type, item, shaft, chain, section: 3, fork: 0 });
  const previous = [];
  for (let b = 64; b < grid.length; b += 8) {
    if (shafts.has(b)) {
      for (let j = 0; j < 4; j++)
        cue(b + j * 2, j % 2 ? "right" : "left", j % 2 ? "gear" : "", j + 1);
      continue;
    }
    const low = grid[b + 4].low,
      high = grid[b + 4].high;
    const air = high > low ? "bounce" : "jump";
    if (walls.has(b)) {
      for (let j = 0; j < 3; j++) cue(b + j, "break", "", 0, j + 1);
      cue(b + 4, grid[b + 4].mid > high ? "guard" : "slide");
      cue(b + 6, high > low ? "bridge" : air, "gear");
      continue;
    }
    if (shafts.has(b - 8)) {
      cue(b + 2, "jump", "gear");
      cue(b + 4, "plunge");
      cue(b + 6, high > low ? "zip" : "guard");
      continue;
    }

    // Use the strongest two-beat subdivision to choose the terrain motif.
    // Alternate variations even over repeated guitar loops. No mandatory
    // action overlaps an optional roll on the beat after a plunge.
    const offsets = rank([0, 2, 4, 6], (i) => grid[b + i].accent);
    const variation = offsets.find((i) => !previous.includes(i)) / 2;
    previous.push(variation * 2);
    if (previous.length > 2) previous.shift();
    const rope = grid[b + 2].high > grid[b + 2].mid ? "zip" : "bridge";
    const patterns =
      id === "cold"
        ? [
            [air, null, "plunge", "guard"],
            ["slide", rope, null, "jump"],
            ["guard", "bounce", "slide", null],
            ["bridge", null, "guard", "zip"],
          ]
        : id === "lemon"
          ? [
              [air, "slide", rope, "guard"],
              ["slide", "bounce", "plunge", rope],
              ["guard", "jump", "slide", "zip"],
              ["bridge", "guard", air, "slide"],
            ]
          : [
              ["guard", air, "plunge", "slide"],
              ["slide", "guard", "zip", "bridge"],
              [air, "slide", "guard", "bounce"],
              ["bridge", "plunge", "slide", "guard"],
            ];
    const phrase = patterns[variation];
    const prize = offsets.find(
      (i) => phrase[i / 2] && phrase[i / 2] !== "guard",
    );
    const double = id === "rock" && grid[b + 1].accent >= grid[b + 5].accent;
    for (const [j, type] of phrase.entries()) {
      if (!type) continue;
      cue(b + j * 2, type, j * 2 === prize ? "gear" : "");
      if (type === "guard" && double && j !== 3) cue(b + j * 2 + 1, "guard");
    }
  }
  return result;
}
