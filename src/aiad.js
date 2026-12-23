// Garden fences and hedges beside line 10 (tools/aiad.py): Nõmme and Pääsküla are villas behind them.
import * as T from 'three'
import {Batch,canvas,mats,rand} from './mesh.js'
import {city} from './road.js'
const tones={l:[0x7b5a3c,0x5e6b4a,0xe2ddd0,0x8a6f52,0x4f3b2c,0x9a8f7d],p:[0x8a6848,0x6b4c33,0x9c8a70,0x55402f,0x7d7263],v:[0x6f7a72,0x4f6a55],m:[0x3a3f3e,0x2d3331,0x55595a],h:[0x3f5a2c,0x4c6732,0x35502f,0x5a6a35]}
const see=(w,h,draw)=>new T.MeshLambertMaterial({vertexColors:true,alphaTest:.45,side:T.DoubleSide,map:canvas(w,h,draw)})
function prepare(){
 const r=rand(19)
 mats.aed_l=see(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d9d9d9';c.fillRect(0,34,w,11);c.fillRect(0,92,w,11);for(let i=0;i<16;i++){const x=i*16+3,v=218+r()*37|0;c.fillStyle=`rgb(${v},${v},${v})`;c.beginPath();c.moveTo(x,9);c.lineTo(x+5,1);c.lineTo(x+10,9);c.lineTo(x+10,h-5);c.lineTo(x,h-5);c.fill()}})
 mats.aed_p=see(256,128,(c,w,h)=>{for(let i=0;i<16;i++){const v=195+r()*60|0;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(i*16,0,15.4,h);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(i*16+15,0,1,h)}for(let i=0;i<240;i++){c.fillStyle='rgba(0,0,0,.06)';c.fillRect(r()*w,r()*h,1,6+r()*22)}})
 mats.aed_v=see(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=1.7;for(let i=-8;i<17;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+h,h);c.moveTo(i*16+h,0);c.lineTo(i*16,h);c.stroke()}c.lineWidth=5;c.strokeRect(0,2,w,h-4)})
 mats.aed_m=see(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,10,w,6);c.fillRect(0,h-14,w,6);for(let i=0;i<16;i++)c.fillRect(i*16+5,2,5,h-4)})
 mats.aed_h=new T.MeshLambertMaterial({vertexColors:true,map:canvas(128,128,(c,w,h)=>{c.fillStyle='#8c8c8c';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const v=70+r()*185|0;c.fillStyle=`rgb(${v},${v},${v*.9|0})`;c.beginPath();c.ellipse(r()*w,r()*h,3.4,1.7,r()*3.1,0,7);c.fill()}})})
}
export function gardens(scene){
 if(!city.aiad?.length)return
 prepare();const b=new Batch(false,200)
 for(const [kind,high,...p] of city.aiad){
  const r=rand(Math.round(p[0]*31+p[1]*17)),col=tones[kind][Math.floor(r()*tones[kind].length)],post=kind==='l'||kind==='p'?col:kind==='m'?0xa49e94:0x7d847f;let run=0
  for(let i=0;i+3<p.length;i+=2){
   const [ax,ay,bx,by]=p.slice(i,i+4),l=Math.hypot(bx-ax,by-ay);if(l<.05)continue
   const nx=(by-ay)/l,ny=-(bx-ax)/l,n=Math.max(1,Math.round(l/2.5)),at=(k,o)=>[ax+(bx-ax)*k/n+nx*o,ay+(by-ay)*k/n+ny*o],P=(k,o,y)=>{const [x,z]=at(k,o);return [x,y,z]}
   if(kind==='h'){
    // Clipped, though never quite even; both ends are closed.
    const w=.38,tall=k=>high+Math.sin((run+k*2.5)*1.9)*.06,m=l/n/1.6
    for(let k=0;k<n;k++){const u=tall(k),v=tall(k+1);for(const s of [1,-1])b.quad(...(s>0?[P(k,w,0),P(k+1,w,0),P(k+1,w*.8,v),P(k,w*.8,u)]:[P(k+1,-w,0),P(k,-w,0),P(k,-w*.8,u),P(k+1,-w*.8,v)]),'aed_h',[0,0,m,1],col);b.quad(P(k,w*.8,u),P(k+1,w*.8,v),P(k+1,-w*.8,v),P(k,-w*.8,u),'aed_h',[0,0,m,.5],col)}
    for(const [k,s] of [[0,1],[n,-1]])b.quad(P(k,-w*s,0),P(k,w*s,0),P(k,w*.8*s,tall(k)),P(k,-w*.8*s,tall(k)),'aed_h',[0,0,.5,1],col)
   }else{
    const foot=kind==='m'?.42:.06
    for(let k=0;k<n;k++){b.quad(P(k,0,foot),P(k+1,0,foot),P(k+1,0,high),P(k,0,high),'aed_'+kind,[0,0,l/n/2.5,1],col);if(kind==='m'){for(const s of [1,-1])b.quad(...(s>0?[P(k,.12,0),P(k+1,.12,0),P(k+1,.12,.42),P(k,.12,.42)]:[P(k+1,-.12,0),P(k,-.12,0),P(k,-.12,.42),P(k+1,-.12,.42)]),'plain',[0,0,1,1],0xa09a8f);b.quad(P(k,.12,.42),P(k+1,.12,.42),P(k+1,-.12,.42),P(k,-.12,.42),'plain',[0,0,1,1],0xb0aa9f)}}
    for(let k=0;k<=n;k++){const [x,y]=at(k,0),t=kind==='v'?.03:kind==='m'?.09:.055,u=(bx-ax)/l,v=(by-ay)/l;b.box((f,s)=>[x+u*f+nx*s,y+v*f+ny*s],-t,t,0,high+.05,-t,t,'plain',post)}
   }
   run+=l
  }
 }
 b.finish(scene,{cast:['aed_l','aed_p','aed_h','aed_m'],reach:260})
}
