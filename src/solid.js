// Walls and trunks: whatever the trolley is driven into beside the road stops it.
import {city,paved,uphill,town,shut} from './road.js'
import {hill,walls,near,slopes,posts as stands} from './plats.js'
import {stops as pits} from './gonsiori.js'
import photographed from '../public/toompea/toompea.json' with {type:'json'}
const CELL=40,cell=(x,y)=>Math.floor(x/CELL)*1e5+Math.floor(y/CELL)
let cells=null
const fences=()=>(city.fences||[]).flatMap(([,...p])=>Array.from({length:p.length/2-1},(_,i)=>{const [a,b,c,d]=p.slice(i*2,i*2+4),l=Math.hypot(c-a,d-b),x=(d-b)/l*.12,y=(a-c)/l*.12;return [a+x,b+y,c+x,d+y,c-x,d-y,a-x,b-y]}))
// Masts, lamp posts and shelters, told by street.js as it puts them up. They stand so near
// the kerb that they only count for a trolley with a wheel on the pavement.
const posts=new Map()
export function post(x,y){const k=cell(x,y);if(!posts.has(k))posts.set(k,[]);posts.get(k).push({x,y})}
function build(){
 cells=new Map();const put=(k,o)=>{if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)}
 // Beside the streets of Toompea the walls are those of the photographed houses, not the map's boxes.
 const gone=uphill&&photographed.drop?.[town||'81'],other=(p,i,k)=>gone&&gone[k].includes(i)&&near(p[0],p[1],60)
 for(const p of [...(city.houses||[]).map(h=>h.p).filter((p,i)=>!other(p,i,'fill')),...(city.distant||[]).map(h=>h.slice(0,-1)).filter((p,i)=>!other(p,i,'far')),...uphill?walls:[],...fences(),...pits()]){
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}
  for(let x=Math.floor(a/CELL);x<=Math.floor(c/CELL);x++)for(let y=Math.floor(b/CELL);y<=Math.floor(d/CELL);y++)put(x*1e5+y,{p})
 }
 for(const [x,y] of city.trees||[])put(cell(x,y),{x,y})
 if(uphill){
  for(const [x,y] of hill.bollards)put(cell(x,y),{x,y,post:true});for(const [a,b,c,d] of shut())for(let k=0;k<=8;k++){const x=a+(c-a)*k/8,y=b+(d-b)*k/8;put(cell(x,y),{x,y,post:true})}
  for(const [x,y] of stands)post(x,y)
  const t=photographed.trees;for(const [x,y] of slopes(Array.from({length:t.length/2},(_,i)=>[t[i*2],t[i*2+1]])))put(cell(x,y),{x,y})
 }
 // Cars left by the kerb (parked.js draws them).
 const l=city.parked||[];for(let i=0;i<l.length;i+=4){const x=l[i]/10,y=l[i+1]/10,h=l[i+2]/100;put(cell(x,y),{x,y,c:Math.cos(h),s:Math.sin(h),half:[4.7,4.05,5.9][l[i+3]&3]/2})}
 // Buses at rest at a terminus.
 for(const [x,y,h] of city.resting||[])put(cell(x,y),{x,y,c:Math.cos(h),s:Math.sin(h),half:6,wide:1.3})
}
const inside=(p,x,y)=>{let on=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on}
// Parked cars can be switched off; then they are not in the way either.
let kerbside=true
export const leave=on=>{kerbside=on}
// Whether a box of the vehicle and a parked car overlap: a corner or the middle of a side of
// either lies inside the other.
const CAR=.86
function touch(b,c,s,wide,o){
 const WIDE=o.wide||CAR
 if(Math.hypot(o.x-b.at[0],o.y-b.at[1])>b.half+o.half+1.6)return false
 for(const f of [-1,0,1])for(const r of [-1,1]){const x=o.x+o.c*f*o.half+o.s*r*WIDE-b.at[0],y=o.y+o.s*f*o.half-o.c*r*WIDE-b.at[1];if(Math.abs(x*c+y*s)<b.half&&Math.abs(x*s-y*c)<wide)return true}
 for(const f of [-1,-.75,-.5,-.25,0,.25,.5,.75,1])for(const r of [-1,1]){const x=b.at[0]+c*f*b.half+s*r*wide-o.x,y=b.at[1]+s*f*b.half-c*r*wide-o.y;if(Math.abs(x*o.c+y*o.s)<o.half&&Math.abs(x*o.s-y*o.c)<WIDE)return true}
 return false
}
// What a vehicle runs into: 'wall', 'tree', 'parked' or nothing. `body` are its boxes. Houses that
// reach over a street have a passage there, so on the asphalt nothing is in the way.
export function bump(body,wide,off=false){
 if(!city.at)return null;if(!cells)build()
 for(const b of body){
  const c=Math.cos(b.h),s=Math.sin(b.h)
  for(const f of [-1,-.75,-.5,-.25,0,.25,.5,.75,1])for(const r of [-1,0,1]){if(!r&&Math.abs(f)<1)continue;const x=b.at[0]+c*f*b.half+s*r*wide,y=b.at[1]+s*f*b.half-c*r*wide;for(const o of cells.get(cell(x,y))||[])if(o.p&&inside(o.p,x,y)&&!paved(x,y))return 'wall'}
  for(const u of [-1,0,1])for(const v of [-1,0,1])for(const o of cells.get(cell(b.at[0]+u*CELL/2,b.at[1]+v*CELL/2))||[])if(o.half){if((kerbside||o.wide)&&touch(b,c,s,wide,o))return 'parked'}else if(!o.p){const dx=o.x-b.at[0],dy=o.y-b.at[1];if(Math.abs(dx*c+dy*s)<b.half+.15&&Math.abs(dx*s-dy*c)<wide+.1)return o.post?'post':'tree'}
  if(off)for(const u of [-1,0,1])for(const v of [-1,0,1])for(const o of posts.get(cell(b.at[0]+u*CELL/2,b.at[1]+v*CELL/2))||[]){const dx=o.x-b.at[0],dy=o.y-b.at[1];if(Math.abs(dx*c+dy*s)<b.half+.08&&Math.abs(dx*s-dy*c)<wide+.06)return 'post'}
 }
 return null
}
