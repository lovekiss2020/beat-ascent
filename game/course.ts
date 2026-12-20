import { atIndex } from "./required";
import { arrange } from "./arrangement";
import itch from "./itch.json";
import levels from "./levels/playable.json";
import type master from "./levels/skyline.json";

// Five pixels per authored stride frame. Integrate the faster track beneath
// the runner and drive the foot cycle from that same distance.
function buildCourse(chart: (typeof levels)[number]) {
  const { id, header, base, grid, order } = chart;
  const rows = order.map((path, mask) => arrange(chart, path, mask));
  const first = atIndex(rows, 0);
  const shafts = first.flatMap((step, index) => {
    if (step.shaft !== 1) return [];
    const end = atIndex(first, index + 3);
    const width = Math.round(Math.abs(step.dx) * 1.625);
    return [{ index, start: step.at, end: end.at + end.span, x: 0, width }];
  });
  const boosts = [...shafts.map((s) => s.start), header.finish].map((b, i) => ({
    a: shafts[i - 1]?.end ?? 0,
    b,
  }));
  const travel = new Float64Array(header.finish + 1);
  const ramp = (x: number) => {
    const u = Math.min(1, Math.max(0, x));
    return u * u * (3 - 2 * u);
  };
  for (const { a, b } of boosts) {
    for (let t = a + 1; t <= b; t++) {
      const drive = 3 + ramp((t / header.finish - 0.48) * 6);
      travel[t] = drive * ramp((t - a) / 10) * ramp((b - t) / 10);
    }
  }
  for (const [j, step] of first.entries())
    if (step.chain === 1) {
      const a = step.at - 9,
        b = atIndex(first, j + 2).at + 10;
      for (let t = a + 1; t <= b; t++) {
        const u = ramp(Math.min((t - a - 0.5) / 9, (b - t + 0.5) / 10));
        travel[t] = atIndex(travel, t) * (1 - u) + 10 * u;
      }
    }
  for (let t = 1; t < travel.length; t++)
    travel[t] = atIndex(travel, t) + atIndex(travel, t - 1);
  const extra = (t: number) =>
    Math.round(atIndex(travel, Math.min(header.finish, Math.max(0, t))));
  const position = (t: number) =>
    header.speed * t +
    extra(t) -
    shafts.reduce(
      (d, s) => d + header.speed * Math.max(0, Math.min(t, s.end) - s.start),
      0,
    );
  for (const a of shafts) a.x = position(a.start);
  const routes = rows.map((path) => {
    let y = base;
    return path.map((e, i) => {
      const well = e.shaft
        ? shafts.find((a) => a.index === i - e.shaft + 1)
        : undefined;
      const x = position(e.at) - (well && !(e.shaft % 2) ? well.width : 0);
      const dx = well
        ? e.shaft % 2
          ? -well.width
          : well.width
        : position(e.at + e.span) - x;
      const row = { ...e, x, y, dx };
      y += e.dy - e.lift;
      return row;
    });
  });
  const forks = first.flatMap((e, i) => (e.fork ? [i] : []));
  const coreBeats =
    id === "skyline" ? [2, 3, 5, 7, 16, 17, 32, 49] : [3, 17, 32, 49];
  const relay = first.findIndex((e) => e.beat === 44);
  const level = {
    ...header,
    shafts,
    routes,
    grid: grid.map((row, beat) => ({
      beat,
      at: atIndex(row, 0),
      t: atIndex(row, 1),
      low: atIndex(row, 2),
      mid: atIndex(row, 3),
      high: atIndex(row, 4),
      vol: atIndex(row, 5),
      accent: atIndex(row, 6),
    })),
  } satisfies typeof master;
  const titles: Record<string, string> = {
    grove: "树冠电台",
    storm: "暴雨追击",
    cipher: "Cipher",
  };
  const phases = Array.from({ length: Math.ceil(grid.length / 16) }, (_, i) => {
    const part = atIndex(routes, 0).filter(
      (e) => Math.floor(e.beat / 16) === i,
    );
    return (
      String(i + 1).padStart(2, "0") +
      "   " +
      (part.some((e) => e.shaft && e.kind === "up")
        ? "落石连跳"
        : i === Math.ceil(grid.length / 16) - 1
          ? "终点冲刺"
          : part.some((e) => e.shaft)
            ? "井壁攀登"
            : part.some((e) => e.chain)
              ? "破墙冲锋"
              : part.some((e) => e.zip)
                ? "高架滑索"
                : part.some((e) => e.drop)
                  ? "断层卸力"
                  : "穿越废墟")
    );
  });
  return {
    name: titles[id] ?? header.track,
    audio: id === "skyline" ? "canopy" : id,
    credit: itch.some((track) => track.id === id)
      ? "Abstraction   ·   CC0"
      : ["grove", "storm"].includes(id)
        ? "逐拍而上   ·   原创配乐"
        : "Kevin MacLeod   ·   CC BY 4.0",
    level,
    extra,
    boosts,
    phases,
    forks,
    relay,
    position,
    coreBeats,
  };
}
export const songs = levels.map(buildCourse);
const level = atIndex(songs, 0).level;
export const goals = level.goals;
export const speed = level.speed;
export function distance(t: number, track = 0) {
  return atIndex(songs, track).position(t);
}
export const forkIndices = level.forks.map((at) =>
  atIndex(level.routes, 0).findIndex((e) => e.at === at),
);

export const names = {
  tap: "单击攻击",
  hold: "长按冲撞",
  up: "↑ 跳跃",
  down: "↓ 滑铲",
  left: "← 左跳",
  right: "→ 右跳",
};
export type Action = keyof typeof names;
export type Loot = keyof typeof goals;
export type Step = (typeof level.routes)[number][number] & {
  kind: Action;
  slot: number;
  item: Loot | "";
};
export function makeRoute(mask: number, track = 0): Step[] {
  return atIndex(atIndex(songs, track).level.routes, mask) as Step[];
}

export const items: Loot[] = ["gear", "tape", "seed"];
