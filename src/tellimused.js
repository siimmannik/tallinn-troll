// Charter rides: a group is waiting somewhere on a run that we know, and has to be taken somewhere else on it.
// No imports: boot.js and masinad.js read this too. What people read is in tellimustekst.js.
//  run, machine   where and with what; `at` is the time of the pick-up in minutes of the day
//  sky, light     the weather (conditions.js) and the light (night.js) of the task
//  slow           how much longer everybody takes at the doors, with cases or on old knees
//  stops          where the group is served, in the order of the run. `n` is the stop, `m` the minutes after `at` when we are to
//                 be there; `on` and `off` how many get in and out (at the last one everybody gets out). At a stop with `look`
//                 the whole group gets out for so many seconds and comes back.
//  wish           what the third star is for: rough – at most `n` jolts, kerb – never further than `n` cm from the kerb,
//                 (by the front of the bus, as the gauge on the screen shows it),
//                 calm – no speeding and no red light, dry – nobody splashed, mood – at least `n` % at the end
export const jobs=[
 {id:'konverents',run:'2t',machine:'s18',at:620,sky:'kuiv',light:'paev',slow:1.5,wish:{kind:'rough',n:2},stops:[{n:'Lennujaam',m:0,on:44},{n:'Tornimäe',m:9,off:26},{n:'Vabaduse väljak',m:13}]},
 {id:'laev',run:'40v',machine:'s12',at:1125,sky:'vihm',light:'hamar',slow:1.5,wish:{kind:'dry',n:0},stops:[{n:'Reidi tee',m:0,on:32},{n:'Tornimäe',m:9,off:14},{n:'Hotell Tallinn',m:15}]},
 {id:'kruiis',run:'73t',machine:'s12',at:600,sky:'kuiv',light:'paev',slow:1.2,wish:{kind:'kerb',n:30},stops:[{n:'Linnahall',m:0,on:30},{n:'Viru',m:4,look:18},{n:'Vabaduse väljak',m:6}]},
 {id:'loomaaed',run:'42v',machine:'s18',at:570,sky:'kuiv',light:'paev',slow:1,wish:{kind:'calm',n:0},stops:[{n:'Vabaduse väljak',m:0,on:54},{n:'Zoo',m:15}]},
 {id:'teletorn',run:'34v',machine:'s12',at:660,sky:'kuiv',light:'paev',slow:1.7,wish:{kind:'kerb',n:35},stops:[{n:'Viru keskus',m:0,on:28},{n:'Pirita',m:17,look:20},{n:'Teletorn',m:25}]},
 {id:'laulupidu',run:'5v',machine:'i280',at:1020,sky:'kuiv',light:'paev',slow:1,wish:{kind:'mood',n:80},stops:[{n:'Vabaduse väljak',m:0,on:86},{n:'Lauluväljak',m:12}]},
 {id:'pulmad',run:'81v',machine:'9',at:840,sky:'kuiv',light:'paev',slow:1.1,wish:{kind:'rough',n:1},stops:[{n:'Tõnismägi',m:0,on:36},{n:'Löwenruh',m:12,look:22},{n:'Mustamäe',m:20}]},
 {id:'vanatramm',run:'T1v',machine:'kt4',at:720,sky:'kuiv',light:'paev',slow:1,wish:{kind:'rough',n:2},stops:[{n:'Kopli',m:0,on:40},{n:'Balti jaam',m:11,look:18},{n:'Kadriorg',m:21}]},
 {id:'rong',run:'2t',machine:'s12',at:985,sky:'vihm',light:'hamar',slow:1.4,wish:{kind:'calm',n:0},stops:[{n:'Lennujaam',m:0,on:27},{n:'Balti jaam',m:18}]},
 {id:'asendus',run:'10t',machine:'s12',at:430,sky:'lorts',light:'hamar',slow:1,wish:{kind:'dry',n:0},stops:[{n:'Pääsküla',m:0,on:34},{n:'Hiiu jaam',m:13,on:16,off:5},{n:'Nõmme',m:15}]},
 {id:'film',run:'73v',machine:'i260',at:1170,sky:'vihm',light:'oo',slow:1.6,wish:{kind:'rough',n:2},stops:[{n:'Viru',m:0,on:22},{n:'Noblessneri',m:10,off:6},{n:'Kopli liinid',m:19}]},
 {id:'muuseum',run:'42t',machine:'s12',at:1320,sky:'lumi',light:'oo',slow:1.1,wish:{kind:'rough',n:2},stops:[{n:'Vabaduse väljak',m:0,on:38},{n:'Kumu',m:10}]},
 {id:'jouluturg',run:'16t',machine:'s18',at:1020,sky:'lumi',light:'oo',slow:1.3,wish:{kind:'rough',n:2},stops:[{n:'Väike-Õismäe',m:0,on:46},{n:'Hipodroom',m:19,on:16},{n:'Vabaduse väljak',m:25}]},
 {id:'meremuuseum',run:'73v',machine:'s12',at:600,sky:'kuiv',light:'paev',slow:1,wish:{kind:'calm',n:0},stops:[{n:'Vabaduse väljak',m:0,on:44},{n:'Linnahall',m:6,look:18},{n:'Lennusadam',m:11}]},
 {id:'varalend',run:'T2v',machine:'caf',at:265,sky:'vihm',light:'oo',slow:1.5,wish:{kind:'calm',n:0},stops:[{n:'Balti jaam',m:0,on:18},{n:'Vanasadam',m:8,on:22},{n:'Lennujaam',m:24}]},
 {id:'kontsert',run:'5t',machine:'i280',at:1385,sky:'kuiv',light:'oo',slow:1.1,wish:{kind:'mood',n:78},stops:[{n:'Lauluväljak',m:0,on:92},{n:'Viru',m:9,off:38},{n:'Kosmos',m:13,off:20},{n:'Tallinn-Väike',m:18}]},
 {id:'talisuplus',run:'34v',machine:'s12',at:615,sky:'lorts',light:'paev',slow:1.2,wish:{kind:'dry',n:0},stops:[{n:'Viru keskus',m:0,on:26},{n:'Pirita',m:18}]},
 {id:'rebased',run:'T3v',machine:'caf',at:545,sky:'kuiv',light:'paev',slow:1,wish:{kind:'rough',n:2},stops:[{n:'Tondi',m:0,on:38},{n:'Kosmos',m:7,on:34},{n:'Tallinna Ülikool',m:15}]},
 {id:'oobuss',run:'73v',machine:'i260',at:1420,sky:'vihm',light:'oo',slow:1,wish:{kind:'kerb',n:60},stops:[{n:'Vabaduse väljak',m:0,on:24},{n:'Linnahall',m:7,on:9},{n:'Karjamaa',m:13,off:14},{n:'Kopli liinid',m:18}]}
]
const KEY='troll-tellimus',find=id=>jobs.find(j=>j.id===id)
// Which one was taken. It holds for this visit only, and only on its own run. Tests name it with TELLIMUS=id.
export function taken(g=globalThis){
 const own=g.process?.env?.TELLIMUS;if(own)return find(own)||null
 try{return find(g.sessionStorage?.getItem(KEY))||null}catch{return null}
}
export const jobOn=(run,g)=>{const j=taken(g);return j?.run===run?j:null}
export function take(id){try{if(id)sessionStorage.setItem(KEY,id);else sessionStorage.removeItem(KEY);return true}catch{return false}}
// The task on its street: `halts` are the numbers of its stops there, `trip` reads like a departure from the timetable.
export function planned(job,stops){
 let from=0;const halts=job.stops.map(h=>{const i=stops.findIndex((s,k)=>k>=from&&s.name===h.n);if(i<0)throw Error('No stop '+h.n+' for '+job.id);from=i+1;return i})
 return {...job,halts,trip:{at:job.at,day:'T',stops:Object.assign(Array(stops.length).fill(0),Object.fromEntries(halts.map((i,k)=>[i,job.stops[k].m])))}}
}
export const served=(job,i)=>job.stops[job.halts.indexOf(i)]
export const people=job=>job.stops.reduce((n,h)=>n+(h.on||0),0)
// How the wish stands: what has been used up of how much is allowed, and whether it still holds.
export function wish(g){
 const {kind,n}=g.job.wish,f=g.faults
 if(kind==='rough')return {now:f.rough,of:n,ok:f.rough<=n}
 if(kind==='kerb'){const most=Math.round(Math.max(0,...g.marks.map(m=>m.nose))*100);return {now:most,of:n,ok:most<=n}}
 if(kind==='calm'){const k=f.speed+f.red;return {now:k,of:0,ok:!k}}
 if(kind==='dry')return {now:f.soaked||0,of:0,ok:!f.soaked}
 return {now:Math.round(g.mood),of:n,ok:g.mood>=n}
}
// The three stars: everybody delivered, everywhere in time, and the wish. The last two count only together with the first.
export function stars(g){
 const there=!g.failed&&g.marks.length===g.job.halts.length,all=[there,there&&g.marks.every(m=>m.late<=0),there&&wish(g).ok]
 return {all,n:all.filter(Boolean).length}
}
