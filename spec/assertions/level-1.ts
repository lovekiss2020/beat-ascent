import { atIndex } from "../../game/required";
import level from "../../game/levels/skyline.json";
import type { AssertionSpec } from "@engine/verification/assertion";
export const level1Assertions: AssertionSpec[] = [
  {
    name: "cross-first-gap",
    entityId: "route",
    property: "Blackboard.run.landed",
    operator: "==",
    expectedValue: 1,
    checkAt: atIndex(atIndex(level.routes, 5), 0).at + 32,
  },
  {
    name: "first-quake",
    entityId: "route",
    property: "Blackboard.run.quakes",
    operator: "==",
    expectedValue: 1,
    checkAt: atIndex(level.quakes, 0) + 15,
  },
  ...Object.entries({
    mode: "won",
    quakes: 3,
    life: 4,
    landed: 27,
    perfect: 27,
    best: 27,
    score: 8400,
    blocked: 2,
    broken: 6,
    kicks: 8,
    stars: 3,
    mask: 5,
    ...Object.fromEntries(
      ["gear", "seed", "tape"].map((item) => [
        "loot." + item,
        atIndex(level.routes, 5).filter((e) => e.item === item).length,
      ]),
    ),
  }).map(([name, expectedValue]) => ({
    name,
    entityId: "route",
    property: "Blackboard.run." + name,
    operator: "==" as const,
    expectedValue,
  })),
];
