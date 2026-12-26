// Things no photographed sheet has: the Victory Column and its square, tower blocks still
// being built, tall chimneys, the mast at Ädala street and the steam engine at Balti jaam.
// All of it is drawn here; places and heights are from OpenStreetMap, looks are kept plain.
import * as T from 'three'
import {street as main,across as opp} from './road.js'
import {Batch,mats} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
import {pirita,stands} from './pirita.js'
import {terminal} from './viru.js'
import {known,special} from './majad.js'
import {linnahall} from './linnahall.js'
import {oldPort} from './vanasadam.js'
import {seaplanes} from './lennusadam.js'
import {noblessner} from './noblessner.js'
import {zoo} from './loomaaed.js'
import {harbour} from './regatt.js'
import {viruGate} from './viruvarav.js'
import {kopli} from './kopli.js'
// Blocks being built: a point inside, storeys standing at the end of 2026 (reckoned from when
// each is due, not measured), how many are closed in, how much of the plot the tower takes.
const sites=[[2104,-67,14,3,.42],[2385,149,16,9,.6],[-1828,-2658,21,14,1]]
const chimneys=[[-1968,-2073,59,2.6],[-1498,-1125,95,4.7],[1754,1302,102.5,4.2]]
// Houses the city has no photograph of, with their mapped heights, in calm plaster.
const calm=[[1090,13],[1742,-38],[760,-97],[-77,73]]
const inside=(p,n,x,y)=>{let on=false;for(let i=0,j=n-1;i<n;j=i++)if(p[i*2+1]>y!==p[j*2+1]>y&&x<(p[j*2]-p[i*2])*(y-p[i*2+1])/(p[j*2+1]-p[i*2+1])+p[i*2])on=!on;return on}
export const plastered=(p,n)=>calm.some(q=>inside(p,n,...q))
const plots=[]
// Takes over a mapped box: true when something better is drawn in its place.
export function claims(p,n,building=false){
 if(chimneys.some(q=>inside(p,n,q[0],q[1]))||stands(p,n,inside)||known(p,n,inside))return true
 const at=sites.find(q=>inside(p,n,q[0],q[1]));if(!at&&!building)return false
 plots.push([p.slice(0,n*2),at||[0,0,2,0,.8]]);return true
}
const near=(x,y,far)=>[main,opp].some(p=>{for(let i=0;i<p.length;i+=40){const [u,v]=p.at(i);if(Math.hypot(u-x,v-y)<far)return true}return false})
const make=(name,p)=>{const m=mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...p}),{name});m.customProgramCacheKey=()=>'beton';weathered(m,'build');m.userData.windows=false;return m}
export const concrete=()=>mats.beton||make('beton',{})
const line=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return (f,r)=>[x+c*f+s*r,y+s*f-c*r]}
function block(scene,[p,[,,storeys,closed,share]]){
 const b=new Batch(true),n=p.length/2,pt=Array.from({length:n},(_,i)=>[p[i*2],p[i*2+1]]),c=[0,1].map(k=>pt.reduce((a,q)=>a+q[k],0)/n),H=3.3
 b.rise=1+Math.min(...pt.map(q=>height(...q)))
 const ring=k=>pt.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k]),edges=(P,f)=>P.forEach((q,i)=>f(q,P[(i+1)%n])),low=share<1?Math.min(2,storeys):storeys
 const part=(P,from,to)=>{
  for(let i=from;i<=to;i++){b.flat([P.flat()],i*H,'beton',4,0xa3a19b);edges(P,(q,r)=>b.quad([q[0],i*H-.28,q[1]],[r[0],i*H-.28,r[1]],[r[0],i*H,r[1]],[q[0],i*H,q[1]],'beton',[0,0,1,1],0xb4b2ab))}
  const I=P.map(q=>[c[0]+(q[0]-c[0])*.97,c[1]+(q[1]-c[1])*.97]),up=Math.min(to,closed)
  edges(I,(q,r)=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1]),k=Math.max(1,Math.round(l/6));for(let j=0;j<k;j++){const x=q[0]+(r[0]-q[0])*j/k,y=q[1]+(r[1]-q[1])*j/k;b.beam([x,from*H,y],[x,to*H,y],.27,'beton',0x9b9993,4)}if(up>from)b.quad([q[0],from*H,q[1]],[r[0],from*H,r[1]],[r[0],up*H,r[1]],[q[0],up*H,q[1]],'beton',[0,0,1,1],0x59636a)})
 }
 const tower=ring(share);part(ring(1),0,low);if(storeys>low)part(tower,low,storeys)
 const at=line(...c,Math.atan2(pt[1][1]-pt[0][1],pt[1][0]-pt[0][0]));b.box(at,-4,4,0,storeys*H+(storeys>2?3.4:0),-3.2,3.2,'beton',0x8f8d87)
 if(storeys>2)crane(b,...at(0,Math.min(16,Math.sqrt(Math.abs(p.length>2?pt.reduce((a,q,i)=>a+q[0]*pt[(i+1)%n][1]-pt[(i+1)%n][0]*q[1],0)/2:900))*share*.36)),storeys*H+17,.7+c[0]%3)
 b.rise=0;edges(ring(1.03),(q,r)=>b.quad([q[0],0,q[1]],[r[0],0,r[1]],[r[0],2.1,r[1]],[q[0],2.1,q[1]],'beton',[0,0,1,1],0x8d9aa3))
 b.finish(scene,{cast:['beton'],reach:1500})
}
function crane(b,x,y,h,a){
 const ink=0xc9a227,at=line(x,y,a),P=(f,z,r)=>{const [e,n]=at(f,r);return [e,z,n]},rod=(p,q,r=.07)=>b.beam(p,q,r,'beton',ink,3),K=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const [f,r] of K)rod(P(f,0,r),P(f,h,r),.11)
 for(let z=0,i=0;z<h-3;z+=3,i++)K.forEach(([f,r],j)=>{const [g,s]=K[(j+1)%4];rod(P(f,z,r),P(g,z+3,s));rod(P(f,z+3,r),P(g,z+3,s),.05)})
 for(const r of [-.7,.7])rod(P(-14,h+.4,r),P(46,h+.4,r),.1);rod(P(0,h+1.9,0),P(46,h+1.2,0),.1)
 for(let f=0;f<46;f+=2.5)for(const r of [-.7,.7])rod(P(f,h+.4,r),P(f+1.25,h+1.6,0),.045)
 rod(P(0,h,0),P(0,h+7,0),.2);rod(P(0,h+7,0),P(31,h+1.5,0),.05);rod(P(0,h+7,0),P(-13,h+.5,0),.05)
 b.box(at,-14,-10.5,h-1.6,h+.6,-1,1,'beton',0x8a8883);b.box(at,1,2.8,h-2.2,h,-.2,1.4,'beton',0xd9dcda);b.beam(P(27,h+.4,0),P(27,h-15,0),.03,'beton',0x2c2f31,3)
}
// A light on top of everything tall, so that aircraft see it.
const beacon=(b,x,z,y,r=.35)=>b.post(x,y,[[z,.01],[z,r],[z+r*1.6,r],[z+r*1.8,.01]],'punatuli',0xff2a1a,6)
function chimney(scene,[x,y,h,r]){
 const b=new Batch(true);b.rise=1+height(x,y);const at=t=>r*(1-.38*t)
 b.post(x,y,[[0,at(0)],[h*.33,at(.33)],[h*.66,at(.66)],[h-2.2,at(1)]],'beton',0xa9a59c,20);b.post(x,y,[[h-2.2,at(1)+.18],[h,at(1)+.18],[h,at(1)-.35],[h-3,at(1)-.35]],'beton',0x77736c,20)
 for(const z of [h*.5,h*.97])for(let i=0;i<3;i++)beacon(b,x+Math.cos(i*2.1)*(at(z/h)+.2),z,y+Math.sin(i*2.1)*(at(z/h)+.2))
 b.finish(scene,{reach:2600})
}
function mast(scene,x,y,h){
 const b=new Batch(true),K=[0,1,2].map(i=>[Math.cos(i*2.0944)*.75,Math.sin(i*2.0944)*.75]),ink=0x9ea4a7;b.rise=1+height(x,y)
 for(const [u,v] of K)b.beam([x+u,0,y+v],[x+u,h-3,y+v],.12,'beton',ink,4)
 for(let z=0,i=0;z<h-4;z+=1.9,i++)K.forEach(([u,v],j)=>{const [s,t]=K[(j+1)%3];b.beam([x+u,z,y+v],[x+s,z+1.9,y+t],.06,'beton',ink,3)})
 b.beam([x,h-4,y],[x,h,y],.06,'beton',ink,4);beacon(b,x,h-3,y,.3);beacon(b,x+.8,h/2,y,.25)
 for(let i=0;i<4;i++)for(const z of [h*.35,h*.65,h*.94]){const a=.4+i*1.5708,l=Math.min(42,z*.62);b.beam([x,z,y],[x+Math.cos(a)*l,0,y+Math.sin(a)*l],.03,'beton',0x6d7376,3)}
 for(const [z,a] of [[h*.62,.5],[h*.7,2.4],[h*.78,4.2]])b.beam([x+Math.cos(a)*.9,z,y+Math.sin(a)*.9],[x+Math.cos(a)*1.5,z,y+Math.sin(a)*1.5],.6,'beton',0xd6d8d6,10)
 b.finish(scene,{reach:1500})
}
// Steps going up from one point to another, each no lower than the ground beneath it.
function steps(b,A,B,wide,n){
 const l=Math.hypot(B[0]-A[0],B[1]-A[1]),at=line(...A,Math.atan2(B[1]-A[1],B[0]-A[0])),w=wide/2,ground=f=>Math.max(...[-w,-w/2,0,w/2,w].map(r=>height(...at(f,r)))),z0=height(...A),z1=ground(l)+.12;let z=z0
 for(let i=0;i<n;i++){
  const f=l*i/n,g=l*(i+1)/n,up=Math.max(z+.02,ground(g)+.1,z0+(z1-z0)*(i+1)/n),P=(f,h,r)=>{const [e,m]=at(f,r);return [e,h,m]},ink=i%2?0xb5b0a5:0xb9b4a9
  b.quad(P(f,z,-w),P(f,z,w),P(f,up,w),P(f,up,-w),'beton',[0,0,1,1],0x928d83);b.quad(P(f,up,-w),P(f,up,w),P(g,up,w),P(g,up,-w),'beton',[0,0,1,1],ink)
  for(const r of [-w,w])b.quad(P(f,z0-.5,r),P(g,z0-.5,r),P(g,up,r),P(f,up,r),'beton',[0,0,1,1],0xa19c91);z=up
 }
}
const square=[1334.3,130.4,1334.3,132.7,1333.9,135.3,1341.7,135.3,1349.7,136.4,1392.5,138.2,1404.3,138.9,1404.8,133.4,1404.5,113.5,1404.9,93,1404.4,67.5,1404.4,23,1391.2,23.5,1391.3,67.7,1382.8,67.3,1345.3,52,1344.8,29.7,1334.3,33.2,1334.3,47.4,1322.7,41.7,1307.2,73.8,1333.1,87.9,1333.2,98.7,1328.9,100.2,1333.9,115.9]
// The paving goes on around St John's church, between its lawns.
const yard=[[[1404.3,73.7,1404.6,113.5,1425.3,110.1,1434.4,108.1,1476.9,97.4,1476.3,92.7,1475.3,94.9,1453.7,100.1,1453.4,99.5,1443.8,101.7,1442.1,94.3,1441.7,93.9,1433.8,95.7,1433.5,96.2,1433.8,97.4,1432.8,97.6,1432.5,96.4,1432.1,96.2,1425.1,97.8,1424.7,98.2,1425.0,99.4,1424.2,99.6,1423.6,98.2,1422.4,98.4,1422.4,99.1,1421.4,99.2,1417.1,98.2,1415.2,91.3,1415.8,91.0,1413.5,80.9,1412.8,80.9,1411.9,75.6,1415.9,72.4,1416.2,73.0,1417.6,72.6,1417.6,71.2,1418.4,71.0,1418.7,72.1,1419.2,72.4,1426.6,70.7,1426.9,70.2,1426.6,69.0,1427.5,68.8,1427.8,70.0,1428.3,70.2,1435.6,68.5,1435.9,68.0,1434.7,63.2,1430.0,62.0,1412.0,71.0,1408.7,69.5]],[[1471.9,75.8,1472.5,75.6,1475.3,88.5,1475.8,88.4,1474.0,75.0,1470.9,71.3]],[[1463.6,62.9,1462.5,63.5,1463.8,68.8,1467.0,68.3,1469.2,69.4]]]
function victory(scene){
 const b=new Batch(true),x=1308.4,y=115.6,at=line(x,y,-.16)
 // Paved from edge to edge, a little above the lawn the map has there.
 const stone=mats['walk#3,0']?'walk#3,0':'beton';for(const p of [[square],...yard])b.flat(p,.2,stone,3.4,0xffffff,()=>false,.02)
 b.rise=1;steps(b,[1334,132],[1307,131],10,40);steps(b,[1331.4,108],[1325.2,110],16,21)
 b.rise=1+height(x,y)
 b.box(at,-3.4,3.4,-1,.5,-3.4,3.4,'beton',0xa9a498);b.box(at,-1.7,1.7,.5,1.5,-1.7,1.7,'beton',0x8d897f)
 const top=19.1;b.box(at,-.95,.95,1.5,top,-.95,.95,'valgusklaas',0xe4edf0);for(let z=1.5;z<=top;z+=1.6)b.box(at,-.98,.98,z,z+.05,-.98,.98,'beton',0x7e898d)
 // The Cross of Liberty: four arms that widen outwards, and a round shield in the middle.
 const P=(f,r,z)=>{const [e,n]=at(f,r);return [e,top+2.2+z,n]},arm=(r,z,s,t)=>{const q=[[r*.45-t*.42,z*.45-s*.42],[r*.45+t*.42,z*.45+s*.42],[r*2.2+t*.8,z*2.2+s*.8],[r*2.2-t*.8,z*2.2-s*.8]];for(const f of [-.28,.28])b.quad(...q.map(k=>P(f,...k)),'valgusklaas',[0,0,1,1],0xf2f6f6);for(let i=0;i<4;i++){const k=q[i],l=q[(i+1)%4];b.quad(P(-.28,...k),P(.28,...k),P(.28,...l),P(-.28,...l),'valgusklaas',[0,0,1,1],0xc3ced2)}}
 arm(1,0,1,0);arm(-1,0,1,0);arm(0,1,0,1);arm(0,-1,0,1);b.beam(P(-.36,0,0),P(.36,0,0),.72,'valgusklaas',0xdfe7e9,20);for(const f of [-.36,.36])for(let i=0;i<20;i++){const c=k=>[Math.cos(k*.31416)*.72,Math.sin(k*.31416)*.72];b.quad(P(f,0,0),P(f,...c(i)),P(f,...c(i+1)),P(f,0,0),'valgusklaas',[0,0,1,1],0xe9eff0)}
 b.finish(scene,{cast:['beton','valgusklaas'],reach:900})
}
// L-2317, a freight engine with five pairs of driving wheels, on its own piece of track.
function engine(scene,x,y,a){
 const b=new Batch(true),at=line(x,y,a),P=(f,z,r=0)=>{const [e,n]=at(f,r);return [e,z,n]},black=0x1d1f20,red=0x9c2018,tube=(f,g,z,r,ink=black,n=18,r2=r,s=0)=>b.beam(P(f,z,s),P(g,z,s),r,'beton',ink,n,r2),lid=(f,z,r,ink)=>tube(f,f+.01,z,r,ink,18,.01)
 b.rise=1+height(x,y)
 b.box(at,-12.5,11.5,-.3,.22,-1.5,1.5,'beton',0x7d786f);for(const r of [-.76,.76])b.box(at,-12.5,11.5,.22,.38,r-.035,r+.035,'beton',0x6e625a)
 tube(-1.2,6.6,2.95,.95);tube(6.6,8.3,2.95,.98,0x26292a);lid(8.3,2.95,.98,0x2b2e2f);tube(8.3,8.42,2.95,.12,0x55595a,10)
 b.post(...at(7.5,0),[[3.8,.42],[4.5,.38],[4.62,.5]],'beton',black,14);b.post(...at(4.6,0),[[3.7,.5],[4.2,.46],[4.35,.05]],'beton',black,14);b.post(...at(2,0),[[3.7,.44],[4.15,.4],[4.3,.05]],'beton',black,14)
 b.box(at,-3.6,-1.2,1.55,4.1,-1.45,1.45,'beton',black);b.box(at,-4,-1,4.1,4.25,-1.6,1.6,'beton',0x2a2d2e);for(const r of [-1.47,1.47])b.box(at,-3,-1.8,2.9,3.65,r-.01,r+.01,'beton',0x8b979c)
 b.box(at,-3.6,8.4,1.3,1.5,-1.35,1.35,'beton',0x2a2c2d);b.box(at,8.4,8.75,.75,1.35,-1.4,1.4,'beton',red);for(const r of [-.85,.85])b.beam(P(8.75,1.05,r),P(9.25,1.05,r),.2,'beton',black,10)
 for(const s of [-1,1]){
  for(const [f,q] of [[-2.6,.75],[-.95,.75],[.7,.75],[2.35,.75],[4,.75],[6.4,.45],[-6,.5],[-7.6,.5],[-9.2,.5],[-10.8,.5]]){const w=(q1,ink,o)=>b.beam(P(f,.38+q,s*.7),P(f,.38+q,s*(.84+o)),q1,'beton',ink,18);w(q,0xb9b9b4,0);w(q-.07,red,.012);b.beam(P(f,.38+q,s*.852),P(f,.38+q,s*.853),q-.07,'beton',red,18,.01)}
  b.beam(P(-2.6,.95,s*.95),P(4,.95,s*.95),.07,'beton',0xa6abad,4);tube(5.4,6.9,1.25,.36,black,14,.36,s*1.15);b.beam(P(.7,.95,s*1),P(5.4,1.25,s*1.1),.06,'beton',0xa6abad,4)
 }
 b.box(at,-11.6,-4.4,1.1,3.1,-1.45,1.45,'beton',black);b.box(at,-10.4,-5.2,3.1,3.55,-1.1,1.1,'beton',0x242627);b.box(at,-11.8,-4.2,.95,1.1,-1.3,1.3,'beton',red)
 b.finish(scene,{cast:['beton'],reach:450})
}
export function landmarks(scene){
 concrete()
 make('punatuli',{}).userData.glow=2.2;make('valgusklaas',{}).userData.glow=.75
 for(const p of plots)block(scene,p)
 for(const c of chimneys)if(near(c[0],c[1],2300))chimney(scene,c)
 if(near(-843,380,1300))mast(scene,-843,380,81)
 if(near(1330,60,300))victory(scene)
 if(near(876,685,350))engine(scene,876.1,685.4,.577)
 pirita(scene);special(scene)
 make('hallituli',{}).userData.glow=1.5;make('hall',{}).userData.glow=.05;terminal(scene)
 linnahall(scene);oldPort(scene);seaplanes(scene);noblessner(scene);zoo(scene);harbour(scene);viruGate(scene);kopli(scene)
}
