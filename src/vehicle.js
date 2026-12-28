// The model of the trolley or bus and what moves on it. Its measures are in masinad.js.
import {rests} from './ride.js'
import {ropes,lifted,ajar} from './ropes.js'
import * as T from 'three'
import {look} from './relief.js'
import {model as loadModel} from './assets.js'
import {canvas,rand} from './mesh.js'
import {size,hitch,mount,LENGTH} from './trolley.js'
import {slice,bellows} from './joint.js'
import {long,kit,machine,wired,poled,buss,pair,wire,main,wireOffset,line,run,stops,railed,sign} from './road.js'
import {destination} from './fleet.js'
import {roughness} from './shift.js'
import {actor,seated,settle} from './cast.js'
import {human,passengers,loadSeated} from './actors.js'
import {grip} from './grip.js'
import {hhmm} from './timetable.js'
import {fuse,join,coarse,shade} from './merge.js'
import {lite} from './lite.js'
import {coat,indoors} from './paint.js'
import {machines} from './masinad.js'
import {marks} from './margid.js'
import {tramVehicle} from './trammimudel.js'
import {tatraVehicle} from './tatra.js'
// The pictures of the small cameras are drawn just like the one on the screen, tones and all,
// so that both share their shaders; here they are shown as they are.
export const small=(w,h)=>{const t=new T.WebGLRenderTarget(w,h);t.isXRRenderTarget=true;t.texture.colorSpace=T.SRGBColorSpace;t.texture.wrapS=t.texture.wrapT=T.RepeatWrapping;return t}
export const pictured=t=>{const m=new T.MeshBasicMaterial({map:t.texture,toneMapped:false});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=sRGBTransferEOTF(vec4(diffuseColor.rgb,1.)).rgb;')};m.customProgramCacheKey=()=>'peegel';return m}
// The monitor beside the driver. With the doors open it shows all three doorways, in
// reverse gear the road behind, and otherwise the kerb side.
export function screenOf(mesh){
 const W=720,H=360,t=small(W,H),o=canvas(W,H,()=>{},true),c=o.image.getContext('2d'),cam=new T.PerspectiveCamera(60,2,.08,900)
 t.scissorTest=true;o.flipY=false
 if(mesh){mesh.material=pictured(t);const over=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({map:o,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));over.renderOrder=1;mesh.add(over)}
 let turn=0,kind='',said=''
 const v=new T.Vector3(),eye=new T.Vector3()
 return {t,cam,o:mesh,
  // Sets the camera up for the next picture; doors take turns.
  aim(g,world){
   const now=g.doors!=='closed'?'doors':g.bus.way<0?'back':'side';if(now!==kind){kind=now;turn=0}
   const mirrored=kind!=='doors';t.texture.repeat.set(mirrored?-1:1,-1);t.texture.offset.set(mirrored?1:0,1)
   if(kind==='doors'){
    const i=turn++%doors,w=W/doors,x=doorway[i];t.viewport.set(i*w,0,w,H);t.scissor.copy(t.viewport);cam.fov=94;cam.aspect=w/H
    world(x,.40,2.40,eye);world(x,1.72,.40,v)
   }else{
    t.viewport.set(0,0,W,H);t.scissor.copy(t.viewport);cam.aspect=W/H
    if(kind==='back'){cam.fov=62;world(LENGTH-.05,0,2.75,eye);world(LENGTH+5.5,0,.1,v)}else{cam.fov=40;world(.28,1.42,2.6,eye);world(10,2.35,.55,v)}
   }
   cam.position.copy(eye);cam.up.set(0,1,0);cam.updateProjectionMatrix();look(cam,v)
  },
  label(g){
   const key=kind+g.doors+Math.floor(g.time)+Math.floor(g.door*4);if(key===said)return;said=key
   c.clearRect(0,0,W,H);c.textBaseline='middle';c.fillStyle='#0a1218cc';c.fillRect(0,0,W,38);c.font='700 23px Arial';c.fillStyle='#e8f2f7'
   const clock=hhmm(g.clock/60)+':'+String(Math.floor(g.clock)%60).padStart(2,'0');c.textAlign='right';c.fillText(clock,W-14,20);c.textAlign='left'
   if(kind==='doors'){
    c.fillText('UKSED',14,20);for(let i=0;i<doors;i++){const x=i*W/doors;if(i){c.fillStyle='#05090c';c.fillRect(x-3,38,6,H)}c.fillStyle=g.door>=1?'#2fd07c':'#ffb13d';c.beginPath();c.roundRect(x+12,H-50,40,38,7);c.fill();c.fillStyle='#06131a';c.font='700 26px Arial';c.textAlign='center';c.fillText(i+1,x+32,H-30);c.textAlign='left'}
   }else if(kind==='back'){
    c.fillStyle='#ffb13d';c.fillText('TAGURDAMINE',14,20)
    // Lines as wide as the trolley, coloured by how near they are.
    c.lineWidth=5;for(const [y0,y1,k] of [[H-8,H-70,'#ff4b3a'],[H-74,H-124,'#ffb13d'],[H-128,H-166,'#2fd07c']]){c.strokeStyle=k;for(const s of [-1,1]){const x=y=>W/2+s*(52+(y-150)*.98);c.beginPath();c.moveTo(x(y0),y0);c.lineTo(x(y1),y1);c.lineTo(x(y1)-s*26,y1);c.stroke()}}
   }else c.fillText('PAREM KÜLG',14,20)
   o.needsUpdate=true
  }}
}
// The other buses in the street wear the new Škoda's body.
const skoda=machines[12].model
// The darkness under a vehicle: even below the floor, gone 65 cm outside of it.
let gloom
const murk=()=>gloom??=new T.MeshBasicMaterial({map:canvas(256,96,c=>{const d=c.createImageData(256,96);for(let y=0;y<96;y++)for(let x=0;x<256;x++){
 const u=T.MathUtils.smoothstep(Math.min(x,255-x)/255,0,.09),v=T.MathUtils.smoothstep(Math.min(y,95-y)/95,.04,.36);d.data.set([9,10,14,205*u*v],(y*256+x)*4)}c.putImageData(d,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8})
// Height of the saloon floor; doorways, back from the nose.
export const deck=kit.deck
const stand=deck+.012
export const doorway=kit.doorway,doors=doorway.length
export async function vehicle(scene){
 if(railed)return kit.pivots?tatraVehicle(scene):tramVehicle(scene)
 const gltf=await loadModel(kit.model),model=gltf.scene,get=n=>model.getObjectByName(n),mat={}
 // One file with two buses in it: what the other one has goes.
 if(kit.drop)for(const n of long?['Ainult_260']:kit.drop)get(n)?.removeFromParent()
 // A bus in a trolley's body: off with the poles and their button.
 if(buss)for(const n of ['Varras_V','Varras_P','Vajuta_sarv'])get(n)?.removeFromParent()
 const body=new T.Group();body.add(model);scene.add(body)
 model.traverse(o=>{if(o.isMesh){o.receiveShadow=true;const g=/Klaas/.test(o.material.name);o.castShadow=!g;mat[o.material.name]=coat(o.material);if(g){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.material.forceSinglePass=true;o.renderOrder=2}}})
 // The long ones are made of the short body, yet have a number, a plate and a type of their own: pieces of one small picture laid over the body's.
 const extra=get('Margileht');if(extra){extra.removeFromParent();const from=mat.Margileht.map.image;for(const m of new Set(Object.values(mat)))for(const t of new Set([m.map,m.emissiveMap])){const places=marks[machine]?.[t?.name];if(!places||t.userData.own)continue
  const i=t.image,own=canvas(i.width,i.height,c=>{c.drawImage(i,0,0);for(const [x,y,w,h,X,Y,W,H] of places)c.drawImage(from,x*from.width,y*from.height,w*from.width,h*from.height,X*i.width,Y*i.height,W*i.width,H*i.height)});t.image=own.image;t.userData.own=true;t.needsUpdate=true}}
 // The articulated one: the rear half of the same body follows as a trailer.
 const whole=long?gltf.scene.clone(true):null,tail=long?new T.Group():null,own=long&&hitch.own?get(hitch.own):null,rear=own?new T.Group():long?gltf.scene.clone(true):null,folds=long&&!pair?bellows():null
 // In the train the second one is a whole trolley on a bar.
 if(pair){
  rear.position.x=-(size.base+size.front);tail.add(rear);scene.add(tail)
  const bar=new T.Mesh(new T.CylinderGeometry(.045,.045,1.5,10).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:0x2a2c2e,roughness:.6,metalness:.5}));bar.position.set(-size.base-size.front-.62,.62,0);bar.castShadow=true;tail.add(bar)
  for(const z of [-.5,.5]){const c=new T.Mesh(new T.CylinderGeometry(.018,.018,1.15,6).rotateZ(Math.PI/2),bar.material);c.position.set(-size.base-size.front-.5,1.05,z);tail.add(c)}
 }else if(own){
  // The trailer has a body of its own, already in the measure of the rear part.
  own.position.set(0,0,0);rear.add(own);rear.position.x=-(size.base+size.front);tail.add(rear);scene.add(tail);body.add(folds.root)
 }else if(long){
  for(const n of ['Uks_0a','Uks_0b','Ratas_0_P','Ratas_0_V','Varras_V','Varras_P','Rool','Vajuta_uks','Vajuta_sarv','Vajuta_koja','Vajuta_signaal','Vajuta_kaik','Vajuta_mikrofon'])rear.getObjectByName(n)?.removeFromParent()
  for(const n of ['Uks_2a','Uks_2b'])get(n)?.removeFromParent()
  // The wall above the ceiling at the joint is as dark as the frame of the bellows.
  const frame=new T.MeshLambertMaterial({color:0x3a3d40});for(const m of [model,rear])m.getObjectByName('Vaheseinad')?.traverse(o=>{if(o.isMesh)o.material=frame})
  slice(rear,hitch.from-hitch.shift,false);slice(model,hitch.cut,true);rear.position.x=-(size.base+size.front);tail.add(rear);scene.add(tail);body.add(folds.root)
  for(const [m,keep] of [[model,x=>x<hitch.cut-.3],[rear,x=>x>hitch.from-hitch.shift+.35]]){const gone=[];m.traverse(o=>{if(/^Koht_/.test(o.name)&&!keep(o.position.x))gone.push(o)});for(const o of gone)o.removeFromParent()}
 }
 const screen=(name,w,h)=>{const t=canvas(w,h,()=>{},true);t.flipY=false;const m=mat[name];if(m){m.map=t;m.color.set(0);m.emissive.set(0xffffff);m.emissiveMap=t;m.emissiveIntensity=.9;m.needsUpdate=true}return {t,c:t.image.getContext('2d'),w,h}}
 // The radio and the timetable on the dashboard name the line that is driven.
 const write=(name,draw)=>{for(const m of Object.values(mat))if(m.map?.name===name||m.emissiveMap?.name===name){const old=m.map?.name===name?m.map:m.emissiveMap,{width:w,height:h}=old.image,t=canvas(w,h,c=>{c.drawImage(old.image,0,0);c.textBaseline='top';draw(c,w/528,w/420)});t.flipY=false;t.name=name;if(m.emissiveMap===old)m.emissiveMap=t;if(m.map===old)m.map=t;m.needsUpdate=true}}
 if(line.no!=='81'){
  write('raadio',(c,k)=>{c.scale(k,k);c.fillStyle='rgb(6,14,20)';c.fillRect(12,122,122,42);c.fillStyle='rgb(130,160,175)';c.font='28px Arial';c.fillText('LIIN '+line.no,18,131)})
  write('soiduplaan',(c,_,k)=>{c.scale(k,k);c.fillStyle='rgb(241,238,226)';c.fillRect(0,56,420,304);c.fillStyle='rgb(20,128,206)';c.fillRect(0,0,64,52);c.fillStyle='#fff';c.font='700 32px Arial';c.fillText(line.no,14,11)
   stops.slice(1,6).forEach((s,i)=>{const y=70+i*55;c.fillStyle='rgb(24,38,48)';c.font='700 27px Arial';c.fillText(s.name,16,y,236);c.font='25px Arial';c.fillText('12:'+String(4+i*2).padStart(2,'0'),260,y+2);c.fillStyle='rgb(190,188,178)';c.fillRect(12,y+41,396,2)})})
 }
 const dash=screen('Ekraan_spido',896,400),info=screen('Ekraan_info',640,404)
 // Rear-view cameras in place of mirrors, drawn in turn.
 const mirrors=['V','P'].map((n,i)=>{const t=small(kit.cab.mirror[2],362),m=pictured(t),o=get('Ekr_peegel_'+n);t.texture.repeat.set(-1,-1);t.texture.offset.set(1,1);if(o)o.material=m;const cam=new T.PerspectiveCamera(38,kit.cab.mirror[2]/362,.1,1600);return {t,cam,o,side:i?1:-1}})
 // The mirror above the windscreen looks down the saloon.
 const saloon=(()=>{const t=small(512,192),o=get('Ekr_salongipeegel'),cam=new T.PerspectiveCamera(30,512/192,.05,160);t.texture.repeat.set(-1,-1);t.texture.offset.set(1,1);if(o)o.material=pictured(t);return {t,cam,o}})()
 const dials=kit.needles,monitor=dials?null:screenOf(get('Ekr_uksed')),R=kit.wheel
 // The old dials have needles.
 const needles=dials?Object.fromEntries(['kiirus','vool','pinge','rohk','rohk2'].filter(k=>get('Osuti_'+k)).map(k=>{const o=get('Osuti_'+k);return [k,{o,rest:o.quaternion.clone(),at:null}]})):null
 // Turns a needle to its place on a scale that runs from lower left over the top to lower right.
 const point=(k,v,lo,hi,dt)=>{const n=needles[k],to=Math.max(-.02,Math.min(1.03,(v-lo)/(hi-lo)));n.at=n.at==null?to:n.at+(to-n.at)*Math.min(1,dt*9);n.o.quaternion.copy(n.rest).multiply(spin.setFromAxisAngle(axis,(.75-1.5*n.at)*Math.PI))}
 const wheels=['0_P','0_V','1_P','1_V'].map(n=>{const o=get('Ratas_'+n);o.rotation.order='YXZ';return o}),rool=get('Rool'),tilt=rool.quaternion.clone(),spin=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 const leaves=[];for(const m of long?[model,rear]:[model])for(let i=0;i<5;i++)for(const s of ['a','b'])if(m.getObjectByName('Uks_'+i+s))leaves.push([m.getObjectByName('Uks_'+i+s),s==='a'?1:-1])
 let stood=false;const footing=rests(wheels.map(w=>[w.position.x-size.base-size.front,w.position.z])),trail=rests([[0,1.05],[0,-1.05]])
 const behind=long?(pair?['0_P','0_V','1_P','1_V']:own?['2_P','2_V']:['1_P','1_V']).map(n=>rear.getObjectByName('Ratas_'+n)):[]
 const buttons=['uks','sarv','koja','signaal','kaik','mikrofon'].map(n=>get('Vajuta_'+n)).filter(Boolean),tree=get('Lohnakuusk')
 // The gear lever: how far it leans sideways and along in neutral, in gears 1 to 5 and in reverse.
 const stick=kit.power==='diesel'?{o:get('Vajuta_kaik'),at:[0,0]}:null,gate=[[0,0],[.13,-.17],[0,.17],[0,-.17],[-.13,.17],[-.13,-.17],[.13,.17]]
 const swing={x:0,vx:0,y:0,vy:0}
 const booms=[['Varras_V',-1],['Varras_P',1]].map(([n,s])=>[get(n),s]),booms2=pair?[['Varras_V',-1],['Varras_P',1]].map(([n,s])=>[rear.getObjectByName(n),s,true]):[]
 const pilot=actor('driver');let cord=null;model.add(pilot.root);let hands;pilot.root.position.set(...kit.cab.pilot);pilot.root.rotation.y=-Math.PI/2
 // Seated passengers.
 const seats=[],homes=new Map();for(const m of long?[model,rear]:[model])m.traverse(o=>{if(/^Koht_/.test(o.name)){homes.set(o,m);seats.push(o)}});const riders=[],r=rand(31)
 // Asked for once the driver can already drive.
 const board=async(ready=async()=>{})=>{
  await loadSeated();const all=passengers();let list=await Promise.all(['granny','sing','argue','film'].map(k=>seated(k)))
  // Every other one of those who stand holds a phone.
  all.filter(e=>e.stands).forEach((e,n)=>{const i=n*2,was=standing[i];if(!was)return;const p=e.p,g=p.children[0].geometry;g.computeVertexNormals();g.computeBoundingSphere();e.give();Object.assign(p.userData,{face:was.userData.face,shift:was.userData.shift,pose:()=>{}});p.position.copy(was.position);p.rotation.order='YXZ';p.visible=false;was.parent.add(p);was.removeFromParent();standing[i]=p})
  // Neighbours should not be twins: everyone is used once before anyone comes again.
  // Most of them look at a phone.
  const folk=all.filter(e=>!e.stands);for(const e of folk){settle([e.p.children[0].geometry]);e.give();e.p.userData.phone=e.phone}
  const who=[...new Set(folk.map(e=>e.who))].map((w,i,l)=>l[i*5%l.length]),take=(w,k)=>folk.find(e=>e.who===w&&e.pose===k).p,twice=[...who.map((w,i)=>take(w,i%4===3?0:1+i%2)),...who.map((w,i)=>take(w,i%4===3?1:2-i%2))]
  for(const p of list)if(p)await ready(p);if(all[0])await ready(all[0].p)
  list=list.filter(Boolean);list=[...twice.slice(0,14),...list,...twice.slice(14)];if(!list.length)return
  seats.forEach((seat,i)=>{const p=list[i%list.length].clone();p.position.copy(seat.position);p.position.x+=.02;p.position.z-=Math.sign(p.position.z)*Math.max(0,Math.abs(p.position.z)-.97);p.userData.turn=seat.rotation.y;p.rotation.order='YXZ';p.rotation.y=-Math.PI/2+seat.rotation.y;p.visible=false;p.traverse(o=>{o.castShadow=false});homes.get(seat).add(p);p.userData.shift=long&&homes.get(seat)===rear?hitch.shift:0;riders.push(p)})
 }
 const taken=new Set()
 // Whoever sits down or leaves, at least half of those on the seats are busy with a phone.
 const pickSeat=(from,phone)=>{const l=from.filter(i=>!!riders[i].userData.phone===phone),m=l.length?l:from;return m[Math.floor(r()*m.length)]},few=()=>[...taken].filter(i=>riders[i].userData.phone).length<taken.size*.55+.5
 // When the seats are full, people stand in the aisle.
 const standing=kit.aisle.map(([at,y],i)=>{const shift=long&&at>hitch.at?hitch.shift:0,x=at-shift;const p=human(i*4+1,(i*.31+.12)%1);p.position.set(x,stand,-y);p.traverse(o=>{o.castShadow=false});p.userData.face=i*2.3+.4;p.rotation.order='YXZ';p.visible=false;p.userData.shift=shift;(shift?rear:model).add(p);return p})
 // Beneath the floor it is dark in any light. The patch lies on the road and does not sway with the body.
 const shades=[];for(const [a,b] of long?[[0,hitch.at],[hitch.from-hitch.shift,size.length]]:[[0,size.length]]){
  const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(1,1,8,2),murk());m.name='Vari';m.rotation.x=-Math.PI/2;m.scale.set(b-a+1.3,size.width+1.3,1);m.renderOrder=7;m.position.set((a+b)/2-size.base-size.front,.02,0);g.add(m);scene.add(g);shades.push(g)}
 const v=new T.Vector3(),q=new T.Vector3()
 function world(back,right,up,out=new T.Vector3()){if(long&&back>hitch.at)return out.set(-(size.base+size.front)+back-hitch.shift,up,-right).applyMatrix4(tail.matrixWorld);return out.set(-(size.base+size.front)+back,up,-right).applyMatrix4(body.matrixWorld)}
 model.position.x=-(size.base+size.front)
 let turnOf=false,throwX=0,throwY=0,lean=0,sag=0,dip=0,shown=-1,flail=0
 // Somebody always prefers to stand, also when there are free seats.
 const upright=n=>riders.length?Math.min(standing.length,Math.max(n-riders.length,n>1?1+Math.floor(n*.16):0)):0
 // A third of those standing lose their footing: whoever has a clear piece of aisle to fall into.
 const down=new Set();let lastFall=null
 function topple(fall,n){
  down.clear();const up=standing.slice(0,n).map(p=>({x:p.position.x+p.userData.shift,z:p.position.z})),free=i=>!up.some((o,j)=>j!==i&&!down.has(j)&&Math.abs(o.z-up[i].z)<.5&&(up[i].x-o.x)*fall.ahead>.05&&(up[i].x-o.x)*fall.ahead<1.7)
  const roomy=i=>{const end=up[i].x-fall.ahead*1.75;return Math.abs(up[i].z)<.4&&end>2.5&&end<LENGTH-.8}
  for(let left=Math.max(1,Math.round(n/3)),k=0;left>0&&k<n;k++){const i=[...up.keys()].find(i=>!down.has(i)&&roomy(i)&&free(i));if(i==null)break;down.add(i);left--}
 }
 // How far somebody has gone over, 0–1, so long after losing their footing.
 const fallen=t=>t<0||t>5.6?0:t<.6?(t/.6)**2:t<3.6?1:1-T.MathUtils.smoothstep(t,3.6,5.6)
 // People keep going when the trolley does not: forward under braking, outward in a bend.
 const tip=new T.Euler(),yaw=new T.Quaternion(),sway=(p,turn,ahead,right)=>p.quaternion.setFromEuler(tip.set(-right,0,ahead)).multiply(yaw.setFromAxisAngle(axis,turn))
 // Passengers are left out of the driver's own view, but the cameras and the mirror see them.
 const show=(on,n)=>{riders.forEach((p,i)=>{p.visible=on&&taken.has(i)});standing.forEach((p,i)=>{p.visible=on&&i<upright(n)})}
 // The other buses in the street are modern ones all the same.
 const modern=m=>{m.traverse(o=>{if(o.isMesh){coat(o.material);if(/Klaas/.test(o.material.name)){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.material.forceSinglePass=true}}});return m},bare=kit.model===skoda?whole||gltf.scene.clone(true):null,others=()=>!bare?loadModel(skoda).then(g=>modern(g.scene)):Promise.resolve(bare)
 if(sign!==line||run!=='81v'||kit.model!==skoda||buss)for(const m of long?[model,rear]:[model])m.traverse(o=>{if(o.isMesh&&/^Silt(_nr)?$/.test(o.material.name))o.material=destination(o.material,o.material.name==='Silt'?(sign.no+(sign.no.length>1?'   ':'    ')+sign.to.toUpperCase()).trim():' '.repeat(17)+sign.no,kit.sign,kit.board)})
 // Small things in the cab throw no shadow that anybody could see.
 const tiny=/^(Pohi|Raud|Tolmune|Rooste|Klahv|Nupp|Lamp_|Ekraan|Omblus|Valgusriba|Laevalgus|Suund|Tagatuli|Pidurituli|Tagurdustuli|Esituli|Paevatuli|Silt|Aktsent|Paber|Tass|Sinine|Vosa|Rulookardin|Kuuse_niit|Vahtkate)/
 // Black on black: without the sun the rim would vanish against the dash.
 if(kit.needles==='ikarus')model.getObjectByName('Rool')?.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(4.2);coat(o.material)}})
 for(const m of long?[model,rear]:[model]){m.traverse(o=>{if(o.isMesh&&tiny.test(o.material.name))o.castShadow=false});fuse(m,/^(Uks_|Ratas_|Varras_|Rool$|Vajuta_|Ekr_|Lohnakuusk|Koht_|Kojamehed|Osuti_)/,b=>b.max.x<3.4?'cab':b.min.x>2.4?'back':'all')}
 // Only what reaches the skin of the body throws a shadow that anybody sees. Seats, rails and
 // the rest of the inside are drawn once instead of twice.
 {const box=new T.Box3(),part=/^(Uks_|Ratas_|Varras_)/,small=/^(Rool$|Vajuta_|Ekr_|Lohnakuusk|Kojamehed|Osuti_)/
  for(const m of long?[model,rear]:[model]){m.updateMatrixWorld(true);const home=m.matrixWorld.clone().invert()
   m.traverse(o=>{
    if(!o.isMesh||!o.castShadow)return
    let kept=null,tiny2=false;for(let q=o;q&&q!==m;q=q.parent){if(part.test(q.name))kept=q;if(small.test(q.name))tiny2=true}
    if(tiny2){o.castShadow=false;return}
    // Of a door or a wheel the two biggest pieces are shadow enough; seals, trims and bolts add nothing.
    if(kept){o.geometry.computeBoundingBox();const d=o.geometry.boundingBox.getSize(new T.Vector3());(kept.userData.cast??=[]).push([d.x*d.y+d.y*d.z+d.x*d.z,o]);return}
    o.geometry.computeBoundingBox();box.copy(o.geometry.boundingBox).applyMatrix4(home.clone().multiply(o.matrixWorld))
    if(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<1.16&&box.max.y<2.86&&box.min.y>.5)o.castShadow=false
   })
   m.traverse(q=>{const l=q.userData.cast;if(!l)return;l.sort((a,b)=>b[0]-a[0]).forEach(([,o],i)=>{if(i>1)o.castShadow=false});delete q.userData.cast})
   // The body is a score of pieces by what they are made of; its shadow is one.
   const still=new Map();m.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||!o.castShadow||!o.visible||Array.isArray(o.material)||o.material.alphaTest)return
    for(let q=o;q&&q!==m;q=q.parent)if(part.test(q.name))return
    const k=o.material.side;if(!still.has(k))still.set(k,[]);still.get(k).push(o)
   })
   for(const [side,l] of still){
    if(l.length<2)continue
    const g=join(l.map(o=>[o.geometry,home.clone().multiply(o.matrixWorld)]));for(const k in g.attributes)if(k!=='position')g.deleteAttribute(k)
    m.add(shade(lite?coarse(g):g,side))
    for(const o of l)o.castShadow=false
   }}}
 // Buttons, stitches and trims of the cab are too small for the mirrors (layer 1), and the
 // lamps in the nose are behind the driver's own dashboard (layer 2).
 {const box=new T.Box3(),fine=/^(Klahv|Nupp|Lamp_|Omblus|Liist|Valgusriba|Aktsent|Paber|Tass|Vosa|Vahtkate|Kuus|Roolinup)/,nose=/^(Esituli|Paevatuli|Velg)$/
  model.updateMatrixWorld(true);const home=model.matrixWorld.clone().invert()
  model.traverse(o=>{
   if(!o.isMesh||Array.isArray(o.material))return
   const n=o.material.name,l=fine.test(n)?1:nose.test(n)?2:0;if(!l)return
   o.geometry.computeBoundingBox();box.copy(o.geometry.boundingBox).applyMatrix4(home.clone().multiply(o.matrixWorld))
   if(box.max.x<(l===1?3.4:.35))o.layers.set(l)
   // From outside nobody can tell them behind the windscreen either: a phone leaves them out there (layer 3).
   if(lite&&box.max.x<3.4&&/^(Klahvid|Nupp|Lamp_|Omblus|Vosa)/.test(n))o.layers.set(3)
  })
  if(lite)model.traverse(o=>{if(/^Vajuta_(?!mikrofon)/.test(o.name))o.traverse(q=>q.layers.set(3))})}
 return {others,board,body,tail,model,world,show,saloon,buttons,mirrors,monitor,mat,pilot,
  update(g,dt,mode,input,people){
   indoors.value=mode===0||mode===3?1:0
   const b=g.bus
   // Kneeling lets the air out of the springs on the door side: seven centimetres at the kerb.
   const kneel=buss?T.MathUtils.smoothstep(g.kneel||0,0,1):0,open=kit.kneels||g.doors==='closed'?0:g.door;sag=kneel*.036
   lean+=(b.lateral*.017-lean)*Math.min(1,dt*4);const roll=lean-kneel*.027;dip+=(-b.a*b.way*.0052-dip)*Math.min(1,dt*5)
   // Unevenness belongs to the place, not to the clock.
   const at=b.odo,bump=g.ride.y+roughness(b.s)*Math.min(1,b.v/8)*(.0065*Math.sin(at*.83)+.004*Math.sin(at*2.17+1)+.0025*Math.sin(at*5.3))-sag+(kit.shake?(kit.shake===1?.0034:.0016)*Math.min(1,.12+b.v/7)*Math.sin(g.time*67):0)
   // The group origin is the middle of the rear axle and the nose points along −X.
   // It dips its nose under braking and sits back when pulling away, about the middle of the
   // wheelbase; the wheels themselves stay on the road.
   const nod=dip+g.ride.pitch+roughness(b.s)*Math.min(1,b.v/8)*.0016*Math.sin(at*.61+2),mid=size.base/2
   body.position.set(b.x,bump+mid*nod,-b.y);body.rotation.set(0,b.h+Math.PI,0);body.rotateX(roll);body.rotateZ(nod);if(open>0)body.rotateX(-.018*open);if(g.tow?.lift){if(g.tow.tail)body.position.y+=size.base*.042*g.tow.lift;body.rotateZ((g.tow.tail?.042:-.042)*g.tow.lift)}
   // Up on the pavement with whichever wheels are there.
   const seat=dt||!stood?footing((x,z)=>b.point(x+size.base+size.front,-z),stood?dt:1):footing.last;footing.last=seat;stood=true
   body.position.y+=seat.y;body.rotateZ(seat.pitch);body.rotateX(seat.roll)
   {const p=shades[0];p.position.set(b.x,seat.y,-b.y);p.rotation.set(0,b.h+Math.PI,0);p.rotateZ(seat.pitch);p.rotateX(seat.roll)}
   body.updateMatrixWorld(true)
   if(long){
    const [x,y]=b.point(hitch.at+hitch.base);tail.position.set(x,bump*.8-sag*.2,-y);tail.rotation.set(0,b.h2+Math.PI,0);tail.rotateX(lean*.9-kneel*.027);if(open>0)tail.rotateX(-.018*open)
    const s2=trail((u,z)=>b.point(hitch.at+hitch.base+u,-z),dt||1),joint=seat.y+seat.pitch*(hitch.at-size.base-size.front);tail.position.y+=s2.y;tail.rotateZ((s2.y-joint)/hitch.base);tail.rotateX(s2.roll)
    {const p=shades[1];p.position.set(x,s2.y,-y);p.rotation.set(0,b.h2+Math.PI,0);p.rotateX(s2.roll)}
    folds?.bend(-b.bend);tail.updateMatrixWorld(true)
    for(const w of behind)if(w){if(hitch.steer){w.rotation.order='YXZ';w.rotation.y=-b.rudder}w.rotation.z=b.odo/R;w.position.y=(w.userData.y??=w.position.y)-bump*.8+sag*.2+w.position.z*(lean*.9-kneel*.027)}
   }
   wheels.forEach((w,i)=>{
    // A turned front wheel also moves in under the body, as it does on its real pivot.
    if(i<2){const a=Math.max(-.6,Math.min(.6,b.steer)),z=w.userData.z??=w.position.z;w.rotation.y=-a;w.position.z=z-Math.sign(z)*.68*Math.max(0,.478*Math.sin(Math.abs(a))+.14*Math.cos(a)-.14)}
    w.position.y=(w.userData.y??=w.position.y)-bump-(w.position.x-size.base-size.front+mid)*nod+w.position.z*roll+seat.rest[i]
    w.rotation.z=b.odo/R})
   if(needles&&dt>0&&mode===0&&dials==='9'){
    // The 9Tr's own dials: the speedometer runs from 0 at lower left over 50 at the top to 90, the ammeter has its zero at the top.
    const k=b.v*3.6,left=k<20?120-k*1.5:(50-k)*3;point('kiirus',(135-left)/270,0,1,dt);point('vool',.5+(b.amps||0)/300*40/270,0,1,dt);point('pinge',5.2+(input.brake>.05?2.2*input.brake:0),0,10,dt);point('rohk',7.1-(input.brake>.05?.5*input.brake:0)+.4*Math.sin(g.time*.05),0,10,dt)
   }else if(needles&&dt>0&&mode===0&&dials==='ikarus'){
    point('kiirus',b.v*3.6,0,120,dt);point('vool',b.box.rpm,0,3000,dt);point('pinge',b.box.warm,40,120,dt);point('rohk',b.box.air,0,10,dt);point('rohk2',b.box.air-.15-.6*input.brake,0,10,dt)
   }else if(needles&&dt>0&&mode===0){point('kiirus',b.v*3.6,0,90,dt);point('vool',b.amps||0,-400,400,dt);point('pinge',b.live?590+14*Math.sin(g.time*1.7)-Math.abs(b.amps||0)*.12:0,0,800,dt);point('rohk',7.1-(input.brake>.05?.5*input.brake:0)+.4*Math.sin(g.time*.05),0,10,dt)}
   rool.quaternion.copy(tilt).multiply(spin.setFromAxisAngle(axis,-b.steer*8.5))
   const e=T.MathUtils.smoothstep(g.door,0,1);const cracked=wired&&cord?ajar(b):0;leaves.forEach(([o,s],i)=>{if(o){const r=s*Math.max(e,i<2?cracked:0)*(kit.highFloor?-1.5:1.42),f=o.getObjectByName(o.name+'_volt');o.rotation.y=f?r*.92:r;if(f)f.rotation.y=-2*r*.92}})
   if(stick&&dt>0){const g=b.way<0?6:b.box.lever,[x,z]=gate[g];stick.at[0]+=(x-stick.at[0])*Math.min(1,dt*9);stick.at[1]+=(z-stick.at[1])*Math.min(1,dt*9);stick.o.rotation.set(stick.at[0],0,stick.at[1])}
   // In the train the second trolley takes the current; the poles of the first stay down.
   for(const [o,s,far] of pair?[...booms,...booms2]:booms){
    if(!o)continue
    // Point each boom at its own wire; a lost one swings loose above the roof.
    const [L,H0]=kit.boom;world(mount,s*.3,H0,v);let yaw=0,pitch=.012
    if(b.lift>0&&!(pair&&!far)){
     const at=b.poleAt-5.6,[x,y]=main.at(at,wireOffset(at)+s*wire.gap/2);q.set(x,wire.height-.1,-y);(far?tail:body).worldToLocal(q);q.x-=(far?rear:model).position.x+mount;q.z+=s*.3;q.y-=H0
     const up=Math.asin(Math.min(.95,(wire.height-.1-H0)/L))
     if(b.poles==='off'){flail+=dt;const k=Math.exp(-flail*.5);yaw=s*.12+Math.sin(flail*6+s)*.4*k;pitch=.5+.35*Math.sin(flail*7)*k}
     else{flail=0;const l=wired?lifted(b,s):T.MathUtils.smoothstep(b.lift,0,1);yaw=(b.loose?s*.12:-Math.atan2(q.z,Math.max(1,q.x)))*l;pitch=(b.loose?.5:up)*l+.012}
    }
    o.rotation.set(0,yaw,pitch,'YZX')
   }
   if(wired)cord??=ropes(scene,model,pilot,pair?booms2:booms,world,deck)
   const away=cord?.(g,mode);if(!away)pilot.root.visible=mode!==0&&pilot.ready;if(!away&&pilot.root.visible)pilot.pose(g.time,{istu:1},0,.15*Math.sin(g.time*.4)+b.steer*-.5)
   if(!away&&pilot.root.visible){hands??=grip(pilot.root,rool,tilt,kit.cab.hands);hands?.(-b.steer*8.5)}
   // Seated people swing with the push, each a little differently.
   throwX+=(b.a-throwX)*Math.min(1,dt*5);throwY+=(b.lateral-throwY)*Math.min(1,dt*5)
   const up=upright(people);if(g.fall!==lastFall){lastFall=g.fall;if(g.fall)topple(g.fall,up)}const full=Math.min(people-up,riders.length);while(taken.size<full)taken.add(pickSeat([...riders.keys()].filter(i=>!taken.has(i)),few()||r()<.5));while(taken.size>full)taken.delete(pickSeat([...taken],!few()&&r()<.5))
   standing.forEach((p,i)=>{p.visible=mode!==0&&i<up&&!(mode===3&&p.userData.shift===(long?hitch.shift:0)&&Math.abs(p.position.x-9)<2.4);const over=down.has(i)&&g.fall?fallen(g.time-g.fall.time-i*.07):0;if(p.visible||mode===0&&(over>0||g.time%.5<dt)){p.userData.pose(g.time,.8+i,over*.75,9);sway(p,p.userData.face,-throwX*b.way*.05*(1-over)+(g.fall?.ahead||0)*1.47*over,-throwY*.05*(1-over));p.position.y=stand+.13*over}})
   riders.forEach((p,i)=>{const k=.8+i*.37%1*.5,face=Math.cos(p.userData.turn),push=-throwX*b.way*.05*k;/* a backrest gives little */sway(p,p.userData.turn-Math.PI/2,push*face<0?push*.25:push,Math.max(-.05,Math.min(.05,-throwY*.045*k)));p.visible=mode!==0&&taken.has(i)&&!(mode===3&&(p.userData.shift||0)===(long?hitch.shift:0)&&Math.abs(p.position.x-9)<1.15)})
   if(mat.Tagurdustuli)mat.Tagurdustuli.emissiveIntensity=b.way<0?4:.1
   if(mat.Pidurituli)mat.Pidurituli.emissiveIntensity=input.brake>.05||b.a<-.6?3.5:.5
   const blink=g.time%.8<.4;if(mat.Suund_parem)mat.Suund_parem.emissiveIntensity=blink&&g.blink>0?3:.15;if(mat.Suund_vasak)mat.Suund_vasak.emissiveIntensity=blink&&g.blink<0?3:.15
   // The little tree hangs from the sun blind and answers every push.
   if(tree&&dt>0){for(const [k,v,a] of [['x','vx',b.a*b.way*.11],['y','vy',b.lateral*.11]]){swing[v]+=(-58*(swing[k]-a)-1.7*swing[v])*dt;swing[k]+=swing[v]*dt}tree.rotation.set(-swing.y,tree.userData.turn??=tree.rotation.y,swing.x)}
   // Lit rings show what can be pressed and what is on.
   const pulse=.5+.5*Math.sin(g.time*6),glow=(n,v)=>{if(mat[n])mat[n].emissiveIntensity=v}
   glow('Lamp_mikrofon',g.time<(g.micUntil??-1)?3.2:.12)
   glow('Lamp_uks',g.doors==='closed'?g.atStop?.5+2.5*pulse:.25:g.board<=0?.5+2.5*pulse:2.4);glow('Lamp_sarv',b.live?2.4:b.v<.1&&(b.poles==='off'||b.poles==='down'&&b.underWire)?.5+2.5*pulse:.2);glow('Lamp_koja',g.wiper?1.2+g.wiper*.7:g.weather.wet+g.weather.snow>.3?.4+2*pulse:.2);glow('Lamp_kaik',b.way<0?1+1.6*pulse:.15);glow('Klahvid',g.weather.wet>.2||g.weather.snow?.75:.42)
   if(mode===0&&g.time-shown>.05||g.time<shown){shown=g.time;paint(g,turnOf=!turnOf)}
  }}
 // The dials and the timetable are drawn in turn.
 function paint(g,first){
  if(first){if(!dials)gauges(g);return}
  const i=info.c;i.fillStyle='#08131a';station(g,i)
 }
 function gauges(g){
  const {c,w,h,t}=dash,b=g.bus,k=b.v*3.6
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0a1218');bg.addColorStop(1,'#04070a');c.fillStyle=bg;c.fillRect(0,0,w,h);c.textBaseline='middle'
  const ink='#d9e8f0',faint='#6f8794',A0=2.45,A1=6.97,arc=(x,y,r,a,e,col,wd)=>{c.strokeStyle=col;c.lineWidth=wd;c.beginPath();c.arc(x,y,r,a,e);c.stroke()}
  const gauge=(x,y,r,val,max,step,text,unit,red,tone)=>{
   const at=v=>A0+(A1-A0)*Math.max(0,Math.min(1,v/max));arc(x,y,r,A0,A1,'#1b2a33',15);if(red<max)arc(x,y,r,at(red),A1,'#7d2a22',15);if(val>.2)arc(x,y,r,A0,at(val),tone,15)
   c.textAlign='center';for(let i=0;i<=max;i+=step/2){const q=at(i),big=i%step===0,l=big?22:12;c.strokeStyle=i>=red?'#ff6a52':big?ink:faint;c.lineWidth=big?4:2.5;c.beginPath();c.moveTo(x+Math.cos(q)*(r-13),y+Math.sin(q)*(r-13));c.lineTo(x+Math.cos(q)*(r-13-l),y+Math.sin(q)*(r-13-l));c.stroke();if(big){c.fillStyle=i>=red?'#ff8a74':ink;c.font='600 22px Arial';c.fillText(i,x+Math.cos(q)*(r-53),y+Math.sin(q)*(r-53))}}
   const q=at(val);c.strokeStyle='#ff7a2a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x+Math.cos(q)*(r*.46),y+Math.sin(q)*(r*.46));c.lineTo(x+Math.cos(q)*(r-18),y+Math.sin(q)*(r-18));c.stroke();c.lineCap='butt'
   c.fillStyle='#f2f8fb';c.font='700 66px Arial';c.fillText(text,x,y+2);c.font='600 20px Arial';c.fillStyle=faint;c.fillText(unit,x,y+46)
  }
  gauge(186,204,166,k,80,20,Math.round(k),'km/h',g.limit,k>g.limit+2?'#ff5b3d':'#2f9be8');if(b.box)gauge(710,204,166,b.box.rpm/100,25,5,Math.round(b.box.rpm/50)*50,'p/min',21.5,'#38d98a');else gauge(710,204,166,b.charge,100,25,Math.round(b.charge)+'%','AKU',999,b.charge<15?'#ff5b3d':b.live?'#38d98a':'#e9a23a')
  c.strokeStyle='#e33a2c';c.lineWidth=7;c.fillStyle='#fff';c.beginPath();c.arc(186,330,30,0,7);c.fill();c.stroke();c.fillStyle='#14202a';c.font='700 32px Arial';c.fillText(g.limit,186,332)
  // Middle: the state of the poles, power in and out, doors and warnings.
  const x=448;if(b.box)engine(c,x,b,ink,faint);else{const on=b.live,col=on?'#42e38b':b.poles==='off'?'#ff4b3a':'#ffb13d';c.textAlign='center';c.fillStyle=col;c.font='700 27px Arial'
  c.fillText(on?'600 V':b.poles==='off'?'SARVED MAAS!':b.poles==='raising'?'TÕUSEB':b.poles==='lowering'?'LANGEB':'AKUREŽIIM',x,40)
  c.strokeStyle=col;c.lineWidth=5;const l=b.lift;for(const d of [-16,16]){c.beginPath();c.moveTo(x-20+d,116);c.lineTo(x+46+d,108-l*38);c.stroke()}c.lineWidth=3;c.beginPath();c.moveTo(x-74,66);c.lineTo(x+92,66);c.stroke();c.lineWidth=5;c.strokeRect(x-62,118,124,44);for(const d of [-34,34]){c.beginPath();c.arc(x+d,166,9,0,7);c.fill()}
  const flow=Math.max(-1,Math.min(1,b.a/1.9)),bw=118;c.fillStyle='#16232b';c.fillRect(x-bw,200,bw*2,16);c.fillStyle=flow<0?'#38d98a':'#2f9be8';c.fillRect(flow<0?x+flow*bw:x,200,Math.abs(flow)*bw,16);c.fillStyle=ink;c.fillRect(x-1.5,195,3,26);c.font='600 17px Arial';c.fillStyle=faint;c.textAlign='left';c.fillText('LAEB',x-bw,232);c.textAlign='right';c.fillText('VEAB',x+bw,232)}
  c.textAlign='center';const chip=(cx,cy,wd,text,tone,lit)=>{c.fillStyle=lit?tone:'#14202700';c.strokeStyle=lit?tone:'#2b3b45';c.lineWidth=3;c.beginPath();c.roundRect(cx-wd/2,cy-17,wd,34,7);c.fill();c.stroke();c.fillStyle=lit?'#06131a':'#54707f';c.font='700 18px Arial';c.fillText(text,cx,cy+1)}
  chip(x-62,272,112,g.doors==='closed'?'UKSED':'UKS LAHTI','#ffb13d',g.doors!=='closed');chip(x+62,272,112,'LIBE',' #ff5b3d'.trim(),b.slipping>.3);chip(x-62,316,112,'KOJAMEHED','#4fb4ff',!!g.wiper);chip(x+62,316,112,'ROOLIABI','#42e38b',b.assist)
  c.fillStyle=ink;c.font='600 24px Arial';c.fillText(hhmm(g.clock/60)+'   '+(g.kind==='lumi'?'−4':g.kind==='lorts'?'+1':g.kind==='vihm'?'+9':'+17')+' °C',x,366)
  if(g.blink&&g.time%.8<.4){c.fillStyle='#39f08d';c.font='700 46px Arial';c.fillText(g.blink<0?'◄':'►',x+(g.blink<0?-150:150),40)}
  t.needsUpdate=true
 }
 // In a bus: the gear, and how hard the retarder and the brakes on the wheels hold.
 function engine(c,x,b,ink,faint){
  const o=b.box;c.textAlign='center';c.fillStyle=o.shifting?'#ffb13d':'#42e38b';c.font='700 92px Arial';c.fillText(b.way<0?'R':b.v<.1&&o.held?'N':'D'+o.gear,x,98)
  const bw=118;for(const [y,v,tone,text] of [[182,o.retard/1.4,'#38d98a','AEGLUSTI'],[218,o.friction/3.9,'#ff7a4a','PIDUR']]){c.fillStyle='#16232b';c.fillRect(x-bw,y,bw*2,12);c.fillStyle=tone;c.fillRect(x-bw,y,Math.min(1,v)*bw*2,12);c.font='600 15px Arial';c.fillStyle=faint;c.textAlign='left';c.fillText(text,x-bw,y-9)}
  if(o.held){c.textAlign='right';c.fillStyle='#ffb13d';c.fillText('PEATUSEPIDUR',x+bw,209)}
 }
 function station(g,i){
  i.fillRect(0,0,640,404);i.fillStyle='#1b6fb4';i.fillRect(0,0,640,74);i.fillStyle='#fff';i.font='700 46px Arial';i.textAlign='left';i.textBaseline='middle';i.fillText((sign.no+'  '+sign.to).trim(),22,39);if(g.asked===g.i&&g.doors==='closed'){i.fillStyle='#e2291c';i.beginPath();i.roundRect(478,10,146,54,10);i.fill();i.fillStyle='#fff';i.font='700 38px Arial';i.textAlign='center';i.fillText('STOPP',551,39);i.textAlign='left'}
  if(g.stop){i.font='700 62px Arial';i.fillText(g.stop.name,22,150,600);i.font='40px Arial';i.fillStyle='#9fc3d8';i.fillText(Math.max(0,Math.round(g.left))+' m',22,222);i.textAlign='right';i.fillStyle='#fff';i.fillText(hhmm(g.clock/60),618,222);if(g.trip){i.fillStyle='#9fc3d8';i.font='700 40px Arial';i.fillText('väljub '+hhmm(g.leaves()),618,322)}i.textAlign='left';const d=Math.round(g.due-g.time);i.fillStyle=d<0?'#ff8a5c':'#58dd98';i.font='700 64px Arial';i.fillText((d<0?'+':'−')+Math.floor(Math.abs(d)/60)+':'+String(Math.abs(d)%60).padStart(2,'0'),22,320)}
  info.t.needsUpdate=true
 }
}
