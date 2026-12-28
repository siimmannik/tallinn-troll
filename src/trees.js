// Trees of five kinds, at their mapped places. A crown is a cloud of small sprays of
// leaves, lit as one round body; a spruce is built in tiers and a pine in flat clumps.
import * as T from 'three'
import {main,city,town,downtown} from './road.js'
import {lite} from './lite.js'
import {wood as slopes} from './toompea.js'
import {height} from './relief.js'
import {ledge} from './paeserv.js'
import {Batch,canvas,mats,rand} from './mesh.js'
import {air} from './weather.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const SIZE=512
// The picture keeps its green under the transparent parts, so that no dark rims appear
// when it is drawn small.
function spray(draw){
 const c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d',{willReadFrequently:true});draw(g)
 const d=g.getImageData(0,0,SIZE,SIZE).data,out=new Uint8Array(d.length);let r=0,e=0,b=0,n=0
 for(let i=0;i<d.length;i+=4)if(d[i+3]>200){r+=d[i];e+=d[i+1];b+=d[i+2];n++}
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const i=(y*SIZE+x)*4,o=((SIZE-1-y)*SIZE+x)*4,f=d[i+3]>90;out[o]=f?d[i]:r/n;out[o+1]=f?d[i+1]:e/n;out[o+2]=f?d[i+2]:b/n;out[o+3]=d[i+3]}
 const t=new T.DataTexture(out,SIZE,SIZE);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t
}
// Outlines of one leaf, pointing up, about one unit long.
const shapes={
 l:g=>{g.moveTo(0,-.5);g.bezierCurveTo(.2,-.32,.46,-.1,.42,.16);g.bezierCurveTo(.38,.42,.12,.46,0,.34);g.bezierCurveTo(-.12,.46,-.38,.42,-.42,.16);g.bezierCurveTo(-.46,-.1,-.2,-.32,0,-.5)},
 b:g=>{g.moveTo(0,-.55);g.lineTo(.12,-.25);g.lineTo(.33,.14);g.quadraticCurveTo(.2,.4,0,.4);g.quadraticCurveTo(-.2,.4,-.33,.14);g.lineTo(-.12,-.25);g.closePath()},
 m:g=>{const p=[[0,-.56],[.1,-.28],[.3,-.36],[.27,-.12],[.52,-.06],[.34,.1],[.38,.3],[.1,.24],[0,.46]];g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);for(const [x,y] of p.slice(1,-1).reverse())g.lineTo(-x,y);g.closePath()}
}
const leafy=(kind,count,size,droop=0)=>spray(g=>{
 const r=rand(kind.charCodeAt(0)),C=SIZE/2
 g.lineCap='round';g.strokeStyle='#6f6a4e'
 const twigs=[];for(let i=0;i<9;i++){const a=i/9*6.283+r()*.5,l=C*(.55+.33*r());twigs.push([a,l]);g.lineWidth=3.2;g.beginPath();g.moveTo(C,C);g.quadraticCurveTo(C+Math.cos(a+.3)*l*.5,C+Math.sin(a+.3)*l*.5,C+Math.cos(a)*l,C+Math.sin(a)*l);g.stroke()}
 for(let i=0;i<count;i++){
  // Leaves further back are drawn first and darker.
  const depth=i/count,[a,l]=twigs[r()*9|0],d=l*Math.sqrt(.04+.96*r()),x=C+Math.cos(a)*d+(r()-.5)*70,y=C+Math.sin(a)*d+(r()-.5)*70,s=size*(.75+.5*r()),turn=droop?3.14+(r()-.5)*1.3:r()*6.283,v=112+92*depth+r()*38
  if(Math.hypot(x-C,y-C)>C-size*.7)continue
  g.save();g.translate(x,y);g.rotate(turn);g.scale(s*(.55+.45*r()),s)
  const q=g.createLinearGradient(-.4,0,.4,0),col=k=>'rgb('+(v*.93*k|0)+','+(v*k|0)+','+(v*.74*k|0)+')';q.addColorStop(0,col(.86));q.addColorStop(.49,col(1));q.addColorStop(.51,col(1.12));q.addColorStop(1,col(.98));g.fillStyle=q;g.beginPath();shapes[kind](g);g.fill()
  g.strokeStyle='rgba(255,255,220,.28)';g.lineWidth=.035;g.beginPath();g.moveTo(0,-.42);g.lineTo(0,.42);g.stroke();g.restore()
 }
})
// Needles along twigs: a fan for pine, a flat drooping branch for spruce.
const needles=pine=>spray(g=>{
 const r=rand(pine?71:72);g.lineCap='round'
 const twig=(x0,y0,a,l,len,w)=>{const n=l/(pine?3.1:2.1)|0;for(let i=0;i<n;i++){const t=i/n,x=x0+Math.cos(a)*l*t,y=y0+Math.sin(a)*l*t;for(const s of [-1,1]){const b=a+s*(pine?.65+.5*r():.95+.3*r()),m=len*(.7+.5*r())*(1-.45*t),v=92+r()*96|0;g.strokeStyle='rgb('+(v*.86|0)+','+v+','+(v*.80|0)+')';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*m,y+Math.sin(b)*m);g.stroke()}}}
 if(pine)for(let i=0;i<21;i++){const a=i/21*6.283+r()*.4,d=20+r()*120;twig(256+Math.cos(a)*d,256+Math.sin(a)*d,a+(r()-.5)*.7,46+r()*52,40,2)}
 else{for(let i=0;i<13;i++){const y=500-i*36;for(const s of [-1,1])twig(256,y,-1.57+s*(1.05+.12*r()),(225-i*13)*(.85+.2*r()),17,2.5)}twig(256,505,-1.57,480,16,2.5)}
})
const kinds={
 l:{mat:'lehed_l',tex:()=>leafy('l',950,30),col:[.34,.42,.185],bark:'tyvi'},
 b:{mat:'lehed_b',tex:()=>leafy('b',1150,23,1),col:[.43,.49,.235],bark:'kasetoht'},
 m:{mat:'lehed_m',tex:()=>leafy('m',620,44),col:[.265,.355,.15],bark:'tyvi'},
 p:{mat:'okkad_p',tex:()=>needles(true),col:[.30,.345,.235],bark:'tyvi'},
 k:{mat:'okkad_k',tex:()=>needles(false),col:[.225,.275,.20],bark:'tyvi'}
}
// How near an outside camera has to come before a tree in its way dissolves; nought in the cab.
export const clearing={value:0}
const dissolve=(from,to)=>`float near=length(vViewPosition);if(near<clearing*${to}.&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>smoothstep(${from},${to}.,near))discard;`
function foliage(name,map){
 const m=mats[name]=new T.MeshLambertMaterial({name,map,side:T.DoubleSide,alphaTest:.4,alphaToCoverage:true,vertexColors:true})
 m.onBeforeCompile=s=>{
  s.uniforms.gust=air.clock;s.uniforms.clearing=clearing;s.fragmentShader='uniform float clearing;\n'+s.fragmentShader
  s.vertexShader='uniform float gust;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
  float spot=instanceMatrix[3].x*.11+instanceMatrix[3].z*.07;
  transformed.xz+=vec2(sin(gust*1.1+spot),cos(gust*.9+spot*1.7))*.0011*position.y*position.y;
  transformed+=vec3(sin(gust*2.9+position.x*2.1+spot),sin(gust*3.7+position.z*2.7),cos(gust*2.5+position.y*1.9))*.022;
 #endif`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <alphatest_fragment>',`
   // Leaves stay leaves in the distance instead of thinning out.
   {vec2 tx=dFdx(vMapUv)*${SIZE}.,ty=dFdy(vMapUv)*${SIZE}.;diffuseColor.a*=1.+.2*max(0.,.5*log2(max(dot(tx,tx),dot(ty,ty))));${dissolve('3.5',11)}}
   #include <alphatest_fragment>`)
 }
 m.customProgramCacheKey=()=>'puu'
}
const UP=new T.Vector3(0,1,0)
// A card `w` by `h` around a point, its face turned to `n`, rolled by `roll`.
function card(b,mat,p,n,w,h,roll,col){
 const N=new T.Vector3(...n).normalize(),X=new T.Vector3().crossVectors(Math.abs(N.y)>.95?new T.Vector3(1,0,0):UP,N).normalize().applyAxisAngle(N,roll),Y=new T.Vector3().crossVectors(N,X)
 const P=(i,j)=>[p[0]+X.x*i*w+Y.x*j*h,p[1]+X.y*i*w+Y.y*j*h,-(p[2]+X.z*i*w+Y.z*j*h)];b.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),mat,[0,0,1,1],col)
}
export function grow(kind,v,full){
 const K=kinds[kind],b=new Batch(true),q=rand(v*17+kind.charCodeAt(0)+3),shade=(k,warm=0)=>new T.Color(K.col[0]*k*(1+warm),K.col[1]*k,K.col[2]*k);let core,body
 const limb=(a,e,r,r2,n)=>b.beam(a,e,r,K.bark,kind==='p'?(e[1]>4?0xd2aa8a:0xb3a08e):kind==='m'?0xa39c90:kind==='b'?0xffffff:0xb5aca0,full?n:4,r2,Math.max(.4,Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2])/2))
 if(kind==='k'){
  const H=11+v*1.6;limb([0,0,0],[0,H*.96,0],.2,.03,7);const tiers=full?13:7
  for(let i=0;i<tiers;i++){const t=i/tiers,y=1+(H-1.3)*t,R=2.5*(1-t)**.85+.28,n=full?8:5;for(let j=0;j<n;j++){const a=j/n*6.283+i*.7+q()*.3,c=Math.cos(a),s=Math.sin(a);card(b,K.mat,[c*R*.52,y-.16*R,s*R*.52],[c*.42,1,s*.42],R*.46,R*.56,Math.atan2(c,s)+3.1416,shade(.72+.42*t+.2*q()))}}
  card(b,K.mat,[0,H-.5,0],[1,0,0],.32,.75,0,shade(1.2));card(b,K.mat,[0,H-.5,0],[0,0,1],.32,.75,0,shade(1.2));core=[0,-H*.35,0];body=[2.4,H*.8,2.4]
 }else if(kind==='p'){
  const H=12+v*1.8,top=[.3-.3*v,H,.2];limb([0,0,0],[.12,H*.55,0],.21,.15,8);limb([.12,H*.55,0],top,.15,.05,7);const n=full?13:7
  for(let i=0;i<n;i++){const t=i/n,a=i*2.4+q(),R=(1.9-.9*t)*(.6+.5*q()),y=H*(.58+.42*t),x=.15+Math.cos(a)*R,z=Math.sin(a)*R;if(full)limb([.15,y-.7,0],[x*.8,y-.1,z*.8],.05,.02,4)
   for(let j=0;j<(full?9:4);j++)card(b,K.mat,[x+(q()-.5)*1.1,y+(q()-.5)*.55,z+(q()-.5)*1.1],[(q()-.5)*1.1,1,(q()-.5)*1.1],.72+.3*q(),.72+.3*q(),q()*6.28,shade(.66+.45*q()+.15*t))}
  core=[.15,H*.74,0];body=[2.3,H*.3,2.3]
 }else{
  const birch=kind==='b',H=birch?10.5+v*1.4:kind==='m'?9.2+v*1.2:8.6+v*1.3,rx=birch?1.75:kind==='m'?2.95:2.55,ry=H*(birch?.38:.335),cy=H*(birch?.60:.645),low=H*(birch?.30:.34)
  limb([0,0,0],[.08,H*.45,.03],birch?.15:.2,birch?.1:.13,8);limb([.08,H*.45,.03],[.02,H*.86,.05],birch?.1:.13,.03,6)
  if(full)for(let i=0;i<9;i++){const a=i*2.4+q(),t=i/9,y=low+(H*.5-low)*t,R=rx*(.62-.2*t);limb([.06,y,.02],[Math.cos(a)*R,y+R*(birch?1.15:.95),Math.sin(a)*R],birch?.045:.07,.018,5)}
  const n=full?92:24
  for(let i=0;i<n;i++){
   // Evenly spread directions with a few clumps, so the outline is uneven but closed.
   const u=1-2*(i+.5)/n,a=i*2.39996+q()*.5,w=Math.sqrt(1-u*u),lump=.86+.15*Math.sin(a*3+v)+.1*Math.sin(u*7+v*2),d=(i%4===3?.5:.84)*lump*(.9+.2*q()),x=Math.cos(a)*w*rx*d,z=Math.sin(a)*w*rx*d,y=cy+u*ry*d*(u<0?.86:1),s=(full?(birch?.62:.80):1.32)+q()*.3
   card(b,K.mat,[x,y,z],[Math.cos(a)*w+(q()-.5)*1.5,u*.8+(q()-.5)*1.3,Math.sin(a)*w+(q()-.5)*1.5],s,s*(birch?1.3:1),birch?(q()-.5)*.7:q()*6.283,shade(.50+.34*(u+1)/2+.2*d+.14*q(),(q()-.5)*.14))
  }
  core=[0,cy,0];body=[rx,ry,rx]
 }
 const parts=b.finish(new T.Group()).children
 // Trunks are smooth round their axis.
 for(const m of parts)if(m.material!==mats[K.mat]){const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,seen=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<p.count;i++){const k=key(i),s=seen.get(k)||new T.Vector3();s.x+=n.getX(i);s.y+=n.getY(i);s.z+=n.getZ(i);seen.set(k,s)}for(let i=0;i<p.count;i++){const s=seen.get(key(i)).clone().normalize();n.setXYZ(i,s.x,s.y,s.z)}}
 // Every leaf is lit as part of the whole crown.
 for(const m of parts)if(m.material===mats[K.mat]){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,o=new T.Vector3();for(let i=0;i<p.count;i++){o.set((p.getX(i)-core[0])/body[0],(p.getY(i)-core[1])/body[1]+.35,(p.getZ(i)+core[2])/body[2]).normalize();n.setXYZ(i,o.x,o.y,o.z)}}
 if(full)return parts
 // Far off, trunk and crown are one piece: the trunk takes its colour from a single opaque
 // point of the leaves' picture, tinted to bark.
 const leaf=parts.find(m=>m.material===mats[K.mat]),{data,width:W}=leaf.material.map.image,c=new T.Color();let at=0,best=1e9
 for(let y=0;y<W;y+=2)for(let x=0;x<W;x+=2){const i=y*W+x,d=Math.abs(x-W/2)+Math.abs(y-W/2);if(d<best&&data[i*4+3]===255){best=d;at=i}}
 c.setRGB(data[at*4]/255,data[at*4+1]/255,data[at*4+2]/255,T.SRGBColorSpace);const wood=kind==='b'?[.56,.54,.49]:kind==='p'?[.13,.085,.055]:[.088,.071,.050]
 for(const m of parts)if(m!==leaf){const {uv,color}=m.geometry.attributes;for(let i=0;i<uv.count;i++){uv.setXY(i,(at%W+.5)/W,(Math.floor(at/W)+.5)/W);color.setXYZ(i,wood[0]/c.r,wood[1]/c.g,wood[2]/c.b)}}
 return [new T.Mesh(mergeGeometries(parts.map(m=>m.geometry)),leaf.material)]
}
// From here on the trees beside the line are drawn lightly.
const AWAY=lite?130:240
// In the centre houses hide the trees of other streets: they are kept in small squares and come near by.
const INNER=lite?230:400
// Where the ground is steep a whole tree stands at the height of its foot.
const steep=([x,y])=>x>840&&x<1440&&y>0&&y<760,above=([x,y])=>ledge(x,y)!==null
export function upright(g,mine){
 const o=new T.BufferGeometry();o.setIndex(g.index);for(const k in g.attributes)o.setAttribute(k,g.attributes[k])
 o.setAttribute('rise',new T.InstancedBufferAttribute(new Float32Array(mine.map(([x,y])=>1+(ledge(x,y)??height(x,y)))),1));return o
}
export function trees(scene){
 for(const K of Object.values(kinds))foliage(K.mat,K.tex())
 const wood=m=>{m.onBeforeCompile=s=>{s.uniforms.clearing=clearing;s.fragmentShader='uniform float clearing;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','{'+dissolve('3.5',11)+'}\n#include <alphatest_fragment>')};m.customProgramCacheKey=()=>'tyvi'}
 mats.tyvi=new T.MeshLambertMaterial({name:'tyvi',vertexColors:true,map:canvas(256,512,(c,w,h)=>{const r=rand(5);c.fillStyle='#8f877b';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const k=r()<.55?58+r()*40:130+r()*46,x=r()*w,y=r()*h,l=24+r()*80;c.strokeStyle='rgba('+(k*1.04|0)+','+(k|0)+','+(k*.9|0)+','+(.25+.4*r())+')';c.lineWidth=1+r()*3.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(r()-.5)*14,y+l*.5,x+(r()-.5)*9,y+l);c.stroke()}})})
 mats.kasetoht=new T.MeshLambertMaterial({name:'kasetoht',vertexColors:true,map:canvas(128,512,(c,w,h)=>{const r=rand(8);c.fillStyle='#d9d6cc';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){const k=190+r()*50|0;c.fillStyle='rgba('+k+','+k+','+(k-8)+',.5)';c.fillRect(0,r()*h,w,1+r()*3)}for(let i=0;i<90;i++){c.fillStyle='rgba(38,34,32,'+(.45+.5*r())+')';c.beginPath();c.ellipse(r()*w,r()*h,4+r()*20,1+r()*3.5,0,0,7);c.fill()}})})
 wood(mats.tyvi);wood(mats.kasetoht)
 const made={},o=new T.Object3D(),tint=new T.Color(),groups=new Map(),hash=(x,y,a,b)=>((x*a+y*b)%1+1)%1
 const all=[...city.trees,...slopes];all.forEach(([x,y],i)=>{const p=main.project(x,y),k=i<city.trees.length?city.liigid?.[i]||'l':'llm'[i%3],by=Math.abs(p.off)<75,inner=!by&&i<city.trees.length&&!steep([x,y])&&downtown(x,y),part=inner?150:420,key=[by?Math.floor(p.s/330):Math.floor(x/part)+'/'+Math.floor(y/part),by?1:inner?2:0,by&&(k==='l'||k==='b')?i%2:0,k].join();if(!groups.has(key))groups.set(key,[]);groups.get(key).push([x,y,i])})
 for(const [key,mine] of groups){
  const [,close,v,k]=key.split(','),near=close==='1',inner=close==='2'
  // Beside the line each stretch is there twice: whole, and from further off as light as the
  // trees behind the houses.
  const far=near?made[k+v+0]??=grow(k,+v,false):null
  for(const m of made[k+v+(near?1:0)]??=grow(k,+v,near)){
   const leaves=m.material===mats[kinds[k].mat],inst=new T.InstancedMesh(!near&&mine.some(steep)||mine.some(above)?upright(m.geometry,mine):m.geometry,m.material,mine.length);inst.castShadow=near;inst.receiveShadow=!leaves
   mine.forEach(([x,y,i],j)=>{
    const s=(i<city.omad?1.08:i>=city.trees.length?1.12:.8)+(town==='10'&&k==='p'?.4:0)+hash(x,y,7.3,3.1)*.5,w=.9+hash(x,y,3.7,9.1)*.26;o.position.set(x,0,-y);o.rotation.y=i*2.4;o.scale.set(s*w,s,s*w);o.updateMatrix();inst.setMatrixAt(j,o.matrix)
    if(leaves){const g=hash(x,y,5.1,1.7);inst.setColorAt(j,tint.setRGB(.86+.32*g,.9+.18*g,.84+.2*g))}
   })
   inst.computeBoundingSphere();inst.userData.reach=near?AWAY:inner?INNER:900;scene.add(inst)
   const light=far?.find(q=>q.material===m.material);if(!light)continue
   const i2=new T.InstancedMesh(mine.some(above)?upright(light.geometry,mine):light.geometry,m.material,0);i2.count=mine.length;i2.instanceMatrix=inst.instanceMatrix;i2.instanceColor=inst.instanceColor;i2.boundingSphere=inst.boundingSphere.clone();i2.receiveShadow=!leaves
   i2.userData.from=AWAY;i2.userData.reach=900;scene.add(i2)
  }
 }
}
