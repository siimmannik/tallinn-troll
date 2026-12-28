// Toompea and the Old Town as they are seen from the lines below: the city's own
// photographed buildings, the limestone cliff and the flag on Pikk Hermann. A backdrop
// shared by the lines that pass the hill (tools/toompea.py); it comes after the start.
// Heights here are metres above the sea, so everything is given one `rise` for sea level.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import info from '../public/toompea/toompea.json' with {type:'json'}
import {town,main} from './road.js'
import {bytes,picture} from './assets.js'
import {lite} from './lite.js'
import {weathered,air} from './weather.js'
import {send} from './city.js'
import {settled} from './street.js'
import {canvas,rand} from './mesh.js'
import {night} from './night.js'
import {slopes,laid} from './plats.js'
import {approach} from './kaunistus.js'
import {cleared} from './kohad.js'
const from='toompea/',there=!!info.parts
// Mapped houses that these buildings stand in for, and trees on the slopes.
const lost=there&&info.drop[town||'81']||{fill:[],far:[]}
export const gone={fill:new Set(lost.fill),far:new Set(lost.far)}
// Which house each triangle of the backdrop belongs to (tools/kesklinn.py), so that it can give way to its full photographs.
const parted=[],GONE=65535;let whose=null,away=null
export const wood=there?slopes(Array.from({length:info.trees.length/2},(_,i)=>[info.trees[i*2],info.trees[i*2+1]])):[]
const SEEN=1000
// Pärnu maantee runs a few metres from the Old Town's houses; from every other street the hill is over
// a hundred and fifty metres away, where half the size does for a phone.
const wide=Math.hypot(...main.at(main.project(1590,217).s).map((v,i)=>v-[1590,217][i]))<80?1024:512
// `own`: what this material adds to its shader. In falling snow the hill stands a little
// darker than the haze before it, as things do against a white sky.
const flat=(m,name,own)=>{m.customProgramCacheKey=()=>'toompea-'+name;m.onBeforeCompile=s=>{own?.(s);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#ifdef USE_FOG
  float haze=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb*(1.-.14*snow),fogColor*(1.-.12*snow),haze*(1.-.28*snow));
#endif`)};return m}
// Churches, towers, the castle and the town wall stand in warm light from below at night.
export function lightUp(m){
 flat(m,'mark',s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(dark>0.)outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.44)*dark*.5*(1.-smoothstep(28.,125.,vPlace.y)*.55)*(1.-smoothstep(.2,.6,abs(vUpward.y))*.85);\n#include <opaque_fragment>')})
 weathered(m,'build');m.userData.windows=false;return m
}
// Beds of grey and ochre limestone with dark clefts between them, sixteen metres a side.
const rock=()=>canvas(512,512,(c,w,h)=>{
 const r=rand(31);c.fillStyle='#a39c8b';c.fillRect(0,0,w,h)
 for(let y=0;y<h;){const t=5+r()*r()*26,k=120+r()*62|0;c.fillStyle=`rgb(${k+8} ${k+2} ${k-7-r()*9|0})`;c.fillRect(0,y,w,t);c.fillStyle='rgba(38,34,28,'+(.3+.5*r())+')';c.fillRect(0,y,w,1+r()*2.4);for(let x=r()*30;x<w;x+=14+r()*60){c.fillStyle='rgba(44,40,32,'+(.12+.4*r())+')';c.fillRect(x,y,1+r()*2,t);if(r()<.4){c.fillStyle='rgba('+(r()<.5?'215,205,180':'70,66,56')+',.22)';c.fillRect(x,y,10+r()*40,t)}}y+=t}
 for(let i=0;i<70;i++){c.fillStyle='rgba('+(r()<.6?'48,58,34':'52,46,38')+','+(.05+.09*r())+')';c.beginPath();c.ellipse(r()*w,r()*h,6+r()*26,14+r()*60,0,0,7);c.fill()}
})
function cliff(){
 const m=flat(new T.MeshLambertMaterial({name:'kalju',map:rock()}),'kalju',s=>{
  s.vertexShader='attribute vec3 tint;varying vec3 vTint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTint=tint;')
  s.fragmentShader='varying vec3 vTint;\n'+s.fragmentShader.replace('#include <map_fragment>',`{
   vec3 up=normalize(vUpward);vec2 a=vPlace.zy/16.,b=vPlace.xy/16.;a.y+=.02*sin(vPlace.z*.21);b.y+=.02*sin(vPlace.x*.21);
   vec3 stone=mix(texture2D(map,a).rgb,texture2D(map,b).rgb,smoothstep(.35,.65,up.z*up.z/max(.01,dot(up.xz,up.xz))))*(.95+.9*texture2D(map,(vPlace.xz+vPlace.y)/61.).g);
   stone=mix(stone,vec3(dot(stone,vec3(.33)))*vec3(1.,.98,.97),.7*snow);
   vec3 turf=pow(vTint,vec3(2.2));float lum=dot(turf,vec3(.3,.55,.15));turf=mix(turf,lum*vec3(.80,1.10,.42),.62*(1.-smoothstep(.26,.46,lum)));turf=min(turf,vec3(.3))*.7;
   diffuseColor.rgb=mix(turf,stone,1.-smoothstep(.60,.80,up.y+(stone.g-.35)*.3));}`)
 })
 weathered(m,'build');m.userData.windows=false;m.userData.glow=.04;return m
}
function flag(){
 // Down after sunset, as the real one.
 const g=new T.PlaneGeometry(4.2,2.7,14,3),c=new Float32Array(g.attributes.position.count*3),ink=[[.0,.17,.62],[.012,.012,.014],[.86,.86,.86]],n=g.toNonIndexed(),p=n.attributes.position,col=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,k=y>.45?0:y>-.45?1:2;for(let j=0;j<3;j++)col.set(ink[k],(i+j)*3)}
 n.setAttribute('color',new T.BufferAttribute(col,3));n.setAttribute('rise',new T.BufferAttribute(new Uint8Array(p.count).fill(1),1));n.translate(2.1,0,0)
 const m=new T.MeshLambertMaterial({name:'lipp',vertexColors:true,side:T.DoubleSide,emissive:0x202020});m.customProgramCacheKey=()=>'toompea-lipp';m.onBeforeCompile=s=>{s.uniforms.gust=air.clock;s.vertexShader='uniform float gust;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=position.x*2.1-gust*5.;transformed.z+=sin(a)*.09*position.x;transformed.y-=.035*position.x*position.x+cos(a*.8)*.03*position.x;}')}
 const o=new T.Mesh(n,m);o.position.set(960.4,91.4,-240.6);o.rotation.y=.5;o.frustumCulled=false
 const mast=new T.CylinderGeometry(.09,.16,10.4,6);mast.setAttribute('rise',new T.BufferAttribute(new Uint8Array(mast.attributes.position.count).fill(1),1));const q=new T.Mesh(mast,new T.MeshLambertMaterial({color:0xe6e6e2}));q.position.set(960.4,87.9,-240.6)
 o.onBeforeRender=()=>{o.scale.setScalar(night.dark.value>.9?.001:1);o.updateMatrixWorld()}
 return [o,q]
}
let asked=false
// Fetched once the trolley is where the hill can be seen.
export function hill(scene,renderer,x,y,ready){
 approach(scene,renderer,x,y,ready)
 if(asked||!there||Math.hypot(x-1100,y-420)>1700)return
 asked=true;build(scene,renderer,ready).catch(e=>{console.error(e);setTimeout(()=>asked=false,2e4)})
}
// Lets the street be drawn whenever the work has taken a few thousandths of a second.
let since=0
const rest=async()=>{if(performance.now()-since<4)return;await new Promise(r=>{let once=()=>{once=()=>{};r()};globalThis.requestAnimationFrame?.(()=>once());setTimeout(()=>once(),120)});since=performance.now()}
async function build(scene,renderer,ready){
 const all=new T.Group()
 const b=gunzipSync(new Uint8Array(await bytes(from+'toompea.bin'))),kin=gunzipSync(new Uint8Array(await bytes(from+'kodud.bin'))),[x0,y0,z0]=info.origin,q=info.step,load=new T.TextureLoader(),pics=info.parts.filter(p=>p[0]!=='kalju').map((_,i)=>PACKED?picture(load,from+'p'+(i>>1),'a'+i,false,wide):load.loadAsync(from+'a'+i+'.webp'));let at=0,sheet=0,told=0;for(const p of pics)p.catch(()=>{})
 for(const [kind,n,l] of info.parts){
  await rest()
  // Five columns of differences, low bytes before high ones; then the corners of triangles.
  const v=Array.from({length:5},(_,k)=>{const o=at+k*n*2,c=new Uint16Array(n);let s=0;for(let i=0;i<n;i++)c[i]=s=s+(b[o+i]|b[o+n+i]<<8)&65535;return c});at+=n*10
  const idx=n>65535?new Uint32Array(l):new Uint16Array(l);let s=0;for(let i=0;i<l;i++){const e=b[at+i]|b[at+l+i]<<8|b[at+2*l+i]<<16;s+=e>>>1^-(e&1);idx[i]=s}at+=l*4
  const rocky=kind==='kalju',dx=rocky?-60:0,dy=rocky?-100.02:0,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=x0+dx+v[0][i]*q;pos[i*3+1]=z0+v[2][i]*q;pos[i*3+2]=-(y0+dy+v[1][i]*q)}
  // The slope ends where the streets and the terrace above them begin (lossiplats.js).
  let keep=idx;if(rocky&&town!=='72'){const o=[];for(let i=0;i<l;i+=3){if(i%600===0)await rest();const c=[idx[i],idx[i+1],idx[i+2]],x=k=>pos[c[k]*3],y=k=>-pos[c[k]*3+2];if(![[x(0),y(0)],[x(1),y(1)],[x(2),y(2)],[(x(0)+x(1)+x(2))/3,(y(0)+y(1)+y(2))/3]].some(p=>laid(...p)))o.push(...c)}keep=idx.constructor.from(o)}
  const g=new T.BufferGeometry();g.setIndex(new T.BufferAttribute(keep,1));g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('rise',new T.BufferAttribute(new Uint8Array(n).fill(1),1))
  let m
  if(rocky){const c=new Uint8Array(n*3);for(let i=0;i<n;i++){c[i*3]=v[3][i]&255;c[i*3+1]=v[3][i]>>8;c[i*3+2]=v[4][i]}g.setAttribute('tint',new T.BufferAttribute(c,3,true));m=cliff()}
  else{
   const uv=new Uint16Array(n*2);for(let i=0;i<n;i++){uv[i*2]=v[3][i];uv[i*2+1]=v[4][i]}g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
   const seen=await pics[sheet++];seen.colorSpace=T.SRGBColorSpace;seen.flipY=false;seen.anisotropy=8
   const map=await send(renderer,seen);map.colorSpace=T.SRGBColorSpace;map.flipY=false
   m=new T.MeshLambertMaterial({name:'toompea',map,side:T.DoubleSide,color:new T.Color(1.52,1.46,1.38)});if(kind==='mark')lightUp(m);else{m.userData.glow=.06;weathered(flat(m,'maja'),'build')}
  }
  if(rocky)g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(n*2),2));g.computeVertexNormals();const mesh=new T.Mesh(g,m);all.add(mesh)
  if(!rocky){parted.push({mesh,all:idx.slice(),from:told});told+=l/3}
 }
 // The whole hill comes into sight at once, with its shaders ready.
 const owner=new Uint16Array(kin.length/2);for(let i=0;i<owner.length;i++)owner[i]=kin[i]|kin[owner.length+i]<<8
 // A house that is drawn by hand (kohad.js) is never shown here.
 for(const {mesh,all:l,from} of parted){const p=mesh.geometry.attributes.position.array;for(let i=0;i<l.length;i+=3){if(i%1500===0)await rest();const m=k=>(p[l[i]*3+k]+p[l[i+1]*3+k]+p[l[i+2]*3+k])/3;if(cleared(m(0),-m(2)))owner[from+i/3]=GONE}}
 whose=owner
 conceal([]);all.add(...flag());await ready(all);for(const o of [...all.children]){o.userData.reach=SEEN;o.name='toompea';settled(scene,o)}
}
// Leaves out of the backdrop the houses with these numbers: their own sheets stand now.
export function conceal(up){
 if(!whose)return
 const key=up.join();if(key===away)return;away=key;const out=new Set([...up,GONE])
 for(const {mesh,all,from} of parted){
  const x=mesh.geometry.index;let e=0;for(let i=0;i<all.length;i+=3)if(!out.has(whose[from+i/3])){x.array[e]=all[i];x.array[e+1]=all[i+1];x.array[e+2]=all[i+2];e+=3}
  x.needsUpdate=true;mesh.geometry.setDrawRange(0,e)
 }
}
