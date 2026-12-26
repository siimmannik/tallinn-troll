// Tallinn Zoo from Paldiski maantee: the northern entrance and the thick row of firs that hides the paddocks from the road.
// The gate under its big shingled roof is on the city's photographed sheets. Where things stand is from the aerial photo;
// the metal letters are from a photograph, their exact place on the lawn is judged from it.
import {Shore,near,facing,side,shade,grown,wild} from './rannik.js'
import {lite} from './lite.js'
// The edge of the wood along the footway, from the west to the gate.
const edge=[[-3912,-962],[-3850,-934],[-3795,-911],[-3750,-896],[-3700,-877],[-3650,-856],[-3600,-834],[-3560,-816],[-3524,-801],[-3500,-801]]
const plant=()=>{
 let seed=41,s=0;const r=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i+1<edge.length;i++){const [a,b]=[edge[i],edge[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,y=(b[1]-a[1])/l
  for(;s<l;s+=lite?7:5){const west=a[0]+x*s<-3655,put=(d,k)=>{const u=s+(r()-.5)*3;const at=[a[0]+x*u+y*d,a[1]+y*u-x*d];if(wild(...at))grown(...at,k)};put(2+r()*2,'k');put(8+r()*3,'k');if(!lite||west)put(15+r()*4,west?'lk'[r()*2|0]:'k');if(west&&r()<.6)put(24+r()*8,'l')}
  s-=l
 }
 // The dark firs beside the gate and inside it.
 for(const [x,y] of [[-3484,-790],[-3477,-788],[-3473,-793],[-3446,-801],[-3442,-806],[-3412,-806],[-3408,-812],[-3408,-789],[-3402,-796]])grown(x,y,'k')
}
export function zoo(scene){
 if(!near(-3470,-790,260))return
 plant()
 const g=new Shore(0,81);g.rise=0
 // A fence of dark upright boards on either side of the gate.
 for(const [a,b] of [[[-3465,-792.5],[-3438,-790.8]],[[-3412.5,-794],[-3393,-805.5]]])for(const [p,q] of [[a,b],[b,a]]){const f=side(p,q);g.wall(f,0,f.l,-.4,2.3,'laud',0x6e5644,[],2.4);g.face([f(-.05,2.3,.12),f(f.l+.05,2.3,.12),f(f.l+.05,2.42,0),f(-.05,2.42,0)],0,0x4c3c31)}
 // The letters: Z and two rings of dull metal, a good two metres high.
 {const f=side([-3453.4,-773.6],[-3459,-775.4]),D=.95,INK=0x8d9292,H=2.15,slab=q=>{const n=q.length;g.face(q.map(([u,h])=>f(u,h,0)),0,INK);g.face([1,0,3,2].map(i=>f(q[i][0],q[i][1],-D)),0,shade(INK,.7));q.forEach((p,i)=>{const t=q[(i+1)%n];g.face([f(p[0],p[1],-D),f(t[0],t[1],-D),f(t[0],t[1],0),f(p[0],p[1],0)],0,shade(INK,.62))})}
  slab([[0,-.2],[1.75,-.2],[1.75,.42],[0,.42]]);slab([[0,H-.42],[1.75,H-.42],[1.75,H],[0,H]]);slab([[0,.4],[.75,.4],[1.75,H-.4],[1,H-.4]])
  for(const c of [2.85,4.75])for(let i=0,N=20;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,P=(t,k,d)=>f(c+Math.cos(t)*.95*k,H/2+Math.sin(t)*(H/2)*k,d);g.face([P(a,.52,0),P(a,1,0),P(b,1,0),P(b,.52,0)],0,INK);g.face([P(b,.52,-D),P(b,1,-D),P(a,1,-D),P(a,.52,-D)],0,shade(INK,.7));g.face([P(a,1,0),P(a,1,-D),P(b,1,-D),P(b,1,0)],0,shade(INK,.62));g.face([P(b,.52,0),P(b,.52,-D),P(a,.52,-D),P(a,.52,0)],0,0xa58f78)}
 }
 // The bed of flowers beside them.
 {let k=9;const r=()=>(k=k*16807%2147483647)/2147483647;for(let i=0;i<(lite?30:80);i++){const x=-3461-r()*7,y=-775.2-r()*1.8-(-3461-x)*.12,h=.16+r()*.2;g.post(x,y,[[-.05,.2],[h,.24],[h+.12,.05]],i%4?[0xd98a2b,0xc4552f,0xe0b83a][i%3]:0x7ba03c,5)}}
 // The pavilion by the stop: a pyramid of green tin on posts, benches under it.
 {const at=facing(-3461.4,-756.4,.27),W=3.2,B=4.1,e=2.75,P=(a,h,b)=>{const [x,y]=at(a,b);return [x,h,y]},C=[[W,B],[W,-B],[-W,-B],[-W,B]],G=0x7fae92
  C.forEach(([a,b],i)=>{const [c,d]=C[(i+1)%4],top=P(0,5,0);for(const q of [[P(a,e,b),P(c,e,d),top,top],[P(c,e-.04,d),P(a,e-.04,b),P(0,4.9,0),P(0,4.9,0)]])g.face(q,0,q[2]===top?shade(G,i%2?.94:1):0x6b6358);g.crate(at,a*.9-.09,a*.9+.09,0,e+.15,b*.9-.09,b*.9+.09,0x5c4c3e)})
  for(const [a,b,s] of [[-2.2,0,0],[2.2,0,0]])g.crate(at,a-.22,a+.22,.38,.46,b-2.6,b+2.6,0x8c6a48),[-2,2].forEach(d=>g.crate(at,a-.18,a+.18,0,.38,b+d-.08,b+d+.08,0x55595a));for(const [a,b,i] of [[-2.2,-1,1],[2.2,.6,4]]){const [x,y]=at(a,b);g.person(x,y,.46,.27+(a>0?Math.PI:0),i,true)}}
 // The long board between the two paths: seen from above it is white, what is on it is not known, so it stays plain.
 g.crate(facing(-3483.7,-779.4,.33),-4.9,4.9,.35,1.9,-.16,.16,0xe9e9e4);for(const d of [-4,0,4])g.crate(facing(-3483.7,-779.4,.33),d-.08,d+.08,-.2,.4,-.1,.1,0x5b5f60)
 // Boulders on the lawn, benches on the forecourt, and visitors: families on their way in and out.
 for(const [x,y,s] of [[-3441.2,-766,.7],[-3444.3,-764.9,.55],[-3449,-759,.5],[-3441.6,-769,.45],[-3452.4,-768,.4]])g.post(x,y,[[-.1,s],[s*.45,s*.92],[s*.8,s*.55],[s*.9,.05]],0xa9a69e,7)
 for(const [x,y,a] of [[-3437.5,-773.8,.65],[-3422.8,-773.4,-.4],[-3417,-775.6,-.35]])g.crate(facing(x,y,a),-1,1,.36,.46,-.22,.22,0x8c6a48),g.crate(facing(x,y,a),-.85,.85,0,.36,-.1,.1,0x5a5d5e)
 const folk=[[-3440,-779.5,0],[-3441,-780.2,.1],[-3452,-781,3],[-3426,-777,-1.4],[-3427.2,-777.2,-1.5],[-3424.6,-778,-1.7],[-3420,-782,-2.6],[-3431,-774.5,1.2],[-3416,-786,.6],[-3464,-780,3.1]];for(const [i,[x,y,a]] of (lite?folk.slice(0,7):folk).entries())g.person(x,y,.05,a,i+2)
 g.done(scene,420)
}
