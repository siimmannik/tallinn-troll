// What makes the street Tallinn: the city's own photographed buildings, shop names,
// advertising columns and crossing signs, all at their mapped places.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {towns} from './linnad.js'
import {main as way,street as main,across as opp,paved,city,refAt,refOf,outward,town,ground} from './road.js'
import {Batch,canvas,rand} from './mesh.js'
import {bytes,photo,warm,unpack} from './assets.js'
import {lite} from './lite.js'
import {weathered} from './weather.js'
import {Fronts} from './fronts.js'
import {standing,join,gather} from './merge.js'
import {masts} from './street.js'
import {setRelief,rises} from './relief.js'
import {tracked as railway} from './tekk.js'
import {skyline} from './skyline.js'
import {reach,OFF,fits,CLOSE,SOON} from './lehed.js'
import {swap} from './street.js'
import {conceal} from './toompea.js'
import {lay,weight} from './pakk.js'
import {hollow,opened} from './viru.js'
import {mended} from './parandus.js'
import {stay} from './kohad.js'
import {packed,early,sheet as pressed,heavy,halve} from './ktx.js'
export {crisp,send as sent}
export const list=towns[town].homes
const folder='majad/'
// Photographed buildings. Each sheet of pictures holds houses that stand close together, so
// sheets behind the trolley are simply not drawn. All lines share the sheets (lehed.js).
// How far a camera can be from a point before a wall gets in between.
const sight=new T.Raycaster()
sight.layers.enable(1)
// A phone looks for walls in every fourth picture and goes by the last answer between.
let looks=0,wall=1/0
export function clearView(from,to){
 const d=to.clone().sub(from),l=d.length();d.divideScalar(l)
 if(!lite||looks++%4===0){sight.set(from,d);sight.far=l+.6;wall=sight.intersectObjects(walls,false)[0]?.distance??1/0}
 if(wall<l+.6)to.copy(from).addScaledVector(d,Math.max(2,wall-.7))
}
export const walls=[]
// Sheets are fetched some way ahead of the trolley and let go behind it.
// `runs` tells which triangles of the sheet are this line's own: so many left out, so many shown
// and so on; nothing means all.
const sheets=list.sheets.map(([i,runs,parts])=>({i,runs,parts,mesh:null,bytes:0,kept:false,away:0,small:false,plan:undefined})),byId=new Map(sheets.map(s=>[s.i,s]));let names
// The height of the ground. That of every house comes with its sheet.
async function hill(known){
 const [land]=await Promise.all([bytes(ground),known]);const kesk=city.kesk||[],xs=[...main.x,...opp.x],ys=[...main.y,...opp.y],least=l=>l.reduce((a,v)=>Math.min(a,v)),most=l=>l.reduce((a,v)=>Math.max(a,v)),far=1300,side=(k,l)=>[least([least(l)-far,...kesk.filter((_,i)=>i%2===k).map(v=>v-100)]),most([most(l)+far,...kesk.filter((_,i)=>i%2===k).map(v=>v+100)])],[w,e]=side(0,xs),[s,n]=side(1,ys)
 // The shared town may reach further than the line does.
 setRelief(gunzipSync(new Uint8Array(land)),[w,s,e,n])
}
export const buildings=hill
// The houses of a sheet: columns of differences, low bytes before high ones, for the corners
// (east, north, up, and the place in the picture) and for the height of each triangle's ground.
// `seen`: the picture; when only a few of its pieces are wanted they are laid closer together (pakk.js).
async function shapes(s,seen){
 const b=gunzipSync(new Uint8Array(await bytes(folder+'a'+s.i+'.bin',true))),v=new DataView(b.buffer,b.byteOffset),n=v.getInt32(0,true),x0=v.getInt32(4,true)/1e3,y0=v.getInt32(8,true)/1e3,q=v.getInt32(12,true)/1e3
 const column=(o,l)=>{const c=new Uint16Array(l);let k=0;for(let i=0;i<l;i++)c[i]=k=k+(b[o+i]|b[o+l+i]<<8)&65535;return c},c=[0,1,2,3,4].map(k=>column(16+k*n*2,n)),ground=column(16+n*10,n/3)
 for(const [t,...at] of mended[s.i]||[])at.forEach((p,k)=>{c[3+k%2][t*3+(k>>1)]=p})
 let spans=[];if(s.runs)for(let i=0,at=0;i<s.runs.length;i+=2){at+=s.runs[i];spans.push([at,at+=s.runs[i+1]])}else spans.push([0,n/3])
 spans=stay(spans,i=>[1,0].map(k=>k?x0+(c[0][i*3]+c[0][i*3+1]+c[0][i*3+2])*q/3:y0+(c[1][i*3]+c[1][i*3+1]+c[1][i*3+2])*q/3))
 const own=spans.reduce((a,[f,e])=>a+e-f,0)*3,pos=new Float32Array(own*3),uv=new Uint16Array(own*2),rise=new Float32Array(own);let o=0
 for(const [f,e] of spans)for(let i=f*3;i<e*3;i++,o++){pos[o*3]=x0+c[0][i]*q;pos[o*3+1]=c[2][i]*q-1;pos[o*3+2]=-(y0+c[1][i]*q);uv[o*2]=c[3][i];uv[o*2+1]=c[4][i];rise[o]=1+ground[i/3|0]/20}
 // Lines 34 and 44 drive out from under Viru keskus, and everybody may drive below its gallery.
 const cut=opened&&x0<2110&&y0<450?hollow(pos,uv,rise):null,g=new T.BufferGeometry(),{width,height}=(await seen).image;if(!rush)await frame();s.plan=packed(s.i)?null:lay(cut?cut[1]:uv,width,height);g.setAttribute('position',new T.BufferAttribute(cut?cut[0]:pos,3));g.setAttribute('uv',new T.BufferAttribute(cut?cut[1]:uv,2,true));g.setAttribute('rise',new T.BufferAttribute(cut?cut[2]:rise,1));g.computeVertexNormals();return g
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
  vec3 up=normalize(vUpward);float wall=1.-smoothstep(.35,.6,abs(up.y));
  // Shade in the photographs is lit by the blue sky alone, and comes out teal: neutral asphalt is .5 : 1 : 1.1 there. The game
  // has a sky of its own, so on walls that light is taken out, the more the darker, and never more than it can have been. As bright as before, which also decides
  // which windows are lit at night. Paint that is truly blue has far more blue than green, and stays.
  {float y=dot(seen.rgb,vec3(.21,.72,.07)),cold=min(seen.g,seen.b)-seen.r,k=wall*(1.-smoothstep(.09,.34,y))*step(0.,cold)*(1.-smoothstep(1.25,1.45,seen.b/max(seen.g,1e-4)));
  vec3 grey=vec3(seen.r+min(cold*.85,seen.r*.95),seen.g,mix(seen.b,min(seen.b,seen.g*1.02),.7));grey*=dot(seen.rgb,vec3(1.))/max(dot(grey,vec3(1.)),1e-4);seen.rgb=mix(seen.rgb,grey,k);}
  // In the photographs of Kalamaja and the shore the shade is purple instead: there the green that is missing is put back. Paint in the sun stays.
  {float lilac=max(min(seen.r,seen.b)-seen.g,0.),k=wall*(1.-smoothstep(.12,.36,dot(seen.rgb,vec3(.21,.72,.07))));vec3 grey=vec3(seen.r,seen.g+lilac*.92,seen.b);grey*=dot(seen.rgb,vec3(1.))/max(dot(grey,vec3(1.)),1e-4);seen.rgb=mix(seen.rgb,grey,k);}
  float close=wall*(1.-smoothstep(14.,46.,distance(cameraPosition,vPlace)));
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
let table=null
// Cuts the wanted pieces out of a sheet and lays them on the table, all of it at half the size when `half`:
// a little in each frame, and in ordinary memory, from where the strips below are taken.
async function cutOut(b,plan,half){
 table??=document.createElement('canvas').getContext('2d',{alpha:false,willReadFrequently:true});const k=half?.5:1,c=plan?plan.cuts:[0,0,b.width,b.height,0,0];table.canvas.width=(plan?plan.w:b.width)*k;table.canvas.height=(plan?plan.h:b.height)*k
 // At exactly half the size this is the mean of every four points.
 table.imageSmoothingEnabled=half;table.imageSmoothingQuality='low';let from=performance.now()
 for(let i=0;i<c.length;i+=6){if(!rush&&i%96===0&&performance.now()-from>3){await frame();from=performance.now()}table.drawImage(b,c[i],c[i+1],c[i+2],c[i+3],c[i+4]*k,c[i+5]*k,c[i+2]*k,c[i+3]*k)}
 return table.canvas
}
const spare=[],plain={imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'};let line=Promise.resolve(),rush=0
// `sheet`: whose picture it is; how large it may be is settled only now, when its turn has come.
export function send(renderer,map,sheet=null){
 const turn=sheet?.turn,past=()=>sheet&&(!sheet.wanted||sheet.turn!==turn),job=line.then(async()=>{
  const whole=map.image;let b=whole;if(past())return map
  if(map.isCompressedTexture){
   const full=heavy(map);sheet.bytes=0;sheet.small=!fits(sheets,full,lower)&&sheet.away>CLOSE&&full>87e3;sheet.full=full;if(sheet.small)halve(map);sheet.bytes=heavy(map)
   if(!rush)await frame();renderer.initTexture(map);if(lite)map.mipmaps=map.mipmaps.map(({width,height})=>({width,height,data:null}));return map
  }
  if(sheet){
   const {w,h}=sheet.plan||{w:b.width,h:b.height},full=weight(w,h);sheet.bytes=0;sheet.small=!fits(sheets,full,lower)&&sheet.away>CLOSE&&w*h>65536
   sheet.full=full;sheet.bytes=sheet.small?full/4:full;if(sheet.plan||sheet.small)b=await cutOut(whole,sheet.plan,sheet.small)
  }
  try{return await put(b,whole)}finally{if(sheet&&!sheet.wanted)sheet.bytes=0}
 });line=job.catch(()=>{});return job
 async function put(b,whole){
  const gl=renderer.getContext(),w=b.width,h=b.height
  // What was cut out goes up as it is; the places of the walls no longer fit the whole sheet.
  const plainly=()=>{if(b!==whole){const t=new T.CanvasTexture(b);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=map.anisotropy;map.dispose();map=t}renderer.initTexture(map);return map}
  if(lite||!unpack||!gl.texStorage2D||!globalThis.ImageBitmap||b===whole&&!(b instanceof ImageBitmap)){if(!rush)await frame();return plainly()}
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
  }catch(e){gl.deleteTexture(tex);return plainly()}
  whole.close?.();const t=new T.ExternalTexture(tex);t.addEventListener('dispose',()=>{spare.push({tex,w,h});if(spare.length>4)gl.deleteTexture(spare.shift().tex)});return t
 }
}
// `turn` tells this request from a later one for the same sheet: only the latest is put up.
async function raise(scene,renderer,s){
 const turn=s.turn=(s.turn||0)+1;s.rising=true
 try{await rise(scene,renderer,s,turn)}finally{if(s.turn===turn){s.rising=false;if(s.soon){s.soon=false;rush--}}}
}
async function rise(scene,renderer,s,turn){
 // While the start waits for the nearest, the others do not take the line from them.
 await null;const from=performance.now();while(rush&&!s.soon&&!(sheets.some(o=>o.mesh)&&performance.now()-from>5e3))await frame();if(!s.wanted||s.turn!==turn)return
 const pic=packed(s.i)?pressed(renderer,s.i):photo(load,folder+'a'+s.i+'.webp',false,1024),shape=shapes(s,pic);shape.catch(()=>{});const seen=await pic;seen.colorSpace=T.SRGBColorSpace;seen.flipY=false;seen.anisotropy=8
 if(!s.wanted||s.turn!==turn){seen.dispose();return}
 const g=await shape;if(!s.wanted||s.turn!==turn){seen.dispose();g.dispose();return}
 const map=await send(renderer,seen,s);map.colorSpace=T.SRGBColorSpace;map.flipY=false
 if(!s.wanted||s.turn!==turn){map.dispose();g.dispose();return}
 const m=new T.Mesh(g,crisp(new T.MeshLambertMaterial({name:'linnamaja',map,side:T.DoubleSide,color:new T.Color(1.28,1.25,1.2)})));weathered(m.material,'build')
 m.castShadow=m.receiveShadow=true;m.updateMatrixWorld();scene.add(standing(m));walls.push(m);s.mesh=m
}
// A house whose picture came at half the size gets the sharp one before the trolley is there.
async function sharpen(renderer,s){
 const turn=s.turn;s.rising=true
 try{
  const seen=await(packed(s.i)?pressed(renderer,s.i):photo(load,folder+'a'+s.i+'.webp',false,1024));seen.colorSpace=T.SRGBColorSpace;seen.flipY=false;seen.anisotropy=8
  if(s.turn!==turn||!s.mesh){seen.dispose();return}
  const map=await send(renderer,seen,s);map.colorSpace=T.SRGBColorSpace;map.flipY=false
  if(s.turn!==turn||!s.mesh){map.dispose();return}
  const old=s.mesh.material.map;s.mesh.material.map=map;old.dispose()
 }catch(e){console.error(e);s.later=performance.now()+2e4}finally{if(s.turn===turn)s.rising=false}
}
// Takes the houses of a sheet down.
function lower(s){
 s.wanted=s.kept=false;s.bytes=0;const m=s.mesh;s.mesh=null
 if(m){m.removeFromParent();m.geometry.dispose();m.material.map.dispose();m.material.dispose();walls.splice(walls.indexOf(m),1)}
}
// Asks for the pictures the start will wait for, while everything else is still on its way.
export function foresee(place){
 const at=refAt(place),[x,y]=way.at(place);for(const s of sheets)if(reach(s.parts,at,x,y).close){if(packed(s.i))early(s.i);else warm(folder+'a'+s.i+'.webp');warm(folder+'a'+s.i+'.bin')}
}
// Resolves once everything beside the given place is standing.
export function stretch(scene,renderer,place,x=null,y=null){
 const at=refAt(place),[px,py]=x==null?way.at(place):[x,y]
 const near=[],far=new Map();for(const s of sheets){const r=reach(s.parts,at,px,py);far.set(s,r);s.away=r.away;s.kept=s.wanted&&!r.want}
 // The nearest are asked for first.
 for(const s of [...sheets].sort((a,b)=>a.away-b.away)){
  const r=far.get(s)
  if(s.mesh)s.mesh.layers.set(r.full?0:1)
  if(r.want&&!s.wanted){s.wanted=true;s.ready=raise(scene,renderer,s).catch(e=>{console.error(e);if(!s.mesh){s.wanted=false;s.bytes=0}})}
  else if(!r.want&&s.wanted&&!r.hold)lower(s)
  else if(s.small&&s.mesh&&!s.rising&&s.away<SOON&&!(s.later>performance.now())&&(s.away<=CLOSE||fits(sheets,s.full-s.bytes,lower)))sharpen(renderer,s)
  if(s.wanted&&r.close){near.push(s.ready);if(s.rising&&!s.soon){s.soon=true;rush++}}
 }
 if(x!=null){swap(byId);conceal((list.near||[]).filter(h=>h[0]==='pack'&&h[2].every(i=>byId.get(i)?.mesh)).map(h=>h[1]));skyline(scene,renderer,px,py,byId,!rush&&!sheets.some(s=>s.rising))}
 // Shop signs go up when the whole stretch of wall behind them is there, and come down with
 // the last of it.
 for(const [bin,own] of bins){
  if(hung.has(bin)){if(!own.some(s=>s.wanted))takeDown(scene,bin);continue}
  const ahead=outward?bin-at:at-bin-SPAN,behind=outward?at-bin-SPAN:bin-at;if(ahead>(lite?430:620)||behind>(lite?170:330))continue
  if([bin-SPAN,bin+SPAN].every(k=>(bins.get(k)||[]).every(s=>!s.wanted||s.mesh))&&own.every(s=>s.mesh||!s.wanted&&s.parts.every(([a,b])=>a>=OFF||(outward?at-b:a-at)>0)))if(own.some(s=>s.mesh)){const put=[];hung.set(bin,put);jobs.push({bin,put,soon:ahead<160&&behind<40,work:shopSigns(scene,bin)});wake()}
 }
 return Promise.all(near)
}
// Signs and doors are put up by stretches of the line, each with the sheets that stand there.
const SPAN=list.span,hung=new Map(),bins=new Map()
for(const s of sheets)for(const [a,b] of s.parts)if(a<OFF)for(let k=Math.floor(a/SPAN);k<=Math.floor(b/SPAN);k++){if(!bins.has(k*SPAN))bins.set(k*SPAN,[]);if(!bins.get(k*SPAN).includes(s))bins.get(k*SPAN).push(s)}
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
 const r=rand(41),kerb=new T.MeshLambertMaterial({color:0x9b9a94}),steel=new T.MeshLambertMaterial({color:0x3d4448}),cap=new T.MeshLambertMaterial({color:0x2c3a36})
 const skins=Array.from({length:6},()=>new T.MeshLambertMaterial({userData:{glow:.8},map:canvas(256,384,(c,w,h)=>poster(r,c,w,h))}))
 const wide=Array.from({length:4},()=>new T.MeshLambertMaterial({userData:{glow:.8},map:canvas(512,256,(c,w,h)=>poster(r,c,w,h))}))
 // The map gives their places to a metre or two: one that would stand on the asphalt, on the rails or in a house
 // moves to the nearest free ground, and one in the middle of a wide yard gets a foot with a kerb.
 const housed=(x,y)=>city.houses.some(({p})=>{if(Math.abs(p[0]-x)>150||Math.abs(p[1]-y)>150)return false;let on=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on})
 // Nothing may stand on the carriageway.
 const onway=(x,y)=>{const p=main.project(x,y),q=opp.project(x,y);return Math.abs(p.off)<main.halfAt(p.s)+1.2&&p.s>0&&p.s<main.length||Math.abs(q.off)<opp.halfAt(q.s)+1}
 const open=(x,y,r)=>!onway(x,y)&&![[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([a,c])=>paved(x+a,y+c)||housed(x+a,y+c))&&!railway(x,y,r+1.3)
 for(const [kind,u,v] of city.boards){
  const half=kind==='billboard'?1.9:.75;let x=u,y=v,foot=false
  if(!open(x,y,.1)||railway(x,y,half+1.3)){
   let to=null;for(let d=.5;d<4.1&&!to;d+=.5)for(let k=0;k<12&&!to;k++){const e=[u+Math.cos(k*Math.PI/6)*d,v+Math.sin(k*Math.PI/6)*d];if(open(...e,half))to=e}
   if(to)[x,y]=to;else if(onway(x,y)||railway(x,y,half+1.3)||housed(x,y))continue;else foot=true
  }
  const p=main.project(x,y),a=main.heading(p.s),o=new T.Group();o.position.set(x,.12,-y)
  // The map has some of them twice in the same place.
  if(all.some(q=>Math.hypot(q.position.x-x,q.position.z+y)<2))continue
  const put=(g,m,px,py,pz=0)=>{const e=new T.Mesh(g,m);e.position.set(px,py,pz);e.castShadow=true;o.add(e);return e}
  if(foot){const e=put(new T.CylinderGeometry(half+.35,half+.35,.14,24),kerb,0,-.05);e.castShadow=false}
  if(kind==='column'){
   put(new T.CylinderGeometry(.66,.66,2.9,28,1,true),skins[r()*6|0],0,1.6);put(new T.CylinderGeometry(.74,.74,.3,28),steel,0,.15);put(new T.CylinderGeometry(.34,.82,.5,28),cap,0,3.3);put(new T.SphereGeometry(.14,12,8),cap,0,3.6)
  }else if(kind==='poster_box'){put(new T.BoxGeometry(1.35,2.1,.2),steel,0,1.55);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.15,1.75),skins[r()*6|0],0,1.6,.105*d);if(d<0)e.rotation.y=Math.PI}put(new T.BoxGeometry(.3,.5,.14),steel,0,.25)}
  else if(kind==='totem'){put(new T.BoxGeometry(1.5,5.2,.34),steel,0,2.6);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(1.36,2),skins[r()*6|0],0,4.05,.175*d);if(d<0)e.rotation.y=Math.PI}}
  else{for(const e of [-1.9,1.9])put(new T.CylinderGeometry(.09,.09,3,8),steel,e,1.5);put(new T.BoxGeometry(6.1,3.1,.22),steel,0,4.4);for(const d of [1,-1]){const e=put(new T.PlaneGeometry(5.9,2.9),wide[r()*4|0],0,4.4,.115*d);if(d<0)e.rotation.y=Math.PI}}
  o.rotation.y=a-Math.PI/2+(kind==='column'?r()*6:0);all.push(o)
 }
 gather(scene,all,{reach:420,cell:200})
}
export function crossingFace(){return canvas(128,128,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#1659a8';c.fillRect(4,4,120,120);c.fillStyle='#fff';c.beginPath();c.moveTo(64,16);c.lineTo(114,106);c.lineTo(14,106);c.fill()
  c.fillStyle='#111';c.beginPath();c.arc(66,44,7,0,7);c.fill();c.lineWidth=8;c.strokeStyle='#111';c.lineCap='round';c.beginPath();c.moveTo(64,56);c.lineTo(61,74);c.lineTo(48,94);c.moveTo(61,74);c.lineTo(76,94);c.moveTo(64,60);c.lineTo(50,70);c.moveTo(64,60);c.lineTo(79,70);c.stroke();for(const x of [30,48,66,84])c.fillRect(x,98,11,5)
 })}
