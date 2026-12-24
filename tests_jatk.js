// A ride that broke off goes on from its last stop (src/jatk.js). Called by tests.js for every line.
import assert from 'node:assert/strict'
import {stops} from './src/road.js'
import {Shift,autopilot} from './src/shift.js'
import {departures} from './src/timetable.js'
const box=new Map();globalThis.localStorage={getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,String(v)),removeItem:k=>box.delete(k)}
const {snapshot,fits,restore,waiting,note,start}=await import('./src/jatk.js'),check=(name,fn)=>{fn();console.log('ok  '+name)},KEY='troll-pooleli'
const trip=departures('T')[Math.floor(departures('T').length/2)]||null,choice={part:'koik',sky:'kuiv',hour:'kell',trip},fresh=()=>new Shift({seed:393,weather:'kuiv',trip})
// Drives on until `enough`; what happens is handed to the saved ride as main.js does.
const go=(g,enough,heed=true)=>{let n=0;while(!enough(g)&&g.phase!=='over'&&g.phase!=='crash'&&n++<30*9000){g.step(1/30,autopilot(g));for(const e of g.events.splice(0))if(heed)note(g,e,choice)}return g}
const half=Math.min(stops.length-2,5);start();const g=go(Object.assign(fresh(),{noted:{raising:1,aid:true},won:['kerb_ten']}),g=>g.i===half)
check('what is needed to go on is kept at every stop, and little of it',()=>{
 assert.equal(g.phase,'drive');const text=localStorage.getItem(KEY),o=waiting();assert(o&&o.i===half&&o.stop===stops[half-1].name);assert(text.length<4000,text.length+' bytes')
})
check('the ride goes on from there and ends as it should',()=>{
 const o=waiting(),q=restore(fresh(),JSON.parse(JSON.stringify(o)));for(const k of ['i','carried'])assert.equal(q[k],g[k],k);for(const k of ['time','due','score','behind'])assert(Math.abs(q[k]-g[k])<.6,k+' '+q[k]+' '+g[k])
 assert.deepEqual([q.load,q.noted,q.won],[g.load,g.noted,g.won]);assert(Math.abs(q.bus.odo-g.bus.odo)<1);assert.equal(q.marks.length,g.marks.length);assert.equal(q.stop,g.stop);assert.equal(q.doors,'closed');assert(Math.hypot(q.bus.s-g.bus.s,q.bus.off-g.bus.off)<1,'set down elsewhere');assert(!q.traffic.hit(q.bus.shade||q.bus),'set down on a car')
 start(o);go(q,()=>false);assert.equal(q.phase,'over',JSON.stringify({s:q.bus.s,i:q.i}));assert(q.score>80,'score '+q.score);assert(q.marks.length>=stops.length-1);assert.equal(localStorage.getItem(KEY),null,'done with')
})
check('what it cost since the stop is not forgotten, but where it was is',()=>{
 const o=snapshot(g,choice),q=restore(fresh(),o);start();note(q,{type:'depart'},choice);const was=waiting().score;q.lose('crash',25);for(const e of q.events.splice(0))note(q,e,choice);assert.equal(waiting().score,Math.round((was-25)*10)/10);assert.equal(waiting().faults.crash,1);assert.equal(waiting().i,half)
})
check('an old, broken or foreign one is left alone',()=>{
 const good=snapshot(g,choice);assert(fits(good));const no=(what,x)=>assert(!fits({...good,...x}),what)
 no('version',{v:0});no('another line',{run:'0v'});no('another vehicle',{machine:'x'});no('yesterday',{at:Date.now()-24*3600e3});no('from the future',{at:Date.now()+3600e3});no('part',{part:'toString'});no('sky',{sky:'x'});no('stop moved',{stop:'x'});no('place',{s:good.s+60})
 no('beyond the end',{i:stops.length});no('nothing driven yet',{i:0});no('not a number',{score:null});no('too good',{score:101});no('people',{load:['x']});no('nobody knows',{load:undefined});no('marks',{marks:[[1]]});no('faults',{faults:{red:'x'}});no('trip',{trip:7});no('counted',{noted:null});no('earned',{won:[1]});for(const x of [null,undefined,7,'x',[],{}])assert(!fits(x))
 for(const text of ['{','null','7','[]','{}',JSON.stringify({...good,v:0}),JSON.stringify({...good,at:1}),JSON.stringify({...good,s:null})]){localStorage.setItem(KEY,text);assert.equal(waiting(),null,text.slice(0,40))}
 localStorage.setItem(KEY,JSON.stringify({...good,run:'0v'}));assert.equal(waiting(),null);assert(localStorage.getItem(KEY),'that of another line stays')
 const all=globalThis.localStorage;globalThis.localStorage={getItem(){throw Error('shut')},setItem(){throw Error('full')},removeItem(){throw Error('shut')}};assert.equal(waiting(),null);start();note(g,{type:'depart'},choice);globalThis.localStorage=all;start()
})
delete globalThis.localStorage
