import type { IWorld } from "@engine/simulation/types";
import { Renderable } from "@engine/components/built-in/renderable";
import { Position } from "@engine/components/built-in/position";
import skins from "./skins.json";
import joints from "./anim/joints.json";
import type { Blackboard } from "@engine/components/built-in/blackboard";
import files from "./textures.json";

const tables: Record<string, string> = files;
const outfits: Record<string, Record<string, string>> = skins.outfits;
const terrains: Record<string, string> = skins.terrain;
export function neonRunner(outfit: string) {
  return Boolean(outfits[outfit]?.hair);
}
export function costume(id: string, outfit: string) {
  const part = id.slice(3);
  const slot =
    part === "quarter" || part === "front"
      ? "hood"
      : joints[part as keyof typeof joints]?.slot;
  const prefix = outfits[outfit]?.[slot];
  return (prefix && tables[prefix + part]) || tables[id];
}
export function requiredTexture(w: IWorld, id: string): string {
  const file = texture(w, id);
  if (!file) throw new Error("Missing texture " + id);
  return file;
}
export function texture(w: IWorld, id: string) {
  const b = w.getEntity("route")?.getComponent<Blackboard>("Blackboard");
  if (id.startsWith("rb-"))
    return costume(id, b?.get<string>("outfit") || skins.defaultOutfit);
  const terrain = b?.get<string>("terrain") || skins.defaultTerrain;
  if (terrain === "dusk" && id === "paperSky") return tables["pop-dusk"];
  if (terrain === "dusk" && id.startsWith("slabs")) return tables["dusk-" + id];
  const zone = terrains[terrain]?.startsWith("zone-");
  if (zone) {
    const key = id.startsWith("land-") ? id.slice(5) : id;
    const special = tables[terrains[terrain] + key];
    if (special) return special;
    if (tables["sub-" + key]) return tables["sub-" + key];
  }
  if (terrain === "metro" && !id.startsWith("land-") && tables["sub-" + id])
    return tables["sub-" + id];
  if (id.startsWith("land-")) {
    const prefix = terrains[terrain];
    if (prefix && tables[prefix + id.slice(5)])
      return tables[prefix + id.slice(5)];
  }
  return tables[id];
}
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export function sprite(
  w: IWorld,
  id: string,
  layer: number,
  x: number,
  y: number,
  width: number,
  height: number,
  file: string,
) {
  const old = w.getEntity(id);
  let pos = old?.getComponent<Position>("Position");
  let r = old?.getComponent<Renderable>("Renderable");
  if (!pos || !r) {
    const e = w.createEntity(id);
    pos = new Position(0, 0);
    r = new Renderable(layer);
    e.addComponent(pos);
    e.addComponent(r);
  }
  pos.x = Math.round(x * 65536);
  pos.y = Math.round(y * 65536);
  r.sizePx = { width, height };
  r.spriteId = file ? texture(w, file) : undefined;
  r.visible = !!file;
  r.alphaPct = 100;
  r.flipX = false;
  r.flipY = false;
  r.rotationDeg = 0;
  return r;
}
export function hide(w: IWorld, id: string) {
  const r = w.getEntity(id)?.getComponent<Renderable>("Renderable");
  if (r) r.visible = false;
}
export function grass(
  w: IWorld,
  id: string,
  x: number,
  y: number,
  width: number,
  type: number,
) {
  const h = Math.min(151, Math.max(78, width * 0.237));
  return sprite(
    w,
    id,
    2,
    x + width / 2,
    y + h * 0.216,
    width,
    h,
    "slabs" + type,
  );
}
export const smooth = (x: number) => x * x * (3 - 2 * x);
export function ride(t: number, start: number, end: number, amt: number) {
  // The full interval belongs to the lift. Subtracting the input window
  // compressed the fastest 36 px transfer into a single tick.
  return amt * (1 - smooth(clamp((t - start) / Math.max(1, end - start))));
}
