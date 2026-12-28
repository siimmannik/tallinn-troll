// People on bicycles.
import * as T from 'three'
import {street as main,across as opp,beside as stops,oppStops,paved,tracked,signals,aspect,railed,main as rail,opp as oppRail} from './road.js'
import {fast} from './riders.js'
import {human} from './actors.js'
import {mats,rand} from './mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {deck} from './tekk.js'
import {halts} from './trammitee.js'
const R=.34,FRONT=.56,REAR=-.50,CRANK=[.29,-.02],SEAT=[.90,-.20],ARM=.165,GRIP=[.286,1.045,.165]
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,C=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(C,i*3);g.setAttribute('color',new T.BufferAttribute(C,3));return g}
const tube=(a,b,r,c)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return paint(g,c)}
function wheel(){
 const l=[paint(new T.TorusGeometry(R-.018,.018,8,32).rotateY(Math.PI/2),0x141414),paint(new T.TorusGeometry(R-.045,.011,6,32).rotateY(Math.PI/2),0x9aa0a4),paint(new T.CylinderGeometry(.022,.022,.10,10).rotateZ(Math.PI/2),0x8a8f93)]
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,x=i%2?.028:-.028;l.push(tube([x,Math.cos(a+.2)*.02,Math.sin(a+.2)*.02],[0,Math.cos(a)*(R-.05),Math.sin(a)*(R-.05)],.0016,0xb4b9bd))}
 return mergeGeometries(l)
}
function frame(c){
 const dark=0x17191b,steel=0x9ba0a4,bb=[0,...CRANK],top=[0,.82,-.17],head=[0,.80,.36],low=[0,.64,.405],rear=[0,R,REAR],front=[0,R,FRONT],l=[
  tube(bb,top,.017,c),tube(top,head,.016,c),tube(bb,low,.019,c),tube(head,low,.021,c),tube(top,[0,SEAT[0]-.02,SEAT[1]+.005],.012,steel),
  tube([0,.80,.36],[0,1.00,.315],.013,dark),tube([-.28,1.03,.24],[-.10,1.01,.32],.012,dark),tube([.28,1.03,.24],[.10,1.01,.32],.012,dark),tube([-.10,1.01,.32],[.10,1.01,.32],.012,dark),
  tube([-.07,.50,REAR+.06],[-.07,.50,REAR-.02],.006,dark)]
 for(const d of [-1,1]){l.push(tube([d*.045,...CRANK],[d*.055,R,REAR],.009,c),tube([d*.02,top[1],top[2]],[d*.055,R,REAR],.008,c),tube([d*.04,.62,.41],[d*.052,R,FRONT],.011,c),tube([d*.28,1.03,.24],[d*.29,1.03,.12],.016,0x2a1d14))}
 const saddle=new T.SphereGeometry(1,14,8);saddle.scale(.075,.030,.135);saddle.translate(0,SEAT[0],SEAT[1]-.01);l.push(paint(saddle,0x1d1714))
 for(const z of [REAR,FRONT]){const g=new T.TorusGeometry(R+.03,.016,5,18,1.9).rotateY(-Math.PI/2);g.rotateX(z<0?-.35:-.1);g.translate(0,R,z);l.push(paint(g,c))}
 const guard=new T.BoxGeometry(.012,.07,.46);guard.translate(.062,.315,-.25);l.push(paint(guard,dark))
 return mergeGeometries(l)
}
const crank=()=>mergeGeometries([paint(new T.CylinderGeometry(.085,.085,.008,24).rotateZ(Math.PI/2).translate(.05,0,0),0x7d8286),tube([.07,0,0],[.07,-ARM,0],.010,0x8a8f93),tube([-.07,0,0],[-.07,ARM,0],.010,0x8a8f93),paint(new T.BoxGeometry(.09,.018,.07).translate(.12,-ARM,0),0x1a1a1a),paint(new T.BoxGeometry(.09,.018,.07).translate(-.12,ARM,0),0x1a1a1a)])
// A bicycle left standing: frame, wheels and cranks as one shape, front wheel towards +Z.
export const parked=c=>mergeGeometries([frame(c),wheel().translate(0,R,FRONT),wheel().translate(0,R,REAR),crank().translate(0,...CRANK)])
// Grown-ups are drawn from the simulation (riders.js: on the road, in a lane or on a track). Children keep to the pavement, slowly.
export function cyclists(scene){
 const r=rand(311),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.3}),round=wheel(),arms=crank(),lampF=new T.MeshBasicMaterial({color:0xfff3d8,toneMapped:false}),lampR=new T.MeshBasicMaterial({color:0xff2a18,toneMapped:false}),dot=new T.SphereGeometry(.028,10,8)
 const shell=(()=>{const l=[new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI*.52).scale(.112,.118,.142)];for(const x of [-.045,0,.045]){const k=Math.sqrt(1-(x/.112)**2);l.push(new T.TorusGeometry(1,.05,5,16,Math.PI).rotateY(Math.PI/2).scale(.12,.118*k,.142*k).translate(x,0,0))}return mergeGeometries(l.map((g,i)=>paint(g,i?0x23262a:0xffffff)))})()
 const make=(id,k,colour,helmet,child)=>{
  const root=new T.Group(),lean=new T.Group(),p=human(id,k,!!child),b=new T.Mesh(frame(colour),metal),f=new T.Mesh(round,metal),a=new T.Mesh(round,metal),c=new T.Mesh(arms,metal)
  f.position.set(0,R,FRONT);a.position.set(0,R,REAR);c.position.set(0,...CRANK);for(const m of [b,f,a,c])m.castShadow=true
  const l=new T.Mesh(dot,lampF),q=new T.Mesh(dot,lampR);l.position.set(0,.86,.43);q.position.set(0,.72,-.30)
  const {neck,h}=p.userData
  if(helmet){const m=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,color:helmet,roughness:.5}));m.position.set(0,h*.105,.012);m.rotation.x=-.06;m.castShadow=true;neck.add(m)}
  // A child: small, with a head that is large for the body.
  if(child){lean.scale.setScalar(child);neck.scale.setScalar(1.32)}
  lean.add(p,b,f,a,c,l,q);root.add(lean);root.visible=false;scene.add(root)
  return {root,lean,p,f,a,c,small:child||1,turn:0}
 }
 const colours=[0x2a5d8f,0x9b2b25,0x20262a,0x3d6b4b,0xc9c4b8,0xb9862e,0x5a3d6e],hats=[0x2b2f33,0,0xd8dadb,0,0x355f8a,0,0x8f2f2a]
 const list=[1,6,10,11,14,5,1].map((id,i)=>make(id,.5+i*.07,colours[i],hats[i]))
 // Only this one's sleeves hang free of the body (see sleeves in actors.js) and look right on the handlebar from close by.
 const kids=[[13,0xd8342c,0x2f8fd0,.70],[13,0x1f9a6b,0xe9b31c,.72],[13,0xe07b1a,0xd63a7a,.66]].map(([id,c,h,k],i)=>Object.assign(make(id,.3+i*.2,c,h,k),{path:null,wait:i*2,v:2.2+r()*.7,now:0}))
 const free=(path,s,o)=>!paved(...path.at(s,o)),
  // Nor along the bed of a tram.
  rails=(path,s,o)=>railed&&[rail,oppRail].some(l=>Math.abs(l.project(...path.at(s,o)).off)<2),
  // Where people wait for a bus or a tram, on either side of the street.
  crowded=()=>places??=(halts||[[main,stops],[opp,oppStops]]).flatMap(([p,l])=>l.flatMap(t=>[-16,-10,-4,2].map(d=>{const s=Math.max(0,Math.min(p.length,t.s+d));return p.at(s,p.edge(s)+2.2)}))),
  busy=(path,s,o)=>{const [x,y]=path.at(s,o);return crowded().some(q=>Math.hypot(q[0]-x,q[1]-y)<4.5)}
 let places
 const show=(f,x,y,h,tilt,g,cam)=>{
  f.root.visible=true;f.root.position.set(x,f.level,-y);f.root.rotation.y=h+Math.PI/2;f.lean.rotation.z=tilt
  f.f.rotation.x=f.a.rotation.x=f.turn/R/f.small;const q=f.turn/R/f.small*.42;f.c.rotation.x=q
  f.p.position.x=0;f.p.userData.ride(q,cam.position.distanceTo(f.root.position),g.time,{seat:SEAT,crank:CRANK,arm:ARM,grip:GRIP})
 }
 const child=(f,i,g,dt,cam,walking,count)=>{
  const b=g.bus.shade||g.bus
  if(!f.path){
   f.root.visible=false;if(i>=count||(f.wait-=dt)>0)return;f.wait=1+r()*3
   const path=r()<.6?main:opp,at=path===main?b.s:opp.project(...main.at(b.s,0)).s,s=at+(r()<.8?1:-1)*(80+r()*60),o=2.2+r()*.9
   if(s<15||s>path.length-15||busy(path,s,path.edge(s)+o)||!free(path,s,path.edge(s)+o)||fast(path,s)||rails(path,s,path.edge(s)+o)||tracked(...path.at(s,path.edge(s)+o)))return
   Object.assign(f,{path,s,side:o,aim:o,dir:r()<.5?1:-1,now:2,back:null});return
  }
  const [x,y]=f.path.at(f.s,f.path.edge(f.s)+f.side),far=Math.hypot(x-b.x,y-b.y)
  // Slower behind people on foot, and round them.
  let pace=f.v*(g.weather.wet?.85:1),near=null;for(const w of walking){const dx=w.position.x-x,dy=-w.position.z-y;if(!w.visible||dx*dx+dy*dy>49)continue;const h=f.path.heading(f.s)+(f.dir<0?Math.PI:0),ahead=dx*Math.cos(h)+dy*Math.sin(h),off=(dx*Math.sin(h)-dy*Math.cos(h))*f.dir;if(ahead>-.6&&Math.abs(off)<1.1&&(!near||ahead<near.ahead))near={ahead,off}}
  if(near){pace=Math.min(pace,near.ahead<1.6?1.3:2);f.aim=Math.max(1.0,Math.min(4.2,f.side+(near.off>0?-1:1)*.9))}else f.aim+=(2.6-f.aim)*dt*.3
  if(!f.back)f.side+=Math.max(-.7,Math.min(.7,(f.aim-f.side)*2))*dt
  const on=f.s+f.dir*5
  // Across side streets they ride on the level of the road, a little slower, and wait for whoever drives there.
  const down=!free(f.path,f.s,f.path.edge(f.s)+f.side);if(down)pace=Math.min(pace,2)
  if(rails(f.path,on,f.path.edge(on)+f.side))pace=0
  // Before the railway they wait while the barriers are down, or if it is no crossing at all.
  if(tracked(...f.path.at(on,f.path.edge(on)+f.side))&&!tracked(x,y)){const l=signals.find(l=>l.rail);if(!l||aspect(l,g.time)!=='green')pace=0}
  if(fast(f.path,on))pace=0
  // Never through the people at a stop: they turn round before it, on the pavement, and ride back.
  if(!f.back&&busy(f.path,on,f.path.edge(on)+f.side)&&!busy(f.path,f.s,f.path.edge(f.s)+f.side))f.back={a:0,way:f.side>2.7?-1:1}
  if(f.back)pace=1
  if(down)for(const q of g.traffic.boxes(x,y,12))if(q.of!==b&&(q.of.v||0)>.5&&Math.hypot(q.at[0]-x,q.at[1]-y)<5)pace=0
  if(on<10||on>f.path.length-10||far>160){f.path=null;f.wait=3+r()*8;return}
  f.now+=Math.max(-3,Math.min(.9,(pace-f.now)*2))*dt;f.turn+=f.now*dt
  let round=0
  if(f.back){const q=f.back;q.a+=Math.min(1.5,f.now*1.15)*dt;f.s+=f.dir*f.now*Math.cos(q.a)*dt;f.side+=q.way*f.now*Math.sin(q.a)*dt;round=-q.way*f.dir;if(q.a>=Math.PI){f.dir=-f.dir;f.aim=f.side;f.back=null}}
  else f.s+=f.dir*f.now*dt
  f.level=(f.level??.14)+((down?.01:.14)-(f.level??.14))*Math.min(1,dt*9)
  show(f,x,y,f.path.heading(f.s)+(f.dir<0?Math.PI:0)+(f.back?round*f.back.a:0),round*.07+Math.max(-.2,Math.min(.2,f.path.curvature(f.s)*f.dir*f.now*f.now/9.8))+.03*Math.sin(g.time*2.9+i*2),g,cam)
 }
 const grown=(f,o,i,g,dt,cam,walking)=>{
  if(!o||o.away){f.root.visible=false;f.at=null;return}
  const {at:[x0,y0],h:h0}=g.riders.pose(o);let x=x0,y=y0
  if(Math.abs(x-cam.position.x)>300||Math.abs(y+cam.position.z)>300){f.root.visible=false;f.at=null;return}
  // Round people on foot who stand on the track: only to look at, the simulation knows nothing of them.
  let want=0;const c=Math.cos(h0),s=Math.sin(h0)
  if(o.side>.6&&!o.foot)for(const w of walking){const dx=w.position.x-x,dy=-w.position.z-y;if(!w.visible||dx*dx+dy*dy>40)continue;const ahead=dx*c+dy*s,off=dx*s-dy*c;if(ahead>-1&&Math.abs(off)<.8)want=off>0?off-.85:off+.85}
  if(!f.at){f.dx=f.dy=f.by=0;f.h=h0;f.level=null}
  // From the road into a side street its line may jump a little: the picture glides over.
  else{const jx=x0-f.at[0]-c*o.v*dt,jy=y0-f.at[1]-s*o.v*dt,j=Math.hypot(jx,jy);if(j>.12&&j<4){f.dx-=jx;f.dy-=jy}else if(j>=4)f.dx=f.dy=0}
  f.at=[x0,y0];const k=Math.exp(-dt*2.2);f.dx*=k;f.dy*=k;f.by+=Math.max(-1.1*dt,Math.min(1.1*dt,want-f.by))
  x+=f.dx+s*f.by;y+=f.dy-c*f.by
  const face=h0-(o.foot?0:Math.atan2(o.sway||0,Math.max(1.5,o.v)))*o.dir,turn=Math.atan2(Math.sin(face-f.h),Math.cos(face-f.h));f.h+=turn*Math.min(1,dt*5)
  const high=paved(x,y)?.01+deck(x,y):.14;f.level=(f.level??high)+(high-(f.level??high))*Math.min(1,dt*9);f.turn=o.turn
  show(f,x,y,f.h,o.foot?0:Math.max(-.22,Math.min(.22,turn*o.v*.35))+.018*Math.sin(g.time*2.3+i*2)*Math.min(1,o.v/2),g,cam)
  // Off the saddle, beside the bicycle, on the side away from the traffic.
  if(o.foot){f.p.position.x=-.42;f.p.userData.pose(g.time,o.turn*3,o.side<.8?.7:0,cam.position.distanceTo(f.root.position))}
 }
 const ride=(g,dt,cam,walking)=>{
  list.forEach((f,i)=>grown(f,g.riders?.list[i],i,g,dt,cam,walking))
  const hour=((g.clock??0)/3600%24+24)%24,count=g.weather.snow>.3||hour>21||hour<7?0:g.weather.wet>.5?1:kids.length
  kids.forEach((f,i)=>child(f,i,g,dt,cam,walking,count))
 }
 // Those who are pushed aside by a trolley on the pavement (dodge.js). The others are road users: Riders.struck.
 ride.folk=kids.map(f=>f.root);return ride
}
