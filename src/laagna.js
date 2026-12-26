// Laagna tee lies in a cutting blasted into limestone: sheer grey walls in thin beds, two to nine metres high, bushes over their edge
// and weeds at the foot. Where they stand and how high is measured (tools/laagna.py); the look is after the street itself.
import * as T from 'three'
import {Batch,mats} from './mesh.js'
import {stuff} from './kohaabi.js'
import {city,paved} from './road.js'
import {height} from './relief.js'
import {grow,upright} from './trees.js'
import {lite} from './lite.js'
import {walls,beside,WIDE} from './paeserv.js'
const hash=(a,b=0)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
const wave=(t,k)=>{const i=Math.floor(t),f=t-i,g=f*f*(3-2*f);return hash(i,k)*(1-g)+hash(i+1,k)*g}
// A tree over the edge of a wall was found from the air by its crown; its trunk stands on top.
export function rooted(){
 if(!city.paas)return
 city.trees=city.trees.map(([x,y])=>{const q=beside(x,y);if(!q||q.d<-3.2||q.d>1.2)return [x,y];const k=1.2+hash(x,y)*1.6-q.d;return [x+q.p.n[0]*k,y+q.p.n[1]*k]})
}
// Ten metres by five of rock (tools/paesein.mjs).
const LONG=10.24,TALL=5.12
export function cutting(scene){
 if(!city.paas?.length)return
 const map=new T.TextureLoader().load('street/paesein.webp');map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const rock=stuff('laagnakivi',{map}).name,b=new Batch(false,200),turf=new Batch(),rail=new Batch(false,200),BED=lite?1.1:.62,green=[],weeds=[]
 walls().forEach((P,no)=>{
  const base=P[0].foot,n=(P.length-1)*(lite?1:2),L=P.at(-1).s;b.rise=turf.rise=rail.rise=base+1
  // A column of the wall `i` steps along: everything between two measured points.
  const col=i=>{const t=i/(lite?1:2),a=P[Math.floor(t)],c=P[Math.min(P.length-1,Math.floor(t)+1)],f=t%1,m=k=>a[k]+(c[k]-a[k])*f,s=m('s');return {x:m('x'),y:m('y'),s,foot:m('foot')-.5,top:m('top')+(wave(s/3.1,no)-.5)*.5,h:[0,1].map(k=>a.h[k]+(c.h[k]-a.h[k])*f),n:[a.n[0]+(c.n[0]-a.n[0])*f,a.n[1]+(c.n[1]-a.n[1])*f]}}
  const C=Array.from({length:n+1},(_,i)=>col(i)),put=(q,d,z)=>[q.x+q.n[0]*d,z-base,q.y+q.n[1]*d]
  // Buttresses some way apart, beds that stand out or in, and small chips; all of it leans back a little.
  const out=(q,z)=>{const bed=Math.floor(z/BED),end=Math.min(1,Math.min(q.s,L-q.s)/2);return ((hash(Math.floor(q.s/17+hash(no)*9),no)>.62?-.45:0)*Math.min(1,(q.s/17+hash(no)*9)%1*17)+(wave(q.s/7,no+5)-.5)*.7+(wave(q.s/4.5,bed+31)-.5)*.42+(hash(q.s*3.7,bed)-.5)*.16)*end+(z-q.foot)*.045-.25}
  const rows=q=>{const Z=[q.foot];for(let k=Math.floor(q.foot/BED)+1;k*BED<q.top-.25;k++)Z.push(k*BED+(hash(k,7)-.5)*.3);Z.push(q.top);return Z}
  const shift=hash(no,2)*LONG
  for(let i=0;i<n;i++){
   const p=C[i],q=C[i+1],Zp=rows(p),Zq=rows(q),lo=Math.floor(p.foot/BED),lq=Math.floor(q.foot/BED),A=new Map(Zp.map((z,k)=>[k===0?-1e9:k===Zp.length-1?1e9:lo+k,z])),B=new Map(Zq.map((z,k)=>[k===0?-1e9:k===Zq.length-1?1e9:lq+k,z])),keys=[...new Set([...A.keys(),...B.keys()])].sort((a,b)=>a-b)
   const zp=k=>A.get(k)??(k<=lo?p.foot:p.top),zq=k=>B.get(k)??(k<=lq?q.foot:q.top),patch=1+.24*wave(p.s/9,no+3),soil=wave(p.s/5.3,no+11)
   for(let j=0;j+1<keys.length;j++){
    const a=zp(keys[j]),c=zq(keys[j]),d=zq(keys[j+1]),e=zp(keys[j+1]);if(e-a<.01&&d-c<.01)continue
    const down=Math.max(0,1-(p.top-e)/1.1),low=Math.max(0,1-(a-p.foot-.4)/.9),v=patch*(.94+.12*hash(keys[j]%977,Math.floor(p.s/6)))*(1-.2*low),brown=Math.min(1,down*.75+Math.max(0,soil-.62)*1.6),ink=new T.Color(v*(1-.16*brown),v*(1-.19*brown),v*(1.06-.46*brown)).getHex()
    // The picture lies by true heights, so that its beds run level along the road.
    const u=(p.s+shift)/LONG,w=(q.s+shift)/LONG,y0=(a+c)/2/TALL,y1=(d+e)/2/TALL;b.quad(put(q,out(q,c),c),put(p,out(p,a),a),put(p,out(p,e),e),put(q,out(q,d),d),rock,[w,y0,u,y1],ink)
   }
   // The strip of ground from the edge up to where the land itself is right again.
   const Zt=r=>[[out(r,r.top),r.top],[4,r.h[0]],[8,r.h[1]],[WIDE,height(r.x+r.n[0]*WIDE,r.y+r.n[1]*WIDE)-.06]],ap=Zt(p),aq=Zt(q)
   for(let k=0;k<3;k++){const mx=p.x+p.n[0]*(k*4+2),my=p.y+p.n[1]*(k*4+2),name=(paved(mx,my)?'asphalt':'grass')+'#'+Math.floor(mx/city.cell)+','+Math.floor(my/city.cell);turf.quad(put(p,...ap[k]),put(p,...ap[k+1]),put(q,...aq[k+1]),put(q,...aq[k]),name in mats?name:'farland',[0,0,1,1])}
  }
  // Both ends turn into the hill.
  for(const q of [C[0],C[n]]){const Z=[[0,q.top],[4,q.h[0]],[8,q.h[1]],[WIDE,height(q.x+q.n[0]*WIDE,q.y+q.n[1]*WIDE)]];for(let k=0;k<3;k++){const [d,z]=Z[k],[e,y]=Z[k+1],f=t=>Math.min(q.foot,height(q.x+q.n[0]*t,q.y+q.n[1]*t)-.3);b.quad(put(q,k?d:-.3,f(d)),put(q,e,f(e)),put(q,e,y),put(q,k?d:out(q,q.top),z),rock,[d/LONG,f(d)/TALL,e/LONG,z/TALL],0xd8d6cf)}}
  // A rail keeps people from the edge.
  for(let i=0;i<P.length;i++){
   const p=P[i],q=P[i+1],tall=p.top-p.foot>2.6;if(!tall)continue
   const D=1.5,z=r=>r.top+(r.h[0]-r.top)*D/4;rail.beam(put(p,D,z(p)-.1),put(p,D,z(p)+1.05),.035,'metal',0x3a4042,3)
   if(q&&q.top-q.foot>2.6)for(const u of lite?[1.05]:[.55,1.05])rail.beam(put(p,D,z(p)+u),put(q,D,z(q)+u),.03,'metal',0x3a4042,3)
  }
  for(let s=1;s<L-1;s+=lite?2.6:1.5){
   const i=Math.min(n-1,Math.floor(s/L*n)),q=C[i],k=hash(s,no),wild=q.x<4400&&q.y<212,thick=wild?1:wave(s/14,no+20)
   const spot=d=>[q.x+q.n[0]*d,q.y+q.n[1]*d]
   if(!paved(...spot(3))&&k<.3+thick*.7){const d=.35+hash(s,no+1)*2.6;green.push([...spot(d),q.top+(q.h[0]-q.top)*d/4,.2+.36*hash(s,no+2)*(.5+thick)+(wild?.16:0),s])}
   if(hash(s,no+7)<.15+.6*wave(s/9,no+40)){const d=-.75-hash(s,no+8)*.9;if(!paved(...spot(d-.6)))weeds.push([...spot(d),height(...spot(d)),.05+.09*hash(s,no+9),s])}
  }
 })
 b.rise=turf.rise=rail.rise=0
 b.finish(scene,{cast:[rock]});turf.finish(scene);rail.finish(scene,{reach:240})
 // Bushes are the crowns of small trees let down into the ground.
 const kinds=['l','m'].map(k=>grow(k,1,false)[0]),o=new T.Object3D(),ink=new T.Color(),groups=new Map()
 for(const [list,reach] of [[green,420],[weeds,130]])for(const p of list){const kind=p[4]*7%1<.6?0:1,key=[Math.floor(p[0]/120),Math.floor(p[1]/120),kind,reach].join();if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p)}
 for(const [key,mine] of groups){
  const [,,kind,reach]=key.split(','),{geometry,material}=kinds[+kind],g=upright(geometry,mine),m=new T.InstancedMesh(g,material,mine.length);g.setAttribute('rise',new T.InstancedBufferAttribute(new Float32Array(mine.map(p=>1+p[2])),1))
  mine.forEach(([x,y,,s,t],j)=>{const wide=s*(1.1+.5*hash(t,1)),low=reach==='130';o.position.set(x,-s*(low?4.2:3.4),-y);o.rotation.y=t*2.4;o.scale.set(wide*(low?1.5:1),s,wide*(low?1.5:1));o.updateMatrix();m.setMatrixAt(j,o.matrix);const a=hash(t,3);m.setColorAt(j,a>.93?ink.setRGB(1.5,1.1,.62):a>.7?ink.setRGB(1.14,1.05,.74):ink.setRGB(.9+.2*a,.95+.2*a,.85))})
  m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=!lite&&reach==='420';m.userData.reach=+reach;scene.add(m)
 }
}
