// Older Lyvo editor versions require an absolute games root for esbuild.
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
const root=resolve(fileURLToPath(new URL("../../",import.meta.url)));
const opts={stdio:"inherit"};
const result=process.platform==="win32"
  ? spawnSync(process.env.ComSpec || "cmd.exe",["/d","/v:off","/c",'lyvo editor --games-dir="%LYVO_SAMPLE_PARENT%"'],{...opts,env:{...process.env,LYVO_SAMPLE_PARENT:root},windowsVerbatimArguments:true})
  : spawnSync("lyvo",["editor","--games-dir="+root],opts);
if(result.error) throw result.error;
process.exitCode=result.status ?? 1;
