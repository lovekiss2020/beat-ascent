// From a local audio file to an offline Lyvo level. No analysis in the simulation loop.
import fs from "node:fs";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { createRequire } from "node:module";
import { encore, encoreFinale } from "./encore.mjs";
import { dropIn, finale, arrange } from "./edm.mjs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const run = promisify(execFile);
const root =
  process.env.P ?? path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const engine = path.resolve(
  root,
  JSON.parse(fs.readFileSync(root + "/tsconfig.json")).compilerOptions.paths[
    "@engine"
  ][0],
  "../../..",
);
const source = path.resolve(process.argv[2] || root + "/art/music/Wepa.mp3");
const start = Number(process.argv[3] ?? (process.argv[2] ? 0 : 16));
const out = path.resolve(process.argv[4] || root);
const variant = process.argv[5] || "skyline";
const name = variant === "skyline" ? "canopy" : variant;
// A standalone project may use its own dependencies or its linked engine install.
const { build } = createRequire(import.meta.url)(
  createRequire(import.meta.url).resolve("esbuild", { paths: [root, engine] }),
);
const extra = encore[variant];
const edm = variant === "edm";
const extended = edm || !!extra;
const count = extra?.beats ?? (edm ? 128 : 64);
const scanStart = start + (edm ? dropIn : 0);
const data = await build({
  entryPoints: [
    engine +
      "/plugins/rhythm-tool/src/analyzer" +
      (fs.existsSync(engine + "/plugins/rhythm-tool/src/analyzer.ts")
        ? ".ts"
        : ".js"),
  ],
  write: false,
  bundle: true,
  format: "esm",
  platform: "node",
});
const { analyzeRhythm } = await import(
  "data:text/javascript;base64," +
    Buffer.from(data.outputFiles[0].contents).toString("base64")
);
const rate = 44100;
const scanSeconds = extra ? (extra.beats * 60) / extra.bpm + 1 : edm ? 64 : 51;
const { stdout: buf } = await run(
  "ffmpeg",
  [
    "-v",
    "error",
    ...(extended
      ? ["-i", source, "-ss", String(scanStart)]
      : ["-ss", String(scanStart), "-i", source]),
    "-t",
    String(scanSeconds),
    "-ac",
    "1",
    "-ar",
    "44100",
    "-f",
    "f32le",
    "-",
  ],
  { maxBuffer: Math.ceil((scanSeconds + 1) * rate) * 4, encoding: "buffer" },
);
const mono = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
const song = analyzeRhythm(mono, rate, {
  bands: "default",
  tracks: ["beats", "onsets", "volume"],
});
const pick = (name) => song.tracks.find((t) => t.name === name).features;
const beats = pick("Beats").slice(4),
  bands = ["low", "mid", "high"].map((n) => pick("Onsets:" + n));
const median = (a) => a.sort((a, b) => a - b)[Math.floor(a.length / 2)];
let bpm = Math.round(median(beats.map((f) => f.bpm)));
if (!bpm || bands.every((a) => a.length < 10))
  throw Error("Insufficient rhythmic content");
while (bpm < 85) bpm *= 2;
while (bpm > 170) bpm /= 2;
const dt = 60 / bpm,
  round = (n) => Math.round(n * 10000) / 10000;
// Take the strongest periodic transient phase. The FFT window leads the acoustic attack.
const phase = extended
  ? 0
  : Array.from({ length: Math.round(dt * 500) }, (_, k) => {
      const offset = k * 0.002;
      let strength = 0;
      for (const b of bands)
        for (const f of b) {
          const d = (f.t + 0.029 - offset) / dt;
          strength +=
            Math.exp(-((((d - Math.round(d)) * dt) / 0.035) ** 2)) *
            Math.log1p(f.strength);
        }
      return { offset, strength };
    }).sort((a, b) => b.strength - a.strength)[0].offset;
if (extra && bpm !== extra.bpm) throw Error("Check the master BPM: " + bpm);
if (edm && bpm !== 128) throw Error("Expected the 128 BPM EDM master");
const length = count * dt;
if (mono.length / rate < phase + length)
  throw Error(
    `Need at least ${count} complete beats in the selected audio segment`,
  );
