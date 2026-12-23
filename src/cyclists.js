// People on bicycles along the pavements. In snow hardly anyone rides.
import * as T from 'three'
import {street as main,across as opp,beside as stops,paved,city} from './road.js'
import {human} from './actors.js'
import {mats,rand} from './mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const R=.34,FRONT=.56,REAR=-.50,CRANK=[.29,-.02],SEAT=[.90,-.20],ARM=.165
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
export function cyclists(scene){
 const r=rand(311),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.3}),round=wheel(),arms=crank(),lampF=new T.MeshBasicMaterial({color:0xfff3d8,toneMapped:false}),lampR=new T.MeshBasicMaterial({color:0xff2a18,toneMapped:false}),dot=new T.SphereGeometry(.028,10,8)
 const who=[1,6,10,11,14,5,1],colours=[0x2a5d8f,0x9b2b25,0x20262a,0x3d6b4b,0xc9c4b8,0xb9862e,0x5a3d6e]
 const list=who.map((id,i)=>{
  const root=new T.Group(),lean=new T.Group(),p=human(id,.5+i*.07),b=new T.Mesh(frame(colours[i]),metal),f=new T.Mesh(round,metal),a=new T.Mesh(round,metal),c=new T.Mesh(arms,metal)
  f.position.set(0,R,FRONT);a.position.set(0,R,REAR);c.position.set(0,...CRANK);for(const m of [b,f,a,c])m.castShadow=true
  const l=new T.Mesh(dot,lampF),q=new T.Mesh(dot,lampR);l.position.set(0,.86,.43);q.position.set(0,.72,-.30)
  lean.add(p,b,f,a,c,l,q);root.add(lean);root.visible=false;scene.add(root)
  return {root,lean,p,f,a,c,path:null,wait:i*1.5,turn:0,v:3.8+r()*1.9,now:0}
 })
 // Where a cycle track runs beside the street, that is where they ride: how far beyond
 // the kerb it lies, for each metre of the way.
 const tracks=new Map([main,opp].map(p=>[p,new Float32Array(p.length+1)]))
 for(const [,...l] of city.cycle||[])for(let i=0;i+3<l.length;i+=2){const d=Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1]);for(let t=0;t<=d;t+=1.5){const x=l[i]+(l[i+2]-l[i])*t/(d||1),y=l[i+1]+(l[i+3]-l[i+1])*t/(d||1);for(const [p,a] of tracks){const q=p.project(x,y),o=q.off-p.halfAt(q.s),k=Math.round(q.s);if(o>1.2&&o<24&&k>0&&k<a.length-1)for(const j of [k-1,k,k+1])if(!a[j]||o<a[j])a[j]=o}}}
 const track=(path,s)=>tracks.get(path)[Math.max(0,Math.min(path.length,Math.round(s)))]
 const free=(path,s,o)=>!paved(...path.at(s,o)),busy=(path,s)=>path===main&&stops.some(t=>s>t.s-19&&s<t.s+5)
 const ride=(g,dt,cam,walking)=>{
  const b=g.bus,count=g.weather.snow>.5?1:g.weather.wet>.5?3:list.length
  list.forEach((f,i)=>{
   if(!f.path){
    f.root.visible=false;if(i>=count||(f.wait-=dt)>0)return;f.wait=1+r()*3
    const path=r()<.6?main:opp,at=path===main?b.s:opp.project(...main.at(b.s,0)).s,s=at+(r()<.8?1:-1)*(80+r()*60),o=s>0&&s<path.length&&track(path,s)||2.2+r()*.9
    if(s<15||s>path.length-15||busy(path,s)||!free(path,s,path.halfAt(s)+o))return
    Object.assign(f,{path,s,side:o,aim:o,dir:r()<.5?1:-1,now:3});return
   }
   const [x,y]=f.path.at(f.s,f.path.halfAt(f.s)+f.side),far=Math.hypot(x-b.x,y-b.y)
   // Slower behind people on foot, and round them.
   let pace=f.v*(g.weather.wet?.85:1),near=null;for(const w of walking){const dx=w.position.x-x,dy=-w.position.z-y;if(!w.visible||dx*dx+dy*dy>49)continue;const h=f.path.heading(f.s)+(f.dir<0?Math.PI:0),ahead=dx*Math.cos(h)+dy*Math.sin(h),off=(dx*Math.sin(h)-dy*Math.cos(h))*f.dir;if(ahead>-.6&&Math.abs(off)<1.1&&(!near||ahead<near.ahead))near={ahead,off}}
   const lane=track(f.path,f.s);if(near){pace=Math.min(pace,near.ahead<1.6?1.5:2.6);f.aim=Math.max(1.0,Math.min(lane?lane+1:4.2,f.side+(near.off>0?-1:1)*.9))}else f.aim+=((lane||2.6)-f.aim)*dt*(lane?1.5:.3)
   f.side+=Math.max(-.9,Math.min(.9,(f.aim-f.side)*2))*dt
   const on=f.s+f.dir*5;let stop=on<10||on>f.path.length-10||far>160
   // Across side streets they ride on the level of the road, a little slower.
   const down=!free(f.path,f.s,f.path.halfAt(f.s)+f.side);if(down)pace=Math.min(pace,3.4)
   if(busy(f.path,on))pace=Math.min(pace,2.2)
   if(down)for(const q of g.traffic.boxes(x,y,12))if(q.of!==b&&(q.of.v||0)>.5&&Math.hypot(q.at[0]-x,q.at[1]-y)<5)pace=0
   if(stop){f.path=null;f.wait=3+r()*8;return}
   f.now+=Math.max(-3,Math.min(1.1,(pace-f.now)*2))*dt;f.s+=f.dir*f.now*dt;f.turn+=f.now*dt
   f.level=(f.level??.14)+((down?.01:.14)-(f.level??.14))*Math.min(1,dt*9)
   const h=f.path.heading(f.s),bend=f.path.curvature(f.s)*f.dir
   f.root.visible=true;f.root.position.set(x,f.level,-y);f.root.rotation.y=Math.atan2(f.dir*Math.cos(h),-f.dir*Math.sin(h))
   f.lean.rotation.z=Math.max(-.2,Math.min(.2,bend*f.now*f.now/9.8))+.018*Math.sin(g.time*2.3+i*2)
   f.f.rotation.x=f.a.rotation.x=f.turn/R;const q=f.turn/R*.42;f.c.rotation.x=q
   f.p.userData.ride(q,cam.position.distanceTo(f.root.position),g.time,{seat:SEAT,crank:CRANK,arm:ARM})
  })
 }
 ride.folk=list.map(f=>f.root);return ride
}
