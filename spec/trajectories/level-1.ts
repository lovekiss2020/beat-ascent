import { atIndex } from "../../game/required";
import type { FrameInput } from "@engine/simulation/types";
import level from "../../game/levels/skyline.json";
export function chart(levelData: typeof level, mask: number, offset = 0) {
  const route = atIndex(levelData.routes, mask);
  const inputs: FrameInput[] = Array.from(
    { length: levelData.finish + 1 },
    (_, i) => ({ axes: { horizontal: 0, vertical: 0 }, actions: { jump: !i } }),
  );
  for (const [j, e] of route.entries()) {
    const k = e.kind,
      n = e.at + offset;
    if (k === "tap")
      atIndex(inputs, n - 2).actions.jump = atIndex(inputs, n - 1).actions.jump = true;
    else if (k === "hold") {
      if (e.chain === 1)
        for (let f = e.at - 20; f <= atIndex(route, j + 2).at + 3; f++)
          atIndex(inputs, f).actions.jump = true;
    } else
      atIndex(inputs, n).axes = {
        horizontal: k === "left" ? -1 : k === "right" ? 1 : 0,
        vertical: k === "up" ? -1 : k === "down" ? 1 : 0,
      };
  }
  return inputs;
}
export const level1Trajectory = chart(level, 5);
