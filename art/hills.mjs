import fs from 'node:fs'
import sharp from 'sharp'
const root=process.env.P||process.cwd(),dir=root+'/assets/sprites/'
const ink='#0c342d',sea='#409e80',lime='#cfda30',cream='#fff4d7'
const p=(d,f,b=0,s=ink)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+b+'"/>'
const c=(x,y,r,f,b=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+ink+'" stroke-width="'+b+'"/>'
const r=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>'
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const g=(x,y,txt,angle=0,scale=1)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+txt+'</g>'
async function save(id,w,h,art,m=1){
 const img='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*m)+'" height="'+Math.round(h*m)+'" viewBox="0 0 '+w+' '+h+'"><g stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>'
 await sharp(Buffer.from(img)).png({palette:true,colours:86,dither:.25}).toFile(dir+id+'.png')
}
function daisy(x,y,k=1){
 const petals=rep(6,j=>g(0,0,p('M0 0C-13 -12 -5 -22 0 -13C6 -20 11 -11 0 0',cream,1.7),j*60))
 return g(x,y,petals+c(0,0,5,'#ffb73e',2),-8,k)
}
function tuft(x,y,k=1){
 return g(x,y,p('M-27 2Q-23 -8 -36 -19Q-15 -15 -12 -2Q-12 -21 -22 -34Q1 -26 0 -4Q5 -26 26 -29Q15 -21 12 -6Q20 -15 36 -11Q25 -7 24 4Z','#a7c92c',2.5)+p('M-19 -28Q-3 -19 -4 -4L0 -4Q-1 -20 -19 -28M22 -25L8 -3L4 -4Z','#f8e94f'),0,k)
}
function vine(x,y,n,k){
 return g(x,y,p('M0 0Q-6 25 1 '+(n*11),'none',2)+rep(n,j=>g(-2,j*11,p('M0 0Q15 -3 14 16Q0 14 0 0Z',j%3===1?'#77ad3b':lime,1.7),j%2?74:-10)),0,k)
}
for(let j=0;j<3;j++){
 const moss='#ebdb44'
 let s=p('M2 41L477 40L476 88L439 98L333 96L327 102L267 106L250 98L190 104L92 94L66 99L14 90Z',ink,3.4)
 s+=p('M5 40H477L475 78L461 86L365 82L357 89L242 86L227 92L132 79L103 87L7 80Z','#bba578',3)
 s+=p('M6 44H474L475 64L420 58L384 72L335 61L260 66L193 59L185 72L165 63L126 66L81 57L14 66Z','#857251')
 s+=p('M51 46L56 62L50 67L53 80 M171 42L165 64L171 73L167 83 M293 50L303 66L300 76L308 86 M430 41L419 61L426 71L422 85 M224 87L232 78L246 78L254 73','none',2.5)
 s+=p('M5 44L474 44L477 50L471 56L422 56L409 60L387 53L335 52L324 58L315 54L257 52L253 57L213 55L195 60L176 54L112 52L99 58L91 53L26 54L20 60L2 54Z',moss,2.8)
 s+=g(j===0?99:394,42,tuft(0,0,.88)+daisy(41,-6,.7))
 s+=tuft(j===0?416:110,43,.56)+daisy(j===0?374:62,37,.58)
 s+=vine(j===0?79:399,50,7,.98)+vine(j===0?105:368,52,4,.94)+vine(j===0?414:107,51,3,.88)
 s+=p('M2 46Q74 42 174 45L475 45','none',3.6,'#f8ed78')
 await save('slabs'+j,480,150,s,1.5)
}
await save('paperSky',16,16,r(0,0,16,16,'#fff2d9'))
await save('sunrise',256,256,c(128,128,125,'#ffe199'))
await save('cloudbank',630,128,p('M4 111L73 99Q87 73 114 82Q157 23 209 57C251 8 308 -7 347 41Q394 30 409 59Q464 50 474 86Q502 73 525 89L625 110L395 106L456 114L217 112L292 121Z','#bee8cf')+p('M119 87L164 77L152 87L218 91Z','#fff2d9'))
await save('birds',190,65,rep(3,j=>g([19,92,151][j],[18,48,18][j],p('M-19 -7Q-4 -8 1 -2Q12 -9 23 -6Q10 -5 0 4Q-7 -4 -19 -7Z','#277e6a'),j*7-10,[.8,.55,.6][j])))
function ruin(x,y,k,a,tone,n){
 let s=p('M0 450V56H11V37H18V52H49V20H60V29H79V8H91V55L125 54V21H131V38H146V74L162 71V450Z',tone)
 s+=r(71,0,4,50,tone)+r(61,7,32,4,tone)
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   if((i*5+j*3)%7>4)continue
   s+=g(14+j*37,76+i*52,p('M0 34V11Q10 -5 21 10V34Z','#d9f0d7'))
 }
 return g(x,y,s,a,k)
}
function bank(tone,y,n=69){
 return rep(n,i=>{const a=i*1200/(n-1),u=y+Math.sin(a*.011)*28+Math.sin(a*.047)*14;const size=20+(i*11%31);return c(a,u,size,tone)+r(a-18,u,36,490,tone)})
}
await save('ruins',1200,560,ruin(104,112,.86,4,'#a3dbc2',4)+ruin(198,42,1.01,-4,'#a3dbc2',4)+ruin(399,171,.58,0,'#a3dbc2',3)+ruin(629,105,1.1,5,'#a3dbc2',4)+ruin(824,143,.6,2,'#a3dbc2',4)+ruin(945,68,.89,-3,'#a3dbc2',4)+bank('#a3dbc2',290)+bank('#81ceb2',370))
let bridge=rep(8,i=>g(146*i,0,p('M0 46L147 46V312H129V147C126 59 20 75 18 143V310H0Z','#56ae96')+r(0,43,147,11,'#379980')+r(5,31,9,12,sea)+r(2,26,63,6,sea)+p('M1 47Q16 25 43 42L60 43L45 49L27 48L31 73L21 59L19 79L12 48Z','#b7d84b')))
await save('viaduct',1168,311,bridge)
await save('canopy',1200,376,bank('#53b18f',113)+bank('#319978',166)+bank('#247f6b',247))
for(let j=0;j<2;j++){
 let s=rep(10,i=>g(194+i*4,218,p('M0 0Q-56 -73 -21 -181Q39 -125 0 0Z',i%3?'#105344':'#0b3932',3)+p('M0 0L-18 -135L-7 -44Z','#21705a'),-77+i*17,.7+(i*7%5)/10))
 s+=daisy(139,156,2.1)+daisy(259,129,1.65)+tuft(198,213,2)
 await save('leaves'+j,419,218,s)
}
const ids=Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.png')).map(f=>[f.slice(0,-4),'assets/sprites/'+f]))
fs.writeFileSync(root+'/game/textures.json',JSON.stringify(ids,null,2))
