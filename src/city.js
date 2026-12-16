// What makes the street Tallinn: the city's own photographed buildings, shop names,
// advertising columns and crossing signs, all at their mapped places.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import list from '../public/majad/majad.json' with {type:'json'}
import {main,opp,paved,city} from './road.js'
import {Batch,canvas,rand} from './mesh.js'
import {bytes} from './assets.js'
import {weathered} from './weather.js'
export {list}
// Photographed buildings. Each sheet of pictures covers one stretch of the street,
// so sheets behind the trolley are simply not drawn.
// How far a camera can be from a point before a wall gets in between.
const sight=new T.Raycaster()
export function clearView(from,to){
 const d=to.clone().sub(from),l=d.length();sight.set(from,d.divideScalar(l));sight.far=l+.6
 const hit=sight.intersectObjects(walls,false)[0];if(hit)to.copy(from).addScaledVector(d,Math.max(2,hit.distance-.7))
}
export const walls=[]
// Sheets are fetched some way ahead of the trolley and let go behind it.
let raw,sheets=[],names
export async function buildings(){
 raw=gunzipSync(new Uint8Array(await bytes('majad/majad.bin')));let o=0
 sheets=list.counts.map((n,i)=>{const s={i,n,o,at:list.at[i],mesh:null};o+=n*10;return s})
}
const load=new T.TextureLoader()
async function raise(scene,renderer,s){
 const n=s.n,[x0,y0,z0]=list.origin,q=list.step,view=new Uint16Array(raw.buffer.slice(raw.byteOffset+s.o,raw.byteOffset+s.o+n*10)),pos=new Float32Array(n*3)
 const map=await load.loadAsync('majad/a'+s.i+'.webp');map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=8
 if(!s.wanted){map.dispose();return}
 for(let k=0;k<n;k++){pos[k*3]=x0+view[k*3]*q;pos[k*3+1]=z0+view[k*3+2]*q;pos[k*3+2]=-(y0+view[k*3+1]*q)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(view.slice(n*3),2,true));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({name:'linnamaja',map,side:T.DoubleSide,color:new T.Color(1.28,1.25,1.2)}));weathered(m.material,'build')
 m.castShadow=m.receiveShadow=true;m.updateMatrixWorld();renderer.initTexture(map);scene.add(m);walls.push(m);s.mesh=m
}
// Resolves once everything beside the given place is standing.
export function stretch(scene,renderer,at){
 const near=[],span=list.span
 for(const s of sheets){
  const ahead=s.at-at,behind=at-(s.at+span),want=ahead<620&&behind<330
  if(want&&!s.wanted){s.wanted=true;s.ready=raise(scene,renderer,s).catch(e=>{console.error(e);s.wanted=false})}
  else if(!want&&s.wanted&&(ahead>900||behind>520)){
   s.wanted=false;const m=s.mesh;s.mesh=null
   if(m){scene.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose();walls.splice(walls.indexOf(m),1)}
   takeDown(scene,s.at)
  }
  if(s.wanted&&ahead<260&&behind<60)near.push(s.ready)
 }
 // Shop signs go up when the whole stretch of wall behind them is there.
 for(const bin of new Set(sheets.filter(s=>s.wanted).map(s=>s.at)))if(!hung.has(bin)&&sheets.every(s=>Math.abs(s.at-bin)>span||!s.wanted||s.mesh)){hung.set(bin,[]);shopSigns(scene,bin)}
 return Promise.all(near)
}
const hung=new Map()
function takeDown(scene,bin){for(const o of hung.get(bin)||[]){scene.remove(o);o.geometry.dispose();if(o.material!==edge){o.material.map.dispose();o.material.dispose()}}hung.delete(bin)}
const ink=['#b3261e','#1f5f3a','#17457c','#2b2f33','#7a3b12','#0f6b78','#5b2a6e','#274018']
// Names stand on a plain band of their own: the companies' real logos are not copied.
function shopSigns(scene,bin){
 const W=1024,H=64
 names??=city.signs.map((s,i)=>({s,i,at:main.project(s[1],s[2]).s}))
 // The photographed walls differ a little from the map, so each sign is moved onto
 // the wall it faces. A sign with no wall behind it is left out.
 const ray=new T.Raycaster(),from=new T.Vector3(),dir=new T.Vector3(),n=new T.Vector3()
 for(const {s:[name,x,y,a,w,top],i,at} of names){
  if(at<bin||at>=bin+list.span)continue
  sign(name,x,y,a,w,top,i)
 }
 function sign(name,x,y,a,w,top,i){
  dir.set(-Math.cos(a),0,Math.sin(a));from.set(x,3.3,-y).addScaledVector(dir,-7);ray.set(from,dir);ray.far=15
  const hit=ray.intersectObjects(walls,false)[0];if(!hit)return
  n.copy(hit.face.normal);if(n.dot(dir)>0)n.negate();if(Math.abs(n.y)>.3)return
  a=Math.atan2(-n.z,n.x);x=hit.point.x+n.x*.17;y=-hit.point.z-n.z*.17
  // Both ends need wall behind them too.
  for(const e of [-.5,-.25,.25,.5]){from.set(x+Math.sin(a)*w*e+n.x,3.3,-(y-Math.cos(a)*w*e)+n.z);ray.set(from,dir.copy(n).negate());ray.far=2;const b=ray.intersectObjects(walls,false)[0];if(!b||Math.abs(b.distance-1.17)>.3)return}
  const h=Math.min(.95,w/6.4),g=new T.PlaneGeometry(w,h),tex=canvas(512,Math.round(512*h/w),(c,W,H)=>{const dark=i%3!==1;c.fillStyle=dark?ink[i%ink.length]:'#f4f1e8';c.fillRect(0,0,W,H);c.fillStyle=dark?'#fff':ink[i%ink.length];c.font='700 '+Math.round(H*.66)+'px Barlow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(name,W/2,H*.54,W*.92)}),face=new T.MeshLambertMaterial({map:tex,emissive:0x333333,emissiveMap:tex})
  const up=Math.min(top-.6,3.55),s=new T.Mesh(g,face),b=new T.Mesh(new T.BoxGeometry(w+.06,h+.06,.14),edge);s.position.set(x,up,-y);s.rotation.y=a+Math.PI/2;b.position.copy(s.position);b.rotation.copy(s.rotation);b.translateZ(-.075);scene.add(b,s);hung.get(bin).push(b,s)
 }
}
const edge=new T.MeshLambertMaterial({color:0x3b4044})
const poster=(r,c,w,h)=>{
 const hue=r()*360|0;c.fillStyle=`hsl(${hue} 45% 34%)`;c.fillRect(0,0,w,h);c.fillStyle=`hsl(${(hue+40)%360} 70% 72%)`;c.beginPath();c.arc(w*(.3+r()*.4),h*(.35+r()*.2),w*(.2+r()*.14),0,7);c.fill()
 c.fillStyle=`hsl(${(hue+200)%360} 40% 20%)`;c.fillRect(0,h*.74,w,h*.26);c.fillStyle='#fff';c.textAlign='center';c.font='800 '+Math.round(w*.17)+'px Barlow, Arial'
 c.fillText(['KONTSERT','TEATER','TALLINN','SUVI','MUUSEUM','JOOKS','KINO','LAAT'][r()*8|0],w/2,h*.86,w*.9)
}
export function boards(scene){
 const r=rand(41),steel=new T.MeshLambertMaterial({color:0x3d4448}),cap=new T.MeshLambertMaterial({color:0x2c3a36})
 const skins=Array.from({length:6},()=>new T.MeshLambertMaterial({map:canvas(256,384,(c,w,h)=>poster(r,c,w,h))}))
 const wide=Array.from({length:4},()=>new T.MeshLambertMaterial({map:canvas(512,256,(c,w,h)=>poster(r,c,w,h))}))
 for(const [kind,x,y] of city.boards){
  const p=main.project(x,y),a=main.heading(p.s),o=new T.Group();o.position.set(x,.12,-y)
  // Nothing may stand on the carriageway.
  if(Math.abs(p.off)<main.halfAt(p.s)+1.2&&p.s>0&&p.s<main.length)continue
  const q=opp.project(x,y);if(Math.abs(q.off)<opp.halfAt(q.s)+1)continue
  const put=(g,m,px,py,pz=0)=>{const e=new T.Mesh(g,m);e.position.set(px,py,pz);e.castShadow=true;o.add(e);return e}
  if(kind==='column'){
   put(new T.CylinderGeometry(.66,.66,2.9,28,1,true),skins[r()*6|0],0,1.6);put(new T.CylinderGeometry(.74,.74,.3,28),steel,0,.15);put(new T.CylinderGeometry(.34,.82,.5,28),cap,0,3.3);put(new T.SphereGeometry(.14,12,8),cap,0,3.6)
  }else if(kind==='poster_box'){put(new T.BoxGeometry(1.35,2.1,.2),steel,0,1.55);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.15,1.75),skins[r()*6|0],0,1.6,.105*d);if(d<0)e.rotation.y=Math.PI}put(new T.BoxGeometry(.3,.5,.14),steel,0,.25)}
  else if(kind==='totem'){put(new T.BoxGeometry(1.5,5.2,.34),steel,0,2.6);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.36,2),skins[r()*6|0],0,4.05,.175*d);if(d<0)e.rotation.y=Math.PI}}
  else{for(const e of [-1.9,1.9])put(new T.CylinderGeometry(.09,.09,3,8),steel,e,1.5);put(new T.BoxGeometry(6.1,3.1,.22),steel,0,4.4);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(5.9,2.9),wide[r()*4|0],0,4.4,.115*d);if(d<0)e.rotation.y=Math.PI}}
  o.rotation.y=a-Math.PI/2+(kind==='column'?r()*6:0);scene.add(o)
 }
}
// Pedestrian crossing signs at both kerbs.
export function crossingSigns(scene){
 const face=new T.MeshLambertMaterial({emissive:0x222222,map:canvas(128,128,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#1659a8';c.fillRect(4,4,120,120);c.fillStyle='#fff';c.beginPath();c.moveTo(64,16);c.lineTo(114,106);c.lineTo(14,106);c.fill()
  c.fillStyle='#111';c.beginPath();c.arc(66,44,7,0,7);c.fill();c.lineWidth=8;c.strokeStyle='#111';c.lineCap='round';c.beginPath();c.moveTo(64,56);c.lineTo(61,74);c.lineTo(48,94);c.moveTo(61,74);c.lineTo(76,94);c.moveTo(64,60);c.lineTo(50,70);c.moveTo(64,60);c.lineTo(79,70);c.stroke();for(const x of [30,48,66,84])c.fillRect(x,98,11,5)
 })}),post=new T.MeshLambertMaterial({color:0x9aa1a5}),pole=new T.CylinderGeometry(.03,.03,2.9,7),plate=new T.PlaneGeometry(.66,.66),rear=new T.BoxGeometry(.68,.68,.02)
 for(const path of [main,opp])for(const s of path.crossings){
  if(s<8||s>path.length-8)continue
  const h=path.heading(s)
  for(const side of [1,-1]){
   const [x,y]=path.at(s-2.3,side*(path.halfAt(s)+.5));if(paved(x,y))continue
   const a=new T.Mesh(pole,post),b=new T.Mesh(plate,face),c=new T.Mesh(rear,post)
   a.position.set(x,1.45,-y);b.position.set(x,2.55,-y);b.rotation.y=h-Math.PI/2;c.position.copy(b.position);c.rotation.copy(b.rotation);b.translateZ(.045);c.translateZ(.03);a.castShadow=true;scene.add(a,b,c)
  }
 }
}
