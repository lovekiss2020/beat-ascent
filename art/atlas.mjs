import fs from "node:fs";
import sharp from "sharp";
const root = process.env.P || process.cwd(),
  src = root + "/art/interface/",
  dest = root + "/assets/sprites/";
async function pack(name, file, w, sub, colors = 192) {
  const pic = sharp(src + file + ".png");
  if (sub) {
    let [left, top, width, height] = sub;
    pic.extract({ left, top, width, height });
  }
  await pic
    .resize({ width: w })
    .png({ palette: true, colours: colors, dither: 0.32, effort: 8 })
    .toFile(dest + "ui-" + name + ".png");
}
for(let [i,rect] of [[57,54,543,543],[643,51,557,557],[50,666,570,570],[643,671,561,561]].entries())await pack("item"+i,"trail",104,rect,98)
for(let i=0;i<3;i++){
 for(let j of [0,1])await pack("album"+(i+3*j),"sleeves",184,[i*512+2,j*512+2,508,508],74)
}
await sharp(src+"banyan.png").resize({width:420}).png({palette:true,colours:116}).toFile(dest+"grove.png")
await sharp(src+"sky.png").resize({width:1360}).png({palette:true,colours:120}).toFile(dest+"city.png")
