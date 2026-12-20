import sharp from 'sharp'
const dir=(process.env.P||process.cwd())+'/assets/sprites/'
const ink='#0a302b',red='#ed4022',sun='#ffbd28',cream='#fff5d8'
import { strokes } from "./lettering.mjs";
const sea='#51d7af',white='#fff6d9',gold='#ffcc38',shade='#195247'
const root=process.env.P||process.cwd()
function save(name,w,h,body,m=1.6){
 const art='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*m)+'" height="'+Math.round(h*m)+'" viewBox="0 0 '+w+' '+h+'"><g stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
 return sharp(Buffer.from(art)).png({palette:true,colours:100}).toFile(dir+'ui-'+name+'.png')
}
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const p=(d,c,w=0,k=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+k+'" stroke-width="'+w+'"/>'
const c=(x,y,r,f,w=0,k=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke-width="'+w+'" stroke="'+k+'"/>'
const r=(x,y,a,b,fill,rx=2,w=0,k=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" fill="'+fill+'" rx="'+rx+'" stroke-width="'+w+'" stroke="'+k+'"/>'
const g=(x,y,angle,s)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+s+'</g>'
const screw=(x,y)=>c(x,y,4,ink)+g(x,y,-33,r(-2.6,-.7,5,1.4,cream))
const logo=(f,b)=>strokes.map((ds,i)=>g(i%2*110+Math.floor(i/2)*36,Math.floor(i/2)*103-(i%2)*5,0,ds.map(d=>'<g fill-rule="evenodd">'+p(d,f(i),b)+'</g>').join(''))).join('')
const leaves=p('M197 49Q165 49 157 18Q184 19 197 49M199 48Q193 18 226 6Q225 40 199 48','#97c245',3)
const title='<g transform="translate(55 67) rotate(-6 126 110) skewX(-9) scale(1.6)">'+g(-2,5,0,logo(()=>ink,6))+logo(()=>ink,5)+logo(i=>i<2?sun:cream,0)+'</g>'
await save('brand',508,428,leaves+title+p('M59 372C155 327 249 408 473 334Q379 391 238 382Q145 367 14 426L62 388L15 391Z',red,3)+p('M390 185L408 153L412 165L392 187Z M409 196L449 180L446 193Z M146 335L160 328L144 329Z',red))
const player=p('M17 29Q15 14 35 15H334L353 32V111L339 124H22Q6 124 6 107V36Z',ink,5)+r(38,3,56,19,red,4,4)+r(99,5,29,15,cream,4,4)+r(133,5,29,15,cream,4,4)+r(167,5,29,15,cream,4,4)+r(7,16,338,97,gold,12,5)+r(16,24,146,79,ink,8,2)+r(22,29,134,63,cream,4)+r(23,66,132,23,red,1)+r(37,45,105,37,ink,17)+r(67,55,43,15,shade,3)+r(178,31,149,67,ink,10)+p('M187 81V49L209 65Z',cream)+screw(335,26)+screw(335,102)+p('M76 93L80 86H108L111 93Z',shade)
await save('player',360,128,player,2)
for(let step=0;step<8;step++)await save('wheel'+step,36,36,c(18,18,15,cream,2)+c(18,18,10,ink)+rep(6,j=>g(18,18,60*j+step*7.5,r(-1.6,-12,3.2,5,cream,1)))+c(18,18,3,gold))
await save('bookmark',72,116,p('M5 -4H66V111L35 95L5 111Z',ink,3)+p('M8 -3H62V99L35 85L8 99Z',red,2)+p('M17 26L34 30L52 26V52L34 57L17 52Z',cream,2.4)+p('M34 31V55 M23 35L28 36 M23 41L28 42 M40 36L46 35 M40 42L46 41','none',2))
await save('scoreplate',184,116,r(6,10,174,103,ink,15,3)+r(3,3,174,102,cream,14,4)+r(12,13,156,37,'#f3dca9',8)+r(10,55,160,44,ink,7)+screw(11,10)+screw(169,10))
for(const i of [0,1])await save('heart'+i,36,34,p('M18 31L5 18Q-2 9 5 5Q12 -1 18 8Q26 -2 32 6Q38 12 28 22Z',i?red:'#e3cba2',2.6)+(i?p('M7 12Q7 6 12 8','none',2.6,cream):''))
const case1=p('M19 11H812L828 25V96L811 117H19L5 107V29Z',ink,4)+r(3,3,819,105,cream,16,4)+r(14,15,153,81,gold,10,2.5)+r(179,11,633,88,ink,35,3)+r(190,19,614,72,'#16473f',30)+r(199,25,596,60,ink,25)
const ticks=rep(39,j=>r(280+j*13.25,33,2,j%4===0?10:5,'#619782',1)+r(280+j*13.25,j%4===0?67:72,2,j%4===0?10:5,'#619782',1))
await save('console',832,120,case1+ticks+r(206,54,582,2,'#a0cfad')+r(25,66,131,21,ink,5)+screw(12,13)+screw(813,12)+screw(12,97)+screw(813,97),1.4)
await save('centre',108,112,c(54,56,41,ink,4,gold)+c(54,56,34,'#1a564a',1.5,cream)+p('M43 3H65L54 17Z M43 109H65L54 95Z',gold,3)+p('M4 51H15V61H4Z M93 51H104V61H93Z',gold,2)+c(54,56,5,cream),1.5)
const arrow=p('M19 3L38 21L30 28L24 21L25 37H13L14 21L7 28L0 21Z',ink)
for(const [key,colour,sign] of [
 ['up',sea,g(32,31,0,g(-19,-20,0,arrow))],['down','#ff865e',g(32,32,180,g(-19,-20,0,arrow))],['left',gold,g(32,32,-90,g(-19,-20,0,arrow))],['right',gold,g(32,32,90,g(-19,-20,0,arrow))],
 ['fork',cream,p('M32 10L48 25H37V39H48L32 55L15 39H27V25H16Z',ink)],
 ['tap','#7bdded',p('M38 8L14 35L29 34L23 55L51 24H36Z',ink)+p('M43 11L41 18M49 18L53 15M14 44L21 40','none',2.8,cream)],
 ['hold','#ff7544',p('M13 23L16 15L48 16L51 34L40 47L21 48L11 33L23 31L32 36L34 29H15Z',ink)+p('M23 18V27 M32 18V27 M41 18V27','none',2.3,cream)],
 ['ram',sea,p('M13 30L27 45L51 20L43 14L27 31L20 23Z',ink)]
])await save('note-'+key,64,64,c(32,33,30,ink)+c(32,31,28,colour,3.2,cream)+sign)
await save('link',180,26,r(0,2,180,22,cream,8)+r(0,4,180,18,'#fc663a',8)+rep(11,j=>p('M'+(j*16+3)+' 6l7 7 -7 7h6l7 -7 -7 -7Z',gold)),1)
await save('ping',112,112,rep(12,j=>g(56,56,j*30,p(j%2?'M-2 -38L0 -53L3 -42Z':'M-5 -38L0 -55L5 -38Z',j%2?cream:gold)))+c(56,56,31,'none',4,cream))
await save('paperTag',277,54,p('M3 14L18 8L17 2L271 4L268 15L275 18L263 48L22 52L7 47L10 33Z',ink,2)+p('M7 11L23 5L268 7L259 43L16 48L10 42L12 31Z',gold,1.5)+p('M15 14L26 16L23 32Z M249 34L260 10L257 36Z',ink))
await save('comboTag',152,52,p('M10 4L150 1L144 20L149 21L136 47L2 49L9 35L4 34Z',red,3)+p('M9 38L18 13L15 37Z',cream))
await save('blast',540,505,c(280,252,193,red,7)+c(280,252,182,gold,4,cream)+rep(29,j=>g(280,252,360*j/29,p('M-8 -136L0 -'+(j%3?197:243)+'L12 -124L0 0Z',j%2?'#ffb427':cream)))+rep(11,j=>g(280,252,360*j/11,c(5,-213,6,cream))))
await save('ribbon',424,98,p('M4 26L417 1L391 47L417 77L9 96L38 60Z',ink,4)+p('M11 27L407 5L379 42L409 68L19 89L46 58Z',red,2)+p('M40 34L68 32L48 42Z M349 63L379 53L383 59Z',gold))
const flare=p('M18 0Q20 16 35 18Q20 20 18 36Q16 20 0 18Q16 16 18 0Z',gold,1.1)+p('M18 8L21 18L18 28L15 18Z',cream)
await save('twinkle',36,36,flare)
for(let i=0;i<3;i++){
 const col=[gold,'#52e7d5','#d8f54d'][i]
 await save('lootPop'+i,186,186,rep(15,j=>g(93,93,j*24,p('M-5 -45L0 -'+(j%2?90:76)+'L7 -48L0 -39Z',j%3?col:cream,2)))+c(93,93,42,'none',4,cream)+c(93,93,39,'none',3,col))
 await sharp(root+'/art/interface/portraits.png').extract({left:i*724,top:0,width:724,height:724}).resize(456,456).png({palette:true,colours:126}).toFile(dir+'ui-finish'+i+'.png')
}
for(let j=0;j<10;j++)await save('digit'+j,76,110,'<text x="48" y="94" font-size="110" fill="'+cream+'" stroke="'+cream+'" stroke-width="2" font-family="DejaVu Sans" font-weight="900" text-anchor="middle" transform="skewX(-6)">'+j+'</text>',1.25)
// The resume countdown uses the same scale marks as the timing rail.
await save('dial',220,220,c(110,110,100,ink,4,cream)+c(110,110,93,'none',4,gold)+rep(36,j=>g(110,110,j*10,r(-1.5,-87,3,j%3===0?11:5,j%3===0?gold:shade)))+p('M92 6H128L110 27Z',gold,3)+p('M14 102H4V118H14Z M216 102H206V118H216Z',gold,3))
await save('rewind',130,88,p('M4 44L65 3V85Z',cream,3)+p('M63 44L126 3V85Z',gold,3))