const norm = bands.map((b) =>
  Math.max(0.01, median(b.map((f) => f.strength)) || 1),
);
function energy(t) {
  const a = Math.round(t * rate),
    end = a + Math.round(dt * rate * 0.82);
  let v = 0;
  for (let j = a; j < end; j++) v += mono[j] ** 2;
  return Math.sqrt(v / (end - a));
}
const grid = Array.from({ length: count }, (_, beat) => {
  const t = beat * dt,
    at = Math.round(t * 60),
    vol = energy(t + phase);
  const [low, mid, high] = bands.map((band, i) =>
    round(
      band.reduce(
        (v, f) =>
          v +
          (Math.exp(-(((f.t + 0.029 - t - phase) / (0.28 * dt)) ** 2)) *
            f.strength) /
            norm[i],
        0,
      ),
    ),
  );
  return {
    beat,
    at,
    t: round(t),
    low,
    mid,
    high,
    vol: round(vol),
    accent: round(low * 0.46 + mid * 0.31 + high * 0.23 + vol * 1.5),
  };
});
// The horizontal track spends the same distance per beat on each path. In a
// shaft, the 3:4:5 triangle converts that distance into successive wall kicks.
const speed = 5;
const actions = {
  jump: ["up", -32, 34],
  bridge: ["up", 47, 34],
  bounce: ["up", -101, 40],
  climb: ["up", -140, 34],
  slide: ["down", 0, 34],
  plunge: ["down", 212, 40],
  zip: ["up", -55, 46],
  guard: ["tap", 0, 14],
  break: ["hold", 0, 6],
  left: ["left", 0, 0],
  right: ["right", 0, 0],
};
function section(which, upper) {
  const rows = [];
  const add = (j, type, item = "", shaft = 0, chain = 0) =>
    rows.push({ r: grid[which * 16 + j], type, item, shaft, chain });
  const reward = upper ? "tape" : "seed";
  // Choose a three-beat wall phrase according to transients in the music.
  function walls(start) {
    const strength = (i) => {
      const b = grid[which * 16 + i];
      return b.accent + b.low * 0.7;
    };
    // Preserve the two original EDM wall entries and the bridge into fork 1.
    const first =
      edm || strength(start + 3) > strength(start) ? start + 1 : start;
    for (let j = 0; j < 3; j++) add(first + j, "break", "", 0, j + 1);
  }
  if (!which) {
    add(
      4,
      [
        "grove",
        "cipher",
        "lemon",
        "smooth",
        "freefall",
        "mischief",
        "august",
      ].includes(variant)
        ? "bounce"
        : "jump",
      "gear",
    );
    if (
      variant === "storm" ||
      edm ||
      ["rock", "crush", "seaside", "octave", "penguin"].includes(variant)
    ) {
      add(6, variant === "edm" ? "bounce" : "slide", "gear");
      add(8, "guard");
    } else {
      add(6, "guard");
      add(
        8,
        ["funk", "cold", "piece", "fire", "july", "cloak"].includes(variant)
          ? "plunge"
          : [
                "grove",
                "cipher",
                "lemon",
                "smooth",
                "freefall",
                "mischief",
                "august",
              ].includes(variant)
            ? "bridge"
            : "slide",
        "gear",
      );
    }
    walls(10);
    add(14, !edm && grid[14].low > grid[14].high ? "bounce" : "bridge", "gear");
  } else {
    add(2, upper ? "climb" : "plunge", reward);
    if (which === 2) {
      add(
        4,
        [
          "cipher",
          "funk",
          "edm",
          "cold",
          "crush",
          "fire",
          "freefall",
          "penguin",
          "august",
          "cloak",
        ].includes(variant)
          ? upper
            ? "bridge"
            : "slide"
          : upper
            ? "zip"
            : "bounce",
        "gear",
      );
      add(6, "guard");
      walls(8);
      add(12, upper ? "bridge" : "slide", reward);
      add(14, upper ? "plunge" : "climb", "gear");
    } else {
      add(
        4,
        (which === 1) !==
          [
            "grove",
            "cipher",
            "lemon",
            "smooth",
            "freefall",
            "mischief",
            "august",
          ].includes(variant)
          ? upper
            ? "bridge"
            : "slide"
          : upper
            ? "zip"
            : "bounce",
        "gear",
      );
      for (let j = 0; j < 4; j++)
        add(
          6 + 2 * j,
          j % 2 ? "right" : "left",
          ["gear", "", reward, "gear"][j],
          j + 1,
        );
    }
  }
  return rows.map((row, j) => ({
    ...row,
    section: which,
    fork: j === 0 ? which : 0,
  }));
}
const coda = extra ? encoreFinale(grid, variant) : edm ? finale(grid) : [];
function route(mask) {
  const rows = [0, 1, 2, 3].flatMap((i) =>
    section(i, i > 0 && !!(mask & (1 << (i - 1)))),
  );
  rows.push(...coda);
  let ascent = 0,
    y = 490,
    pausedDistance = 0;
  return rows.map(({ r, type, item, shaft, chain, section, fork }, i) => {
    const [kind, height, duration] = actions[type];
    // Alternate wall kicks and falling ruins on every route. Horizontal
    // travel is still determined by the authored side, not the button.
    if (shaft === 1) ascent++;
    const debris = shaft !== 0 && ascent % 2 === 0;
    const next = rows[i + 1]?.r;
    const span = shaft
      ? grid[r.beat + 2].at - r.at
      : Math.min(duration, (next?.at ?? Math.round(length * 60)) - r.at - 12);
    const x = speed * r.at - pausedDistance;
    const dx = shaft
      ? (kind === "left" ? -1 : 1) * Math.round(dt * 60 * 2) * 4
      : speed * span;
    const dy = shaft
      ? -3 * span
      : fork
        ? kind === "up"
          ? -134
          : 132
        : height === 0
          ? 0
          : height + Math.round(10 * Math.tanh(r.low - r.high));
    const lift =
      !fork && type === "plunge" && next
        ? Math.min(76, (next.at - r.at - span) * 3)
        : 0;
    const step = {
      beat: r.beat,
      at: r.at,
      span,
      kind: debris ? "up" : kind,
      type: debris ? "debris" : type,
      x,
      y,
      dx,
      dy,
      shaft,
      chain,
      drop: type === "plunge",
      spring: type === "bounce",
      zip: type === "zip",
      fall: type === "bridge",
      lift,
      fork,
      section,
      item,
    };
    if (shaft) pausedDistance += span * speed - dx;
    y += dy - lift;
    return step;
  });
}
const base = route(0);
const forks = base.filter((e) => e.fork).map((e) => e.at);
const shafts = base.flatMap((e, i) =>
  e.shaft === 1
    ? [
        {
          index: i,
          start: e.at,
          end: base[i + 3].at + base[i + 3].span,
          x: e.x,
          width: -e.dx,
        },
      ]
    : [],
);
// The FFT peak is not necessarily the audible attack. Only apply measured
// excerpt starts to the matching original recording and analysis window.
const calibratedStarts = {
  "70884b9a2f86b7dd844e006f75461dbb7944e4483048c33949d8e224fbe0eb08": [
    16.25, 16.197,
  ],
  "05691dbe114fcf38c8b525834268f5e7be5dc053920d29e57afedda963a59d07": [
    0.034, 0,
  ],
  "0e266f5f4841a440419c565fa5e8214bac4d9694bec8318d5bdf5edf2a103ed1": [0.03, 0],
  "6be229815d85a0b99382b944d31098b882702c04ac7ad899e44ab7f8ba89b5ad": [
    20.252, 20.221,
  ],
  d3d0614535a61d748e2fd8d5117fc4d781022a7624794802a2462d8af3fdd522: [
    32.052, 32.024,
  ],
};
const sha256 = createHash("sha256")
  .update(fs.readFileSync(source))
  .digest("hex");
