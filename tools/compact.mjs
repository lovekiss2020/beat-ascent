import itch from "../game/itch.json" with { type: "json" };
// Keep fully expanded, editable charts in game/levels. Ship only unique steps.
// Offsets along the vertical axis are recovered by walking the chosen route.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root=process.env.P || fileURLToPath(new URL("../",import.meta.url));
const ids=['skyline','grove','storm','funk','edm','cipher','cold','lemon','rock', ...itch.map(song => song.id)];
const records=ids.map(id=>{
 const {grid,routes,...header}=JSON.parse(readFileSync(join(root,"game/levels/"+id+".json")));
 const pool=[],seen=new Map(),base=routes[0][0].y;
 const order=routes.map(path=>{
  let y=base;
  return path.map(({y:original,...row})=>{
   assert.equal(y,original,id+" step "+row.beat);
   y+=row.dy-row.lift;
   const str=JSON.stringify(row);
   if(!seen.has(str)){seen.set(str,pool.length);pool.push(row)}
   return seen.get(str)
  });
 });
 return {id,header,base,grid:grid.map(b=>[b.at,b.t,b.low,b.mid,b.high,b.vol,b.accent]),pool,order}
});
writeFileSync(join(root,"game/levels/playable.json"),JSON.stringify(records)+"\n");
