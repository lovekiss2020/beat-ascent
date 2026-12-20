// Original music, 120 BPM, 64 beats plus tail. Pipe PCM to ffmpeg.
import {writeFileSync} from 'node:fs'
const sr=44100,buf=new Float64Array(sr*34)
const storm=process.argv[3]==="storm"
let seed=storm?6423:52
const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
function add(t,d,fun){const start=Math.round(t*sr);for(let j=0;j<d*sr&&start+j<buf.length;j++)buf[start+j]+=fun(j/sr)*Math.min(1,(d*sr-j)/200,j/25)}
const {sin,exp,PI}=Math,T=2*PI
const hz=m=>440*2**((m-69)/12)
function bell(t,m,v,d){
 const k=T*hz(m)
 add(t,d,x=>v*(sin(k*x)+.37*sin(2.003*k*x)+.18*sin(3.01*k*x)*exp(-10*x))*exp(-4*x/d))
}
const tune=storm?[76,71,83,79,74,71,67,69,69,81,78,73,66,73,74,78]:[76,79,81,83,76,74,72,74,72,76,79,81,83,86,83,79]
for(let i=0;i<=64;i++){
 const t=i*.5,q=i%16
 const chord=storm?[[40,47,55,59],[36,43,52,55],[38,45,54,57],[35,42,51,54]][Math.floor(q/4)]:[[45,52,55,60],[41,48,52,57],[36,43,47,52],[43,50,53,59]][Math.floor(q/4)]
 const root=chord[0]
 if(storm && i<64){
   for(const j of [0,1,2,3]){
    const f=T*hz(chord[(q+j)%4]+12)
    add(t+j*.125,.12,x=>.129*Math.tanh(1.9*sin(f*x)+.53*sin(f*2*x))*exp(-18*x))
   }
   if(q%4===3)add(t+.375,.2,x=>.52*noise()*exp(-21*x))
 }
 add(t,.37,x=>.86*sin(T*(53*x+2.2*(1-exp(-55*x))))*exp(-10*x)+noise()*.18*exp(-220*x))
 if(i===64){for(const key of [45,52,60,64,69,83])bell(t,key,.15,2);break}
 if(i%2===1)add(t,.225,x=>.31*noise()*exp(-21*x)+.27*sin(T*180*x)*exp(-25*x))
 for(let j=0;j<(i>=32?4:2);j++){
  let p=0;add(t+j*(i>=32?.125:.25),.12,x=>{let n=noise(),r=n-p;p=n;return r*.068*exp(-39*x)})}
 if(i%4===0)for(let n of chord)add(t,1.97,x=>.063*(sin(T*hz(n)*x)+.6*sin(T*hz(n+12)*x))*Math.min(x*5,1)*Math.min((2-x)*5,1))
 if(i<4){bell(t,84,.23,.28);continue}
 if(q===0)add(t,1.5,x=>.35*noise()*exp(-6*x)+.34*sin(T*39*x)*exp(-3*x))
 for(let j=0;j<2;j++){
 let k=T*hz(root-12+(j&&i%2?12:0))
 add(t+.25*j,.234,x=>.28*Math.tanh(1.7*sin(k*x)+.55*sin(2*k*x)+.19*sin(4*k*x))*exp(-5*x))}
 let a=tune[(q+(i>=32?4:0))%16]
 bell(t,a-12,.21,.62);bell(t+.1875,a-12,.045,.51)
 if(i>15){bell(t+.25,chord[(q+2)%4]+24,.111,.35)}
 if(i>=32){bell(t+(i%2?.125:0),a,.1,.36);if(q%4===3)bell(t+.375,a+5,.1,.27)}
 if([4,7,10,13,18,21,24,26,28,30,34,36,38,40,42,44,46,50,52,54,56,58,60,62].includes(i))bell(t,88,.165,.26)
}
const pcm=Buffer.alloc(buf.length*2)
buf.forEach((v,i)=>pcm.writeInt16LE(Math.round(29000*Math.tanh(v*1.1)),2*i))
writeFileSync(process.argv[2],pcm)
