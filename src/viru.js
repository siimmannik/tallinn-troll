// The bus terminal under Viru keskus, where line 34 sets out: a low hall with columns, lamps in the ceiling and a glazed
// waiting room. The photographed model knows the building only from above, as a block that stands on the ground, so
// whatever of it hangs lower than the ceiling is cut away here.
import {main,opp,outward,town} from './road.js'
import {Batch,mats} from './mesh.js'
import {height} from './relief.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
export const HIGH=4.7
// The hall seen from above; its last side is the way out to Narva maantee.
const hall=[[2053,318],[2086,318],[2084,412],[2071,428.6],[2058.8,429.4],[2051.8,428.4],[2046,424],[2045,416],[2053,408]]
const lane=outward?main:opp,here=town==='34',within=(l,x,y)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>y!==l[j][1]>y&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])on=!on;return on}
const mid=[2067,376],wide=hall.map(([x,y])=>{const d=Math.hypot(x-mid[0],y-mid[1]),k=1+.9/d;return [mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]})
export const roofed=(x,y)=>here&&within(wide,x,y)
// The same for a vertex shader: no rain or snow falls at `p` in the hall.
export const dryInside=here?'{bool on=false;'+wide.map(([x,y],i)=>{const [u,v]=wide.at(i-1),g=n=>n.toFixed(2);return `if((${g(y)}>-p.z)!=(${g(v)}>-p.z)&&p.x<${g((u-x)/(v-y||1e-6))}*(-p.z-(${g(y)}))+${g(x)})on=!on;`}).join('')+'if(on)fade=0.;}':''
// And for the ground in a fragment shader: `open` is nought under the roof, where the floor stays dry and free of snow.
// The box round the hall is looked at first, for the shader runs along the whole line.
const box=[0,1].map(k=>wide.map(p=>p[k])).map(l=>[Math.min(...l),Math.max(...l)])
export const underRoof=code=>here&&code?`float open=1.;if(vPlace.x>${box[0][0].toFixed(1)}&&vPlace.x<${box[0][1].toFixed(1)}&&-vPlace.z>${box[1][0].toFixed(1)}&&-vPlace.z<${box[1][1].toFixed(1)}){vec3 p=vPlace;float fade=1.;${dryInside}open=fade;}\n`+code.replace(/\b(snow|slush|wet)\b/g,'($1*open)'):code
// Cuts the hall out of a sheet of houses: triangles that reach into it are split small, and what lies in it is left out.
export function hollow(pos,uv,rise){
 const top=height(...mid)+HIGH+1.05;let any=false
 const at=(i,k)=>[pos[i*3],pos[i*3+1],pos[i*3+2],uv[i*2],uv[i*2+1]][k],P=[],U=[],R=[]
 const half=(a,b)=>a.map((v,i)=>(v+b[i])/2),put=(t,r)=>{for(const v of t){P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);R.push(r)}}
 const split=(t,r,n)=>{
  const x0=Math.min(...t.map(v=>v[0])),x1=Math.max(...t.map(v=>v[0])),y0=Math.min(...t.map(v=>-v[2])),y1=Math.max(...t.map(v=>-v[2])),low=Math.min(...t.map(v=>v[1]))+r-1
  if(x1<2044||x0>2088||y1<316||y0>431||low>top)return put(t,r)
  const l=[0,1,2].map(i=>Math.hypot(...[0,1,2].map(k=>t[i][k]-t[(i+1)%3][k]))),i=l.indexOf(Math.max(...l))
  if(l[i]<.7||n>14){const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3);if(!(roofed(c[0],-c[2])&&c[1]+r-1<top))put(t,r);return}
  const m=half(t[i],t[(i+1)%3]);split([t[i],m,t[(i+2)%3]],r,n+1);split([m,t[(i+1)%3],t[(i+2)%3]],r,n+1)
 }
 for(let i=0;i<rise.length;i+=3){const c=[0,1,2].map(k=>[0,1,2,3,4].map(q=>at(i+k,q)));if(c.some(v=>v[0]>2030&&v[0]<2110&&-v[2]>300&&-v[2]<445))any=true;split(c,rise[i],0)}
 return any?[new Float32Array(P),new Uint16Array(U),new Float32Array(R)]:null
}
export function terminal(scene){
 if(!here)return
 // No snow lies under a roof.
 const m=mats.hall,was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replaceAll('top*snow','0.*snow')};m.customProgramCacheKey=()=>'hall'
 const b=new Batch(true),base=height(...mid),F=.17,n=hall.length;b.rise=1+base
 const wall=(p,q,z0,z1,mat,ink)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(1,Math.round(l/6));for(let i=0;i<k;i++){const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],a=m(i/k),c=m((i+1)/k);b.quad([a[0],z0,a[1]],[c[0],z0,c[1]],[c[0],z1,c[1]],[a[0],z1,a[1]],mat,[0,0,1,1],ink)}}
 // All sides but the way out; the one towards the waiting room is glass above a low plinth.
 for(let i=0;i<n;i++){
  const p=hall[i],q=hall[(i+1)%n];if(i===4||i===5){wall(p,q,HIGH-.5,HIGH+.3,'hall',0x8d9194);continue}
  if(i===1){wall(p,q,0,.7,'hall',0x4a5053);wall(p,q,.7,3.3,'valgusklaas',0x8fa3a8);wall(p,q,3.3,HIGH,'hall',0x6c7275);for(let y=320;y<412;y+=3)b.beam([p[0]+(q[0]-p[0])*(y-318)/94-.05,.6,y],[p[0]+(q[0]-p[0])*(y-318)/94-.05,3.4,y],.05,'hall',0x2f3436,4)}
  else{wall(p,q,0,1.1,'hall',0x5a6063);wall(p,q,1.1,HIGH,'hall',i===0?0x33383a:0xa7aaa8)}
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let d=0;d<l;d+=1.5)fixed(p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l)
 }
 // The floor on both sides of the lane, and the ceiling with its beams and rows of lamps.
 const side=(d,from,to)=>{const l=[];for(let s=from;s<=to;s+=3)l.push(...lane.at(s,d*(lane.halfAt(s)+.32)));return l}
 b.flat([[...side(1,26,133),2071,428.4,2084,412,2086,318]],F,'hall',3,0x9d9f9c);b.flat([[...side(-1,26,124),2046,424,2045,416,2053,408,2053,318]],F,'hall',3,0x85888a)
 b.flat([hall.flat()],HIGH,'hall',4,0x7d8284)
 for(let y=323;y<424;y+=8.4){const e=y<410?2053.2:2047,w=y<412?2084.4:2074;b.box((f,r)=>[f,y+r],e,w,HIGH-.42,HIGH,-.22,.22,'hall',0x6d7274)}
 for(const x of [2057.5,2064,2069.2,2078.6,2082])for(let y=327;y<(x>2077?408:420);y+=8.4)b.box((f,r)=>[x+r,y+f],-1.5,1.5,HIGH-.14,HIGH-.06,-.11,.11,'hallituli',0xfff6e2)
 for(let y=330;y<425;y+=26)hanging.push([y<415?2070:2064,HIGH-.1,-y,0])
 // Columns stand along both edges of the platforms, with a yellow band at the height of a bumper.
 for(let s=34;s<119;s+=8.4)for(const d of [1,-1]){const [x,y]=lane.at(s,d*(lane.halfAt(s)+(d>0?2.9:1.5)));if(!within(hall,x,y))continue;b.post(x,y,[[0,.3],[HIGH,.3]],'hall',0xc7c8c4,14);b.post(x,y,[[.5,.315],[1.1,.315]],'hall',0xd9a92c,14);fixed(x,y)}
 // Benches by the glass and the number of the platform over the kerb.
 for(let y=334;y<400;y+=11){const x=2084.6-(y-318)*.0213;b.box((f,r)=>[x+r,y+f],-1.1,1.1,F+.38,F+.44,-.9,-.45,'hall',0x8a6a4a);for(const f of [-.9,.9])b.box((g,r)=>[x+r,y+f+g],-.04,.04,F,F+.38,-.85,-.5,'hall',0x2e3336)}
 b.finish(scene,{reach:420})
 return base
}
