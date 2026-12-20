import fs from 'node:fs'
import sharp from 'sharp'
const root=process.env.P||process.cwd(),dir=root+'/assets/sprites/'
const ink='#18302d',dark='#21423c',shadow='#35574c',rust='#b44d25',red='#ff5a30',gold='#ffcb42',cream='#fff1b3',green='#97cb24',sun='#e6fa32',teal='#49d8bb'
const P=(d,f='none',s=2,c=ink)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${s}"/>`
const R=(x,y,w,h,f,s=2,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${ink}" stroke-width="${s}" rx="${r}"/>`
const C=(x,y,r,f,s=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="${s}"/>`
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
async function save(id,w,h,art,m=1.5){
 const img=`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w*m)}" height="${Math.round(h*m)}" viewBox="0 0 ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`
 for(const [prefix,image] of [['land-',img],['dusk-',img.replaceAll('#18302d','#261a34').replaceAll('#21423c','#422944').replaceAll('#35574c','#694763').replaceAll('#83917a','#995868').replaceAll('#485d51','#512939').replaceAll('#315e57','#833e4c').replaceAll('#507f72','#b95d4e').replaceAll('#908871','#ac5948').replaceAll('#ffcb42','#50f6fc').replaceAll('#49d8bb','#ff9282').replaceAll('#b44d25','#973278').replaceAll('#e5a04d','#56bbd2').replaceAll('#97cb24','#ea6b45')]])if(prefix==='land-'||image!==img)await sharp(Buffer.from(image)).png({palette:true,colours:96,effort:8}).toFile(dir+prefix+id+'.png')
}
function ivy(x,y,n){
 return `<g transform="translate(${x} ${y})">`+P('M0 0 Q-7 30 2 '+(n*10),'none',2.6)+many(n,i=>{
 let yy=i*10,s=i%2?1:-1,xx=i%3-2
 return P(`M${xx} ${yy}q${12*s} -2 ${12*s} 13q${-13*s} -1 ${-12*s} -13Z`,i%3===0?green:'#59902c',1)+P(`M${xx} ${yy}l${7*s} 7`,'none',1.2,sun)
 })+'</g>'
}
const hazard=(x,y,n)=>R(x,y,n*22,15,ink,1)+many(n,i=>P(`M${x+1+i*22} ${y+14}l9 -13h10l-9 13Z`,gold,0))
const bolt=(x,y)=>C(x,y,4,dark,1)+C(x-1,y-1,2,cream,0)
await save('tower',220,462,
 R(3,2,214,459,'#83917a',3)+P('M4 5H216V453H169V240L178 214L162 206V17H4Z','#627861',0)+
 many(4,i=>{
 const y=i*109+18
 return R(7,y,206,87,'#485d51',1)+many(3,j=>{
 let x=13+j*67
 return R(x,y+4,58,81,ink,1)+P(`M${x+2} ${y+6}h54v53l-30 17h-24Z`,'#315e57',0)+P(`M${x+4} ${y+6}h41l-41 49Z`,'#507f72',0)+R(x+2,y+24,54,4,dark,1)+R(x+27,y+4,4,71,dark,1)+P(`M${x+2} ${y+73}l16 -5 14 4 7 -11 16 7v10H${x+2}Z`,shadow,0)
 })+R(2,y+85,216,16,'#b0a885',2)+P(`M6 ${y+87}h205`,'none',3,'#ded194')+P(`M${36+i*13} ${y+86}l6 6 -3 3 8 5`,'none',1)
 })+
 R(9,4,9,450,'#6b5139')+R(200,7,10,448,'#856144')+many(7,i=>R(196,50+i*62,18,6,'#e5a754',1))+
 ivy(18,8,12)+ivy(52,1,5)+ivy(177,15,9)+ivy(202,109,13)+ivy(20,223,8)+ivy(128,332,7)+ivy(35,337,10),1.1)
await save('arch',380,400,P('M3 2H377V397H311V190C311 36 69 36 69 190V397H3Z','#908871',3)+P('M4 4H375V27H22V390H4Z',shadow,0)+
 P('M35 395V188C35 -8 345 -8 345 188V398H311V190C311 36 69 36 69 190V395Z','#bfb492',2)+
 many(13,i=>{const a=Math.PI*i/12;return P(`M${190+121*Math.cos(a)} ${188-115*Math.sin(a)}L${190+155*Math.cos(a)} ${188-148*Math.sin(a)}`,'none',1.7)})+
 many(7,i=>P(`M4 ${193+30*i}h63 M312 ${193+30*i}h64`,'none',1.2))+
 R(1,177,76,21,'#cbbd96')+R(303,177,76,21,'#cbbd96')+ivy(76,14,10)+ivy(91,15,5)+ivy(284,10,14)+ivy(44,181,9),1.1)
await save('truss',290,138,
 P('M6 4H284L249 67H206L163 126H127L83 67H40Z','#466559',3)+
 many(5,i=>P(`M${27+i*48} 16l21 35 21 -35Z`,dark,2))+
 P('M97 59H196L149 122Z',ink,2)+P('M123 71H172L148 101Z','#548876',2)+R(7,3,274,13,'#976044')+R(36,51,217,14,'#b76738')+hazard(80,50,6)+many(7,i=>bolt(20+i*41,9))+ivy(51,15,8)+ivy(258,8,5))
await save('board',82,40,
 R(3,14,76,21,rust,2)+P('M1 2H80L76 17L49 17L43 10L42 17H5Z','#e5a04d',2)+P('M6 5H75','none',3,cream)+P('M7 21H72','none',3,'#713e2c')+bolt(11,11)+bolt(70,11))
await save('gate',156,320,
 R(19,-1,12,238,'#85523c')+R(127,-1,10,238,'#85523c')+P('M23 0L128 108L24 202 M130 0L25 108L130 200','none',6,dark)+
 R(9,191,138,93,dark,3,4)+R(14,198,128,75,'#61745f')+many(4,i=>R(20,204+16*i,116,12,shadow,1))+
 R(1,260,154,58,ink,2,6)+R(3,262,150,48,rust,2,5)+hazard(12,288,6)+R(46,225,64,59,ink,2,8)+
 P('M57 235L78 247L99 235V245L78 257L57 245Z M57 253L78 265L99 253V263L78 275L57 263Z',gold,0)+
 bolt(15,274)+bolt(141,274)+ivy(34,159,8)+ivy(145,185,7),1.3)
await save('pad',116,52,
 R(6,31,104,19,shadow,2)+many(3,i=>P(`M${12+i*33} 12l23 6 -23 6 23 6 -20 5`,'none',5,ink)+P(`M${12+i*33} 12l23 6 -23 6 23 6 -20 5`,'none',2.3,gold))+
 R(1,2,114,15,teal,2,5)+R(4,3,108,5,'#cdff88',0)+hazard(14,33,4))
await save('up',60,58,
 P('M4 50V37L30 19L56 37V50L30 34Z',sun,3)+P('M4 34V20L30 2L56 20V34L30 18Z',teal,3))
await save('down',60,58,
 P('M4 50V37L30 19L56 37V50L30 34Z',gold,3)+P('M4 34V20L30 2L56 20V34L30 18Z',red,3))
await save('lift',230,74,
 R(11,19,208,43,ink,3,6)+R(16,26,199,27,'#42675d',2)+hazard(25,32,8)+R(2,2,226,18,'#617665',3)+
 P('M6 6H224','none',5,teal)+R(82,24,66,40,ink,2,5)+P('M94 53V43L115 31L136 43V53L115 41Z',teal,0)+bolt(16,11)+bolt(214,11))
await save('mast',48,184,R(11,18,24,163,shadow,3)+R(13,65,20,9,gold,1)+R(13,80,20,9,gold,1)+C(24,22,20,ink,1)+C(24,22,16,rust)+C(24,22,9,gold)+bolt(24,22)+ivy(14,99,6))
await save('trolley',56,55,C(28,14,12,gold)+C(28,14,6,rust)+R(22,16,12,28,shadow)+R(3,37,50,10,gold,2,5)+bolt(28,19))
await save('wire',128,8,R(0,0,128,8,ink,0)+R(0,1,128,2,'#ab976b',0))
await save('rock',36,35,P('M2 17L10 3L25 2L34 15L29 30L11 33L3 24Z','#a08f72',2)+P('M3 17L12 5L24 3L15 15Z','#e7ca98',0)+P('M4 19L18 20L31 11L28 29L12 32Z',shadow,0))
await save('spark',38,45,P('M19 1L24 16L36 21L24 26L19 43L14 27L2 22L14 16Z',gold,2)+P('M19 9L21 19L28 21L21 23L19 34L17 23L10 21L17 19Z',cream,0))
await save('speed',112,13,P('M0 10L111 2L89 11Z',cream,1))
await save('sign',94,106,R(40,36,10,70,'#955832',2)+P('M1 7H60L92 31L60 57H1Z','#24564a',3)+P('M21 16L40 31L21 47H34L54 31L34 16Z M44 16L62 31L44 47H56L76 31L56 16Z',gold,0)+bolt(10,32)+ivy(10,52,4))
const ids=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.png')).map(f=>[f.slice(0,-4),'assets/sprites/'+f]))
fs.writeFileSync(root+'/game/textures.json',JSON.stringify(ids,null,2))
