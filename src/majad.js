// Houses by the line that the city has no photograph of and that one would know at once: Balti jaama turg and the
// corner of Tõnismägi. Drawn by hand from what they look like; plans are from OpenStreetMap, heights of storeys are reckoned.
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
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
 ['aken',c=>{c.fillStyle='#5b5348';c.fillRect(0,0,I,I);for(let i=0;i<2;i++)for(const [y,h] of [[10,64],[82,70],[160,70]])glass(c,14+i*110,y,102,h)}],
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
function skin(){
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
const part=(t,a=0,b=1,c=0,d=1,home=0,cold=0)=>{const i=tiles[t],x=i%4*N+PAD,y=(i>>2)*N+PAD;return [home+(x+a*I)/(N*4),cold+1-(y+(1-c)*I)/(N*4),home+(x+b*I)/(N*4),cold+1-(y+(1-d)*I)/(N*4)]}
const shade=(c,k)=>[16,8,0].reduce((s,q)=>s|Math.min(255,(c>>q&255)*k)<<q,0)
// A wall seen from outside, `p` on the left: place along it, height, distance out of it.
export function side(p,q){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,y=(q[1]-p[1])/l;return Object.assign((u,z,d=0)=>[p[0]+x*u+y*d,z,p[1]+y*u-x*d],{l,p,q})}
class House extends Batch{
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
function market(scene){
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
// ---- Which mapped houses these stand in for: a point inside each, and who draws it.
const drawn=[[864,900,market],[800,955,null]]
const found=new Set()
export function known(p,n,inside){const at=drawn.find(q=>inside(p,n,q[0],q[1]));if(!at)return false;if(at[2])found.add(at[2]);return true}
export function special(scene){if(!found.size)return;skin();for(const f of found)f(scene)}
