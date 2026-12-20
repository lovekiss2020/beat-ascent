// EDM Detection Mode has a 32-beat bass break at 120 s. The next 8-bar
// downbeat is 135.015 s (onset of the high click, 12 ms before the kick body).
export const dropIn = 15.015;

// These bars follow the third branch. The two 16-bar halves use different
// choreography. In particular the bass drops out on beat 92 and returns on 96.
export function finale(grid) {
  const rows = [];
  const cue = (i, type, item = "", shaft = 0, chain = 0) => {
    rows.push({ r: grid[i], type, item, shaft, chain, section: 3, fork: 0 });
  };
  function triple(n) {
    for (let i = 0; i < 3; i++) cue(n + i, "break", "", 0, i + 1);
  }
  triple(64);
  cue(68, "guard");
  cue(69, "guard");
  cue(70, "bounce", "gear");
  cue(72, "slide", "gear");
  cue(74, "guard");
  triple(76);
  for (let j = 0; j < 4; j++)
    cue(80 + 2 * j, j % 2 ? "right" : "left", j === 1 ? "" : "gear", j + 1);
  cue(90, "guard");
  cue(92, "plunge", "gear");
  cue(94, "guard");
  triple(96);
  cue(100, "guard");
  cue(101, "guard");
  cue(102, "bridge", "gear");
  cue(104, "zip", "gear");
  cue(106, "slide", "gear");
  cue(108, "guard");
  cue(109, "guard");
  cue(110, "jump", "gear");
  triple(112);
  cue(116, "bounce", "gear");
  cue(118, "plunge", "gear");
  cue(120, "guard");
  cue(121, "guard");
  cue(122, "slide", "gear");
  triple(124);
  return rows;
}

// The game's input runs at 60 Hz. Anchor the drum transients to the exact
// scheduled frames, with fractional subdivisions only for pickups and fills.
export function arrange(samples, level, rate, accentMix = 1) {
  const size = Math.round((level.finish * rate) / 60);
  if (samples.length !== size * 2) throw Error("Incomplete stereo master");
  const groove = new Float32Array(size);
  const duck = new Float32Array(size);
  const tau = 2 * Math.PI;
  const ramp = (x) => Math.min(1, Math.max(0, x));
  const hit = (beat) => Math.round((level.grid[beat].at * rate) / 60);
  const pulse = (rate * 60) / level.bpm;
  // Xorshift excites the drum skins, wire and brass. Regeneration is repeatable.
  let seed = 0x67534711;
  function noise() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed / 2147483648;
  }
  function drum(at, hz, gain, tail, air, sweep = 185) {
    let low = 0,
      high = 0;
    for (let i = 0; i < rate * tail * 6 && i + at < size; i++) {
      const t = i / rate,
        n = noise();
      low += 0.11 * (n - low);
      high += 0.53 * (n - high);
      const phase = tau * (hz * t + sweep * 0.012 * (1 - Math.exp(-t / 0.012)));
      const shell = Math.sin(phase) + 0.26 * Math.sin(phase * 1.81);
      const attack = Math.exp(-t / 0.004) * (n - low) * 0.9;
      groove[i + at] +=
        gain *
        ramp(t * 2800) *
        (shell * Math.exp(-t / tail) +
          attack +
          air * (high - low) * Math.exp(-t / (tail * 1.38)));
    }
  }
  function cymbal(at, gain, tail) {
    let hp = 0;
    for (let i = 0; i < rate * tail * 6 && at + i < size; i++) {
      const t = i / rate,
        n = noise();
      hp += 0.65 * (n - hp);
      groove[at + i] += gain * (n - hp) * Math.exp(-t / tail);
    }
  }
  function space(at, depth) {
    for (let i = -528; i < 5300 && i + at < size; i++) {
      if (i + at < 0) continue;
      duck[i + at] = Math.max(
        duck[i + at],
        depth * ramp((528 + i) / 528) * Math.exp(-Math.max(0, i) / 1620),
      );
    }
  }
  const route = level.routes[0];
  for (const { beat, accent } of level.grid) {
    const at = hit(beat),
      e = route.find((event) => event.beat === beat);
    const gain = Math.max(0.82, Math.min(1.16, 0.52 + accent * 0.31));
    const gap = accentMix === 1 && beat >= 92 && beat < 96;
    if (accentMix === 1 && !gap && beat < 127) {
      // A little swing between, not on, the playable notes.
      const upbeat = at + Math.round(pulse * (beat % 2 ? 0.505 : 0.521));
      if ((beat % 4 !== 2 || beat >= 64) && !e?.chain)
        cymbal(
          upbeat,
          (beat % 4 === 3 ? 0.117 : 0.083) * gain,
          beat % 4 === 3 ? 0.047 : 0.017,
        );
      if (beat % 4 === 3 && beat >= 64)
        cymbal(at + Math.round(pulse * 0.756), 0.09, 0.011);
      if (beat % 16 === 0) cymbal(at, 0.21, 0.13);
      if (!e && beat % 4 === 0) drum(at, 92, 0.108, 0.03, 0.4);
      if (!e && beat % 4 === 3) drum(at, 178, 0.083, 0.023, 1.45);
    }
    if (!e) continue;
    space(at, e.chain ? 0.39 : 0.24);
    if (e.chain) {
      const k = e.chain - 1;
      drum(
        at,
        [131, 105, 78][k],
        [0.32, 0.35, 0.39][k] * gain,
        [0.028, 0.035, 0.053][k],
        [0.95, 0.65, 0.51][k],
        224,
      );
      cymbal(at, [0.1, 0.14, 0.26][k], [0.018, 0.025, 0.079][k]);
    } else if (e.shaft) {
      drum(
        at,
        [110, 136, 151, 177][e.shaft - 1],
        0.254 * gain,
        0.052,
        0.64,
        108,
      );
      cymbal(at, 0.146, 0.029);
    } else if (e.kind === "tap") {
      drum(at, 182, 0.197 * gain, 0.031, 1.83, 92);
      drum(at + 512, 274, 0.066, 0.03, 1.85, 60);
    } else {
      // The two branches share the same pulse. Leave the direction to the player.
      drum(at, beat === 92 ? 100 : 144, 0.211 * gain, 0.042, 0.85, 135);
      cymbal(at, 0.128, 0.043);
    }
  }
  for (const beat of [
    3,
    17,
    32,
    49,
    ...(accentMix === 1
      ? [93, 119]
      : route.filter((e) => e.drop).map((e) => e.beat + 1)),
  ])
    drum(hit(beat), 122, 0.16, 0.034, 0.76);
  // One tom pickup in the break, opening into the returning downbeat.
  if (accentMix === 1)
    for (const [j, hz] of [219, 176, 137].entries())
      drum(
        hit(95) + Math.round(j * 0.25 * pulse),
        hz,
        0.095 + 0.04 * j,
        0.04,
        0.54,
      );
  for (let j = 0; j < size; j++) {
    const fade = ramp(j / 125) * ramp((size - j - 1) / (0.402 * rate));
    for (let c = 0; c < 2; c++) {
      const i = 2 * j + c;
      const z =
        samples[i] * 0.755 * (1 - duck[j] * accentMix) + groove[j] * accentMix;
      const a = Math.abs(z);
      samples[i] =
        fade *
        (a < 0.668
          ? z
          : Math.sign(z) * (0.668 + 0.132 * Math.tanh((a - 0.668) / 0.132)));
    }
  }
}