const detected = round(scanStart + phase);
const cut = calibratedStarts[sha256];
const level = {
  version: 3,
  speed,
  shafts,
  track: path.parse(source).name,
  sha256,
  bpm,
  sourceStart: cut && cut[0] === detected ? cut[1] : detected,
  finish: Math.round(length * 60),
  quakes: [16, 32, 48].map((n) => grid[n].at),
  forks,
  goals: { gear: 6, tape: 2, seed: 2 },
  grid,
  routes: Array.from({ length: 8 }, (_, i) => route(i)),
};
for (const [mask, steps] of level.routes.entries()) {
  if (
    steps.length !== 27 + coda.length ||
    steps.at(-1).at + steps.at(-1).span >= level.finish
  )
    throw Error("Chart length");
  for (const [i, e] of steps.entries()) {
    const next = steps[i + 1];
    if (e.span < 6 || (!e.shaft && next && next.at - e.at - e.span <= 11))
      throw Error("Cues too close");
    if (
      next &&
      (e.x + e.dx + speed * (next.at - e.at - e.span) !== next.x ||
        e.y + e.dy - e.lift !== next.y)
    )
      throw Error("Track discontinuity");
    if (e.fork) {
      const alt = level.routes[mask ^ (1 << (e.fork - 1))][i];
      if (alt.x !== e.x || alt.y !== e.y) throw Error("Fork entry mismatch");
    }
    if (e.chain > 1 && steps[i - 1].beat + 1 !== e.beat)
      throw Error("Missing impact");
    if (e.shaft) {
      const left = e.shaft % 2 === 1;
      const button = e.type === "debris" ? "up" : left ? "left" : "right";
      if (e.dy >= 0 || e.kind !== button || left !== e.dx < 0)
        throw Error("Invalid ascent");
    }
  }
}
for (const f of ["/assets/bgm", "/game/levels"])
  fs.mkdirSync(out + f, { recursive: true });
