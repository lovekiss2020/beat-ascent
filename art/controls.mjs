// Slice the two-cell transparent master. Quarter turns share one arrow design.
import sharp from "sharp";
import { join } from "node:path";
const root = process.env.P || process.cwd();
const master = join(root, "art/controls.png");
const out = (id) => join(root, "assets/sprites/ui-pad-" + id + ".png");
const { width, height } = await sharp(master).metadata();
const half = width / 2;
if (half !== height) throw new Error("Expected two square cells");
const png = { palette: true, colours: 128, dither: 0, compressionLevel: 9 };
for (const [id, turn] of Object.entries({
  attack: 0, up: 0, right: 90, down: 180, left: 270,
})) {
  const cell = await sharp(master)
    .extract({ left: id === "attack" ? 0 : half, top: 0, width: half, height })
    .png().toBuffer();
  const size = id === "attack" ? 352 : 244;
  await sharp(cell).rotate(turn).resize(size).png(png).toFile(out(id));
}
// A separate ring keeps the charge independent of the press animation.
for (let frame = 1; frame <= 10; ++frame) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="320" height="320">
    <g fill="none" transform="rotate(-90 50 50)">
      <circle cx="50" cy="50" r="46" stroke="#190d2e" stroke-width="7"/>
      <circle cx="50" cy="50" r="46" stroke="${frame === 10 ? "#e4ff15" : "#29faff"}" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="${Math.PI * 92 * frame / 10} 300"/>
    </g></svg>`;
  await sharp(Buffer.from(svg)).png(png).toFile(out("charge" + frame));
}
