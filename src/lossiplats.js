// Toompea from close by: cobbled streets, the square before the castle and what stands there.
// The ground belongs to the street from the start; what is only seen from near (kaunistus.js) comes later.
import * as T from 'three'
import {city,uphill} from './road.js'
import {lite} from './lite.js'
import {hill,street,pavement,garden} from './plats.js'
import {Batch,mats,canvas,rand} from './mesh.js'
import {squares} from './materials.js'
import {weathered} from './weather.js'
import {height} from './relief.js'
const Y=.14
// ---- Paving. Each kind is drawn once by hand, when somebody comes near enough to see it.
const px=(c,f,x,y,w,h,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},tone=(k,a=1,b=1)=>`rgb(${k|0} ${k*a|0} ${k*b|0})`
// Rows of squared stones; what sticks out on one side comes in again on the other.
const rows=(n,wide,gap,round,joint,shade,wave=0)=>c=>{
 const S=c.canvas.width,q=rand(n*7+wide),h=S/n;c.fillStyle=joint;c.fillRect(0,0,S,S)
 for(let j=0;j<n;j++){
  const m=Math.round(S/(h*wide)),cut=Array.from({length:m},(_,i)=>(i+(j%2)*.5+(q()-.5)*.24)*S/m)
  for(let i=0;i<m;i++){
   const x=cut[i],w=(i+1<m?cut[i+1]:cut[0]+S)-x-gap,k=shade(q),lean=(q()-.5)*gap*.8;for(const d of x+w>S?[0,-S]:[0]){const y=j*h+gap/2+lean+wave*Math.sin((x+w/2)/S*6.2832*2)
    for(const u of y+h>S?[0,-S]:y<0?[0,S]:[0]){px(c,tone(k*.72,.985,.95),x+d,y+u,w,h-gap,round);px(c,tone(k,.985,.95),x+d+1,y+u+.5,w-2.5,h-gap-2.5,round);px(c,`rgb(255 255 255 / ${.05+.1*q()})`,x+d+w*.12,y+u+h*.1,w*(.4+.3*q()),(h-gap)*.4,round)}}
  }
 }
 for(let i=0;i<S*14;i++){c.fillStyle=q()<.55?'rgb(0 0 0 / .10)':'rgb(255 255 255 / .09)';c.fillRect(q()*S,q()*S,1+q()*1.6,1+q()*1.6)}
}
// Round field stones set in sand, no two alike.
const field=n=>c=>{
 const S=c.canvas.width,q=rand(41),h=S/n;c.fillStyle='#4a443a';c.fillRect(0,0,S,S);for(let i=0;i<9000;i++){c.fillStyle=q()<.5?'#3b362d66':'#6a614f66';c.fillRect(q()*S,q()*S,1+q()*3,1+q()*2)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const X=(i+(j%2)*.5+(q()-.5)*.3)*h,Z=(j+.5+(q()-.5)*.3)*h,a=h*(.50+.1*q()),b=h*(.43+.11*q()),t=q()*3.14,k=92+q()*62,warm=q();
  for(const dx of [0,S,-S])for(const dy of [0,S,-S]){const x=X+dx,y=Z+dy;if(x<-h||y<-h||x>S+h||y>S+h)continue
   c.save();c.translate(x,y);c.rotate(t);c.fillStyle='#2b2620';c.beginPath();c.ellipse(1,1.5,a+1,b+1,0,0,7);c.fill()
   const g=c.createRadialGradient(-a*.2,-b*.25,1,0,0,a);g.addColorStop(0,tone(k*1.2,.98-.05*warm,.95-.13*warm));g.addColorStop(.6,tone(k,.975-.05*warm,.93-.13*warm));g.addColorStop(1,tone(k*.6,.97,.9));c.fillStyle=g;c.beginPath();c.ellipse(0,0,a,b,0,0,7);c.fill();c.restore()}
 }
}
const gravel=c=>{const S=c.canvas.width,q=rand(9);c.fillStyle='#a79d8a';c.fillRect(0,0,S,S);for(let i=0;i<S*70;i++){const k=120+q()*95;c.fillStyle=tone(k,.96,.87);const s=1+q()*2.6;c.fillRect(q()*S,q()*S,s,s*.8)}}
const paving={
 sett:[3.2,512*2,rows(27,1.12,4.2,6,'#4b4740',q=>104+q()*58+(q()<.12?-26:0),2.2),'road'],
 cobble:[3.4,512*2,field(20),'road'],
 plaza:[3.6,512*2,rows(20,1.6,2.6,3,'#77736a',q=>158+q()*34,0),'road'],
 bay:[3.2,512*2,rows(27,1.05,3.6,5,'#5a564e',q=>118+q()*34,0),'road'],
 slabs:[4.8,512*2,rows(8,1.5,3.2,4,'#5d5850',q=>146+q()*40,0),'walk'],
 gravel:[3,512,gravel,'walk']
}
const blank=(k)=>{const t=new T.DataTexture(new Uint8Array([k,k*.98,k*.93,255]),1,1);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
function materials(){
 // `sett+` and `cobble+`: the same stones laid over the wide map's asphalt and pavements in the Old Town.
 for(const [name,[,,,kind]] of [...Object.entries(paving),['sett+',paving.sett],['cobble+',paving.cobble]]){
  const m=mats[name]=new T.MeshLambertMaterial({name,vertexColors:true,map:blank(name==='plaza'?168:name==='slabs'?150:name==='gravel'?160:118)});m.userData.flat=true
  if(name==='bay'||name.endsWith('+'))Object.assign(m,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  // The same stones everywhere, but not the same grey everywhere.
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=.74+.34*texture2D(cloudy,vPlace.xz*.021).r+.22*texture2D(cloudy,vPlace.zx*.13+.4).r;')}
  m.customProgramCacheKey=()=>'sillutis';weathered(m,kind)
 }
 const rose=mats.roos=new T.MeshLambertMaterial({name:'roos',vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-5,map:canvas(512,512,c=>{
  c.clearRect(0,0,512,512);c.strokeStyle='#4a4741d0';c.lineWidth=9;c.strokeRect(12,12,488,488);c.translate(256,256)
  for(let k=0;k<16;k++){const l=k%4===0?205:k%4===2?150:95,w=k%4===0?26:k%4===2?20:12;c.save();c.rotate(k*Math.PI/8);for(const s of [1,-1]){c.fillStyle=s>0?'#3b3934e0':'#8b877ce0';c.beginPath();c.moveTo(0,-l);c.lineTo(w*s,-w*1.6);c.lineTo(0,0);c.fill()}c.restore()}
  c.strokeStyle='#4a4741c0';c.lineWidth=5;c.beginPath();c.arc(0,0,118,0,7);c.stroke()
 })});rose.userData.flat=true;weathered(rose,'decal')
}
let drawn=false
// The pictures of the stones, one in a frame.
export async function draw(rest=()=>new Promise(r=>setTimeout(r,30))){
 if(drawn||!uphill)return;drawn=true
 for(const [name,[,n,f]] of Object.entries(paving)){const t=canvas(n,n,f);mats[name].map.dispose();mats[name].map=t;if(mats[name+'+'])mats[name+'+'].map=t;await rest()}
}
// ---- What the wide map has here gives way: its lawns and paths are left out under these streets.
const EDGE=.25
export function carve(){
 if(!uphill)return
 const [x0,y0,x1,y1]=hill.area,W=(x1-x0)/EDGE,H=(y1-y0)/EDGE,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=.3
 for(const p of [...Object.values(hill.road).flat(),...hill.walk,...hill.garden]){g.beginPath();for(const r of p){for(let i=0;i<r.length;i+=2)g[i?'lineTo':'moveTo']((r[i]-x0)/EDGE,(r[i+1]-y0)/EDGE);g.closePath()}g.fill('evenodd');g.stroke()}
 const d=g.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);for(let i=0;i<a.length;i++)a[i]=d[i*4]
 const t=new T.DataTexture(a,W,H,T.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 for(const cell of city.cells)for(const kind of ['walk','grass']){
  const m=mats[kind+'#'+cell.i+','+cell.j],S=city.cell,x=cell.i*S,y=cell.j*S;if(!m||x+S<x0||x>x1||y+S<y0||y>y1)continue
  const own=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),yard={value:t},where={value:new T.Vector4((x-x0)/(x1-x0),(y-y0)/(y1-y0),S/(x1-x0),S/(y1-y0))}
  m.onBeforeCompile=(s,r)=>{own.call(m,s,r);s.uniforms.yard=yard;s.uniforms.yardAt=where;s.fragmentShader='uniform sampler2D yard;uniform vec4 yardAt;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec2 u=yardAt.xy+vPhoto*yardAt.zw;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&texture2D(yard,u).r>.5)discard;}')}
  m.customProgramCacheKey=()=>key()+'|ouest'
 }
}
// Kerbs of the wide map that would lie across these streets where they begin.
export const ours=(x,y)=>uphill&&(street(x,y)||hill.ends.some(([a,b,c,d])=>{const q=(c-a)**2+(d-b)**2,t=((x-a)*(c-a)+(y-b)*(d-b))/q;return t>-.1&&t<1.1&&Math.abs((x-a)*(d-b)-(y-b)*(c-a))/Math.sqrt(q)<.6}))
// ---- The ground itself, with the wide map's own.
export function pave(scene){
 if(!uphill)return
 materials();const b=new Batch(),close=()=>true,tar=(x,y)=>{const n='#'+Math.floor(x/city.cell)+','+Math.floor(y/city.cell);return mats['asphalt'+n]?'asphalt'+n:'asphalt#99,0'}
 squares.make(99,0,city.cell,[118,117,112])
 for(const p of hill.road.asphalt)b.flat(p,0,tar(p[0][0],p[0][1]),5,0xffffff,close)
 for(const k of ['plaza','sett','cobble'])for(const p of hill.road[k])b.flat(p,0,k,paving[k][0],0xffffff,close)
 const far=new Batch(false,120);for(const [k,up,p] of city.kivi||[])far.flat(p,up?Y+.004:.004,k+'+',paving[k][0],0xffffff,up?()=>false:close,.05)
 far.finish(scene,{reach:lite?190:320})
 for(const p of hill.bays)b.flat([p],.004,'bay',paving.bay[0],0xffffff,close)
 for(const p of hill.walk)b.flat(p,Y,'slabs',paving.slabs[0],0xffffff,()=>false,.03)
 for(const p of hill.garden)b.flat(p,Y-.03,'gravel',paving.gravel[0],0xffffff,()=>false,.03)
 for(const p of hill.plots)b.flat([p],Y+.03,'grass#99,0',6,0xffffff,()=>false,.04)
 // Granite kerbs; the street lies to the left of each line.
 for(const r of hill.kerbs){
  const n=r.length/2,shut=Math.hypot(r[0]-r[n*2-2],r[1]-r[n*2-1])<.01,side=i=>{const a=shut&&i===0?n-2:Math.max(0,i-1),c=shut&&i===n-1?1:Math.min(n-1,i+1),u=r[i*2]-r[a*2],v=r[i*2+1]-r[a*2+1],e=r[c*2]-r[i*2],f=r[c*2+1]-r[i*2+1],l=Math.hypot(u,v)||1,m=Math.hypot(e,f)||1;let X=(l>0&&(u||v)?v/l:0)+((e||f)?f/m:0),Z=-((u||v)?u/l:0)-((e||f)?e/m:0);const q=Math.hypot(X,Z)||1;return [X/q*.16,Z/q*.16]}
  let run=0,a=side(0)
  for(let i=0;i+1<n;i++){
   const ax=r[i*2],ay=r[i*2+1],bx=r[i*2+2],by=r[i*2+3],l=Math.hypot(bx-ax,by-ay),c=side(i+1);if(l<.01){a=c;continue}
   b.quad([ax,0,ay],[bx,0,by],[bx,Y+.01,by],[ax,Y+.01,ay],'kerb',[run,0,run+l/1.05,1],0xc2bcb2);b.quad([ax,Y+.01,ay],[bx,Y+.01,by],[bx+c[0],Y+.01,by+c[1]],[ax+a[0],Y+.01,ay+a[1]],'kerb',[run,0,run+l/1.05,1],0xf2ece2);run+=l/1.05;a=c
  }
 }
 // The rose of the winds in the middle of the square.
 {const C=[1045.6,293],R=3.2,t=-.07,P=(u,v)=>[C[0]+(u*Math.cos(t)-v*Math.sin(t))*R,.008,C[1]+(u*Math.sin(t)+v*Math.cos(t))*R];b.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),'roos',[0,0,1,1])}
 // Crossings, stop lines and the broken line on the asphalt: [x, y, x, y, half width] along the way walked.
 const M=.012,bar=(x,y,ux,uy,l,w)=>{const P=(s,o)=>[x+ux*s+uy*o,M,y+uy*s-ux*o];b.quad(P(0,-w),P(0,w),P(l,w),P(l,-w),'paint',[0,0,.3,l/4])}
 for(const [ax,ay,bx,by] of [[1077.4,208.1,1087.2,208.1],[1071,195.2,1071,203.9],[1093.6,194.6,1093.6,199.6],[1080.6,190.9,1093,190.9]]){const l=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/l,uy=(by-ay)/l;for(let s=.45;s<l-.5;s+=1.05)bar(ax+ux*s+uy*1.7,ay+uy*s-ux*1.7,-uy,ux,3.4,.26)}
 for(const w of hill.ways)if([8101293,1091671789].includes(w.id)){
  const p=w.xy;let run=0
  for(let i=0;i+3<p.length;i+=2){const l=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]),ux=(p[i+2]-p[i])/l,uy=(p[i+3]-p[i+1])/l;for(let s=(9-run%9)%9;s+3<l;s+=9){const x=p[i]+ux*s,y=p[i+1]+uy*s;if(y<101||x<921||[[1082,208],[1071,199],[1087,191],[1085,199]].some(c=>Math.hypot(c[0]-x,c[1]-y)<8)||!street(x,y))continue;bar(x,y,ux,uy,3,.06)}run+=l}
 }
 b.finish(scene,{reach:520})
}
