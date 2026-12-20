import type { ISystem } from "@engine/simulation/types";
import { InputCollectionSystem } from "@engine/systems/built-in/input-collection";
import { ScrollSystem, UISystem } from "@engine/ui";
import { Runner } from "../game/systems/runner";
export function buildSystems(): ISystem[] {
  return [
    new InputCollectionSystem(),
    new ScrollSystem(),
    new UISystem(),
    new Runner(),
  ];
}
