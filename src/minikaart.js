// The small map of a charter ride: the streets around, the vehicle in the middle with its way up, and where the group
// is waiting or wants to go. Whoever drives there chooses the streets, so what is worth seeing is what leads where.
import {main} from './road.js'
import {lanes} from './byways.js'
const REACH=330
// The way of the run itself is not always among the streets beside it.
const trunk=[];for(let s=0;s<=main.length;s+=12)trunk.push(main.at(s,0))
const boxes=lanes.filter(l=>!l.back||l.id<l.back.id).map(l=>{const pts=l.x.map((x,i)=>[x,l.y[i]]).filter((_,i,a)=>i%4===0||i===a.length-1),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return {l,pts,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}})
// Where a place lies for the driver: how far, and at what angle to the way ahead (left positive).
export function bearing(b,[x,y]){return {far:Math.hypot(x-b.x,y-b.y),angle:Math.atan2(Math.sin(Math.atan2(y-b.y,x-b.x)-b.h),Math.cos(Math.atan2(y-b.y,x-b.x)-b.h))}}
export function draw(canvas,b,goal){
 const size=canvas.clientWidth;if(!size)return
 const px=Math.min(2,globalThis.devicePixelRatio||1),n=Math.round(size*px);if(canvas.width!==n)canvas.width=canvas.height=n
 const c=canvas.getContext('2d'),k=n/2/REACH,mx=n/2,my=n*.62;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n)
 const turn=Math.PI/2-b.h,co=Math.cos(turn),si=Math.sin(turn),to=(x,y)=>{const u=x-b.x,v=y-b.y;return [mx+(u*co-v*si)*k,my-(u*si+v*co)*k]}
 const line=(pts,near)=>{let on=false;for(const [x,y] of pts){if(near&&Math.abs(x-b.x)+Math.abs(y-b.y)>REACH*2.4){on=false;continue}const p=to(x,y);on?c.lineTo(...p):c.moveTo(...p);on=true}}
 c.lineCap=c.lineJoin='round'
 for(const [wide,narrow] of [[true,false],[false,true]]){c.beginPath();for(const q of boxes)if((q.l.wide>6)===wide&&q.x1>b.x-REACH*1.7&&q.x0<b.x+REACH*1.7&&q.y1>b.y-REACH*1.7&&q.y0<b.y+REACH*1.7)line(q.pts);c.strokeStyle=narrow?'#6f8796':'#a9bcc8';c.lineWidth=(narrow?1.4:2.6)*px;c.stroke()}
 c.beginPath();line(trunk,true);c.strokeStyle='#d5e1e9';c.lineWidth=3*px;c.stroke()
 // Whatever is off the map is shown at its rim.
 let [x,y]=to(...goal);const rim=n/2-11*px,d=Math.hypot(x-n/2,y-n/2),out=d>rim;if(out){x=n/2+(x-n/2)*rim/d;y=n/2+(y-n/2)*rim/d}
 c.beginPath();c.arc(x,y,(out?6:7.5)*px,0,7);c.fillStyle='#ffc247';c.fill();c.lineWidth=2.2*px;c.strokeStyle='#0d1a22';c.stroke()
 c.beginPath();c.moveTo(mx,my-9*px);c.lineTo(mx+6.5*px,my+7*px);c.lineTo(mx,my+3.5*px);c.lineTo(mx-6.5*px,my+7*px);c.closePath();c.fillStyle='#fff';c.fill();c.stroke()
}
