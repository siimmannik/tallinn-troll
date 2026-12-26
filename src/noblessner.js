// Noblessner: the marina in the old submarine yard, its quay with long benches, the five houses with stepping balconies
// beside the meadow (Vesilennuki 16 to 24) and the shingled barrels of Iglupark by the water. The brick halls are on the
// city's photographed sheets. Plans are from OpenStreetMap, piers and boats from the aerial photo, looks from photographs.
import {Shore,near,facing,side,pairs,shade,part,felled} from './rannik.js'
import {height} from './relief.js'
import {lite} from './lite.js'
const plans=[[675.8,2232.1,650.4,2191.7,666,2182,691.4,2222.3],[706.2,2211.9,680.9,2172.3,696.3,2162.4,721.6,2202.1],[744.2,2188.1,718.7,2148.1,734,2138.4,759.5,2178.4],[773.9,2168.5,749.1,2128.9,764.4,2119.4,789.2,2159],[801.4,2144.4,779.2,2110,792.4,2101.2,802.8,2099.1,811.2,2138.6]].map(pairs)
// A point in each of the mapped boxes these houses stand in for (majad.js).
export const built=plans.map(q=>[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/q.length))
// Middle, direction and length of each barrel.
const barrels=[[719.3,2306.7,-0.28,9.6],[713.2,2297.6,-0.57,9.6],[729.6,2298.9,-0.81,9.6],[724.2,2290.3,-0.57,9.6],[741.4,2292.9,-0.28,9.6],[735.3,2283.8,-0.57,9.6],[751.6,2285.0,-0.81,9.6],[746.2,2276.4,-0.57,9.6],[763.2,2279.0,-0.28,9.6],[757.1,2269.9,-0.57,9.6],[776.6,2267.7,0.02,7.3],[788.8,2286.9,0.02,7.3],[782.8,2277.3,-1.04,7.3],[795.1,2296.4,-1.04,7.3],[786.5,2255.9,-0.53,7.3],[784.7,2247.3,-0.53,7.3],[799.3,2254.2,-0.53,7.3],[806.9,2249.7,-0.53,7.3],[813.7,2244.9,-0.53,7.3],[820.3,2237.6,-0.53,7.3],[827.6,2233.0,-0.53,7.3],[803.7,2256.5,0,2.4],[811.7,2252.6,0,2.4],[818.1,2247.0,0,2.4],[824.8,2241.0,0,2.4],[831.5,2235.1,0,2.4],[792.2,2242.3,-0.57,8.8],[813.1,2226.8,-0.53,7.3],[799.6,2237.4,-0.57,8.8]]
// Six storeys: bands of pale concrete, between them red boards and windows, the top one of glass and set back. At the end
// towards the sea the balconies hang out by turns, held by leaning columns.
function house(b,q,k){
 const base=Math.min(...q.map(p=>height(...p))),H=3.15,PALE=0xddd6c6,RED=[0x6a4038,0x5f3a34,0x724539][k%3],n=q.length,c=[0,1].map(i=>q.reduce((a,p)=>a+p[i],0)/n),z=s=>base+s*H,lit=()=>{const r=b.r();return r<.17?1:r<.28?2:0}
 q.forEach((p,i)=>{
  const f=side(p,q[(i+1)%n]),m=Math.max(2,Math.round(f.l/1.9)),w=f.l/m,sea=i===n-1
  for(let s=0;s<5;s++){const g=!s
   for(let j=0;j<m;j++){const r=b.r(),t=g?r<.75:(j+s)%3!==0&&r<.9;b.face([f(j*w,z(s)-(g?1:0),t?-.12:0),f((j+1)*w,z(s)-(g?1:0),t?-.12:0),f((j+1)*w,z(s+1)-.55,t?-.12:0),f(j*w,z(s+1)-.55,t?-.12:0)],t?part('klaas',(j%4)/4,(j%4+1)/4,.04,.96,g&&r<.3?3:lit()):0,t?0xe3e8e8:j%2?RED:shade(RED,1.16))}
   for(const [z0,z1,o] of [[z(s+1)-.6,z(s+1)+.25,.28]]){b.face([f(-o,z0,o),f(f.l+o,z0,o),f(f.l+o,z1,o),f(-o,z1,o)],0,PALE);b.face([f(-o,z1,o),f(f.l+o,z1,o),f(f.l,z1,-.3),f(0,z1,-.3)],0,PALE);b.face([f(0,z0,-.3),f(f.l,z0,-.3),f(f.l+o,z0,o),f(-o,z0,o)],0,shade(PALE,.75))}
  }
  // Glass rail along the roof terrace, and the upper storey behind it.
  b.face([f(0,z(5)+.25,.2),f(f.l,z(5)+.25,.2),f(f.l,z(5)+1.2,.2),f(0,z(5)+1.2,.2)],0,0x9fb9b8)
  if(sea)for(let s=1;s<6;s++)for(const u of [[1.2,6.4],[8.2,13.2],[13.6,17.6]]){if((s*2+u[0]|0)%3===0&&s<5||u[1]>f.l)continue;const d=5.6-Math.abs(s-2.2)*.9+((s+u[0]|0)%2)*1.1,y=z(s);for(const Q of [[[u[0],y-.35,0],[u[0],y-.35,d],[u[0],y+.2,d],[u[0],y+.2,0]],[[u[1],y-.35,d],[u[1],y-.35,0],[u[1],y+.2,0],[u[1],y+.2,d]],[[u[0],y-.35,d],[u[1],y-.35,d],[u[1],y+.2,d],[u[0],y+.2,d]]])b.face(Q.map(v=>f(...v)),0,PALE);for(const h of [-.35,.2])b.face([f(u[0],y+h,0),f(u[1],y+h,0),f(u[1],y+h,d),f(u[0],y+h,d)],0,h<0?0xb08a5e:shade(PALE,.85));for(const Q of [[u[0],0,u[0],d],[u[0],d,u[1],d],[u[1],d,u[1],0]])b.face([f(Q[0],y+.2,Q[1]),f(Q[2],y+.2,Q[3]),f(Q[2],y+1.25,Q[3]),f(Q[0],y+1.25,Q[1])],0,0x8fb3b0);if(s<3)b.beam(f(u[0]+1,z(0)-.6,d*.45),f(u[0]+2.2,y-.3,d*.82),.17,0xc9c5ba,6)}
 })
 const inner=q.map(p=>p.map((v,i)=>v+(c[i]-v)*(i?.13:.13)));inner.forEach((p,i)=>{const f=side(p,inner[(i+1)%n]);b.sheet(f(0,z(5),0),f(f.l,z(5),0),f(f.l,z(6)-.2,0),f(0,z(6)-.2,0),'klaas',0xd9dedd,4,3,lit);b.face([f(-.7,z(6)-.2,.7),f(f.l+.7,z(6)-.2,.7),f(f.l+.7,z(6)+.15,.7),f(-.7,z(6)+.15,.7)],0,PALE)})
 b.lid(q,z(5)+.22,0xa9a69d);b.lid(inner.map(p=>p.map((v,i)=>v+(v-c[i])*.05)),z(6)+.14,0x8f9190)
}
// A barrel of grey shingles with a round window or a door of glass in its ends.
function barrel(b,[x,y,a,L]){
 const at=facing(x,y,a),z=height(x,y)+.35,ends=[[-.5,.72],[-.42,.94],[-.3,1],[.3,1],[.42,.94],[.5,.72]],arc=[[1.02,.02],[1.3,.8],[1.12,1.7],[.55,2.35],[-.55,2.35],[-1.12,1.7],[-1.3,.8],[-1.02,.02]],P=([f,k],[r,h])=>{const [e,n]=at(f*L,r*k);return [e,z+1.2+(h-1.2)*k,n]}
 if(L<3){b.post(x,y,[[z-.3,1.15],[z+1.6,1.2],[z+2.2,.8],[z+2.3,.05]],0x6f6a61,10);return}
 for(let i=0;i<5;i++)for(let j=0;j<7;j++)b.face([P(ends[i],arc[j]),P(ends[i+1],arc[j]),P(ends[i+1],arc[j+1]),P(ends[i],arc[j+1])],part('laud',i/5,(i+1)/5,j/7,(j+1)/7),0x8d979f)
 for(const i of [0,5]){const c=P(ends[i],[0,1.2]);for(let j=0;j<7;j++)b.face([c,P(ends[i],arc[j]),P(ends[i],arc[j+1]),c],0,0x4e463d);const e=[ends[i][0]*1.004,.74];b.face([P(e,[-.8,.4]),P(e,[.8,.4]),P(e,[.8,2]),P(e,[-.8,2])],part('klaas',0,.5,0,1,b.r()<.4?1:0),0xffffff)}
}
export function noblessner(scene){
 if(!near(620,2190,560))return
 // The meadow over the old slipway and the quays are bare in the aerial photo.
 felled((x,y)=>x>640&&x<830&&y>2175&&y<2340&&(x-650)*.85+(y-2232)*.53>-8)
 const b=new Shore(0,71),g=new Shore(0,72),sea=.75,z=sea+.65;g.rise=0;plans.forEach((q,k)=>house(b,q,k));for(const l of barrels)barrel(b,l)
 // Piers go out from the quay to the north-west, with boats on both sides.
 let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647,row=(l,from,gap,miss)=>{const o=[];for(const s of [1,-1])for(let f=from;f<l-4;f+=gap)if(r()>(lite?.6:miss))o.push([f+r()*.7,s,7.5+r()*4.5,r()<.16?'m':'y']);return o}
 for(const [A,B,gap,miss] of [[[668.5,2273],[585,2326],4.7,.38],[[626.7,2233],[556.7,2278],4.9,.42],[[590.4,2190],[536.5,2223],4.4,.3],[[570,2160],[527,2189],4.6,.35],[[770,2332],[706.7,2373],4.9,.4]])b.jetty(A,B,2.4,z,row(Math.hypot(B[0]-A[0],B[1]-A[1]),6,gap,miss))
 b.jetty([688,2310],[641.7,2340],4,z+.1);for(let i=0;i<5;i++){const f=i/4,x=688-46.3*f,y=2310+30*f;b.jetty([x-1,y-1.6],[x-5.8,y-9],.9,z-.05)}
 // A long pier of planks and the rusty frames of the old slipways beside it.
 b.jetty([753,2298],[800,2377],4.6,z+.7);b.jetty([787,2280],[813,2327],5,z+.3);for(const [A,B] of [[[771.7,2285],[825,2370]],[[796.7,2268],[856.7,2363]]])for(const s of [-1.2,1.2]){const m=(t,h)=>[A[0]+(B[0]-A[0])*t+s*.85,h,A[1]+(B[1]-A[1])*t-s*.53];b.beam(m(0,2.3),m(1,1.9),.22,0x6e4630,4);for(let i=0;i<9;i++)b.beam(m(i/8,.2),m(i/8,2.2),.16,0x5e3c2b,4)}
 // Two grey ships along the old mole.
 b.cutter(facing(546.5,2337,1.06),36,sea,0xe2e5e4);b.cutter(facing(568,2380,1.06),42,sea,0xa8b1b5)
 // The quay: a paved strip, benches as long as a bus, lamps, planters with bushes, and people.
 const strip=(A,B,w,t,ink,h)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[1]-A[1])/l,(A[0]-B[0])/l];g.sheet([A[0],h,A[1]],[B[0],h,B[1]],[B[0]+u[0]*w,h,B[1]+u[1]*w],[A[0]+u[0]*w,h,A[1]+u[1]*w],t,ink,5)}
 strip([558,2141],[622.5,2233.5],11,'plaat',0xc9bfb4,.17);strip([640,2228.5],[702,2325],11,'plaat',0xd8d3c8,.17);strip([557.6,2141.3],[622,2233.8],.5,'betoon',0xe3dfd4,.2);strip([639.4,2228.9],[701.5,2325.4],.5,'betoon',0xe3dfd4,.2)
 for(const [A,B,m] of [[[559,2141],[623,2232.5],6],[[641,2229],[702,2323],6]]){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),at=facing(...A,a);for(let i=0;i<m;i++){const f=8+i*(l-16)/(m-1),q=(d,r=0)=>at(f+d,1.6+r),[x,y]=q(0),h=height(x,y)+.17;b.crate(q,-5,5,h+.32,h+.5,-.4,.4,0xa8794c,'laud',3,.5);for(const d of [-4,0,4])b.crate(q,d-.2,d+.2,h,h+.32,-.3,.3,0x8f8d86);const [u,v]=at(f+7,9.5);b.lantern(u,v,height(u,v)+.1,5.2,0x2e3234)
   const [e,n]=at(f+3,10.4),k=height(e,n)+.15;b.post(e,n,[[k,.45],[k+.5,.72],[k+.8,.66]],0x8a5438,9);b.post(e,n,[[k+.8,.35],[k+1.5,.7],[k+2.1,.4],[k+2.3,.05]],i%2?0x5d7a3e:0x7a8f55,7);if(i%2)b.person(...q(1),h+.5,a+Math.PI/2,i+3,true);if(i%3===1)b.person(...q(1.8),h+.5,a+Math.PI/2,i+4,true)}}
 for(const [i,[x,y,a]] of [[576,2156,1],[577,2156.6,1.1],[601,2189,4.1],[612,2211,.9],[655,2241,1],[656,2241.4,1],[672,2266,4.2],[690,2292,1.1],[630,2222,0],[631,2222.8,3.6],[565,2138,2],[720,2290,.4],[770,2268,2.6],[771,2268.8,-1]].entries())b.person(x,y,height(x,y)+.17,a,i)
 // The bronze propeller on the quay. Its spot is judged from photographs.
 {const at=facing(551,2131,1),h=height(551,2131)+.15,P=(f,y,r)=>{const [e,n]=at(f,r);return [e,h+3.4+y,n]},INK=0x8f8456;b.beam(P(-.5,-3.4,0),P(-.3,0,0),.3,0x4d5251,8);b.beam(P(-.55,0,0),P(.5,0,0),.62,INK,12,.5);for(let i=0;i<4;i++){const a=.5+i*1.5708,rib=[[.45,-.18,.25],[1.3,-.42,.6],[2.3,-.2,1.05],[3,.35,1],[3.4,1,.35]].map(([d,o,w])=>[a+o/d*.9,d,w]);for(let j=0;j<4;j++){const v=([t,d,w],s)=>P(s*w*.32,Math.sin(t+s*w/d*.8)*d,Math.cos(t+s*w/d*.8)*d);b.face([v(rib[j],-1),v(rib[j],1),v(rib[j+1],1),v(rib[j+1],-1)],0,shade(INK,.92+j*.05))}}}
 b.done(scene,900);g.done(scene,500,false)
}
