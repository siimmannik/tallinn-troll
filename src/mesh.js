import * as T from 'three'
import {bends,drape} from './relief.js'
import {over} from './tekk.js'
import {lite} from './lite.js'
export function rand(seed){let v=(seed*49295+1994841)|0;return ()=>{v=Math.imul(v^v>>>16,0x45d9f3b)+14822|0;return (v>>>0)/4294967296}}
// `live` is for pictures that are drawn again and again: they stay in ordinary memory, since
// fetching them back from the graphics card each time stalls the whole frame.
export function canvas(w,h,draw,live=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:live}),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export const mats={}
// How far off a thing that is flat or thin can still be told, in metres from the edge of its square.
const sight={paint:520,kerb:lite?320:560,steel:480,rail:480,rohurail:480,narmas:160,seam:300,gutter:300,wheel:500,slab:420,bike:200,patchDark:300,patchPale:300,crack0:180,crack1:180,crack2:180,crack3:180,hole:200,cover:200,pane:420,wire:520}
const tones=new Map(),tone=c=>{let k=typeof c==='number'?tones.get(c):null;if(!k){k=new T.Color(c);if(typeof c==='number')tones.set(c,k)}return k}
// The same as computeVertexNormals, straight from the lists.
function normals(p,index){
 const n=new Float32Array(p.length)
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3,bx=p[b],by=p[b+1],bz=p[b+2],ux=p[c]-bx,uy=p[c+1]-by,uz=p[c+2]-bz,vx=p[a]-bx,vy=p[a+1]-by,vz=p[a+2]-bz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  // Each corner is read before any is written, as there.
  const a0=n[a]+x,a1=n[a+1]+y,a2=n[a+2]+z,b0=n[b]+x,b1=n[b+1]+y,b2=n[b+2]+z,c0=n[c]+x,c1=n[c+1]+y,c2=n[c+2]+z
  n[a]=a0;n[a+1]=a1;n[a+2]=a2;n[b]=b0;n[b+1]=b1;n[b+2]=b2;n[c]=c0;n[c+1]=c1;n[c+2]=c2
 }
 for(let i=0;i<n.length;i+=3){const x=n[i],y=n[i+1],z=n[i+2],l=1/(Math.sqrt(x*x+y*y+z*z)||1);n[i]=x*l;n[i+1]=y*l;n[i+2]=z*l}
 return n
}
// Collects triangles by material, in east / up / north metres.
export class Batch{
 constructor(whole=false,cell=400){this.parts={};this.rise=0;this.whole=whole;this.cell=cell}
 // Everything is kept in 400 m squares, so that only the surroundings need drawing.
 part(mat,x=0,n=0){const key=this.whole||mat.includes('#')?mat:mat+'@'+Math.floor(x/this.cell)+','+Math.floor(n/this.cell);return this.parts[key]??={mat,p:[],uv:[],c:[],i:[],r:[]}}
 quad(a,b,c,d,mat,uv=[0,0,1,1],col=0xffffff){
  // Over the hill long pieces are laid in shorter ones; `rise` marks what stands level.
  if(!this.rise){
   const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]
   if(bends(b[0],-b[2],c[0],-c[2],.004)||bends(a[0],-a[2],d[0],-d[2],.004)){const p=m(a,d),q=m(b,c),v=(uv[1]+uv[3])/2;this.quad(a,b,q,p,mat,[uv[0],uv[1],uv[2],v],col);this.quad(p,q,c,d,mat,[uv[0],v,uv[2],uv[3]],col);return}
   if(bends(a[0],-a[2],b[0],-b[2],.004)||bends(d[0],-d[2],c[0],-c[2],.004)){const p=m(a,b),q=m(d,c),u=(uv[0]+uv[2])/2;this.quad(a,p,q,d,mat,[uv[0],uv[1],u,uv[3]],col);this.quad(p,b,c,q,mat,[u,uv[1],uv[2],uv[3]],col);return}
  }
  if(!this.rise&&over(a,b,c,d,mat,uv,(a,b,c,d,uv)=>this.lay(a,b,c,d,mat,uv,col)))return
  this.lay(a,b,c,d,mat,uv,col)
 }
 lay(a,b,c,d,mat,uv,col){
  const z=this.part(mat,a[0],a[2]),n=z.p.length/3,k=tone(col)
  for(const q of [a,b,c,d]){z.p.push(q[0],q[1],-q[2]);z.c.push(k.r,k.g,k.b);z.r.push(this.rise)}
  z.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);z.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 // A flat polygon with holes; rings are flat lists of east, north.
 flat(rings,y,mat,scale=4,col=0xffffff,near=()=>false,loose=.06){
  const V=rings.map(r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new T.Vector2(r[i],r[i+1]));return o})
  let tri=T.ShapeUtils.triangulateShape(V[0],V.slice(1));const z=this.part(mat,rings[0][0],rings[0][1]),n=z.p.length/3,k=tone(col)
  let all=V.flat();if(!this.rise&&near){const c=all.map(v=>[v.x,-v.y]);tri=drape(c,tri,near,loose);all=c.map(([x,z])=>({x,y:-z}))}
  for(const v of all){z.p.push(v.x,y,-v.y);z.uv.push(v.x/scale,v.y/scale);z.c.push(k.r,k.g,k.b);z.r.push(this.rise)}
  for(const [a,b,c] of tri){
   const A=all[a],B=all[b],C=all[c],up=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x)>0
   z.i.push(n+a,n+(up?b:c),n+(up?c:b))
  }
 }
 beam(a,b,r,mat,col=0xffffff,n=6,r2=r,wrap=0){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),u=new T.Vector3(Math.abs(d.y)>.8?1:0,Math.abs(d.y)>.8?0:1,0).cross(d).normalize(),v=d.clone().cross(u)
  const P=(c,i,q)=>c.clone().addScaledVector(u,q*Math.cos(i/n*6.2832)).addScaledVector(v,q*Math.sin(i/n*6.2832)).toArray()
  for(let i=0;i<n;i++)this.quad(P(A,i,r),P(A,i+1,r),P(B,i+1,r2),P(B,i,r2),mat,wrap?[i/n,0,(i+1)/n,wrap]:[0,0,1,1],col)
 }
 // A round upright post through rings of [height, radius]; neighbouring faces share their
 // corners, so it looks smooth.
 post(x,y,rings,mat,col=0xffffff,n=16){
  const z=this.part(mat,x,y),k=new T.Color(col),at=z.p.length/3
  for(const [h,r] of rings)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;z.p.push(x+Math.cos(a)*r,h,-(y+Math.sin(a)*r));z.uv.push(i/n,h);z.c.push(k.r,k.g,k.b);z.r.push(this.rise)}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=at+j*(n+1)+i,b=a+n+1;z.i.push(a,a+1,b+1,a,b+1,b)}
 }
 // A box standing on a street frame: `at` gives east, north for (forward, right).
 box(at,x0,x1,y0,y1,z0,z1,mat,col=0xffffff){
  const P=(x,y,z)=>{const [e,n]=at(x,z);return [e,y,n]}
  const A=P(x0,y0,z0),B=P(x1,y0,z0),C=P(x1,y0,z1),D=P(x0,y0,z1),E=P(x0,y1,z0),F=P(x1,y1,z0),G=P(x1,y1,z1),H=P(x0,y1,z1)
  for(const q of [[A,B,F,E],[B,C,G,F],[C,D,H,G],[D,A,E,H],[E,F,G,H],[D,C,B,A]])this.quad(...q,mat,[0,0,1,1],col)
 }
 finish(group,{cast=[],receive=true,reach=0}={}){
  for(const z of Object.values(this.parts)){
   const key=z.mat
   const g=new T.BufferGeometry();g.setIndex(z.i)
   g.setAttribute('position',new T.Float32BufferAttribute(z.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(z.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(z.c,3));if(z.r.some(v=>v))g.setAttribute('rise',new T.Float32BufferAttribute(z.r,1));g.setAttribute('normal',new T.BufferAttribute(normals(g.attributes.position.array,z.i),3))
   const m=new T.Mesh(g,mats[key]);m.castShadow=cast.includes(key);m.receiveShadow=receive;g.computeBoundingSphere();m.userData.reach=reach||sight[key]||900;group.add(m)
  }
  this.parts={};return group
 }
}
