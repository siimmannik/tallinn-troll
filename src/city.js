// What makes the street Tallinn: the city's own photographed buildings, shop names,
// advertising columns and crossing signs, all at their mapped places.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import list81 from '../public/majad/majad.json' with {type:'json'}
import list84 from '../public/majad84/majad.json' with {type:'json'}
import list83 from '../public/majad83/majad.json' with {type:'json'}
import list72 from '../public/majad72/majad.json' with {type:'json'}
import list24 from '../public/majad24/majad.json' with {type:'json'}
import list5 from '../public/majad5/majad.json' with {type:'json'}
import {main,opp,paved,city,refAt,refOf,outward,town,ground} from './road.js'
import {Batch,canvas,rand} from './mesh.js'
import {bytes,picture,warm,unpack} from './assets.js'
import {lite} from './lite.js'
import {weathered} from './weather.js'
import {Fronts} from './fronts.js'
import {standing,join,gather} from './merge.js'
import {setRelief,rises} from './relief.js'
import {skyline} from './skyline.js'
export {crisp,send as sent}
export const list={5:list5,84:list84,83:list83,72:list72,24:list24}[town]||list81
const folder='majad'+town+'/'
// Sheets numbered from here on hold houses away from the line; they come with the trolley's place.
const OFF=1e6
// Photographed buildings. Each sheet of pictures covers one stretch of the street,
// so sheets behind the trolley are simply not drawn.
// How far a camera can be from a point before a wall gets in between.
const sight=new T.Raycaster()
sight.layers.enable(1)
export function clearView(from,to){
 const d=to.clone().sub(from),l=d.length();sight.set(from,d.divideScalar(l));sight.far=l+.6
 const hit=sight.intersectObjects(walls,false)[0];if(hit)to.copy(from).addScaledVector(d,Math.max(2,hit.distance-.7))
}
export const walls=[]
// Sheets are fetched some way ahead of the trolley and let go behind it.
let raw,sheets=[],names,floors=null
// The height of the ground, and that of every house: runs of triangles with one height.
async function hill(){
 const [land,base]=await Promise.all([bytes(ground),bytes(folder+'korgus.bin')]);const xs=[...main.x,...opp.x],ys=[...main.y,...opp.y],least=l=>l.reduce((a,v)=>Math.min(a,v)),most=l=>l.reduce((a,v)=>Math.max(a,v)),far=1300;setRelief(gunzipSync(new Uint8Array(land)),[least(xs)-far,least(ys)-far,most(xs)+far,most(ys)+far])
 const b=gunzipSync(new Uint8Array(base)),n=b[0]|b[1]<<8|b[2]<<16,at=(k,i)=>b[4+k*n+i]|b[4+(k+1)*n+i]<<8;let l=0;for(let i=0;i<n;i++)l+=at(0,i)
 floors=new Uint16Array(l);for(let i=0,o=0;i<n;i++){const e=o+at(0,i);floors.fill(at(2,i),o,e);o=e}
}
export async function buildings(){
 const land=hill(),extra=list.more&&bytes(folder+'lisa.bin');raw=gunzipSync(new Uint8Array(await bytes(folder+'majad.bin')));let o=0
 sheets=list.counts.map((n,i)=>{const s={i,n,o,raw,at:list.at[i],mesh:null};o+=n*10;return s})
 // Pieces that a later sheet shows better are folded into nothing.
 for(const i in list.skip)for(const t of list.skip[i])for(const e of [6,12]){const f=sheets[i].o+t*18;raw.copyWithin(f+e,f,f+6)}
 // Walls that came as pieces of their own have sheets after the others. Each of their triangles
 // names one of the same house's, whose ground it shares.
 if(extra){const raw=gunzipSync(new Uint8Array(await extra)),all=list.more.counts.reduce((a,n)=>a+n,0),kin=new Uint32Array(raw.slice(all*10).buffer);let o=0;list.more.counts.forEach((n,j)=>{sheets.push({i:list.counts.length+j,n,o,raw,kin:kin.subarray(o/30),at:list.more.at[j],mesh:null});o+=n*10})}
 // The ground each sheet covers: where the line turns back on itself, houses of a much
 // earlier stretch can stand right beside it.
 const [x0,y0]=list.origin,q=list.step
 for(const s of sheets){const v=new Uint16Array(s.raw.slice(s.o,s.o+s.n*6).buffer),b=s.box=[1e9,1e9,-1e9,-1e9];for(let k=0;k<v.length;k+=3){const x=x0+v[k]*q,y=y0+v[k+1]*q;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}}
 await land
}
const load=new T.TextureLoader()
// The photographs were taken from the air and are soft from close by. Their edges are
// brought out, and up close the wall gets a grain, a plinth and a little dirt.
function crisp(m){
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
  {vec2 side=vec2(textureSize(map,0)),t=vMapUv*side-.5,f=fract(t),w=fwidth(vMapUv*side);float big=clamp(1.-max(w.x,w.y)*1.4,0.,1.);
  // Between two picture points the change is made quicker the more the picture is enlarged.
  vec2 g=mix(f,f*f*(3.-2.*f),big*.55);vec4 seen=texture2D(map,(floor(t)+.5+g)/side),soft=texture2D(map,vMapUv,2.2);
  seen.rgb=clamp(seen.rgb+(seen.rgb-soft.rgb)*(.55+.15*big),0.,1.);
  vec3 up=normalize(vUpward);float wall=1.-smoothstep(.35,.6,abs(up.y)),close=wall*(1.-smoothstep(14.,46.,distance(cameraPosition,vPlace)));
  vec2 p=vec2(vPlace.x*up.z-vPlace.z*up.x,vPlace.y);float grain=texture2D(cloudy,p*.83).r*.5+texture2D(cloudy,p*3.1+.4).r*.5,stain=texture2D(cloudy,vec2(p.x*.31,p.y*.045)).r;
  seen.rgb*=1.+close*((grain-.5)*.42+(stain-.5)*.16);
  float foot=smoothstep(.62,.56,p.y+(grain-.5)*.03)*wall;seen.rgb=mix(seen.rgb,vec3(dot(seen.rgb,vec3(.333)))*.62+.035,foot*.7);seen.rgb*=1.-.22*wall*smoothstep(1.7,.2,p.y)*(.5+stain);
  diffuseColor*=seen;}`)}
 m.customProgramCacheKey=()=>'fassaad'
 return m
}
// A sheet is big enough to hold the graphics card up for two frames when sent whole, and a
// stretch brings several at once. So they go one after another, a strip in each frame, and
// into the picture of a stretch that was let go when there is one: a new one costs a pause
// of its own. `rush` counts the sheets the start is waiting for; then nothing is held back.
const frame=()=>new Promise(r=>{let once=()=>{once=()=>{};r()};globalThis.requestAnimationFrame?.(()=>once());setTimeout(()=>once(),120)})
const spare=[],plain={imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'};let line=Promise.resolve(),rush=0
export function send(renderer,map){
 const job=line.then(async()=>{
  const b=map.image,gl=renderer.getContext(),w=b.width,h=b.height
  if(lite||!unpack||!gl.texStorage2D||!globalThis.ImageBitmap||!(b instanceof ImageBitmap)){if(!rush)await frame();renderer.initTexture(map);return map}
  const at=spare.findIndex(t=>t.w===w&&t.h===h),old=at>=0?spare.splice(at,1)[0].tex:null,tex=old||gl.createTexture()
  const bind=()=>{renderer.state.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)}
  try{
   if(!old){
    bind();gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,gl.SRGB8_ALPHA8,w,h)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    const fine=renderer.extensions.get('EXT_texture_filter_anisotropic');if(fine)gl.texParameterf(gl.TEXTURE_2D,fine.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,renderer.capabilities.getMaxAnisotropy()))
   }
   for(let y=0;y<h;y+=256){
    const part=await unpack(b,0,y,w,Math.min(256,h-y),plain);if(!rush)await frame()
    bind();gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,part);part.close()
   }
   if(!rush)await frame();bind();gl.generateMipmap(gl.TEXTURE_2D)
  }catch(e){gl.deleteTexture(tex);renderer.initTexture(map);return map}
  b.close();const t=new T.ExternalTexture(tex);t.addEventListener('dispose',()=>{if(spare.length<4)spare.push({tex,w,h});else gl.deleteTexture(tex)});return t
 });line=job.catch(()=>{});return job
}
// `turn` tells this request from a later one for the same sheet: only the latest is put up.
async function raise(scene,renderer,s){
 const turn=s.turn=(s.turn||0)+1;s.rising=true
 try{await rise(scene,renderer,s,turn)}finally{if(s.turn===turn){s.rising=false;if(s.soon){s.soon=false;rush--}}}
}
async function rise(scene,renderer,s,turn){
 const n=s.n,[x0,y0,z0]=list.origin,q=list.step,view=new Uint16Array(s.raw.slice(s.o,s.o+n*10).buffer),pos=new Float32Array(n*3)
 const seen=await (PACKED?picture(load,folder+'p'+(s.i>>3),'a'+s.i,false,1024):load.loadAsync(folder+'a'+s.i+'.webp'));seen.colorSpace=T.SRGBColorSpace;seen.flipY=false;seen.anisotropy=8
 if(!s.wanted||s.turn!==turn){seen.dispose();return}
 const map=await send(renderer,seen);map.colorSpace=T.SRGBColorSpace;map.flipY=false
 if(!s.wanted||s.turn!==turn){map.dispose();return}
 for(let k=0;k<n;k++){pos[k*3]=x0+view[k*3]*q;pos[k*3+1]=z0+view[k*3+2]*q;pos[k*3+2]=-(y0+view[k*3+1]*q)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(view.slice(n*3),2,true));g.computeVertexNormals()
 if(floors){const f=s.o/30,r=new Float32Array(n);for(let k=0;k<n;k++){const t=k/3|0;r[k]=1+floors[s.kin?s.kin[t]:f+t]/20};g.setAttribute('rise',new T.BufferAttribute(r,1))}
 const m=new T.Mesh(g,crisp(new T.MeshLambertMaterial({name:'linnamaja',map,side:T.DoubleSide,color:new T.Color(1.28,1.25,1.2)})));weathered(m.material,'build')
 m.castShadow=m.receiveShadow=true;m.updateMatrixWorld();scene.add(standing(m));walls.push(m);s.mesh=m
}
// Asks for the pictures the start will wait for, while everything else is still on its way.
export function foresee(place){
 const at=refAt(place);for(const i of new Set(sheets.filter(s=>{const on=outward?s.at-at:at-s.at-list.span,off=outward?at-s.at-list.span:s.at-at;return on<160&&off<40}).map(s=>s.i>>3)))warm(folder+'p'+i)
}
// Resolves once everything beside the given place is standing.
export function stretch(scene,renderer,place,x=null,y=null){
 const at=refAt(place),[px,py]=x==null?main.at(place):[x,y]
 const near=[],span=list.span,close=new Set()
 for(const s of sheets){
  const on=s.at-at,past=at-(s.at+span),ahead=outward?on:past,behind=outward?past:on,aside=Math.hypot(Math.max(s.box[0]-px,0,px-s.box[2]),Math.max(s.box[1]-py,0,py-s.box[3])),far=s.at>=OFF,want=far?aside<(lite?100:165):ahead<(lite?430:620)&&behind<(lite?190:330)||aside<(lite?80:110)
  if(s.mesh)s.mesh.layers.set((s.at>=OFF?aside>60:ahead>120||behind>190)?1:0)
  if(want&&!s.wanted){s.wanted=true;s.ready=raise(scene,renderer,s).catch(e=>{console.error(e);if(!s.mesh)s.wanted=false})}
  else if(!want&&s.wanted&&(far||ahead>(lite?560:900)||behind>(lite?280:520))&&aside>(lite?130:240)){
   s.wanted=false;const m=s.mesh;s.mesh=null
   if(m){scene.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose();walls.splice(walls.indexOf(m),1)}
   takeDown(scene,s.at)
  }
  if(s.wanted&&!far&&ahead<160&&behind<40){near.push(s.ready);close.add(s.at);if(s.rising&&!s.soon){s.soon=true;rush++}}
 }
 if(x!=null)skyline(scene,renderer,px,py,sheets,!rush&&!sheets.some(s=>s.rising))
 // Shop signs go up when the whole stretch of wall behind them is there.
 for(const bin of new Set(sheets.filter(s=>s.wanted&&s.at<OFF).map(s=>s.at)))if(!hung.has(bin)&&sheets.every(s=>Math.abs(s.at-bin)>span||!s.wanted||s.mesh)){const put=[];hung.set(bin,put);jobs.push({bin,put,soon:close.has(bin),work:shopSigns(scene,bin)});wake()}
 return Promise.all(near)
}
const hung=new Map()
// Finding the wall behind every sign and door of a stretch takes a fifth of a second, so it
// is done a little in each frame. A stretch taken down meanwhile is given up.
const jobs=[];let waiting=false
const wake=()=>{if(waiting)return;waiting=true;let once=()=>{once=()=>{};waiting=false;little()};globalThis.requestAnimationFrame?.(()=>once());setTimeout(()=>once(),120)}
function little(){
 const from=performance.now()
 while(jobs.length){
  const j=jobs[0];if(hung.get(j.bin)!==j.put||j.work.next().done){jobs.shift();continue}
  if(performance.now()-from>(j.soon?10:2.5))break
 }
 if(jobs.length)wake()
}
function takeDown(scene,bin){for(const o of hung.get(bin)||[]){scene.remove(o);o.geometry.dispose();if(o.material!==edge&&!o.userData.shared){o.material.map.dispose();o.material.dispose()}}hung.delete(bin)}
const ink=['#b3261e','#1f5f3a','#17457c','#2b2f33','#7a3b12','#0f6b78','#5b2a6e','#274018']
// Names stand on a plain band of their own: the companies' real logos are not copied.
function* shopSigns(scene,bin){
 const W=1024,H=64
 names??=city.signs.map((s,i)=>({s,i,at:refOf(s[1],s[2])}))
 // The photographed walls differ a little from the map, so each sign is moved onto
 // the wall it faces. A sign with no wall behind it is left out.
 const put=[],fronts=new Fronts(),ray=new T.Raycaster(),from=new T.Vector3(),dir=new T.Vector3(),n=new T.Vector3()
 ray.layers.enable(1)
 for(const {s:[name,x,y,a,w,top],i,at} of names){
  if(at<bin||at>=bin+list.span)continue
  sign(name,x,y,a,w,top,i);yield
 }
 yield* doors()
 const all=fronts.finish(scene);if(all)hung.get(bin).push(standing(all))
 board()
 function sign(name,x,y,a,w,top,i){
  dir.set(-Math.cos(a),0,Math.sin(a));from.set(x,3.3,-y).addScaledVector(dir,-7);ray.set(from,dir);ray.far=15
  const hit=ray.intersectObjects(walls,false)[0];if(!hit)return
  n.copy(hit.face.normal);if(n.dot(dir)>0)n.negate();if(Math.abs(n.y)>.3)return
  a=Math.atan2(-n.z,n.x);x=hit.point.x+n.x*.17;y=-hit.point.z-n.z*.17
  // Both ends need wall behind them too.
  for(const e of [-.5,-.25,.25,.5]){from.set(x+Math.sin(a)*w*e+n.x,3.3,-(y-Math.cos(a)*w*e)+n.z);ray.set(from,dir.copy(n).negate());ray.far=2;const b=ray.intersectObjects(walls,false)[0];if(!b||Math.abs(b.distance-1.17)>.3)return}
  const h=Math.min(.95,w/6.4),g=new T.PlaneGeometry(w,h),draw=(c,W,H)=>{const dark=i%3!==1;c.fillStyle=dark?ink[i%ink.length]:'#f4f1e8';c.fillRect(0,0,W,H);c.fillStyle=dark?'#fff':ink[i%ink.length];c.font='700 '+Math.round(H*.66)+'px Barlow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(name,W/2,H*.54,W*.92)}
  const up=Math.min(top-.6,3.55),s=new T.Object3D(),b=new T.Object3D(),box=new T.BoxGeometry(w+.06,h+.06,.14);s.position.set(x,up,-y);s.rotation.y=a+Math.PI/2;b.position.copy(s.position);b.rotation.copy(s.rotation);b.translateZ(-.075);s.updateMatrix();b.updateMatrix();for(const q of [g,box])q.setAttribute('rise',new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(1+rises(x,-y)),1));put.push({g,box,s:s.matrix,b:b.matrix,draw,tall:Math.round(512*h/w)})
  const out=new T.Vector3(Math.cos(a),0,-Math.sin(a)),along=new T.Vector3(-out.z,0,out.x).negate(),o=new T.Vector3(x,0,-y).addScaledVector(out,-.15);if(flat(o,along,out,w/2,1.3))fronts.shop(o,along,out,w*.97,i)
 }
 // Two columns of names on one picture, and one mesh for all of them.
 function board(){
  if(!put.length)return
  const high=[0,0];for(const p of put){const k=high[0]<=high[1]?0:1;p.k=k;p.y=high[k];high[k]+=p.tall+4}
  const W=1032,H=Math.max(...high),map=canvas(W,H,c=>{for(const p of put){c.save();c.translate(p.k*520,p.y);c.beginPath();c.rect(0,0,512,p.tall);c.clip();p.draw(c,512,p.tall);c.restore()}})
  for(const p of put){const uv=p.g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(p.k*520+uv.getX(i)*512)/W,1-(p.y+(1-uv.getY(i))*p.tall)/H)}
  const names=new T.Mesh(join(put.map(p=>[p.g,p.s])),new T.MeshLambertMaterial({userData:{glow:.75},map,emissive:0x333333,emissiveMap:map})),backs=new T.Mesh(join(put.map(p=>[p.box,p.b])),edge)
  standing(names,backs);scene.add(names,backs);hung.get(bin).push(names,backs)
 }
 // Whether the wall runs straight for `half` metres both ways at height `y`.
 function flat(o,along,out,half,y){
  for(const e of [-1,-.5,0,.5,1]){from.copy(o).addScaledVector(along,e*half).addScaledVector(out,1.2);from.y=y;ray.set(from,dir.copy(out).negate());ray.far=1.6;const b=ray.intersectObjects(walls,false)[0];if(!b||Math.abs(b.distance-1.2)>.22)return false}
  return true
 }
 // A front door every so often in the walls that face the street.
 function* doors(){
  const r=rand(bin+7)
  for(let s=8+r()*9;s<main.length-8;s+=15+r()*9)for(const side of [1,-1]){
   const here=refAt(s);if(here<bin||here>=bin+list.span)continue
   yield
   const [x,y]=main.at(s,side*(main.halfAt(s)+1)),h=main.heading(s);dir.set(Math.sin(h)*side,0,Math.cos(h)*side);from.set(x,4.6,-y);ray.set(from,dir);ray.far=side>0?26:38
   const hit=ray.intersectObjects(walls,false)[0];if(!hit)continue
   n.copy(hit.face.normal);if(n.dot(dir)>0)n.negate();if(Math.abs(n.y)>.2||n.dot(dir)>-.6)continue
   const out=n.clone().setY(0).normalize(),along=new T.Vector3(out.z,0,-out.x),o=hit.point.clone().setY(0);if(!fronts.far(o,7)||paved(o.x+out.x*1.3,-(o.z+out.z*1.3)))continue
   if(flat(o,along,out,1.3,1.5)&&flat(o,along,out,1.3,3.2))fronts.door(o,along,out,r()*8|0)
  }
 }
}
const edge=new T.MeshLambertMaterial({color:0x3b4044})
const poster=(r,c,w,h)=>{
 const hue=r()*360|0;c.fillStyle=`hsl(${hue} 45% 34%)`;c.fillRect(0,0,w,h);c.fillStyle=`hsl(${(hue+40)%360} 70% 72%)`;c.beginPath();c.arc(w*(.3+r()*.4),h*(.35+r()*.2),w*(.2+r()*.14),0,7);c.fill()
 c.fillStyle=`hsl(${(hue+200)%360} 40% 20%)`;c.fillRect(0,h*.74,w,h*.26);c.fillStyle='#fff';c.textAlign='center';c.font='800 '+Math.round(w*.17)+'px Barlow, Arial'
 c.fillText(['KONTSERT','TEATER','TALLINN','SUVI','MUUSEUM','JOOKS','KINO','LAAT'][r()*8|0],w/2,h*.86,w*.9)
}
export function boards(scene){
 const all=[]
 const r=rand(41),steel=new T.MeshLambertMaterial({color:0x3d4448}),cap=new T.MeshLambertMaterial({color:0x2c3a36})
 const skins=Array.from({length:6},()=>new T.MeshLambertMaterial({userData:{glow:.8},map:canvas(256,384,(c,w,h)=>poster(r,c,w,h))}))
 const wide=Array.from({length:4},()=>new T.MeshLambertMaterial({userData:{glow:.8},map:canvas(512,256,(c,w,h)=>poster(r,c,w,h))}))
 for(const [kind,x,y] of city.boards){
  const p=main.project(x,y),a=main.heading(p.s),o=new T.Group();o.position.set(x,.12,-y)
  // The map has some of them twice in the same place.
  if(all.some(q=>Math.hypot(q.position.x-x,q.position.z+y)<2))continue
  // Nothing may stand on the carriageway.
  if(Math.abs(p.off)<main.halfAt(p.s)+1.2&&p.s>0&&p.s<main.length)continue
  const q=opp.project(x,y);if(Math.abs(q.off)<opp.halfAt(q.s)+1)continue
  const put=(g,m,px,py,pz=0)=>{const e=new T.Mesh(g,m);e.position.set(px,py,pz);e.castShadow=true;o.add(e);return e}
  if(kind==='column'){
   put(new T.CylinderGeometry(.66,.66,2.9,28,1,true),skins[r()*6|0],0,1.6);put(new T.CylinderGeometry(.74,.74,.3,28),steel,0,.15);put(new T.CylinderGeometry(.34,.82,.5,28),cap,0,3.3);put(new T.SphereGeometry(.14,12,8),cap,0,3.6)
  }else if(kind==='poster_box'){put(new T.BoxGeometry(1.35,2.1,.2),steel,0,1.55);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.15,1.75),skins[r()*6|0],0,1.6,.105*d);if(d<0)e.rotation.y=Math.PI}put(new T.BoxGeometry(.3,.5,.14),steel,0,.25)}
  else if(kind==='totem'){put(new T.BoxGeometry(1.5,5.2,.34),steel,0,2.6);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.36,2),skins[r()*6|0],0,4.05,.175*d);if(d<0)e.rotation.y=Math.PI}}
  else{for(const e of [-1.9,1.9])put(new T.CylinderGeometry(.09,.09,3,8),steel,e,1.5);put(new T.BoxGeometry(6.1,3.1,.22),steel,0,4.4);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(5.9,2.9),wide[r()*4|0],0,4.4,.115*d);if(d<0)e.rotation.y=Math.PI}}
  o.rotation.y=a-Math.PI/2+(kind==='column'?r()*6:0);all.push(o)
 }
 gather(scene,all,{reach:420,cell:200})
}
// Pedestrian crossing signs at both kerbs.
export function crossingSigns(scene){
 const face=new T.MeshLambertMaterial({userData:{glow:.12},emissive:0x222222,map:canvas(128,128,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#1659a8';c.fillRect(4,4,120,120);c.fillStyle='#fff';c.beginPath();c.moveTo(64,16);c.lineTo(114,106);c.lineTo(14,106);c.fill()
  c.fillStyle='#111';c.beginPath();c.arc(66,44,7,0,7);c.fill();c.lineWidth=8;c.strokeStyle='#111';c.lineCap='round';c.beginPath();c.moveTo(64,56);c.lineTo(61,74);c.lineTo(48,94);c.moveTo(61,74);c.lineTo(76,94);c.moveTo(64,60);c.lineTo(50,70);c.moveTo(64,60);c.lineTo(79,70);c.stroke();for(const x of [30,48,66,84])c.fillRect(x,98,11,5)
 })}),post=new T.MeshLambertMaterial({color:0x9aa1a5}),pole=new T.CylinderGeometry(.03,.03,2.9,7),plate=new T.PlaneGeometry(.66,.66),rear=new T.BoxGeometry(.68,.68,.02)
 const all=[]
 for(const path of [main,opp])for(const s of path.crossings){
  if(s<8||s>path.length-8)continue
  const h=path.heading(s)
  for(const side of [1,-1]){
   const [x,y]=path.at(s-2.3,side*(path.halfAt(s)+.5));if(paved(x,y))continue
   const a=new T.Mesh(pole,post),b=new T.Mesh(plate,face),c=new T.Mesh(rear,post)
   a.position.set(x,1.45,-y);b.position.set(x,2.55,-y);b.rotation.y=h-Math.PI/2;c.position.copy(b.position);c.rotation.copy(b.rotation);b.translateZ(.045);c.translateZ(.03);a.castShadow=c.castShadow=true;all.push(a,b,c)
  }
 }
 gather(scene,all)
}