if (
  level.forks.length !== 3 ||
  level.shafts.length !==
    (extra ? 2 + Math.floor((count - 64 + 32) / 64) : edm ? 3 : 2)
)
  throw Error("Missing fork or climbing phrase");
if (extended) {
  const { stdout } = await run(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      source,
      "-ss",
      String(level.sourceStart),
      "-t",
      String(level.finish / 60),
      "-ar",
      String(rate),
      "-ac",
      "2",
      "-f",
      "f32le",
      "-",
    ],
    { encoding: "buffer", maxBuffer: (((level.finish + 1) * rate) / 60) * 8 },
  );
  arrange(
    new Float32Array(stdout.buffer, stdout.byteOffset, stdout.length / 4),
    level,
    rate,
    extra?.gain,
  );
  await new Promise((resolve, reject) => {
    const writer = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ar",
        String(rate),
        "-ac",
        "2",
        "-i",
        "-",
        "-map_metadata",
        "-1",
        "-b:a",
        extra ? "112k" : "80k",
        out + "/assets/bgm/" + name + ".mp3",
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    writer.once("error", reject);
    writer.stdin.once("error", reject);
    writer.once("close", (code) =>
      code === 0 ? resolve() : reject(Error("Encoding failed: " + code)),
    );
    writer.stdin.end(stdout);
  });
} else
  await run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-ss",
    String(level.sourceStart),
    "-i",
    source,
    "-t",
    String(length + 0.6),
    "-af",
    "afade=t=in:d=0.012,afade=t=out:st=" + (length - 0.18) + ":d=0.68",
    "-map_metadata",
    "-1",
    "-ar",
    "44100",
    "-ac",
    "2",
    "-b:a",
    "80k",
    out + "/assets/bgm/" + name + ".mp3",
  ]);
fs.writeFileSync(
  out + "/game/levels/" + variant + ".json",
  JSON.stringify(level, null, 2) + "\n",
);
console.log(
  level.track,
  bpm,
  level.sourceStart,
  level.finish,
  level.forks,
  level.routes[5].map((e) => e.beat + "/" + e.type).join(" "),
);
