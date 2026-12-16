// The street as the driver meets it: two one-way carriageways sampled every metre,
// in east/north metres. Offsets are to the right of the direction of travel.
import map from '../public/kaart.json' with {type:'json'}
export {map}
export const LANE=map.lane
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export class Path{
 constructor(d){Object.assign(this,d);this.length=d.x.length-1}
 value(list,s){const k=clamp(s,0,this.length-1e-6),i=Math.floor(k);return list[i]+(list[i+1]-list[i])*(k-i)}
 // Straight on beyond both ends, so that long vehicles can overhang them.
 at(s,off=0){
  const k=clamp(s,0,this.length-1e-6),h=this.heading(s),o=s-k
  return [this.value(this.x,k)+Math.cos(h)*o+Math.sin(h)*off,this.value(this.y,k)+Math.sin(h)*o-Math.cos(h)*off]
 }
 // Mathematical angle of travel, counter-clockwise from east.
 heading(s){
  const a=clamp(s-1.5,0,this.length-3),b=a+3
  return Math.atan2(this.value(this.y,b)-this.value(this.y,a),this.value(this.x,b)-this.value(this.x,a))
 }
 curvature(s){const a=this.heading(s-5),b=this.heading(s+5);return Math.atan2(Math.sin(b-a),Math.cos(b-a))/10}
 halfAt(s){return this.value(this.half,s)}
 // Nearest place on the axis: chainage and offset. `near` keeps the search local.
 project(x,y,near=null){
  let best=0,dist=Infinity
  const from=near==null?0:Math.max(0,Math.floor(near)-30),to=near==null?this.length:Math.min(this.length,Math.ceil(near)+30)
  for(let i=from;i<=to;i++){const d=(this.x[i]-x)**2+(this.y[i]-y)**2;if(d<dist){dist=d;best=i}}
  const h=this.heading(best),dx=x-this.x[best],dy=y-this.y[best]
  return {s:best+dx*Math.cos(h)+dy*Math.sin(h),off:dx*Math.sin(h)-dy*Math.cos(h)}
 }
 laneCount(s){return this.lanes[clamp(Math.round(s),0,this.length)]}
 // Lane 0 is the one beside the kerb.
 lane(s,k){return this.halfAt(s)-LANE/2-LANE*k}
}
export const main=new Path(map.main),opp=new Path(map.opp)
export const stops=map.stops.map(([name,s])=>({name,s}))
// The trolley keeps to the kerb lane all the way: where that lane turns right, public
// transport goes straight on from it. It rides a little to the left of the middle, so
// that a stop has to be steered into.
const kerbGap=.55,halfBus=1.275
export const guide=s=>main.halfAt(s)-kerbGap-halfBus
export const wire={from:map.wire[0],to:map.wire[1],height:5.6,gap:.6}
export const wireOffset=s=>guide(s)-.5
// Whether a place is paved for traffic (even-odd rule over the mapped outlines).
export function paved(x,y){
 let inside=false
 for(const p of map.asphalt)for(const r of p)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])inside=!inside
 return inside
}
// Neighbouring signals of one crossing work together.
function group(path){
 const out=[]
 for(const s of path.signals){
  if(s<30||s>path.length-30)continue
  const last=out.at(-1)
  if(last&&s-last.end<48){last.end=s;continue}
  out.push({s:s-2.5,end:s})
 }
 return out.map((g,i)=>({...g,cycle:58+(i*7)%15,green:34+(i*5)%9,shift:(i*23)%58}))
}
export const signals=group(main),oppSignals=group(opp)
export function aspect(l,t){
 const p=(t+l.shift)%l.cycle
 return p<l.green?'green':p<l.green+3?'amber':p<l.cycle-1.5?'red':'redamber'
}
