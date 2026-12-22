// The articulated trolley: the twelve-metre model cut in two, the rear part used again as
// a trailer, and the bellows between them. Distances are metres back from the nose.
import * as T from 'three'
import {hitch,size} from './trolley.js'
import {kit} from './road.js'
// Keeps the part of a model on one side of a plane across it.
export function slice(model,at,front){
 model.updateMatrixWorld(true);const home=model.matrixWorld.clone().invert(),drop=[],P=new T.Vector3()
 model.traverse(o=>{
  if(!o.isMesh)return
  for(let p=o;p&&p!==model;p=p.parent)if(/^(Uks|Ratas|Varras|Rool$|Vajuta)/.test(p.name))return
  const g=o.geometry,m=home.clone().multiply(o.matrixWorld),n=g.attributes.position.count,X=new Float32Array(n);let some=false,all=true
  for(let i=0;i<n;i++){P.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);X[i]=(front?at-P.x:P.x-at);if(X[i]>0)some=true;else all=false}
  if(all)return
  if(!some){drop.push(o);return}
  const names=Object.keys(g.attributes),sizes=names.map(k=>g.attributes[k].itemSize),out=names.map(()=>[]),idx=g.index,count=idx?idx.count:n
  const vertex=(i)=>names.map((k,a)=>{const t=g.attributes[k];return Array.from({length:sizes[a]},(_,c)=>t.getComponent(i,c))}),mix=(a,b,k)=>a.map((l,j)=>l.map((v,c)=>v+(b[j][c]-v)*k))
  for(let t=0;t<count;t+=3){
   const c=[0,1,2].map(k=>idx?idx.getX(t+k):t+k),inside=c.filter(i=>X[i]>0).length;if(!inside)continue
   const poly=[];for(let k=0;k<3;k++){const i=c[k],j=c[(k+1)%3];if(X[i]>0)poly.push(vertex(i));if(inside<3&&X[i]>0!==X[j]>0)poly.push(mix(vertex(i),vertex(j),X[i]/(X[i]-X[j])))}
   for(let k=1;k+1<poly.length;k++)for(const q of [poly[0],poly[k],poly[k+1]])q.forEach((v,a)=>out[a].push(...v))
  }
  const cut=new T.BufferGeometry();names.forEach((k,a)=>cut.setAttribute(k,new T.Float32BufferAttribute(out[a],sizes[a])));o.geometry=cut
 })
 for(const o of drop)if(o.children.length)o.geometry=new T.BufferGeometry();else o.removeFromParent()
 return model
}
// The folds bend with the joint: rings from the end of the front part to the trailer.
export function bellows(){
 const rings=23,shape=[],w=1.20,lo=hitch.low||.36,hi=hitch.top||3.05,r=.22
 for(const [x,y,a] of [[w-r,hi-r,0],[-w+r,hi-r,1],[-w+r*.4,lo+r*.4,2],[w-r*.4,lo+r*.4,3]])for(let k=0;k<=4;k++){const q=(a+k/4)*Math.PI/2,R=a<2?r:r*.4;shape.push([x+Math.cos(q)*R,y+Math.sin(q)*R])}
 const n=shape.length,pos=new Float32Array(rings*n*3),col=[],I=[],g=new T.BufferGeometry()
 for(let k=0;k<rings;k++)for(let i=0;i<n;i++)col.push(...(hitch.rubber?(k===11?[.42,.24,.03]:k%2?[.022,.023,.025]:[.075,.077,.082]):k%2?[.10,.105,.11]:[.26,.27,.285]))
 for(let k=0;k+1<rings;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(I)
 const root=new T.Group(),skin=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;root.add(skin)
 const plate=new T.Mesh(new T.CylinderGeometry(1.08,1.08,.02,36),new T.MeshLambertMaterial({color:hitch.rubber?0x26282a:0x4a4d50}));plate.receiveShadow=true;root.add(plate)
 const axle=size.base+size.front,A=hitch.cut-axle,J=hitch.at-axle,B=hitch.from-hitch.at;plate.position.set(J,kit.deck+.012,0);let last=9
 return {root,bend(turn){
  if(Math.abs(turn-last)<.0008)return;last=turn
  const ex=J+B*Math.cos(turn),ez=-B*Math.sin(turn)
  for(let k=0;k<rings;k++){
   const t=k/(rings-1),u=1-t,x=u*u*A+2*u*t*J+t*t*ex,z=t*t*ez,q=turn*t,f=hitch.rubber&&k===11?1.012:k%2?.955:1
   shape.forEach(([c,y],i)=>{const s=c*f,j=(k*n+i)*3;pos[j]=x+Math.sin(q)*s;pos[j+1]=1.7+(y-1.7)*f;pos[j+2]=z+Math.cos(q)*s})
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals()
 }}
}
