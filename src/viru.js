// The bus terminal under Viru keskus, where lines 34 and 44 set out: a low hall with columns, lamps in the ceiling and a glazed
// waiting room. The photographed model knows the building only from above, as a block that stands on the ground, so
// whatever of it hangs lower than the ceiling is cut away here.
import {main,opp,outward,town} from './road.js'
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {crossingFace} from './city.js'
import {height} from './relief.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {flight,WIDE,wall,END} from './linnahall.js'
// The floor lies 1.4 m below Narva maantee (tools/viru.py): the ceiling has to clear a bus halfway up the way out.
export const HIGH=5.2
// The hall seen from above. Sides 5 to 8 are the way out to Narva maantee, along the round front of the building.
// The back wall stands where the building ends towards Gonsiori tänav (BACK).
const BACK=301,viru=[[2053,BACK],[2086,BACK],[2084,412],[2071,428.6],[2057.2,429.4],[2057.2,430.3],[2052.8,429.7],[2049.9,428.2],[2047.1,426],[2045.2,423.8],[2044.4,421],[2045,416],[2053,408]],out=i=>i>4&&i<9
// What is cut out of the building: the hall, and its front as far as the wall of the tower, which stays whole.
const gap=[[2052.1,BACK-1],[2087,BACK-1],[2085,412.4],[2071.4,429.3],[2057.3,429.4],[2057.3,430.7],[2052.6,430.1],[2049.5,428.6],[2046.6,426.3],[2045,424.2],[2045.7,423.4],[2045,421],[2045.3,415.6],[2052.1,407.4]]
// Tram 2 goes below the stairs of Linnahall: a passage 56 m long, drawn in linnahall.js.
const linnahall=town==='T2'
const hall=linnahall?[flight(-WIDE,wall),flight(WIDE,wall),flight(WIDE,END),flight(-WIDE,END)]:viru
const lane=outward?main:opp,here=town==='34'||town==='44'||linnahall,within=(l,x,y)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>y!==l[j][1]>y&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])on=!on;return on}
// Line 42 passes below the gallery between Viru keskus and Kaubamaja over Gonsiori tänav, the only line that does. The model of the
// town stands its walls on the street: what hangs lower than CLEAR over the roadway is cut away. The height is a guess.
const CLEAR=5.1,gallery=town==='42'?[[2061.4,262.8],[2091.6,264.6],[2089,299.1],[2059,296.7]]:null,under42=[[2057.5,265.3],[2093,265.3],[2093,295.2],[2057.5,295.2]]
// The stop at the airport lies under a canopy of concrete, which the photographed models lack: its outline from the aerial photo.
const airport=town==='T2'||town==='T4',canopy=[[4467,-1638.5],[4526,-1642.1],[4523.6,-1657.7],[4485.3,-1657.1],[4481.3,-1660],[4472.8,-1665.2],[4471.1,-1664.4],[4471.1,-1645.6]]
const mid=linnahall?flight(0,39):[2067,376],wide=hall.map(([x,y])=>{const d=Math.hypot(x-mid[0],y-mid[1]),k=1+.9/d;return [mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]})
// How far a place is from the deck, for the outside camera (headroom in street.js).
export const deck=(x,y)=>{if(gallery)return Math.hypot(Math.max(2059-x,0,x-2091.6),Math.max(262-y,0,y-299));if(!linnahall)return 99;const a=(x-1917.5)*.9978+(y-1296)*.067,n=(y-1296)*.9978-(x-1917.5)*.067;return Math.hypot(Math.max(0,Math.abs(a)-WIDE),Math.max(0,wall-n,n-END))}
const halls=[...(here?[wide]:[]),...(airport?[canopy]:[]),...(gallery?[gallery]:[])]
// While the bus is in the terminal, the outside camera does not go back through its wall.
export const indoors=(bus,at)=>{if((town==='34'||town==='44')&&within(viru,bus.x,bus.y))at.z=Math.min(at.z,-BACK-.8)}
export const roofed=(x,y)=>halls.some(l=>within(l,x,y))
// The same for a vertex shader: no rain or snow falls at `p` in the hall.
const inside=l=>'{bool on=false;'+l.map(([x,y],i)=>{const [u,v]=l.at(i-1),g=n=>n.toFixed(2);return `if((${g(y)}>-p.z)!=(${g(v)}>-p.z)&&p.x<${g((u-x)/(v-y||1e-6))}*(-p.z-(${g(y)}))+${g(x)})on=!on;`}).join('')+'if(on)fade=0.;}'
export const dryInside=halls.map(inside).join('')
// And for the ground in a fragment shader: `open` is nought under the roof, where the floor stays dry and free of snow.
// The box round the hall is looked at first, for the shader runs along the whole line.
const boxed=l=>{const [[a,c],[d,e]]=[0,1].map(k=>l.map(p=>p[k])).map(l=>[Math.min(...l),Math.max(...l)].map(v=>v.toFixed(1)));return `if(vPlace.x>${a}&&vPlace.x<${c}&&-vPlace.z>${d}&&-vPlace.z<${e}){vec3 p=vPlace;float fade=1.;${inside(l)}open=min(open,fade);}\n`}
export const underRoof=code=>halls.length&&code?'float open=1.;'+halls.map(boxed).join('')+code.replace(/\b(snow|slush|wet)\b/g,'($1*open)'):code
// Cuts the hall out of a sheet of houses: triangles that reach into it are split small, and what lies in it is left out.
export function hollow(pos,uv,rise){
 const hole=gallery?under42:gap,top=gallery?height(2075,280)+CLEAR:height(...mid)+HIGH+1.05,[w,e,a,z]=gallery?[2056,2094,264,296]:[2044,2088,BACK-2,431];let any=false
 const at=(i,k)=>[pos[i*3],pos[i*3+1],pos[i*3+2],uv[i*2],uv[i*2+1]][k],P=[],U=[],R=[]
 const half=(a,b)=>a.map((v,i)=>(v+b[i])/2),put=(t,r)=>{for(const v of t){P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);R.push(r)}}
 const split=(t,r,n)=>{
  const x0=Math.min(...t.map(v=>v[0])),x1=Math.max(...t.map(v=>v[0])),y0=Math.min(...t.map(v=>-v[2])),y1=Math.max(...t.map(v=>-v[2])),low=Math.min(...t.map(v=>v[1]))+r-1
  if(x1<w||x0>e||y1<a||y0>z||low>top)return put(t,r)
  const l=[0,1,2].map(i=>Math.hypot(...[0,1,2].map(k=>t[i][k]-t[(i+1)%3][k]))),i=l.indexOf(Math.max(...l))
  if(l[i]<.7||n>14){const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3);if(!(within(hole,c[0],-c[2])&&c[1]+r-1<top))put(t,r);return}
  const m=half(t[i],t[(i+1)%3]);split([t[i],m,t[(i+2)%3]],r,n+1);split([m,t[(i+1)%3],t[(i+2)%3]],r,n+1)
 }
 for(let i=0;i<rise.length;i+=3){const c=[0,1,2].map(k=>[0,1,2,3,4].map(q=>at(i+k,q)));if(c.some(v=>v[0]>2030&&v[0]<2110&&-v[2]>255&&-v[2]<445))any=true;split(c,rise[i],0)}
 return any?[new Float32Array(P),new Uint16Array(U),new Float32Array(R)]:null
}
export function terminal(scene){
 if(airport)shelter(scene)
 if(gallery)passage(scene)
 if(!here||linnahall)return
 // No snow lies under a roof.
 const m=mats.hall,was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replaceAll('top*snow','0.*snow')};m.customProgramCacheKey=()=>'hall'
 const b=new Batch(true),base=height(...mid),F=.17,n=hall.length;b.rise=1+base
 const wall=(p,q,z0,z1,mat,ink)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(1,Math.round(l/6));for(let i=0;i<k;i++){const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],a=m(i/k),c=m((i+1)/k);b.quad([a[0],z0,a[1]],[c[0],z0,c[1]],[c[0],z1,c[1]],[a[0],z1,a[1]],mat,[0,0,1,1],ink)}}
 // All sides but the way out; the one towards the waiting room is glass above a low plinth.
 for(let i=0;i<n;i++){
  const p=hall[i],q=hall[(i+1)%n];if(!linnahall&&out(i)){wall(p,q,HIGH-.5,HIGH+.3,'hall',0x8d9194);const u=v=>[v[0]+(i===5&&v===p?0:-.35),v[1]+.42];wall(u(p),u(q),HIGH-.5,HIGH+1.75,'hall',0x3d4850);continue}
  if(i===1){wall(p,q,0,.7,'hall',0x4a5053);wall(p,q,.7,3.3,'valgusklaas',0x8fa3a8);wall(p,q,3.3,HIGH,'hall',0x6c7275);for(let y=BACK+2;y<412;y+=3)b.beam([p[0]+(q[0]-p[0])*(y-BACK)/(412-BACK)-.05,.6,y],[p[0]+(q[0]-p[0])*(y-BACK)/(412-BACK)-.05,3.4,y],.05,'hall',0x2f3436,4)}
  else{wall(p,q,0,1.1,'hall',0x5a6063);wall(p,q,1.1,HIGH,'hall',i===0?0x33383a:0xa7aaa8)}
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let d=0;d<l;d+=1.5)fixed(p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l)
 }
 // The floor on both sides of the lane, and the ceiling with its beams and rows of lamps.
 const side=(d,from,to)=>{const l=[];for(let s=from;s<=to;s+=3)l.push(...lane.at(s,d*(lane.halfAt(s)+.32)));return l}
 // The floor climbs with the lane towards the way out, so it lies on the ground, unlike the walls.
 const g=new Batch();g.flat([[...side(1,9,139),2057.4,429.3,2071,428.4,2084,412,2086,BACK]],F,'hall',3,0x9d9f9c);g.flat([[...side(-1,9,136),2046.4,424.6,2045,416,2053,408,2053,BACK]],F,'hall',3,0x85888a);g.finish(scene,{reach:420})
 b.flat([hall.flat()],HIGH,'hall',4,0x7d8284)
 for(let y=306.2;y<424;y+=8.4){const e=y<410?2053.2:2047,w=y<412?2084.4:2074;b.box((f,r)=>[f,y+r],e,w,HIGH-.42,HIGH,-.22,.22,'hall',0x6d7274)}
 for(const x of [2057.5,2064,2069.2,2078.6,2082])for(let y=310.2;y<(x>2077?408:420);y+=8.4)b.box((f,r)=>[x+r,y+f],-1.5,1.5,HIGH-.14,HIGH-.06,-.11,.11,'hallituli',0xfff6e2)
 for(let y=304;y<425;y+=26)hanging.push([y<415?2070:2064,HIGH-.1,-y,0])
 // Columns stand along both edges of the platforms, with a yellow band at the height of a bumper.
 for(let s=17.2;s<119;s+=8.4)for(const d of [1,-1]){const [x,y]=lane.at(s,d*(lane.halfAt(s)+(d>0?2.9:1.5)));if(!within(hall,x,y))continue;b.post(x,y,[[0,.3],[HIGH,.3]],'hall',0xc7c8c4,14);b.post(x,y,[[.5,.315],[1.1,.315]],'hall',0xd9a92c,14);fixed(x,y)}
 // Benches by the glass and the number of the platform over the kerb.
 for(let y=312;y<400;y+=11){const x=2084.6-(y-BACK)*.018;b.box((f,r)=>[x+r,y+f],-1.1,1.1,F+.38,F+.44,-.9,-.45,'hall',0x8a6a4a);for(const f of [-.9,.9])b.box((g,r)=>[x+r,y+f+g],-.04,.04,F,F+.38,-.85,-.5,'hall',0x2e3336)}
 b.finish(scene,{reach:420})
 return base
}
// The underside of the gallery over Gonsiori tänav: panels, beams, lamps, a dark edge on both faces and a pier at each corner.
function passage(scene){
 const b=new Batch(true),base=height(2075,280),[A,B,C,D]=gallery,at=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];b.rise=1+base
 b.flat([gallery.flat()],CLEAR-.06,'hall',4,0x8d9294)
 for(const [p,q,o] of [[A,D,-.12],[B,C,.12]])for(let i=0;i<6;i++){const u=at(p,q,i/6),v=at(p,q,(i+1)/6);b.quad([u[0]+o,CLEAR-.4,u[1]],[v[0]+o,CLEAR-.4,v[1]],[v[0]+o,CLEAR+.75,v[1]],[u[0]+o,CLEAR+.75,u[1]],'hall',[0,0,1,1],0x3d4850);b.quad([u[0]-o,CLEAR-.4,u[1]],[v[0]-o,CLEAR-.4,v[1]],[v[0]-o,CLEAR,v[1]],[u[0]-o,CLEAR,u[1]],'hall',[0,0,1,1],0x3d4850)}
 for(let i=1;i<5;i++){const u=at(A,B,i/5),v=at(D,C,i/5);b.beam([u[0],CLEAR-.2,u[1]],[v[0],CLEAR-.2,v[1]],.2,'hall',0x6d7274,4)}
 for(const t of [.1,.3,.5,.7,.9])for(const k of [.18,.42,.66,.88]){const [x,y]=at(at(A,B,t),at(D,C,t),k);b.box((f,r)=>[x+f,y+r],-.8,.8,CLEAR-.14,CLEAR-.07,-.11,.11,'hallituli',0xfff6e2)}
 for(const k of [.3,.7]){const [x,y]=at(at(A,B,.5),at(D,C,.5),k);hanging.push([x,CLEAR-.1,-y,0])}
 for(const [[x,y],o] of [[at(A,D,.07),.1],[at(B,C,.035),-.1],[at(C,B,.09),-.1],[at(D,A,.045),.1]]){b.box((f,r)=>[x+o+f,y+r],-.45,.45,-.6,CLEAR,-.6,.6,'hall',0x8a8f90);fixed(x,y)}
 b.finish(scene,{reach:420})
}
// The canopy at the airport: a slab on round columns, the lane beside the rails, and an island with benches between it and the
// road of the buses. Measured off a photograph by the gauge of the rails; the spacing of the columns is a guess.
function shelter(scene){
 const base=height(4497,-1650),b=new Batch(true),g=new Batch(),CEIL=6.15,TOP=6.95,track=x=>-1652.9-(x-4470)*.0135,P=(x,o,h)=>[x,h,track(x)+o]
 const L=(name,p)=>mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...p}),{name})
 // Raw concrete from below: panels of 2.5 by 1.25 m, streaked, with the joints of the boards.
 const under=canvas(1024,1024,(c,w,h)=>{const r=rand(131);c.fillStyle='#a9a096';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<2;i++){c.fillStyle=r()<.5?'rgba(80,70,62,'+r()*.09+')':'rgba(222,212,198,'+r()*.1+')';c.fillRect(i*512,j*256,512,256)}for(let i=0;i<46;i++){const x=r()*w,y=r()*h,q=40+r()*150,g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,r()<.55?'rgba(76,66,58,.17)':'rgba(232,224,212,.15)');g.addColorStop(1,'rgba(150,140,130,0)');c.save();c.translate(x,y);c.scale(1.6,.6);c.fillStyle=g;c.fillRect(-q,-q,2*q,2*q);c.restore()}for(let i=0;i<9000;i++){c.fillStyle=r()<.5?'rgba(60,52,46,.10)':'rgba(236,228,216,.09)';c.fillRect(r()*w,r()*h,1+r()*5,1+r()*2)}c.fillStyle='rgba(52,46,42,.75)';for(let j=0;j<4;j++)c.fillRect(0,j*256,w,3);for(const x of [0,512])c.fillRect(x,0,3,h)})
 L('lagi',{map:under,emissive:0xffffff,emissiveMap:under,emissiveIntensity:.16});L('ylekaik',{map:crossingFace(),emissive:0x222222}).userData.glow=.12
 b.rise=1+base
 const ring=canopy.flat();b.flat([ring],CEIL,'lagi',5);b.flat([ring],TOP,'beton',4,0x8e9295)
 canopy.forEach((p,i)=>{const q=canopy[(i+1)%canopy.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);b.quad([p[0],CEIL,p[1]],[q[0],CEIL,q[1]],[q[0],TOP,q[1]],[p[0],TOP,p[1]],'beton',[0,0,l/3,1],0xb7b2a8)})
 for(let x=4481.3;x<4523;x+=10)b.quad([x-.12,TOP+.03,-1657],[x+.12,TOP+.03,-1657],[x+.12,TOP+.03,-1641.6],[x-.12,TOP+.03,-1641.6],'beton',[0,0,1,1],0x5c6063)
 const pillar=(x,y)=>{b.post(x,y,[[-.3,.27],[CEIL,.27]],'hall',0xcfd1cf,18);b.post(x,y,[[4.35,.27],[4.35,.36],[4.43,.36],[4.43,.27]],'hall',0x8d9294,18);b.post(x,y,[[5.6,.27],[5.6,.31],[5.85,.31],[5.85,.27]],'hall',0x8d9294,18);fixed(x,y)}
 for(let i=0;i<10;i++){const x=4475.5+i*5;pillar(x,track(x)+4.5);if(i%2===0)pillar(x+1,-1642.1)
  // The wire hangs from a rope between a column and the wall of the building.
  if(i%2===0){const w=-1657.5;b.beam([x,5.74,track(x)+4.4],[x,5.74,w],.011,'hall',0x24282a,3);b.beam([x,5.74,track(x)-1.1],[x,5.74,track(x)-.8],.035,'hall',0x3a2f2a,6);b.beam([x,5.74,track(x)+.8],[x,5.74,track(x)+1.1],.035,'hall',0x3a2f2a,6);b.beam([x,5.74,track(x)],[x,5.56,track(x)],.012,'hall',0x24282a,3)}
  for(const o of [-2.9,2.6,7.4])if(i%2)b.quad([x-.9,CEIL-.03,track(x)+o-.1],[x+.9,CEIL-.03,track(x)+o-.1],[x+.9,CEIL-.03,track(x)+o+.1],[x-.9,CEIL-.03,track(x)+o+.1],'hallituli',[0,0,1,1],0xfff6e2)}
 for(const x of [4478,4494,4510])hanging.push([x,CEIL-.1,-(track(x)+1.5),0])
 // Benches back to back with the road, and the signs of the crossing at the end of the island.
 for(const x of [4483,4486.2,4498,4501.2,4513]){const at=(f,r)=>[x+f,track(x)+4.95+r];b.box(at,-1.2,1.2,.3+.38,.3+.46,-.28,.24,'hall',0x7b5b3e);b.box(at,-1.2,1.2,.3+.5,.3+.92,.24,.3,'hall',0x7b5b3e);for(const f of [-1.25,1.17])b.box(at,f,f+.08,.25,.3+.95,-.32,.34,'hall',0x1e454b)}
 for(const [x,o] of [[4476.8,3.95],[4478.2,5]]){const y=track(x)+o;b.post(x,y,[[.2,.03],[2.95,.03]],'hall',0x9aa1a5,8);for(const [d,u,v] of [[-.04,1,0],[.04,0,1]])b.quad([x+d,2.25,y+.33],[x+d,2.25,y-.33],[x+d,2.91,y-.33],[x+d,2.91,y+.33],'ylekaik',[u,0,v,1])}
 b.finish(scene,{reach:700,cast:['beton','hall']})
 // The ground: the lane as dark as the track, and the island with its kerb.
 const strip=(x0,x1,o0,o1,h0,h1,mat,U,V,ink=0xffffff)=>{for(let x=x0;x<x1;x+=3){const e=Math.min(x1,x+3),f=o=>typeof o==='function'?o:()=>o,q=f(o0),p=f(o1);g.quad(P(x,q(x),h0),P(e,q(e),h0),P(e,p(e),h1),P(x,p(x),h1),mat,mat==='punakivi'?[0,x/1.6,(p(x)-q(x))/1.6,e/1.6]:[q(x)/U,x/V,p(x)/U,e/V],ink)}}
 const W=4474,E=4523,road=x=>-1647.62-track(x)
 strip(W,E,1.38,3.62,.156,.156,'tumeplaat',3.2,6);for(const [x0,x1] of [[4463.5,W],[E,4529]])strip(x0,x1,1.38,road,.156,.156,'tumeplaat',3.2,6)
 strip(W,E,3.6,3.6,.1,.3,'graniit',1,1,0x8a8988);strip(W,E,3.6,3.8,.3,.3,'graniit',.2,1,0x9b9a98);strip(W,E,3.8,x=>road(x)-.2,.3,.3,'punakivi',1,1);strip(W,E,x=>road(x)-.2,road,.3,.3,'graniit',.2,1,0x9b9a98);strip(W,E,road,road,.3,0,'graniit',1,1,0x8a8988)
 for(const x of [W,E]){const q=[P(x,3.6,.1),P(x,road(x),.1),P(x,road(x),.3),P(x,3.6,.3)];g.quad(...(x===E?q:q.reverse()),'graniit',[0,0,1,2],0x8a8988)}
 g.finish(scene)
}
