// What the places by the sea are built with (linnahall.js and the harbours): one picture for old stone, steps, brick,
// plaster and the sides of ships, and the pieces that are drawn again and again: ships, boats, posts and people far off.
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
import {hanging} from './night.js'
import {street as main,across as opp,city} from './road.js'
export const near=(x,y,far)=>[main,opp].some(p=>{for(let i=0;i<p.length;i+=40){const [u,v]=p.at(i);if(Math.hypot(u-x,v-y)<far)return true}return false})
// A place on the map as seen from (x, y) looking along `a`: metres ahead and to the right.
export const facing=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return (f,r=0)=>[x+c*f+s*r,y+s*f-c*r]}
export const shade=(c,k)=>[16,8,0].reduce((s,q)=>s|Math.max(0,Math.min(255,(c>>q&255)*k))<<q,0)
export const pairs=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i],l[i+1]]);return o}
// A wall seen from outside, `p` on the left: place along it, height, distance out of it.
export function side(p,q){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,y=(q[1]-p[1])/l;return Object.assign((u,z,d=0)=>[p[0]+x*u+y*d,z,p[1]+y*u-x*d],{l,p,q})}
// Trees that the map does not have, for trees.js to plant with the others, and those it has where the aerial photo shows none.
export const grown=(x,y,k)=>{if(city.trees.some(([u,v])=>Math.hypot(u-x,v-y)<3.5))return;city.trees.push([x,y]);if(city.liigid)city.liigid+=k}
// Whether nobody walks, drives or lives at a place, nor two paces from it: a wood is planted only there.
const ringed=(p,x,y)=>{let on=false;for(let i=0,n=p.length&~1,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on},by=(p,x,y)=>Math.abs(p[0]-x)<150&&Math.abs(p[1]-y)<150&&ringed(p,x,y)
const used=(x,y)=>city.cells.some(c=>c.i===Math.floor(x/city.cell)&&c.j===Math.floor(y/city.cell)&&[...c.walk,...c.asphalt].some(rings=>rings.reduce((on,p)=>on!==ringed(p,x,y),false)))||city.houses.some(h=>by(h.p,x,y))||city.distant.some(p=>by(p,x,y))
export const wild=(x,y,r=1.8)=>![[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([a,b])=>used(x+a,y+b))
export const felled=bare=>{const keep=city.trees.map(([x,y])=>!bare(x,y));if(keep.every(Boolean))return;if(city.omad!==undefined)city.omad=keep.slice(0,city.omad).filter(Boolean).length;if(city.liigid)city.liigid=[...city.liigid].filter((_,i)=>keep[i]).join('');city.trees=city.trees.filter((_,i)=>keep[i])}
// ---- The picture: 4 × 4 tiles.
const N=256,PAD=8,I=N-2*PAD,tiles={}
const speck=(c,r,n,a=.06)=>{for(let i=0;i<n;i++){c.fillStyle='rgba('+(r()<.5?'255,255,255,':'0,0,0,')+a*(.4+r())+')';c.fillRect(r()*I,r()*I,1+r()*7,1+r()*2)}}
const runs=(c,r,n,a=.10)=>{for(let i=0;i<n;i++){const x=r()*I,w=3+r()*14,g=c.createLinearGradient(0,0,0,I*(.3+r()*.7));g.addColorStop(0,'rgba(40,34,26,'+a*r()+')');g.addColorStop(1,'rgba(40,34,26,0)');c.fillStyle=g;c.fillRect(x,0,w,I)}}
const rows=(c,r,n,wide,tone,joint)=>{c.fillStyle=joint;c.fillRect(0,0,I,I);const h=I/n;for(let j=0;j<n;j++){let x=-r()*wide;while(x<I){const w=wide*(.6+r()*.8);c.fillStyle=tone[r()*tone.length|0];c.fillRect(x+1,j*h+1,w-2,h-2);c.fillStyle='rgba(255,250,235,.12)';c.fillRect(x+1,j*h+1,w-2,2);c.fillStyle='rgba(30,26,20,.16)';c.fillRect(x+1,(j+1)*h-3,w-2,2);x+=w}}}
// Sprayed paint: fat swinging strokes with a dark edge. No letters, no one's own mark.
const spray=(c,r,n,low,high)=>{const ink=['#c9ccd0','#3f7fa8','#b0483c','#d9b23a','#5d9a62','#8a5aa0','#e9e7e0','#d8784a'];for(let i=0;i<n;i++){const x=r()*I*.8,y=low+r()*(high-low),k=.6+r()*.7,p=()=>{c.beginPath();c.moveTo(x,y);let u=x;for(let j=0;j<4;j++){c.quadraticCurveTo(u+6*k,y-26*k*(j%2?1:-1),u+13*k,y+(j%2?8:-8)*k);u+=13*k}};c.lineCap=c.lineJoin='round';p();c.strokeStyle='#1d1e22';c.lineWidth=15*k;c.stroke();const s=r;p();c.strokeStyle=ink[s()*ink.length|0];c.lineWidth=9*k;c.stroke()}}
const pane=(c,x,y,w,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#42525c');g.addColorStop(1,'#182126');c.fillStyle=g;c.fillRect(x,y,w,h)}
const LIME=['#b9b19f','#b1a895','#beb6a4','#aaa18e','#c3bcab']
const draw=[
 ['puhas',(c,r)=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,I,I);speck(c,r,1400,.04)}],
 // Sawn limestone in even courses, streaked by the rain; paving slabs with grass in the joints; ten steps one above the other.
 ['paas',(c,r)=>{rows(c,r,15,44,LIME,'#857d6c');speck(c,r,900);runs(c,r,16,.22)}],
 ['plaat',(c,r)=>{c.fillStyle='#8a867a';c.fillRect(0,0,I,I);for(let j=0;j<6;j++)for(let i=0;i<6;i++){const k=168+r()*34|0;c.fillStyle=`rgb(${k} ${k-4} ${k-16})`;c.fillRect(i*40+1,j*40+1,39,39)}speck(c,r,1300,.08);for(let i=0;i<110;i++){c.fillStyle=r()<.5?'#8a9060':'#77735f';const a=(r()*7|0)*40-2,b=r()*I;if(r()<.5)c.fillRect(a,b,2,4+r()*16);else c.fillRect(b,a,4+r()*16,2)}}],
 ['betoon',(c,r)=>{c.fillStyle='#c4c0b4';c.fillRect(0,0,I,I);speck(c,r,1700,.08);c.fillStyle='#0000002b';for(const y of [0,80,160])c.fillRect(0,y,I,2);c.fillRect(0,0,2,I);runs(c,r,30,.26)}],
 ['spray',(c,r)=>{c.fillStyle='#bdb8ab';c.fillRect(0,0,I,I);speck(c,r,1500,.07);runs(c,r,18,.2);spray(c,r,15,120,215)}],
 ['spray2',(c,r)=>{rows(c,r,12,46,LIME,'#756d5c');speck(c,r,900);runs(c,r,12,.2);spray(c,r,9,130,200)}],
 ['tellis',(c,r)=>{c.fillStyle='#a3978a';c.fillRect(0,0,I,I);const h=I/24;for(let j=0;j<24;j++)for(let i=-1;i<8;i++){const k=.82+r()*.34;c.fillStyle=`rgb(${150*k|0} ${76*k|0} ${58*k|0})`;c.fillRect(i*34+(j%2)*17+1,j*h+1,32,h-2)}speck(c,r,700,.07)}],
 // Plaster that has fallen off a limestone wall here and there.
 ['vana',(c,r)=>{rows(c,r,16,36,LIME,'#7b7362');c.fillStyle='#d8cdb2';for(let i=0;i<60;i++){c.beginPath();c.ellipse(r()*I,r()*I,22+r()*44,14+r()*30,r()*3,0,7);c.fill()}speck(c,r,1600,.08);runs(c,r,22,.26)}],
 // A deck of a ship: four cabins; a row of round ones; the wide glass of a bridge or saloon.
 ['kajut',(c,r)=>{c.fillStyle='#f2f3f3';c.fillRect(0,0,I,I);c.fillStyle='#00000022';c.fillRect(0,I-7,I,7);c.fillStyle='#ffffff';c.fillRect(0,0,I,12);for(let i=0;i<4;i++){c.fillStyle='#c5cbce';c.fillRect(i*60+11,72,38,98);pane(c,i*60+14,76,32,90)}}],
 ['ilu',(c,r)=>{c.fillStyle='#f4f4f2';c.fillRect(0,0,I,I);for(let i=0;i<4;i++){c.fillStyle='#8f979b';c.beginPath();c.arc(i*60+30,120,19,0,7);c.fill();c.fillStyle='#1d282e';c.beginPath();c.arc(i*60+30,120,14,0,7);c.fill()}}],
 ['klaas',c=>{pane(c,0,0,I,I);c.fillStyle='#dfe3e4';for(let i=0;i<=4;i++)c.fillRect(Math.min(I-6,i*I/4-3),0,6,I);c.fillRect(0,0,I,14);c.fillRect(0,I-14,I,14)}],
 // Window behind bars in a thick wall; factory window of small panes; steel door; laths of a vent; planks.
 ['vang',(c,r)=>{c.fillStyle='#8f8673';c.fillRect(0,0,I,I);pane(c,40,24,160,200);c.fillStyle='#6a5f4e';for(let i=0;i<5;i++)c.fillRect(66+i*26,24,5,200);for(let j=0;j<4;j++)c.fillRect(40,58+j*42,160,5)}],
 ['tehas',c=>{c.fillStyle='#d9d8d2';c.fillRect(0,0,I,I);for(let j=0;j<6;j++)for(let i=0;i<5;i++)pane(c,8+i*46,7+j*39,41,34)}],
 ['uks',(c,r)=>{c.fillStyle='#565f6b';c.fillRect(0,0,I,I);speck(c,r,800,.1);c.fillStyle='#15181c';c.fillRect(I/2-2,0,4,I);c.fillStyle='#ffffff1c';for(const x of [12,I/2+10])for(const y of [20,96,170])c.fillRect(x,y,96,3)}],
 ['ribid',(c,r)=>{c.fillStyle='#33342f';c.fillRect(0,0,I,I);for(let y=0;y<I;y+=24){c.fillStyle='#9c988b';c.fillRect(0,y,I,9);c.fillStyle='#c5c1b3';c.fillRect(0,y,I,3)}}],
 ['laud',(c,r)=>{for(let x=0;x<I;x+=20){const k=130+r()*44|0;c.fillStyle=`rgb(${k+10} ${k} ${k-16})`;c.fillRect(x,0,20,I);c.fillStyle='#0007';c.fillRect(x,0,2,I)}speck(c,r,900,.07)}]
]
draw.forEach(([k],i)=>tiles[k]=i)
function skin(){
 if(mats.rannik)return
 const map=canvas(N*4,N*4,c=>draw.forEach(([,f],i)=>{const e=document.createElement('canvas');e.width=e.height=I;f(e.getContext('2d'),rand(700+i));const x=i%4*N,y=(i>>2)*N;c.drawImage(e,x,y,N,N);c.drawImage(e,x+PAD,y+PAD)}))
 const m=mats.rannik=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}),{name:'rannik'});m.customProgramCacheKey=()=>'rannik'
 // As in majad.js: a window with its place in the picture moved on by whole numbers is lit, 1 from dusk, 2 at night, 3 always bright.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','if(vUpward.y<-.3)diffuseColor.rgb=diffuse*texture2D(map,vMapUv).rgb*vColor;\n#include <alphatest_fragment>').replace('#include <opaque_fragment>',`
  if(dark>0.&&vMapUv.x>=1.){float home=floor(vMapUv.x),deep=1.-smoothstep(.02,.20,dot(diffuseColor.rgb,vec3(.333)));
   outgoingLight+=mix(vec3(1.,.72,.38),vec3(.86,.90,1.),step(1.,vMapUv.y))*deep*(home>2.5?1.05:.72*step(1.5*(home-1.),dark*1.6))*dark;}
  #include <opaque_fragment>`)}
 weathered(m,'build');m.userData.windows=false
}
export const part=(t,a=0,b=1,c=0,d=1,home=0,cold=0)=>{const i=tiles[t],x=i%4*N+PAD,y=(i>>2)*N+PAD;return [home+(x+a*I)/(N*4),cold+1-(y+(1-c)*I)/(N*4),home+(x+b*I)/(N*4),cold+1-(y+(1-d)*I)/(N*4)]}
const PLAIN=part('puhas',.3,.5,.3,.5)
// ---- The pieces. All in one material, so that a place costs one drawing.
export class Shore extends Batch{
 // `z`: the height above the sea that nought means here.
 constructor(z=0,seed=1){super(true);this.rise=1+z;this.r=rand(seed);skin()}
 face(P,uv,ink){this.quad(...P,'rannik',uv||PLAIN,ink)}
 beam(a,b,r,ink,n=4,r2=r){const at=this.part('rannik').uv,k=at.length;super.beam(a,b,r,'rannik',ink,n,r2);this.plain(at,k)}
 post(x,y,rings,ink,n=8){const at=this.part('rannik').uv,k=at.length;super.post(x,y,rings,'rannik',ink,n);this.plain(at,k)}
 lid(q,z,ink){const at=this.part('rannik').uv,k=at.length;this.flat([q.flat()],z,'rannik',4,ink);this.plain(at,k)}
 plain(uv,k){for(let i=k;i<uv.length;i+=2){uv[i]=PLAIN[0]+.01;uv[i+1]=PLAIN[1]+.01}}
 // Four corners that are no rectangle, each with its own place in the tile.
 slant(P,at,t,ink){this.quad(...P,'rannik',[0,0,1,1],ink);const e=this.part('rannik').uv,n=e.length-8;at.forEach(([x,y],j)=>{const w=part(t,x,1,y,1);e[n+j*2]=w[0];e[n+j*2+1]=w[1]})}
 // Any four corners, cut into pieces about as large as the tile.
 sheet(a,b,c,d,t,ink,M=3,H=M,home=()=>0){
  const L=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k),far=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i])),n=Math.max(1,Math.round(Math.max(far(a,b),far(d,c))/M)),m=Math.max(1,Math.round(Math.max(far(a,d),far(b,c))/H)),P=(i,j)=>L(L(a,b,i/n),L(d,c,i/n),j/m)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)this.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),'rannik',part(t,0,1,0,1,home()),ink)
 }
 // A wall on `f` from a to b between two lines `lo` and `hi` along it, bent at `bends`; the courses of stone stay level.
 wall(f,a,b,lo,hi,t,ink,bends=[],M=3){
  const cut=[...new Set([a,b,...bends,...Array.from({length:Math.max(0,Math.ceil((b-a)/M))},(_,i)=>(Math.floor(a/M)+i+1)*M)])].filter(x=>x>=a&&x<=b).sort((x,y)=>x-y),low=typeof lo==='function'?lo:()=>lo,top=typeof hi==='function'?hi:()=>hi
  for(let i=0;i+1<cut.length;i++){const p=cut[i],q=cut[i+1];if(q-p<.01)continue;const l=[low(p),low(q)],h=[top(p),top(q)],U=Math.floor((p+q)/2/M)*M
   for(let V=Math.floor(Math.min(...l)/M)*M;V<Math.max(...h);V+=M){const z=(k,v)=>Math.min(h[k],Math.max(l[k],v)),P=[[p,z(0,V)],[q,z(1,V)],[q,z(1,V+M)],[p,z(0,V+M)]];if(P[3][1]-P[0][1]+P[2][1]-P[1][1]<.02)continue;this.slant(P.map(v=>f(...v)),P.map(([x,y])=>[(x-U)/M,(y-V)/M]),t,ink)}}
 }
 // A box on a street frame, and one with a picture on its sides.
 crate(at,x0,x1,z0,z1,y0,y1,ink,t,M=3,H=M,home){
  const P=(f,z,r)=>{const [e,n]=at(f,r);return [e,z,n]},C=[[x0,y1],[x1,y1],[x1,y0],[x0,y0]]
  C.forEach(([f,r],i)=>{const [g,s]=C[(i+1)%4],q=[P(f,z0,r),P(g,z0,s),P(g,z1,s),P(f,z1,r)];if(t)this.sheet(...q,t,ink,M,H,home);else this.face(q,0,ink)})
  this.face(C.map(([f,r])=>P(f,z1,r)),0,t?shade(ink,.86):ink)
 }
 // A ship's hull `L` long and `B` wide around `at`, bow ahead, from the water at `z` to its deck `d` higher.
 hull(at,L,B,z,d,ink,{bow=.28,stern=.08,sheer=.12,rake=.05,foot=0,footInk=0x7d3a30,n=9,deck=0x9b8b72,back=.8,fine=1.5}={}){
  const P=(f,h,r)=>{const [e,m]=at(f,r);return [e,h,m]},S=[]
  for(let i=0;i<=n;i++){const u=i<3?stern*i/2:stern+(1-stern-bow)*(i-2)/Math.max(1,n-6),t=i<=2?u:i>n-4?1-bow+bow*(i-(n-4))/4:u,v=Math.max(0,(t-1+bow)/bow),w=t<stern?back+(1-back)*Math.sin(t/stern*1.571):1;S.push({f:(t-.5)*L,g:(t-.5)*L-v*v*rake*L,w:B/2*w*(1-v**2.2),q:B/2*w*.93*(1-v**fine),h:d*(1+sheer*v*v+sheer*.3*Math.max(0,1-t/.25)**2)})}
  for(let i=0;i<n;i++){const a=S[i],b=S[i+1];for(const s of [1,-1]){const lay=(k,m,c)=>{const at=(o,k)=>P(o.g+(o.f-o.g)*k,z+o.h*k,s*(o.q+(o.w-o.q)*k));this.face([at(a,k),at(b,k),at(b,m),at(a,m)],0,c)};if(foot)lay(0,foot/d,footInk);lay(foot/d,1,ink)}
   this.face([P(a.f,z+a.h*.94,-a.w),P(b.f,z+b.h*.94,-b.w),P(b.f,z+b.h*.94,b.w),P(a.f,z+a.h*.94,a.w)],0,deck)}
  const a=S[0];this.face([P(a.g,z,-a.q),P(a.g,z,a.q),P(a.f,z+a.h,a.w),P(a.f,z+a.h,-a.w)],0,ink);if(foot)this.face([P(a.g-.02,z,-a.q),P(a.g-.02,z,a.q),P(a.g-.02,z+foot,a.q),P(a.g-.02,z+foot,-a.q)],0,footInk)
  return S
 }
 // A sailing boat with its sails down: hull, cabin, mast with stays, boom under a cover.
 yacht(at,L,z,ink,cover,{mast=L*1.32,canvas=true}={}){
  const P=(f,h,r=0)=>{const [e,m]=at(f,r);return [e,h,m]},B=L*.31,d=L*.1+.15,top=z+d,m=L*.08;this.hull(at,L,B,z,d,ink,{bow:.5,stern:.12,sheer:.2,foot:.12,footInk:0x33414f,n:8,deck:0xcfc6b4,back:.72,fine:1.3})
  this.crate(at,-L*.12,L*.2,top-.1,top+.42,-B*.24,B*.24,0xf0efea);for(const s of [1,-1])this.face([P(-L*.1,top+.08,s*(B*.24+.01)),P(L*.18,top+.08,s*(B*.24+.01)),P(L*.18,top+.3,s*(B*.24+.01)),P(-L*.1,top+.3,s*(B*.24+.01))],0,0x26323a)
  this.beam(P(m,top),P(m,top+mast),.075,0xd3d6d6,4,.05);this.beam(P(m,top+1.5),P(-L*.33,top+1.45),canvas?.17:.06,canvas?cover:0xc6cacb,4)
  for(const [f,r] of [[L*.49,0],[-L*.48,0]])this.beam(P(f,top,r),P(m,top+mast),.014,0x8d9498,3);for(const s of [1,-1]){this.beam(P(m-.2,top,s*B*.45),P(m,top+mast*.92),.014,0x8d9498,3);this.beam(P(m,top+mast*.55,0),P(m,top+mast*.55,s*B*.3),.03,0xc6cacb,3)}
 }
 // A motor boat: hull and a glazed cabin.
 launch(at,L,z,ink,roof=0xeeeeea){const d=L*.13+.1;this.hull(at,L,L*.34,z,d,ink,{bow:.45,stern:.1,sheer:.25,foot:.1,footInk:0x2f3a44,n:8,deck:0xd8d4c8,back:.9});this.crate(at,-L*.15,L*.16,z+d-.1,z+d+.35,-L*.12,L*.12,0xf2f2ee);this.crate(at,-L*.12,L*.13,z+d+.35,z+d+1,-L*.11,L*.11,0xd8dddd,'klaas',2,1);this.crate(at,-L*.16,L*.15,z+d+1,z+d+1.1,-L*.13,L*.13,roof)}
 // A floating pier of planks from one place to another, `z` above the water, and what is moored to it: [metres along, side, length, kind].
 jetty(A,B,wide,z,berths=[]){
  const l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),at=facing(...A,a),P=(f,h,r)=>{const [e,n]=at(f,r);return [e,h,n]},w=wide/2
  this.sheet(P(0,z,w),P(l,z,w),P(l,z,-w),P(0,z,-w),'laud',0xe2dccf,4,4);for(const r of [w,-w])this.face([P(0,z-.75,r),P(l,z-.75,r),P(l,z,r),P(0,z,r)],0,0x8b8a84);for(const [f,g] of [[0,0],[l,l]])this.face([P(f,z-.75,-w),P(g,z-.75,w),P(g,z,w),P(f,z,-w)],0,0x8b8a84)
  berths.forEach(([f,s,L,k='y'],i)=>{
   const [x,y]=at(f,s*(w+.6+L/2)),turn=a-s*Math.PI/2+(i%3===1?Math.PI:0),q=facing(x,y,turn),hull=[0xf1f1ec,0xf4f3ef,0x22364f,0xeeece4,0xf2f2f0,0x7a2f2c,0xf0f0ea][(i*3+L|0)%7],cover=[0x2b4a6e,0x36566f,0x8d8d88,0x23303c,0x6e2a2a,0x2f5a4c][(i*5+L|0)%6]
   if(k==='y')this.yacht(q,L,z-.65,hull,cover);else if(k==='m')this.launch(q,L,z-.65,hull);this.beam(P(f+L*.19,z-.1,s*w),P(f+L*.19,z-.1,s*(w+L*.72)),.1,0xb9bcbb,3)})
 }
 // A grey ship of the navy or the border guard: hull with a raised bow, a stepped house, a lattice of a mast.
 cutter(at,L,z,ink=0x9aa3a8,{foot=.5,footInk=0x4b3a36}={}){
  const B=L*.19,d=L*.05+.7,P=(f,h,r=0)=>{const [e,m]=at(f,r);return [e,h,m]},t=z+d;this.hull(at,L,B,z,d,ink,{bow:.42,stern:.06,sheer:.62,rake:.08,foot,footInk,n:10,deck:shade(ink,.72),back:.86,fine:1.2})
  this.crate(at,-L*.2,L*.17,t-.2,t+2.3,-B*.3,B*.3,shade(ink,1.12),'ilu',5,2.5);this.crate(at,-L*.02,L*.13,t+2.3,t+4.5,-B*.27,B*.27,shade(ink,1.14));this.crate(at,L*.03,L*.133,t+3.2,t+4.15,-B*.275,B*.275,0xd7dcdd,'klaas',3,1);this.crate(at,-L*.03,L*.14,t+4.5,t+4.65,-B*.3,B*.3,shade(ink,.95))
  this.crate(at,-L*.17,-L*.08,t+2.3,t+4.2,-B*.14,B*.14,shade(ink,.85));const m=L*.02,h=t+4.6+L*.17;for(const r of [-.5,.5])this.beam(P(m-.5,t+4.6,r),P(m,h,0),.09,shade(ink,.8),3);this.beam(P(m+.6,t+4.6),P(m,h+1.5),.09,shade(ink,.8),3);for(const [k,w] of [[.45,1.7],[.7,1.3],[.95,.9]])this.beam(P(m,t+4.6+(h-t-4.6)*k,-w),P(m,t+4.6+(h-t-4.6)*k,w),.07,shade(ink,.8),3)
  this.post(...at(L*.28),[[t+.2,.9],[t+1.6,.9],[t+1.9,.5]],shade(ink,.9),8);this.beam(P(L*.28,t+1.4),P(L*.36,t+1.9),.12,shade(ink,.7),4)
  for(const s of [1,-1])for(let i=0;i<8;i++){const f=-L*.44+i*L*.1,w=B*.42;this.beam(P(f,t,s*w),P(f,t+1,s*w),.035,0xd5d8d6,3);if(i<7)this.beam(P(f,t+1,s*w),P(f+L*.1,t+1,s*w),.03,0xd5d8d6,3)}
 }
 // Trestles for a ship that stands on land.
 trestles(at,L,z,h){for(const f of [-.28,-.05,.2])for(const r of [-1,1])this.crate(at,L*f-.2,L*f+.2,z,z+h,r*L*.05-.2,r*L*.05+.2,0x5e4a38)}
 lantern(x,y,z,h=9,ink=0x9aa0a2){hanging.push([x,h-.05,-y,1]);this.post(x,y,[[z,.13],[z+h,.07]],ink,6);this.crate(facing(x,y,x*.7),-.5,.5,z+h,z+h+.1,-.14,.14,0x3b4043)}
 // The flag of Estonia on a staff.
 flag(at,f,z,h,w=2.4){const P=(g,k,r=0)=>{const [e,n]=at(g,r);return [e,k,n]};this.beam(P(f,z),P(f-h*.18,z+h),.05,0xe4e2da,4);const t=w*.21;[0x2f6fc0,0x15171a,0xf4f4f1].forEach((c,i)=>{const y=z+h*.97-i*t,o=f-h*.18+i*t*.18;this.face([P(o,y-t),P(o-w,y-t-.25,.35),P(o-w,y-.25,.35),P(o,y)],0,c)})}
 // Somebody far off, drawn once and for all: standing, or sitting on something `z` high.
 person(x,y,z,a,k=0,sits=false){
  const at=facing(x,y,a),leg=[0x2e3440,0x4a4a48,0x3b4a63,0x5b5248][k%4],coat=[0x7c2f2f,0x2f4f6b,0xc7b48a,0x3c5a44,0x23272c,0xb9bcc0,0x8a5a78][k%7],h=.96+(k*7%5)*.02,s=sits?-.42:0
  if(sits){this.crate(at,.05,.55,z,z+.16,-.16,.16,leg);this.crate(at,.44,.56,z-.42,z+.05,-.15,.15,leg)}else for(const r of [-.09,.09])this.crate(at,-.08,.08,z,z+.86*h,r-.07,r+.07,leg)
  this.crate(at,-.12,.12,z+(.84+s+(sits?.02:0))*h,z+(1.46+s)*h,-.21,.21,coat);for(const r of [-.25,.25])this.crate(at,-.06,.07,z+(.86+s)*h,z+(1.42+s)*h,r-.045,r+.045,shade(coat,.9));const [e,n]=at(.01);this.post(e,n,[[z+(1.46+s)*h,.06],[z+(1.52+s)*h,.1],[z+(1.64+s)*h,.115],[z+(1.74+s)*h,.06]],[0x6b4a34,0x2b2320,0xb08a58,0x8d8d88][k%4],6)
 }
 done(scene,reach=900,cast=true){this.finish(scene,{cast:cast?['rannik']:[],reach})}
}
// ---- A car ferry as they lie at the quay: a high hull, decks of cabins, a bridge with wings, boats in a row and a funnel.
// It is nobody's in particular: no name, no mark, plain colours.
export function ferry(scene,x,y,a,{L=186,B=28,band=0x27496b,stack=0x27496b,seed=5}={}){
 const b=new Shore(height(x,y),seed),at=facing(x,y,a),P=(f,h,r=0)=>{const [e,m]=at(f,r);return [e,h,m]},lit=()=>{const q=b.r();return q<.3?1:q<.45?2:0}
 b.hull(at,L,B,-.2,11.5,0xeef0f0,{bow:.2,stern:.02,sheer:.16,rake:.045,foot:3.4,footInk:band,back:.97,n:10,deck:0x6e7f78})
 // The doors for the cars in the stern, and round windows along the hull.
 b.face([P(-L/2-.05,2.4,-9),P(-L/2-.05,2.4,9),P(-L/2-.05,8.6,9),P(-L/2-.05,8.6,-9)],0,0xc9cfd1)
 for(const s of [1,-1])b.sheet(P(-L*.42,7.4,s*(B/2+.04)),P(L*.28,7.4,s*(B/2+.04)),P(L*.28,9.8,s*(B/2+.04)),P(-L*.42,9.8,s*(B/2+.04)),'ilu',0xeef0f0,9,2.4,lit)
 const deck=(f0,f1,w,z,h,t='kajut',M=6.5)=>{b.crate(at,f0,f1,z,z+h,-w/2,w/2,0xf4f5f4,t,M,h,lit);for(const s of [1,-1])b.crate(at,f0-.6,f1+.4,z+h-.16,z+h,s*w/2-(s>0?0:.35),s*w/2+(s>0?.35:0),0xdfe3e4)}
 let z=11.2;for(const [f0,f1,w,t] of [[-.47,.3,1,'klaas'],[-.46,.31,1,'kajut'],[-.44,.31,1,'kajut'],[-.42,.308,1,'kajut'],[-.41,.305,1,'kajut'],[-.36,.3,.96,'kajut'],[-.28,.285,.9,'klaas']]){deck(f0*L,f1*L,B*w,z,2.8,t);z+=2.8}
 b.crate(at,L*.2,L*.275,z,z+3,-B*.56,B*.56,0xf4f5f4,'klaas',5,3,()=>0);b.crate(at,L*.195,L*.28,z+3,z+3.3,-B*.57,B*.57,0xdfe3e4)
 // Boats hang over the lowest of the decks.
 for(const s of [1,-1])for(let i=0;i<6;i++){const f=-L*.27+i*13,q=(d,r=0)=>at(f+d,s*(B/2+1.5)+r);b.hull(q,8.6,3,15,1.5,0xe27a2c,{bow:.3,stern:.25,sheer:.05,n:7,back:.4,deck:0xe27a2c});b.crate(q,-3.2,3.2,16.4,17.4,-1.1,1.1,0xe8853a);for(const d of [-3,3])b.crate(q,d-.15,d+.15,17.4,18.2,-1.6*s,.2,0xdadedf)}
 // The funnel leans back, narrower towards the top.
 const F=(f,h,r)=>P(f-L*.17,h,r),lo=z,hi=z+10.5,C=[[-7,-5],[6,-5],[6,5],[-7,5]],D=[[-8.5,-4],[1.5,-4],[1.5,4],[-8.5,4]];C.forEach((p,i)=>{const j=(i+1)%4,q=(k,h)=>F(C[k][0]+(D[k][0]-C[k][0])*h,lo+(hi-lo)*h,C[k][1]+(D[k][1]-C[k][1])*h);b.face([q(i,0),q(j,0),q(j,.72),q(i,.72)],0,stack);b.face([q(i,.72),q(j,.72),q(j,1),q(i,1)],0,0x1f2326)});b.face(D.map(([f,r])=>F(f,hi-.3,r)),0,0x111416)
 for(const r of [-1.8,0,1.8])b.beam(F(-3.5,hi-.4,r),F(-4,hi+1.5,r),.5,0x2b2f31,7)
 // Mast with radar over the bridge, a bigger dome, railings along the top.
 b.beam(P(L*.21,z+3.3),P(L*.205,z+13),.4,0xf0f1f1,5,.15);for(const [h,w] of [[7,3],[9.5,2.2]])b.crate(at,L*.205,L*.212,z+h,z+h+.3,-w,w,0xf0f1f1);b.post(...at(L*.1),[[z,.7],[z+2,.7],[z+2.6,1.6],[z+4,1.8],[z+5.2,1.1],[z+5.5,.05]],0xf2f3f2,10)
 for(const s of [1,-1])for(const h of [.55,1.1])b.beam(P(-L*.28,z+h,s*B*.44),P(L*.2,z+h,s*B*.44),.05,0xe8eaea,3)
 b.crate(at,-L*.1,L*.05,z,z+2.6,-B*.2,B*.2,0xe9ebeb,'kajut',6,2.6,lit);b.done(scene,1600)
}
