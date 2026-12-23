// The electric railway beside line 10: its tracks and masts, the level crossing by
// Pääsküla with its half barriers, and the train that they come down for.
import * as T from 'three'
import {Batch,canvas,mats} from './mesh.js'
import {main,opp,signals,oppSignals,aspect,paved,walked,city} from './road.js'
import {inside} from './trams.js'
import {night} from './night.js'
const SPEED=21,CAR=18.6,CARS=4,LONG=CAR*CARS,BODY=2.96
// The pieces of the map end to end, a point for every five metres.
function chains(){
 const left=city.rails.filter(r=>r[0]==='rail').map(r=>{const p=[];for(let i=0;i<r[1].length;i+=2)p.push([r[1][i],r[1][i+1]]);return p}),out=[],same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1
 while(left.length){
  let c=left.pop()
  for(let more=true;more;){more=false
   for(const p of left){const j=same(c.at(-1),p[0])?c=[...c,...p.slice(1)]:same(p.at(-1),c[0])?c=[...p,...c.slice(1)]:null;if(j){left.splice(left.indexOf(p),1);more=true;break}}
  }
  const curve=new T.CatmullRomCurve3(c.map(([x,y])=>new T.Vector3(x,0,y)),false,'centripetal');curve.arcLengthDivisions=2000;const n=Math.round(curve.getLength()/5);if(n<30)continue
  const p=curve.getSpacedPoints(n).map(v=>[v.x,v.z]),step=curve.getLength()/n
  out.push({p,length:n*step,at(s){const k=Math.max(0,Math.min(n-1e-6,s/step)),i=Math.floor(k),f=k-i;return [p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]}})
 }
 return out
}
function materials(){
 mats.ballast=new T.MeshLambertMaterial({vertexColors:true,map:canvas(128,256,(c,w,h)=>{
  c.fillStyle='#8b857b';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=90+(i*37)%95;c.fillStyle=`rgba(${v},${v-5},${v-12},.55)`;c.fillRect((i*53.7)%w,(i*91.3)%h,2.5,2.5)}
  for(let i=0;i<4;i++){c.fillStyle='rgba(40,36,32,.45)';c.fillRect(18,i*64+18,92,30);c.fillStyle=i%2?'#a5a19a':'#9b978f';c.fillRect(20,i*64+20,88,25)}
 })})
 mats.planks=new T.MeshLambertMaterial({vertexColors:true,map:canvas(64,64,(c,w,h)=>{c.fillStyle='#4a4a4a';c.fillRect(0,0,w,h);c.fillStyle='#2e2e2e';for(let i=0;i<4;i++)c.fillRect(0,i*16,w,2);c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<160;i++)c.fillRect((i*31)%w,(i*17)%h,2,2)})})
}
function lay(b,track){
 const {p}=track,normal=i=>{const a=p[Math.max(0,i-1)],c=p[Math.min(p.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [(c[1]-a[1])/l,-(c[0]-a[0])/l]},P=(i,o,y)=>{const [u,v]=normal(i);return [p[i][0]+u*o,y,p[i][1]+v*o]}
 const street=p.map(q=>paved(...q)),foot=p.map((q,i)=>!street[i]&&[-1.5,0,1.5].some(o=>{const [x,,y]=P(i,o,0);return walked(x,y)||paved(x,y)}))
 for(let i=0;i+1<p.length;i++){
  // Over a pavement the rails lie in planks at the height of the kerb.
  const walk=!street[i]&&!street[i+1]&&(foot[i]||foot[i+1]),on=street[i]||street[i+1]||walk,Y=on?.02:.3,near=on||street[i-1]||street[i+2],strip=(o1,o2,y1,y2,m,v,col)=>b.quad(P(i,o1,y1),P(i,o2,y2),P(i+1,o2,y2),P(i+1,o1,y1),m,[0,0,1,v],col)
  if(on)strip(-1.6,1.6,walk?.15:.016,walk?.15:.016,'planks',5)
  else{b.quad(P(i,-1.75,Y),P(i,1.75,Y),P(i+1,1.75,Y),P(i+1,-1.75,Y),'ballast',[0,0,1,2]);for(const s of [1,-1])b.quad(...(s>0?[P(i,1.75,Y),P(i,2.75,.02),P(i+1,2.75,.02),P(i+1,1.75,Y)]:[P(i,-2.75,.02),P(i,-1.75,Y),P(i+1,-1.75,Y),P(i+1,-2.75,.02)]),'ballast',[0,0,.12,2],0xb8b2a8)}
  const top=walk?.165:on?.03:.44
  for(const o of [-.76,.76]){strip(o-.036,o+.036,top,top,'steel',1);if(!on)for(const s of [1,-1])b.quad(...(s>0?[P(i,o+.036,top),P(i,o+.05,Y),P(i+1,o+.05,Y),P(i+1,o+.036,top)]:[P(i,o-.05,Y),P(i,o-.036,top),P(i+1,o-.036,top),P(i+1,o-.05,Y)]),'plain',[0,0,1,1],0x5d4a3c)}
 }
 return {normal,P,street}
}
// A concrete-and-steel mast with its arm on the outer side of each track.
function masts(b,track,side){
 const {p}=track,wires=[]
 for(let i=5;i<p.length-3;i+=11){
  let k=i;while(k<p.length-3&&[-2,-1,0,1,2].some(d=>track.laid.street[k+d]))k++
  const [u,v]=track.laid.normal(k),at=(f,r)=>[p[k][0]+u*r*side-v*f*side,p[k][1]+v*r*side+u*f*side]
  if([2.6,3.1,3.8].some(o=>paved(...at(0,o))||walked(...at(0,o))))continue
  const [x,y]=at(0,3.1);b.post(x,y,[[0,.17],[7.4,.11]],'metal',0x8f9592,8)
  const [ax,ay]=at(0,-.1),[mx,my]=at(0,1.2);b.beam([x,6.9,y],[ax,6.55,ay],.028,'metal',0x7b8280,5);b.beam([x,5.75,y],[mx,6.6,my],.024,'metal',0x7b8280,5);b.beam([x,5.75,y],[ax,5.66,ay],.02,'metal',0x7b8280,5)
 }
 for(const h of [5.6,6.6])wires.push(p.map(([x,y],i)=>new T.Vector3(x,h===5.6?h:h-.45*Math.sin(Math.PI*((i%11)/11)),-y)))
 return wires
}
// St Andrew's cross, two red lamps in turn, and a striped arm over one half of the street.
function gates(scene,red){
 const stripes=canvas(256,16,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#f2f2ee':'#cf2118';c.fillRect(i*w/8,0,w/8,h)}}),arm=new T.MeshLambertMaterial({map:stripes}),grey=new T.MeshLambertMaterial({color:0x9aa09d}),dark=new T.MeshLambertMaterial({color:0x17191b}),white=new T.MeshLambertMaterial({color:0xf2f2ee}),tip=new T.MeshLambertMaterial({color:0xcf2118}),off=new T.MeshBasicMaterial({color:0x3a0d0a,toneMapped:false}),on=new T.MeshBasicMaterial({color:0xff2a1c,toneMapped:false}),out=[]
 for(const [path,l] of red)for(const left of [0,1]){
  const s=left?l.end+1:l.s+2.2,half=path.halfAt(s),g=new T.Group(),o=half+1.3,[x,y]=path.at(s,o),h=path.heading(s)
  if(left){// The other direction has its own arm there.
   continue}
  g.position.set(x,0,-y);g.rotation.y=h// +x along the street, +z to the right of travel.
  const add=(geo,m,px,py,pz,rx=0)=>{const q=new T.Mesh(geo,m);q.position.set(px,py,pz);q.rotation.x=rx;q.castShadow=true;g.add(q);return q}
  add(new T.CylinderGeometry(.06,.06,3.3,10),grey,0,1.65,0)
  for(const a of [.62,-.62]){add(new T.BoxGeometry(.03,1.25,.13),white,-.08,2.95,0,Math.PI/2+a);for(const e of [1,-1]){const q=add(new T.BoxGeometry(.034,.28,.134),tip,-.08,2.95+e*.485*Math.sin(-a)*-1,e*.485*Math.cos(a),Math.PI/2+a);q.position.set(-.08,2.95-e*.485*Math.sin(a),e*.485*Math.cos(a))}}
  add(new T.BoxGeometry(.06,.34,.92),dark,-.08,2.18,0);const lamps=[-.26,.26].map(z=>{const q=add(new T.CircleGeometry(.12,20),off,-.125,2.18,z);q.rotation.y=-Math.PI/2;return q})
  // The drive stands beside the post, the arm hangs over our half.
  add(new T.BoxGeometry(.42,1.05,.42),grey,1.1,.53,0);const beam=new T.Group(),long=2*half+.55,q=new T.Mesh(new T.BoxGeometry(long,.11,.05),arm);q.position.set(long/2,0,0);q.castShadow=true;beam.add(q);const back=new T.Mesh(new T.BoxGeometry(.7,.16,.2),grey);back.position.set(-.45,0,0);beam.add(back)
  const turn=new T.Group();turn.rotation.y=Math.PI/2;turn.position.set(1.1,1.08,0);turn.add(beam);g.add(turn)
  g.traverse(q=>{q.userData.reach=420});scene.add(g);out.push({lamps,beam,l,down:0})
 }
 return (time,dt,shut)=>{for(const g of out){
  const a=aspect(g.l,time),closed=shut||a!=='green',p=(time+g.l.shift)%g.l.cycle-g.l.green,want=shut||closed&&p>7&&p<g.l.cycle-g.l.green-6?1:0
  g.down+=Math.max(-dt/6,Math.min(dt/6,want-g.down));g.beam.rotation.z=(1-g.down)*1.45
  g.lamps.forEach((m,i)=>m.material=closed&&(Math.floor(time*1.7)%2===i)?on:off)
 }}
}
// One car of the train, its own drawing: orange doors, a dark band of windows, grey roof.
function wagon(kind,shine){
 const L=CAR-.25,side=canvas(1024,192,(c,w,h)=>{
  c.fillStyle='#e9762a';c.fillRect(0,0,w,h);c.fillStyle='#3b3f43';c.fillRect(0,h-34,w,34);c.fillStyle='#d9dcdc';c.fillRect(0,0,w,14)
  c.fillStyle='#14181c';c.fillRect(0,38,w,66);for(let i=0;i<9;i++){c.fillStyle='#2b3741';c.fillRect(20+i*112,43,98,56)}
  for(const x of [250,706]){c.fillStyle='#f4f1ea';c.fillRect(x-6,16,96,142);c.fillStyle='#14181c';for(const d of [0,44]){c.fillRect(x+4+d,30,34,86)}c.fillStyle='#8a8f92';c.fillRect(x+41,16,2,142)}
 }),lit=canvas(256,48,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#ffdca4';for(let i=0;i<9;i++)c.fillRect(5+i*28,11,24,14)})
 const wall=new T.MeshLambertMaterial({map:side,emissive:0xffffff,emissiveMap:lit,emissiveIntensity:0}),roof=new T.MeshLambertMaterial({color:0x9da2a4}),under=new T.MeshLambertMaterial({color:0x26282a}),face=new T.MeshLambertMaterial({color:0xe9762a}),glass=new T.MeshLambertMaterial({color:0x10161b}),g=new T.Group();shine.push(wall)
 const add=(geo,m,x,y,z)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q}
 // Finer along its length, so that it follows the lie of the land.
 for(const s of [1,-1]){const q=add(new T.PlaneGeometry(L,2.75,6,1),wall,0,2.3,s*BODY/2);if(s<0)q.rotation.y=Math.PI}
 add(new T.BoxGeometry(L,.42,BODY-.5,6,1,1),roof,0,3.88,0);for(const s of [1,-1]){const q=add(new T.PlaneGeometry(L,.42,6,1),roof,0,3.86,s*(BODY/2-.13));q.rotation.x=-s*.85;if(s<0)q.rotation.set(.85,Math.PI,0)}
 add(new T.BoxGeometry(L-.6,.75,BODY-.45,6,1,1),under,0,.8,0)
 for(const e of [1,-1]){const q=add(new T.PlaneGeometry(BODY,2.95),e===1&&kind?face:under,e*L/2,2.4,0);q.rotation.y=e*Math.PI/2}
 if(kind){// The driver's end: a slanting nose with a wide dark pane.
  const n=new T.Shape([[0,.75],[1.15,.85],[1.25,1.6],[.75,3.1],[0,3.95]].map(p=>new T.Vector2(...p))),x=new T.ExtrudeGeometry(n,{depth:BODY-.12,bevelEnabled:false});x.translate(0,0,-(BODY-.12)/2);add(x,face,L/2-.02,0,0)
  const w=add(new T.PlaneGeometry(BODY-.5,1.5),glass,L/2+1.03,2.42,0);w.rotation.set(0,Math.PI/2,0);w.rotation.order='YXZ';w.rotation.x=-.32
  const lamp=new T.MeshBasicMaterial({color:0xfff3d6,toneMapped:false});for(const z of [-1,1]){const q=add(new T.CircleGeometry(.13,14),lamp,L/2+1.28,1.35,z*1.05);q.rotation.y=Math.PI/2;q.castShadow=false}
 }else{const b=add(new T.BoxGeometry(2.6,.25,1.6),under,0,4.2,0);b.castShadow=false}
 return g
}
export function railway(scene){
 const red=[[main,signals.find(l=>l.rail)],[opp,oppSignals.find(l=>l.rail)]].filter(q=>q[1]),tracks=chains();if(!tracks.length)return()=>{}
 materials();const b=new Batch(),thread=new T.LineBasicMaterial({color:0x2a2d30})
 for(const t of tracks)t.laid=lay(b,t)
 for(const t of tracks){
  // Which side the other track lies on.
  const [u,v]=t.laid.normal(40),near=o=>Math.min(...tracks.filter(q=>q!==t).map(q=>Math.min(...q.p.map(([x,y])=>Math.hypot(x-t.p[40][0]-u*o,y-t.p[40][1]-v*o)))))
  for(const w of masts(b,t,near(4)>near(-4)?1:-1)){const l=new T.Line(new T.BufferGeometry().setFromPoints(w),thread);l.userData.reach=500;scene.add(l)}
  // Where it crosses our street, if it does.
  const hit=t.laid.street.map((on,i)=>on?i:-1).filter(i=>i>=0&&red.some(([p])=>{const q=p.project(...t.p[i]);return Math.abs(q.off)<p.halfAt(q.s)}));t.cross=hit.length?hit[Math.floor(hit.length/2)]*5:null
 }
 b.finish(scene)
 const shine=[],bodies=[1,0,0,1].map((k,i)=>{const g=new T.Group(),w=wagon(k,shine);if(i===3)w.rotation.y=Math.PI;g.add(w);return g})
 // One set of cars serves whichever track is nearest; the trains take turns to go each way.
 for(const g of bodies){g.visible=false;scene.add(g)}
 const gate=red.length?gates(scene,red):()=>{};let was=0,held=0,run=null
 return game=>{
  const time=game.time,dt=Math.max(0,Math.min(.1,time-was));was=time;for(const m of shine)m.emissiveIntensity=night.dark.value*.8
  const l=signals.find(l=>l.rail)||{cycle:260,green:196,shift:0},phase=time+l.shift,turn=Math.floor(phase/l.cycle),p=phase%l.cycle-l.green,{x,y}=game.bus
  const far=t=>Math.min(...[0,.25,.5,.75,1].map(k=>{const q=t.at(k*t.length);return Math.hypot(q[0]-x,q[1]-y)}))
  // The half of the tracks near the trolley.
  const near=tracks.filter(t=>far(t)<650).sort((a,b)=>a.p[0][0]-b.p[0][0]),t=near.length?near[turn%near.length]:null
  let shown=false
  if(t){
   const mid=t.cross??t.length/2,key=turn+':'+tracks.indexOf(t);if(run!==key){run=key;held=0}
   let s=mid+(p-33-held)*SPEED
   // Somebody is still on the rails: it stops short of them.
   if(t.cross!=null&&s>mid-60&&s<mid-14){const [cx,cy]=t.at(mid),stuck=[...game.traffic.boxes(cx,cy,30),...game.bus.boxes].some(q=>[-6,-3,0,3,6].some(d=>inside(q,...t.at(mid+d),1.7)));if(stuck){held+=dt;s=mid+(p-33-held)*SPEED}}
   shown=p>-8&&s>LONG&&s<t.length-2;if(shown)bodies.forEach((g,i)=>{const a=t.at(s-i*CAR),c=t.at(s-(i+1)*CAR);g.position.set((a[0]+c[0])/2,.44,-(a[1]+c[1])/2);g.rotation.y=Math.atan2(a[1]-c[1],a[0]-c[0])})
   gate(time,dt,shown&&t.cross!=null&&s>mid-120&&s-LONG<mid+8)
  }else gate(time,dt,false)
  for(const g of bodies)g.visible=shown
 }
}
