// The tram as it is seen: three stiff parts that follow the rails, ten sliding doors, the screens of
// the cab and the saloon, and the people. The model is the project's own CAF Urbos (tools/tramm_glb.py);
// the drawings on its screens go back to the earlier game about tram 3 (public/credits.txt).
import * as T from 'three'
import {look} from './relief.js'
import {model as loadModel} from './assets.js'
import {canvas,rand} from './mesh.js'
import {kit,line,stops} from './road.js'
import {shown} from './masinad.js'
import {actor,seated,settle} from './cast.js'
import {human,passengers,loadSeated} from './actors.js'
import {hhmm} from './timetable.js'
import {coat,indoors} from './paint.js'
import {rail} from './tramm.js'
import {night} from './night.js'
import {bed} from './trammitee.js'
import {screenOf,doorway,deck} from './vehicle.js'
// Every page loads this file, those of the buses too: nothing here may count on a tram's own data.
const J=kit.joints||[0,0,0,0],no=shown(line.no)
// Where each part has its own zero, metres back from the nose. The first one's lies where a bus has
// its rear axle, for the night and the weather count from there.
const zero=[kit.size.front+kit.size.base,(J[1]+J[2])/2,(J[2]+J[3])/2]
const partAt=back=>back<J[1]?0:back<J[2]?1:2
// Seats: back from the nose, to the left, and whether they face the tail.
const SEATS=[[3.4,.845,1],[7,-.845,0],[7.7,.845,0],[9.15,-.845,0],[4.85,-.845,0],[9.85,-.845,1],[4.85,.425,0],[8.4,.845,1],[3.4,-.425,1],[12.2,.845,1],[14.35,-.845,1],[17.6,.845,0],[13.65,-.845,0],[18.65,-.845,1],[18.3,.845,1],[12.2,-.425,1],[20.1,-.425,0],[19.75,.845,0],[25,.845,1],[22.2,-.845,1],[27.45,.845,1],[23.65,-.845,0],[24.3,.845,0],[25.8,-.845,0],[24.35,-.425,1],[28.9,.425,0]]
export async function tramVehicle(scene){
 const model=(await loadModel(kit.model)).scene,mat={},glass=[]
 model.traverse(o=>{
  if(!o.isMesh)return
  const n=o.material.name,g=/^Klaas/.test(n);mat[n]=o.material;o.receiveShadow=!g
  // Only the skin of the body throws a shadow that anybody sees.
  o.castShadow=n==='Valge_kere'||n==='Must_laik'
  if(g){o.renderOrder=2;if(!glass.includes(o.material)){const m=o.material;m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;m.forceSinglePass=true;m.userData.full=n==='Klaas'?.16:n==='Klaas_esi_v4'?.5:.80;glass.push(m)}}
 })
 for(const m of Object.values(mat))coat(m)
 const secs=[0,1,2].map(k=>{const g=new T.Group(),m=model.getObjectByName('Sektsioon_'+k);m.position.x=J[k]-zero[k];g.add(m);scene.add(g);return g}),[body,tail,last]=secs
 const inner=secs.map(g=>g.children[0])
 // The light in the last part does not come from the lit room of night.js, which reaches over two.
 {const own=new Map();inner[2].traverse(o=>{if(o.isMesh&&/^(Sisu|Iste|Porand|Metall|Sildid)/.test(o.material.name)){if(!own.has(o.material)){const m=o.material.clone();m.userData={...o.material.userData,glow:.75};own.set(o.material,m)}o.material=own.get(o.material)}})}
 const leaves=[];for(const g of inner)g.traverse(o=>{if(/^Leht_/.test(o.name))leaves.push([o,o.position.x,o.position.z,o.name.endsWith('L')?-1:1])})
 const v=new T.Vector3()
 function world(back,right,up,out=new T.Vector3()){const k=partAt(back);return out.set(back-zero[k],up,-right).applyMatrix4(secs[k].matrixWorld)}
 // ---- Screens.
 const live=(name,w,h)=>{const t=canvas(w,h,()=>{},true);t.flipY=false;t.anisotropy=4;const m=mat[name];if(m){m.map=t;m.emissiveMap=t;m.color.set(0);m.emissive.set(0xffffff);m.emissiveIntensity=.9;m.needsUpdate=true}const c=t.image.getContext('2d');c.textBaseline='middle';return {t,c}}
 const blind=(name,w,text,at)=>{const {t,c}=live(name,w,160);c.fillStyle='#0a0805';c.fillRect(0,0,w,160);c.fillStyle='#ffa21f';c.font='700 118px monospace';at(c,text);c.fillStyle='#0a0805';for(let x=0;x<w;x+=8)c.fillRect(x,0,2,160);for(let y=0;y<160;y+=8)c.fillRect(0,y,w,2);t.needsUpdate=true}
 blind('Sihtsilt',1024,line.to.toUpperCase(),(c,s)=>{c.fillText(no,48,84);c.fillText(s,232,84,760)});blind('Sihtsilt_nr',192,no,(c,s)=>{c.textAlign='center';c.fillText(s,96,84)})
 const S={lagi:live('Ekr_lagi',1024,352),plaan:live('Ekr_plaan',512,384),spido:live('Ekr_spido',256,256),kabiin:live('Ekr_kabiin',512,320)}
 function ceiling(i){
  const {c,t}=S.lagi;c.textAlign='left';c.fillStyle='#060c14';c.fillRect(0,0,1024,352);c.fillStyle='#0f2a4a';c.fillRect(0,0,1024,86)
  c.fillStyle='#d8261c';c.fillRect(20,12,76,62);c.fillStyle='#fff';c.font='bold 56px Arial';c.fillText(no,42,45);c.fillText(line.to.toUpperCase(),120,45,800)
  c.fillStyle='#a0b4c8';c.font='28px Arial';c.fillText('Järgmine peatus',30,126);c.fillStyle='#fff';c.font='bold 74px Arial';c.fillText(stops[i]?.name||'',30,190,960)
  const from=Math.max(0,Math.min(i-1,stops.length-5));c.fillStyle='#d8261c';c.fillRect(70,289,884,6);c.textAlign='center'
  stops.slice(from,from+5).forEach((st,k)=>{const x=70+k*221;c.beginPath();c.arc(x,292,13,0,7);c.fillStyle=from+k===i?'#d8261c':'#fff';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.fillStyle='#dfe6ee';c.font='21px Arial';c.fillText(st.name,Math.max(100,Math.min(920,x)),328,200)});t.needsUpdate=true
 }
 function board(g){
  const {c,t}=S.plaan,i=g.i,from=Math.max(0,Math.min(i-1,stops.length-6));c.textAlign='left';c.fillStyle='#0b0d10';c.fillRect(0,0,512,384);c.fillStyle='#fac83c';c.font='bold 26px Arial';c.fillText('SÕIDUPLAAN',16,26)
  const d=Math.round((g.due??g.time)-g.time);c.textAlign='right';c.fillStyle=d<-30?'#ff8a5c':'#78eb8c';c.fillText((d<0?'+':'−')+Math.floor(Math.abs(d)/60)+':'+String(Math.abs(d)%60).padStart(2,'0'),492,26)
  stops.slice(from,from+6).forEach((st,k)=>{const now=from+k===i;c.fillStyle=now?'#78eb8c':'#d2dae2';c.font=(now?'bold ':'')+'27px Arial';c.textAlign='left';c.fillText(st.name,16,76+k*50,350);const at=g.leaves(from+k);if(at!=null){c.font='bold 25px monospace';c.textAlign='right';c.fillText(hhmm(at),492,76+k*50)}});t.needsUpdate=true
 }
 function dial(km,limit){
  const {c,t}=S.spido,turn=v=>(-225+v*2.7)*Math.PI/180;c.fillStyle='#0c0f12';c.fillRect(0,0,256,256);c.textAlign='center'
  for(let v=0;v<=100;v+=5){const a=turn(v),big=v%10===0;c.strokeStyle=v>70?'#ff6a55':'#e8edf1';c.lineWidth=big?4:2;c.beginPath();c.moveTo(128+Math.cos(a)*(big?92:98),128+Math.sin(a)*(big?92:98));c.lineTo(128+Math.cos(a)*108,128+Math.sin(a)*108);c.stroke();if(v%20===0){c.fillStyle='#e8edf1';c.font='bold 22px Arial';c.fillText(v,128+Math.cos(a)*70,128+Math.sin(a)*70)}}
  {const a=turn(limit);c.fillStyle='#fac83c';c.beginPath();c.arc(128+Math.cos(a)*116,128+Math.sin(a)*116,6,0,7);c.fill()}
  c.fillStyle='#9fb0bf';c.font='16px Arial';c.fillText('km/h',128,182);const a=turn(Math.min(100,km));c.strokeStyle='#ff4a30';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(128-Math.cos(a)*18,128-Math.sin(a)*18);c.lineTo(128+Math.cos(a)*88,128+Math.sin(a)*88);c.stroke();c.fillStyle='#20262c';c.beginPath();c.arc(128,128,13,0,7);c.fill();t.needsUpdate=true
 }
 // The large screen: speed, how hard the tram pulls or brakes, sand, magnets and doors.
 function panel(g,input){
  const {c,t}=S.kabiin,b=g.bus,km=Math.round(b.v*3.6);c.textAlign='left';c.fillStyle='#060c14';c.fillRect(0,0,512,320);c.fillStyle='#143054';c.fillRect(0,0,512,36);c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText('LIIN '+no+'  '+line.to.toUpperCase(),10,19)
  c.textAlign='right';c.fillText(hhmm(g.clock/60),500,19);c.textAlign='left';c.fillStyle=km>g.limit+2?'#ff6a55':'#78eb8c';c.font='bold 104px Arial';c.fillText(km,24,104);c.fillStyle='#a0b4c8';c.font='26px Arial';c.fillText('km/h',152,132)
  c.fillStyle='#fac83c';c.font='bold 24px Arial';c.fillText('PIIRANG '+g.limit,24,176)
  const bar=(y,text,k,tone,both)=>{c.fillStyle='#a0b4c8';c.font='16px Arial';c.fillText(text,24,y-15);c.fillStyle='#16283a';c.fillRect(24,y,226,16);c.fillStyle=tone;if(both)c.fillRect(137+Math.min(0,k)*113,y,Math.abs(k)*113,16);else c.fillRect(24,y,k*226,16)}
  const k=Math.max(-1,Math.min(1,input.brake>.02?-input.brake:input.gas));bar(222,'PIDUR        VEDU',k,k<0?'#e0763a':'#2f9be8',true);bar(272,'LIIV',Math.max(0,b.sands/rail.charges),b.sanded?'#fac83c':'#8a7a55')
  const shut=g.doors==='closed',way=shut?'UKSED SULETUD':g.doors==='open'?'UKSED LAHTI':'UKSED LIIGUVAD';c.fillStyle=shut?'#a0b4c8':'#fac83c';c.font='bold 18px Arial';c.fillText(way,280,60)
  for(let i=0;i<5;i++){c.fillStyle=shut?'#22a052':g.doors==='open'?'#e0563a':'#fac83c';c.strokeStyle='#a0b4c8';c.lineWidth=2;c.fillRect(282+i*44,82,30,52);c.strokeRect(280+i*44,80,34,56)}
  const lamp=(x,y,text,tone,on)=>{c.fillStyle=on?tone:'#122234';c.beginPath();c.roundRect(x,y,104,38,6);c.fill();c.fillStyle=on?'#06131a':'#4d6478';c.font='bold 16px Arial';c.textAlign='center';c.fillText(text,x+52,y+20);c.textAlign='left'}
  lamp(280,156,'LIBE','#ff5b3d',b.slipping>.3);lamp(392,156,'LIIV','#fac83c',b.sanded);lamp(280,204,'MAGNET','#ff5b3d',b.magnet>.3);lamp(392,204,'STOPP','#ff5b3d',g.asked===g.i&&shut);lamp(280,252,'KOJAMEES','#4fb4ff',!!g.wiper);lamp(392,252,'600 V','#42e38b',true);t.needsUpdate=true
 }
 let screen=null;inner[0].traverse(o=>{if(o.isMesh&&o.material.name==='Ekr_kaamera')screen=o})
 const monitor=screenOf(screen)
 // ---- People.
 const floor=deck+.012,pilot=actor('driver');inner[0].add(pilot.root);pilot.root.position.set(...kit.cab.pilot);pilot.root.rotation.y=-Math.PI/2
 const riders=[],taken=new Set(),r=rand(31)
 const put=(p,back,left,y)=>{const k=partAt(back);p.position.set(back-J[k],y,left);p.rotation.order='YXZ';p.visible=false;p.traverse(o=>{o.castShadow=false});p.userData.back=back;inner[k].add(p);return p}
 const standing=kit.aisle.map(([back,y],i)=>{const p=put(human(i*4+1,(i*.31+.12)%1),back,-y,floor);p.userData.face=i*2.3+.4;return p})
 const boardAll=async(ready=async()=>{})=>{
  await loadSeated();const all=passengers(),others=(await Promise.all(['granny','sing','argue','film'].map(k=>seated(k)))).filter(Boolean)
  all.filter(e=>e.stands).forEach((e,n)=>{const i=n*2,was=standing[i];if(!was)return;const p=e.p,g=p.children[0].geometry;g.computeVertexNormals();g.computeBoundingSphere();e.give();p.userData.face=was.userData.face;p.userData.pose=()=>{};put(p,was.userData.back,was.position.z,floor);was.removeFromParent();standing[i]=p})
  const folk=all.filter(e=>!e.stands);for(const e of folk){settle([e.p.children[0].geometry]);e.give();e.p.userData.phone=e.phone}
  for(const p of others)await ready(p);if(all[0])await ready(all[0].p)
  const who=[...new Set(folk.map(e=>e.who))].map((w,i,l)=>l[i*5%l.length]),list=[...who.map((w,i)=>folk.find(e=>e.who===w&&e.pose===(i%4===3?0:1+i%2)).p),...others];if(!list.length)return
  SEATS.forEach(([back,left,rear],i)=>{const p=put(list[(i*7)%list.length].clone(),back,left,deck);p.userData.turn=rear?Math.PI:0;p.rotation.y=-Math.PI/2+p.userData.turn;riders.push(p)})
 }
 const upright=n=>riders.length?Math.min(standing.length,Math.max(n-riders.length,n>1?1+Math.floor(n*.16):0)):0
 const show=(on,n)=>{riders.forEach((p,i)=>{p.visible=on&&taken.has(i)});standing.forEach((p,i)=>{p.visible=on&&i<upright(n)})}
 const tip=new T.Euler(),yaw=new T.Quaternion(),axis=new T.Vector3(0,1,0),sway=(p,turn,ahead,right)=>p.quaternion.setFromEuler(tip.set(-right,0,ahead)).multiply(yaw.setFromAxisAngle(axis,turn))
 const down=new Set();let lastFall=null,throwX=0,throwY=0,lean=0,dip=0,drawn=-1,stop=-1,turn=0
 const fallen=t=>t<0||t>5.6?0:t<.6?(t/.6)**2:t<3.6?1:1-T.MathUtils.smoothstep(t,3.6,5.6)
 return {others:()=>loadModel('troll/troll.glb?v=22').then(g=>{g.scene.traverse(o=>{if(o.isMesh){coat(o.material);if(/Klaas/.test(o.material.name)){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.material.forceSinglePass=true}}});return g.scene}),
  board:boardAll,body,tail,last,model:inner[0],world,show,saloon:null,buttons:[],mirrors:[],monitor,mat,pilot,
  update(g,dt,mode,input,people){
   const inside=mode===0||mode===3;indoors.value=inside?1:0;night.within.value=mode===0?1:0;for(const m of glass)m.opacity=inside?Math.min(m.userData.full,m.name==='Klaas'?.08:.06):m.userData.full
   const b=g.bus;lean+=(b.lateral*.008-lean)*Math.min(1,dt*4);dip+=(-b.a*.0016-dip)*Math.min(1,dt*5)
   // Steel on steel rides smoothly; what is felt are the joints and a slow sway.
   const at=b.odo,wave=g.ride.y+Math.min(1,b.v/8)*(.003*Math.sin(at*.41)+.0018*Math.sin(at*1.3+1))
   secs.forEach((q,k)=>{const o=b.boxes[k],d=(J[k]+J[k+1])/2-zero[k];q.position.set(o.at[0]+Math.cos(o.h)*d,wave*(1-k*.2)+bed(b.s-(J[k]+J[k+1])/2),-(o.at[1]+Math.sin(o.h)*d));q.rotation.set(0,o.h+Math.PI,0);q.rotateX(lean);q.rotateZ(dip);q.updateMatrixWorld(true)})
   // Plug doors: they step out from the side and then slide apart along it.
   for(const [o,x,z,way] of leaves){o.position.x=x+way*.72*Math.max(0,g.door-.12)/.88;o.position.z=z-Math.min(.07,g.door*.5)}
   pilot.root.visible=mode!==0&&pilot.ready;if(pilot.root.visible)pilot.pose(g.time,{istu:1},0,.15*Math.sin(g.time*.4))
   throwX+=(b.a-throwX)*Math.min(1,dt*5);throwY+=(b.lateral-throwY)*Math.min(1,dt*5)
   const up=upright(people);if(g.fall!==lastFall){lastFall=g.fall;down.clear();if(g.fall)for(let i=0;i<up;i+=3)down.add(i)}
   const full=Math.min(people-up,riders.length);while(taken.size<full){const l=[...riders.keys()].filter(i=>!taken.has(i));taken.add(l[Math.floor(r()*l.length)])}while(taken.size>full){const l=[...taken];taken.delete(l[Math.floor(r()*l.length)])}
   // The one who looks down the saloon must not sit in anybody's lap.
   const near=p=>mode===3&&Math.abs(p.userData.back-kit.inside[0])<1.6
   standing.forEach((p,i)=>{p.visible=mode!==0&&i<up&&!near(p);const over=down.has(i)&&g.fall?fallen(g.time-g.fall.time-i*.07):0;if(p.visible){p.userData.pose?.(g.time,.8+i,over*.75,9);sway(p,p.userData.face,-throwX*.05*(1-over)+(g.fall?.ahead||0)*1.47*over,-throwY*.05*(1-over));p.position.y=floor+.13*over}})
   riders.forEach((p,i)=>{p.visible=mode!==0&&taken.has(i)&&!near(p);if(p.visible)sway(p,p.userData.turn-Math.PI/2,-throwX*.014,Math.max(-.05,Math.min(.05,-throwY*.03)))})
   if(mat.Tagatuli)mat.Tagatuli.emissiveIntensity=input.brake>.05||b.a<-.5?3.6:.7
   if(mat.Esituli)mat.Esituli.emissiveIntensity=2.4
   if(mat.Suunatuli)mat.Suunatuli.emissiveIntensity=g.time%.8<.4&&(g.doors!=='closed'||g.phase==='crash')?3:.1
   if(g.i!==stop){stop=g.i;ceiling(g.i)}
   if(mode===0&&(g.time-drawn>.1||g.time<drawn)){drawn=g.time;if(turn++%2)panel(g,input);else{dial(b.v*3.6,g.limit);if(turn%10===1)board(g)}}
  }}
}
