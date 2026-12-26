// The Tatra KT4SU as it is seen: two stiff halves, each on one bogie, with black folds between them,
// four folding doors of four leaves, and the people. The model is the project's own (tools/tatra.py).
// It gives the same things back as the CAF in trammimudel.js; what the halves do is in tramm.js.
import * as T from 'three'
import {mats,canvas,rand} from './mesh.js'
import {model as loadModel} from './assets.js'
import {kit,line,stops,sign} from './road.js'
import {shown} from './masinad.js'
import {actor,seated,settle} from './cast.js'
import {human,passengers,loadSeated} from './actors.js'
import {coat,indoors} from './paint.js'
import {night} from './night.js'
import {bed} from './trammitee.js'
import {fuse,join} from './merge.js'
import {destination} from './fleet.js'
import {small,pictured,deck} from './vehicle.js'
// Where the stiff bodies end at the joint, metres back from the nose, and where each half has its zero:
// the front one's lies where a bus has its rear axle, for the night and the weather count from there.
const ENDS=[8.71,9.40]
export async function tatraVehicle(scene){
 const J=kit.joints,no=shown(line.no),zero=[kit.size.front+kit.size.base,(J[1]+J[2])/2],partAt=back=>back<J[1]?0:1
 let secs=null;const gltf=(await loadModel(kit.model)).scene,mat={},get=n=>secs?.[0].getObjectByName(n)||gltf.getObjectByName(n)
 gltf.traverse(o=>{if(!o.isMesh)return;const n=o.material.name,g=/^Klaas/.test(n);mat[n]=coat(o.material);o.receiveShadow=!g
  // Only the skin and the wheels throw a shadow that anybody sees.
  o.castShadow=/^(Kulg_|Alus_|Velg)/.test(n);if(g){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.material.forceSinglePass=true;o.renderOrder=2}})
 // ---- Signs: the line in the blind, on the boards behind the glass and on the little plate.
 const board=(m,w,h,draw)=>{if(!m)return;m.map=canvas(w,h,c=>{c.fillStyle='#eceae2';c.fillRect(0,0,w,h);c.fillStyle='#15171a';c.textAlign='center';c.textBaseline='middle';draw(c)});m.map.flipY=false;m.map.anisotropy=4;m.needsUpdate=true}
 const from=stops[0].name.replace(/ \d$/,'');board(mat.Silt_nr,128,128,c=>{c.font='700 104px Arial';c.fillText(no,64,70)})
 board(mat.Silt_tahvel,640,128,c=>{c.font='700 78px Arial';c.fillText(no,320,68);c.font='600 46px Arial';c.textAlign='left';c.fillText(from,16,68,255);c.textAlign='right';c.fillText(line.to,624,68,255)})
 board(mat.Soiduplaan,512,400,c=>{c.fillStyle='#184a96';c.fillRect(0,0,512,64);c.fillStyle='#fff';c.font='700 40px Arial';c.fillText('LIIN '+no,256,34);stops.slice(1,7).forEach((s,i)=>{const y=96+i*52;c.fillStyle='#1c2730';c.textAlign='left';c.font='600 31px Arial';c.fillText(s.name,20,y,350);c.textAlign='right';c.fillText('12:'+String(4+i*2).padStart(2,'0'),492,y);c.fillStyle='#b9b7ab';c.fillRect(16,y+24,480,2)})})
 secs=[0,1].map(k=>{const g=new T.Group(),m=get('Sektsioon_'+k);m.position.x=-zero[k];g.add(m);scene.add(g);return g});const [body,tail]=secs,inner=secs.map(g=>g.children[0])
 for(const m of inner)m.traverse(o=>{if(o.isMesh&&o.material.name==='Silt')o.material=destination(mat.Silt,sign===line?no+'   '+line.to.toUpperCase():sign.no+'   '+sign.to,kit.sign,kit.board)})
 // The bogies follow the rails whatever the bodies do over them.
 const bogies=[0,1].map(k=>{const g=new T.Group(),m=get('Vanker_'+k);m.position.set(0,0,0);g.add(m);secs[k].add(g);g.position.x=kit.pivots[k]-zero[k];return g}),wheels=[]
 // Beneath the floor it is dark in any light.
 const dusk=new T.MeshBasicMaterial({map:mats.shadow.map,color:0xffffff,transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 secs.forEach((g,k)=>{const [a,b]=k?[J[1],J[2]]:[J[0],J[1]],m=new T.Mesh(new T.PlaneGeometry(1,1),dusk);m.name='Vari';m.rotation.x=-Math.PI/2;m.scale.set(b-a+2.6,4.1,1);m.position.set((a+b)/2-zero[k],.004,0);g.add(m)})
 for(const g of bogies){g.traverse(o=>{if(/^Ratas_/.test(o.name))wheels.push(o)});fuse(g,/^Ratas_/)}
 // A shut door is part of the side: its sixteen leaves are drawn one by one only while they move.
 const leaves=[],shut=[],moving=[]
 inner.forEach(m=>{
  const own=m.children.filter(o=>/^Uks_\d[ab]$/.test(o.name)),by=new Map();m.updateMatrixWorld(true);const home=m.matrixWorld.clone().invert()
  for(const o of own){leaves.push([o,o.name.endsWith('a')?1:-1,o.getObjectByName(o.name+'_volt')]);moving.push(o);o.traverse(p=>{if(p.isMesh){if(!by.has(p.material))by.set(p.material,[]);by.get(p.material).push([p.geometry,home.clone().multiply(p.matrixWorld)]);p.castShadow=false}})}
  for(const [w,l] of by){const o=new T.Mesh(join(l),w);o.name='Uks_kinni';o.receiveShadow=true;o.castShadow=/^Uks_varv/.test(w.name);if(/^Klaas/.test(w.name))o.renderOrder=2;m.add(o);shut.push(o)}
 })
 const seats=[];inner.forEach((m,k)=>m.traverse(o=>{if(/^Koht_/.test(o.name))seats.push([o,k])}))
 for(const m of inner)fuse(m,/^(Uks_|Koht_|Kojamehed|Ekr_|Osuti_|Vajuta_|Tiivik)/)
 const folds=lots();body.add(folds.root)
 const mirrors=['V','P'].map((n,i)=>{const t=small(kit.cab.mirror[2],362),o=get('Ekr_peegel_'+n);t.texture.repeat.set(-1,-1);t.texture.offset.set(1,1);if(o)o.material=pictured(t);return {t,cam:new T.PerspectiveCamera(38,kit.cab.mirror[2]/362,.1,1600),o,side:i?1:-1}})
 // ---- The desk: one needle turns, two slide along their scales; what can be pressed is lit as in the other cabs.
 const saloon=(()=>{const t=small(512,192),o=get('Ekr_salongipeegel');t.texture.repeat.set(-1,-1);t.texture.offset.set(1,1);if(o)o.material=pictured(t);return {t,cam:new T.PerspectiveCamera(34,512/192,.05,160),o}})()
 const buttons=['uks','sarv','koja','signaal','mikrofon'].map(n=>get('Vajuta_'+n)).filter(Boolean),fan=get('Tiivik'),SCALE=.1366
 const needles=Object.fromEntries(['kiirus','vool','pinge'].map(k=>{const o=get('Osuti_'+k);return [k,{o,rest:o.quaternion.clone(),from:o.position.clone(),up:new T.Vector3(-1,0,0).applyQuaternion(o.quaternion),at:null}]})),spin=new T.Quaternion()
 const point=(k,v,top,dt)=>{const n=needles[k],to=Math.max(-.02,Math.min(1.04,v/top));n.at=n.at==null?to:n.at+(to-n.at)*Math.min(1,dt*(k==='vool'?14:9));if(k==='kiirus')n.o.quaternion.copy(n.rest).multiply(spin.setFromAxisAngle(axis,(.75-1.5*n.at)*Math.PI));else n.o.position.copy(n.from).addScaledVector(n.up,n.at*SCALE)}
 function world(back,right,up,out=new T.Vector3()){const k=partAt(back);return out.set(back-zero[k],up,-right).applyMatrix4(secs[k].matrixWorld)}
 // ---- People.
 const floor=deck+.012,pilot=actor('driver');inner[0].add(pilot.root);pilot.root.position.set(...kit.cab.pilot);pilot.root.rotation.y=-Math.PI/2
 const riders=[],taken=new Set(),r=rand(31)
 const put=(p,k,x,y,z)=>{p.position.set(x,y,z);p.rotation.order='YXZ';p.visible=false;p.traverse(o=>{o.castShadow=false});p.userData.back=x;inner[k].add(p);return p}
 const standing=kit.aisle.map(([back,y],i)=>{const p=put(human(i*4+1,(i*.31+.12)%1),partAt(back),back,floor,-y);p.userData.face=i*2.3+.4;return p})
 const boardAll=async(ready=async()=>{})=>{
  await loadSeated();const all=passengers(),others=(await Promise.all(['granny','sing','argue','film'].map(k=>seated(k)))).filter(Boolean)
  all.filter(e=>e.stands).forEach((e,n)=>{const i=n*2,was=standing[i];if(!was)return;const p=e.p,g=p.children[0].geometry;g.computeVertexNormals();g.computeBoundingSphere();e.give();p.userData.face=was.userData.face;p.userData.pose=()=>{};put(p,partAt(was.position.x),was.position.x,floor,was.position.z);was.removeFromParent();standing[i]=p})
  const folk=all.filter(e=>!e.stands);for(const e of folk){settle([e.p.children[0].geometry]);e.give();e.p.userData.phone=e.phone}
  for(const p of others)await ready(p);if(all[0])await ready(all[0].p)
  const who=[...new Set(folk.map(e=>e.who))].map((w,i,l)=>l[i*5%l.length]),take=(w,k)=>folk.find(e=>e.who===w&&e.pose===k).p,list=[...who.map((w,i)=>take(w,i%4===3?0:1+i%2)),...others,...who.map((w,i)=>take(w,i%4===3?1:2-i%2))];if(!list.length)return
  seats.forEach(([seat,k],i)=>{const p=put(list[i%list.length].clone(),k,seat.position.x+.02,seat.position.y,seat.position.z);p.userData.turn=seat.rotation.y;p.rotation.y=-Math.PI/2+seat.rotation.y;riders.push(p)})
 }
 const upright=n=>riders.length?Math.min(standing.length,Math.max(n-riders.length,n>1?1+Math.floor(n*.16):0)):0
 const show=(on,n)=>{riders.forEach((p,i)=>{p.visible=on&&taken.has(i)});standing.forEach((p,i)=>{p.visible=on&&i<upright(n)})}
 const tip=new T.Euler(),yaw=new T.Quaternion(),axis=new T.Vector3(0,1,0),sway=(p,turn,ahead,right)=>p.quaternion.setFromEuler(tip.set(-right,0,ahead)).multiply(yaw.setFromAxisAngle(axis,turn))
 const down=new Set(),fallen=t=>t<0||t>5.6?0:t<.6?(t/.6)**2:t<3.6?1:1-T.MathUtils.smoothstep(t,3.6,5.6);let lastFall=null,throwX=0,throwY=0,lean=0,dip=0
 return {others:()=>loadModel('troll/troll.glb?v=22').then(g=>{g.scene.traverse(o=>{if(o.isMesh){coat(o.material);if(/Klaas/.test(o.material.name)){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.material.forceSinglePass=true}}});return g.scene}),
  board:boardAll,body,tail,model:inner[0],world,show,saloon,buttons,mirrors,monitor:null,mat,pilot,
  update(g,dt,mode,input,people){
   indoors.value=mode===0||mode===3?1:0;night.within.value=mode===0?1:0
   const b=g.bus;lean+=(b.lateral*.014-lean)*Math.min(1,dt*4);dip+=(-b.a*.0042-dip)*Math.min(1,dt*4.5)
   // Old springs: it nods, rocks from side to side and shivers with its motors. The wheels stay on the rail.
   const at=b.odo,k0=Math.min(1,b.v/8),rock=k0*(.006*Math.sin(at*.37)+.004*Math.sin(at*.83+2)),hum=kit.shake*.0012*Math.min(1,.1+b.v/7)*Math.sin(g.time*63)
   secs.forEach((q,k)=>{
    const [x,y]=b.point(zero[k]),h=b.boxes[k].h,wave=g.ride.y+hum+k0*(.006*Math.sin((at-k*8.9)*.41)+.003*Math.sin((at-k*8.9)*1.3+1)),low=bed(b.s-kit.pivots[k])
    q.position.set(x,wave+low,-y);q.rotation.set(0,h+Math.PI,0);q.rotateX(lean+rock*(k?-.7:1));q.rotateZ(dip)
    const o=bogies[k];o.quaternion.copy(q.quaternion).invert().multiply(yaw.setFromAxisAngle(axis,b.frames[k].turn+Math.PI));o.position.y=-wave-(kit.pivots[k]-zero[k])*dip;q.updateMatrixWorld(true)
   })
   folds.bend(body,tail,zero);for(const w of wheels)w.rotation.z=b.odo/kit.wheel
   const e=T.MathUtils.smoothstep(g.door,0,1),open=e>0;for(const o of shut)o.visible=!open;for(const o of moving)o.visible=open
   if(open)for(const [o,s,f] of leaves){const a=-1.42*s*e;o.rotation.y=a;f.rotation.y=-2*a}
   pilot.root.visible=mode!==0&&pilot.ready;if(pilot.root.visible)pilot.pose(g.time,{istu:1},0,.15*Math.sin(g.time*.4))
   throwX+=(b.a-throwX)*Math.min(1,dt*5);throwY+=(b.lateral-throwY)*Math.min(1,dt*5)
   const up=upright(people);if(g.fall!==lastFall){lastFall=g.fall;down.clear();if(g.fall)for(let i=0;i<up;i+=3)down.add(i)}
   const full=Math.min(people-up,riders.length);while(taken.size<full){const l=[...riders.keys()].filter(i=>!taken.has(i));taken.add(l[Math.floor(r()*l.length)])}while(taken.size>full){const l=[...taken];taken.delete(l[Math.floor(r()*l.length)])}
   // The one who looks down the saloon must not sit in anybody's lap.
   const near=(p,d)=>mode===3&&Math.abs(p.userData.back-kit.inside[0])<d
   standing.forEach((p,i)=>{p.visible=mode!==0&&i<up&&!near(p,2.2);const over=down.has(i)&&g.fall?fallen(g.time-g.fall.time-i*.07):0;if(p.visible){p.userData.pose?.(g.time,.8+i,over*.75,9);sway(p,p.userData.face,-throwX*.05*(1-over)+(g.fall?.ahead||0)*1.47*over,-throwY*.05*(1-over));p.position.y=floor+.13*over}})
   riders.forEach((p,i)=>{p.visible=mode!==0&&taken.has(i)&&!near(p,1);if(p.visible)sway(p,p.userData.turn-Math.PI/2,-throwX*.014,Math.max(-.05,Math.min(.05,-throwY*.03)))})
   const lamp=(n,v)=>{if(mat[n])mat[n].emissiveIntensity=v},blink=g.time%.8<.4
   if(mode===0){
    // The needle shivers with the car; the wire's voltage sags under load.
    point('kiirus',b.v*3.6+(b.v>1?.5*Math.sin(g.time*31):0),80,dt);point('vool',b.amps||0,400,dt);point('pinge',596+13*Math.sin(g.time*1.7)-(input.gas>.02?(b.amps||0)*.16:0),800,dt)
    const pulse=.5+.5*Math.sin(g.time*6),wet=g.weather.wet+g.weather.snow>.3;if(fan&&!g.weather.snow)fan.rotation.x+=dt*31
    lamp('Lamp_mikrofon',g.time<(g.micUntil??-1)?3.2:.12);lamp('Lamp_uks',g.doors==='closed'?g.atStop?.5+2.5*pulse:.2:g.board<=0?.5+2.5*pulse:2.4);lamp('Lamp_koja',g.wiper?1.2+g.wiper*.7:wet?.4+2*pulse:.15);lamp('Lamp_sarv',b.sanded?2.4:b.slipping>.3&&b.sands?.4+2.4*pulse:.15)
    lamp('Lamp_avatud',g.doors==='closed'?.08:2.6);lamp('Lamp_libe',b.slipping>.3?2.8:.08);lamp('Lamp_pidur',b.magnet>.3?3:input.brake>.05?1.2:.08)
   }
   lamp('Pidurituli',input.brake>.05||b.a<-.5?3.2:.12);lamp('Tagatuli',.9);lamp('Esituli',2.4);lamp('Suund_parem',blink&&(g.blink>0||g.phase==='crash')?3:.15);lamp('Suund_vasak',blink&&(g.blink<0||g.phase==='crash')?3:.15)
  }}
}
// The black folds: rings from the end of one half to that of the other, wherever the two of them stand.
function lots(){
 const rings=25,shape=[],top=[[1.02,2.93],[.99,3.0],[.6,3.05],[0,3.08]];for(const [y,z] of top)shape.push([y,z]);for(const [y,z] of top.slice(0,3).reverse())shape.push([-y,z]);shape.push([-1.07,1.6],[-1.05,.42],[1.05,.42],[1.07,1.6])
 const n=shape.length,pos=new Float32Array(rings*n*3),col=[],I=[],g=new T.BufferGeometry()
 for(let k=0;k<rings;k++)for(let i=0;i<n;i++)col.push(...(k%2?[.020,.021,.023]:[.075,.077,.082]))
 for(let k=0;k+1<rings;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(I)
 const root=new T.Group(),skin=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));skin.castShadow=skin.receiveShadow=true;skin.frustumCulled=false;root.add(skin)
 const plate=new T.Mesh(new T.CylinderGeometry(.78,.78,.02,32),new T.MeshLambertMaterial({color:0x2c2f31}));plate.receiveShadow=true;root.add(plate)
 const rel=new T.Matrix4(),v=new T.Vector3(),ax=new T.Vector3(),bx=new T.Vector3();let was=''
 return {root,bend(body,tail,zero){
  rel.copy(body.matrixWorld).invert().multiply(tail.matrixWorld)
  const key=rel.elements.map(e=>e.toFixed(3)).join();if(key===was)return;was=key
  // Each half pulls its own end of the folds straight out; in the middle they meet.
  const A=ENDS[0]-zero[0],B=ENDS[1]-zero[1],w=(ENDS[1]-ENDS[0])/3
  for(let k=0;k<rings;k++){
   const t=k/(rings-1),u=1-t,f=k%2?.955:1,c=[u*u*u,3*u*u*t,3*u*t*t,t*t*t]
   shape.forEach(([y,z],i)=>{const s=-y*f,h=1.7+(z-1.7)*f,j=(k*n+i)*3;v.set(0,0,0);v.addScaledVector(ax.set(A,h,s),c[0]).addScaledVector(ax.set(A+w,h,s),c[1]).addScaledVector(bx.set(B-w,h,s).applyMatrix4(rel),c[2]).addScaledVector(bx.set(B,h,s).applyMatrix4(rel),c[3]);pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z})
  }
  plate.position.set(A,deck+.004,0).add(bx.set(B,deck+.004,0).applyMatrix4(rel)).multiplyScalar(.5)
  g.attributes.position.needsUpdate=true;g.computeVertexNormals()
 }}
}
