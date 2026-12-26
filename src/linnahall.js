// Linnahall (1980) as one meets it from Mere puiestee: the two broad flights of steps with the recess between them, side walls
// of limestone, the paved deck that leads over the tracks and Rumbi street, its lamps and beds, and the arches over the hall.
// The city's photographed model has the great body of the building, but it begins only north of the tracks and its tops are bare.
// Places are from the aerial photo, heights from the city's building model; what is painted on the walls is made up.
import {city,town} from './road.js'
import {Batch} from './mesh.js'
import {height} from './relief.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {lite} from './lite.js'
import {Shore,near,side,shade,part} from './rannik.js'
// Metres to the right of the middle and away from the foot of the steps, looking north along the building.
export const flight=(a,n)=>[1917.5+a*.9978-n*.067,1296+n*.9978+a*.067]
// Half the width; the open passage under the deck lies between `wall` and `END`.
export const WIDE=28,wall=25.4,END=51.6
const DECK=10.32,LOW=9.25,RUN=6.7,REST=2.2,TOP=2*RUN+REST,WEST=[-26.9,-5.5],EAST=[3.8,26.9],GREY=0xd2cec3,PALE=0xcfcabd,DARK=0x8f8a7e
export function linnahall(scene){
 if(!near(1917,1290,620))return
 const foot=height(...flight(0,0)),b=new Shore(0,41),up=(DECK-foot)/2,P=(a,n,z)=>{const [x,y]=flight(a,n);return [x,z,y]},G=(a,n)=>height(...flight(a,n)),wallOf=(a0,n0,a1,n1)=>side(flight(a0,n0),flight(a1,n1))
 // The line of the steps: flight, landing, flight.
 const Z=n=>foot+up*(n<RUN?Math.max(0,n)/RUN:n<RUN+REST?1:Math.min(2,1+(n-RUN-REST)/RUN)),bends=[0,RUN,RUN+REST,TOP],plan=(a0,n0,a1,n1,z,t,ink,M=6)=>b.sheet(P(a0,n0,z),P(a1,n0,z),P(a1,n1,z),P(a0,n1,z),t,ink,M)
 const COUNT=lite?12:20
 for(const [a0,a1] of [WEST,EAST])for(let f=0;f<2;f++)for(let i=0;i<COUNT;i++){
  const n=f*(RUN+REST)+i*RUN/COUNT,z=foot+up*(f+i/COUNT),h=up/COUNT,deep=i===COUNT-1&&!f?RUN/COUNT+REST:RUN/COUNT,ink=[0xb0a998,0xa39c8b,0xb8b2a2][(i*5+f)%3]
  b.sheet(P(a0,n,z),P(a1,n,z),P(a1,n,z+h),P(a0,n,z+h),'betoon',shade(ink,.62),5.4,9);b.sheet(P(a0,n,z+h),P(a1,n,z+h),P(a1,n+deep,z+h),P(a0,n+deep,z+h),deep>1?'plaat':'betoon',ink,5.4,9)
 }
 // Side walls with a pale coping that goes up with the steps, on both sides and beside the recess.
 const cope=(a0,a1,n0,n1,over)=>{const c=[n0,...bends.filter(n=>n>n0&&n<n1),n1],y=n=>Z(n)+over;for(let i=0;i+1<c.length;i++)b.sheet(P(a0,c[i],y(c[i])),P(a1,c[i],y(c[i])),P(a1,c[i+1],y(c[i+1])),P(a0,c[i+1],y(c[i+1])),'betoon',PALE,3)}
 for(const s of [-1,1]){
  const a=s*WIDE,i=s*26.9,f=s<0?wallOf(a,wall,a,-.9):wallOf(a,-.9,a,wall),g=s<0?wallOf(i,-.9,i,TOP):wallOf(i,TOP,i,-.9),n=u=>s<0?wall-u:u-.9,m=u=>s<0?u-.9:TOP-u,at=(k,l)=>k.map(v=>l-v)
  b.wall(f,0,f.l,2,u=>Z(n(u))+.95,'paas',0xffffff,s<0?at(bends,wall):bends.map(v=>v+.9));b.wall(g,0,g.l,u=>Z(m(u))-.3,u=>Z(m(u))+.95,'paas',0xf0ece2,s<0?bends.map(v=>v+.9):at(bends,TOP));cope(Math.min(a,i),Math.max(a,i),-.9,wall,.95)
  b.face([P(a,-.9,2),P(i,-.9,2),P(i,-.9,Z(0)+.95),P(a,-.9,Z(0)+.95)],0,PALE)
  // Two steel doors under round arches in the western wall.
  if(s<0)for(const u of [9.2,14.6]){const z=G(a,wall-u)+.05,w=.95,R=[...Array(9)].map((_,k)=>[u-Math.cos(k*Math.PI/8)*w,z+1.75+Math.sin(k*Math.PI/8)*w]);b.sheet(f(u-w,z,.05),f(u+w,z,.05),f(u+w,z+1.75,.05),f(u-w,z+1.75,.05),'uks',0xffffff,3);for(let k=0;k<8;k++)b.face([f(u,z+1.75,.05),f(...R[k],.05),f(...R[k+1],.05),f(u,z+1.75,.05)],0,0x565f6b)
   for(let k=0;k<8;k++){const o=([x,y])=>[u+(x-u)*1.25,z+1.75+(y-z-1.75)*1.25];b.face([f(...R[k],.07),f(...o(R[k]),.07),f(...o(R[k+1]),.07),f(...R[k+1],.07)],0,0x7d7566)}}
 }
 for(const [i,o] of [[WEST[1],-4.5],[EAST[0],2.8]]){
  const s=o<0?1:-1,f=o<0?wallOf(o,-.6,o,TOP):wallOf(o,TOP,o,-.6),g=o<0?wallOf(i,TOP,i,-.6):wallOf(i,-.6,i,TOP),n=u=>s>0?u-.6:TOP-u,m=u=>s>0?TOP-u:u-.6
  b.wall(f,0,f.l,2.5,u=>Z(n(u))+.7,'betoon',0xd8d3c6,s>0?bends.map(v=>v+.6):bends.map(v=>TOP-v));b.wall(g,0,g.l,u=>Z(m(u))-.3,u=>Z(m(u))+.7,'betoon',0xd8d3c6,s>0?bends.map(v=>TOP-v):bends.map(v=>v+.6));cope(Math.min(i,o),Math.max(i,o),-.6,TOP,.7)
  b.face([P(i,-.6,2.5),P(o,-.6,2.5),P(o,-.6,Z(0)+.7),P(i,-.6,Z(0)+.7)],0,PALE)
 }
 // The recess: bare ground that climbs a little, and at its back a wall everyone has painted on, with a beam over it.
 b.sheet(P(-4.5,-.6,foot+.03),P(2.8,-.6,foot+.03),P(2.8,TOP-.6,foot+1),P(-4.5,TOP-.6,foot+1),'betoon',0x9a9080,3.7);{const f=wallOf(-4.5,TOP-.6,2.8,TOP-.6);b.wall(f,0,f.l,3.3,DECK-1.5,'spray',0xf4f1ea);b.crate((x,r)=>flight(x,TOP-.6-r),-4.5,2.8,DECK-1.5,DECK+.02,-.6,.5,0xc3bdaf,'betoon');b.crate((x,r)=>flight(x,TOP+.2+r),-5.5,3.8,DECK,DECK+.9,-.25,.25,PALE,'betoon')}
 // White handrails: three lines on each half, in two pieces.
 for(const [a0,a1] of [WEST,EAST])for(const k of [.25,.5,.75])for(const [n0,n1] of [[.2,RUN+.3],[RUN+REST-.3,TOP]]){const a=a0+(a1-a0)*k,ink=0xe4e2db,r=.045;for(const d of [-.35,.35]){b.beam(P(a+d,n0,Z(n0)+1),P(a+d,n1,Z(n1)+1),r,ink,3);for(const n of [n0,(n0+n1)/2,n1])b.beam(P(a+d,n,Z(n)),P(a+d,n,Z(n)+1),r,ink,3)}}
 // The deck, slab by slab, with paler bands along it, and its parapets.
 for(const [a0,a1,n0,n1] of [[-26.9,26.9,TOP,wall],[-26.9,26.9,wall,END],[-26.9,26.9,END,151.5]])plan(a0,n0,a1,n1,DECK,'plaat',GREY,6);for(const a of [-24.9,-16.5,-7.5,6.5,15.5,23.9])plan(a,TOP+.5,a+1.1,151,DECK+.02,'betoon',0xc9c4b7,6)
 for(const s of [-1,1]){const a=s*WIDE,i=s*26.9;b.crate((x,r)=>flight(x,r),Math.min(a,i),Math.max(a,i),DECK-.2,DECK+.95,wall,151.5,PALE,'paas',6,3)
  const f=s<0?wallOf(a-.04,END,a-.04,wall):wallOf(a+.04,wall,a+.04,END);b.wall(f,0,f.l,LOW,DECK+.02,'betoon',0xc3bdb0)}
 // The passage below it: the wall to the south, the ceiling with its lamps, two rows of round pillars.
 {const f=wallOf(WIDE,wall,-WIDE,wall);b.wall(f,0,f.l,2,LOW,'spray2',0xb5afa3);plan(-WIDE,wall,WIDE,END,LOW,'betoon',0x77736a,7)}
 for(let a=-24.5;a<WIDE;a+=7){for(const n of [33.8,44.4]){const at=flight(a,n);b.post(...at,[[1.5,.36],[LOW,.36]],0x9b968b,lite?8:12);if(town==='T2')fixed(...at)}}
 if(town==='T2'){const l=new Batch(true),base=height(...flight(0,39));l.rise=1;for(let a=-24.5;a<WIDE;a+=7)for(const n of [29,39.5])l.quad(P(a+.9,n+.12,LOW-.05),P(a+.9,n-.12,LOW-.05),P(a-.9,n-.12,LOW-.05),P(a-.9,n+.12,LOW-.05),'hallituli',[0,0,1,1],0xfff6e2);l.finish(scene,{reach:420});for(const a of [-18,0,18]){const [x,y]=flight(a,36);hanging.push([x,LOW-.1-base,-y,0])}}
 // Beds of worn concrete in a row down the middle, with turquoise lamp posts on both sides of them.
 for(let i=0;i<10;i++){const n=29.5+i*12.06,at=(x,r)=>flight(x-.5,n+r);b.crate(at,-3.7,3.7,DECK,DECK+.5,-2.9,2.9,i?0xb9b4a7:0xe3e0d8,'betoon');b.sheet(P(-3.9,n-2.6,DECK+.52),P(2.9,n-2.6,DECK+.52),P(2.9,n+2.6,DECK+.52),P(-3.9,n+2.6,DECK+.52),'puhas',i?0x7d7443:0x4f6a34,3)
  for(let k=0;k<4;k++)b.crate(at,-3.3+k*1.75,-2+k*1.75,DECK,DECK+.55,3.7,4.3,0x8f8a7e)
  for(const a of [-4.9,3.9]){const q=flight(a,n+5);b.post(...q,[[DECK,.2],[DECK+.5,.2],[DECK+.5,.12],[DECK+3.7,.11],[DECK+3.75,.19],[DECK+3.95,.19]],0x86c9c0,6);b.post(...q,[[DECK+3.95,.1],[DECK+4.07,.26],[DECK+4.25,.3],[DECK+4.43,.24],[DECK+4.53,.02]],0xf2f0ea,8)}}
 // Two wells with stairs that go down through the deck.
 for(const [a,n] of [[-18.2,53.5],[15.8,54.5]]){const at=(x,r)=>flight(a+x,n+r);b.face([[-4.4,-5],[4.4,-5],[4.4,5],[-4.4,5]].map(([x,r])=>P(a+x,n+r,DECK+.03)),0,0x3b3a36);for(const l of [[-5.2,-4.4,-5,5.6],[4.4,5.2,-5,5.6],[-4.4,4.4,4.8,5.6]])b.crate(at,l[0],l[1],DECK,DECK+1,l[2],l[3],0xbdb7a9,'betoon');for(let i=0;i<9;i++)b.crate(at,-4.4,4.4,DECK+.03,DECK+.05+i*.012,-5+i*.9,-4.5+i*.9,shade(0x99948a,1-i*.06))}
 // Steps on the ways up to the roof, where the model has smooth slopes.
 for(const [a0,a1] of [[-21.4,-13.6],[12.6,20.5]])for(const [n0,n1,z0,z1] of [[153.4,158.8,10.3,13.5],[171.2,173.8,13.5,15.15],[177.3,185.9,15.25,20.4]]){const k=Math.round((z1-z0)/(lite?.4:.2));for(let i=0;i<k;i++){const m=t=>n0+(n1-n0)*t/k,z=z0+(z1-z0)*(i+1)/k+.05;b.face([P(a0,m(i),z-(z1-z0)/k),P(a1,m(i),z-(z1-z0)/k),P(a1,m(i),z),P(a0,m(i),z)],0,0x6f6b61);b.face([P(a0,m(i),z),P(a1,m(i),z),P(a1,m(i+1),z),P(a0,m(i+1),z)],0,i%2?0xaaa496:0xb5afa1)}}
 // The crest of the hall: four round arches with laths in them, on a painted wall, and long walls with paint on both sides.
 {const f=wallOf(-13,192.6,12,192.6);b.wall(f,0,f.l,18.7,22.6,'betoon',0xd9d4c7);for(let i=0;i<4;i++){const u=3.3+i*6.13,R=2.75,A=[...Array(11)].map((_,k)=>[u-Math.cos(k*Math.PI/10)*R,19.1+Math.sin(k*Math.PI/10)*R*.98]),O=([x,y])=>[u+(x-u)*1.12,19.1+(y-19.1)*1.12]
  for(let k=0;k<10;k++){b.slant([f(A[k][0],19.1,.06),f(A[k+1][0],19.1,.06),f(...A[k+1],.06),f(...A[k],.06)],[[A[k][0],19.1],[A[k+1][0],19.1],A[k+1],A[k]].map(([x,y])=>[(x-u+3)/6,(y-19.1)/3]),'ribid',0xffffff);b.face([f(...A[k],.08),f(...O(A[k]),.08),f(...O(A[k+1]),.08),f(...A[k+1],.08)],0,0xe5e0d3)}}
  const g=wallOf(-12.8,186.6,11.9,186.6);b.wall(g,0,g.l,15.5,18.6,'spray',0xf0ece2)}
 // The square before the steps: concrete slabs, and the low walls round the trees.
 const g=new Shore(0,42);g.rise=0
 {const q=[[1884,1222.5],[1953.5,1226.5],[1947.5,1295.8],[1889.8,1293]],m=(s,t)=>{const l=(a,c,k)=>[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],p=l(l(q[0],q[1],s),l(q[3],q[2],s),t);return [p[0],.16,p[1]]};for(let i=0;i<11;i++)for(let j=0;j<11;j++)g.quad(m(i/11,j/11),m((i+1)/11,j/11),m((i+1)/11,(j+1)/11),m(i/11,(j+1)/11),'rannik',part('plaat'),[0xdcd6cb,0xd2ccc0,0xe4ded3][(i*3+j)%3])}
 for(const [x,y] of [[1902,1283],[1908,1277],[1904,1269],[1912,1264],[1916,1256],[1922,1263],[1925,1252],[1917,1247],[1909,1287],[1928,1258]])grown(x,y,'m')
 for(const [x0,y0,x1,y1] of [[1899,1290,1899,1262],[1899,1262,1907,1262],[1907,1262,1907,1242],[1907,1242,1934,1242],[1934,1242,1934,1268],[1934,1268,1918,1268],[1918,1268,1918,1290],[1918,1290,1899,1290]]){const l=Math.hypot(x1-x0,y1-y0),c=(x1-x0)/l,s=(y1-y0)/l,n=Math.round(l/4);for(let i=0;i<n;i++)g.crate((f,r)=>[x0+c*(l*(i+.5)/n+f)+s*r,y0+s*(l*(i+.5)/n+f)-c*r],-l/n/2+.12,l/n/2-.12,0,.75,-.3,.3,0xaaa497,i%3?'betoon':'spray',2.6)}
 // Rows of lindens on both car parks, which the map does not have.
 for(const [x0,x1,rows] of [[1797,1868,[1432.5,1410,1390.5,1369,1350]],[1948,2020,[1438.5,1420,1399,1378.5,1360]]])for(const y of rows)for(let x=x0,i=0;x<=x1;x+=8.9,i++)if((i*7+Math.round(y))%9)grown(x+((i*37+y)%5-2)*.5,y+(x-x0)*.02,'l')
 // People on the steps and on the deck.
 for(const [i,[a,n]] of [[9,11.6],[10,11.6],[11.2,11.8],[18,4.2],[18.9,4.2],[-14,9.3],[-15.1,9.3],[-20,13.6],[7,13.9]].entries())b.person(...flight(a,n),Z(n)+.02,-Math.PI/2,i,true)
 for(const [i,[a,n,q]] of [[14,18,-1.5],[15,18.3,-1.7],[-9,20,2],[22,30,1],[-21,41,3],[8,70,1.6],[9,70.4,1.5]].entries())b.person(...flight(a,n),DECK,q,i+3)
 for(const [i,[x,y,q]] of [[1938,1268,1.6],[1939.2,1268.4,1.5],[1893,1250,-1.2],[1930,1284,.4],[1896,1279,2]].entries())g.person(x,y,.16,q,i+1)
 b.done(scene,900);g.done(scene,500)
}
// More trees for trees.js to plant with the others.
const grown=(x,y,k)=>{if(city.trees.some(([u,v])=>Math.hypot(u-x,v-y)<3.5))return;city.trees.push([x,y]);if(city.liigid)city.liigid+=k}
