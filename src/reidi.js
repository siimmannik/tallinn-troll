// The seaside of Kadriorg as the buses of Narva and Pirita road pass it: Russalka, the promenade of Reidi road, and the
// entrance of the Song Festival Grounds. Russalka's shape after photographs, the promenade after the aerial photo; what
// exactly stands on its playgrounds is not known, so they are kept plain.
import {height} from './relief.js'
import {rand} from './mesh.js'
import {lite} from './lite.js'
import {pairs,walls,shade} from './majad.js'
import {Site,frame,flat,plates,stuff,clock,grow,bench} from './kohaabi.js'
const BRONZE=0x33392f,GOLD=0xd2a02c,GRANITE=0x9b8a80,GREY=0x77797a,PALE=0xcfcabd,WOOD=0x9a6b43,LAMP=0x3d4346
const glow=()=>stuff('kuppel',{},.9).name
// A broken stone: rings of uneven corners, flat faces.
const stone=(b,R,x,y,r,z,h,ink,n=6)=>{
 const turn=R()*6,ring=(k,q)=>Array.from({length:n},(_,i)=>{const a=turn+i/n*6.2832,s=r*q*(.72+R()*.5);return [x+Math.cos(a)*s,z+h*k*(.85+R()*.3),y+Math.sin(a)*s]}),L=[ring(0,1),ring(.55,.98),ring(1,.52)],top=[x+(R()-.5)*r*.3,z+h*1.08,y+(R()-.5)*r*.3]
 for(let k=0;k<2;k++)for(let i=0;i<n;i++){const j=(i+1)%n;b.quad(L[k][i],L[k][j],L[k+1][j],L[k+1][i],'eri',flat(),shade(ink,.78+R()*.36))}
 for(let i=0;i<n;i++)b.quad(L[2][i],L[2][(i+1)%n],top,top,'eri',flat(),shade(ink,1+R()*.14))
}
const chain=(b,p,q,sag)=>{const n=lite?3:6,at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t];for(let i=0;i<n;i++)b.rod(at(i/n),at((i+1)/n),.045,0x26292a,4)}
// ---- Russalka, 1902. Its front looks along `F`, to the south; the sea is behind.
const RX=4199.3,RY=1156.2,F=-1.24
function russalka(b){
 const R=rand(1902),at=frame(RX,RY,F),P=(f,r,z)=>{const [x,y]=at(f,r);return [x,z,y]},face=d=>(u,z,out=0)=>P(d+out,-u,z),g=Math.max(...[0,1,2,3,4,5,6,7].map(i=>height(RX+Math.cos(i*.785)*12,RY+Math.sin(i*.785)*12)-b.base)),q=(...l)=>b.quad(...l)
 // The round of paving with a rim of pale slabs.
 const z=g+.12,n0=48,on=(j,r,h)=>[RX+Math.cos(j/n0*6.2832)*r,h,RY+Math.sin(j/n0*6.2832)*r]
 for(let i=0;i<n0;i++){const k=i%2?1:.97;q(on(i,0,z),on(i+1,0,z),on(i+1,12.4,z),on(i,12.4,z),'eri',flat(),shade(0xa8928a,k));q(on(i,12.4,z),on(i+1,12.4,z),on(i+1,14.6,z),on(i,14.6,z),'eri',flat(),shade(PALE,k));q(on(i,14.6,z-1.2),on(i+1,14.6,z-1.2),on(i+1,14.6,z),on(i,14.6,z),'eri',flat(),0xaaa598)}
 // The deck, shaped like a ship's bow towards the sea, with a parapet of dark granite and stairs at the front.
 const deck=[[2.6,-1.9],[2.6,1.9],[1.4,3.3],[-1.6,3.2],[-4.2,1.5],[-5.6,0],[-4.2,-1.5],[-1.6,-3.2],[1.4,-3.3]],top=z+2.3
 for(let i=0;i<deck.length;i++){const p=deck[i],s=deck[(i+1)%deck.length];q(P(p[0]*.94,p[1]*.94,z),P(s[0]*.94,s[1]*.94,z),P(...s,top),P(...p,top),'eri',flat(),shade(GREY,.92+.05*(i%3)));q(P(...p,top),P(...s,top),P(0,0,top),P(0,0,top),'eri',flat(),0x8d8b88)
  if(i){for(const [k,h0] of [[1.03,-.12],[.93,0]])q(P(p[0]*k,p[1]*k,top+h0),P(s[0]*k,s[1]*k,top+h0),P(s[0]*k,s[1]*k,top+.5),P(p[0]*k,p[1]*k,top+.5),'eri',flat(),0x6b6e70);q(P(p[0]*1.03,p[1]*1.03,top+.5),P(s[0]*1.03,s[1]*1.03,top+.5),P(s[0]*.93,s[1]*.93,top+.5),P(p[0]*.93,p[1]*.93,top+.5),'eri',flat(),0x85888a)}}
 for(let i=0;i<8;i++)b.cube(at,2.2,5.1-i*.34,-1.5,1.5,z+i*.29,z+(i+1)*.29,i%2?0x98928b:0x8f8982)
 // Boulders heaped on both sides, a tall one at each corner with a spar leaning on it.
 for(let i=0;i<(lite?46:92);i++){const s=i%2?1:-1,a=.62+R()*2.35,r=3.4+R()*2.5,f=Math.cos(a)*r*1.12,e=s*Math.sin(a)*r;if(f>2&&Math.abs(e)<2.4)continue;stone(b,R,...at(f,e),.55+R()*.5,z-.2,.5+(1-(r-3.4)/2.6)*(1.2+R()*.9),[GRANITE,0x8d7f78,0xa3897c,0x857f7c][i%4])}
 const horn=[[3,2.8],[3,-2.8],[-2.6,3.1],[-2.6,-3.1],[-5.7,0]],tip=horn.map(([f,e])=>P(f*.95,e*.93,z+3.9))
 for(const [f,e] of horn){stone(b,R,...at(f,e),1.15,z,2.1,0x97857b,7);stone(b,R,...at(f*.97,e*.97),.8,z+1.7,1.9,GRANITE,7);b.rod(P(f+.5,e*1.12,z+1.7),P(f*.95,e*.93,z+4),.11,0x202325,6)}
 for(const [i,j] of [[0,2],[2,4],[4,3],[3,1]])chain(b,tip[i],tip[j],.7);chain(b,tip[0],P(1.9,.2,z+4.7),.5);chain(b,tip[1],P(1.9,-.2,z+4.7),.5)
 // The rock itself: courses of rough granite, flat in front, steep behind.
 const n=14,H=[0,1.1,2.1,3.1,4,4.9,5.8,6.6,7.3,7.9,8.3],W=[2.05,1.95,1.9,1.7,1.62,1.42,1.36,1.2,1.12,.95,.55],row=H.map((h,k)=>Array.from({length:n},(_,i)=>{const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a),front=c>.72,r=W[k]*(front?1:.86+R()*.3);return P(front?W[k]*.8:c*r*1.05,s*r*(front?1.12:1),top+h+(k===10?0:(R()-.5)*.16))}))
 for(let k=0;k+1<row.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n,A=row[k][i],B=row[k][j],C=row[k+1][j],D=row[k+1][i],m=[0,1,2].map(v=>(A[v]+B[v]+C[v]+D[v])/4+(v===1?0:(R()-.5)*.24)),ink=shade(0xb09e93,.84+R()*.26);for(const [u,v] of [[A,B],[B,C],[C,D],[D,A]])q(u,v,m,m,'eri',flat(),shade(ink,.93+R()*.12))}
 for(let i=0;i<n;i++)q(row[10][i],row[10][(i+1)%n],P(0,0,top+8.4),P(0,0,top+8.4),'eri',flat(),0xb5a599)
 // In front the bronze relief, the name above it, and a niche with a gilded cross high up.
 const f=face(1.66),u=face(1.12),[name]=plates('reidikiri',[{t:'Русалка',font:'700 74px Georgia',ink:'#d9c98a',w:420,h:100}],{glow:.2,side:256})
 b.block(f,-1.05,1.05,top+.7,top+2.1,.16,0x3d3a32);b.block(f,-.92,.92,top+.82,top+1.98,.2,0x4c493c);b.block(f,-1,1,top+2.25,top+2.9,.06,0xa89a8f);b.quad(f(-.95,top+2.33,.09),f(.95,top+2.33,.09),f(.95,top+2.82,.09),f(-.95,top+2.82,.09),'reidikiri',name,0xffffff)
 b.block(u,-.5,.5,top+5.5,top+7.2,.1,0xa39488);b.block(u,-.36,.36,top+5.6,top+7.1,.14,0x5b534d);for(const [x0,x1,y0,y1] of [[-.05,.05,5.75,7],[-.25,.25,6.55,6.65],[-.14,.14,6.78,6.86],[-.16,.16,6.05,6.13]])b.block(u,x0,x1,top+y0,top+y1,.22,GOLD)
 angel(b,P,top+8.35)
 // The ring of posts and chains, open where the paths come in, and four lamps with their lanterns.
 const spots=[];for(let i=0;i<24;i++){const a=F+.131+i*.2618,x=RX+Math.cos(a)*14,y=RY+Math.sin(a)*14,k=frame(x,y,a);b.cube(k,-.36,.36,-.36,.36,z,z+.34,PALE);b.turned(x,y,[[z+.34,.36],[z+1,.27]],0x2f2a22,4);b.turned(x,y,[[z+1,.36],[z+1.14,.36],[z+1.38,.02]],PALE,4);spots.push([x,z+.92,y])}
 for(let i=0;i<24;i++)if(i%3!==2)chain(b,spots[i],spots[(i+1)%24],.32)
 for(const [x,y] of [[4187.5,1152.5],[4207.5,1145.2],[4194.3,1172.2],[4214.3,1164.6]])lantern(b,x,y,Math.max(z,height(x,y)-b.base))
 for(let i=0;i<8;i++){const a=F+.39+i*.7854,x=RX+Math.cos(a)*17.6,y=RY+Math.sin(a)*17.6;bench(b,x,y,a+Math.PI,0xe9e6dc,height(x,y)-b.base)}
}
function lantern(b,x,y,z){
 const ink=0x23272a;b.turned(x,y,[[z-.3,.5],[z+.3,.5],[z+.34,.32],[z+1,.26],[z+1.05,.14],[z+3.4,.08],[z+3.5,.16],[z+3.6,.06],[z+4.5,.05]],ink,8)
 const lamp=(x,y,z)=>{b.turned(x,y,[[z,.05],[z+.08,.13]],ink,6);b.post(x,y,[[z+.08,.12],[z+.5,.19]],glow(),0xf8edcd,6);b.turned(x,y,[[z+.5,.24],[z+.66,.1],[z+.8,.02]],ink,6)}
 lamp(x,y,z+4.4);for(let i=0;i<4;i++){const a=i*1.571+.5,u=x+Math.cos(a)*.75,v=y+Math.sin(a)*.75;b.rod([x,z+3.5,y],[u,z+3.75,v],.04,ink,5);lamp(u,v,z+3.75)}
}
// The bronze angel: wings up and back, the raised hand holds the cross.
function angel(b,P,z){
 const n=9,q=(A,B,C,D,k=1)=>b.quad(A,B,C,D,'eri',flat(),shade(BRONZE,k))
 // Height, half width, half depth, how far forward: the folds of the dress blow back.
 const L=[[0,.2,.2,0],[.12,.34,.4,-.1],[.7,.3,.34,-.05],[1.3,.27,.25,.03],[1.62,.2,.18,.08],[1.95,.26,.2,.1],[2.18,.24,.15,.09],[2.28,.09,.09,.1],[2.36,.08,.08,.12],[2.44,.12,.13,.13],[2.6,.13,.15,.13],[2.72,.04,.05,.12]]
 for(let k=0;k+1<L.length;k++)for(let i=0;i<n;i++){const p=(j,[h,w,d,f])=>{const a=j/n*6.2832,s=k<4?1+.12*Math.sin(j*3+h*4):1;return P(f+Math.cos(a)*d*s,Math.sin(a)*w*s,z+h)};q(p(i,L[k]),p(i+1,L[k]),p(i+1,L[k+1]),p(i,L[k+1]),i%2?1.12:.92)}
 // Each wing is a fan of feathers from the bone of the shoulder, in two rows.
 for(const s of [-1,1]){const m=9,bone=t=>[-.12-.5*t,s*(.12+1.75*t),2.05+1.25*Math.sin(t*1.75)+.15*t],top=(c,o=0)=>P(c[0]+o,c[1],z+c[2])
  for(let i=0;i<m;i++){const t=i/m,A=bone(t),B=bone((i+1)/m);for(const [len,k,o] of [[1.5,.95,0],[.75,1.2,-.05]]){const d=len*(.45+.75*t),lean=.1+.75*t,end=c=>P(c[0]-.18+o,c[1]+s*lean*d*.55,z+c[2]-d*(.95-.35*t));q(top(A,o),top(B,o),end(B),end(A),k*(i%2?1:.88))}b.rod(top(A),top(B),.075-.004*i,shade(BRONZE,1.15),5)}}
 const arm=(l,r)=>{for(let i=0;i+1<l.length;i++)b.rod(P(l[i][0],l[i][1],z+l[i][2]),P(l[i+1][0],l[i+1][1],z+l[i+1][2]),r,BRONZE,6)}
 arm([[.1,.22,2.1],[.2,.42,2.5],[.18,.5,3]],.065);arm([[.1,-.22,2.1],[.3,-.5,1.75],[.62,-.6,1.72]],.06)
 const c=(u,w)=>P(.18+w*.05,.5+w+u*.22,z+2.85+u);b.rod(c(0,0),c(1.55,0),.04,GOLD,5);for(const [u,w] of [[1.05,.36],[1.32,.18],[.55,.2]])b.rod(c(u,-w),c(u,w),.035,GOLD,5)
}
// ---- The promenade: a walk of pale concrete behind a low wall, boulders down to the water.
const edge=pairs([3500,1232.5,3513,1229,3560,1220.5,3578,1204,3604,1196.6,3662,1187.4,3697,1197,3740,1190.6,3800,1183,3850,1175.4,3900,1167.6,3958,1157.6,4000,1151,4050,1149,4090,1155.5,4128,1168])
const track=pairs([3520,1207,3560,1199,3600,1188,3650,1177.5,3700,1172,3745,1165,3800,1167,3840,1161,3870,1150,3900,1144,3950,1138,4000,1130,4030,1127,4060,1128,4100,1138,4140,1156]),beds=pairs([3545,1200,3600,1183,3640,1171,3680,1170,3775,1155,3791,1154,3805,1159,3807,1141,3826,1150,3830,1142,3853,1147,3856,1131,3880,1128,3895,1116,3930,1110,3945,1128,3960,1123,3975,1125,3985,1113,3715,1184,3780,1175,3905,1149,3930,1147,3970,1147,3990,1144])
const along=(l,step)=>{const out=[];let left=0;for(let i=0;i+1<l.length;i++){const [x,y]=l[i],[u,v]=l[i+1],d=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);let t=left;for(;t<d;t+=step)out.push([x+(u-x)*t/d,y+(v-y)*t/d,a]);left=t-d}return out}
export const shore={name:'reidi',at:[4080,1140],far:380,bare:[Array.from({length:12},(_,i)=>[RX+Math.cos(i*.5236)*16,RY+Math.sin(i*.5236)*16]),[...edge,...edge.map(([x,y])=>[x-1.5,y-9]).reverse()]],
 *build(){
  const r=new Site(RX,RY,null,19);russalka(r);const out=[r.finished({reach:700})];yield
  const b=new Site(3800,1170,0,20),R=rand(2019)
  // Its height is that of the ground a few steps inland, evened out.
  const S=along(edge,4),ground=S.map(([x,y,a])=>Math.max(...[5,8].map(d=>height(x+Math.sin(a)*d,y-Math.cos(a)*d)))),Z=ground.map((_,i)=>{let s=0,n=0;for(let k=-4;k<=4;k++){const v=ground[i+k];if(v!==undefined){s+=v;n++}}return Math.max(2.55,s/n)+.16}),p=(i,d,z)=>{const [x,y]=S[i],a=((S[i-1]||S[i])[2]+S[i][2])/2;return [x+Math.sin(a)*d,Z[i]+z,y-Math.cos(a)*d]}
  for(let i=0;i+1<S.length;i++){const w=(d0,z0,d1,z1,ink)=>b.quad(p(i,d0,z0),p(i+1,d0,z0),p(i+1,d1,z1),p(i,d1,z1),'eri',flat(),shade(ink,i%2?1:.97));w(.6,0,5.6,0,0xc8c5bb);w(5.6,0,5.6,-.7,0xb3b0a7);w(.6,0,.6,.55,0xbdbab1);w(.6,.55,0,.55,0xd2cfc6);w(0,.55,0,-1.4,0xa9a69d)
   if(!lite||i%2)for(let k=0;k<4;k++){const [x,,y]=p(i,-1.1-k*1.5-R()*.8,0),h=height(x,y);if(h<-.3&&k>2)continue;stone(b,R,x+(R()-.5)*3,y+(R()-.5),.75+R()*.6,Math.max(-.5,Math.min(Z[i]-.6-k*.62,Math.max(h,Z[i]-1.1-k*.62))),.8+R()*.4,[0xa98f80,0x9a8d86,0xb39a88,0x8b8580][k],5)}
   if(i%3===1){const [x,,y]=p(i,6.3,0);bench(b,x,y,S[i][2]+Math.PI/2,WOOD,Z[i])}}
  yield
  // Lamps: a round hat over a cup of light, along the walk and along the cycle track.
  const lamp=(x,y,z)=>{b.turned(x,y,[[z,.1],[z+5,.055]],LAMP,6);b.post(x,y,[[z+5,.07],[z+5.3,.42]],glow(),0xf4f1e6,8);b.turned(x,y,[[z+5.3,.5],[z+5.4,.46],[z+5.45,.02]],LAMP,10)}
  S.forEach((_,i)=>{if(i%7===3){const [x,z,y]=p(i,6.1,0);lamp(x,y,z)}});for(const [x,y,a] of along(track,30)){const u=x+Math.sin(a)*3.2,v=y-Math.cos(a)*3.2;lamp(u,v,height(u,v))}
  // Beds of low shrubs and grasses, in the reddish and yellow of the planting.
  b.loose();beds.forEach(([x0,y0],i)=>{for(let k=0;k<(lite?6:13);k++){const x=x0+(R()-.5)*8,y=y0+(R()-.5)*4.6,h=.4+R()*.55,w=.35+R()*.3;b.turned(x,y,[[-.1,w*.7],[h*.55,w],[h,w*.35]],[0x7f8b3c,0x84593e,0xa39147,0x5f7a37,0x755144][(i+k%2)%5],5)}})
  // Resting places under wooden pergolas, and climbing nets on the play yards.
  b.level();for(const [x,y,a] of [[3614,1190.5,-.16],[3817,1174,-.15],[3752,1181,-.13]]){const z=height(x,y)+.05,at=frame(x,y,a),post=0x8a6544;for(const f of [-5,0,5])for(const r of [-2,2])b.cube(at,f-.1,f+.1,r-.1,r+.1,z-.3,z+2.7,post);for(const r of [-2,2])b.cube(at,-5.6,5.6,r-.07,r+.07,z+2.7,z+2.92,post);for(let i=0;i<14;i++)b.cube(at,-5.5+i*.84,-5.4+i*.84,-2.6,2.6,z+2.92,z+3.08,0x9b7450);for(const f of [-3.2,1,3.4])bench(b,...at(f,0),a+1.57,WOOD,z)}
  for(const [x,y] of [[3871,1163.5],[3885,1161.5],[3728,1181]]){const z=height(x,y),c=(j,t)=>[x+Math.cos(j*1.0472)*4*(1-t),z+.2+4.3*t,y+Math.sin(j*1.0472)*4*(1-t)];b.rod([x,z,y],[x,z+4.6,y],.09,0x9b7450,6);for(let k=0;k<6;k++){b.rod(c(k,0),c(k,1),.03,0x2f6f58,4);for(let i=0;i<4;i++)b.rod(c(k,i*.22),c(k+1,i*.22),.022,0x2f6f58,3)}}
  out.push(b.finished({reach:900,cast:[]}));return out}}
