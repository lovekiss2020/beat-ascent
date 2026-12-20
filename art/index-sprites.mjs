import sharp from "sharp";
import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.P || fileURLToPath(new URL("../", import.meta.url));
const assets = readdirSync(join(root, "assets/sprites"))
  .filter((file) => file.endsWith(".png"))
  .sort()
  .map((file) => [file.slice(0, -4), "assets/sprites/" + file]);
writeFileSync(
  join(root, "game/textures.json"),
  JSON.stringify(Object.fromEntries(assets), null, 2) + "\n",
);

// Offline contact geometry for shoulder rolls. Sample the visible edge of
// the finished artwork, not the transparent joint rectangle. Keep a small
// set of extremal points in hundredths of a sprite relative to its centre.
const config = (name) => JSON.parse(readFileSync(join(root, "game", name)));
const joints = config("anim/joints.json");
const supports = {};
for (const [outfit, slots] of Object.entries(config("skins.json").outfits)) {
  const parts = (supports[outfit] = {});
  for (const [id, { slot }] of Object.entries(joints)) {
    if (!/^(head|fringe|waist|pack)$|Boot$|Knee$|Glove$|Thigh$/.test(id))
      continue;
    const file = (slots[slot] ?? "rb-") + id + ".png";
    const {
      data,
      info: { width: w, height: h },
    } = await sharp(join(root, "assets", "sprites", file))
      .ensureAlpha()
      .extractChannel(3)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const edge = [];
    for (let y = 0; y < h; ++y) {
      const row = data.subarray(y * w, (y + 1) * w);
      const lo = row.findIndex((a) => a >= 128),
        hi = row.findLastIndex((a) => a >= 128);
      if (lo >= 0) edge.push([lo + 0.5, y + 0.5], [hi + 0.5, y + 0.5]);
    }
    if (!edge.length) throw new Error("Empty roll contour: " + file);
    const hull = new Map();
    for (let a = 0; a < 360; a += 10) {
      const s = Math.sin((a * Math.PI) / 180),
        c = Math.cos((a * Math.PI) / 180);
      let best = -Infinity;
      let point;
      for (const [x, y] of edge) {
        const depth = x * s + y * c;
        if (depth > best) {
          best = depth;
          point = [
            Math.round((x / w) * 100 - 50),
            Math.round((y / h) * 100 - 50),
          ];
        }
      }
      hull.set(point.join(), point);
    }
    parts[id] = Array.from(hull.values());
  }
}
writeFileSync(
  join(root, "game/anim/contacts.json"),
  JSON.stringify(supports, null, 2).replace(
    /\[\s+(-?\d+),\s+(-?\d+)\s+\]/g,
    "[$1, $2]",
  ) + "\n",
);
