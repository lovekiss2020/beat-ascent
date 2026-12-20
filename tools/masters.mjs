import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const dir = new URL('../art/music/', import.meta.url);
for (const {name, url, sha256} of JSON.parse(readFileSync(new URL('masters.json',dir)))) {
  const target = new URL(encodeURIComponent(name), dir);
  if (existsSync(target)) {
    if (sha(readFileSync(target)) !== sha256) throw Error('请检查已有原曲 ' + name);
    continue;
  }
  const response = await fetch(url);
  if (!response.ok) throw Error(name+' HTTP '+response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (sha(bytes) !== sha256) throw Error(name + ' 下载文件有变，请核对来源与节拍');
  writeFileSync(target,bytes,{flag:'wx'});
  console.log('已核对', name);
}
