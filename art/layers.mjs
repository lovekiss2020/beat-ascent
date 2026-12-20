import fs from 'node:fs'
import sharp from 'sharp'
const p=process.env.P??process.cwd(),out=p+'/assets/sprites/'
const parts={}
const ink='#0c3029',scarlet='#fa4627',deep='#b42d17',gold='#ffcb37',shine='#fff6dc'
const path=(d,c,w=1.65)=>`<path d="${d}" fill="${c}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`
const circ=(x,y,r,c,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`
async function part(id,w,h,dx,dy,layer,slot,svg){
 const img=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*4}" height="${h*4}" viewBox="${-dx} ${-dy} ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${svg}</g></svg>`
 parts[id]={w,h,dx,dy,layer,slot}
 const alt=img.replaceAll(scarlet,'#ffd02e').replaceAll(deep,'#cb631d').replaceAll('#802115','#9b4016')
   .replaceAll('#617633','#235067').replaceAll('#304829','#1a344a').replaceAll('#405329','#286077')
   .replaceAll('#845532','#007575').replaceAll('#553d27','#104752').replaceAll('#bc7737','#27bdb1')
   .replaceAll('#d1974a','#6befe1').replaceAll('#507052','#2f9e9a')
   .replaceAll('#a07536','#28596a').replaceAll('#302825','#143947').replaceAll('#ff5936','#30f2ca')
 // A palette match must never leave a previous rig's limb canvas on disk.
 const draw=(prefix,src)=>sharp(Buffer.from(src)).png({palette:true,colours:96}).toFile(out+prefix+id+'.png')
 await draw('rb-',img)
 if(alt!==img || /^(near|far)/.test(id)) await draw('alt-',alt)
}
// Draw with negative space between the bangs and the scarf. Keep the physical joints in the rig.
const skin='#ffc788',leaf='#617633',boot='#845532'
const pen=(d,n=1.65)=>path(d,'none',n)
const face=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>'
await part('head',55,46,25,39,26,'hood',
 path('M-10 1Q-15 -9 -23 -12C-22 -25 -10 -36 3 -37Q17 -38 23 -27L14 -7L6 3Z',scarlet,2.35)+
 path('M-21 -13L-13 -19L-15 -14L-8 -17L-1 -34Q-9 -10 2 1L-9 -1Z',deep,0)+
 path('M-6 -10Q-3 -30 12 -30Q21 -27 19.8 -16C19.1 -13 19.8 -12.5 21.2 -10.4Q22.1 -8.9 19.7 -8.4Q20 -7 19.4 -6L18.8 -4.4Q16.8 3.3 5 .4L-4 -4Z',skin,1.95)+
 path('M-4 -16L8 -24L6 -15L4 -12Q3 -2 12 .5Q2 .7 -3 -6Z','#ed9253',0)+
 path('M-9 -10Q-7 -21 8 -28L19 -24L6 -18L5 -12L1 -14L2 -9L-2 -10L0 -5Z',ink,0)+
 path('M2 -11C-2 -15 -6 -8 1 -6',skin,1.45)+pen('M-1.3 -10Q0 -10 .5 -9',1)+
 face(8.9,-8.5,2.8,1.65,'#f78650')+face(8.3,-8.9,1.1,.46,'#ffbb79')+
 pen('M10.8 -17Q13.4 -18.3 15.8 -17.2',1.18)+
 face(14.2,-13,1.94,2.75,ink)+circ(14.7,-14,.69,shine,0)+
 path('M17.3 -9Q18 -8.7 19.4 -9L18.6 -8Z','#ed9253',0)+
 pen('M12.9 -6.9Q14.8 -5.1 18 -5.9',1.3))
// Red and Sun share a forelock. Keep its lower edge clear of the brow
// through the full swing of the hair joint.
await part('fringe',35,22,6,7,27,'hair',
 path('M-4 12Q0 -2 8 -5Q14 -7 19 -3Q24 2 26 -5Q30 4 20 5L22 7Q16 7.2 12 2L12.5 5.3Q9 5.5 7 3.8L3 12L3 8Z',shine,1.8)+
 path('M1 2Q6 -6 13 -4Q8 -4 5 1L5 -1Z M14 1Q19 5 24 2Q21 4 18 4Z','#ffe4a6',0))
