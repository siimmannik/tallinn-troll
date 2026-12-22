// The streets beside the line. A trolley on its battery can turn off anywhere the map has
// a street; here it finds out which one it is on, which way that leads and how far the
// line is. The list comes from tools/tanavad.py.
import {main,town,clamp} from './road.js'
import net81 from '../public/tanavad.json' with {type:'json'}
import net84 from '../public/tanavad84.json' with {type:'json'}
import net83 from '../public/tanavad83.json' with {type:'json'}
import net72 from '../public/tanavad72.json' with {type:'json'}
import net24 from '../public/tanavad24.json' with {type:'json'}
import net5 from '../public/tanavad5.json' with {type:'json'}
const net={5:net5,84:net84,83:net83,72:net72,24:net24}[town]||net81,STEP=2
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// One direction of one street between two junctions, as a line down the middle of the street.
class Lane{
 constructor(id,[name,one,lanes,limit,wide],pts,back){
  Object.assign(this,{id,name:net.names[name],one:!!one,lanes,limit,wide,back})
  const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  this.length=d.at(-1);const n=Math.max(2,Math.round(this.length/STEP));this.step=this.length/n;this.x=[];this.y=[]
  for(let k=0,i=1;k<=n;k++){const s=Math.min(this.length,k*this.step);while(i<d.length-1&&d[i]<s)i++;const f=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);this.x.push(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f);this.y.push(pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f)}
  // Where one drives: on the right, and in a one-way street of one lane in the middle.
  this.keep=one?lanes>1?wide/2-1.7:0:Math.max(.9,wide/2-(wide>6.3?1.75:1.55))
  this.next=[];this.key=q=>Math.round(q[0]*4)+','+Math.round(q[1]*4);this.from=this.key(pts[0]);this.to=this.key(pts.at(-1))
 }
 heading(s){const i=clamp(Math.floor(s/this.step),0,this.x.length-2);return Math.atan2(this.y[i+1]-this.y[i],this.x[i+1]-this.x[i])}
 at(s,off=0){
  const q=clamp(s/this.step,0,this.x.length-1-1e-6),i=Math.floor(q),k=q-i,dx=this.x[i+1]-this.x[i],dy=this.y[i+1]-this.y[i],l=Math.hypot(dx,dy)||1
  return [this.x[i]+dx*k+dy/l*off,this.y[i]+dy*k-dx/l*off]
 }
}
export const lanes=[]
for(const [name,one,n,limit,wide,xy] of net.ways||[]){
 const pts=[];for(let i=0;i<xy.length;i+=2)pts.push([xy[i],xy[i+1]])
 const m=[name,one,n,limit,wide],a=new Lane(lanes.length,m,pts,null);lanes.push(a)
 if(!one){const b=new Lane(lanes.length,m,pts.slice().reverse(),a);a.back=b;lanes.push(b)}
}
const leaving=new Map();for(const l of lanes){if(!leaving.has(l.from))leaving.set(l.from,[]);leaving.get(l.from).push(l)}
for(const l of lanes)l.next=(leaving.get(l.to)||[]).filter(n=>n!==l.back)
// A grid to find what is near quickly.
const CELL=40,grid=new Map(),cell=(x,y)=>Math.floor(x/CELL)*1e5+Math.floor(y/CELL)
for(const l of lanes){const seen=new Set();for(let i=0;i<l.x.length;i++){const k=cell(l.x[i],l.y[i]);if(!seen.has(k)){seen.add(k);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(l)}}}
const near=(x,y)=>{const out=new Set();for(const a of [-CELL,0,CELL])for(const b of [-CELL,0,CELL])for(const l of grid.get(cell(x+a,y+b))||[])out.add(l);return out}
// How far along a lane a place is, and how far to its right.
export function project(l,x,y){
 let best=null
 for(let i=0;i<l.x.length-1;i++){
  const ax=l.x[i],ay=l.y[i],dx=l.x[i+1]-ax,dy=l.y[i+1]-ay,q=dx*dx+dy*dy||1e-9,t=clamp(((x-ax)*dx+(y-ay)*dy)/q,0,1),u=x-ax-dx*t,v=y-ay-dy*t,d=u*u+v*v
  if(!best||d<best.d)best={d,s:(i+t)*l.step,off:(u*dy-v*dx)/Math.sqrt(q)}
 }
 best.d=Math.sqrt(best.d);return best
}
// The street under a place for someone who faces `h`; the one they are on already is kept
// while it fits about as well.
export function locate(x,y,h,now=null){
 let best=null,least=1e9
 for(const l of near(x,y)){
  const p=project(l,x,y);if(p.d>32)continue
  const a=Math.abs(wrap(h-l.heading(p.s))),wrong=l.one&&a>2
  const cost=Math.max(0,p.d-l.wide/2)*1.6+p.d*.35+(wrong?Math.PI-a+1.2:a)*6-(l===now||now?.next.includes(l)?1:0)
  if(cost<least){least=cost;best={lane:l,...p,wrong}}
 }
 return best
}
// Where the street leads from a place: over junctions it goes on as straight as it can.
export function ahead(l,s,d){
 let left=d;s+=d
 for(let k=0;k<6&&s>l.length;k++){
  const h=l.heading(l.length);let n=null,bend=.9;for(const o of l.next){const a=Math.abs(wrap(o.heading(0)-h))-(o.name&&o.name===l.name?.25:0);if(a<bend){bend=a;n=o}}
  if(!n)break
  s-=l.length;l=n
 }
 return {lane:l,s:Math.min(s,l.length)}
}
// The nearest place on the line that can be rejoined, for the way back.
export const online=(x,y)=>main.project(x,y)
