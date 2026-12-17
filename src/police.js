// The police. Whoever keeps speeding is followed by a patrol car with its siren on, has to
// pull up, and gets a talking-to and a fine. The car is one of the traffic's own (cars.js).
import {main} from './road.js'
// Speeding is counted up here and slowly forgotten. `over` is in km/h.
const enough=3,forget=170
export const talk={walk:6.5,why:7.5,fine:12.5,end:16}
export function caught(g,over){
 const v=Math.round(g.bus.v*3.6);if(!(g.fastest?.over>over))g.fastest={v,over,limit:g.limit}
 g.strikes=(g.strikes||0)+(over>20?1.5:1)
}
const fine=over=>Math.max(20,Math.round(over*.5)*10)
export function drop(g){const c=g.traffic.patrol;g.police=null;g.strikes=0;g.fastest=null;if(c&&!c.away)g.traffic.leave(c);c.siren=c.lights=false}
function start(g){
 const b=g.bus,c=g.traffic.patrol,tail=b.s-b.length,s=Math.max(6,tail-105)
 if(tail-s<45)return
 // Whoever is in between lets it through.
 for(const o of g.traffic.cars)if(o!==c&&!o.away&&o.path===main&&o.s>s-22&&o.s-o.length<tail-26)g.traffic.leave(o)
 Object.assign(c,{path:main,s,k:0,drift:0,v:b.v+3,away:false,turn:null,branch:null,siren:true,lights:true,jam:0,push:0})
 g.police={stage:'chase',t:0,still:0,told:0};g.say('police')
}
// Moves things on by one step.
export function step(g,dt){
 const b=g.bus,c=g.traffic.patrol,p=g.police
 g.strikes=Math.max(0,(g.strikes||0)-dt/forget)
 if(!p){
  if(g.strikes>=enough&&!g.tow&&!g.away&&g.doors==='closed'&&b.v>4&&b.way>0&&b.s<main.length-420)start(g)
  return
 }
 if(g.tow)return drop(g)
 // Off the line it loses sight of the trolley, but forgets nothing.
 if(g.away&&p.stage==='chase'){const f=g.fastest;drop(g);g.strikes=enough;g.fastest=f;return}
 p.t+=dt;const behind=b.s-b.length-c.s
 if(p.stage==='chase'){
  p.still=b.v<.1?p.still+dt:0
  if(behind>230&&b.v>2){drop(g);g.strikes=enough;return}
  if(p.still>1&&(behind<55&&c.v<.5||p.still>14)){p.stage='talk';p.t=0;p.forced=false;c.siren=false;p.gap=Math.max(1,behind);g.say('police-wait');return}
  // Driving on regardless only makes it dearer, and in the end the power is cut.
  if(p.t>30+p.told*20&&!p.forced&&p.still===0){p.told++;if(p.told>3){p.forced=true;g.say('police-forced')}else{g.score=Math.max(0,g.score-5);g.say('police-run',{points:5})}}
 }else if(p.stage==='talk'){
  if(!p.why&&p.t>talk.why){p.why=true;g.foot||!g.fastest?g.say('police-foot'):g.say('police-why',{...g.fastest})}
  if(!p.fined&&p.t>talk.fine){
   p.fined=true;const sum=(g.foot?400:fine(g.fastest?.over||10))+p.told*50;g.fine=(g.fine||0)+sum;g.faults.police=(g.faults.police||0)+1;g.score=Math.max(0,g.score-10);g.mood=Math.max(0,g.mood-8);g.say('police-fine',{sum,points:10})
  }
  if(p.t>talk.end){p.stage='after';p.t=0;c.lights=false;g.strikes=0;g.fastest=null;g.foot=false;g.say('police-go')}
 }else if(p.t>12&&Math.abs(b.s-c.s)>190||c.away){if(!c.away)g.traffic.leave(c);g.police=null}
}
// Whether the trolley has to stand, or is being stopped.
export const held=g=>g.police?.stage==='talk'?1:g.police?.forced?.55:0
// How far the officer has come from the patrol car to the driver: 0–1, or null.
export function officer(g){
 const p=g.police;if(!p||p.stage==='chase')return null
 if(p.stage==='talk')return p.t<.8?null:Math.min(1,(p.t-.8)/(talk.walk-.8))
 const k=1-p.t/(talk.walk-.8);return k>0&&g.bus.v<1?k:null
}