// ---- The way in to the Song Festival Grounds from the car park: two low houses of limestone and a row of gates between them.
const north=pairs([4611.9,1444.2,4616.9,1454.9,4627.8,1450.7,4622.9,1439.5]),south=pairs([4596.3,1400.4,4600.7,1398.3,4605.6,1410.2,4601.2,1411.9])
export const songs={name:'laululava',at:[4600,1425],far:330,gone:[grow(north,3),grow(south,3)],
 *build(){
  const b=new Site(4605,1425,null,60);b.rise+=Math.max(0,...[...north,...south].map(([x,y])=>height(x,y)-b.base))+.05
  for(const p of [north,south]){for(const f of walls(clock(p))){const n=Math.floor(f.l/2.7),hole=(_,i)=>{const c=f.l*(i+.5)/n;return [c-.95,c+.95,1,2.3,'liistud',{ink:0x6d5a45,deep:.15}]};b.wall(f,-1.2,2.75,'paas',0xf0ece0,f.l>6?Array.from({length:n},hole):[[f.l/2-.5,f.l/2+.5,.05,2.15,'uks',{ink:0x5a4a3a,deep:.12}]])}
   const o=clock(grow(p,.7));for(const f of walls(o))b.block(f,0,f.l,2.75,3.08,.02,0xe6e4dc);b.lid(o,3.08,0x9b9d9a);b.lid(o,2.76,0xc9c6bc)}
  const A=[4606.2,1411.5],B=[4618.8,1437.6],l=Math.hypot(B[0]-A[0],B[1]-A[1]),at=frame(...A,Math.atan2(B[1]-A[1],B[0]-A[0])),m=8,X=Array.from({length:m+1},(_,i)=>.3+i*(l-.6)/m),steel=0x30363a
  for(const u of X){b.cube(at,u-.3,u+.3,-.3,.3,-1,2.45,0xc4baa2,'paas');b.cube(at,u-.37,u+.37,-.37,.37,2.45,2.6,0xdedbd1)}
  for(let i=0;i<m;i++){const a=X[i]+.34,c=X[i+1]-.34,n=Math.round((c-a)/.2);for(const h of [.2,1.95])b.cube(at,a,c,-.03,.03,h,h+.07,steel);for(let k=0;k<=n;k++){const u=a+(c-a)*k/n,p=(d,z)=>{const [x,y]=at(u+d,0);return [x,z,y]};b.quad(p(-.018,.15),p(.018,.15),p(.018,2.05),p(-.018,2.05),'eri',flat(),steel)}}
  return [b.finished({reach:500})]}}
