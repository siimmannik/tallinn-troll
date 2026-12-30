// The lie of the land. The whole game is worked out on a flat plane; only at the very end,
// as each point is drawn, is it moved up by the height of the ground beneath it. So what
// drives, walks, hangs or grows follows the hill by itself, and light, rain and distances
// are reckoned as before. Houses keep their floors level: each stands at one height.
// Heights are metres above the sea.
import * as T from 'three'
const FINE=4,UNIT=500,blank=new T.DataTexture(new Uint16Array(1),1,1,T.RedIntegerFormat,T.UnsignedShortType)
let N=0,M=0,X=0,Z=0,map=null
const heights=t=>{t.internalFormat='R16UI';t.unpackAlignment=2;t.needsUpdate=true;return t};heights(blank)
export const relief={reliefMap:{value:blank},reliefArea:{value:new T.Vector4(0,0,FINE,0)}}
// `buffer`: a grid of whole numbers, kept as differences of differences (tools/korgus.py).
// The part around this town's streets (`area`: west, south, east, north) is drawn out to
// every fourth metre along smooth curves, so that no edge shows. Beyond it the ground goes
// on as high as it was at the edge.
export function setRelief(buffer,area){
 const b=new Uint8Array(buffer),v=new DataView(b.buffer,b.byteOffset),w=v.getUint16(4,true),h=v.getUint16(6,true),x0=v.getInt16(8,true),y0=v.getInt16(10,true),step=v.getUint16(12,true),unit=v.getUint16(14,true),n=w*h,q=new Int16Array(n)
 for(let i=0;i<n;i++)q[i]=b[16+i]|b[16+n+i]<<8
 for(let i=w;i<n;i++)q[i]+=q[i-w]
 for(let j=0;j<h;j++)for(let i=1;i<w;i++)q[j*w+i]+=q[j*w+i-1]
 const k=step/FINE,c=(i,m)=>i<0?0:i>=m?m-1:i,B=Array.from({length:k},(_,i)=>{const t=i/k;return [(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]})
 const [i0,j0,i1,j1]=area?[c(Math.floor((area[0]-x0)/step),w),c(Math.floor((area[1]-y0)/step),h),c(Math.ceil((area[2]-x0)/step),w),c(Math.ceil((area[3]-y0)/step),h)]:[0,0,w-1,h-1],W=(i1-i0)*k+1,H=(j1-j0)*k+1
 const wide=new Float32Array(W*h),out=new Uint16Array(W*H),grow=UNIT/unit
 for(let j=c(j0-1,h);j<=c(j1+2,h);j++)for(let i=0;i<W;i++){const a=i0+Math.floor(i/k),f=B[i%k];wide[j*W+i]=f[0]*q[j*w+c(a-1,w)]+f[1]*q[j*w+a]+f[2]*q[j*w+c(a+1,w)]+f[3]*q[j*w+c(a+2,w)]}
 // Rows run from the north, as z does.
 for(let j=0;j<H;j++){const a=j0+Math.floor(j/k),f=B[j%k],r=[-1,0,1,2].map(e=>c(a+e,h)*W),to=(H-1-j)*W;for(let i=0;i<W;i++)out[to+i]=Math.max(0,Math.round((f[0]*wide[r[0]+i]+f[1]*wide[r[1]+i]+f[2]*wide[r[2]+i]+f[3]*wide[r[3]+i])*grow))}
 // Where a hill has a cliff or a bank stands close by the rails the smooth curves are put right by grids of 4 m, one after another
 // (tools/korgus.py, tools/roopatasa.py).
 for(let e=16+2*n;b.length>e+8;){
  const a=v.getUint16(e+4,true),d=v.getUint16(e+6,true),m=a*d,p=new Int16Array(m),by=UNIT/(b.length>e+8+2*m?v.getUint16(e+8+2*m,true):20),i1=(v.getInt16(e,true)-x0-i0*step)/FINE,j1=H-1-(v.getInt16(e+2,true)-y0-j0*step)/FINE;for(let i=0;i<m;i++)p[i]=b[e+8+i]|b[e+8+m+i]<<8
  for(let i=a;i<m;i++)p[i]+=p[i-a]
  for(let j=0;j<d;j++)for(let i=1;i<a;i++)p[j*a+i]+=p[j*a+i-1]
  for(let j=0;j<d;j++)for(let i=0;i<a;i++){const u=i1+i,z=j1-j;if(u>=0&&u<W&&z>=0&&z<H)out[z*W+u]=Math.max(0,Math.round(out[z*W+u]+p[j*a+i]*by))}
  e+=10+2*m
 }
 N=W;M=H;X=x0+i0*step;Z=-(y0+j1*step);map=out;sizes.clear()
 relief.reliefMap.value=heights(new T.DataTexture(out,W,H,T.RedIntegerFormat,T.UnsignedShortType));relief.reliefArea.value.set(X,Z,FINE,0)
}
// Height of the ground at a place of the scene.
export function rises(x,z){
 if(!map)return 0
 const u=Math.min(Math.max((x-X)/FINE,0),N-1.001),v=Math.min(Math.max((z-Z)/FINE,0),M-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=j*N+i
 return ((map[a]*(1-f)+map[a+1]*f)*(1-g)+(map[a+N]*(1-f)+map[a+N+1]*f)*g)/UNIT
}
// What the heights cover: west, south, east, north.
export const extent=()=>map?[X,-(Z+(M-1)*FINE),X+(N-1)*FINE,-Z]:[-6e3,-6e3,5e3,5e3]
// The same for a place on the map, east and north.
export const height=(x,y)=>rises(x,-y)
// The ground under the trolley is where the picture's own zero lies.
export const level=(x,z)=>{relief.reliefArea.value.w=rises(x,z)}
export const lift=(x,z)=>rises(x,z)-relief.reliefArea.value.w
// Puts a camera at its height above the ground there and turns it to a point `v`, which too
// is given as if the land were flat.
export function look(cam,v){cam.position.y+=lift(cam.position.x,cam.position.z);v.y+=lift(v.x,v.z);cam.lookAt(v)}
// Takes a ray from the picture back to the flat plane, for things within a few metres.
export function flatten(ray){const {origin:o,direction:d}=ray,a=lift(o.x,o.z);d.y-=lift(o.x+d.x,o.z+d.z)-a;o.y-=a;d.normalize()}
// `rise` is only there on houses: their one height, plus one.
const code=`uniform highp usampler2D reliefMap;uniform highp vec4 reliefArea;
float reliefUp;
float reliefAt(ivec2 i){return float(texelFetch(reliefMap,i,0).r);}
float raised(vec2 p){
 vec2 u=clamp((p-reliefArea.xy)/reliefArea.z,vec2(0.),vec2(textureSize(reliefMap,0))-1.001);ivec2 i=ivec2(max(floor(u),0.));vec2 f=fract(max(u,0.));
 return mix(mix(reliefAt(i),reliefAt(i+ivec2(1,0)),f.x),mix(reliefAt(i+ivec2(0,1)),reliefAt(i+ivec2(1,1)),f.x),f.y)/500.-reliefArea.w;
}
`
export function raise(s){
 if(s.raised)return;const v=s.vertexShader,whole=v.includes('#include <project_vertex>');if(!whole&&!v.includes('raised('))return
 s.raised=true;Object.assign(s.uniforms,relief)
 s.vertexShader=code+(whole?'attribute float rise;\n':'')+v.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 spot=vec4(transformed,1.);
#ifdef USE_INSTANCING
 spot=instanceMatrix*spot;
#endif
 reliefUp=rise>0.?rise-1.-reliefArea.w:raised((modelMatrix*spot).xz);
 mvPosition.xyz+=viewMatrix[1].xyz*reliefUp;gl_Position=projectionMatrix*mvPosition;}`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
 worldPosition.y+=reliefUp;
#endif`)
}
// What is out of the picture is told by where things really are drawn.
const ball=new T.Sphere()
T.Frustum.prototype.intersectsObject=function(o){
 if(o.boundingSphere!==undefined){if(o.boundingSphere===null)o.computeBoundingSphere();ball.copy(o.boundingSphere)}else{const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();ball.copy(g.boundingSphere)}
 ball.applyMatrix4(o.matrixWorld);const c=ball.center,r=ball.radius
 if(map){ball.radius+=Math.min(35,r*.6);c.y+=lift(c.x,c.z)}
 return this.intersectsSphere(ball)
}
// ---- Laying things over the hills. Long pieces are halved until they follow the ground.
export function bends(ax,az,bx,bz,most){
 const l=Math.hypot(bx-ax,bz-az);if(l<5||!map)return false
 const n=Math.min(64,Math.max(4,Math.ceil(l/6))),a=rises(ax,az),b=rises(bx,bz)
 for(let i=1;i<n;i++){const t=i/n;if(Math.abs(rises(ax+(bx-ax)*t,az+(bz-az)*t)-a-(b-a)*t)>most)return true}
 return false
}
// Flat ground is cut along the lines of a grid, as wide as the ground there allows: a square
// of 32 m stays whole where it is even, and is cut down to 4 m where it curves. `near` says
// where the paint and the wear lie close upon the street, so that millimetres count. The
// cuts depend on the place alone, so neighbours always agree.
const BLOCK=32,sizes=new Map(),asked=new WeakMap()
function size(i,j,near,loose){
 let seen=asked.get(near);if(!seen)asked.set(near,seen=new Map());const at=(i+2048)*4096+j+2048;let close=seen.get(at);if(close===undefined)seen.set(at,close=near(i*BLOCK+16,j*BLOCK+16));const most=close?.008:loose,k=(i+2048)*4096+j+2048+(close?0:loose*1e3+1)*2**24;let s=sizes.get(k);if(s!==undefined)return s
 const x=i*BLOCK,z=j*BLOCK,h=[];for(let b=0;b<=8;b++)for(let a=0;a<=8;a++)h.push(rises(x+a*4,z+b*4))
 for(s=BLOCK;s>4;s/=2){const n=s/4;let far=0
  for(let b=0;b<8;b+=n)for(let a=0;a<8;a+=n){const p=h[b*9+a],q=h[b*9+a+n],r=h[(b+n)*9+a],t=h[(b+n)*9+a+n];for(let d=0;d<=n;d++)for(let c=0;c<=n;c++){const f=c/n,g=d/n,y=h[(b+d)*9+a+c];far=Math.max(far,Math.abs((f+g<=1?p+(q-p)*f+(r-p)*g:t+(r-t)*(1-f)+(q-t)*(1-g))-y),Math.abs((f>g?p+(q-p)*f+(t-q)*g:p+(r-p)*g+(t-r)*f)-y))}}
  if(far<=most)break}
 sizes.set(k,s);return s
}
export function drape(corners,tri,near,loose){
 if(!map)return tri
 const out=[],todo=tri.map(t=>[...t])
 while(todo.length){
  const p=todo.pop();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const i of p){const c=corners[i];if(c[0]<x0)x0=c[0];if(c[0]>x1)x1=c[0];if(c[1]<z0)z0=c[1];if(c[1]>z1)z1=c[1]}
  const i0=Math.floor(x0/BLOCK+1e-6),i1=Math.floor(x1/BLOCK-1e-6),j0=Math.floor(z0/BLOCK+1e-6),j1=Math.floor(z1/BLOCK-1e-6)
  let axis=-1,at=0;const s=i0>=i1&&j0>=j1?size(i0,j0,near,loose):BLOCK,a0=Math.floor(x0/s+1e-6),a1=Math.floor(x1/s-1e-6),b0=Math.floor(z0/s+1e-6),b1=Math.floor(z1/s-1e-6)
  if(a1>a0&&a1-a0>=b1-b0){axis=0;at=Math.ceil((a0+a1)/2)*s}else if(b1>b0){axis=1;at=Math.ceil((b0+b1)/2)*s}
  if(axis<0){for(let i=1;i+1<p.length;i++)out.push([p[0],p[i],p[i+1]]);continue}
  const low=[],high=[]
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],u=corners[a][axis]-at,v=corners[b][axis]-at
   if(u<=0)low.push(a);if(u>=0)high.push(a)
   if(u*v<0){const t=u/(u-v),A=corners[a],B=corners[b],c=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];c[axis]=at;corners.push(c);low.push(corners.length-1);high.push(corners.length-1)}
  }
  for(const q of [low,high])if(q.length>2)todo.push(q)
 }
 return out
}
