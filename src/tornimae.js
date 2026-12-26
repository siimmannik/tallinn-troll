// The stop Tornimäe: the glass house of the bank on the corner, whose photographed walls showed the reflection of a car as tall as
// four floors, and the low gallery under a sloping roof across the street. Outlines from OpenStreetMap, heights from the
// city's model, the look of the glass and of the corner on its one column after a photograph from the stop.
import {pairs,walls,part,shade} from './majad.js'
import {Site,flat,clock,grow} from './kohaabi.js'
const GLASS=[0x33434f,0x354652,0x31414d,0x364753,0x33444f],DARK=0x23282d,STEEL=0x8d959a
const low=pairs([2285.2,98.3,2322.1,81.1,2323.9,121.6]),high=pairs([2283.4,109.9,2275.9,102.7,2285.2,98.3,2323.9,121.6,2310.6,135.8]),foot=pairs([2283.4,109.9,2275.9,102.7,2285.8,98,2322.1,81.1,2324,121.8,2310.6,135.8]),gallery=pairs([2318.6,36.3,2320.9,40.4,2276.7,69.4,2271.4,60.9,2283.4,53.3])
// The top of the tall part: level in the west, then falling to the east.
const FALL=[2291,118.5],to=(x,y)=>Math.max(0,(x-FALL[0])*.72+(y-FALL[1])*.1),top=(x,y)=>79.7-Math.min(20,to(x,y)*.86)
// Glass in square panels between dark joints, paler towards the sky it mirrors; a room here and there is lit after dark.
function curtain(b,f,z0,z1,seed){
 const n=Math.max(1,Math.round(f.l/3.4)),w=f.l/n
 for(let i=0;i<n;i++){const [a,c]=[w*i,w*(i+1)],za=z1(a),zc=z1(c);for(let z=z0,k=0;z<Math.max(za,zc)-.1;z+=3.6,k++){
   const A=Math.min(z+3.6,za),C=Math.min(z+3.6,zc);if(A<=z&&C<=z)continue
   const v=(i*7+k*13+seed*5)%17,lit=v<3?1:v<4?2:0,uv=lit?part('klaas',0,1,0,(Math.max(A,C)-z)/3.6,lit):flat(),ink=lit?0xc4d4de:shade(GLASS[(i*3+k*2+seed)%5],1+z/260);b.quad(f(a,z,0),f(c,z,0),f(c,Math.max(C,z),0),f(a,Math.max(A,z),0),'eri',uv,ink)
   b.quad(f(a,z,.03),f(c,z,.03),f(c,z+.09,.03),f(a,z+.09,.03),'eri',flat(),DARK)}
  b.quad(f(a-.045,z0,.035),f(a+.045,z0,.035),f(a+.045,za,.035),f(a-.045,za,.035),'eri',flat(),DARK)}
 b.quad(f(0,z1(0)-.5,.05),f(f.l,z1(f.l)-.5,.05),f(f.l,z1(f.l),.05),f(0,z1(0),.05),'eri',flat(),DARK)
}
function bank(b){
 b.level();b.rise=1;b.base=0;const g=6,F=4.6
 // The foot stands back under the glass, clad in louvres; the sharp corner rests on a steel column.
 const q=clock(foot),back=clock(grow(q,-1.6))
 for(const f of walls(back)){b.wall(f,g-1.4,g+F,'profiil',0x6d7377);const n=Math.floor(f.l/7);for(let i=0;i<n;i++){const u=f.l*(i+.5)/n;if(u<9&&f.l>30)continue;b.face(f,u-2.2,u+2.2,g+.1,g+3.4,.04,'klaas',0x8fa0a8,part('klaas',0,1,0,1,3))}}
 b.quad(...[0,1,2,3].map(i=>[q[i][0],g+F,q[i][1]]),'eri',part('profiil'),0x4a4f53);b.quad([q[0][0],g+F,q[0][1]],[q[3][0],g+F,q[3][1]],[q[4][0],g+F,q[4][1]],[q[5][0],g+F,q[5][1]],'eri',part('profiil'),0x4a4f53)
 b.turned(2319.6,84.9,[[g-.5,.42],[g+F,.42]],STEEL,14)
 // The low part, whose own corner lies a floor deeper, and the tall one behind it.
 const L=walls(clock(low)),H=walls(clock(high));let k=0
 for(const f of L){k++;const [x0,,y0]=f(0,0,0),[x1,,y1]=f(f.l,0,0);if(Math.hypot(x0-x1,y0-y1)>44.5)continue;curtain(b,f,g+F,()=>g+43.6,k)}
 for(const f of H){k++;const [x0,,y0]=f(0,0,0),[x1,,y1]=f(f.l,0,0),inner=Math.hypot(x0-x1,y0-y1)>44.5;curtain(b,f,inner?g+43.6:g+F,u=>g+top(x0+(x1-x0)*u/f.l,y0+(y1-y0)*u/f.l),k)}
 b.lid(clock(low),g+43.5,0x6b7073);for(const f of L)b.block(f,0,f.l,g+43.5,g+44.1,.06,DARK)
 // The roof of the tall part: strips across the fall.
 const h=clock(high),m=[2297.5,119],c=h.length;for(let i=0;i<c;i++){const p=h[i],w=h[(i+1)%c];b.quad([m[0],g+top(...m)-.12,m[1]],[w[0],g+top(...w)-.12,w[1]],[p[0],g+top(...p)-.12,p[1]],[p[0],g+top(...p)-.12,p[1]],'eri',part('plekk'),0x70777b)}
}
function shop(b){
 b.level();b.rise=1;b.base=0;const g=6.2,q=clock(gallery),A=[2320.9,40.4],B=[2276.7,69.4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),N=[-(B[1]-A[1])/l,(B[0]-A[0])/l],deep=([x,y])=>Math.abs((x-A[0])*N[0]+(y-A[1])*N[1]),z=p=>g+1.9+deep(p)*.42
 for(const f of walls(q)){const n=Math.max(1,Math.round(f.l/2.6)),at=u=>{const [x,,y]=f(u,0,0);return z([x,y])};for(let i=0;i<n;i++){const a=f.l*i/n,c=f.l*(i+1)/n;b.quad(f(a,g-1.6,0),f(c,g-1.6,0),f(c,at(c),0),f(a,at(a),0),'eri',part('klaas',0,1,0,1,i%3?0:3),0x7e7e96);b.quad(f(a-.05,g-1.6,.04),f(a+.05,g-1.6,.04),f(a+.05,at(a),.04),f(a-.05,at(a),.04),'eri',flat(),DARK)}
  b.quad(f(-.2,at(0)-.1,.25),f(f.l+.2,at(f.l)-.1,.25),f(f.l+.2,at(f.l)+.2,.25),f(-.2,at(0)+.2,.25),'eri',flat(),0x8f8a80)}
 const r=clock(grow(q,.25)),m=[2296,53.5];for(let i=0;i<r.length;i++){const p=r[i],w=r[(i+1)%r.length];b.quad([m[0],z(m)+.2,m[1]],[w[0],z(w)+.2,w[1]],[p[0],z(p)+.2,p[1]],[p[0],z(p)+.2,p[1]],'eri',part('betoon'),0xa79f92)}
}
export const corner={name:'tornimae',at:[2300,85],far:330,gone:[grow(clock(foot),.6),grow(clock(gallery),1.2)],
 *build(){const a=new Site(2300,105,6,30);bank(a);const out=[a.finished({reach:1100})];yield;const b=new Site(2296,53,6.2,24);shop(b);out.push(b.finished({reach:500}));return out}}
