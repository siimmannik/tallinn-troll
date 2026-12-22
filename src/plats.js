// The streets and squares up on Toompea as plain numbers (tools/lossiplats.py): what is paved,
// what stands beside it and what stops a vehicle there. Their looks are in lossiplats.js.
import data from '../public/lossiplats/lossiplats.json' with {type:'json'}
import moved from '../public/lossiplats/puud.json' with {type:'json'}
export const hill=data.road?data:null
// Even-odd rule over many rings at once; the edges are kept in bands of 4 m from south to north.
function region(rings){
 const bands=new Map();let x0=1e9,x1=-1e9
 for(const r of rings)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){
  const a=r[j],b=r[j+1],c=r[i],d=r[i+1];x0=Math.min(x0,a);x1=Math.max(x1,a);if(b===d)continue
  for(let k=Math.floor(Math.min(b,d)/4);k<=Math.floor(Math.max(b,d)/4);k++){if(!bands.has(k))bands.set(k,[]);bands.get(k).push(a,b,c,d)}
 }
 return (x,y)=>{
  if(x<x0||x>x1)return false;const e=bands.get(Math.floor(y/4));if(!e)return false;let on=false
  for(let i=0;i<e.length;i+=4)if(e[i+1]>y!==e[i+3]>y&&x<(e[i+2]-e[i])*(y-e[i+1])/(e[i+3]-e[i+1])+e[i])on=!on
  return on
 }
}
const no=()=>false
export const street=hill?region(Object.values(hill.road).flat(2)):no,pavement=hill?region(hill.walk.flat()):no,garden=hill?region(hill.garden.flat()):no
// Houses beside these streets, walls and railings as outlines, and bollards.
const strip=(ax,ay,bx,by,w)=>{const l=Math.hypot(bx-ax,by-ay)||1,x=(by-ay)/l*w,y=-(bx-ax)/l*w;return [ax+x,ay+y,bx+x,by+y,bx-x,by-y,ax-x,ay-y]}
export const walls=hill?[...hill.walls,...hill.fences.flatMap(([kind,w,...p])=>Array.from({length:p.length/3-1},(_,i)=>strip(p[i*3],p[i*3+1],p[i*3+3],p[i*3+4],Math.max(.15,w/2))))]:[]
export const near=(x,y,d)=>!!hill&&hill.ways.some(w=>{for(let i=0;i+3<w.xy.length;i+=2){const [a,b,c,e]=w.xy.slice(i,i+4),q=(c-a)**2+(e-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(e-b))/q));if(Math.hypot(a+(c-a)*t-x,b+(e-b)*t-y)<d)return true}})
// Cars of the town's own list that stood where one drives up there.
export const apart=l=>l.filter((_,i)=>{const k=i-i%4,x=l[k]/10,y=l[k+1]/10;return !(street(x,y)&&near(x,y,3))})
// Mapped trees that stood in a street or hung into one are moved aside or left out (tools/puud.mjs).
export function clear(list,kinds,own,town){
 const by=new Map((moved[town||'81']||[]).map(([x,y,...to])=>[x+','+y,to])),trees=[];let liigid='',omad=0
 list.forEach((p,i)=>{const to=by.get(p[0]+','+p[1]);if(to&&!to.length)return;trees.push(to||p);liigid+=kinds?.[i]||'l';if(i<own)omad++})
 return {trees,liigid,omad}
}
// The same for the trees on the slopes, which are not in any town's list.
export const slopes=list=>{const by=new Map((moved.toompea||[]).map(([x,y,...to])=>[x+','+y,to]));return list.flatMap(p=>{const to=by.get(p[0]+','+p[1]);return to?to.length?[to]:[]:[p]})}
// Where the photographed slope gives way: streets, pavements, the garden and its terrace wall.
const F=hill?.fences[0].slice(2),terrace=hill?region([Array.from({length:hill.deck.length/4},(_,i)=>[hill.deck[i*4],hill.deck[i*4+1]]).concat(Array.from({length:hill.deck.length/4},(_,i)=>[hill.deck[i*4+2],hill.deck[i*4+3]]).reverse()).flat()]):no
const beside=(x,y)=>{for(let i=0;i+5<F.length;i+=3){const a=F[i],b=F[i+1],u=F[i+3]-a,v=F[i+4]-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));if(Math.hypot(a+u*t-x,b+v*t-y)<2)return true}return false}
export const laid=(x,y)=>!!hill&&(street(x,y)||pavement(x,y)||garden(x,y)||terrace(x,y)||beside(x,y))
// ---- Lamps, signs, benches and bins: where a wheel off the street would meet them.
export const TALL=20
export const posts=hill?[...hill.lamps,...hill.signs,...hill.benches,...hill.bins].map(([x,y])=>[x,y]):[]
export const lampHead=([x,y,d],i)=>i<TALL?[x+Math.cos(d/100)*1.5,y+Math.sin(d/100)*1.5,7.4]:[x,y,3.75]
export function lamplight(hanging){
 hill.lamps.forEach((l,i)=>{const [x,y,h]=lampHead(l,i);hanging.push([x,h,-y,i<TALL?hanging.length:1])})
 for(const [x,y,d] of hill.lanterns)hanging.push([x+Math.cos(d/100)*.75,3.7,-(y+Math.sin(d/100)*.75),1])
}
