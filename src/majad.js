// Houses by the line that the city has no photograph of and that one would know at once: Balti jaama turg and the
// corner of Tõnismägi. Drawn by hand from what they look like; plans are from OpenStreetMap, heights of storeys are reckoned.
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
import {more} from './sadam.js'
import {built} from './noblessner.js'
import {built as regatta} from './regatt.js'
// ---- One picture for all of them: 4 × 4 tiles, each for a piece of wall of 3 × 3 m or for one window, door or sign.
const N=256,PAD=8,I=N-2*PAD,tiles={}
const speck=(c,r,n,a=.06)=>{for(let i=0;i<n;i++){c.fillStyle='rgba('+(r()<.5?'255,255,255,':'0,0,0,')+a*(.4+r())+')';c.fillRect(r()*I,r()*I,1+r()*7,1+r()*2)}}
// Glass with the sky in it. Kept dark, for at night the dark parts are what shines.
const glass=(c,x,y,w,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#53656f');g.addColorStop(.45,'#2f3d46');g.addColorStop(1,'#1e282e');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='#ffffff12';c.beginPath();c.moveTo(x,y+h*.6);c.lineTo(x+w*.7,y);c.lineTo(x+w,y);c.lineTo(x,y+h*.85);c.fill()}
const stones=(c,r,rows,wide,tone,joint,round)=>{c.fillStyle=joint;c.fillRect(0,0,I,I);const h=I/rows;for(let j=0;j<rows;j++){let x=-r()*wide;while(x<I){const w=wide*(.55+r()*.9),k=tone[r()*tone.length|0];c.fillStyle=k;c.fillRect(x+1,j*h+1,w-2,h-2);c.fillStyle='rgba(255,250,235,'+(.10+r()*.14)+')';c.fillRect(x+1,j*h+1,w-2,round);c.fillStyle='rgba(30,26,20,'+(.12+r()*.2)+')';c.fillRect(x+1,(j+1)*h-1-round,w-2,round);x+=w}}}
const draw=[
 ['krohv',(c,r)=>{c.fillStyle='#fbfaf7';c.fillRect(0,0,I,I);speck(c,r,1500,.035)}],
 ['paas',(c,r)=>{stones(c,r,17,34,['#b3a993','#a89d88','#bdb4a0','#9c927f','#c6bea9','#ada18a'],'#8b8272',2);speck(c,r,900)}],
 ['rustik',(c,r)=>{stones(c,r,8,58,['#c2b9a4','#b3a993','#cbc3b0','#aba18c'],'#6f685b',6);speck(c,r,1200,.09)}],
 // Tin with standing seams and boards of steel: near white, for the colour is given to the wall.
 ['plekk',(c,r)=>{c.fillStyle='#eceeee';c.fillRect(0,0,I,I);speck(c,r,500,.03);for(let x=0;x<I;x+=48){c.fillStyle='#0006';c.fillRect(x,0,3,I);c.fillStyle='#fff';c.fillRect(x+3,0,2,I)}}],
 ['profiil',(c,r)=>{c.fillStyle='#e6e2dd';c.fillRect(0,0,I,I);for(let x=0;x<I;x+=20){c.fillStyle='#00000073';c.fillRect(x,0,6,I);c.fillStyle='#ffffff55';c.fillRect(x+7,0,3,I)}speck(c,r,500,.05)}],
 ['liistud',(c,r)=>{c.fillStyle='#4a3526';c.fillRect(0,0,I,I);for(let y=0;y<I;y+=12){c.fillStyle=['#c99a68','#b98752','#d5aa7a','#a97a4a'][r()*4|0];c.fillRect(0,y+1,I,7);c.fillStyle='#ffffff22';c.fillRect(0,y+1,I,2)}for(const x of [0,118]){c.fillStyle='#5b3a28';c.fillRect(x,0,5,I)}}],
 ['klaas',(c,r)=>{glass(c,0,0,I,I);c.fillStyle='#a9b3b5';c.fillRect(0,0,7,I);c.fillRect(I-7,0,7,I);c.fillRect(0,0,I,7);c.fillRect(0,I-7,I,7);c.fillRect(0,I*.66,I,6)}],
 // Tall window of six panes; window with small panes above and long ones below; a plain modern one.
 ['aken',c=>{c.fillStyle='#ece8dd';c.fillRect(0,0,I,I);for(let i=0;i<2;i++)for(const [y,h] of [[10,64],[82,70],[160,70]])glass(c,14+i*110,y,102,h)}],
 ['jugend',c=>{c.fillStyle='#8b8580';c.fillRect(0,0,I,I);for(let i=0;i<4;i++)for(let j=0;j<2;j++)glass(c,14+i*54,10+j*40,48,34);for(let i=0;i<2;i++)glass(c,14+i*110,98,102,132)}],
 ['lai',c=>{c.fillStyle='#e9e9e4';c.fillRect(0,0,I,I);glass(c,12,12,64,I-24);glass(c,86,12,68,I-24);glass(c,164,12,64,I-24)}],
 ['uks',(c,r)=>{c.fillStyle='#f4efe8';c.fillRect(0,0,I,I);speck(c,r,700,.05);c.fillStyle='#0009';c.fillRect(I/2-2,58,4,I);c.fillRect(0,54,I,5);for(const x of [16,I/2+12])for(const [y,h] of [[72,70],[156,66]]){c.fillStyle='#0004';c.fillRect(x,y,92,h);c.fillStyle='#fff6';c.fillRect(x+5,y+h-6,87,6)}glass(c,12,8,I-24,40)}],
 ['silt',c=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,I,I);c.fillStyle='#23282a';c.textAlign='center';c.font='800 78px Arial';c.fillText('TURG',I/2,150,190);c.font='700 24px Arial';c.fillText('BALTI JAAMA',I/2,74,150);c.fillText('ALATES 1993',I/2,186,150)}],
 ['vitriin',(c,r)=>{const g=c.createLinearGradient(0,0,0,I);g.addColorStop(0,'#6d5b41');g.addColorStop(1,'#2a2622');c.fillStyle=g;c.fillRect(0,0,I,I);for(let j=0;j<3;j++)for(let i=0;i<14;i++){c.fillStyle=['#7a4a34','#6f6538','#46553f','#4a5a66','#8a7a5a'][r()*5|0];const h=18+r()*26;c.fillRect(8+i*16,86+j*56-h,12,h)}c.fillStyle='#9fb2bd2e';c.beginPath();c.moveTo(0,150);c.lineTo(150,0);c.lineTo(220,0);c.lineTo(0,220);c.fill();c.fillStyle='#2a2d2e';for(const x of [0,I/2-4,I-8])c.fillRect(x,0,8,I);c.fillRect(0,0,I,10);c.fillRect(0,I-14,I,14)}],
 ['betoon',(c,r)=>{c.fillStyle='#d6d4cd';c.fillRect(0,0,I,I);speck(c,r,1400,.05);c.fillStyle='#0000001f';for(const y of [0,80,160])c.fillRect(0,y,I,2);c.fillRect(0,0,2,I);for(let i=0;i<40;i++){c.fillStyle='#00000009';c.fillRect(r()*I,0,3+r()*8,I)}}],
 ['kiri',c=>{c.fillStyle='#d6d4cd';c.fillRect(0,0,I,I);c.fillStyle='#4c4d4b';c.textAlign='center';c.font='800 76px Arial';c.fillText('VABAMU',I/2,146,216)}],
 ['pikk',c=>{glass(c,0,0,I,I);c.fillStyle='#2d3234';for(let i=0;i<=6;i++)c.fillRect(Math.min(I-5,i*I/6-2),0,5,I);c.fillRect(0,0,I,9);c.fillRect(0,I-9,I,9)}]
]
draw.forEach(([k],i)=>tiles[k]=i)
export function skin(){
 if(mats.eri)return
 const map=canvas(N*4,N*4,c=>draw.forEach(([,f],i)=>{const e=document.createElement('canvas');e.width=e.height=I;f(e.getContext('2d'),rand(300+i));const x=i%4*N,y=(i>>2)*N;c.drawImage(e,x,y,N,N);c.drawImage(e,x+PAD,y+PAD)}))
 const m=mats.eri=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}),{name:'eri'});m.customProgramCacheKey=()=>'eri'
 // A window where somebody is at home has its place in the picture moved on by whole numbers: 1 from dusk, 2 only at night,
 // 3 is as bright as a shop; upwards by one means cold light.
 // Snow does not lie on the underside of a roof.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','if(vUpward.y<-.3)diffuseColor.rgb=diffuse*texture2D(map,vMapUv).rgb*vColor;\n#include <alphatest_fragment>')
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  if(dark>0.&&vMapUv.x>=1.){float home=floor(vMapUv.x),deep=1.-smoothstep(.02,.20,dot(diffuseColor.rgb,vec3(.333)));
   outgoingLight+=mix(vec3(1.,.66,.30),vec3(.86,.90,1.),step(1.,vMapUv.y))*deep*(home>2.5?1.05:.72*step(1.5*(home-1.),dark*1.6))*dark;}
  #include <opaque_fragment>`)}
 weathered(m,'build');m.userData.windows=false
}
// ---- Pieces. A part of tile `t`, from (a,c) to (b,d) of its width and height.
export const part=(t,a=0,b=1,c=0,d=1,home=0,cold=0)=>{const i=tiles[t],x=i%4*N+PAD,y=(i>>2)*N+PAD;return [home+(x+a*I)/(N*4),cold+1-(y+(1-c)*I)/(N*4),home+(x+b*I)/(N*4),cold+1-(y+(1-d)*I)/(N*4)]}
export const shade=(c,k)=>[16,8,0].reduce((s,q)=>s|Math.min(255,(c>>q&255)*k)<<q,0)
// A wall seen from outside, `p` on the left: place along it, height, distance out of it.
export function side(p,q){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,y=(q[1]-p[1])/l;return Object.assign((u,z,d=0)=>[p[0]+x*u+y*d,z,p[1]+y*u-x*d],{l,p,q})}
export class House extends Batch{
 constructor(points,seed){super(true);this.rise=1+Math.min(...points.map(q=>height(...q)));this.r=rand(seed)}
 face(f,a,b,c,d,out,t,ink=0xffffff,uv){this.quad(f(a,c,out),f(b,c,out),f(b,d,out),f(a,d,out),'eri',uv||part(t),ink)}
 // Tiles laid over a stretch of wall, cut where the tiles end.
 clad(f,a,b,c,d,out,t,ink,M=3){for(let x=a;x<b-.01;){const X=Math.min(b,(Math.floor(x/M+1e-6)+1)*M);for(let z=c;z<d-.01;){const Z=Math.min(d,(Math.floor(z/M+1e-6)+1)*M),u=Math.floor(x/M+1e-6)*M,v=Math.floor(z/M+1e-6)*M;this.face(f,x,X,z,Z,out,t,ink,part(t,(x-u)/M,(X-u)/M,(z-v)/M,(Z-v)/M));z=Z}x=X}}
 // Wall from height `c` up to a line `z` along it that bends at `bends`: a gable. The picture stays straight.
 gable(f,a,b,c,z,bends,t,ink,M=3){
  const at=[...new Set([a,b,...bends,...Array.from({length:Math.floor(b/M)},(_,i)=>(i+1)*M)])].filter(x=>x>=a&&x<=b).sort((x,y)=>x-y),X=[a]
  for(let i=0;i+1<at.length;i++){const [p,q]=[at[i],at[i+1]],u=z(p),v=z(q),mid=[];for(let k=Math.ceil(c/M)*M;k<Math.max(u,v);k+=M)if((u-k)*(v-k)<0)mid.push(p+(q-p)*(k-u)/(v-u));X.push(...mid.sort((x,y)=>x-y),q)}
  for(let i=0;i+1<X.length;i++){const [p,q]=[X[i],X[i+1]];if(q-p<.01)continue;for(let g=c;g<Math.max(z(p),z(q))-.01;){
   const V=Math.floor(g/M+1e-6)*M,h=V+M,U=Math.floor((p+q)/2/M)*M,l=Math.max(g,Math.min(h,z(p))),k=Math.max(g,Math.min(h,z(q)));this.slant([[p,g],[q,g],[q,k],[p,l]].map(v=>f(...v)),[[p,g],[q,g],[q,k],[p,l]].map(([x,y])=>[(x-U)/M,(y-V)/M]),t,ink);g=h}}
 }
 // Four corners that are no rectangle, each with its own place in the tile.
 slant(P,at,t,ink){this.quad(...P,'eri',[0,0,1,1],ink);const e=this.part('eri').uv,n=e.length-8;at.forEach(([x,y],j)=>{const w=part(t,x,1,y,1);e[n+j*2]=w[0];e[n+j*2+1]=w[1]})}
 // A block on the wall, without its back.
 block(f,a,b,c,d,out,ink,t='krohv',from=0){const uv=part(t,.1,.4,.1,.4),Q=(...l)=>this.quad(...l.map(v=>f(...v)),'eri',uv,ink)
  Q([a,c,out],[b,c,out],[b,d,out],[a,d,out]);Q([a,d,out],[b,d,out],[b,d,from],[a,d,from]);Q([a,c,from],[b,c,from],[b,c,out],[a,c,out]);Q([a,c,from],[a,c,out],[a,d,out],[a,d,from]);Q([b,c,out],[b,c,from],[b,d,from],[b,d,out])}
 // A wall with holes [from, to, bottom, top, tile, {ink, deep, trim, home}], each with its jambs.
 wall(f,c,d,t,ink,holes=[],a=0,b=f.l,out=0){
  const z=[...new Set([c,d,...holes.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=c&&v<=d).sort((x,y)=>x-y)
  for(let i=0;i+1<z.length;i++){let x=a;for(const h of holes.filter(h=>h[2]<z[i+1]-.001&&h[3]>z[i]+.001).sort((x,y)=>x[0]-y[0])){if(h[0]>x)this.clad(f,x,h[0],z[i],z[i+1],out,t,ink);x=Math.max(x,h[1])}if(x<b)this.clad(f,x,b,z[i],z[i+1],out,t,ink)}
  for(const [u,v,g,h,k,o={}] of holes){
   const e=out-(o.deep??.18),J=shade(o.jamb??ink,.8),uv=part('krohv',.1,.3,.1,.3),Q=(...l)=>this.quad(...l.map(v=>f(...v)),'eri',uv,J)
   this.face(f,u,v,g,h,e,k,o.ink,part(k,0,1,0,1,o.home??this.home(),this.cold))
   Q([u,g,out],[u,g,e],[u,h,e],[u,h,out]);Q([v,g,e],[v,g,out],[v,h,out],[v,h,e]);Q([u,h,e],[v,h,e],[v,h,out],[u,h,out]);Q([u,g,out],[v,g,out],[v,g,e],[u,g,e])
   if(o.trim){const [w,tone]=o.trim;for(const q of [[u-w,u,g,h+w],[v,v+w,g,h+w],[u,v,h,h+w]])this.block(f,...q,out+.05,tone,'krohv',out);this.block(f,u-w,v+w,g-.12,g,out+.12,tone,'krohv',out)}
  }
 }
 // Who is at home: about every fourth window at night, fewer of them already at dusk.
 home(){const q=this.r();this.cold=this.r()<.2?1:0;return q<.16?1:q<.27?2:0}
 rod(a,b,r,ink,n=4,r2=r){const uv=part('krohv',.1,.2,.1,.2),A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A).normalize(),u=new T.Vector3(Math.abs(d.y)>.8?1:0,Math.abs(d.y)>.8?0:1,0).cross(d).normalize(),v=d.clone().cross(u),P=(c,i,q)=>[0,1,2].map(k=>c[k]+q*(u.getComponent(k)*Math.cos((i+.5)/n*6.2832)+v.getComponent(k)*Math.sin((i+.5)/n*6.2832)));for(let i=0;i<n;i++)this.quad(P(a,i,r),P(a,i+1,r),P(b,i+1,r2),P(b,i,r2),'eri',uv,ink)}
 // Any four corners, cut into pieces about as large as the tile.
 sheet(a,b,c,d,t,ink,M=3,home=0){
  const L=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k),far=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i])),n=Math.max(1,Math.round(Math.max(far(a,b),far(d,c))/M)),m=Math.max(1,Math.round(Math.max(far(a,d),far(b,c))/M)),uv=part(t,0,1,0,1,home)
  const P=(i,j)=>L(L(a,b,i/n),L(d,c,i/n),j/m);for(let i=0;i<n;i++)for(let j=0;j<m;j++)this.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),'eri',uv,ink)
 }
 // A level lid over any plan [[east, north], ...].
 lid(q,z,ink){const e=this.part('eri').uv,n=e.length,u=part('krohv',.5,.5,.5,.5);this.flat([q.flat()],z,'eri',4,ink);for(let i=n;i<e.length;i+=2){e[i]=u[0];e[i+1]=u[1]}}
 // Hipped roof on four corners, the first side a long one; and a slope from one ring of corners up to another.
 hip([A,B,C,D],z,h,t,ink){const m=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k),far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),a=m(A,D,.5),b=m(B,C,.5),k=Math.min(.49,far(A,D)/2/far(a,b)),r=m(a,b,k),s=m(b,a,k),P=(q,y)=>[q[0],y,q[1]];for(const q of [[A,B,s,r],[B,C,s,s],[C,D,r,s],[D,A,r,r]])this.sheet(P(q[0],z),P(q[1],z),P(q[2],z+h),P(q[3],z+h),t,ink,4)}
 slope(q,w,z,y,t,ink){q.forEach((a,i)=>{const j=(i+1)%q.length;this.sheet([a[0],z,a[1]],[q[j][0],z,q[j][1]],[w[j][0],y,w[j][1]],[w[i][0],y,w[i][1]],t,ink)})}
 done(scene,reach=900){this.finish(scene,{cast:['eri'],reach})}
}
// ---- Balti jaama turg (Koko, 2017): old limestone warehouses under one folded tin roof that runs out into points at both ends.
// Plan in metres along Kopli street from the corner by Telliskivi, and back from the street (negative).
const [CO,SI]=[.8643,-.503],spot=(u,w)=>[840+u*CO-w*SI,964.65+u*SI+w*CO],TIN=0x3f484d,RUST=0x92604b,STEEL=0x84503f
// Ridges and valleys from the street backwards: places [along, back, height] from one end to the other.
const folds=[[[0,0,6.2],[108,0,6.2],[132.6,-2.6,12.4]],[[-1.5,-8,9.8],[104,-8,10],[132.6,-2.6,12.4]],[[-3.2,-17,6.9],[124.9,-17,6.9]],[[-8.6,-25.5,10.4],[120.4,-25.5,11]],[[-13.8,-34.5,6.9],[115.6,-34.5,6.9]],[[-19,-43.5,10.6],[110.8,-43.5,11]],
 [[-23.4,-51,7.2],[106.8,-51,6.9]],[[-27.6,-58.3,12.6],[-8,-58.3,11.2],[100,-58.3,12]],[[-21.5,-65.5,7.2],[94.3,-65.5,6.9]],[[-16.5,-73,10.6],[94.2,-73,10.8]],[[-10.4,-81.6,6.2],[94.2,-81.6,6.2]]]
