import itch from "../game/itch.json" with { type: "json" };
// Run with Node 24 from the same workspace as the other art scripts.
import { createRequire } from "node:module";
import fs from "node:fs";
import { slope } from "../game/slopes.ts";
const root = process.env.P || process.cwd(),
  dir = root + "/assets/sprites/";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");
const factor = 2,
  top = 45,
  height = 260;
// Bend the painted grass, stone, and trailing vines together. Reveal a vertical
// strip of the original tower below the edge instead of tilting its windows.
async function bake(route, slide) {
  const start = slide ? route[1].x + 50 : -42;
  const end = slide ? route[3].x + 50 : route[0].x + 55;
  const name = slide ? "chute" : "rise" + route[0].x;
  const width = (end - start) * factor,
    h = height * factor;
  const base = slide ? -74 : 0;
  const src = await sharp(dir + (slide ? "slabs0" : "slabs2") + ".png")
    .resize(width, 150 * factor, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const band = Buffer.alloc(width * h * 4);
  const wall = await sharp(dir + "land-tower.png")
    .resize(Math.round(width / 2), h, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const back = Buffer.alloc(width * h * 4);
  for (let x = 0; x < width; x++) {
    const y0 = Math.round(
      (top + slope({ route }, start + x / factor).dy - base) * factor,
    );
    for (let y = 0; y < 150 * factor; y++) {
      const i = (y * width + x) * 4,
        j = ((y0 - 40 * factor + y) * width + x) * 4;
      if (j < band.length) band.writeUInt32LE(src.readUInt32LE(i), j);
    }
    if (x < 5 * factor || x > width - 5 * factor) continue;
    for (let y = y0 + 30 * factor; y < h; y++) {
      const i = ((y * width) / 2 + (x % (width / 2))) * 4;
      back.writeUInt32LE(wall.readUInt32LE(i), (y * width + x) * 4);
    }
  }
  const raw = { width, height: h, channels: 4 };
  await sharp(back, { raw })
    .composite([{ input: band, raw }])
    .png({ palette: true, colours: 100, dither: 0.1 })
    .toFile(dir + "land-" + name + ".png");
}
for (const name of ["skyline", "grove", "storm", "funk", "edm", "cipher", "cold", "lemon", "rock", ...itch.map(song => song.id)]) {
  const route = JSON.parse(
    fs.readFileSync(root + "/game/levels/" + name + ".json"),
  ).routes[0];
  await bake(route, false);
  if (route[2].type === "slide") await bake(route, true);
}
