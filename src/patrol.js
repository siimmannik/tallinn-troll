// How the patrol car and its officer look and sound; police.js decides what they do.
import * as T from 'three'
import {canvas} from './mesh.js'
import {officer} from './police.js'
import {main,clamp} from './road.js'
// One of the game's own estate cars in police colours, with a light bar.
export function patrolCar(e){
 let body;e.root.traverse(o=>{if(o.isMesh&&o.material.name==='auto')body=o})
 const box=body.geometry.boundingBox,len=box.max.x-box.min.x,mid=(box.max.x+box.min.x)/2,m=body.material,before=m.onBeforeCompile
 const band=canvas(1024,128,c=>{c.fillStyle='#1b3f94';c.fillRect(0,0,1024,128);c.fillStyle='#f4c41c';c.fillRect(0,116,1024,12);c.fillStyle='#fff';c.font='800 104px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('POLITSEI',512,62,470)})
 band.wrapS=band.wrapT=T.ClampToEdgeWrapping
 m.onBeforeCompile=s=>{before(s);s.uniforms.band={value:band};s.fragmentShader='uniform sampler2D band;\n'+s.fragmentShader.replace('if(part<.5)diffuseColor.rgb=paint;',`if(part<.5){diffuseColor.rgb=paint;vec2 q=vec2((vOwn.x-${mid.toFixed(3)})*sign(vOwn.z)/${len.toFixed(3)}+.5,(vOwn.y-.50)/.40);if(abs(vOwn.z)>.6&&q.y>0.&&q.y<1.)diffuseColor.rgb=texture2D(band,q).rgb;}`)}
 m.customProgramCacheKey=()=>'politseiauto'
 const dot=canvas(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(190,215,255,1)');g.addColorStop(.18,'rgba(70,120,255,.75)');g.addColorStop(1,'rgba(20,50,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)})
 const bar=new T.Group(),lamps=[-1,1].map(d=>{
  const lamp=new T.Mesh(new T.BoxGeometry(.24,.10,.5),new T.MeshStandardMaterial({color:0x1a3fae,emissive:0x2a5cff,emissiveIntensity:0,roughness:.2})),glow=new T.Sprite(new T.SpriteMaterial({map:dot,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
  lamp.position.z=d*.3;glow.position.z=d*.34;glow.scale.setScalar(2.2);lamp.add(glow);glow.position.set(0,.05,0);bar.add(lamp);return {lamp,glow}
 })
 const foot=new T.Mesh(new T.BoxGeometry(.3,.05,1.16),new T.MeshStandardMaterial({color:0x15181b,roughness:.6}));foot.position.y=-.07;bar.add(foot)
 bar.position.set(mid,box.max.y+.07,0);body.add(bar)
 const drive=e.update
 e.update=(c,time)=>{drive(c,time);lamps.forEach(({lamp,glow},i)=>{const p=(time*2.1+i*.5)%1,on=!!c.lights&&p<.42&&p%.16<.10;lamp.material.emissiveIntensity=on?9:0;glow.visible=on})}
}
// The officer wears a bright vest over the coat.
export function constableOf(p){
 const word=canvas(512,256,c=>{c.fillStyle='#d8f02a';c.fillRect(0,0,512,256);c.fillStyle='#e9eef0';c.fillRect(0,150,512,34);c.fillStyle='#16306e';c.font='800 52px Arial';c.textAlign='center';c.textBaseline='middle';for(const x of [128,384])c.fillText('POLITSEI',x,88,136)})
 const vest=new T.Mesh(new T.CylinderGeometry(.215,.225,.50,20,1,true),new T.MeshLambertMaterial({map:word,side:T.DoubleSide,emissive:0x4a5408}));vest.scale.z=.74;vest.position.y=1.17;vest.rotation.y=Math.PI/2
 const cap=new T.Mesh(new T.CylinderGeometry(.125,.115,.085,18),new T.MeshLambertMaterial({color:0x14213f}));p.add(vest);p.userData.vest=vest;p.userData.cap=cap;return p
}
// Walks from the patrol car along the pavement side to the front door, and back again.
const v=new T.Vector3()
export function beat(p,g,bus,cam){
 const k=officer(g);p.visible=k!=null;if(k==null)return
 const c=g.traffic.patrol,b=g.bus,way=b.length+Math.min(14,(g.police.gap||4))+1.5-1.6,d=way*(1-k)+1.6,side=2.0
 bus.world(Math.min(d,b.length-.2),side,0,v);let x=v.x,y=-v.z
 if(d>b.length){const s=b.s-d,[u,w]=main.at(s,main.drive(s,0)+1.55),f=clamp((d-b.length)/3,0,1);x+=(u-x)*f;y+=(w-y)*f}
 const back=g.police.stage==='after',walking=k<1,h=main.heading(b.s-d)+(back?Math.PI:0);p.position.set(x,.14,-y)
 // At the door the officer turns to the driver.
 let face=Math.atan2(Math.cos(h),-Math.sin(h));if(!walking){bus.world(2,-.6,0,v);face=Math.atan2(v.x-x,v.z+y)}
 p.rotation.y=face;p.userData.pose(g.time,(back?1:1)*k*way*p.userData.rate*(back?-1:1),walking?1:0,cam.position.distanceTo(p.position),0,walking?-1:(g.police.t%4.2))
}
