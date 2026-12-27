// What the hand-drawn sights (kohad.js) have in common: things that stand about, and letters on walls. Everything is of
// one material with the houses of majad.js, so that a whole place takes only a few drawing calls.
import * as T from 'three'
import {House,part,shade,skin} from './majad.js'
import {Batch,mats,canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
import {lite} from './lite.js'
export const flat=()=>part('krohv',.4,.5,.4,.5)
export const frame=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return (f,r)=>[x+c*f+s*r,y+s*f-c*r]}
// A batch for one place. `base` is the height above the sea that its walls are reckoned from; with `loose` true things
// follow the ground instead, each corner by itself.
// Snow lies on what faces up: a floor's corners go anticlockwise, seen from above.
export class Site extends House{
 constructor(x,y,base,seed=1){skin();super([[x,y]],seed);this.base=base??height(x,y);this.level()}
 level(){this.rise=1+this.base;return this}
 loose(){this.rise=0;return this}
 // Stands upright at the height of the ground at one spot.
 stand(x,y){this.rise=1+height(x,y);return this}
 ground(x,y){return height(x,y)-this.base}
 slab(P,ink,t='krohv',uv){this.quad(...P,'eri',uv||(t==='krohv'?flat():part(t)),ink)}
 // A box on a street frame (forward from f0 to f1, right from r0 to r1).
 cube(at,f0,f1,r0,r1,z0,z1,ink,t){
  const P=(f,r,z)=>{const [x,y]=at(f,r);return [x,z,y]},uv=t?part(t,.05,.95,.05,.95):flat(),q=(...l)=>this.quad(...l,'eri',uv,ink)
  q(P(f0,r1,z0),P(f0,r0,z0),P(f0,r0,z1),P(f0,r1,z1));q(P(f1,r0,z0),P(f1,r1,z0),P(f1,r1,z1),P(f1,r0,z1));q(P(f0,r0,z0),P(f1,r0,z0),P(f1,r0,z1),P(f0,r0,z1));q(P(f1,r1,z0),P(f0,r1,z0),P(f0,r1,z1),P(f1,r1,z1));q(P(f0,r1,z1),P(f1,r1,z1),P(f1,r0,z1),P(f0,r0,z1))
 }
 // A round body through rings [height, radius]; `n` sides.
 turned(x,y,rings,ink,n=10,t='krohv'){
  const uv=part(t,.42,.48,.42,.48);for(let k=0;k+1<rings.length;k++){const [h,r]=rings[k],[H,R]=rings[k+1];for(let i=0;i<n;i++){const P=(j,z,q)=>[x+Math.cos(j/n*6.2832)*q,z,y+Math.sin(j/n*6.2832)*q];this.quad(P(i,h,r),P(i+1,h,r),P(i+1,H,R),P(i,H,R),'eri',uv,typeof ink==='function'?ink(k):ink)}}
 }
 finished({cast=['eri'],reach=900}={}){const g=this.finish(new T.Group(),{cast,reach});g.userData.base=this.base;return g}
}
// A parked car, light enough to stand by the dozen: `z` above the ground (or the site's base).
export function auto(b,x,y,h,ink,{z=0,taxi=false,van=false,rough=false}={}){
 const at=frame(x,y,h),P=(f,r,u)=>{const [e,n]=at(f,r);return [e,z+u,n]},L=van?2.5:2.2,W=.88,top=van?1.95:1.44,dark=0x1f282d,uv=flat(),q=(a,c,d,e,k)=>b.quad(a,c,d,e,'eri',uv,k)
 const body=van?[[-L,.95],[-L+.02,.95],[1.35,.98],[L,.72]]:[[-L,.86],[-1.55,.93],[.95,.93],[L,.68]],roof=van?[-L+.1,1.0]:[-1.25,.25],W1=W-.17
 // Bonnet and boot, sides, the glass all round and the roof.
 for(let i=0;i+1<body.length;i++){const [f,u]=body[i],[g,v]=body[i+1];q(P(f,W,u),P(f,-W,u),P(g,-W,v),P(g,W,v),shade(ink,.96))}
 for(const s of [-1,1]){
  for(let i=0;i+1<body.length;i++){const [f,u]=body[i],[g,v]=body[i+1];q(P(f,s*W,.24),P(g,s*W,.24),P(g,s*W,v),P(f,s*W,u),shade(ink,.86))}
  const a=body[1],c=body[2];q(P(a[0],s*W,a[1]),P(c[0],s*W,c[1]),P(roof[1],s*W1,top),P(roof[0],s*W1,top),van&&s?shade(ink,.86):dark)
  if(rough)for(const f of [-1.35,1.38])q(P(f-.3,s*(W+.012),.1),P(f+.3,s*(W+.012),.1),P(f+.24,s*(W+.012),.62),P(f-.24,s*(W+.012),.62),0x16181a)
  if(!rough)for(const f of [-1.35,1.38])for(let k=0;k<4;k++){const c=j=>P(f+Math.cos(j*.7854)*.33,s*(W+.012),.33+Math.sin(j*.7854)*.33);q(c(k*2),c(k*2+1),c(k*2+2),P(f,s*(W+.012),.33),0x16181a)}
  if(!rough)for(const f of [-1.35,1.38])for(let k=0;k<3;k++){const c=j=>P(f+Math.cos(j*1.0472)*.2,s*(W+.02),.33+Math.sin(j*1.0472)*.2);q(c(k*2),c(k*2+1),c(k*2+2),P(f,s*(W+.02),.33),0x8c9194)}
 }
 {const a=body[1],c=body[2];q(P(a[0],W,a[1]),P(a[0],-W,a[1]),P(roof[0],-W1,top),P(roof[0],W1,top),dark);q(P(c[0],-W,c[1]),P(c[0],W,c[1]),P(roof[1],W1,top),P(roof[1],-W1,top),dark);q(P(roof[0],W1,top),P(roof[0],-W1,top),P(roof[1],-W1,top),P(roof[1],W1,top),ink)}
 q(P(L,-W,.24),P(L,W,.24),P(L,W,body[3][1]),P(L,-W,body[3][1]),shade(ink,.8));q(P(-L,W,.24),P(-L,-W,.24),P(-L,-W,body[0][1]),P(-L,W,body[0][1]),shade(ink,.8))
 for(const s of [-.62,.62]){q(P(L+.01,s-.2,.55),P(L+.01,s+.2,.55),P(L+.01,s+.2,.68),P(L+.01,s-.2,.68),0xe6e9ea);q(P(-L-.01,s-.2,.6),P(-L-.01,s+.2,.6),P(-L-.01,s+.2,.76),P(-L-.01,s-.2,.76),0x9c1f1a)}
 if(taxi)b.cube(at,-.62,-.4,-.3,.3,z+top,z+top+.15,0xf4c51c)
}
// A flag that hangs in light wind from its mast; `ink` its bands from the top.
export function flag(b,x,y,h,ink,a=.6,w=2.2,t=1.4){
 b.turned(x,y,[[0,.07],[h,.035],[h+.08,.06],[h+.14,.01]],0xe3e5e4,6)
 const n=5,P=(i,k)=>{const u=i/n,l=u*w*.94;return [x+Math.cos(a)*l+Math.sin(a)*Math.sin(u*5)*.16,h-.12-k*t-u*u*.42,y+Math.sin(a)*l-Math.cos(a)*Math.sin(u*5)*.16]},m=ink.length
 for(let i=0;i<n;i++)for(let k=0;k<m;k++)b.quad(P(i,(k+1)/m),P(i+1,(k+1)/m),P(i+1,k/m),P(i,k/m),'eri',flat(),ink[k])
}
// A balustrade along a wall's own line: posts, turned balusters and a rail. `o` how far out it stands.
export function balusters(b,f,a,c,z,{h=.95,o=0,ink=0xf4f1ea,every=3.4,urns=false}={}){
 b.block(f,a,c,z,z+.14,o+.14,ink,'krohv',o-.14);b.block(f,a,c,z+h-.15,z+h,o+.17,ink,'krohv',o-.17)
 const n=Math.max(1,Math.round((c-a)/every)),w=(c-a)/n
 for(let i=0;i<=n;i++){const u=a+i*w;b.block(f,u-.2,u+.2,z,z+h+.05,o+.2,ink,'krohv',o-.2);if(urns&&i%2===0){const [x,,y]=f(u,0,o);b.turned(x,y,[[z+h+.05,.12],[z+h+.25,.1],[z+h+.45,.26],[z+h+.75,.3],[z+h+.8,.36],[z+h+.82,0]],ink,6)}}
 for(let i=0;i<n;i++){const m=Math.round((w-.4)/(lite?.6:.36));for(let k=0;k<m;k++){const u=a+i*w+.2+(k+.5)*(w-.4)/m;for(const [z0,z1,r0,r1] of [[z+.14,z+h*.4,.05,.09],[z+h*.4,z+h-.15,.09,.045]])for(const [d,e] of [[1,1],[-1,1]])b.quad(f(u-r0*d,z0,o-r0*e),f(u+r0*d,z0,o+r0*e),f(u+r1*d,z1,o+r1*e),f(u-r1*d,z1,o-r1*e),'eri',flat(),ink)}}
}
// Corners in the order that walls() wants: clockwise.
export const clock=q=>q.reduce((s,[x,y],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-u*y},0)>0?[...q].reverse():q
// The same plan with every side moved out by `d` metres.
export const grow=(p,d)=>{const q=clock(p);return q.map((b,i)=>{const a=q.at(i-1),c=q[(i+1)%q.length],n=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [(p[1]-q[1])/l,(q[0]-p[0])/l]},u=n(a,b),v=n(b,c),k=d/Math.max(.35,1+u[0]*v[0]+u[1]*v[1]);return [b[0]+(u[0]+v[0])*k,b[1]+(u[1]+v[1])*k]})}
// A garden lamp with a globe, and a white bench that looks along `a`.
export function globe(b,x,y,h=3.6,ink=0x1d2322){b.turned(x,y,[[0,.14],[.5,.12],[.55,.06],[h,.045],[h+.04,.1],[h+.1,.12]],ink,6);b.post(x,y,[[h+.1,.1],[h+.22,.21],[h+.38,.24],[h+.52,.17],[h+.6,.01]],stuff('kuppel',{},.9).name,0xf6eccf,8)}
export function bench(b,x,y,a,ink=0xf1efe9,z=0){const at=frame(x,y,a),q=(...l)=>b.cube(at,...l,ink);q(-.2,.22,-.95,.95,z+.42,z+.47);q(-.3,-.25,-.95,.95,z+.52,z+.92);for(const r of [-.8,.8])q(-.28,.2,r-.04,r+.04,z,z+.62)}
export const EST=[0x1f6fc4,0x15171a,0xf2f2ee]
// Letters and plates of one place on one picture. `list`: {t text, font, ink, back (none: letters stand free), w, h in points};
// returns for each its place in the picture.
export function plates(name,list,{glow=.7,side=512}={}){
 let x=0,y=0,row=0,W=0;const at=list.map(o=>{const w=o.w,h=o.h;if(x+w>side*2){x=0;y+=row+4;row=0}const p=[x,y,w,h];x+=w+4;row=Math.max(row,h);W=Math.max(W,x);return p}),H=2**Math.ceil(Math.log2(y+row)),K=lite?.5:1;W=side*2
 const map=canvas(W*K,H*K,c=>{c.scale(K,K);list.forEach((o,i)=>{const [x,y,w,h]=at[i];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);if(o.back){c.fillStyle=o.back;c.fillRect(0,0,w,h)}if(o.draw)o.draw(c,w,h);else{c.fillStyle=o.ink||'#fff';c.font=o.font||'700 '+Math.round(h*.8)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(o.t,w/2,h*.54,w*.98)}c.restore()})})
 const m=mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.45}),{name});m.userData.glow=glow;m.customProgramCacheKey=()=>'sildid';weathered(m,'build');m.userData.windows=false
 return at.map(([x,y,w,h])=>[(x+1)/W,1-(y+h-1)/H,(x+w-1)/W,1-(y+1)/H])
}
// A plain material for one thing that the common picture lacks.
export function stuff(name,p={},glow=0){if(mats[name])return mats[name];const m=mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...p}),{name});m.customProgramCacheKey=()=>'koht'+(p.alphaTest?'-auk':'')+(p.map?'-pilt':'');weathered(m,'build');m.userData.windows=false;m.userData.glow=glow;return m}
// Plain paving where the city's map has grass although people walk there: `ring` its outline, just above the ground.
export function pave(b,ring,ink=0xa9a8a6,up=.152){
 const map=mats.sileplats?null:canvas(256,256,c=>{const r=rand(77);c.fillStyle='#d6d3cd';c.fillRect(0,0,256,256);for(let i=0;i<26;i++){const x=r()*256,y=r()*256,R=20+r()*46;for(const [u,v] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){const g=c.createRadialGradient(x+u,y+v,0,x+u,y+v,R);g.addColorStop(0,i%2?'rgba(120,110,98,.10)':'rgba(255,250,240,.12)');g.addColorStop(1,'rgba(128,118,105,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}}for(let i=0;i<5200;i++){c.fillStyle=r()<.5?'rgba(60,52,44,.10)':'rgba(255,255,255,.11)';c.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}})
 b.loose();b.flat([ring],up,stuff('sileplats',{map}).name,5,ink,()=>false,.05);b.level()
}
