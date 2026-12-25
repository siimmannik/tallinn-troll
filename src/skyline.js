// The tall houses of the centre and the north side of Narva maantee, from the city's own
// photographs but with small pictures (tools/tornid.py). They are seen from far down the
// line; where a line has sharper sheets of the same house (`own`), those take over from close by.
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import info from '../public/tornid/tornid.json' with {type:'json'}
import {town} from './road.js'
import {bytes,picture} from './assets.js'
import {weathered} from './weather.js'
import {height} from './relief.js'
import {standing} from './merge.js'
import {crisp,sent} from './city.js'
const from='tornid/',here=town||'81',lost=info.drop?.[here]||{fill:[],far:[]},mine=(info.houses||[]).filter(h=>h.own[here]),SEEN=1600
// (A phone takes them at half the size again.)
// Mapped houses that these stand in for.
export const taken={fill:new Set(lost.fill),far:new Set(lost.far)}
let asked=false,up=null,shown=''
export function skyline(scene,renderer,x,y,sheets,idle){
 if(!mine.length)return
 const far=Math.hypot(x-2150,y-150)>SEEN
 if(up){
  const away=h=>h.own[here].length>0&&h.own[here].every(i=>sheets.get(i)?.mesh),now=mine.map(h=>away(h)?1:0).join('')
  if(now!==shown){shown=now;const out=new Set(mine.filter((_,i)=>now[i]==='1'));for(const m of up){const x=m.geometry.index;let e=0;for(const [h,a,n] of m.userData.runs)if(!out.has(h))for(let i=a;i<a+n;i++)x.array[e++]=i;x.needsUpdate=true;m.geometry.setDrawRange(0,e);m.userData.any=e>0}}
  for(const m of up)m.visible=!far&&m.userData.any
  return
 }
 // Fetched once nothing beside the line is still on its way.
 if(asked||far||!idle)return
 asked=true;build(scene,renderer).catch(e=>{console.error(e);setTimeout(()=>asked=false,2e4)})
}
async function build(scene,renderer){
 const n=info.count,q=info.step,[x0,y0,z0]=info.origin,load=new T.TextureLoader(),used=[...new Set(mine.flatMap(h=>h.runs.filter((_,i)=>i%2===0)))]
 const maps=Object.fromEntries(await Promise.all(used.map(async i=>{const t=await (PACKED?picture(load,from+'p'+i,'a'+i,false,512):load.loadAsync(from+'a'+i+'.webp'));t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;const m=await sent(renderer,t);m.colorSpace=T.SRGBColorSpace;m.flipY=false;return [i,m]})))
 // Five columns of differences, low bytes before high ones.
 const b=gunzipSync(new Uint8Array(await bytes(from+'tornid.bin'))),v=Array.from({length:5},(_,k)=>{const o=k*n*2,c=new Uint16Array(n);let s=0;for(let i=0;i<n;i++)c[i]=s=s+(b[o+i]|b[o+n+i]<<8)&65535;return c})
 // One piece for each sheet; the corners of houses that gave way are left out of its list.
 const runs=used.map(()=>[]);let at=0
 for(const h of info.houses)for(let k=0;k<h.runs.length;k+=2){if(h.own[here])runs[used.indexOf(h.runs[k])].push([h,at,h.runs[k+1]]);at+=h.runs[k+1]}
 up=used.map((sheet,j)=>{
  const l=runs[j].reduce((a,r)=>a+r[2],0),pos=new Float32Array(l*3),uv=new Uint16Array(l*2),rise=new Float32Array(l),own=[];let e=0
  for(const [h,a,c] of runs[j]){const low=1+Math.min(...[0,2,4,6].map(i=>height(h.at[i],h.at[i+1])));own.push([h,e,c]);for(let i=a;i<a+c;i++,e++){pos[e*3]=x0+v[0][i]*q;pos[e*3+1]=z0+v[2][i]*q;pos[e*3+2]=-(y0+v[1][i]*q);uv[e*2]=v[3][i];uv[e*2+1]=v[4][i];rise[e]=low}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('rise',new T.BufferAttribute(rise,1));g.computeVertexNormals();g.setIndex(new T.BufferAttribute(l>65535?new Uint32Array(l):new Uint16Array(l),1));g.computeBoundingSphere()
  const m=crisp(new T.MeshLambertMaterial({name:'linnamaja',map:maps[sheet],side:T.DoubleSide,color:new T.Color(1.28,1.25,1.2)}));weathered(m,'build')
  // Left out of the small pictures of the mirrors (layer 1).
  const mesh=new T.Mesh(g,m);mesh.name='kõrghoone';mesh.layers.set(1);mesh.visible=false;mesh.userData.runs=own;scene.add(standing(mesh));return mesh
 })
}
