// Pass the unpacked CC0 bundle (or the same Ogg files from the itch.io player).
import { promisify } from "node:util";

import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import playlist from "../game/itch.json" with { type: "json" };
const run = promisify(execFile);
const folder = mkdtempSync(join(tmpdir(), "beat-ascent-"));
try {
  for (const { id, title, file, bpm } of playlist) {
    const wav = join(folder, title + ".wav");
    await run("ffmpeg", [
      "-v",
      "error",
      "-stream_loop",
      "4",
      "-i",
      join(process.argv[2], file),
      "-t",
      "55",
      wav,
    ]);
    await run(process.execPath, [
      "tools/generate.mjs",
      wav,
      "0",
      process.cwd(),
      id,
    ]);
    if (JSON.parse(readFileSync("game/levels/" + id + ".json")).bpm !== bpm)
      throw Error("Unexpected tempo for " + title);
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
