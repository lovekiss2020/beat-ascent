import { encore } from "./encore.mjs";
// Regenerate from the local masters. Song phase and accents are detected independently.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = process.env.P || fileURLToPath(new URL("../", import.meta.url));
for (const [variant, name, offset] of [
  ["skyline", "Wepa", 16],
  ["grove", "canopy-original", 0],
  ["storm", "storm", 0],
  ["funk", "Funkorama", 20],
  ["edm", "EDM Detection Mode", 120],
  ["cipher", "Cipher2", 32],
  ...Object.entries(encore).map(([id, x]) => [id, x.master, x.start]),
]) {
  execFileSync(
    process.execPath,
    [
      join(root, "tools/generate.mjs"),
      join(root, "art/music/" + name + ".mp3"),
      String(offset),
      root,
      variant,
    ],
    { stdio: "inherit" },
  );
}
