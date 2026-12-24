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
const viru=[[2053,318],[2086,318],[2084,412],[2071,428.6],[2058.8,429.4],[2051.8,428.4],[2046,424],[2045,416],[2053,408]]
// Tram 2 goes below the stairs of Linnahall: a passage 56 m long. `flight` turns metres east and north of the foot of the stairs
// into places on the map; the open part lies between `wall` and the building.
const linnahall=town==='T2',flight=(a,n)=>[1917.5+a*.9978-n*.067,1296+n*.9978+a*.067],WIDE=28,wall=25.4,END=51.6
const hall=linnahall?[flight(-WIDE,wall),flight(WIDE,wall),flight(WIDE,END),flight(-WIDE,END)]:viru
const lane=outward?main:opp,here=town==='34'||linnahall,within=(l,x,y)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>y!==l[j][1]>y&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])on=!on;return on}
const mid=linnahall?flight(0,39):[2067,376],wide=hall.map(([x,y])=>{const d=Math.hypot(x-mid[0],y-mid[1]),k=1+.9/d;return [mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]})
// How far a place is from the deck, for the outside camera (headroom in street.js).
export const deck=(x,y)=>{if(!linnahall)return 99;const a=(x-1917.5)*.9978+(y-1296)*.067,n=(y-1296)*.9978-(x-1917.5)*.067;return Math.hypot(Math.max(0,Math.abs(a)-WIDE),Math.max(0,wall-n,n-END))}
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
 if(linnahall)return passage(scene)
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
// The stairs, the deck over the tracks, the cycleway and Rumbi street, and the pillars between them.
function passage(scene){
 const b=new Batch(true),base=height(...mid),TOP=6.9,LOW=5.85,stone=0xa39e92,dark=0x8b877d,p=(a,n,z)=>{const [x,y]=flight(a,n);return [x,z,y]},foot=(a,n)=>height(...flight(a,n))-base-.3;b.rise=1+base
 const flat=(a0,n0,a1,n1,z,mat,ink)=>b.quad(p(a0,n0,z),p(a1,n0,z),p(a1,n1,z),p(a0,n1,z),mat,[0,0,(a1-a0)/4,(n1-n0)/4],ink)
 const side=(a,n0,n1,z0,z1,m0=foot(a,n0),m1=foot(a,n1))=>a<0?b.quad(p(a,n1,m1),p(a,n0,m0),p(a,n0,z0),p(a,n1,z1),'beton',[0,0,(n1-n0)/3,1],dark):b.quad(p(a,n0,m0),p(a,n1,m1),p(a,n1,z1),p(a,n0,z0),'beton',[0,0,(n1-n0)/3,1],dark)
 // Three flights with a landing after each.
 let n=0,z=foot(0,0)+.3;const rise=(TOP-z)/33;for(let i=0;i<33;i++){const deep=i%11===10?1.9:.34;b.quad(p(-WIDE,n,z),p(WIDE,n,z),p(WIDE,n,z+rise),p(-WIDE,n,z+rise),'beton',[0,0,14,1],dark);z+=rise;flat(-WIDE,n,WIDE,n+deep,z,'beton',stone);for(const a of [-WIDE,WIDE])side(a,n,n+deep,z,z);n+=deep}
 for(let a=-WIDE;a<WIDE;a+=14)flat(a,n,a+14,END,TOP,'beton',stone)
 for(const a of [-WIDE,WIDE]){
  side(a,n,wall,TOP,TOP);side(a,wall,END,TOP,TOP,LOW,LOW)
  const s=Math.sign(a),i=a-s*.35;b.quad(...[p(i,n,TOP),p(i,END,TOP),p(i,END,TOP+.95),p(i,n,TOP+.95)],'beton',[0,0,9,1],stone);b.quad(...[p(i,END,TOP),p(i,n,TOP),p(i,n,TOP+.95),p(i,END,TOP+.95)],'beton',[0,0,9,1],stone);side(a,n,END,TOP+.95,TOP+.95,TOP,TOP);flat(Math.min(a,i),n,Math.max(a,i),END,TOP+.95,'beton',0xb5b0a4)
 }
 // Below: the wall on the south side, the ceiling with its beams, and two rows of pillars.
 for(let a=-WIDE;a<WIDE;a+=7){b.quad(p(a+7,wall,-.3),p(a,wall,-.3),p(a,wall,LOW),p(a+7,wall,LOW),'hall',[0,0,2,1],0x77736a)
  b.quad(p(a,END,LOW),p(a+7,END,LOW),p(a+7,wall,LOW),p(a,wall,LOW),'hall',[0,0,2,6],0x6f6b64)
  const [x,y]=flight(a+3.5,0);for(const r of [33.8,44.4]){const at=flight(a+3.5,r);b.post(...at,[[-.3,.36],[LOW,.36]],'hall',0x9b968b,12);fixed(...at)}
  for(const r of [29,39.5])b.quad(p(a+4.4,r+.12,LOW-.05),p(a+4.4,r-.12,LOW-.05),p(a+2.6,r-.12,LOW-.05),p(a+2.6,r+.12,LOW-.05),'hallituli',[0,0,1,1],0xfff6e2)}
 for(const a of [-18,0,18]){const [x,y]=flight(a,36);hanging.push([x,LOW-.1,-y,0])}
 b.finish(scene,{reach:420,cast:['beton']})
 return base
}