const along=(l,u)=>{let i=0;while(i<l.length-2&&u>l[i+1][0])i++;const [a,b]=[l[i],l[i+1]],k=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*k)}
const over=(u,w)=>{for(let i=0;i<10;i++){const a=along(folds[i],u),b=along(folds[i+1],u);if(w<=a[1]+.01&&w>=b[1])return a[2]+(b[2]-a[2])*(w-a[1])/(b[1]-a[1]||1)}return 6}
// The two squares before it: clinker of a warm colour with winding bands of grey, square by square of the map.
const squares=[['walk#1,2',[755,957,797,947,787,923,784,912,768,919,752,921,752,942],[754,949,766,949,769,938,765,929,754,922,752,926,760,932,763,939,760,944,754,944]],
 ['walk#2,2',[944,897,954,892,973,890,975,883,968,878,950,872,916,860,886,848,881,850,890,864,905,879,925,889],[952,883,966,887,966,884,955,879,950,873,944,871,942,874,947,878],[905,868,911,869,908,860,900,855,895,853,894,856,902,862]]]
function market(scene){
 const f=new Batch(true);for(const [m,all,...band] of squares)if(mats[m]){f.flat([all],.17,m,3,0xf4dccb,()=>false,.02);for(const l of band)f.flat([l],.185,m,3,0xc9ccce,()=>false,.02)}
 f.finish(scene,{reach:300})
 const b=new House([spot(60,-10)],901),G=(x,y)=>1+height(x,y)-b.rise,P=(u,w,z)=>{const [x,y]=spot(u,w);return [x,z,y]},S=(u,w,U,W)=>side(spot(u,w),spot(U,W))
 // The roof: tin above, laths of wood beneath where one can stand under it, a dark edge all round.
 const flat=l=>l.map(q=>P(...q)),less=(q,d)=>[q[0],q[1],q[2]-d]
 for(let i=0;i<10;i++){
  const A=folds[i],B=folds[i+1],cuts=[...new Set([...A,...B].slice().map(q=>q[0]).filter(u=>u>Math.max(A[0][0],B[0][0])&&u<Math.min(A.at(-1)[0],B.at(-1)[0])))].sort((x,y)=>x-y)
  const row=[[A[0],B[0]],...cuts.map(u=>[along(A,u),along(B,u)]),[A.at(-1),B.at(-1)]]
  for(let k=0;k+1<row.length;k++){const [a,c]=row[k],[d,e]=row[k+1];b.sheet(...flat([c,e,d,a]),'plekk',TIN,5)}
  // Under the roof: the ends, and all of the open market.
  const from=[78,78,78,78,106,106,100,100,94,94][i],to=[1,1,6,6,-11,-11,-9,-9,-11,-11][i]
  for(let k=0;k+1<row.length;k++){const [a,c]=row[k],[d,e]=row[k+1];for(const [x,y] of [[-99,to],[from,199]]){
   const q=(l,m,v)=>m[0]-l[0]<.01?l:l.map((w,j)=>w+(m[j]-w)*Math.max(0,Math.min(1,(v-l[0])/(m[0]-l[0])))),A1=q(a,d,x),A2=q(a,d,y),B1=q(c,e,x),B2=q(c,e,y);if(A2[0]-A1[0]+B2[0]-B1[0]>1)b.sheet(...flat([A1,A2,B2,B1].map(v=>less(v,.42))),'liistud',0xffffff,3)}}
  for(const [a,c] of [[B[0],A[0]],[A.at(-1),B.at(-1)]])b.quad(...flat([less(a,.55),less(c,.55),c,a]),'eri',part('plekk',0,.9),0x343c40)
  // Glass along the ridges.
  if(i%2)for(const u of [14,42,70]){const r=along(A,u),R=along(A,u+15);for(const L of [folds[i-1],B]){const v=along(L,u),V=along(L,u+15),k=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t+(j===2?.07:0));b.quad(...flat([k(r,v,.32),k(R,V,.32),k(R,V,.04),k(r,v,.04)]),'eri',part('pikk',0,1,0,1,1),0xc4d2d8)}}
 }
 for(const l of [folds[0],folds[10]])for(let k=0;k+1<l.length;k++){const [a,c]=[l[k],l[k+1]],n=Math.ceil((c[0]-a[0])/12);for(let j=0;j<n;j++){const m=t=>a.map((v,i)=>v+(c[i]-v)*t),p=m(j/n),q=m((j+1)/n);b.quad(...flat([less(p,.95),less(q,.95),q,p]),'eri',part('plekk'),0x343c40)}}
 const pane=(f,a,e,c,d,t='vitriin',home=3)=>[a,e,c,d,t,{home,deep:.12,jamb:0x2f3335}],small=(a,c)=>[a,a+1.7,c,c+2,'klaas',{jamb:0x9f957f,deep:.4}]
 // By the street: boards of rusty steel, an old limestone house between them, and the open market.
 const top=5.5,k1=S(18,-1,0,-1),k2=S(46,-1,18,-1),k3=S(79,-1,46,-1)
 b.wall(k1,-1.2,top,'profiil',RUST,[pane(k1,2,5,.5,3.4),pane(k1,5.2,8.2,.5,3.4),[11,16.4,3.9,4.8,'pikk',{home:1}]])
 b.wall(k2,-1.2,top,'paas',0xffffff,[small(2,2.9),small(7,2.9),pane(k2,11,14,.3,3.1),small(16.4,2.9),small(20.6,2.9),pane(k2,23.8,26.4,.3,3.1)])
 b.wall(k3,-1.2,top,'profiil',RUST,[[1.6,9.4,3.7,4.7,'pikk',{home:1}],pane(k3,12,15,.4,3.3),pane(k3,15.2,18.2,.4,3.3),pane(k3,18.4,21.4,.4,3.3),[23.6,31.4,3.7,4.7,'pikk',{home:2}]])
 for(const [f,l] of [[k1,18],[k2,28],[k3,33]]){b.block(f,0,l,-1,.45,.12,0x8d8b85,'betoon');b.quad(f(0,top,0),f(l,top,0),f(l,top,1),f(0,top,1),'eri',part('liistud'),0xbfb2a4)}
 // End of the street wing, seen from the open market.
 const e1=S(79,-16.5,79,-1);b.wall(e1,-1.2,5.6,'paas',0xffffff,[small(3,3.2),pane(e1,7,10,0,2.8)]);b.gable(e1,0,e1.l,5.6,x=>over(79,x-16.5)-.45,[8.5],'paas',0xffffff)
 // The two long warehouses with their gables, and glass in the passage between them.
 const gable=(u,w,W,dir,holes)=>{const f=dir>0?S(u,W,u,w):S(u,w,u,W),at=x=>dir>0?W+x:w-x,l=w-W;b.wall(f,-1.2,5.6,'paas',0xffffff,holes);b.gable(f,0,l,5.6,x=>Math.max(5.6,over(u,at(x))-.42),folds.map(q=>dir>0?along(q,u)[1]-W:w-along(q,u)[1]).filter(x=>x>0&&x<l),'paas',0xffffff)}
 gable(-11.6,-33.8,-53.2,-1,[pane(0,8.3,11,0,2.6),small(8.8,3.4)]);gable(-11.6,-63.4,-81.4,-1,[pane(0,7,10,0,2.7),small(7.7,3.4),small(13,1)])
 gable(107,-33.8,-53.2,1,[pane(0,8,11,0,2.7),small(8.6,3.4),small(3.4,1)]);gable(94,-63.4,-81.4,1,[pane(0,7.6,10.6,0,2.7),small(8.2,3.4)])
 const long=(f,l)=>{const h=[];for(let u=5;u<l-4;u+=6.4)h.push(small(u,1.4));b.wall(f,-1.2,5.7,'paas',0xffffff,h)};long(S(107,-33.8,-11.6,-33.8),118);long(S(-11.6,-53.2,107,-53.2),118);long(S(-11.6,-81.4,94,-81.4),105);long(S(94,-63.4,-11.6,-63.4),105)
 for(const [f,h] of [[S(-6,-63.4,-6,-53.2),10],[S(98,-53.2,98,-63.4),10],[S(4,-33.8,4,-17),8.2],[S(76,-17,76,-33.8),8.2]])for(let u=0;u<f.l-.5;u+=3.4){const U=Math.min(f.l,u+3.4);b.block(f,u,U,-1.2,.1,.04,0x8d8b85,'betoon');b.face(f,u,U,.1,3.2,0,'klaas',0xffffff,part('klaas',0,1,0,1,3));b.face(f,u,U,3.2,h*.8,0,'klaas',0xe6e6e6,part('klaas',0,1,0,1,1))}
 // The wing that runs out towards Telliskivi: a closed shed, then only roof.
 const wing=(q,w)=>{const l=Math.hypot(69.5,48.5),x=69.5/l,y=48.5/l;return [-x*q+y*w,-y*q-x*w]},z=q=>5.4+Math.max(0,q-46)*.13,W=(q,w,h)=>P(...wing(q,w),h),deep=q=>Math.min(12.4,11+q*.03,Math.max(.05,(84.7-q)*.42))
 const o1=side(spot(...wing(0,1)),spot(...wing(60,1))),h1=[];for(let u=4;u<54;u+=11)h1.push([u,u+7.6,3.2,4.1,'pikk',{home:u%3?1:2}]);b.wall(o1,-1.2,4.7,'profiil',RUST,h1);b.block(o1,0,60,-1,.1,.12,0x8d8b85,'betoon')
 const i1=side(spot(...wing(56,11.5)),spot(...wing(2,11.5)));b.wall(i1,-1.2,4.8,'profiil',RUST,[8,14,20,30,36].map(u=>pane(0,u,u+3,.2,2.9)));b.clad(side(spot(...wing(60,11.5)),spot(...wing(60,1))),0,10.5,-1.2,5,0,'profiil',RUST)
 for(let q=0;q<84;q+=6){const Q=Math.min(84.6,q+6),r=q=>z(q)+1.1*Math.min(1,deep(q)/9);for(const [w0,w1,f] of [[0,.45,0],[.45,1,1]])b.sheet(...[[q,w0],[Q,w0],[Q,w1],[q,w1]].map(([s,w])=>W(s,deep(s)*w,w0&&w===1||!w0&&w===0?z(s):r(s))),'plekk',TIN,5)
  b.sheet(...[[q,1],[Q,1],[Q,0],[q,0]].map(([s,w])=>W(s,deep(s)*w,z(s)-.4)),'liistud',0xffffff,3)
  for(const w of [0,1])b.quad(...[[q,-.6],[Q,-.6],[Q,0],[q,0]].map(([s,h])=>W(s,deep(s)*w,z(s)+h)),'eri',part('plekk'),0x343c40)}
 // Trees of steel that carry the roof, and a fence on a low wall round the open market.
 const tree=(u,w,h=2.9,s=4,Z=over)=>{b.rod(P(u,w,-1.2),P(u,w,h),.2,STEEL,6);for(const [x,y] of [[1,1],[-1,1],[1,-1],[-1,-1],[.2,1.3],[-.2,-1.3]]){const U=u+x*s*.75,V=w+y*s*.8;b.rod(P(u,w,h),P(U,V,Z(U,V)-.5),.1,STEEL,4,.08)}}
 for(const u of [88,98,108,118])tree(u,-5,2.9,3.2);for(const u of [86,97,108,118])tree(u,-17.5);for(const w of [-34,-51])tree(112,w,2.8,3);for(const w of [-51,-65.5])tree(-17.5,w);tree(-9,-24,2.9,3)
 for(const q of [63,71]){const [u,w]=wing(q,deep(q)*.5);tree(u,w,2.8,q>66?1.6:2.6,()=>z(q))}
 const f1=S(79,-1,127,-1),f2=S(127,-1.6,108,-37);for(const f of [f1,f2])for(let u=0;u<f.l;u+=2.4){const U=Math.min(f.l,u+2.4),[x,,y]=f(u,0),g=G(x,y);b.block(f,u,U,g-.5,g+.6,.15,0xb9b5aa,'betoon',-.15);b.rod(f(u,g+.5),f(u,g+2.7),.045,0x24282a);b.rod(f(u,g+2.6),f(U,g+2.6),.03,0x24282a);b.rod(f(u,g+1.6),f(U,g+1.6),.02,0x24282a)}
 // Stalls of pale wood.
 for(let i=0;i<7;i++){const f=S(84+i*5,-9-(i%2)*4,84+i*5+3.2,-9-(i%2)*4),[x,,y]=f(1.6,0),g=G(x,y);b.block(f,0,3.2,g-.3,g+1,.8,0xb98a52,'krohv',-.8);b.block(f,.2,3,g+1,g+1.25,.6,[0x9c3f34,0x5c7d3d,0xc98a35,0xa9a08d][i%4],'krohv',-.6)}
 // The sign, six-sided, hung in the middle gable at both ends and towards the station.
 for(const [u,w,h,d] of [[-25,-58.3,8.7,-1],[96,-58.3,8.2,1],[117,-25.5,8,1]]){const f=d>0?S(u,w-2.1,u,w+2.1):S(u,w+2.1,u,w-2.1),q=(x,y,o)=>f(x*4.2,h+(y-.5)*2.6,o)
  for(const [y0,y1,a0,a1] of [[0,.26,.5,0],[.26,.74,0,0],[.74,1,0,.5]]){const A=x=>x*.62;{const c=[[A(a0),y0],[1-A(a0),y0],[1-A(a1),y1],[A(a1),y1]];b.slant(c.map(([x,y])=>q(x,y,.12)),c,'silt',0xffffff)};b.quad(q(A(a0)-.02,y0-.02,.05),q(1-A(a0)+.02,y0-.02,.05),q(1-A(a1)+.02,y1+.02,.05),q(A(a1)-.02,y1+.02,.05),'eri',part('krohv'),0x23282a)}
  for(const x of [.2,.8])b.rod(q(x,1,.05),q(x,1.9,.05),.03,0x24282a,3)}
 b.done(scene)
}
// ---- The corner of Tõnismägi. Plans run clockwise, so a wall seen from outside goes from its next corner to this one.
export const pairs=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i],l[i+1]]);return o},walls=q=>q.map((a,i)=>side(q[(i+1)%q.length],a))
// The same plan with every side moved in by `d` metres.
const inset=(q,d)=>q.map((b,i)=>{const a=q.at(i-1),c=q[(i+1)%q.length],n=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[1]-p[1])/l,(p[0]-q[0])/l]},u=n(a,b),v=n(b,c),k=d/(1+u[0]*v[0]+u[1]*v[1]);return [b[0]+(u[0]+v[0])*k,b[1]+(u[1]+v[1])*k]})
// Windows in `n` even bays, on each of the storeys whose sills are given.
const bays=(l,n,sills,w,h,t,o,a=0)=>sills.flatMap(z=>Array.from({length:n},(_,i)=>{const m=a+(i+.5)*(l-a*2)/n;return [m-w/2,m+w/2,z,z+h,t,o]}))
// Toompuiestee 3: ochre ground floor, two pale storeys with white pilasters, middle part with an attic, hipped blue tin roof.
function toompuiestee(scene){
 const q=pairs([1008.65,-231.43,1002.7,-236.21,996.39,-228.38,1001.97,-224.23,1005.91,-228.28,1012.04,-222.97,995.83,-206.49,985.71,-211.24,975.99,-199.34,1005.3,-189.11,1037.11,-219.46,1036.55,-221.14,1015.19,-238.15])
 const b=new House([[1028,-211]],903),W=walls(q),OCHRE=0xdcb679,PALE=0xeed9b8,WHITE=0xf6f1e6,TIN=0x7f959f,top=12.2,o={trim:[.16,WHITE],deep:.2,jamb:WHITE},g={deep:.25,jamb:OCHRE}
 W.forEach((f,i)=>{
  const front=i===9,wing=i===8,n=front?11:wing?8:Math.floor(f.l/3.6),H=[...bays(f.l,n,[1.7],1.35,2,'aken',g),...bays(f.l,n,[5.3,8.95],1.35,2.1,'aken',o)]
  if(front){const door=H.findIndex(h=>h[0]<f.l/2&&h[1]>f.l/2);H.splice(door,1)}
  b.wall(f,-3.2,.8,'betoon',0xb5b0a4);b.wall(f,.8,4.5,'krohv',OCHRE,H.filter(h=>h[2]<4));b.wall(f,4.5,top,'krohv',PALE,H.filter(h=>h[2]>4))
  b.block(f,-.06,f.l+.06,.65,.85,.1,0xa9a498);b.block(f,-.08,f.l+.08,4.4,4.72,.16,WHITE);b.block(f,-.05,f.l+.05,8.2,8.36,.09,WHITE);b.block(f,-.2,f.l+.2,11.75,12,.28,WHITE);b.block(f,-.4,f.l+.4,12,12.25,.5,WHITE)
  if(!front&&!wing)return
  for(const u of front?[.35,4,16,20,24,28,40,f.l-.35]:[.35,f.l/4,f.l/2,f.l*.75,f.l-.35])b.block(f,u-.32,u+.32,4.72,11.75,.14,WHITE)
  if(!front)return
  // The middle: a step forward, the attic over it and the red door.
  b.block(f,16,28,12.25,14,.3,PALE,'krohv',-1.2);b.block(f,15.8,28.2,14,14.3,.5,WHITE,'krohv',-1.3);for(const u of [17.2,21,24.4])b.block(f,u,u+2.4,12.6,13.7,.36,WHITE,'krohv',.3)
  b.block(f,f.l/2-1.5,f.l/2-1,-.6,4.4,.3,WHITE);b.block(f,f.l/2+1,f.l/2+1.5,-.6,4.4,.3,WHITE);b.block(f,f.l/2-1.7,f.l/2+1.7,3.7,4.4,.42,WHITE);b.face(f,f.l/2-1,f.l/2+1,.2,3.7,.12,'uks',0x9c3a2c,part('uks'));b.block(f,f.l/2-1.6,f.l/2+1.6,-.6,.2,1,0xa9a498,'betoon')
 })
 b.lid(q,top-.1,TIN)
 const F=W[9],at=(u,d)=>{const [x,,y]=F(u,0,-d);return [x,y]},roof=(l,h)=>b.hip(inset(l,-.45),top,h,'plekk',TIN)
 roof([at(44,0),at(0,0),at(0,19.2),at(44,19.2)],5.6);roof([q[8],q[9],at(41,19),q[7]],4.4);roof([at(1.5,8),at(3,28.6),at(15.4,28.4),at(15.4,8)],4.2)
 // Windows in the slope towards the street.
 for(let u=6;u<40;u+=4)if(u<15||u>28)b.quad(...[[u-.45,2.2],[u+.45,2.2],[u+.45,3.9],[u-.45,3.9]].map(([x,d])=>{const p=at(x,d);return [p[0],top+.08+(d+.45)*5.6/10.05,p[1]]}),'eri',part('klaas',0,1,0,1,b.home()),0xffffff)
 b.done(scene)
}
// Endla 2: a plain pale block of six storeys with a flat roof and a rail. Its street side is not known better than that.
function endla(scene){
 const q=pairs([987.05,-235.87,996.39,-228.38,1002.7,-236.21,1008.65,-231.43,1014.76,-238.03,998.93,-250.63]),b=new House([[1010,-243]],904),INK=0xdfdcd3
 walls(q).forEach((f,i)=>{
  const n=Math.max(1,Math.floor(f.l/3.1)),low=i===1||i===2,H=bays(f.l,n,[1.6,4.8,8,11.2,14.4,17.4],1.9,1.65,'lai',{deep:.14,jamb:INK},.5).filter(h=>!low||h[2]>14)
  if(i===4){H.splice(3,1);H.push([f.l/2+.1,f.l/2+2.1,.1,2.7,'uks',{ink:0x5a5f62,home:0,deep:.4,jamb:INK}])}
  b.wall(f,-2,.8,'betoon',0xa8a59d,H.filter(h=>h[2]<.8).map(h=>[h[0],h[1],h[2],.8,'krohv',{ink:0x3a3d3f,home:0}]));b.wall(f,.8,20,'krohv',INK,H.map(h=>h[2]<.8?[h[0],h[1],.8,h[3],h[4],h[5]]:h));b.block(f,-.1,f.l+.1,19.75,20.1,.14,0x8f9494,'krohv',-.3)
  if(i===4)b.block(f,f.l/2-.4,f.l/2+2.6,2.9,3.1,1.3,0x8f9494)
  for(let u=.2;u<f.l;u+=2)b.rod(f(u,20,-.15),f(u,21,-.15),.03,0x5c6163,3);b.rod(f(0,21,-.15),f(f.l,21,-.15),.03,0x5c6163,3);b.rod(f(0,20.55,-.15),f(f.l,20.55,-.15),.02,0x5c6163,3)
 })
 b.lid(q,19.95,0x6b6e6f);b.done(scene)
}
// Vabamu (2003): a glass storey with thin mullions and slanting braces on a base of concrete that rises off the ground at the street corner.
function vabamu(scene){
 const q=pairs([1080.86,-62.56,1073.48,-42.43,1101.01,-32.11,1116.57,-29.58,1120,-48.1]),b=new House([[1112,-42]],905),W=walls(q),CON=0xd9d7d0,z0=3.3,z1=6.9
 W.forEach((f,i)=>{
  const free=i===3?[0,11.5]:i===4?[f.l-17,f.l]:null
  if(!free)b.wall(f,-1.5,z0,'betoon',CON,i===1||i===2?bays(f.l,2,[.4],2.6,2.2,'pikk',{deep:.3,jamb:CON,home:1},2):[])
  else{
   // The base gets thinner towards the corner; under it is the way in, with glass at the back.
   const [a,c]=i===3?[11.5,f.l]:[0,f.l-17],lift=u=>i===3?(11.5-u)/11.5*2.3:(u-(f.l-17))/17*2.3;b.wall(f,-1.5,z0,'betoon',CON,[],a,c)
   const n=6;for(let k=0;k<n;k++){const u=free[0]+(free[1]-free[0])*k/n,U=free[0]+(free[1]-free[0])*(k+1)/n;b.slant([f(u,lift(u)),f(U,lift(U)),f(U,z0),f(u,z0)],[[k/n*.9,lift(u)/4],[(k+1)/n*.9,lift(U)/4],[(k+1)/n*.9,z0/4],[k/n*.9,z0/4]],'betoon',CON);b.quad(f(u,lift(u)),f(U,lift(U)),f(U,lift(U)+.4,-5),f(u,lift(u)+.4,-5),'eri',part('betoon',.1,.8,.1,.8),0x9b9992)}
   for(let u=free[0];u<free[1]-.5;u+=2.9){const U=Math.min(free[1],u+2.9);b.face(f,u,U,-1,3,-5,'pikk',0xffffff,part('pikk',0,1,0,1,2))}
   if(i===3)b.face(f,13,17.6,1.1,2.7,.03,'kiri',CON,part('kiri',0,1,.3,.7))
  }
  // Glass: panes of 3 m with their mullions, one rail, braces behind.
  const n=Math.round(f.l/3);for(let k=0;k<n;k++){const u=f.l*k/n,U=f.l*(k+1)/n;b.face(f,u,U,z0,z1,0,'pikk',0xe9f2f4,part('pikk',0,1,0,1,b.home()));if(k%2)b.rod(f(u,z0,.05),f(U,z1,.05),.045,0xb9bfc0,3)}
  b.block(f,0,f.l,z0+1.15,z0+1.22,.07,0xb9bfc0);b.block(f,-.25,f.l+.25,z1,z1+.32,.35,0xc9cbc8);b.block(f,-.03,f.l+.03,z0-.12,z0,.08,0xb9bfc0)
 })
 b.lid(inset(q,-.3),z1+.3,0x7f8483);b.done(scene)
}
// Toompea 8/2 (about 1910): rough limestone below, three pale storeys, round oriel, curved gable over the door, mansard of dark tin.
function kaitseliit(scene){
 const q=pairs([1091.88,-1.49,1100.35,.66,1099.89,2.43,1111.48,4.22,1114.68,-16.02,1099.59,-19.77,1097.56,-10.93,1094.59,-11.66,1094.25,-10.25,1091.06,-10.81,1090.08,-9.67,1090.42,-8.07,1093.29,-7.13]),b=new House([[1112,-6]],906)
 const INK=0xdddcae,EDGE=0xb9adb0,TIN=0x3d4247,top=15.2,o={trim:[.14,EDGE],deep:.22,jamb:EDGE},low={deep:.35,jamb:0xb3a993},two=(m,z,h,w=1.05)=>[[m-w-.2,m-.2,z,z+h,'jugend',o],[m+.2,m+w+.2,z,z+h,'jugend',o]]
 walls(q).forEach((f,i)=>{
  const front=i===3;let H=[],G=[]
  if(front){for(const m of [7.4,17.3]){for(const z of [5.2,8.8,12.3])H.push(...two(m,z,2.1));for(const d of [-.75,.75])G.push([m+d-.4,m+d+.4,1.5,2.9,'klaas',low])}for(const z of [5.6,9,12.4])H.push(...two(12.4,z,1.9,.9))}
  else if(f.l>7&&i!==0){const n=Math.round(f.l/3.3);H=bays(f.l,n,[5.2,8.8,12.3],1.1,2.1,'jugend',o);G=bays(f.l,n,[1.5],.9,1.4,'klaas',low)}
  b.wall(f,-1.5,4.2,'rustik',0xffffff,G);b.wall(f,4.2,top,'krohv',INK,H);b.block(f,-.1,f.l+.1,4.1,4.4,.18,0xc9c1ae);b.block(f,-.3,f.l+.3,top-.3,top,.4,EDGE)
  if(!front)return
  // The way in: a brown door under an arch of stone.
  const m=12.4,arc=(r,k)=>[m+Math.cos(k)*r,1.9+Math.sin(k)*r];b.face(f,m-1,m+1,-.1,1.9,.06,'uks',0x6b4a35,part('uks',0,1,0,.75))
  for(let k=0;k<8;k++){const a=k/8*Math.PI,c=(k+1)/8*Math.PI,P=(r,t,d)=>f(...arc(r,t),d);b.quad(P(0,a,.06),P(1,a,.06),P(1,c,.06),P(0,c,.06),'eri',part('klaas',.2,.8,.2,.5,2),0x9a8a7c);b.quad(P(1,a,.32),P(1.5,a,.32),P(1.5,c,.32),P(1,c,.32),'eri',part('rustik',.1,.3,.1,.3),0xffffff);b.quad(P(1.5,a,.32),P(1.5,a,0),P(1.5,c,0),P(1.5,c,.32),'eri',part('krohv'),0xb3a993)}
  for(const u of [m-1.5,m+1])b.block(f,u,u+.5,-1.5,1.9,.32,0xffffff,'rustik')
  // Curved gable over it.
  const g=u=>top+3.6*Math.pow(Math.max(0,Math.cos((u-m)/3.5*Math.PI/2)),.6);for(let k=0;k<14;k++){const u=m-3.5+k*.5,U=u+.5;b.slant([f(u,top-.3,.45),f(U,top-.3,.45),f(U,g(U),.45),f(u,g(u),.45)],[[.1,.1],[.2,.1],[.2,.2],[.1,.2]],'krohv',INK);b.quad(f(u,g(u),.6),f(U,g(U),.6),f(U,g(U),-4),f(u,g(u),-4),'eri',part('plekk',.3,.45),EDGE)}
  b.face(f,m-.8,m+.8,top+.5,top+2.2,.48,'jugend',0xffffff,part('jugend',0,1,0,1,b.home()));b.block(f,m-.95,m+.95,top+.35,top+.5,.6,EDGE)
  // The round oriel at the southern end.
  const R=1.9,c=2.7,P=(k,z,r=R)=>f(c-Math.cos(k/8*Math.PI)*r,z,Math.sin(k/8*Math.PI)*r)
  for(let k=0;k<8;k++){
   const Q=(z,y,t,ink,uv,r=R,s=r)=>b.quad(P(k,z,r),P(k+1,z,r),P(k+1,y,s),P(k,y,s),'eri',uv||part(t,.1,.35,.1,.4),ink)
   Q(3.2,4.4,'krohv',0xc9c1ae,0,.7,R);for(const [z,y] of [[4.4,5.3],[7.3,8.9],[10.9,12.4],[14.4,top+.5]])Q(z,y,'krohv',INK);for(const z of [5.3,8.9,12.4])Q(z,z+2,'jugend',0xffffff,part('jugend',0,.5,0,1,k%2?b.home():0));for(const z of [7.6,11.2])Q(z,z+.25,'krohv',EDGE,0,R+.08);Q(top+.4,top+.7,'krohv',EDGE,0,R+.2);Q(top+.7,top+2,'plekk',TIN,0,R+.25,R*.8);Q(top+2,top+3.4,'plekk',TIN,0,R*.8,.05)
  }
 })
 // Mansard over the main part, the small part behind it is flat.
 b.lid(q,top-.05,TIN);const r=inset([q[2],q[3],q[4],q[5]],-.25),m1=inset(r,1.7),m2=inset(r,5);b.slope(r,m1,top,top+4,'plekk',TIN);b.slope(m1,m2,top+4,top+5.9,'plekk',0x4a5055);b.lid(m2,top+5.9,TIN)
 for(const [f,l] of [[side(q[4],q[3]),[7.4,17.3]],[side(q[5],q[4]),[4.4,10.6]],[side(q[3],q[2]),[5.8]]])for(const u of l){b.block(f,u-1,u+1,top+.6,top+3,-.05,TIN,'krohv',-2.4);b.block(f,u-1.15,u+1.15,top+3,top+3.15,.1,EDGE,'krohv',-2.6);b.face(f,u-.75,u+.75,top+.9,top+2.7,-.02,'jugend',0xffffff,part('jugend',0,1,0,1,b.home()))}
 b.done(scene)
}
// ---- Which mapped houses these stand in for: a point inside each, and who draws it.
const drawn=[[864,900,market],[800,955,null],[1009,-212,toompuiestee],[1000,-239,endla],[1097,-45,vabamu],[1104,-8,kaitseliit],...more,...[...built,...regatta].map(p=>[...p,null])]
const found=new Set()
export function known(p,n,inside){const at=drawn.find(q=>inside(p,n,q[0],q[1]));if(!at)return false;if(at[2])found.add(at[2]);return true}
export function special(scene){if(!found.size)return;skin();for(const f of found)f(scene)}
