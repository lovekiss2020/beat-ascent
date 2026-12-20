// Original three-bar electro groove. 240 ms of decay stays clear of the next quarter.
// The first transient is at sample 6000. The judge reads the same 15 + 30n tick grid.
export function calibrationWav() {
  const rate = 24000,
    bpm = 120,
    beat = 60 / bpm,
    pi = Math.PI * 2;
  const length = rate * 6.25,
    pcm = new Uint8Array(44 + 2 * length);
  const view = new DataView(pcm.buffer);
  pcm.set(new TextEncoder().encode("RIFF"));
  view.setUint32(4, pcm.length - 8, true);
  pcm.set(new TextEncoder().encode("WAVEfmt "), 8);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  pcm.set(new TextEncoder().encode("data"), 36);
  view.setUint32(40, length * 2, true);
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const roots = [38, 38, 34, 36, 38, 38, 34, 36, 38, 41, 36, 33];
  const hook = [74, 81, 77, 76, 74, 69, 72, 76, 77, 81, 84, 81];
  const wave = (f, t) => Math.sin(pi * f * t);
  let state = 91827,
    last = 0;
  for (let i = rate / 4; i < length; i++) {
    const time = i / rate - 0.25,
      n = Math.floor(time / beat),
      t = time - n * beat;
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const noise = state / 2147483648 - 1,
      high = noise - last;
    last = noise;
    const sub = t % 0.125,
      step = Math.floor(t / 0.125),
      bar = n % 4;
    const duck = Math.min(1, t * 11) ** 2 * Math.min(1, (beat - t) * 40);
    // A short bright transient and a swept sine kick on every target.
    let a =
      0.88 *
        Math.sin(pi * (49 * t + 3.5 * (1 - Math.exp(-55 * t)))) *
        Math.exp(-13 * t) +
      0.3 * high * Math.exp(-430 * t) +
      0.27 * wave(bar === 0 ? 1480 : 988, t) * Math.exp(-45 * t);
    if (n % 2) a += (0.32 * noise + 0.32 * wave(205, t)) * Math.exp(-22 * t);
    const f = hz(roots[n]) * (step === 3 ? 2 : 1);
    const bass = wave(f, sub) + 0.48 * wave(2 * f, sub) + 0.23 * wave(3 * f, sub);
    const lead = hz(hook[n] + (step === 3 ? 7 : 0)),
      glide = wave(lead, sub) + 0.29 * wave(2 * lead, sub);
    const env = Math.min(1, sub * 480, (0.125 - sub) * 160) * Math.exp(-sub * 8);
    a +=
      duck *
      env *
      (0.27 * bass +
        (step === 2 ? 0.15 * high : 0.045 * high) +
        (step === 2 || (n >= 4 && step === 3) ? 0.16 * glide : 0));
    if (n >= 4)
      a +=
        duck *
        0.055 *
        (wave(hz(roots[n] + 24), t) +
          wave(hz(roots[n] + 31), t) +
          wave(hz(roots[n] + 39), t));
    view.setInt16(
      44 + 2 * i,
      Math.round(
        31200 * Math.tanh(a * 1.48) * Math.min(1, (6.25 - i / rate) * 6),
      ),
      true,
    );
  }
  return pcm;
}
