import fs from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const p = process.env.P ?? process.cwd();
const cfg = JSON.parse(fs.readFileSync(join(p, "tsconfig.json"),"utf8"));
const engine = resolve(p,cfg.compilerOptions.paths["@engine"][0],"../../..");
const require = createRequire(import.meta.url);
const {build} = require(require.resolve("esbuild",{paths:[p, engine]}));
const sprites = fs
  .readdirSync(join(p, "assets/sprites"))
  .filter((f) => f.endsWith(".png"))
  .map((file) => ({ id: "assets/sprites/" + file, file }));
const audio = fs
  .readdirSync(join(p, "assets/bgm"))
  .filter((x) => x.endsWith(".mp3") || x.endsWith(".wav"))
  .map((x) => ({ name: "bgm:" + x.slice(0, -4), file: "bgm/" + x }));
audio.push(
  ...fs
    .readdirSync(join(p, "assets/audio"))
    .filter((file) => file.endsWith(".wav"))
    .map((file) => ({ name: file.slice(0, -4), file: "audio/" + file })),
);
const manifest =
  "globalThis.__GAME_SPRITES=" +
  JSON.stringify(sprites) +
  ";globalThis.__GAME_AUDIO=" +
  JSON.stringify(audio) +
  ';globalThis.__GAME_AUDIO_PRELOAD="sfx-only";';
const files = {};
const joints = JSON.parse(fs.readFileSync(join(p, "game/anim/joints.json"), "utf8"));
for (const f of [
  ...sprites.map((s) => s.id),
  ...audio.map((a) => "assets/" + a.file),
]) {
  const data = fs.readFileSync(join(p, f));
  // All costumes share limb pivots. Reject an old canvas before it is stretched
  // over the new joint in the wardrobe, afterimage and running animation.
  const limb = /-((?:near|far)[A-Z]\w*)\.png$/.exec(f)?.[1];
  if (limb && joints[limb]) {
    const { w, h } = joints[limb];
    const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
    if (width !== 4 * w || height !== 4 * h)
      throw new Error(`${f}: ${width}×${height}, expected ${4 * w}×${4 * h} for ${limb}. Run npm run art.`);
  }
  files[f] =
    "data:" +
    (f.endsWith(".png")
      ? "image/png"
      : f.endsWith(".wav")
        ? "audio/wav"
        : "audio/mpeg") +
    ";base64," +
    data.toString("base64");
}
fs.mkdirSync(join(p, "dist"), { recursive: true });
const rust = process.argv.includes("--rust");
const bundle = rust ? "dist/play-rust.js" : "dist/play.js";
let coreScript = "";
if (rust) {
  const src = join(engine, "engine/src");
  const { exportRenderCore, RC_WEB } = await import(
    pathToFileURL(join(src, "export/shared/render-core-artifacts.ts")).href
  );
  const core = exportRenderCore(src, "web");
  // A Rust-specific package must never silently ship the C++ fallback.
  if (!core.has(RC_WEB) || !core.read(RC_WEB).includes("_rc_rust_count"))
    throw new Error(core.notice);
  console.log(core.notice);
  coreScript = "<script>" + core.read(RC_WEB).toString("utf8").replaceAll("</script", "<\\/script")
    + "\n;globalThis.__AIGAME_RC_FACTORY=globalThis.createRenderCore;</script>";
}
await build({
  absWorkingDir: p,
  ...(rust ? {
    stdin: {
      resolveDir: p,
      contents: `
        import { bootBrowserRc } from "@engine/render-core/render-core-boot";
        (async () => {
          try {
            await bootBrowserRc(document.getElementById("game"));
          } catch (error) {
            console.warn("[Beat Ascent] WebGL fallback", error);
          }
          await import("./src/play.ts");
        })();
      `,
    },
  } : { entryPoints: ["src/play.ts"] }),
  outfile: bundle,
  bundle: true,
  format: "iife",
  minify: true,
  tsconfig: "tsconfig.json",
  define: { "process.env.NODE_ENV": '"production"' },
});
fs.writeFileSync(join(p, "dist/manifest.js"), manifest);
const html = fs.readFileSync(join(p, "play.html"), "utf8").split("<script")[0];
fs.writeFileSync(
  join(p, rust ? "dist/index-rust.html" : "index.html"),
  html + coreScript +
    "<script>" +
    manifest +
    'globalThis.rustReview=location.hash.includes("review");globalThis.rustStyle=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));globalThis.rustFiles=' +
    JSON.stringify(files) +
    ";</script><script>" +
    fs
      .readFileSync(join(p, bundle), "utf8")
      .replaceAll("</script", "<\\/script") +
    "</script></html>",
);
