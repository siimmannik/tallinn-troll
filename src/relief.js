// The lie of the land. The whole game is worked out on a flat plane; only at the very end,
// as each point is drawn, is it moved up by the height of the ground beneath it. So what
// drives, walks, hangs or grows follows the hill by itself, and light, rain and distances
// are reckoned as before. Houses keep their floors level: each stands at one height.
// Heights are metres above the city's lower part (14 m above the sea); below that it is flat.
import * as T from 'three'
let N=0,M=0,X=0,Z=0,map=null,cells=null
const FINE=2,WIDE=64,blank=new T.DataTexture(new Float32Array(1),1,1,T.RedFormat,T.FloatType);blank.needsUpdate=true
export const relief={reliefMap:{value:blank},reliefArea:{value:new T.Vector4(0,0,FINE,0)}}
// `buffer`: a grid of whole numbers, kept as differences of differences (tools/korgus.py).
// It is drawn out to every second metre along smooth curves, so that no edge shows.
export function setRelief(buffer){
 const b=new Uint8Array(buffer),v=new DataView(b.buffer,b.byteOffset),w=v.getUint16(4,true),h=v.getUint16(6,true),x0=v.getInt16(8,true),y0=v.getInt16(10,true),step=v.getUint16(12,true),unit=v.getUint16(14,true),n=w*h,q=new Int16Array(n)
 for(let i=0;i<n;i++)q[i]=b[16+i]|b[16+n+i]<<8
 for(let i=w;i<n;i++)q[i]+=q[i-w]
 for(let j=0;j<h;j++)for(let i=1;i<w;i++)q[j*w+i]+=q[j*w+i-1]
 const k=step/FINE,W=(w-1)*k+1,H=(h-1)*k+1,B=Array.from({length:k},(_,i)=>{const t=i/k;return [(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]}),c=(i,m)=>i<0?0:i>=m?m-1:i
 const wide=new Float32Array(W*h),out=new Float32Array(W*H)
 for(let j=0;j<h;j++)for(let i=0;i<W;i++){const a=Math.floor(i/k),f=B[i%k];let s=0;for(let e=0;e<4;e++)s+=f[e]*q[j*w+c(a+e-1,w)];wide[j*W+i]=s/unit}
 // Rows run from the north, as z does.
 for(let j=0;j<H;j++){const a=Math.floor(j/k),f=B[j%k],r=[0,1,2,3].map(e=>c(a+e-1,h)*W),to=(H-1-j)*W;for(let i=0;i<W;i++)out[to+i]=f[0]*wide[r[0]+i]+f[1]*wide[r[1]+i]+f[2]*wide[r[2]+i]+f[3]*wide[r[3]+i]}
 N=W;M=H;X=x0;Z=-(y0+(h-1)*step);map=out
 const cw=Math.ceil(W*FINE/WIDE)+1,ch=Math.ceil(H*FINE/WIDE)+1,seen=new Uint8Array(cw*ch);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(out[j*W+i]>.004)seen[Math.floor(j*FINE/WIDE)*cw+Math.floor(i*FINE/WIDE)]=1
 cells={cw,ch,on:seen.map((_,i)=>{const x=i%cw,y=i/cw|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(x+a>=0&&x+a<cw&&y+b>=0&&y+b<ch&&seen[(y+b)*cw+x+a])return 1;return 0})}
 const t=new T.DataTexture(out,W,H,T.RedFormat,T.FloatType);t.needsUpdate=true;relief.reliefMap.value=t;relief.reliefArea.value.set(X,Z,FINE,0)
}
// Height of the ground at a place of the scene.
export function rises(x,z){
 if(!map)return 0
 const u=(x-X)/FINE,v=(z-Z)/FINE;if(!(u>=0&&v>=0&&u<N-1&&v<M-1))return 0
 const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=j*N+i;return (map[a]*(1-f)+map[a+1]*f)*(1-g)+(map[a+N]*(1-f)+map[a+N+1]*f)*g
}
// The same for a place on the map, east and north.
export const height=(x,y)=>rises(x,-y)
// Whether the ground is anything but flat hereabouts.
export function hilly(x,z){if(!cells)return false;const i=Math.floor((x-X)/WIDE),j=Math.floor((z-Z)/WIDE);return i>=0&&j>=0&&i<cells.cw&&j<cells.ch&&!!cells.on[j*cells.cw+i]}
// The ground under the trolley is where the picture's own zero lies.
export const level=(x,z)=>{relief.reliefArea.value.w=rises(x,z)}
export const lift=(x,z)=>rises(x,z)-relief.reliefArea.value.w
// Puts a camera at its height above the ground there and turns it to a point `v`, which too
// is given as if the land were flat.
export function look(cam,v){cam.position.y+=lift(cam.position.x,cam.position.z);v.y+=lift(v.x,v.z);cam.lookAt(v)}
// Takes a ray from the picture back to the flat plane, for things within a few metres.
export function flatten(ray){const {origin:o,direction:d}=ray,a=lift(o.x,o.z);d.y-=lift(o.x+d.x,o.z+d.z)-a;o.y-=a;d.normalize()}
// `rise` is only there on houses: their one height, plus one.
const code=`uniform highp sampler2D reliefMap;uniform highp vec4 reliefArea;
float reliefUp;
float raised(vec2 p){
 vec2 u=(p-reliefArea.xy)/reliefArea.z;ivec2 n=textureSize(reliefMap,0)-1,i=ivec2(floor(u));
 if(i.x<0||i.y<0||i.x>=n.x||i.y>=n.y)return -reliefArea.w;
 vec2 f=u-vec2(i);
 return mix(mix(texelFetch(reliefMap,i,0).r,texelFetch(reliefMap,i+ivec2(1,0),0).r,f.x),mix(texelFetch(reliefMap,i+ivec2(0,1),0).r,texelFetch(reliefMap,i+ivec2(1,1),0).r,f.x),f.y)-reliefArea.w;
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
 if(map){if(c.x+r>X&&c.z+r>Z&&c.x-r<X+N*FINE&&c.z-r<Z+M*FINE)ball.radius+=Math.min(35,r*.6);c.y+=lift(c.x,c.z)}
 return this.intersectsSphere(ball)
}
// ---- Laying things over the hill. Long pieces are halved until they follow it.
export function bends(ax,az,bx,bz,most){
 const l=Math.hypot(bx-ax,bz-az);if(l<5||!cells)return false
 const n=Math.min(64,Math.max(4,Math.ceil(l/6))),a=rises(ax,az),b=rises(bx,bz)
 for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(hilly(x,z)&&Math.abs(rises(x,z)-a-(b-a)*t)>most)return true}
 return false
}
// Flat ground is cut along the lines of a grid, `fine` metres apart: close beside
// the line and wider elsewhere. The cuts depend on the place alone, so neighbours always agree.
const BLOCK=32
export function drape(corners,tri,fine){
 if(!cells)return tri
 const out=[],todo=tri.map(t=>[...t]),sizes=new Map(),size=(i,j)=>{const k=i*4096+j;let s=sizes.get(k);if(s===undefined)sizes.set(k,s=fine(i*BLOCK+16,j*BLOCK+16));return s}
 while(todo.length){
  const p=todo.pop();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const i of p){const c=corners[i];if(c[0]<x0)x0=c[0];if(c[0]>x1)x1=c[0];if(c[1]<z0)z0=c[1];if(c[1]>z1)z1=c[1]}
  const i0=Math.floor(x0/BLOCK+1e-6),i1=Math.floor(x1/BLOCK-1e-6),j0=Math.floor(z0/BLOCK+1e-6),j1=Math.floor(z1/BLOCK-1e-6);let hill=false
  for(let i=i0;i<=i1&&!hill;i++)for(let j=j0;j<=j1;j++)if(hilly(i*BLOCK+16,j*BLOCK+16)){hill=true;break}
  let axis=-1,at=0
  if(hill){
   const s=i0>=i1&&j0>=j1?size(i0,j0):BLOCK,a0=Math.floor(x0/s+1e-6),a1=Math.floor(x1/s-1e-6),b0=Math.floor(z0/s+1e-6),b1=Math.floor(z1/s-1e-6)
   if(a1>a0&&a1-a0>=b1-b0){axis=0;at=Math.ceil((a0+a1)/2)*s}else if(b1>b0){axis=1;at=Math.ceil((b0+b1)/2)*s}
  }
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