// Pedestrian crossing signs at both kerbs: where each stands, which way it faces and how high it hangs. None may hide
// the lamps of a signal from the driver: by a signal it is on the mast of that, over the lamps, and one that would come
// before the lamps of a signal further on has a taller post. The driver sits lower than any lamp.
const HIGH=3.97
export function crossingPlaces(){
 const all=[],held=new Set(),lights=masts().map(m=>{const [x,y]=m.path.at(m.s,m.o);return {...m,x,y,h:m.path.heading(m.l.s)}})
 for(const path of [main,opp])for(const s of path.crossings){
  if(s<8||s>path.length-8)continue
  const h=path.heading(s),c=Math.cos(h),n=Math.sin(h)
  for(const side of [1,-1]){
   const [x,y]=path.at(s-2.3,side*(path.halfAt(s)+.5));if(paved(x,y))continue
   // How far on and how far to the right of the sign each signal that faces the same way stands.
   const near=lights.filter(m=>Math.cos(m.h-h)>.8).map(m=>({m,f:(m.x-x)*c+(m.y-y)*n,r:(m.x-x)*n-(m.y-y)*c})).filter(q=>q.f>-4&&q.f<32&&Math.abs(q.r)<14)
   const by=near.filter(q=>!q.m.tram&&Math.hypot(q.f,q.r)<6).sort((a,b)=>Math.hypot(a.f,a.r)-Math.hypot(b.f,b.r))[0]?.m
   if(by){if(!held.has(by)){held.add(by);all.push({x:by.x,y:by.y,h:by.h,up:HIGH,mast:true})}continue}
   all.push({x,y,h,up:near.some(q=>q.f>0&&hides(path,s-2.3,[x,y],[c,n],q.m))?HIGH:2.55})
  }
 }
 return all
}
// Whether a sign at the usual height comes between a signal and somebody driving in any lane towards it.
function hides(path,s,[x,y],[c,n],m){
 for(let d=2;d<70&&s-d>0;d+=2)for(const o of [-4,-2.3,-.6,.6]){const [u,v]=path.at(s-d,o),a=(m.x-u)*c+(m.y-v)*n,k=((x-u)*c+(y-v)*n)/a;if(k>0&&k<1&&Math.abs((u+(m.x-u)*k-x)*n-(v+(m.y-v)*k-y)*c)<.5)return true}
 return false
}
export function crossingSigns(scene){
 const face=new T.MeshLambertMaterial({userData:{glow:.12},emissive:0x222222,map:crossingFace()}),post=new T.MeshLambertMaterial({color:0x9aa1a5}),pole=new T.CylinderGeometry(.03,.03,2.9,7),plate=new T.PlaneGeometry(.66,.66),rear=new T.BoxGeometry(.68,.68,.02)
 const all=[]
 for(const {x,y,h,up,mast} of crossingPlaces()){
  const a=new T.Mesh(pole,post),b=new T.Mesh(plate,face),c=new T.Mesh(rear,post),foot=mast?3.5:0,top=up+.35
  a.scale.y=(top-foot)/2.9;a.position.set(x,(foot+top)/2,-y);b.position.set(x,up,-y);b.rotation.y=h-Math.PI/2;c.position.copy(b.position);c.rotation.copy(b.rotation);b.translateZ(.045);c.translateZ(.03);a.castShadow=c.castShadow=true;all.push(a,b,c)
 }
 gather(scene,all)
}
