import {existsSync,readFileSync,realpathSync,writeFileSync} from "node:fs";
import {homedir} from "node:os";
import {delimiter,dirname,resolve,relative} from "node:path";
import {fileURLToPath} from "node:url";

const project = dirname(dirname(fileURLToPath(import.meta.url)));
const file = resolve(project, "tsconfig.json");
const previous = readFileSync(file,"utf8");
const config = JSON.parse(previous);
const paths = config.compilerOptions.paths;

function *candidates() {
  if(process.argv[2]) {
    yield resolve(process.argv[2]);
    return;
  }
  if (paths["@engine"]?.[0]) yield resolve(project, paths["@engine"][0], "../../..");
  yield resolve(project, "../..");
  // npm on Windows installs launchers beside node_modules. On Unix it uses
  // prefix/bin/lyvo and prefix/lib/node_modules, sometimes via a symlink.
  for(const item of (process.env.PATH || "").split(delimiter)) {
    const dir = item.trim().replace(/^"|"$/g, "");
    if (!dir) continue;
    for(const name of ["lyvo", "lyvo.cmd", "lyvo.exe", "lyvo.ps1"]) {
      const cli = resolve(dir, name);
      if(!existsSync(cli)) continue;
      yield resolve(dir,"node_modules/ai-native-game-engine");
      yield resolve(dir,"../lib/node_modules/ai-native-game-engine");
      yield resolve(dir,"../node_modules/ai-native-game-engine");
      yield resolve(dir,"..");
      yield resolve(dir);
      yield resolve(dirname(realpathSync(cli)), "..");
    }
  }
  yield resolve(homedir(), ".local/share/lyvo-cli/lib/node_modules/ai-native-game-engine");
}

let found;
for(const src of new Set(candidates())) {
  const entry = ["index.ts","index.js"].find(f=>existsSync(resolve(src, "engine/src", f)));
  if(entry) { found={src,entry}; break; }
}
if(!found) throw Error("未找到 Lyvo SDK。请安装 Lyvo CLI，或执行 node tools/link-engine.mjs <引擎根目录>。");
const prefix = relative(project, found.src).replaceAll("\\","/") || ".";
paths["@engine"] = [prefix + "/engine/src/" + found.entry];
paths["@engine/*"] = [prefix + "/engine/src/*"];
config.compilerOptions.typeRoots = [prefix + "/node_modules/@types","./node_modules/@types"];
config.include = [...config.include.filter(s => !s.endsWith("engine/src/ui/*.d.ts")), prefix + "/engine/src/ui/*.d.ts"];
const next = JSON.stringify(config,null,2)+"\n";
if (previous!==next) writeFileSync(file,next);
console.log("Lyvo SDK",found.src);
