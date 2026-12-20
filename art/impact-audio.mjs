// Offline soundtrack assets. Run with Node 22.18+ and the project's Lyvo paths.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const project = process.env.P ?? fileURLToPath(new URL("../", import.meta.url));
const paths = JSON.parse(
  readFileSync(resolve(project, "tsconfig.json"), "utf8"),
).compilerOptions.paths;
const source = resolve(
  project,
  paths["@engine"][0],
  "../audio/wav-sfx-context." + (paths["@engine"][0].endsWith(".js") ? "js" : "ts"),
);
const { encodeWavPcm16 } = await import(pathToFileURL(source).href);
const dir = resolve(project, "assets/audio");
mkdirSync(dir, { recursive: true });
const rate = 44100;
const { exp, sin, PI, abs, min, max } = Math;
const cycle = 2 * PI;
const db = (amplitude) => (20 * Math.log10(amplitude)).toFixed(1);

function voice(ms, seed) {
  const mix = new Float64Array(Math.round((ms * rate) / 1000));
  function layer(at, tau, gain, sample) {
    const start = Math.round((at * rate) / 1000);
    for (let i = start; i < mix.length; i++) {
      const x = (i - start) / rate;
      mix[i] += sample(x) * gain * min(1, x * 4500) * exp((-1000 * x) / tau);
    }
  }
  // Integrate the descending pitch curve to preserve phase at the transient.
  function ring(at, tau, gain, from, to = from, bend = 12) {
    const k = 1000 / bend;
    layer(at, tau, gain, (x) =>
      sin(cycle * (to * x + ((from - to) * (1 - exp(-k * x))) / k)),
    );
  }
  function sand(at, tau, gain, low, high) {
    const a = 1 - exp((-cycle * low) / rate),
      b = 1 - exp((-cycle * high) / rate);
    let slow = 0,
      fast = 0;
    layer(at, tau, gain, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const value = seed / 2147483648 - 1;
      slow += a * (value - slow);
      fast += b * (value - fast);
      return fast - slow;
    });
  }
  function save(name, ceiling) {
    let dc = 0,
      peak = 0,
      sum = 0;
    const pcm = Float32Array.from(mix, (v, i) => {
      const warm = Math.tanh(1.28 * v);
      dc += 0.0032 * (warm - dc);
      const y = (warm - dc) * min(1, (mix.length - i - 1) / 550);
      peak = max(peak, abs(y));
      return y;
    });
    for (let i = 0; i < pcm.length; i++) {
      pcm[i] *= ceiling / peak;
      sum += pcm[i] ** 2;
    }
    writeFileSync(
      resolve(dir, name + ".wav"),
      Buffer.from(encodeWavPcm16(pcm, rate)),
    );
    console.log(
      name,
      ms + "ms",
      db(ceiling) + " dBFS peak",
      db(Math.sqrt(sum / pcm.length)) + " dBFS RMS",
    );
  }
  return { ring, sand, save };
}

// A palm crack, a shoulder blow, then a wide masonry collapse. The resonant
// upper layer helps the strike read even when a phone cannot reproduce the bass.
function smash(index) {
  const { ring, sand, save } = voice([170, 215, 305][index], 0x5017 + index);
  const low = [102, 73, 54][index];
  ring(0, 34 + 9 * index, 0.96, 324, low, 9 + 2 * index);
  ring(0.6, 21 + 6 * index, 0.48, 590, 160 + low, 4);
  ring(1.2, 17, 0.35, 1130 + 210 * index, 490, 6);
  sand(0, 6, 2.25, 960, 14500);
  sand(2, 20 + 5 * index, 1.07, 310, 6100);
  sand(9, 28 + 10 * index, 1.02, 65, 690);
  // A second, offset stone edge and progressively wider debris.
  const edge = [13, 23, 31][index];
  ring(edge, 15 + 3 * index, 0.26, 440, 206, 6);
  sand(edge, 10, 0.79, 860, 7600);
  for (let j = 0; j < 4 + index * 3; j++) {
    const delay = edge + 12 + j * 17 + ((7 * j + 3 * index) % 11);
    const gain = 0.21 * exp(-j * 0.23);
    const f = 930 + ((j * 1577 + index * 931) % 2350);
    ring(delay, 3.6, gain * 0.64, f, f * 0.8, 3);
    sand(delay, 4.2, gain * 1.6, 1120, 11400);
  }
  if (index === 2) {
    ring(22, 50, 0.38, 130, 50, 17);
    sand(36, 46, 0.7, 290, 3550);
  }
  save(
    ["pulse-snare", "pulse-kick", "explosion"][index],
    [0.72, 0.74, 0.76][index],
  );
}
for (const stage of [0, 1, 2]) smash(stage);

// Short metallic plate, then a rising ricochet. Kept separate from reward cues.
const shield = voice(260, 0x2754);
shield.ring(0, 22, 0.72, 378, 132, 8);
shield.sand(0, 7, 1.55, 1650, 14600);
for (const [hz, level, time] of [
  [744, 0.43, 29],
  [1312, 0.37, 51],
  [2016, 0.23, 43],
  [3137, 0.15, 31],
  [5419, 0.09, 17],
])
  shield.ring(0.5, time, level, hz * 1.033, hz, 5);
shield.sand(25, 14, 0.48, 2150, 12200);
shield.ring(28, 25, 0.19, 1230, 2760, 33);
shield.ring(58, 33, 0.12, 2590, 2617, 15);
shield.save("parry", 0.72);

// Short switch transient, then a pitched tail audible on phone speakers.
// Even the longest cue ends before the first calibration beat at 250 ms.
function button(ms, seed) {
  const v = voice(ms, seed);
  v.sand(0, 2.6, 1.18, 1500, 10400);
  v.ring(0, 5, 0.52, 1670, 468, 1.9);
  return v;
}
const tap = button(62, 0x6071);
tap.ring(0.5, 11, 0.74, 1060, 784, 3);
tap.ring(1, 8, 0.2, 2400, 2352, 2);
tap.save("ui-tap", 0.74);

const confirm = button(128, 0x6072);
confirm.ring(0.5, 16, 0.72, 842, 784, 3);
confirm.ring(34, 23, 0.56, 997, 1175, 5);
confirm.ring(34, 14, 0.14, 1994, 2350, 5);
confirm.save("ui-confirm", 0.74);

const back = button(88, 0x6073);
back.ring(0.5, 19, 0.79, 784, 392, 11);
back.ring(1, 10, 0.19, 1568, 784, 11);
back.save("ui-back", 0.74);
