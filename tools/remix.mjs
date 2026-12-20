// Offline drum bus. Always mix the original cut, never transcode a previous mix.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  copyFileSync,
  readFileSync,
  renameSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const dry = join(root, "art/music/dry");
mkdirSync(dry, { recursive: true });
const charts = JSON.parse(
  readFileSync(join(root, "game/levels/playable.json")),
);
const rate = 44100,
  tau = 2 * Math.PI;
const ff = (args, input) =>
  execFileSync("ffmpeg", ["-loglevel", "error", ...args], {
    input,
    maxBuffer: 100 * 1024 * 1024,
  });
for (const [index, { id, header, grid }] of charts.entries()) {
  const filename = (id === "skyline" ? "canopy" : id) + ".mp3";
  const source = join(dry, filename),
    out = join(root, "assets/bgm", filename);
  if (!existsSync(source)) copyFileSync(out, source);
  const pcm = ff([
    "-i",
    source,
    "-ar",
    "44100",
    "-ac",
    "2",
    "-f",
    "f32le",
    "-",
  ]);
  const samples = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
  const frames = samples.length / 2,
    bus = new Float32Array(frames);
  let power = 0;
  for (const s of samples) power += s * s;
  const gain = Math.max(
    0.65,
    Math.min(1.4, Math.sqrt(power / samples.length) * 6.8),
  );
  let seed = 441 + index;
  function hit(kind, beat, strength) {
    const pos = Math.round((beat * rate * 60) / header.bpm);
    const seconds = [0.2, 0.135, 0.055, 0.145][kind];
    let last = 0;
    for (let i = 0; i < rate * seconds && pos + i < frames; i++) {
      const t = i / rate;
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const n = seed / 2147483648 - 1,
        air = n - last;
      last = n;
      const kick = kind === 0,
        snare = kind === 1;
      const v = kick
        ? Math.sin(tau * (53 * t + 1.58 * (1 - Math.exp(-t * 85)))) *
          Math.exp(-t * 22)
        : snare
          ? 0.5 * Math.sin(tau * 193 * t) * Math.exp(-t * 42) +
            n * Math.exp(-t * 29)
          : air * Math.exp(-t * (kind === 2 ? 103 : 33));
      bus[pos + i] +=
        v * strength * Math.min(1, i / 35) * Math.min(1, (seconds - t) * 230);
    }
  }
  for (const [b, row] of grid.entries()) {
    const bar = b % 4,
      fill = b % 8 === 7,
      lift = b % 16 >= 12 || b >= grid.length - 8;
    const accent = Math.min(1, row[6] / 1.6);
    const style = index % 4;
    if (bar % 2 === 0 || style === 0 || (lift && bar === 3))
      hit(0, b, 0.26 + 0.09 * accent);
    if (bar % 2 === 1) hit(1, b, 0.119 + 0.047 * accent);
    if ((bar + style) % 4 === 2) hit(0, b + (style === 2 ? 0.75 : 0.5), 0.2);
    hit(2, b, 0.042);
    hit(lift && bar % 2 === 0 ? 3 : 2, b + 0.5, 0.087);
    if (row[4] < 1 || lift) hit(2, b + 0.75, 0.045);
    if (fill || (bar === style && row[2] > 0.8)) hit(2, b + 0.25, 0.059);
    if (fill)
      for (let i = 1; i <= 3; i++) hit(1, b + i * 0.25, 0.05 + i * 0.019);
  }
  for (let i = 0; i < frames; i++) {
    const drum = bus[i] * gain * Math.min(1, (frames - i) / (0.08 * rate));
    for (let ch = 0; ch < 2; ch++) {
      const k = i * 2 + ch,
        x = samples[k] * (0.985 - 0.23 * Math.abs(drum)) + drum;
      samples[k] =
        Math.abs(x) < 0.74
          ? x
          : Math.sign(x) *
            (0.74 + 0.21 * Math.tanh((Math.abs(x) - 0.74) / 0.21));
    }
  }
  ff(
    [
      "-y",
      "-f",
      "f32le",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-i",
      "-",
      "-b:a",
      frames > rate * 100 ? "112k" : "96k",
      out + ".tmp.mp3",
    ],
    pcm,
  );
  renameSync(out + ".tmp.mp3", out);
  console.log(filename, frames, header.bpm);
}
