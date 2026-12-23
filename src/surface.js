// What is wrong with the road: patches, joints, covers and potholes. The same list is
// drawn in street.js and felt in shift.js. Kinds and spacing follow what the street
// really looks like; the exact places are invented.
import {street as main,across as opp,wire,beside,streetSignals as signals,LANE,clamp,railed} from './road.js'
// The carriageway beside a tram line has no stops of its own.
const stops=railed?[]:beside
const track=1.02
function wear(path,seed){
 let v=seed
 const r=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296},list=[],busy=s=>path===main&&signals.some(l=>s>l.s-3&&s<l.end+10)
 const lane=(s,k)=>path.lane(s,k),old=s=>/Paldiski|Tehnika/.test(path.nameAt(s))
 for(let s=14;s<path.length-20;){
  const worn=old(s),n=path.laneCount(s),k=Math.floor(r()*n),q=r()
  if(!busy(s)){
   // Long repairs run along one lane, short ones sit across it.
   if(q<.34)list.push({kind:'patch',s,k,off:lane(s,k)+(r()-.5)*.5,w:1.5+r()*1.7,l:3+r()*(worn?13:11),dark:r()<.62})
   else if(q<.5)list.push({kind:'cut',s,w:.45+r()*.5,from:-path.halfAt(s)+(r()<.5?0:LANE),to:path.halfAt(s)-(r()<.6?0:LANE),depth:worn?.5:.3})
   else if(q<.78)list.push({kind:'crack',s,off:lane(s,k)+(r()-.5)*2,l:3+r()*5,turn:r()*6.28,type:r()*4|0})
   else if(q<.92)list.push({kind:'cover',s,off:lane(s,k)+(r()<.5?-1:1)*(.15+r()*.75),r:.33,depth:.55})
  }
  s+=(worn?5:8)+r()*(worn?10:17)
 }
 // Few enough potholes to be steered around.
 for(let s=230;s<path.length-60;s+=(old(s)?95:230)+r()*120){
  if(busy(s)||path.cross[Math.round(s)]||Math.abs(path.curvature(s))>.02||stops.some(p=>Math.abs(p.s-s)<45))continue
  list.push({kind:'hole',s,off:lane(s,0)+(r()<.5?-1:1)*(.75+r()*.45),r:.26+r()*.22,depth:1.5+r()*.9,turn:r()*6.28})
 }
 // Lanes come and go gradually, so keep everything between the kerbs.
 for(const f of list)if(f.off!=null){const e=path.halfAt(f.s)-(f.w?f.w/2+.15:.55);f.off=clamp(f.off,-e,e)}
 return list.sort((a,b)=>a.s-b.s)
}
// Standing water: along the kerb, in the wheel tracks and in every pothole.
function pools(path,list,seed){
 let v=seed
 const r=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296},out=[]
 for(let s=25;s<path.length-20;s+=13+r()*26){
  const kerb=r()<.62,l=kerb?2.5+r()*6:1.6+r()*3,w=kerb?.9+r()*.9:.7+r()*.7,k=Math.floor(r()*path.laneCount(s))
  if(kerb&&path.cross[Math.round(s)])continue
  out.push({s,l,w,off:kerb?path.halfAt(s)-w*.42:path.lane(s,k)+(r()<.5?-1:1)*(.8+r()*.3)})
 }
 // Every stop has water by the kerb, right where people wait.
 if(path===main)for(const p of stops)for(const [d,l] of [[-13.5,4.2],[-8,5],[-2.6,3.6]])out.push({s:p.s+d,l,w:1.35,off:path.halfAt(p.s+d)-.62})
 for(const f of list)if(f.kind==='hole')out.push({s:f.s,l:1.5,w:1.2,off:f.off})
 return out.sort((a,b)=>a.s-b.s)
}
export const flaws=wear(main,9),oppFlaws=wear(opp,23)
export const puddles=pools(main,flaws,31),oppPuddles=pools(opp,oppFlaws,47)
// The puddle a wheel enters between two places, if any.
export function splash(from,to,off){
 for(const p of puddles){
  if(p.s<=from)continue
  if(p.s>to)return
  for(const side of [1,-1])if(Math.abs(off+side*track-p.off)<p.w/2+.1)return {side,size:Math.min(1,p.w*p.l/4)}
 }
}
// Concrete slabs where buses brake and stand.
export const slabs=stops.filter(p=>p.s>wire.from+700).map(p=>({from:p.s-26,to:p.s+7}))
const felt=[...flaws.filter(f=>f.depth),...slabs.flatMap(p=>Array.from({length:Math.floor((p.to-p.from)/5.5)+1},(_,i)=>({kind:'joint',s:p.from+i*5.5,depth:.22})))].sort((a,b)=>a.s-b.s)
// Blows from the road as an axle moves from one place to the next.
export function blows(from,to,off){
 let hit=0,kind=null
 for(const f of felt){
  if(f.s<=from)continue
  if(f.s>to)break
  const in1=f.kind==='cut'?off>f.from-1&&off<f.to+1:f.kind==='joint'||Math.abs(off-track-f.off)<f.r+.14||Math.abs(off+track-f.off)<f.r+.14
  if(in1&&f.depth>hit){hit=f.depth;kind=f.kind}
 }
 return {hit,kind}
}
// The first pothole that a wheel is going to meet, and which way round it is the shorter one:
// left (-1) or right (1). `off` tells where the trolley is expected to be at a place.
export function hazard(from,to,off){
 for(const f of flaws){
  if(f.kind!=='hole'||f.s<=from)continue
  if(f.s>to)return null
  const o=off(f.s),near=t=>[-track,track].some(w=>Math.abs(o+t+w-f.off)<f.r+.24);if(!near(0))continue
  for(let t=.1;t<1.8;t+=.1){if(t<.45&&!near(t))return {s:f.s,side:1};if(!near(-t))return {s:f.s,side:-1}}
  return {s:f.s,side:-1}
 }
 return null
}
// Steady unevenness; the old surface of Paldiski maantee shakes more.
export const unevenness=s=>/Paldiski|Tehnika/.test(main.nameAt(s))?1:.45
