// Pirita: the bridge with its orange railing, the yachting centre of the 1980 regatta with its harbour, the hotel behind
// it and the pines on both sides of the road. Plans and heights are from OpenStreetMap and the laser points, piers and
// boats from the aerial photo, looks from photographs. Names on the houses are left out.
import {Shore,near,facing,side,pairs,shade,part,grown,wild,felled} from './rannik.js'
import {height} from './relief.js'
import {city} from './road.js'
import {lite} from './lite.js'
const hall=[[5945,3798,5922,3767,6017,3689,6042,3719],[6042,3719,6017,3689,6078,3639,6104,3667]].map(pairs),low=[[5903,3757,5903,3708,5900,3691,5912,3682,5949,3726,5958,3737,5922,3767],[5992,3618,6007,3603,6021,3620,6037,3610,6050,3626,6067,3624,6075,3633,6037,3664,6030,3660]].map(pairs)
const tower=pairs([6013,3742,6033,3726,6079,3782,6071,3804,6062,3806])
// Points in the mapped boxes these stand in for (majad.js).
export const built=[[5970,3750],[6060,3675],[5925,3725],[6030,3635],[6048,3765],[5870,3560]]
const PALE=0xcdbfa2,GREEN=0x3f7350,DARK=0x2c3335
const inside=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[d,e]=q[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const right=q=>q.reduce((s,p,i)=>{const n=q[(i+1)%q.length];return s+p[0]*n[1]-n[0]*p[1]},0)<0?[...q].reverse():q
// Bands on a plan: [height from, to, how far out, 0 wall or 1 glass, colour].
function storeys(b,plan,z,bands,roof=0x77776f){
 const q=right(plan),lit=()=>{const r=b.r();return r<.1?1:r<.18?2:0};let top=0
 for(const [lo,hi,out,glass,ink] of bands){top=Math.max(top,hi);q.forEach((p,i)=>{const f=side(p,q[(i+1)%q.length]);if(glass)b.sheet(f(0,z+lo,out),f(f.l,z+lo,out),f(f.l,z+hi,out),f(0,z+hi,out),'klaas',ink||0xdfe4e2,5,hi-lo,lit);else{b.face([f(-out,z+lo,out),f(f.l+out,z+lo,out),f(f.l+out,z+hi,out),f(-out,z+hi,out)],0,ink);if(out>0){b.face([f(-out,z+hi,out),f(f.l+out,z+hi,out),f(f.l,z+hi,-.1),f(0,z+hi,-.1)],0,shade(ink,.92))}}})}
 b.lid(q,z+top-.05,roof)
}
// The orange railing: ribs that lean outwards, seven thin bars, a thick rail on top.
function railing(b,A,B,out){
 const l=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/l,y=(B[1]-A[1])/l,n=Math.round(l/2.4),ORANGE=0xd9743a,z=height((A[0]+B[0])/2,(A[1]+B[1])/2)+.12,P=(u,h,d)=>[A[0]+x*u+y*d*out,z+h,A[1]+y*u-x*d*out],lean=h=>.3*Math.sin(h*1.35)-.05
 const f=side(...(out>0?[A,B]:[B,A]));b.face([f(0,z-.9,.35),f(l,z-.9,.35),f(l,z+.12,.35),f(0,z+.12,.35)],0,0xa9a79f);b.face([f(0,z+.12,-.3),f(l,z+.12,-.3),f(l,z+.12,.35),f(0,z+.12,.35)].reverse(),0,0xb7b5ac);b.face([f(0,z+.12,.35),f(l,z+.12,.35),f(l,z+.12,-.3),f(0,z+.12,-.3)],0,0xb7b5ac);b.face([f(l,z-.1,-.3),f(0,z-.1,-.3),f(0,z+.12,-.3),f(l,z+.12,-.3)],0,0xa9a79f)
 for(let i=0;i<=n;i++){const u=i*l/n;b.beam(P(u,.1,lean(0)),P(u,.6,lean(.6)),.075,ORANGE,4,.06);b.beam(P(u,.6,lean(.6)),P(u,1.12,lean(1.12)),.06,ORANGE,4,.05)}
 for(let k=0;k<(lite?4:6);k++){const h=.25+k*(lite?.24:.145);b.beam(P(0,h,lean(h)),P(l,h,lean(h)),.018,0xa3a7a8,3)}b.beam(P(-.3,1.14,lean(1.14)),P(l+.3,1.14,lean(1.14)),.065,ORANGE,6)
}
// The regatta building: pale decks set out over a dark foot, a green glazed storey, on top the blue lookout; steps down to the square.
function regatta(b){
 const z=1.7,at=facing(6023,3734,Math.atan2(63,55)),C=(f,r)=>at(f,r),box=(a,c,r,s)=>[C(a,-r),C(c,-r),C(c,s),C(a,s)]
 storeys(b,tower,z,[[0,3,-1.8,0,0x4b4a45],[3,4.5,.6,0,PALE],[4.5,6.1,-.6,1],[6.1,7.6,.4,0,PALE],[7.6,9.1,-.6,1],[9.1,10.1,.3,0,PALE]])
 const q=box(22,80,-9.5,9.5);storeys(b,box(22,80,-10.5,10.5).length?[C(22,10),C(80,10),C(80,-10),C(22,-10)]:q,z,[[10,11.6,1.2,0,GREEN],[11.6,13.2,.5,1,0xb8c9bf],[13.2,14.4,1,0,GREEN]],0x6a7a66)
 // Slanting steps of stone at the end by the water.
 for(let i=0;i<9;i++){const f=80+i*2.1,h=9-i;b.crate(at,f-.2,f+2.1,z-.6,z+h,-9+i*.3,4,0xb9ac94)}b.crate(at,80,99,z-.6,z+1.2,4,4.8,PALE)
 const ring=(r,o=.4)=>Array.from({length:8},(_,i)=>C(68+Math.cos(o+i*.7854)*r,Math.sin(o+i*.7854)*r*.85));storeys(b,ring(4),z,[[14,16,0,0,0x3f6f93]]);storeys(b,ring(5.6),z,[[16,16.7,0,0,0x2f5f87],[16.7,18.9,0,1,0x9fc4d6],[18.9,19.8,.4,0,0x2f5f87]],0x4a6d86)
 const [x,y]=C(68,0);b.post(x,y,[[z+19.8,.18],[z+27,.06]],0xd8dad6,5);for(const [h,w] of [[22,2.2],[24.4,1.5]])b.beam([x-w,z+h,y],[x+w,z+h,y],.05,0xd8dad6,3)
}
// The hotel: two long rows of terraces with red rails, between them the dark glazed storey carried high on legs of concrete.
function hotel(b){
 const a=Math.atan2(124,102),z=2.7,lit=()=>b.r()<.16?1+(b.r()<.5):0,row=(x,y,L,s)=>{const at=facing(x,y,a),P=(f,h,r)=>{const [e,n]=at(f,r);return [e,z+h,n]}
  for(let k=0;k<4;k++){const w=8.6-k*2.1,h=k*3.05,quad=(p,q,t,o)=>s>0?[P(L,p,t),P(0,p,t),P(0,q,o),P(L,q,o)]:[P(0,p,t),P(L,p,t),P(L,q,o),P(0,q,o)]
   b.face(quad(h,h+1.25,s*(w+.35),s*w),0,0xa59b89);const g=quad(h+1.25,h+3.05,s*(w-1.7),s*(w-1.7));b.sheet(...g,'klaas',0xd9d6cc,4.2,1.8,lit);b.face(quad(h+1.25,h+1.25,s*w,s*(w-1.7)),0,0x8f8778)
   for(let f=0;f<=L;f+=L/Math.round(L/8.4))b.crate(at,f-.15,f+.15,z+h,z+h+3.05,Math.min(s*w,s*(w-1.9)),Math.max(s*w,s*(w-1.9)),0xb3a88f);b.beam(P(0,h+1.75,s*(w-.1)),P(L,h+1.75,s*(w-.1)),.07,0xa8323a,3)}
  const back=s>0?[P(0,0,-9),P(L,0,-9),P(L,12.4,-9),P(0,12.4,-9)]:[P(L,0,9),P(0,0,9),P(0,12.4,9),P(L,12.4,9)];b.sheet(...back,'klaas',0xc7bda8,6,3.1,lit)
  for(const f of [0,L]){const e=[P(f,0,s*9),P(f,0,-s*9),P(f,12.4,-s*9),P(f,12.4,s*2)];b.face((f>0)===(s>0)?[e[1],e[0],e[3],e[2]]:e,0,PALE);b.face((f>0)===(s>0)?e:[e[1],e[0],e[3],e[2]],0,PALE)}
  b.crate(at,0,L,z+12.2,z+12.8,Math.min(-s*9,s*2.4),Math.max(-s*9,s*2.4),0x8d8878)}
 row(5815,3521.5,161,-1);row(5857,3486.5,160,1)
 const at=facing(5838,3506,a);b.crate(at,8,150,z,z+8,-13,13,0x9d9585);for(const f of [66,112])for(const r of [-5,5])b.crate(at,f-3,f+3,z+8,z+15.5,r-1.4,r+1.4,0xb5ad9c);b.crate(at,50,140,z+14.4,z+15.4,-8,8,DARK);b.crate(at,50,140,z+15.4,z+18.2,-8,8,0x9fb0b4,'klaas',5,2.8,lit);b.crate(at,49.5,140.5,z+18.2,z+18.8,-8.4,8.4,DARK);b.crate(at,64,122,z+18.8,z+21.6,-5,5,GREEN)
}
export function harbour(scene){
 if(!near(6340,3660,200))return
 const piers=[[[6284,3673],[6319,3700],2.2,.62,4,.12],[[6261,3700],[6289,3727],2.4,.05,4,.08],[[6231,3728],[6260,3757],2.2,.05,4.2,.2],[[6177,3728],[6227,3785],2.4,.03,4.4,.45],[[6112,3724],[6194,3816],2.6,.06,4.3,.06],[[5990,3910],[6058,3880],2.2,.12,5,.5],[[5961,3950],[5880,4022],2.2,.1,6,.7]]
 const close=(x,y)=>piers.some(([[a,b],[c,d]])=>{const l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/l));return Math.hypot(x-a-(c-a)*t,y-b-(d-b)*t)<16});felled(close)
 // The woods here are pine: those the map has change kind, and beside the road they stand closer.
 const woods=[[[6236,3978],[6300,3915],[6352,3884],[6372,3872],[6404,3846],[6436,3872],[6428,3895],[6400,3905],[6396,3978]],[[6225,3470],[6232,3524],[6285,3578],[6318,3594],[6335,3560],[6352,3530],[6352,3470]]]
 if(city.liigid)city.liigid=[...city.liigid].map((k,i)=>{const [x,y]=city.trees[i];return woods.some(q=>inside(q,x,y))?'p':k}).join('')
 {let s=17;const r=()=>(s=s*16807%2147483647)/2147483647;for(const q of woods)for(let x=6225;x<6440;x+=lite?16:12)for(let y=3470;y<3980;y+=lite?16:12){const u=x+r()*8,v=y+r()*8;if(inside(q,u,v)&&!close(u,v)&&wild(u,v))grown(u,v,'p')}}
 const b=new Shore(0,91)
 railing(b,[6306,3627],[6384,3712],-1);railing(b,[6345,3628],[6392,3679],1)
 const wall=[[0,2.6,0,0,0x9a927f],[2.6,3.9,-.25,1],[3.9,6.3,.15,0,PALE],[6.3,7.7,-.25,1],[7.7,11,.15,0,PALE]]
 hall.forEach(q=>storeys(b,q,2.1,wall,0x6f706a));low.forEach((q,i)=>storeys(b,q,2.3,i?[[0,3,0,0,0xa79d88],[3,4.6,-.25,1],[4.6,6.4,.2,0,PALE],[6.4,8,-.25,1],[8,10.4,.2,0,PALE]]:[[0,4,0,0,0xa79d88],[4,5.8,-.25,1],[5.8,9.6,.2,0,PALE],[9.6,11.5,.2,0,GREEN]],0x67686a))
 // Ribs over the roof of the boat halls.
 for(const [q,n] of [[hall[0],7],[hall[1],6]])for(let i=0;i<=n;i++){const L=(p,r)=>[p[0]+(r[0]-p[0])*i/n,p[1]+(r[1]-p[1])*i/n],A=L(q[0],q[3]),B=L(q[1],q[2]),l=Math.hypot(B[0]-A[0],B[1]-A[1]),at=facing(...A,Math.atan2(B[1]-A[1],B[0]-A[0]));b.crate(at,0,l,13,13.9,-.5,.5,0x8a8a82)}
 b.post(5902.5,3757,[[2,2.3],[17,2.3],[17.4,1.6]],0xb9b2a2,12)
 regatta(b);hotel(b)
 // Piers with their rows of boats, more along the quay, some on land.
 let seed=23;const r=()=>(seed=seed*16807%2147483647)/2147483647
 for(const [A,B,w,sea,gap,miss] of piers){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),o=[],big=l>100?1.6:0;for(const s of [1,-1])for(let f=3;f<l-2;f+=gap)if(r()>(lite?.62:miss))o.push([f+r()*.5,s,6.8+big+r()*2.6,r()<.13?'m':'y']);b.jetty(A,B,w,sea+.65,o)}
 b.jetty([6218,3789],[6236,3771],1.6,.68)
 {const A=[6090,3743.5],B=[6138,3806],l=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/l,y=(B[1]-A[1])/l;for(let f=3;f<l;f+=lite?9:4.6){const L=7.5+r()*2.5;b.yacht(facing(A[0]+x*f+y*(1+L/2),A[1]+y*f-x*(1+L/2),Math.atan2(-x,y)),L,.25,[0xf1f1ec,0xf1f1ec,0x24364e][r()*3|0],[0x2b4a6e,0x8d8d88,0x2f5a4c][r()*3|0])}}
 for(let i=0;i<(lite?3:8);i++){const x=6158+i*6.2,y=3713.5+i*2.1,q=facing(x,y,1.25),h=height(x,y)+.1;b.trestles(q,8,h,1.2);b.yacht(q,8,h+1,0xefeee8,0x4a5a66)}
 b.cutter(facing(6166,3893,-.72),29,.15,0xeceeec);b.launch(facing(6149.5,3911.5,-.72),16,.15,0xf0f0ea)
 // The square of the regatta flame: a steel bowl on a cone over a low block of granite, and masts for flags.
 {const [x,y]=[6111.5,3838.5],at=facing(x,y,-.7),h=.7;b.crate(at,-6,6,h-.7,h+1.9,-5,5,0xa89f94);b.post(x,y,[[h+1.9,3.2],[h+3,1.4],[h+4,.7]],0xc3c7c8,14);b.post(x,y,[[h+4,.45],[h+4.9,.6],[h+5.5,1.7],[h+5.55,1.5]],0x9da2a3,14)
  for(let i=0;i<8;i++){const u=6080+i*2.6,v=3822+i*2.2;b.post(u,v,[[.8,.09],[13.5,.05]],0xeceeea,5)}b.post(6090.5,3815,[[1,.2],[21,.07]],0xe6e6e2,6)}
 for(const [x,y] of [[6215,3712],[6250,3692],[6272,3668],[6160,3705],[6125,3702],[6085,3755],[6118,3812]])b.lantern(x,y,height(x,y),12,0x3b4650)
 // Seats along the promenade on the other bank, walkers on it.
 for(let i=0;i<7;i++){const f=i/7,x=6354-f*150,y=3712+f*161,h=height(x,y)+.12;if(i<6)b.crate(facing(x,y,2.32),-1,1,h+.35,h+.46,-.25,.25,0x8c6a48);b.person(x+3,y+1.4,h,i%2?2.3:-.8,i);if(i%3===0)b.person(x+3.8,y+2,h,i%2?2.3:-.8,i+3)}
 b.done(scene,900)
}
