// Fewer, larger pieces: what never moves on its own is joined with whatever wears the same
// material, so that a frame takes hundreds of drawing calls instead of over a thousand.
import * as T from 'three'
const P=new T.Vector3()
// One geometry from many, each already given with its place.
export function join(list){
 const keys=['position','normal','uv','color','rise'].filter(k=>list.every(([g])=>g.attributes[k])),size={position:3,normal:3,uv:2,color:3,rise:1}
 let n=0,l=0;for(const [g] of list){n+=g.attributes.position.count;l+=g.index?g.index.count:g.attributes.position.count}
 const out=Object.fromEntries(keys.map(k=>[k,new Float32Array(n*size[k])])),idx=n>65535?new Uint32Array(l):new Uint16Array(l),N=new T.Matrix3();let at=0,e=0
 for(const [g,m] of list){
  const c=g.attributes.position.count,flip=m.determinant()<0;N.getNormalMatrix(m)
  for(const k of keys){const a=g.attributes[k],s=size[k],o=out[k];for(let i=0;i<c;i++){const j=(at+i)*s;if(s===1){o[j]=a.getX(i);continue}if(s===2){o[j]=a.getX(i);o[j+1]=a.getY(i);continue}P.fromBufferAttribute(a,i);if(k==='position')P.applyMatrix4(m);else if(k==='normal')P.applyMatrix3(N).normalize();o[j]=P.x;o[j+1]=P.y;o[j+2]=P.z}}
  const q=g.index?g.index.count:c,v=i=>at+(g.index?g.index.getX(i):i)
  for(let i=0;i<q;i+=3){idx[e++]=v(i);idx[e++]=v(flip?i+2:i+1);idx[e++]=v(flip?i+1:i+2)}
  at+=c
 }
 const g=new T.BufferGeometry();for(const k of keys)g.setAttribute(k,new T.BufferAttribute(out[k],size[k]));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();return g
}
// Joins the meshes under `root` that stand still in it. Those under a name matching `keep`
// are left as they are. `zone` gives a word for each mesh from its box; only meshes with the
// same word are joined, which lets whole parts be skipped when they are out of the picture.
export function fuse(root,keep,zone=()=>''){
 root.updateMatrixWorld(true);const home=root.matrixWorld.clone().invert(),by=new Map(),box=new T.Box3()
 const visit=o=>{
  if(keep.test(o.name)||!o.visible)return
  if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){
   const m=home.clone().multiply(o.matrixWorld);o.geometry.computeBoundingBox();box.copy(o.geometry.boundingBox).applyMatrix4(m)
   const key=[o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,zone(box)].join();if(!by.has(key))by.set(key,[]);by.get(key).push([o,m])
  }
  for(const c of o.children)visit(c)
 }
 visit(root)
 for(const l of by.values()){
  const [o]=l[0],m=new T.Mesh(join(l.map(([o,m])=>[o.geometry,m])),o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.name=o.material.name
  for(const [o] of l)if(o.children.length){o.geometry=empty;o.visible=true;o.isMesh=false}else o.removeFromParent()
  root.add(m)
 }
 return root
}
const empty=new T.BufferGeometry()
// Small things standing about the town, joined by what they are made of in squares of `cell` metres.
export function gather(scene,roots,{reach=300,cell=120}={}){
 const by=new Map()
 for(const r of roots){r.updateMatrixWorld(true);r.traverse(o=>{
  if(!o.isMesh)return
  const e=o.matrixWorld.elements,key=[o.material.uuid,o.castShadow,Math.floor(e[12]/cell),Math.floor(e[14]/cell)].join();if(!by.has(key))by.set(key,[]);by.get(key).push(o)
 })}
 for(const l of by.values()){const m=new T.Mesh(join(l.map(o=>[o.geometry,o.matrixWorld])),l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=l[0].receiveShadow;m.userData.reach=reach;scene.add(m)}
}
// The same shape for the shadow alone: points nearer to one another than `cell` metres become one, and
// what falls together with them is left out. One dot of the shadow map is wider than that.
export function coarse(g,cell=.05){
 const p=g.attributes.position,to=new Uint32Array(p.count),at=new Map(),sum=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(Math.round(x/cell)+2048)*16777216+(Math.round(y/cell)+2048)*4096+Math.round(z/cell)+2048;let n=at.get(k);if(n===undefined){at.set(k,n=at.size);sum.push(0,0,0,0)}
  to[i]=n;n*=4;sum[n]+=x;sum[n+1]+=y;sum[n+2]+=z;sum[n+3]++
 }
 const out=new Float32Array(at.size*3),idx=[],had=new Set(),e=g.index?g.index.count:p.count,v=i=>to[g.index?g.index.getX(i):i]
 for(let i=0;i<at.size;i++)for(let j=0;j<3;j++)out[i*3+j]=sum[i*4+j]/sum[i*4+3]
 for(let i=0;i<e;i+=3){
  let a=v(i),b=v(i+1),c=v(i+2);if(a===b||b===c||a===c)continue
  while(a>b||a>c)[a,b,c]=[b,c,a]
  const k=a+'/'+b+'/'+c;if(had.has(k))continue;had.add(k);idx.push(a,b,c)
 }
 const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(out,3));q.setIndex(idx);q.computeBoundingSphere();return q
}
// A mesh that throws a shadow and is not to be seen itself.
export function shade(g,side){
 const m=new T.Mesh(g,new T.MeshBasicMaterial({side,colorWrite:false,depthWrite:false}));m.name='Vari';m.castShadow=true
 g.setDrawRange(0,0);m.onBeforeShadow=()=>g.setDrawRange(0,Infinity);m.onAfterShadow=()=>g.setDrawRange(0,0);return m
}
// For things that have found their place: it is worked out now and never again.
export function standing(...list){for(const o of list){o.updateMatrixWorld(true);o.userData.still=true}return list[0]}
