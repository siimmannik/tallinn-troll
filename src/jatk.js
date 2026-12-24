// A ride that broke off can be gone on with. The browser may shut the page of a phone at any
// moment, so what matters is written down each time the doors have closed at a stop: a few
// kilobytes, from which the ride is set up again at that same stop.
import {stops,run,machine} from './road.js'
import {parts} from './shift.js'
import {kinds} from './conditions.js'
// Another number whenever what is kept changes: the older ones are then left alone.
const KEY='troll-pooleli',VERSION=1,OLD=6*3600e3
const hours=['kell','paev','hamar','oo'] // as in night.js, which needs a page
const round=(v,k=1)=>Math.round(v*k)/k
// `choice` is what was picked on the first page: {part, sky, hour, trip}.
export function snapshot(g,choice,at=Date.now()){
 const {part,sky,hour,trip}=choice,b=g.bus
 return {v:VERSION,at,run,machine,part,sky,hour,trip:trip&&[trip.at,trip.day],i:g.i,stop:stops[g.i-1].name,s:round(b.s,100),time:round(g.time,10),due:round(g.due,10),excuse:round(g.excuse||0,10),
  score:round(g.score,10),mood:round(g.mood),fine:g.fine||0,strikes:round(g.strikes||0,10),carried:g.carried,load:[...g.load],charge:round(b.charge,10),sands:b.sands,assist:!!b.assist,wiper:g.wiper,
  // What the achievements have counted so far (auhinnad.js).
  odo:round(b.odo||0),noted:{...g.noted},won:[...g.won||[]],
  faults:{...g.faults},marks:g.marks.map(m=>[m.name,round(m.gap,100),round(m.off,10),round(m.late),m.points])}
}
const number=(v,lo,hi)=>typeof v==='number'&&v>=lo&&v<=hi,whole=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
// Whether it is a ride on this very run with this vehicle, whole and not too old. The street may have changed since.
export function fits(o,now=Date.now()){
 if(!o||o.v!==VERSION||o.run!==run||o.machine!==machine||!number(o.at,now-OLD,now+6e4))return false
 if(!Object.hasOwn(parts,o.part)||!kinds.includes(o.sky)||!hours.includes(o.hour))return false
 const [from,to]=parts[o.part];if(!whole(o.i,from+1,to))return false
 const was=stops[o.i-1];if(was.name!==o.stop||!number(o.s,was.s-20,was.s+20))return false
 if(o.trip!=null&&!(Array.isArray(o.trip)&&number(o.trip[0],0,3000)&&typeof o.trip[1]==='string'))return false
 if(!number(o.time,0,2e4)||!number(o.due,-1e4,3e4)||!number(o.excuse,0,2e4)||!number(o.score,0,100)||!number(o.mood,0,100)||!number(o.fine,0,1e6)||!number(o.strikes,0,100)||!whole(o.carried,0,9999)||!number(o.charge,0,100)||o.sands!=null&&!whole(o.sands,0,99)||!whole(o.wiper,0,2))return false
 if(!Array.isArray(o.load)||o.load.length>400||!o.load.every(d=>whole(d,0,stops.length)))return false
 if(!o.faults||typeof o.faults!=='object'||!Object.values(o.faults).every(n=>number(n,0,1e4)))return false
 if(!number(o.odo,0,1e6)||!o.noted||typeof o.noted!=='object'||!Object.values(o.noted).every(n=>typeof n==='boolean'||number(n,0,1e4))||!Array.isArray(o.won)||!o.won.every(k=>typeof k==='string'))return false
 return Array.isArray(o.marks)&&o.marks.length<=stops.length&&o.marks.every(m=>Array.isArray(m)&&typeof m[0]==='string'&&m.slice(1,5).every(n=>number(n,-1e5,1e5))&&m.length===5)
}
// Puts a new ride where that one was: at the stop, with the doors closed and the same people on board.
export function restore(g,o){
 const b=g.bus;b.place(o.s);b.charge=o.charge;b.odo=o.odo;b.assist=o.assist;if(o.sands!=null)b.sands=o.sands
 Object.assign(g,{i:o.i,time:o.time,due:o.due,excuse:o.excuse,score:o.score,mood:o.mood,fine:o.fine,strikes:o.strikes,carried:o.carried,load:[...o.load],wiper:o.wiper,noted:{...o.noted},won:[...o.won],calm:o.time+4})
 Object.assign(g.faults,o.faults);g.marks=o.marks.map(([name,gap,off,late,points])=>({name,gap,off,late,points}))
 g.traffic.time=o.time;g.traffic.spread(b.shade||b);return g
}
export function forget(){try{localStorage.removeItem(KEY)}catch{}}
// The ride that waits to be gone on with, or null. That of another line is left where it is.
export function waiting(){
 try{const o=JSON.parse(localStorage.getItem(KEY));if(fits(o))return o;if(o&&(o.v!==VERSION||o.run===run&&o.machine===machine||!number(o.at,Date.now()-OLD,Date.now()+6e4)))forget()}catch{forget()}
 return null
}
let kept=null,mine=false
// Listens to what happens in the ride. What it has cost since the last stop is remembered too.
export function note(g,e,choice){
 if(!mine)return
 if(e.type==='over'){kept=null;return forget()}
 if(e.type==='depart')kept=snapshot(g,choice);else if(kept&&e.points)Object.assign(kept,{score:round(g.score,10),faults:{...g.faults},fine:g.fine||0});else return
 try{localStorage.setItem(KEY,JSON.stringify(kept))}catch{}
}
// A new ride begins, or this one goes on. A demo leaves everything as it was.
export function start(o=null,demo=false){mine=!demo;kept=o;if(mine&&!o)forget()}
