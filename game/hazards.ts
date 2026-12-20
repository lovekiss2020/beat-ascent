import { atIndex } from "./required";
import { distance as routeX } from "./course";
import { targets, timing, landingBeat } from "./combat";
import { slope } from "./slopes";
import { counterFrame, holdFrames, type Attack } from "./anim/strike";
import type { IWorld } from "@engine/simulation/types";
import { sprite, hide, smooth, clamp } from "./pieces";
import { songs, distance } from "./course";
import type { Run } from "./state";
import { fallOffset, fallingRoof } from "./ruins";
import { arcY, shaftHeight } from "./flight";
import { gravityFrame, gateTimes } from "./portal";

export function hazards(
  w: IWorld,
  s: Run,
  t: number,
  x: number,
  y: number,
  action: Attack | undefined,
  cx: number,
  anchor: { x: number; y: number; deg: number },
  inverted: boolean,
) {
  let count = 0,
    opacity = 1,
    key = "";
  const live: string[] = [];
  let mirror: number | undefined;
  const gates = gateTimes(s);
  // A new impact must not interpolate from another obstacle at the other end of the screen.
  const prior = w
    .getEntity("route")!
    .getComponent<
      import("@engine/components/built-in/blackboard").Blackboard
    >("Blackboard")!;
  for (const id of prior.get<string[]>("effects") ?? []) hide(w, id);
  prior.set("effects", live);

  function prop(
    file: string,
    z: number,
    x: number,
    y: number,
    a: number,
    b: number,
    theta = 0,
    alpha = 1,
  ) {
    const id = "effect-" + key + file + count++;
    live.push(id);
    const texture = file.startsWith("slabs") ? file : "land-" + file;
    const r = sprite(
      w,
      id,
      z,
      x,
      mirror === undefined ? y : mirror - y,
      a,
      b,
      texture,
    );
    r.flipY = mirror !== undefined;
    r.sortingLayer = z;
    r.rotationDeg = mirror === undefined ? theta : -theta;
    r.alphaPct = Math.round(100 * opacity * clamp(alpha));
    return r;
  }
  const grace = Math.max(0, s.offset);
  for (const a of atIndex(songs, s.track).level.shafts) {
    const e = atIndex(s.route, a.index),
      r = e.x,
      l = r - a.width,
      bottom = e.y,
      top = bottom + 4 * e.dy;
    if (r < cx - 840 || l > cx + 800) continue;
    key = "well" + a.index;
    count = 0;
    const picked = atIndex(s.choiceAt, e.section - 1);
    if (picked < 0) continue;
    opacity = smooth(clamp((t - picked) / 27));
    const debris = e.kind === "up";
    for (const dir of [-1, 1]) {
      const edge = dir < 0 ? l : r;
      const low = dir < 0 ? bottom + e.dy - 20 : bottom + 8;
      const high = dir < 0 ? top - 88 : top + 20;
      if (debris) {
        // Continue each leaning façade past the bottom of the frame.
        for (let block = 0; block < 4; block++) {
          prop(
            "tower",
            -2,
            edge + dir * (301 - 29 * block),
            high + 207 + block * 413,
            203,
            416,
            dir * 4,
            0.82,
          );
        }
        continue;
      }
      prop("tower", -2, edge + dir * 101, (low + high) / 2, 142, low - high);
      prop("grip", 0, edge + dir * 35, (low + high) / 2, 23, low - high);
    }
    for (let j = 0; j < 4; j++) {
      key = "step" + (a.index + j);
      count = 0;
      const b = atIndex(s.route, a.index + j),
        dir = b.dx < 0 ? -1 : 1;
      if (debris && j < 3) fallingRoof(s, a.index + j, t, prop);
      else if (j < 3)
        prop("step", 2, b.x + b.dx + dir * 23, b.y + b.dy + 18, 104, 36);
      if (t < b.at - 52 || t > b.at + b.span - 4) continue;
      const u = clamp((t - b.at) / b.span);
      if (t >= b.at + 12 + grace && atIndex(s.hits, a.index + j) < 0) {
        const tx = b.x + b.dx + dir * 16,
          ty = b.y + b.dy - 48;
        const rx = tx - x,
          ry = ty - (y - 68);
        const angle = (Math.atan2(ry, rx) * 180) / Math.PI;
        prop(
          "wire",
          5,
          (x + tx) / 2,
          (y - 68 + ty) / 2,
          Math.hypot(rx, ry),
          6,
          angle,
        );
        prop("spark", 6, tx, ty, 32, 38, angle);
      }
      if (debris) {
        if (t < b.at + 7 + grace) {
          const sinking = j > 0 ? fallOffset(t - b.at) : 0;
          prop(
            "up",
            3,
            b.x - dir * 96,
            b.y + sinking - 59 + Math.sin(t * 0.17) * 4,
            47,
            46,
          );
        }
        // Only the current trajectory should be lit.
        if (t < b.at - 8) continue;
      } else if (t < b.at + 7)
        prop(
          "up",
          3,
          b.x + dir * 78,
          b.y - 87 + Math.sin(t * 0.17) * 4,
          44,
          46,
          dir * 90,
        );
      for (let j = 1; j < 5; j++) {
        const f = j / 5;
        if (u < f - 0.06)
          prop(
            "spark",
            3,
            b.x + b.dx * f,
            b.y + arcY(b.dy, shaftHeight(b), f) - 42,
            15,
            19,
          );
      }
    }
  }
  opacity = 1;
  for (const [i, e] of s.route.entries()) {
    if (!e.chain && e.kind !== "tap") continue;
    key = "impact" + i;
    count = 0;
    const hit = atIndex(s.hits, i),
      dt = t - e.at;
    if (dt < -151 || dt > 49) continue;
    mirror =
      e.at > gates.start && e.at < gates.end
        ? e.y + gravityFrame(s, e.at, e.y).ground
        : undefined;
    const age = t - (hit < 0 ? e.at : hit),
      // Keep a wall under the shoulder while an on-beat press is confirmed.
      xx =
        e.chain === 1 && dt >= 0
          ? routeX(hit >= 0 ? hit : Math.min(t, e.at + 11 + grace), s.track) +
            72
          : e.x + 72,
      yy = e.y - 80;
    if (e.chain) {
      if (dt < 0) {
        prop("wall", 4, xx, yy, 67, 163);
        if (dt > -15) prop("spark", 5, xx - 4, yy - 91, 24, 30, dt * 7);
        continue;
      }
      if (hit < 0) {
        // A missed gate stays intact. Fade it behind the hurt animation.
        if (age < 17 + grace)
          prop(
            "wall",
            1,
            xx,
            yy,
            67,
            163,
            -4 * clamp(age / 5),
            clamp((17 + grace - age) / 10),
          );
        continue;
      }
      const strength = e.chain,
        direction = 0;
      const stop = holdFrames(strength),
        flight = Math.max(0, age - stop + 1);
      const contactX = xx - 33;
      const contactY = yy + 27 + strength * 2;
      if (age < stop) {
        prop(
          "wall",
          4,
          xx + age * 3,
          yy,
          66 - 5 * age,
          164 + 3 * age,
          1.8 * age,
        );
        prop(
          "split",
          5,
          xx + age * 3,
          yy,
          68 - 4 * age,
          161 + 3 * age,
          1.8 * age,
        );
      } else if (flight < 23) {
        for (const dir of [-1, 1]) {
          const f = flight;
          const block = prop(
            "slab",
            5,
            xx + f * (dir > 0 ? 4.7 : 7.9),
            yy +
              dir * (54 + f * (7 + strength)) -
              f * (2 + strength) +
              f * f * 0.27,
            63,
            53,
            dir * f * (4 + strength),
            clamp((22 - f) / 10),
          );
          block.flipY = dir > 0;
        }
      }
      // Shards depart on contact, ahead of the two heavy halves.
      if (age < 24) {
        for (let j = 0; j < 12; j++) {
          const vx = 3.8 + ((j * 7) % 12) * 1.08 + strength * 0.6;
          const vy = ((j * 5) % 12) * 1.85 - 10.4 - strength * 1.4;
          const d = (j % 3) * 6 + 9;
          prop(
            j % 3 === 0 ? "chip" : "brick",
            j % 2 ? 35 : 5,
            xx + age * vx - 14,
            contactY + (j - 6) * 5 + age * (vy + age * 0.32),
            d,
            d * 0.77,
            j * 54 + age * (j % 2 ? -21 : 17),
            clamp((24 - age - j * 0.57) / 9),
          );
        }
      }
      if (age < 12) {
        const flare = 1 + (strength - 1) * 0.17;
        const spread = 1 + age * 0.072;
        prop(
          "burst",
          12,
          contactX + spread * 73,
          contactY + direction * 1.15,
          spread * 148,
          flare * (95 + age * 8),
          direction,
          clamp((9 - age) / 7),
        );
        prop(
          "shock",
          15,
          contactX + age * 3.5,
          contactY,
          flare * (38 + age * 9),
          flare * (67 + age * 14),
          direction,
          clamp((12 - age) / 8),
        );
        if (age <= stop)
          prop(
            "snap",
            38,
            contactX + age * 3,
            contactY,
            47 + age * 4,
            59 + age * 6,
            direction,
            1 - age * 0.16,
          );
      }
    } else {
      if (dt < -68) continue;
      const bounced = hit >= 0,
        ref = bounced ? distance(hit, s.track) + 49 : e.x + 49;
      const recoil = Math.max(0, age - counterFrame);
      const catchUp = smooth(clamp(age / counterFrame));
      const xx = ref + (bounced ? 44 * catchUp + recoil * 15 : -7 * age);
      const yy =
        e.y -
        63 +
        (bounced
          ? -8 * catchUp - 13 * recoil + 0.15 * recoil * recoil
          : -0.014 * age * age);
      for (let j = 0; j < 3; j++)
        prop(
          "speed",
          3,
          xx + (bounced ? -1 : 1) * (62 + j * 9),
          yy + (j - 1) * 16 + (bounced ? 34 : 0),
          55 + j * 14,
          6,
          bounced ? -34 : 0,
        );
      prop(
        "scrap",
        5,
        xx,
        yy,
        69,
        69,
        (bounced ? -1 : 1) * age * 11,
        clamp((36 - age) / 8),
      );
      if (bounced && age < 5)
        prop(
          "snap",
          37,
          ref + 11,
          e.y - 63,
          58 + age * 4,
          58 + age * 4,
          age * 4,
          1 - age * 0.17,
        );
    }
  }
  mirror = undefined;
  if (t > gates.start - 125 && t < gates.end + 36) {
    const landing = atIndex(s.route, atIndex(atIndex(songs, s.track).forks, 1));
    const rail = gravityFrame(s, gates.start + 7, landing.y).ground;
    const vault = s.route.find((e) => e.type === "vault");
    const at = vault?.at ?? timing(s, 31);
    key = "vault";
    count = 0;
    const obstacle = distance(at + 8, s.track);
    if (t < at + 26) {
      prop("step", 3, obstacle, rail + 17, 74, 36).flipY = true;
      prop("up", 4, obstacle, rail + 68, 42, 44, 0, clamp((at + 4 - t) / 8));
    }
    if (!s.track) {
      const wall = timing(s, 33);
      const age = t - wall;
      const px = distance(wall, s.track) + 56;
      if (!s.railSmash && age < 12)
        prop(
          "wall",
          4,
          px,
          rail + 71,
          64,
          142,
          0,
          clamp((12 - age) / 8),
        ).flipY = true;
      if (s.railSmash && age < 16)
        prop(
          "snap",
          36,
          px,
          rail + 64,
          100 + age * 6,
          108,
          age * 5,
          clamp((16 - age) / 10),
        );
    }
  }
  for (const [j, beat] of targets(s).entries()) {
    const at = timing(s, beat),
      n = t - at;
    if (n < -132 || n > 98) continue;
    key = "core" + j;
    count = 0;
    const px = routeX(at, s.track) + 65;
    const index = s.route.findIndex((e) => e.beat > beat);
    const surface = gravityFrame(
      s,
      at,
      atIndex(s.route, index).y + slope(s, px).dy,
    );
    const py = surface.ground - surface.axis * 63;
    const age = t - atIndex(s.cores, j);
    if (atIndex(s.cores, j) < 0) {
      const v = py + Math.sin(n * 0.17) * 4;
      const size = 86 + clamp(-n / 25) * 46;
      prop(
        "pulse",
        4,
        px,
        v,
        size,
        size,
        n * 3,
        clamp((n + 120) / 36) * clamp((27 - n) / 18),
      );
      prop(
        "core",
        5,
        px,
        v,
        54,
        59,
        Math.sin(n * 0.12) * 6,
        clamp((27 - n) / 18),
      );
    } else if (age < 22) {
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4,
          r = age * (5 + (k % 4) * 2);
        prop(
          k % 2 ? "chip" : "spark",
          35,
          px + r * Math.cos(a) + age * 4,
          py + r * Math.sin(a) + age * age * 0.17,
          16,
          22,
          k * 18 + age * 14,
          clamp((22 - age) / 12),
        );
      }
    }
  }
  const down = landingBeat(s);
  if (t >= down - 24 && t < down + 23) {
    key = "damp";
    count = 0;
    const drop = atIndex(s.route, s.index - 1),
      dy = drop.y + drop.dy,
      dx = drop.x + drop.dx;
    const u = t - down,
      radius = 70 + Math.abs(u) * 5;
    prop(
      "pulse",
      4,
      dx,
      dy - 6,
      radius,
      radius * 0.46,
      u * 3,
      clamp((23 - Math.abs(u)) / 7) *
        (s.absorbAt === down ? clamp(1 - u / 9) : 1),
    );
    const sinceContact = t - (drop.at + drop.span);
    if (sinceContact >= 0 && s.absorbAt === down)
      prop(
        "shock",
        5,
        dx,
        dy - 8,
        17 + 3 * sinceContact,
        63 + 8 * sinceContact,
        -90,
        clamp((10 - sinceContact) / 8),
      );
  }
  key = "swing";
  count = 0;
  const block = t - s.deflectAt;
  if (action?.clip === "counter") {
    const dir = inverted ? -1 : 1;
    const f = action.frame;
    if (f >= 3 && f < 13) {
      const u = clamp((f - 3) / 9);
      const angle =
        action.strikes === 2 ? -75 + 95 * smooth(u) : -90 * smooth(u);
      prop(
        "sweep",
        32,
        x + 39,
        y - dir * 68,
        action.strikes === 3 ? 148 : 109,
        action.strikes === 3 ? 166 : 119,
        dir * angle,
        clamp((13 - f) / 5),
      ).flipY = inverted;
      prop(
        "braceBlue",
        34,
        anchor.x,
        anchor.y,
        34,
        26,
        anchor.deg + 90,
        clamp((12 - f) / 4),
      );
      if (
        f >= counterFrame &&
        (block < 18 || s.cores.some((k) => k >= 0 && t - k < 10))
      ) {
        const j = f - counterFrame;
        prop(
          "snap",
          37,
          x + 71,
          y - dir * 71,
          49 + j * 4,
          51 + j * 4,
          j * 15,
          clamp(1 - j / 5),
        );
        prop(
          "counterFlash",
          15,
          x + 110 + j * 4,
          y - dir * (99 + j * 2),
          133 + j * 9,
          85 + j * 7,
          dir * -32,
          clamp(1 - j / 7),
        );
      }
    }
    return;
  }
  if (!action?.strength || !action.mix) return;
  const { frame, mix, strength } = action;
  key = "drift";
  count = 0;
  const impact = action.impact;
  const drive = impact === undefined;
  const speed =
    mix *
    (drive
      ? 0.6 +
        0.3 * Math.exp(-(((frame - 6) / 4) ** 2)) +
        0.07 * Math.sin(t * 0.62)
      : 0.57 +
        (0.23 + strength * 0.09) *
          smooth(clamp((impact - 4) / 4)) *
          smooth(clamp((16 - impact) / 5)));
  const pulse =
    atIndex(songs, s.track).extra(t) - atIndex(songs, s.track).extra(t - 1);
  if (pulse > 0) {
    // Ink streaks across the margins stay clear of the character and HUD.
    for (let j = 0; j < 11; j++) {
      const u = ((t * 47 + j * 337) % 1650) / 1650;
      const h = j % 2 === 0 ? -255 + 13 * (j % 5) : 42 + 18 * (j % 5);
      prop(
        "speed",
        4,
        cx + 830 - u * 1650,
        y + h,
        135 + 16 * (j % 6),
        (j % 3) + 3,
        0,
        0.75 * mix * clamp(pulse / 9) * Math.sin(Math.PI * u),
      );
    }
  }
  const dir = inverted ? -1 : 1;
  const pitchRoad = drive ? slope(s, x).deg : 0;
  const incline = Math.tan((pitchRoad * Math.PI) / 180);

  if (speed > 0) {
    for (let j = 0; j < 5; j++) {
      const f = (j * 17 + t * 14) % 69;
      prop(
        "speed",
        4,
        x - 50 - f,
        y + dir * (-77 + j * 16) - (50 + f) * incline,
        (60 + f + 10 * strength) * speed,
        j % 2 ? 5 : 9,
        pitchRoad + j - 3,
        speed * 0.94,
      );
    }
    prop(
      "wake",
      5,
      x - 82,
      y - dir * 16 - 82 * incline,
      (186 + 7 * pulse) * speed,
      31 + Math.min(strength, 3) * 7,
      pitchRoad - dir * 6,
      speed,
    );
    prop(
      "wake",
      30,
      anchor.x - 34,
      anchor.y + dir * 5,
      81 * speed,
      21,
      pitchRoad + dir * 4,
      speed,
    );
  }
  if (speed > 0) {
    const pulse = 1 + 0.09 * Math.sin(t * 0.55);
    prop(
      "shock",
      5,
      anchor.x + 15,
      anchor.y,
      48 * pulse,
      76 * pulse,
      pitchRoad,
      speed * 0.83,
    );
    const age = t - Math.max(...s.cores);
    if (age >= 0 && age < 6)
      prop(
        "snap",
        37,
        anchor.x + 33,
        anchor.y,
        65 + age * 3,
        71 + age * 2,
        age * 6,
        1 - age / 6,
      );
  }
}
