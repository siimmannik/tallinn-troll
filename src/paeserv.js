// The upper edge of the limestone walls beside Laagna tee (city.paas, tools/laagna.py). The grid of the ground is too coarse for a sheer
// side, so behind the edge it lies low, and a strip as wide as WIDE goes over it (laagna.js). What stands there stands on the strip.
import {city} from './road.js'
import {height} from './relief.js'
export const WIDE=11.5
let index=null
// Each wall as points {x,y, foot, top, h: heights 4 and 8 m behind, n: the way into the hill, s: metres along}.
export function walls(){
 if(index)return index.list
 const list=(city.paas||[]).map(w=>{
  const P=[];for(let i=0;i<w.length;i+=6){const [x,y,foot,top,a,c]=w.slice(i,i+6).map(v=>v/10);P.push({x,y,foot,top,h:[a,c]})}
  P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;p.n=[-(b.y-a.y)/l,(b.x-a.x)/l];p.s=i?P[i-1].s+Math.hypot(p.x-P[i-1].x,p.y-P[i-1].y):0});return P
 })
 const at=new Map();for(const P of list)for(const p of P)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const k=Math.floor(p.x/8)+i+','+(Math.floor(p.y/8)+j);if(!at.has(k))at.set(k,[]);at.get(k).push(p)}
 index={list,at};return list
}
// The nearest point of a wall and how far behind it a place is; nothing beyond the ends.
export function beside(x,y){
 if(!city.paas)return null
 walls();let best=null,far=14;for(const p of index.at.get(Math.floor(x/8)+','+Math.floor(y/8))||[]){const d=Math.hypot(p.x-x,p.y-y);if(d<far){far=d;best=p}}
 if(!best)return null
 const u=x-best.x,v=y-best.y;return Math.abs(u*best.n[1]-v*best.n[0])>2.6?null:{p:best,d:u*best.n[0]+v*best.n[1]}
}
// How high the strip is there, or null where the ground itself shows.
export function ledge(x,y){
 const q=beside(x,y);if(!q||q.d<0||q.d>WIDE)return null
 const {p,d}=q,Z=[[0,p.top],[4,p.h[0]],[8,p.h[1]],[WIDE,height(p.x+p.n[0]*WIDE,p.y+p.n[1]*WIDE)]],i=d<4?0:d<8?1:2,[a,u]=Z[i],[b,v]=Z[i+1];return u+(v-u)*(d-a)/(b-a)
}