await part('neck',17,15,8,11,20,'body',path('M-6 -9L6 -9L4 3H-4Z',skin))
await part('coat',34,34,16,26,21,'jacket',path('M-13 -15L-7 -24L10 -21Q17 -13 13 4L-14 5Z',scarlet,2.2)+path('M-10 -16L-1 -8L4 3H-12Z',deep,0)+pen('M9 -19Q13 -15 9 3',1.6)+circ(7,-9,1.35,gold,.9))
await part('waist',37,22,19,12,19,'jacket',path('M-12 -10H11L16 6Q3 11 -17 6Z',scarlet,2)+path('M-13 -8L11 -9V-5L-13 -3Z','#664329',1)+path('M-12 -3H-3L-4 3L-13 2Z',deep,1)+circ(8,-7,2.35,gold,1))
await part('collar',33,16,16,8,28,'scarf',path('M-15 -5Q-10 -9 12 -3L14 3Q4 6 -12 4Z',deep,1.7)+path('M-10 -4L9 -1L0 1Z',scarlet,0))
await part('pack',32,35,18,18,16,'pack',path('M-11 -11L6 -12L11 10Q5 18 -13 14L-16 8Z','#a07536',2)+path('M-13 -5L5 -6L4 3L-15 4Z','#e2b460',1.5)+path('M-6 -8L-4 10H0L-1 -9Z','#62492e',1.2)+circ(-2,5,1.1,gold,0))
await part('roll',24,24,12,12,23,'pack',circ(0,0,10,gold,2)+pen('M8 -1Q6 -9 -2 -7C-12 -4 -6 8 1 5C8 2 2 -5 -1 -2Q-3 0 0 1',1.6))
await part('strap',11,23,6,3,22,'pack',path('M-3 -2Q-6 9 -2 18L3 17L1 -2Z','#804b2b',1)+path('M-3 8H2V12H-3Z',gold,1))
for(const side of ['near','far']){
 const near=side==='near',l=near?30:8,c=near?scarlet:deep,olive=near?leaf:'#304829',shoe=near?boot:'#553d27'
 await part(side+'Shoulder',17,17,8,8,l,'jacket',circ(0,0,6,c,1.7))
 await part(side+'Arm',18,31,9,8,l+1,'jacket',path('M-7 20L-7 1Q-6 -8 2 -6Q7 -6 7 4L7 20',c,2)+path('M-6 4L-1 13L-5 16Z',deep,0))
 await part(side+'Hand',18,28,9,8,l+2,'jacket',path('M-6 0L-5 16H5L6 0',skin)+path('M-7 -3Q0 -6 7 -2L7 11L-7 12Z',c,1.8)+path('M-5 -5L5 -4L5 0H-5Z',c,0)+pen('M-6 8L6 7',1))
 await part(side+'Glove',18,18,9,5,l+3,'gloves',path('M-6 -3H5L6 0Q10 3 6 6L4 10Q-4 15 -7 7L-6 3Z',ink,1)+path('M-6 0L2 -1L-1 1Z','#507052',0))
 await part(side+'Thigh',20,36,10,9,near?14:6,'trousers',path('M-8 19L-8 1Q-8 -8 -1 -7Q9 -8 8 7L7 21Q0 26 -8 19Z',olive,2)+path('M-7 -1L-2 15L-7 16Z','#304829',0))
 // All three images have their centre at the ankle. A boot can never
 // interpolate away from the sock, even while the heel is turning.
 await part(side+'Shin',20,56,10,8,near?15:7,'trousers',
    path('M-5 0H5V20Q0 26 -5 20Z',skin,1.8)+
    path('M-7 0Q-5 -9 7 -3L7 9L-7 11Z',olive,2)+
    path('M-7 6L7 4L7 9L-7 11Z','#405329',1.4)+
    path('M-6 14L5 13L6 20Q0 27 -6 21Z',shoe,1.8)+pen('M-4 16L4 15',1.1))
 await part(side+'Knee',15,16,6,8,near?16:8,'trousers',path('M-4 -4L3 -7L8 -4L8 4L-4 5Z',olive,0))
 const f=near?17:9
 await part(side+'Boot',36,20,18,10,f,'shoes',
   path('M-6 -2Q-5 -7 1 -6Q5 -6 8 -3L13 -2Q16 -1 15 4L8 6H-6Z',shoe,1.85)+
   path('M-6.5 2L5 3L15 1L15 5L12 6L10 5L8 7.65H-6.5Z',ink,0)+
   path('M-4 -2Q-2 -5 2 -4L-2 -2Z','#d1974a',0))
 // The load-bearing sole stays a single silhouette. The toe bone flexes only the cap and laces.
 await part(side+'Toe',36,20,18,10,f+1,'shoes',
   path('M5 -2L12 -1L14 1L7 2Z',near?'#bc7737':'#845532',0)+
   path('M2 -4L4 -1M5 -3L7 -1','none',1.3).replace(ink,gold))
}
for(const [name,layer,c] of [['ribbon',14,scarlet],['mid',13,scarlet],['stream',11,deep]])await part(name,27,17,23,8,layer,'scarf',path('M2 -4Q-10 -2 -21 -5L-22 4Q-11 6 2 3',c,1.5)+path('M-18 -3L-3 -2L-3 2L-18 2Z',c,0))
for(const [name,layer,c] of [['tail',12,scarlet],['tip',10,deep]])await part(name,35,20,31,10,layer,'scarf',path('M2 -4Q-13 0 -29 -7L-21 0L-30 6Q-12 8 1 3',c,1.6))
fs.writeFileSync(p+'/game/anim/joints.json',JSON.stringify(parts,null,2))
const icon=async (name,body)=>{const img='<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="-26 -26 52 52"><g stroke-linecap="round" stroke-linejoin="round"><g transform="translate(-1 1)">'+circ(0,0,23,ink,1.8)+'</g>'+circ(0,0,22.2,shine,2.4)+body+'</g></svg>';await sharp(Buffer.from(img)).png({palette:true}).toFile(out+name+'.png')}
await icon('gear',path('M-5 -18H5L6 -13L10 -10L15 -12L19 -5L14 -3V3L19 6L15 13L10 11L5 14L4 18H-5L-6 14L-10 11L-15 13L-19 6L-14 3V-3L-19 -6L-15 -12L-10 -10L-6 -14Z',gold,2.4)+circ(0,0,6,shine,2.4))
await icon('tape',path('M-16 -12H16V11H-16Z','#32bdb7',2.4)+path('M-10 11L-8 6H8L10 11Z',shine)+path('M-12 -8H12V3H-12Z',ink,0)+circ(-6,-3,3.7,shine,0)+circ(6,-3,3.7,shine,0))
await icon('seed',path('M-6 13Q-16 6 -12 -4Q-7 -14 14 -16Q17 -2 9 7Q3 13 -6 13Z','#bdd842',2.3)+pen('M-13 16Q-3 4 8 -7M-3 4L-5 -4',2.3))
console.log('joints',Object.keys(parts).length)
