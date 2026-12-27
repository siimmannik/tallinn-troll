// The ordinary houses the city has no photograph of. What a house looks like follows from the map (use, storeys, plan) and
// from where it stands, so that it is the same on every line; how many details it gets follows from how near it is.
import {lite} from './lite.js'
import {rand} from './mesh.js'
import {height} from './relief.js'
import {main,opp} from './road.js'
import {side} from './majad.js'
import {kinds} from './materials.js'
const tints={laud:[0xe9d9a8,0xb9cdb2,0xd6b39a,0xc7d3dc,0xe4e0d4,0xd9a27d,0xa9bfae,0xcdb98a],krohv:[0xf0dfb8,0xe7d3c2,0xd8dccb,0xe9e6dc,0xf2d4a4,0xe3c6a0,0xcfd6d8,0xe6cfa9],paneel:[0xffffff,0xf1e9da,0xe6ebee,0xf4ead2,0xdfe4e2],tellis:[0xffffff,0xf3ead9,0xe9e4da],punatellis:[0xffffff,0xf0dcd0,0xdcc4b8],plekk:[0xffffff,0xd9e3ea,0xb8c4cc,0xe8e2d6,0xc3cfc6],klaas:[0xffffff],kontor:[0xffffff,0xece4d8,0xd9dcdc]}
// The colour of the bare wall in each picture, for what is drawn beside it without one.
const tone={paneel:0xd9d5cb,tellis:0xd0cbbe,punatellis:0xad7056,laud:0xe0ded7,krohv:0xe4dfd3,plekk:0xbfc4c7,klaas:0x5f6c73,kontor:0xcfcac0}
const wide={paneel:3.1,krohv:2.9,tellis:3,punatellis:3,laud:2.6,plekk:3,klaas:3,kontor:3}
const accents=[0xc79a58,0xa9604a,0x7d92a0,0x8a9f86,0xd8d4c8,0xd8d4c8,0xb9b3a4],doors=[0x5a3d2c,0x3f4a50,0x54606a,0x6b3a30,0x3d5145],gates=[0x8d979c,0x5f7886,0x7d8a72,0xa3a7a4,0x6a5546]
const mul=(a,b)=>[16,8,0].reduce((s,q)=>s|((a>>q&255)*(b>>q&255)/255)<<q,0)
// Where the line runs, in squares of 40 m, to tell how far a house is from it.
let track
const away=(x,y)=>{
 if(!track){track=new Map();for(const p of [main,opp])for(let i=0;i<p.x.length;i+=12){const k=Math.floor(p.x[i]/40)+','+Math.floor(p.y[i]/40);(track.get(k)??track.set(k,[]).get(k)).push(p.x[i],p.y[i])}}
 let d=1e9;const X=Math.floor(x/40),Y=Math.floor(y/40);for(let i=-5;i<6;i++)for(let j=-5;j<6;j++){const l=track.get((X+i)+','+(Y+j));if(l)for(let e=0;e<l.length;e+=2)d=Math.min(d,Math.hypot(l[e]-x,l[e+1]-y))}return d
}
// Middle, size and the tightest rectangle round a plan.
function shape(P){
 let A=0,x=0,y=0;const o=P[0],n=P.length;for(let i=0;i<n;i++){const [a,b]=P[i],[c,d]=P[(i+1)%n],k=(a-o[0])*(d-o[1])-(c-o[0])*(b-o[1]);A+=k;x+=(a+c-2*o[0])*k;y+=(b+d-2*o[1])*k}
 let best;for(let i=0;i<n;i++){const [a,b]=P[i],[c,d]=P[(i+1)%n],l=Math.hypot(c-a,d-b);if(l<1)continue;const u=[(c-a)/l,(d-b)/l],s=P.map(q=>q[0]*u[0]+q[1]*u[1]),t=P.map(q=>q[1]*u[0]-q[0]*u[1]),s0=Math.min(...s),s1=Math.max(...s),t0=Math.min(...t),t1=Math.max(...t),S=(s1-s0)*(t1-t0);if(!best||S<best.S-.5)best={S,u,s0,s1,t0,t1}}
 if(best&&best.t1-best.t0>best.s1-best.s0){const {u,s0,s1,t0,t1}=best;Object.assign(best,{u:[-u[1],u[0]],s0:t0,s1:t1,t0:-s1,t1:-s0})}
 return {A:Math.abs(A/2),x:o[0]+x/(3*A||1),y:o[1]+y/(3*A||1),...best}
}
// The plan drawn in by as much as it bears, up to 5 m, for a roof that slopes up from every wall.
function inset(P){
 const n=P.length,D=P.map((a,i)=>{const c=P[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [(c[0]-a[0])/l,(c[1]-a[1])/l]})
 for(const d of [5,3.6,2.4]){
  const q=P.map((a,i)=>{const u=D[(i+n-1)%n],v=D[i],k=1+u[0]*v[0]+u[1]*v[1];return k<.3?null:[a[0]-(u[1]+v[1])*d/k,a[1]+(u[0]+v[0])*d/k]})
  if(q.every(Boolean)&&q.every((a,i)=>{const c=q[(i+1)%n];return (c[0]-a[0])*D[i][0]+(c[1]-a[1])*D[i][1]>.05}))return {q,d}
 }
}
const within=(P,x,y)=>{let on=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>y!==P[j][1]>y&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])on=!on;return on}
// What stands there: [sort, wall].
function sort(k,l,A,r){
 const q=r()
 if(k==='greenhouse')return ['kasvuhoone','laud']
 if(/^(garages?|carport|shed|service|hut|outbuilding|container|toilets|farm_auxiliary)$/.test(k)||/yes/.test(k)&&l===1&&A<70)return ['kuur',A<90&&!/garage|service|container/.test(k)?'laud':q<.5?'tellis':q<.7?'punatellis':q<.85?'krohv':'plekk']
 if(/industrial|warehouse|hangar|depot|garage/.test(k)||k==='yes'&&l<=2&&A>1500)return ['tootmine',A>900&&q<.5?'plekk':q<.7?'tellis':q<.88?'punatellis':'krohv']
 if(/retail|commercial|supermarket|kiosk|mall/.test(k))return ['pood',l>3?(q<.75?'kontor':'klaas'):q<.4?'plekk':q<.7?'kontor':'krohv']
 if(/office|government|civic|school|kindergarten|university|hospital|public|hotel|college/.test(k)||k==='yes'&&l<=2&&A>700)return ['kontor',/office/.test(k)&&l>2&&q<.22?'klaas':q<.55||l>6?'kontor':q<.78?'krohv':'tellis']
 return ['elu',l>5?(q<.7?'paneel':'tellis'):l===5?(q<.5?'paneel':'tellis'):l>2?(q<.62?'krohv':q<.86?'tellis':'punatellis'):A<450?(q<.62?'laud':'krohv'):'krohv']
}
const ROOFS=[0x7a4638,0x6b3f35,0x4a4d50,0x5b5148,0x3c4347,0x84503c]
// `p` is the outline as a flat list, `H` its height, `l` the storeys, `k` the use, `b.rise` already set.
export function ordinary(b,p,H,l,k,near,even,peak){
 let P=[];for(let i=0;i<p.length;i+=2)P.push([p[i],p[i+1]])
 let turn=0;P.forEach((a,i)=>{const c=P[(i+1)%P.length];turn+=a[0]*c[1]-c[0]*a[1]});if(turn<0)P.reverse()
 const m=shape(P),A=m.A,r=rand(Math.round(m.x/8)*73+Math.round(m.y/8)*911+5),W=P.map((a,i)=>side(a,P[(i+1)%P.length])).filter(f=>f.l>.05)
 // Far away only the height is known. What goes up to 15 m over a narrow plan is a house of few storeys under a roof.
 const span=m.t1-m.t0,long=m.s1-m.s0
 if(!near&&!even&&A>90&&A<900&&span<17&&H>7.5&&H<15.5)l=Math.max(2,Math.round((H-4.5)/3))
 // A kiosk by a stop is one low room, whatever the map says of its height.
 if(k==='kiosk'&&A<150){l=1;H=Math.min(H,3.3)}
 let [sorts,kind]=sort(k,l,A,r);if(even)kind='krohv'
 const col=even?0xe6e0d2:tints[kind][r()*tints[kind].length|0],bare=mul(col,tone[kind]),D=near?away(m.x,m.y):999,close=D<(lite?80:170),accent=accents[r()*accents.length|0],inkDoor=doors[r()*doors.length|0],side0=r()<.5?1:-1,q1=r(),q2=r(),roofInk=ROOFS[r()*ROOFS.length|0]
 // The height is to the ridge: of the houses whose roof is on the map, nearly all with two metres to spare over the storeys
 // have a pitched one, with four or five storeys it takes four. A height not measured says nothing.
 const spare=H-l*3,told=Math.abs(spare-1.2)>.01&&spare!==1,roofed=!even&&!peak&&(sorts==='elu'&&l<6?told?spare>=(l>3?3.5:1.8)||l>3&&spare>=1.8&&q1<.4:l<3||l<5&&q1<.6:sorts==='kontor'&&l<4&&spare>=5&&q1<.55)
 const boxy=m.S&&A/m.S>.84,pitch=!even&&boxy&&span<17&&(roofed||sorts==='kasvuhoone'||sorts==='kuur'&&kind==='laud'||sorts==='tootmine'&&span<14&&q1<.6)
 const ridge=H-(told?.8:0),slope=!pitch&&roofed&&inset(P)
 if(roofed&&(pitch||slope)){const most=slope?slope.d*.8:span*.42;H=Math.min(ridge,Math.max(l*3+.7,ridge-most));if(ridge-H<1)H=ridge}
 else if(roofed)H=Math.min(H,l*3+2)
 else if(peak&&l<4)H=Math.min(H,l*3+.6)
 else if(H/l>(l>1?4.8:8))l=Math.round((H-1)/3)
 const fl=Math.max(1,H/l>2.3&&H/l<4.8?l:Math.round(H/3)),fh=H/fl,mat='maja',glazed=kind==='kontor'||kind==='klaas',lie=i=>kinds.indexOf(i)*128,u0=lie(kind)+(r()*20|0),g0=lie('klaas')+(r()*20|0),v0=(r()*20|0)
 const quad=(f,a,c,z,y,out,t,uv,ink)=>b.quad(f(a,z,out),f(c,z,out),f(c,y,out),f(a,y,out),t,uv,ink)
 const block=(f,a,c,z,y,out,ink,lid=true)=>{quad(f,a,c,z,y,out,'plain',[0,0,1,1],ink);b.quad(f(a,z,0),f(a,z,out),f(a,y,out),f(a,y,0),'plain',[0,0,1,1],ink);b.quad(f(c,z,out),f(c,z,0),f(c,y,0),f(c,y,out),'plain',[0,0,1,1],ink);b.quad(f(a,z,0),f(c,z,0),f(c,z,out),f(a,z,out),'plain',[0,0,1,1],ink);if(lid)b.quad(f(a,y,out),f(c,y,out),f(c,y,0),f(a,y,0),'plain',[0,0,1,1],ink)}
 // Bare wall: 64 storeys up in the picture there are no windows.
 const blank=(f,a,c,z,y,out=0)=>glazed?quad(f,a,c,z,y,out,'plain',[0,0,1,1],bare):quad(f,a,c,z,y,out,mat,[lie(kind)+a/3,64+z/3,lie(kind)+c/3,64+y/3],col)
 const panes=(f,a,c,z,y,n,s,w=0)=>quad(f,a,c,z,y,0,mat,[u0+w,v0+s,u0+w+n,v0+s+(y-z)/fh],col)
 const ground=(f,u)=>{const [x,,y]=f(u,0,.6);return Math.max(0,Math.min(2,1+height(x,y)-b.rise))}
 // The longest wall gives the direction of the front; which way it faces is up to the house.
 const lead=W.reduce((a,f)=>f.l>a.l?f:a,W[0]),N=[(lead.q[1]-lead.p[1])/lead.l*side0,(lead.p[0]-lead.q[0])/lead.l*side0],facing=f=>((f.q[1]-f.p[1])*N[0]+(f.p[0]-f.q[0])*N[1])/f.l
 const door=(f,u,w,h,ink,roof=1)=>{const g=ground(f,u);block(f,u-w/2-.12,u+w/2+.12,0,g+h+.12,.1,0xd8d4c8,false);quad(f,u-w/2,u+w/2,g,g+h,.13,'plain',[0,0,1,1],ink);if(roof){block(f,u-w/2-.5,u+w/2+.5,g+h+.3,g+h+.46,roof,0x9a9c99);if(g<1.4)block(f,u-w/2-.3,u+w/2+.3,-.2,g+.12,.9,0x9b9890)}}
 const gate=(f,u,w,h,ink)=>{const g=ground(f,u);if(g+h<H-.2)block(f,u-w/2,u+w/2,g,g+h,.09,ink)}
 const caps=[]
 for(const f of W){
  const L=f.l,n=Math.max(1,Math.round(L/wide[kind])),w=L/n,front=facing(f),end=sorts==='elu'&&l>4&&L<15&&Math.abs(front)<.5
  if(sorts==='kasvuhoone'){quad(f,0,L,0,H,0,'plain',[0,0,1,1],0xc3d0cd);continue}
  // Too short for a window, a shed, or the end of a tall block.
  if(L<2.2||sorts==='kuur'||kind==='plekk'||end&&q2<.55){
   blank(f,0,L,0,H)
  }else if(sorts==='elu'&&close&&l>1&&L>11&&front>.6){
   // Stairs: their windows lie half a storey off the others, a door under a little roof below them.
   const g=l>4?5:4;let x=0,c=0;for(let i=Math.min(g>>1,n-1);i<n;i+=g){
    if(i>x)panes(f,x*w,i*w,0,H,i-x,0,x);const a=i*w,z=a+w;blank(f,a,z,0,fh*.5);if(fl>1)quad(f,a,z,fh*.5,H-fh*.5,0,mat,[u0+i,v0+1,u0+i+1,v0+fl],col);blank(f,a,z,H-fh*.5,H)
    door(f,a+w/2,1.25,2.1,inkDoor,1.1);if(!pitch&&!slope&&l>3)caps.push(f(a+w/2,H,-Math.min(4,span/2)));x=i+1;c++}
   if(x<n)panes(f,x*w,L,0,H,n-x,0,x)
  }else panes(f,0,L,0,H,n,0)
  if(!near||L<.8)continue
  const low=sorts==='kuur'||kind==='laud'
  if(!low&&kind!=='klaas')block(f,-.05,L+.05,0,Math.min(kind==='plekk'?.4:.65,H*.2),.09,0x8b8880)
  if(!close||L<4)continue
  if(sorts==='elu'){
   if(l<3&&f===lead)door(f,L*(.35+.3*q2),1,2.05,inkDoor,.9)
   if(kind==='krohv'&&l>2&&L>4)block(f,0,L,fh+.05,fh+.25,.07,mul(bare,0xf4f2ee),false)
   // Balconies one above the other, open or glazed in.
   const open=q1<.5,has=l>4?q2>.12:l>2&&q2>.6;if(!has||L<11||Math.abs(front)<.6||l<6&&q1%.1<.035&&front*side0<0)continue
   const g=l>4?5:4,at=front>.6?i=>Math.abs((i-(g>>1))%g)===(g>4?2:1):i=>i%3===1
   for(let i=0;i<n;i++)if(at(i)){
    const a=i*w+.12,c=a+w-.24
    if(open)for(let s=1;s<fl;s++){const z=s*fh-.1;block(f,a,c,z,z+1.1,1.1,s%2&&q2>.8?bare:accent,false)}
    else{quad(f,a,c,fh,H-.15,1.1,'maja',[g0+i,v0,g0+i+1,v0+fl-1],0xffffff);for(const [x,y,o] of [[a,0,1.1],[c,1.1,0]])b.quad(f(x,fh,y),f(x,fh,o),f(x,H-.15,o),f(x,H-.15,y),'plain',[0,0,1,1],accent);b.quad(f(a,fh,0),f(c,fh,0),f(c,fh,1.1),f(a,fh,1.1),'plain',[0,0,1,1],0x9b9890);b.quad(f(a,H-.15,1.1),f(c,H-.15,1.1),f(c,H-.15,0),f(a,H-.15,0),'plain',[0,0,1,1],0x9b9890)}
   }
  }else if(sorts==='pood'){
   if(L<5)continue
   // Shop windows with a board over them; bigger shops have them in the front only.
   const g=ground(f,L/2),t=Math.min(g+3.1,H-.7),a=L>20?L*.12:.5,c=L-a;if(A>900&&Math.abs(front)<.6||t-g<1.6)continue
   const y=Math.max(1,Math.round((c-a)/2.6));block(f,a-.15,c+.15,0,t+.1,.1,0x5d6467,false);quad(f,a,c,g+.25,t,.14,'maja',[g0,v0+.2,g0+y,v0+1],0xffffff);block(f,a-.3,c+.3,t+.1,Math.min(H-.05,t+.85),.4,accent);if(front>0)gate(f,(a+c)/2,1.9,2.3,0x2c3336)
  }else if(sorts==='kontor'){
   if(f===lead||f.l>12&&front>.6){const u=L*(.3+.4*q2);door(f,u,2.6,2.5,0x2f3a40,1.8);const g=ground(f,u);quad(f,u-1.25,u+1.25,g+.05,g+2.45,.16,'maja',[g0,v0+.22,g0+1,v0+1],0xffffff)}
  }else if(sorts==='tootmine'){
   if(L>9){
    if(kind==='plekk'&&H>4.2){const z=H-1.9,y=Math.round(L/3);quad(f,.6,L-.6,z,z+1.15,.09,'maja',[g0,v0+.3,g0+y,v0+.95],0xffffff)}
    const s=13+q1*6;if(Math.abs(front)>.6)for(let u=s*.5;u<L-3;u+=s){gate(f,u,3.4,Math.min(3.6,H-1.1),gates[(u0+(u/s|0))%5]);if((u/s|0)%2)gate(f,u+3.2,1,2.1,inkDoor)}
   }
  }else if(sorts==='kuur'){
   if(/garage|service/.test(k)&&L>5){if(Math.abs(front)>.6&&(front>0||A>200)){const y=Math.max(1,Math.floor(L/3.2));for(let i=0;i<y;i++)gate(f,(i+.5)*L/y,2.5,Math.min(2.2,H-.4),gates[(u0+(i%4===3?2:0))%5])}}
   else if(f===lead)gate(f,L*.5,1,Math.min(2,H-.3),inkDoor)
   if(L>6&&H>2.9&&(A>90||q2<.5)&&!(front>.6&&/garage/.test(k)))quad(f,1,L-1,H-1.15,H-.4,.05,'maja',[g0,v0+.35,g0+Math.round(L/2.4),v0+.95],0xffffff)
  }
 }
 // Roof. In plan, along the rectangle round the house.
 const at=(s,t)=>[m.u[0]*s-m.u[1]*t,m.u[1]*s+m.u[0]*t],pt=(s,t,z)=>{const [x,y]=at(s,t);return [x,z,y]}
 if(pitch){
  const e=.45,rise=roofed&&ridge-H>=1?ridge-H:span*(sorts==='kuur'||sorts==='tootmine'?.22:l>2?.3:.38),R=H+rise,o=H-rise/(span/2)*e,s0=m.s0,s1=m.s1,t0=m.t0,t1=m.t1,c=(t0+t1)/2,hip=roofed&&q2<(l<2?.1:.45)?Math.min(span*.45,long*.35):0,ink=sorts==='kasvuhoone'?0xb9c9c6:roofInk,g=hip?hip:-e
  b.quad(pt(s0-e,t0-e,o),pt(s1+e,t0-e,o),pt(s1-g,c,R),pt(s0+g,c,R),'roof',[0,0,1,1],ink);b.quad(pt(s1+e,t1+e,o),pt(s0-e,t1+e,o),pt(s0+g,c,R),pt(s1-g,c,R),'roof',[0,0,1,1],ink)
  for(const [s,d] of [[s0,-1],[s1,1]])if(hip)b.quad(pt(s+d*e,d>0?t0-e:t1+e,o),pt(s+d*e,d>0?t1+e:t0-e,o),pt(s-d*g,c,R),pt(s-d*g,c,R),'roof',[0,0,1,1],ink);else{const a=pt(s,d>0?t0:t1,H),y=pt(s,d>0?t1:t0,H),h=pt(s,c,R-.1);b.quad(a,y,h,h,'plain',[0,0,1,1],ink===0xb9c9c6?ink:bare)}
  if(sorts==='elu')for(const s of long>22?[.28,.72]:[.5]){const [x,y]=at(s0+long*s,c+.5);b.box((i,j)=>[x+i,y+j],-.35,.35,R-.9,R+.75,-.35,.35,'plain',0x8f5946)}
  return
 }
 if(slope){
  const z=H+(ridge-H>=1?Math.min(ridge-H,slope.d*.8):slope.d*.55),n=P.length,e=.35/slope.d,out=P.map((a,i)=>a.map((v,j)=>v+(v-slope.q[i][j])*e)),o=H-(z-H)*e
  for(let i=0;i<n;i++){const j=(i+1)%n,a=out[i],c=out[j],u=slope.q[i],v=slope.q[j];b.quad([a[0],o,a[1]],[c[0],o,c[1]],[v[0],z,v[1]],[u[0],z,u[1]],'roof',[0,0,1,1],roofInk)}
  b.flat([slope.q.flat()],z,'roof',4,mul(roofInk,0xd8d8d8));return
 }
 if(peak){peak(b,P,H,roofInk);return}
 b.flat([P.flat()],H-.02,'roof',4,near||l>3?0x5a5c5e:0x6a4a3f)
 if(!near)return
 for(const f of W)b.quad(f(0,H-.03,.03),f(f.l,H-.03,.03),f(f.l,H+.35,.03),f(0,H+.35,.03),'plain',[0,0,1,1],kind==='plekk'?mul(bare,0xd0d4d6):0xb3b1ab)
 // Heads of the stairs on the roof, or one box for the machines.
 if(!caps.length&&A>300&&within(P,m.x,m.y))caps.push([m.x,H,m.y])
 for(const [x,,y] of caps)if(within(P,x,y))b.box((s,t)=>{const [i,j]=at(s,t);return [x+i,y+j]},-1.6,1.6,H,H+1.7,-1.3,1.3,'plain',0x9b9d9e)
}
