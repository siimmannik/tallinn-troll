import assert from 'node:assert/strict'
import {main,opp,stops,map,lines,signals,wire,wireAt,guide,wireOffset,aspect,wired as old,buss,machine,kit,ground,run,railed} from './src/road.js'
import {Trolley,size,within,hitch} from './src/trolley.js'
import {Shift,autopilot,waiting,parts} from './src/shift.js'
import {pick,speaksUp,pause} from './src/talk.js'
import {heard} from './src/calls.js'
import {crossings} from './src/walkers.js'
import {along as shared,branches,tracks} from './src/branches.js'
import {unfinished,numberOf} from './src/masinad.js'
import {announce,fitting,listen} from './src/intercom.js'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {setRelief,height} from './src/relief.js'
setRelief(gunzipSync(readFileSync('public/'+ground)))
await import('./tests_jatk.js')
// A tram has rules of its own.
if(railed){await import('./tests_tramm.js');process.exit()}
import {flaws,oppFlaws} from './src/surface.js'
// Places in the older tests are counted from the beginning of the first trial section of line 81. Another line takes
// a place like it: about O+1000 its street runs straight and level, with the oncoming half beside it and nothing to stop for.
// Line 73 towards Kitseküla is level only where the street has one lane each way.
const O=(()=>{
 if(run==='81v')return 3094
 const free=p=>{for(let s=p-110;s<p+200;s+=5){const q=opp.project(...main.at(s));if(Math.abs(main.curvature(s))>.004||main.halfAt(s)<(run==='73t'?1.8:3)||main.limitAt(s)<50||Math.abs(q.off)>18||q.off>-5)return false}return [...stops,...signals,...crossings].every(q=>q.s<p-90||q.s>p+90)}
 let best=0,least=9;for(let p=1400;p<main.length-1400;p+=10)if(free(p)){const g=[-60,0,60,120].reduce((a,d)=>{const b=new Trolley(p+d);b.step(1e-6,{gas:0,brake:0,turn:0});return Math.max(a,Math.abs(b.grade))},0);if(g<least-.002){least=g;best=p}}
 assert(best,'no level straight');return best-1000
})(),LONG=main.length>12e3?6000:3000
// The engine is timed on level ground: on line 63 into town O+1000 lies on a slope, the road after Katleri is nearly level.
// On line 40 the unsteered bus would meet a sharp bend within the next kilometre or two.
const LEVEL={'63t':3500,'40t':6700,'40v':8300,'10t':10200,'44t':1906}[run]||O+1000
const dt=1/60,idle={gas:0,brake:0,turn:0}
const check=(name,fn)=>{fn();console.log('ok  '+name)}
// The tool that picks the houses of a line leaves out what a street runs through or below; tools/viru.py and tools/naaber.py put these back.
const HOUSE={'34v':[2053,2086,301,412,'Viru keskus over the terminal'],'44v':[2053,2086,301,412,'Viru keskus over the terminal'],'42v':[2059,2092,262,299,'the gallery over Gonsiori'],'40t':[2560,2640,440,500,'the corner of Pronksi'],'72v':[-3095,-3005,3140,3235,'the house with the tower at Kopli']}[run]
if(HOUSE)check('this stands: '+HOUSE[4],()=>{
 const [x1,x2,y1,y2]=HOUSE;let above=0;for(const [i,runs] of JSON.parse(readFileSync('public/majad/liin'+run.slice(0,2)+'.json')).sheets){
  const b=gunzipSync(readFileSync('public/majad/a'+i+'.bin')),v=new DataView(b.buffer,b.byteOffset),n=v.getInt32(0,true),x0=v.getInt32(4,true)/1e3,y0=v.getInt32(8,true)/1e3,q=v.getInt32(12,true)/1e3
  const column=o=>{let k=0;return Array.from({length:n},(_,i)=>k=k+(b[o+i]|b[o+n+i]<<8)&65535)},[x,y,z]=[0,1,2].map(k=>column(16+k*n*2)),mid=(l,t)=>(l[t*3]+l[t*3+1]+l[t*3+2])*q/3
  const count=t=>{const e=x0+mid(x,t),f=y0+mid(y,t);if(e>x1&&e<x2&&f>y1&&f<y2&&mid(z,t)>9)above++}
  if(runs)for(let k=0,at=0;k<runs.length;k+=2){at+=runs[k];for(let t=at;t<at+runs[k+1];t++)count(t);at+=runs[k+1]}else for(let t=0;t<n/3;t++)count(t)
 }
 console.log('    '+above+' triangles');assert(above>5)
 // The floor of the terminal lies below the street.
 if(run==='34v'||run==='44v')assert(height(...main.at(175,0))-height(...main.at(20,0))>1)
})
// What only a vehicle with poles can do is left out for a bus; its own checks are at the end.
const poles=buss?name=>console.log('--  '+name+': not for a bus'):check
// Trams in our own street (line 36, tanavatramm.js).
if(shared){
 const {lines:rails}=await import('./src/tanavatramm.js'),own=rails.find(l=>l.own===main)
 const alone=()=>{const g=new Shift({trip:null});g.traffic.cars=g.traffic.cars.map(c=>Object.assign(c,{away:true,spare:true}));g.walkers.step=()=>{};for(const l of g.traffic.trams.due)l.list=[];return g}
 // One tram on our half of the street, with its front so many metres along the track.
 const put=(g,s,v=0)=>{const t=g.traffic.trams.list.find(t=>t.line===own);Object.assign(t,{away:false,s,v,dwell:0,open:0,gate:false,crew:null,next:own.stops.findIndex(p=>p[0]>s)});return t}
 const at=(g,s)=>{g.bus.place(s);while(g.i<g.last&&stops[g.i].s<s+2)g.i++;g.plan(g.i)}
 const doors=own.stops.filter(p=>p[1])
 if(doors.length)check('whoever gets off a tram in the middle of the street is let over',()=>{
  for(const [place] of doors){
   const g=alone(),t=put(g,place-4,1),line=main.project(...own.way.at(place-31)).s;at(g,line-42);let near=99,stood=0,over=0,most=0
   while(g.time<150&&g.bus.s<line+70){g.step(1/60,autopilot(g));if(t.gate){near=Math.min(near,line-g.bus.s);if(g.bus.v<.1)stood+=1/60}for(const p of g.traffic.trams.folk)if(p.state==='cross'){over++;most=Math.max(most,g.bus.boxes.some(q=>Math.hypot(q.at[0]-p.path.at(p.s,p.off)[0],q.at[1]-p.path.at(p.s,p.off)[1])<1.5)?1:0)}}
   console.log('    waits '+stood.toFixed(0)+' s, '+near.toFixed(1)+' m behind the last door, '+g.score+' points');assert(over>0);assert.equal(most,0);assert(near>.8);assert(stood>2&&stood<40);assert.equal(g.faults.yield,0);assert(g.bus.s>line+60);assert(g.excuse>stood*.8)
   // The same place without looking.
   const r=alone(),u=put(r,place-1,0);at(r,line-60);r.bus.v=9;u.crew=null;let told=0,cost=0;while(r.time<14&&r.bus.s<line+25){r.step(1/60,{gas:.5,brake:0,turn:0});for(const e of r.events.splice(0)){if(e.type==='tram-doors')told++;if(e.type==='yield-tram')cost+=e.points}}
   assert.equal(told,1);assert.equal(cost,5);assert.equal(r.faults.yield,1)
  }
 })
 if(doors.length)check('riders wait behind the open doors of a tram, and ride on afterwards',()=>{
  for(const [place] of doors){
   const g=alone(),r=g.riders.list[0],t=put(g,place-4,1),line=main.project(...own.way.at(place-31)).s;g.bus.place(line-110);for(const o of g.riders.list)o.away=true,o.rest=1e9
   Object.assign(r,{path:main,s:line-34,dir:1,side:.5,v:4,pace:5,away:false,way:null,exit:null,foot:null,done:false,base:null,round:null,held:0,behind:0,stay:0,wait:0,stuck:0,shun:null,life:900})
   let near=99,stood=0;while(g.time<90&&!r.away&&r.s<line+15){g.step(1/60,{gas:0,brake:1,turn:0});g.events.length=0;if(t.gate){near=Math.min(near,line-r.s);if(r.v<.1)stood+=1/60}}
   console.log('    waits '+stood.toFixed(0)+' s, '+near.toFixed(1)+' m behind the last door');assert(near>.5&&stood>1);assert(r.s>line+14,'did not ride on: '+(r.s-line).toFixed(1))
  }
 })
 check('a tram in our lane is followed, and hit only by who drives into it',()=>{
  const {off}=own.sides.get(main);let from=-1;for(let s=100;s<main.length-200;s++)if([0,40,80,120,160].every(d=>Math.abs(off[s+d]-guide(s+d))<2.5)){from=s;break}
  if(from<0){console.log('    never in our lane on this way');return}
  const g=alone(),t=put(g,own.sides.get(main).at[from+60],4);at(g,from);let near=99;while(g.time<120&&!t.away&&t.s<own.sides.get(main).at[from]+420){g.step(1/60,autopilot(g));const p=g.traffic.trams.span(t,main);if(p&&Math.abs(off[Math.round(p.tail)]-guide(p.tail))<2.5)near=Math.min(near,p.tail-g.bus.s);assert.notEqual(g.phase,'crash')}
  console.log('    follows '+near.toFixed(1)+' m behind');assert(near>1.2&&near<30)
  const r=alone(),u=put(r,own.sides.get(main).at[from+60],0);at(r,from-20);r.bus.v=8;while(r.time<20&&r.phase!=='crash'){r.step(1/60,{gas:.6,brake:0,turn:0});u.v=0;u.dwell=9}
  assert.equal(r.phase,'crash');assert(r.crash.car.tram);r.recover();assert.equal(r.phase,'drive');for(let k=0;k<120;k++)r.step(1/60,{gas:0,brake:1,turn:0});assert.equal(r.phase,'drive')
 })
 check('trams come by the timetable of lines 3 and 4',()=>{
  const every=rails.map(l=>{const g=new Shift({trip:{at:12*60,day:'T',stops:stops.map((_,i)=>i*3)}}),d=g.traffic.trams.due.find(d=>d.line===l).list.map(d=>d.t);return (d.at(-1)-d[0])/(d.length-1)/60})
  console.log('    every '+every.map(v=>v.toFixed(1)).join(' and ')+' min');for(const v of every)assert(v>3&&v<9)
 })
}
check('map',()=>{
 assert.equal(stops.length,map.stops[run].length);if(run==='81v')assert.equal(stops.length,19);assert(main.length>6500&&opp.length>6500);assert(old||buss||wire.from>3800&&wire.from<4000||run!=='81v')
 for(let i=1;i<stops.length;i++)assert(stops[i].s>stops[i-1].s+90,stops[i].name)
 for(const p of [main,opp])for(let s=1;s<p.length-1;s+=3){const k=Math.abs(p.curvature(s));assert(k<.115,'bend at '+s+' '+k.toFixed(3))}
 for(const st of stops)assert(main.project(...main.at(st.s,2)).off-2<.1)
 for(let s=1;s<main.length;s++)assert(Math.abs(guide(s)-guide(s-1))<(run[0]==='2'?.55:.3),'lane jumps at '+s)
})
check('speed and braking',()=>{
 const b=new Trolley(O+1000);let t=0
 while(b.v<50/3.6&&t<60){b.step(dt,{...idle,gas:1});t+=dt}
 // The old articulated diesel has 9 W/kg and loses four seconds to the clutch.
 assert(t>7&&t<(kit.power==='diesel'&&kit.hitch?27:18),'50 km/h in '+t.toFixed(1));const s=b.s
 while(b.v>0)b.step(dt,{...idle,brake:.5})
 assert(b.s-s>40&&b.s-s<90,'stops in '+(b.s-s))
})
check('a careless foot or hand throws the passengers about',()=>{
 const felt=(v,input,n=150)=>{const g=new Shift();g.traffic.cars=[];g.bus.place(O+1000);g.bus.v=v;const out=[];for(let i=0;i<n;i++){g.step(dt,input(i,g));out.push(...g.events.splice(0).filter(e=>e.type==='jolt').map(e=>e.kind))}return out}
 assert.equal(felt(0,()=>({...idle,gas:1})).includes('launch'),!buss);assert.equal(felt(0,()=>({...idle,gas:.6})).length,0)
 assert(felt(13,()=>({...idle,brake:1})).includes('brake'));assert.equal(felt(13,()=>({...idle,brake:.5})).length,0)
 assert(felt(13,i=>({...idle,turn:i<50?-1:1})).includes('bend'));assert.equal(felt(11,i=>({...idle,turn:i<40?-.25:0})).length,0)
})
check('the road is worn, and a pothole is felt only when a wheel meets it',()=>{
 for(const [p,list] of [[main,flaws],[opp,oppFlaws]])for(const f of list)if(f.off!=null)assert(Math.abs(f.off)<p.halfAt(f.s)+.6,f.kind+' off the road at '+f.s)
 const holes=flaws.filter(f=>f.kind==='hole');assert(holes.length>4)
 const drive=(f,miss)=>{const g=new Shift();g.traffic.cars=[];g.bus.place(f.s-30);g.bus.v=12;let low=0,hit=0;while(g.bus.s<f.s+14){g.bus.aim=f.off+(f.off>main.lane(f.s,0)?-1.02:1.02)-guide(g.bus.s)+miss;g.step(dt,{...idle,gas:.2});low=Math.min(low,g.ride.y);hit+=g.events.splice(0).filter(e=>e.type==='pothole').length}return [hit,low]}
 const felt=holes.map(f=>drive(f,0)),wide=run[0]==='6'||run==='73t'||run.startsWith('34')||run.startsWith('44')||run==='10v'?holes.filter(f=>main.halfAt(f.s)>2.5):holes,missed=wide.map(f=>drive(f,-.65));console.log('    sinks '+felt.map(f=>(f[1]*-100).toFixed(1)+' cm').join(', '))
 assert(felt.filter(f=>f[0]).length>=holes.length-(run==='73v'||run==='34t'?2:1));assert(missed.filter(f=>f[0]).length<wide.length/2);for(const f of felt)assert(f[1]>-.09)
})
check('uphill is slower, downhill runs on by itself, and a standing trolley stays put',()=>{
 const steep=k=>{let best=0,at=0;for(let s=20;s<main.length-40;s++){const b=new Trolley(s);b.step(1e-6,idle);if(b.grade*k>best){best=b.grade*k;at=s}}return [best,at]}
 const pull=s=>{const b=new Trolley(s);for(let i=0;i<180;i++)b.step(dt,{...idle,gas:.6});return b.v}
 const [up,a]=steep(1),[down,z]=steep(-1);if(up<.03)return
 assert(up<.09&&down<.09);assert(pull(a)<pull(O+1000)-.3);assert(pull(z)>pull(O+1000)+.3)
 for(const s of [a,z]){const b=new Trolley(s),{x,y}=b;for(let i=0;i<300;i++)b.step(dt,idle);assert(b.v===0&&Math.hypot(b.x-x,b.y-y)<.001)}
 if(down<.03)return // the way out of town on line 63 only climbs
 const b=new Trolley(z);b.v=3;for(let i=0;i<120;i++)b.step(dt,idle);assert(b.v>3)
})
check('the aid holds the lane',()=>{
 const alone=b=>({traffic:{cars:[],trams:{list:[]},boxes:()=>[]},weather:{pace:1,grip:7.8},limit:main.limitAt(b.s),doors:'closed',time:0,bus:b})
 const b=new Trolley(run==='40t'?90:run==='44t'?30:78);let worst=0 // lines 40 and 44 begin there (shift.js): by those places are the bends at Supelranna and P. Pinna
 while(b.s<main.length-60){const c=autopilot(alone(b));b.step(dt,{...c,turn:0});worst=Math.max(worst,Math.abs(b.off-guide(b.s)));assert(!b.curb,'curb at '+b.s.toFixed(0)+' off '+(b.off-guide(b.s)).toFixed(2))}
 assert(worst<1.9,'off by '+worst.toFixed(2))
})
check('steering by hand turns both ways',()=>{
 for(const turn of [-1,1]){const b=new Trolley(O+1000);b.assist=false;const h=b.h;for(let i=0;i<240;i++)b.step(dt,{gas:.5,brake:0,turn});const d=Math.atan2(Math.sin(b.h-h),Math.cos(b.h-h));assert(d*turn<-.1,'turn '+turn+' '+d)}
})
if(old)poles('the old trolley runs only under the wire, and the poles can be put back',()=>{
 const b=new Trolley(O+400);assert(b.live);b.poles='down';b.lift=0;for(let i=0;i<300;i++)b.step(dt,{...idle,gas:1});assert.equal(b.v,0)
 assert.equal(b.togglePoles(),undefined);for(let i=0;i<60*17;i++)b.step(dt,idle);assert(b.live);for(let i=0;i<300;i++)b.step(dt,{...idle,gas:1});assert(b.v>4)
})
else poles('poles: only standing, under the wire, and off when too far away',()=>{
 // A place without a wire, if this run has one, and a place under it.
 let bare=O+400,under=O+1100;const poled=s=>new Trolley(s).togglePoles()!=='nowire'
 if(run!=='81v'){for(bare=40;bare<main.length-40&&poled(bare);bare+=20);while(!poled(under))under+=20}
 const b=new Trolley(bare);if(bare<main.length-40)assert.equal(b.togglePoles(),'nowire')
 b.place(under);b.v=3;assert.equal(b.togglePoles(),'moving');b.v=0;assert.equal(b.togglePoles(),undefined)
 for(let i=0;i<60*6;i++)b.step(dt,idle);assert(b.live);const c=b.charge
 for(let i=0;i<60*9;i++)b.step(dt,{...idle,gas:1});assert(b.live&&b.charge>c)
 let off=false;for(let i=0;i<60*14&&!off;i++)off=b.step(dt,{gas:.5,brake:0,turn:-1}).includes('dewired')
 const reach=Math.abs(b.reach);console.log('    reach '+reach.toFixed(1)+' m',off?'dewired':'kept')
})
check('every stretch of wire lies on the line',()=>{for(const k in lines)for(const [a,b] of map.wire[k]){assert(a>=0&&b<=map.paths[k].x.length&&b-a>180,k+' '+a+' '+b)}})
if(!old)poles('battery runs down without the wire',()=>{const b=new Trolley(O+60),c=b.charge;while(b.s<O+800)b.step(dt,{...idle,gas:b.v<12?.8:0});assert(b.charge<c&&b.charge>c-12,'used '+(c-b.charge))})
for(const seed of [7,21,99])check('the whole section, traffic '+seed,()=>{
 const g=new Shift({seed});const seen=[]
 while(g.phase!=='over'&&g.time<LONG){g.step(dt,autopilot(g));for(const e of g.events.splice(0))if(e.points)seen.push(e.type+'@'+Math.round(g.bus.s)+(e.type==='mark'?' gap '+e.gap.toFixed(2)+' off '+e.off.toFixed(1)+' late '+Math.round(e.late):''));if(g.phase==='crash')break}
 console.log('    '+Math.round(g.time)+' s, '+g.score+' points, battery '+g.bus.charge.toFixed(0)+' %',seen.join(', '))
 assert.equal(g.phase,'over','stuck at '+g.bus.s+' '+g.phase+' '+g.doors);assert(buss||g.bus.live||run!=='81v');assert(g.score>=80);assert.equal(g.faults.red+g.faults.crash,0)
})
check('other drivers keep clear of a trolley that is driven well',()=>{
 const bad=[];let score=0
 for(let seed=1;seed<=12;seed++){const g=new Shift({seed:seed*131});while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG)g.step(1/30,autopilot(g));score+=g.score;if(g.phase!=='over')bad.push(seed+':'+g.phase+'@'+Math.round(g.bus.s)+(g.crash?' k'+g.crash.car.k+' '+g.crash.along.toFixed(1)+'/'+g.crash.side.toFixed(1):''))}
 console.log('    mean score '+(score/12).toFixed(1));assert.equal(bad.length,0,bad.join(', '))
})
check('the police stop whoever keeps speeding, and let a stopped trolley go on',()=>{
 for(const obey of [true,false]){
  const g=new Shift({seed:7}),seen=new Set(),b=g.bus;while(g.time<40||run!=='81v'&&(b.v<7||stops.some(q=>q.s>b.s&&q.s<b.s+380)))g.step(dt,autopilot(g));assert(!g.police);const from=g.time
  g.strikes=3.5;g.fastest={v:72,over:22,limit:50};const score=g.score
  while(g.time<from+(run==='81v'?220:900)&&g.phase==='drive'&&!seen.has('police-go')){if(run!=='81v'&&!g.police){g.strikes=3.5;g.fastest??={v:72,over:22,limit:50}} /* lost at a light: it tries again */ const a=autopilot(g);if(obey&&g.police?.stage==='chase'&&g.police.t>5)Object.assign(a,{gas:0,brake:.5});g.step(dt,a);for(const e of g.events.splice(0))seen.add(e.type)}
  assert(seen.has('police')&&seen.has('police-fine')&&seen.has('police-go'),[...seen].join());assert(g.fine>0&&g.score<score);const at=b.s;for(let i=0;i<60*(numberOf(run)==='36'?80:40);i++) /* it may stand at a long red light */ g.step(dt,autopilot(g));assert(b.s>at+5)
 }
})
check('each weather has its own grip',()=>{
 const stop=w=>{const g=new Shift({weather:w});g.traffic.cars=[];g.bus.place(O+1000);g.bus.v=12;const s=g.bus.s;let skid=0;while(g.bus.v>0&&g.time<60){g.step(dt,{...idle,brake:1});skid+=g.events.splice(0).filter(e=>e.type==='skid').length}return [g.bus.s-s,skid]}
 const d=['kuiv','vihm','lorts','lumi'].map(stop);console.log('    stops in '+d.map(x=>x[0].toFixed(0)+' m').join(', '));for(let i=1;i<4;i++)assert(d[i][0]>=d[i-1][0]-.01);assert.equal(d[0][1],0);assert(d[3][1]>0)
 const g=new Shift({weather:'lumi'});g.traffic.cars=[];g.bus.place(O+1000);let spun=false;for(let i=0;i<60;i++){g.step(dt,{...idle,gas:1});spun||=g.bus.spin>0}assert(spun)
})
// A stop just round a corner is raced into only from where the street is straight again.
const runup=st=>{let d=32;if(run[0]==='2')while(d>14&&main.value(main.swing,st.s-d)>.12)d-=2;return d}
check('racing into a stop in the rain soaks the people there',()=>{
 for(const st of stops.slice(1)){
  const run=v=>{const g=new Shift({weather:'vihm'});g.traffic.cars=[];g.i=stops.indexOf(st);g.bus.place(st.s-runup(st));g.bus.v=v;g.bus.aim=.36;let n=0;while(g.bus.s<st.s+1&&g.time<60){g.step(dt,{...idle,gas:g.bus.v<v?.4:0});n+=g.events.splice(0).filter(e=>e.type==='soaked').length}return n}
  assert(run(11)>0,'dry at '+st.name);assert.equal(run(4.5),0)
 }
})
for(const weather of ['vihm','lumi','lorts'])check('a careful run in '+weather,()=>{
 const bad=[];let score=0,time=0
 for(let seed=1;seed<=6;seed++){const g=new Shift({seed:seed*97,weather});while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){g.step(1/30,autopilot(g))}score+=g.score;time+=g.time;if(g.phase!=='over')bad.push(seed+':'+g.phase+'@'+Math.round(g.bus.s)+(g.crash?' '+g.crash.along.toFixed(1)+'/'+g.crash.side.toFixed(1):''))}
 console.log('    mean score '+(score/6).toFixed(1)+', '+Math.round(time/6)+' s');assert.equal(bad.length,0,bad.join(', '));assert(score/6>(run[0]==='5'?85:88)) // twice as many stops and lights on line 5
})
check('passengers get on and off, and nobody is lost on the way',()=>{
 const loads=[];let runs=0
 for(const part of Object.keys(parts))for(let seed=1;seed<=3;seed++){
  const g=new Shift({seed,part});g.traffic.cars=[];g.traffic.recycle=()=>{};let on=g.aboard,most=0,sum=on
  while(g.phase!=='over'&&g.time<LONG){g.step(1/30,autopilot(g));assert(g.aboard>=0);most=Math.max(most,g.aboard);for(const e of g.events.splice(0)){if(e.type==='flow'){on+=e.into-e.out;sum+=e.into}if(e.type==='saved'){on++;sum++;runs++}if(e.type==='depart')assert.equal(g.aboard,on)}}
  assert.equal(g.phase,'over');assert.equal(g.aboard,0);assert.equal(g.carried,sum);if(part==='koik')loads.push(most+' of '+sum)
 }
 console.log('    fullest, carried: '+loads.join(', ')+'; runners '+runs);assert(runs>3)
})
check('doors open anywhere, and the whole waiting area counts as the stop',()=>{
 // On 16v the fourth stop comes right after a tight bend, so a stop on a straight street is taken there.
 const K=run==='16v'?5:3,at=(d,gap=.3)=>{const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.recycle=()=>{};g.i=K;g.load=[K,K,K+2,K+6];g.bus.place(stops[K].s-d);g.bus.gap=gap;return g},shut=g=>{for(let i=0;i<60*40&&g.doors!=='closed';i++){if(g.doors==='open'&&g.board<=0&&g.runner?.state!=='coming')g.toggleDoors();g.step(dt,{...idle,brake:1})}assert.equal(g.doors,'closed')}
 for(const d of [14,6,0,-5,-9]){const g=at(d),n=waiting(K);g.toggleDoors();assert(!g.elsewhere,'not a stop at '+d);const lost=100-g.score;assert(lost<=4,'lost '+lost+' at '+d);shut(g);assert.equal(g.i,K+1);assert(g.load.length>=2+n)}
 // Between stops: the doors work, nobody gets on and the next stop is still to come.
 const g=at(300);g.toggleDoors();assert.equal(g.doors,'opening');shut(g);assert.equal(g.i,K);assert.equal(g.load.length,4);assert.equal(g.score,100)
 const near=at(40);near.toggleDoors();shut(near);assert.equal(near.i,K);assert.equal(near.load.length,2)
 const moving=at(300);moving.bus.v=3;moving.toggleDoors();assert.equal(moving.doors,'closed')
})
check('a runner is picked up by waiting and left behind by haste',()=>{
 for(const wait of [true,false]){
  let seen=0;for(let seed=1;seed<30&&!seen;seed++){
   const g=new Shift({seed});g.traffic.cars=[];g.bus.place(stops[0].s);g.bus.aim=1;g.bus.off=guide(g.bus.s);g.toggleDoors();if(!g.runner)continue
   seen=1;const on=g.load.length,got=[];for(let i=0;i<60*25;i++){if(g.doors==='open'&&g.board<=0&&(!wait||g.runner.state==='in'))g.toggleDoors();g.step(dt,{...idle,brake:1});got.push(...g.events.splice(0).map(e=>e.type))}
   assert(got.includes('runner'));assert.equal(got.includes('saved'),wait);assert.equal(got.includes('left'),!wait);assert.equal(g.load.length,on+(wait?1:0));assert.equal(g.doors,'closed')
  }
  assert(seen)
 }
})
check('every spoken line has its recording',()=>{
 const V=JSON.parse(readFileSync('src/voices.json','utf8')),has=k=>assert(existsSync('public/haaled/et-'+k+'.mp3'),k)
 for(const k in V){assert.equal(new Set(V[k].map(v=>v[0])).size,V[k].length,k);for(const [i,et,en] of V[k]){assert(et&&en);has(k+'-'+i)}}
 const kinds=new RegExp('^et-('+Object.keys(V).join('|')+')-(\\d+)\\.mp3$');for(const f of readdirSync('public/haaled')){const m=kinds.exec(f);if(m)assert(V[m[1]].some(v=>v[0]===+m[2]),f)}
 for(const k in lines)if(!unfinished.includes(numberOf(k)))map.stops[k].forEach(([n],i,all)=>{const h=heard(n,i===all.length-1);has(h[0]+'-'+h[1]);if(i)has('next-'+h[1])})
 assert(speaksUp('crash',0));assert(speaksUp('saved',0));assert(!speaksUp('red',29));assert(speaksUp('red',30));assert(speaksUp('brake',30,true,()=>.99));assert(!speaksUp('brake',30,false,()=>.6));assert(pause.least>=60)
 const used=new Set();for(let i=0;i<18;i++)for(const kind of ['kuiv','vihm','lumi','lorts'])for(const [k,n] of pick({i,stop:stops[i],kind,aboard:30,left:200,bus:{live:true,v:5,s:100}},used)||[])assert(V[k].some(v=>v[0]===n),k+n)
 for(const k of ['launch','brake','bend','hole','late','saved','smooth'])assert(V[k].length>=9,k)
})
check('the trolley backs up slowly and stays on its lane',()=>{
 // Where the road has been straight for a while.
 let S=O+1000;while([20,40,60,80,100].some(d=>Math.abs(Math.sin(main.heading(S)-main.heading(S-d)))>.03||Math.abs(guide(S)-guide(S-d))>.1))S+=5
 const b=new Trolley(S);b.v=4;assert.equal(b.toggleWay(),'moving');b.v=0;assert.equal(b.toggleWay(),undefined)
 const s=b.s;let top=0,far=0;for(let i=0;i<60*40;i++){b.step(dt,{...idle,gas:.6});top=Math.max(top,b.v);far=Math.max(far,Math.abs(b.off-guide(b.s)));assert(!b.curb)}
 console.log('    '+(s-b.s).toFixed(0)+' m back, '+(top*3.6).toFixed(1)+' km/h, '+far.toFixed(2)+' m aside');assert(s-b.s>50&&s-b.s<95&&top<2.5&&far<.8)
 for(const turn of [-1,1]){const c=new Trolley(S),r=c.tail.off;c.toggleWay();for(let i=0;i<60*4;i++)c.step(dt,{gas:.6,brake:0,turn});assert((c.tail.off-r)*turn>(run==='81v'?.28:.15),'tail '+(c.tail.off-r))}
 // Overshoot a stop, back up to it and open the doors.
 const g=new Shift();g.traffic.cars=[];g.traffic.recycle=()=>{};g.bus.place(stops[0].s+9);g.toggleGear();for(let i=0;i<60*20&&g.left<1;i++)g.step(dt,{...idle,gas:run==='73t'?.6:.4 /* backwards it is uphill there */});while(g.bus.v>0)g.step(dt,{...idle,brake:.6})
 assert(Math.abs(g.left)<(run==='36v'?4:3) /* there it rolls back downhill */,'left '+g.left);g.bus.gap=.2;g.toggleDoors();assert.equal(g.doors,'opening');assert.equal(g.bus.way,1)
})
check('cars on either side stop for a trolley standing across the street',()=>{
 for(const [path,at] of [[opp,0],[main,-60]]){
  const g=new Shift({seed:5}),b=g.bus;b.place(O+1000);b.h+=1.15;b.h2=b.h;let [x,y]=main.at(O+1000,-main.halfAt(O+1000)-3)
  // Where a strip parts the two halves it stands across the one that is tried.
  if(run!=='81v'){const p=path===opp?opp.project(x,y).s:O+1000;[x,y]=path.at(p,-path.halfAt(p)+1.6)}
  b.x=x-Math.cos(b.h)*4;b.y=y-Math.sin(b.h)*4;b.locate()
  const c=g.traffic.cars.find(c=>c.path===path);g.traffic.cars=[c];g.traffic.recycle=()=>{};c.away=false;c.v=12;c.s=path===opp?opp.project(x,y).s-70:main.project(b.x,b.y).s-60;c.k=run==='81v'?0:path.laneCount(c.s+60)-1 // the lane that the trolley stands in
  for(let i=0;i<60*14;i++){g.traffic.step(dt,0,b);assert(!g.traffic.hit(b),'drove through, '+(path===opp?'opposite':'same')+' side')}
  assert(c.v<.3,'still moving '+c.v)
 }
 // Steering into an oncoming car is a collision.
 const g=new Shift({seed:5}),b=g.bus;b.place(O+1000);const c=g.traffic.cars.find(c=>c.path===opp);g.traffic.cars=[c];g.traffic.recycle=()=>{};c.away=false;c.v=0;c.k=0;c.s=opp.project(b.x,b.y).s
 const p=g.traffic.pose(c).at;b.x=p[0];b.y=p[1];b.locate();g.step(dt,idle);assert.equal(g.phase,'crash');g.recover();for(let i=0;i<30;i++)g.step(dt,idle);assert.equal(g.phase,'drive')
})
check('people at a crossing are let over, by the trolley and by the cars',()=>{
 let crossed=0,refused=0,close=0,stuck=0
 for(let seed=1;seed<=5;seed++){const g=new Shift({seed:seed*41});while(g.phase!=='over'&&g.time<LONG){g.step(1/30,autopilot(g))
  for(const p of g.walkers.people){if(p.state==='gone'&&!p.counted){p.counted=1;crossed++}if(p.state==='waiting'&&p.t>45&&!p.long){p.long=1;stuck++}
   if(p.state!=='crossing')continue
   for(const c of g.traffic.cars){if(c.away||c.v<1||c.path!==main)continue;const lane=main.drive(c.s,c.k+c.drift);if(p.s<c.s+.3&&p.s>c.s-c.length&&Math.abs(lane-p.off)<.9)close++}
   if(g.bus.v>1&&p.s<g.bus.s&&p.s>g.bus.s-12&&Math.abs(g.bus.off-p.off)<1.2)close++}}
  refused+=g.faults.yield||0;assert.equal(g.phase,'over','stuck at '+g.bus.s)}
 console.log('    '+crossed+' crossed, '+refused+' refused, '+close+' too close, '+stuck+' waited long');assert(crossed>(run==='81v'?15:5));assert(refused<=2);assert(close<=(run==='81v'?0:1));assert(stuck<4)
 // Driving on regardless costs points.
 const c=crossings.find(c=>c.s>(run==='2v'?300:O-194)&&stops.every(q=>q.s<c.s-40||q.s>c.s+15)&&signals.every(q=>q.s<c.s-60||q.s>c.s+20)),ride=brake=>{const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.recycle=()=>{};g.walkers.rnd=()=>.9;g.bus.place(c.s-34);g.bus.v=9;g.i=stops.findIndex(q=>q.s>c.s)
  g.walkers.people=[{c,s:c.s,look:1,dir:-1,off:c.near+.7,state:'waiting',t:0,fair:true,speed:1.3}];while(g.bus.s<c.s+10&&g.time<40)g.step(dt,{...idle,gas:brake&&g.walkers.ahead(g.bus.s)!=null?0:g.bus.v<9?.4:0,brake:brake&&g.walkers.ahead(g.bus.s)!=null?(run==='81v'?.5:.8):0});return g}
 const rude=ride(false),kind=ride(true);assert.equal(rude.faults.yield,1);assert(!kind.faults.yield);assert(kind.bus.s>=c.s+10,'the trolley never got away again')
})
check('an announcement helps when it fits, and only then',()=>{
 const fresh=(o={})=>{const g=new Shift({seed:5});g.traffic.cars=[];g.traffic.recycle=()=>{};g.bus.place(run==='63t'||run==='44t'?O+1000:O+706);g.mood=60;g.random=()=>.9;return Object.assign(g,o)},wait=(g,s)=>{let r=null;for(let i=0;i<s*60;i++){g.time+=dt;r??=listen(g)}return r}
 {const g=fresh();g.due=g.time-60;assert(fitting(g)[0]);assert(announce(g,0));assert(!announce(g,0),'one at a time');assert(g.mood>=70);assert.equal(wait(g,5),0);announce(g,0);assert(g.mood<71,'the same apology helps once')}
 {const g=fresh();g.due=g.time+90;announce(g,0);assert.equal(g.mood,60);assert.equal(wait(g,5),2);for(let k=0;k<3;k++){announce(g,0);wait(g,4)}assert(g.mood<60,'chatter annoys')}
 // A warning keeps people on their feet.
 for(const warn of [true,false]){const g=fresh();g.load=Array(20).fill(18);g.bus.v=12;if(warn)announce(g,4);for(let i=0;i<120;i++)g.step(dt,{...idle,brake:1});assert.equal(!!g.fall,!warn)}
})
check('people inside the body are known, those beside it are not',()=>{
 const b=new Trolley(O+706),at=(ahead,side)=>[b.x+Math.cos(b.h)*ahead+Math.sin(b.h)*side,b.y+Math.sin(b.h)*ahead-Math.cos(b.h)*side]
 for(const [a,s] of [[0,0],[size.base+size.front-.4,1],[-3,-1],[4,1.2]])assert(within(b,...at(a,s)));for(const [a,s] of [[size.base+size.front+.8,0],[-size.rear-.7-(b.length-size.length),0],[3,1.9],[3,-1.9]])assert(!within(b,...at(a,s)))
})
check('only a stamp on the pedals knocks people over',()=>{
 const ride=(v,input)=>{const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.recycle=()=>{};g.bus.place(run==='81v'?O+886:O+1000);g.bus.v=v;g.load=Array(20).fill(18);for(let i=0;i<150;i++)g.step(dt,{...idle,...input});return g.fall?.ahead}
 assert.equal(ride(12,{brake:1}),1);assert.equal(ride(12,{emergency:true}),1);if(run==='81v')assert.equal(ride(0,{gas:1}),buss?undefined:-1);assert.equal(ride(12,{brake:run==='81v'?.7:.55}),undefined) /* elsewhere the road slopes a little */;assert.equal(ride(0,{gas:.8}),undefined)
})
check('a red light and a collision are noticed',()=>{
 const g=new Shift();g.traffic.cars=[];const l=signals.find(l=>l.s>O+300);g.bus.place(l.s-30);while(aspect(l,g.time+2)!=='red'||run!=='81v'&&(aspect(l,g.time+1.2)!=='red'||aspect(l,g.time+5)!=='red'))g.time++;g.bus.v=12
 while(g.bus.s<l.s+2)g.step(dt,idle);assert.equal(g.faults.red,1)
 const h=new Shift();const c=h.traffic.cars.find(c=>c.path===main);h.traffic.cars=[c];h.bus.place(O+1000);h.bus.v=12;c.s=O+1025;c.k=0;c.v=0;c.slow=.01;c.away=false;h.traffic.recycle=()=>{}
 for(let i=0;i<400&&h.phase!=='crash';i++)h.step(dt,idle);assert.equal(h.phase,'crash');h.recover();assert.equal(h.phase,'drive')
})

// ---- The real timetable.
{
 const {departures,dayKind,hhmm,lightAt,next,serviceDay}=await import('./src/timetable.js')
 check('every run has its real departures, one time for each stop, never going back',()=>{
  const all=JSON.parse(readFileSync('public/soiduplaan.json','utf8'))
  // Tram 5 runs seldom: whole trips in the city's data of December 2026; the few that end at Vineeri are left out.
  const seldom={T5v:{T:40,L:31,P:31},T5t:{T:43,L:33,P:33}}
  for(const k in lines)for(const day of ['T','L','P']){const l=departures(day,k);if(numberOf(k)==='11'&&day!=='T'){assert.equal(l.length,0,k+day);continue}if(k in seldom)assert.equal(l.length,seldom[k][day],k+day);else assert(l.length>(numberOf(k)==='44'?35:['2','63'].includes(numberOf(k))?40:45),k+day);for(const d of l){assert.equal(d.stops.length,map.stops[k].length,k);for(let i=1;i<d.stops.length;i++)assert(d.stops[i]>=d.stops[i-1],k+' '+hhmm(d.at));assert(d.stops.at(-1)>15&&d.stops.at(-1)<(['40','42'].includes(numberOf(k))?61:['5','16','36'].includes(numberOf(k))?60:45))}}
  assert.equal(dayKind(new Date(2026,11,17)),'T');assert.equal(dayKind(new Date(2026,11,19)),'L');assert.equal(dayKind(new Date(2026,11,24)),'P')
  assert.equal(next(departures('T'),0).at,departures('T')[0].at);assert.equal(next(departures('T'),1e4).at,departures('T')[0].at)
  const w=new Date(2026,11,17),s=new Date(2026,5,21);assert.equal(lightAt(720,w),'paev');assert.equal(lightAt(1200,w),'oo');assert.equal(lightAt(1260,s),'paev')
 })
 check('a line that rests today offers its next working day',()=>{
  const on=(k,...d)=>{const {day,date,ahead}=serviceDay(k,new Date(...d));return [day,date.getDate(),ahead].join()}
  assert.equal(on('11v',2026,11,23,22),'T,23,0');assert.equal(on('11v',2026,11,24,9),'T,28,4');assert.equal(on('11t',2026,11,19),'T,21,2');assert.equal(on('11t',2026,11,31,23),'T,31,0');assert.equal(on('11v',2027,0,1),'T,4,3')
  assert.equal(on('81v',2026,11,24,9),'P,24,0');assert.equal(on('63t',2026,11,19),'L,19,0')
 })
 check('a run by the real timetable keeps its times and never leaves early',()=>{
  for(const trip of [next(departures('T'),480),numberOf(run)==='11'?next(departures('T'),1080):next(departures('P'),1200)]){
   const g=new Shift({seed:11,trip}),gone=[];while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){const i=g.i;g.step(1/30,autopilot(g));for(const e of g.events.splice(0))if(e.type==='close'&&!g.elsewhere)gone.push(g.clock/60-(trip.at+trip.stops[i]))}
   assert.equal(g.phase,'over');assert(!g.faults.early);console.log('    '+hhmm(trip.at)+' '+trip.stops.at(-1)+' min, leaves '+gone.slice(0,-1).map(v=>v.toFixed(1)).join(' ')+', '+g.score+' points')
   assert(Math.min(...gone.slice(0,-1))>-.6);assert(Math.max(...gone)<(numberOf(run)==='5'?12:9))
  }
 })
}
{
 const {stranded}=await import('./src/tow.js')
 if(old)check('help also comes while the poles still point at the sky',()=>{
 const g=new Shift({seed:3}),b=g.bus;g.step(1/30,idle);const s=b.s;b.x+=Math.cos(b.h+Math.PI/2)*9;b.y+=Math.sin(b.h+Math.PI/2)*9;b.locate()
 for(let i=0;i<30&&b.poles!=='off';i++)g.step(1/30,idle);assert.equal(b.poles,'off');b.v=0;g.step(1/30,idle);assert(stranded(g));g.callHelp();assert(g.tow)
 let n=0;while(g.tow?.stage!=='leave'&&n++<30*200)g.step(1/30,idle);assert(n<30*150,'takes too long');assert.equal(b.poles,'down');assert(b.underWire&&Math.abs(b.reach)<1.9)
})
poles('a tow truck brings a stranded trolley back under its wire',()=>{
  const at=stops.length-4
  for(const [off,turn] of [[9,.5],[-12,2.6],[22,3.1]]){
   const g=new Shift({seed:4}),b=g.bus;for(let i=0;i<60;i++)g.step(1/30,autopilot(g))
   const s=wire.from>0?Math.max(stops[at].s+60,wire.from+300):stops[4].s+60;assert(wireAt(s),'there is no wire here to be brought under');b.place(s);g.i=stops.findIndex(t=>t.s>s);const [x,y]=main.at(s,off);b.h=main.heading(s)+turn;b.x=x;b.y=y;b.h2=b.h;b.locate();b.poles='down';b.lift=0;b.charge=0
   assert(stranded(g));g.load=Array(12).fill(g.last);g.callHelp();g.callHelp();let n=0;while(g.tow?.stage!=='leave'&&n++<30*200)g.step(1/30,idle)
   assert(n<30*150,'takes too long');assert.equal(g.aboard,0);assert.equal(g.faults.tow,1);assert(b.underWire&&Math.abs(b.reach)<1.9,'reach '+b.reach);g.togglePoles()
   const from=b.s;for(let i=0;i<30*75&&g.phase==='drive';i++)g.step(1/30,autopilot(g));assert(b.live);assert(b.s>from+60,'drives on');assert.equal(g.faults.missed,0)
  }
 })
 // Lines 72, 84 and 85 have a stretch without a wire. Help comes there too, right after the wire has ended and near the end of the line,
 // and what it leaves in the battery has to last to the next wire.
 const gap=old?-1:wire.runs.findIndex((r,i)=>i&&r[0]-wire.runs[i-1][1]>150)
 if(gap>0)poles('a tow truck where there is no wire leaves enough charge to reach it',()=>{
  const [from,to]=[wire.runs[gap-1][1],wire.runs[gap][0]],late=stops.at(-4).s+60
  for(const s of [from+40,...late>from&&late<to?[late]:[]])for(const [off,turn] of [[9,.5],[-12,2.6],[22,3.1]]){
   const g=new Shift({seed:4}),b=g.bus;b.place(s);g.i=stops.findIndex(t=>t.s>s);const [x,y]=main.at(s,off);b.h=main.heading(s)+turn;b.x=x;b.y=y;b.h2=b.h;b.locate();b.poles='down';b.lift=0;b.charge=0
   assert(stranded(g));g.callHelp();let n=0;while(g.tow?.stage!=='leave'&&n++<30*200)g.step(1/30,idle)
   assert(n<30*150,'takes too long');assert(Math.abs(b.reach)<1.9,'reach '+b.reach);assert.equal(b.charge,25)
   for(let i=0;i<30*900&&g.phase==='drive'&&!b.live;i++)g.step(1/30,autopilot(g));assert(b.live&&b.s>=to,'the wire is reached');assert(b.charge>5);assert.equal(g.faults.missed,0)
  }
 })
}
const byways=await import('./src/byways.js')
// From here on the surroundings are known, and with them walls and side streets.
const {setCity,town}=await import('./src/road.js');setCity(JSON.parse(readFileSync('public/linn'+town+'.json','utf8')))
check('an ordinary ride never leaves the line or meets a wall',()=>{
 for(const seed of [5,17]){const g=new Shift({seed}),odd=[];while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){g.step(1/30,autopilot(g));for(const e of g.events.splice(0))if(/^(away|back|wall|tree|edge|oneway)$/.test(e.type))odd.push(e.type+'@'+Math.round(g.bus.s))}assert.equal(g.phase,'over');assert.equal(odd.length,0,odd.join())}
})
if(!old)check('off the line the timetable waits, and the ride goes on once back',()=>{
 const {lanes}=byways,g=new Shift({seed:3}),b=g.bus,l=lanes.filter(l=>l.name&&l.length>60).sort((a,c)=>c.length-a.length).find(l=>{const q=main.project(...l.at(30));return Math.abs(q.off)>40&&q.s>200&&q.s<main.length-200})
 const [x,y]=l.at(20,l.keep);Object.assign(b,{x,y,h:l.heading(20),v:0,free:{lane:l}});b.h2=b.h;b.locate();const left=g.due-g.time,i=g.i;for(let k=0;k<240;k++)g.step(dt,{gas:b.v<4?.5:0,brake:0,turn:0,pull:0})
 assert(g.away&&b.v>(run!=='81v'?1:kit.power==='diesel'&&kit.hitch?1.7:2));assert(Math.abs(g.due-g.time-left)<.1);assert.equal(g.i,i)
 const s=1000;b.place(s);b.free={lane:l};b.v=3;g.events.length=0;for(let k=0;k<30;k++)g.step(dt,idle);assert(!g.away);assert(g.events.some(e=>e.type==='back'));assert(g.left>-5)
})
// ---- A bus: no wire, a gearbox, and another kind of patience.
{
 const {machines,pickMachine,choices,store,numberOf,wayOf}=await import('./src/masinad.js')
 check('each kind of line has its own vehicles and its own memory of the last one',()=>{
  const g=saved=>({localStorage:{getItem:k=>saved[k]??null}})
  assert.equal(pickMachine('81v',g({})),'12');assert.equal(pickMachine('24t',g({})),'s18');assert.equal(pickMachine('11v',g({})),'s12');assert.equal(pickMachine('73v',g({})),'s12');assert.equal(pickMachine('40v',g({})),'s18');assert.equal(pickMachine('34v',g({})),'s12');assert.equal(pickMachine('10v',g({})),'s12');assert.equal(pickMachine('42v',g({})),'s18');assert.equal(pickMachine('44v',g({})),'s12');assert.equal(pickMachine('11t',g({'buss-masin':'i280'})),'i280')
  const both={'troll-masin':'14','buss-masin':'s12'};assert.equal(pickMachine('72t',g(both)),'14');assert.equal(pickMachine('24v',g(both)),'s12')
  assert.equal(pickMachine('24v',g({'troll-masin':'99'})),'s18');assert.equal(pickMachine('85v',g({'troll-masin':'s18'})),'12')
  assert.equal(pickMachine('81v',{location:{hostname:'tallinn.cofoundergame.com',search:'?masin=s18'},...g({})}),'12')
  for(const k of ['12','18','14','9','99'])assert.equal(pickMachine('83v',g({'troll-masin':k})),k)
  assert.equal(store('5v'),'buss-masin');assert.equal(numberOf('24Av')+wayOf('24Av'),'24Av');assert.equal(numberOf('5t'),'5')
  for(const run of ['81v','24v'])for(const k of choices(run)){const m=machines[k];assert(existsSync('public/'+m.model.split('?')[0]),m.model);assert(Math.abs(m.size.length-m.size.front-m.size.base-m.size.rear)<1e-9,k);if(m.hitch)assert(Math.abs(m.hitch.at+m.hitch.base-m.hitch.shift-m.axles[m.train?0:1]-(m.train?m.size.base:0))<.011,k)}
 })
}
if(buss){
 const long=!!kit.hitch,diesel=kit.power==='diesel'
 if(!diesel){
 check('a bus pulls away slower than a trolley, after a moment and without a jerk',()=>{
  const b=new Trolley(LEVEL);let t=0,most=0,first=0,gears=[];while(b.v<50/3.6&&t<60){b.step(dt,{...idle,gas:1});t+=dt;most=Math.max(most,b.a);if(!first&&b.a>.1)first=t;if(gears.at(-1)!==b.box.gear)gears.push(b.box.gear)}
  console.log('    50 km/h in '+t.toFixed(1)+' s, most '+most.toFixed(2)+' m/s², answers in '+first.toFixed(2)+' s, gears '+gears.join(' '));assert(t>12&&t<20);assert(most>1.3&&most<1.65);assert(first>.15&&first<.45);assert.deepEqual(gears,[1,2,3])
  // No gear is changed back and forth while the foot keeps the speed even.
  let n=0,was=b.box.gear;for(let i=0;i<60*60;i++){b.step(dt,{...idle,gas:b.v<13?.7:0,brake:b.v>13.8?.2:0});if(b.box.gear!==was){n++;was=b.box.gear}}assert(n<4,n+' shifts at a steady speed')
 })
 check('the retarder brakes first, the wheels brake at a walk',()=>{
  const b=new Trolley(LEVEL);b.v=13;let fast=null,low=null;while(b.v>0){b.step(dt,{...idle,brake:.45});if(b.v<9&&!fast)fast=[b.box.retard,b.box.friction];if(b.v<1.8&&!low)low=[b.box.retard,b.box.friction]}
  assert(fast[0]>fast[1]*3,fast.join());assert(low[1]>low[0]*3,low.join());assert.equal(b.box.gear,1)
 })
 check('it creeps when the brake is let go, and holds on any slope while it is on',()=>{
  const b=new Trolley(LEVEL);b.step(dt,{...idle,gas:.3});for(let i=0;i<240;i++)b.step(dt,{...idle,brake:.3});assert.equal(b.v,0);for(let i=0;i<60*8;i++)b.step(dt,idle);assert(b.v*3.6>4&&b.v*3.6<6,'creeps at '+(b.v*3.6).toFixed(1))
  for(let i=0;i<240;i++)b.step(dt,{...idle,brake:.3});assert.equal(b.v,0)
  let steep=[0,0],at=[0,0];for(let s=20;s<main.length-40;s++){const c=new Trolley(s);c.step(1e-6,idle);for(const [i,k] of [[0,1],[1,-1]])if(c.grade*k>steep[i]){steep[i]=c.grade*k;at[i]=s}}
  for(const s of at){const c=new Trolley(s),{x,y}=c;c.box.held=false;for(let i=0;i<600;i++)c.step(dt,{...idle,brake:.15});assert(c.v===0&&Math.hypot(c.x-x,c.y-y)<.001,'slips at '+s)}
  console.log('    creeps at 5 km/h, holds on '+steep.map(v=>(v*100).toFixed(1)+' %').join(' up and ')+' down')
 })
 }else{
 check('an old diesel: slow, a gap in the pull at each of its gears, no retarder',()=>{
  const b=new Trolley(LEVEL);let t=0,most=0,first=0,gears=[],gaps=0,gap=0,turns=0;while(b.v<50/3.6&&t<60){b.step(dt,{...idle,gas:1});t+=dt;most=Math.max(most,b.a);turns=Math.max(turns,b.box.rpm);if(!first&&b.a>.1)first=t;if(gears.at(-1)!==b.box.gear)gears.push(b.box.gear);if(t>1){if(b.a<.02)gap+=dt;else{if(gap>.3&&gap<1.1)gaps++;gap=0}}}
  console.log('    50 km/h in '+t.toFixed(1)+' s, most '+most.toFixed(2)+' m/s², answers in '+first.toFixed(2)+' s, gears '+gears.join(' '))
  // 141 kW: about 9 W/kg in the long one and 13 in the short one, and four seconds without any pull.
  assert(long?t>19&&t<27:t>14&&t<22,t+' s');assert(most>kit.launch*.85&&most<=kit.launch);assert.deepEqual(gears.filter(g=>g),[1,2,3,4,5]);assert(gaps>=4,gaps+' gaps');assert(turns<=2150)
  let n=0,was=b.box.gear;for(let i=0;i<60*60;i++){b.step(dt,{...idle,gas:b.v<13?.7:0,brake:b.v>13.8?.2:0});if(b.box.gear!==was){n++;was=b.box.gear}}assert(n<4,n+' shifts at a steady speed')
  let top=0;for(let i=0;i<60*120;i++){b.step(dt,{...idle,gas:1});top=Math.max(top,b.v)}assert(top*3.6>60&&top*3.6<72,'top speed '+top*3.6)
 })
 check('the flap in the exhaust helps a little, the air brakes do the work',()=>{
  const b=new Trolley(LEVEL);b.v=9;for(let i=0;i<240;i++)b.step(dt,{...idle,gas:.6});let flap=0,least=9;const air=b.box.air;while(b.v>0){b.step(dt,{...idle,brake:.45});flap=Math.max(flap,b.box.retard);if(b.v>1&&b.v<8)least=Math.min(least,b.box.friction)}
  assert(flap>.15&&flap<.8,flap);assert(least>.2);assert(b.box.air<air);assert.equal(b.box.lever,0);for(let i=0;i<60;i++)b.step(dt,idle);assert.equal(b.box.gear,0)
 })
 check('it stays where it is stopped, also on a slope',()=>{
  let steep=[0,0],at=[0,0];for(let s=20;s<main.length-40;s++){const c=new Trolley(s);c.step(1e-6,idle);for(const [i,k] of [[0,1],[1,-1]])if(c.grade*k>steep[i]){steep[i]=c.grade*k;at[i]=s}}
  for(const s of [O+1000,...at]){const c=new Trolley(s);for(let i=0;i<120;i++)c.step(dt,{...idle,gas:run==='81v'?.7:1});assert(c.v>.5,'pulls away at '+s);for(let i=0;i<400;i++)c.step(dt,{...idle,brake:run==='81v'?.4:.6});assert.equal(c.v,0);const x=c.odo;for(let i=0;i<600;i++)c.step(dt,idle);assert.equal(c.odo,x,'moves at '+s)}
 })
 if(long)check('the last axle steers against the bend, and the tail cuts in less',()=>{
  const inside=k=>{const was=hitch.steer;hitch.steer=k;const b=new Trolley(O+1000);b.assist=false;b.free={off:0};b.locate=()=>{};b.x+=5e4;b.v=4;let most=0;const c=[];for(let i=0;i<60*24;i++){b.step(dt,{...idle,gas:b.v<4?.4:0,turn:.6});c.push(b.point(size.front+size.base));most=Math.max(most,Math.abs(b.bend))}
   // Far out of town, where nothing is in the way. The circle of the last axle against that of the driven one, once both have settled.
   const mid=c.slice(-900).reduce((a,p)=>[a[0]+p[0]/900,a[1]+p[1]/900],[0,0]),R=p=>Math.hypot(p[0]-mid[0],p[1]-mid[1]);hitch.steer=was;return [R(c.at(-1))-R(b.point(hitch.at+hitch.base)),most]}
  const [rigid,b0]=inside(0),[led,b1]=inside(hitch.steer);console.log('    runs '+rigid.toFixed(2)+' m further in with a rigid axle, '+led.toFixed(2)+' m with this one');assert(led<rigid*.6);assert(led>-.6);assert(b1<b0)
 })
 }
 check(diesel?'nothing moves it with the doors open, and it never kneels':'nothing moves it with the doors open, and it kneels at a stop only',()=>{
  for(const stop of [true,false]){
   const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.recycle=()=>{};g.i=3;g.bus.place(stops[3].s-(stop?0:300));g.bus.box.held=false;g.toggleDoors();const s=g.bus.s,seen=[];let low=0
   for(let i=0;i<60*4;i++){g.step(dt,{...idle,gas:1});low=Math.max(low,g.kneel||0);seen.push(...g.events.splice(0).map(e=>e.type))}
   assert.equal(g.bus.v,0);assert(Math.abs(g.bus.s-s)<.01);assert.equal(low,stop&&!diesel?1:0);assert.equal(seen.includes('kneel'),stop&&!diesel)
   for(let i=0;i<60*60&&g.doors!=='closed';i++){if(g.doors==='open'&&g.board<=0&&g.runner?.state!=='coming')g.toggleDoors();g.step(dt,idle)}
   for(let i=0;i<60*3;i++)g.step(dt,idle);assert(!g.kneel);assert(g.bus.v===0,'waits for the pedal');for(let i=0;i<60*5;i++)g.step(dt,{...idle,gas:.6});assert(g.bus.v>1.5)
  }
 })
 check('no word of poles, wire or battery, and P does nothing',()=>{
  const seen=new Set(),g=new Shift({seed:12});let n=0;while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){if(n++%400===0)g.togglePoles();g.step(1/30,autopilot(g));for(const e of g.events.splice(0))seen.add(e.type)}
  assert.equal(g.phase,'over');for(const e of seen)assert(!/^(raising|lowering|live|stowed|dewired|pole-|tow)/.test(e),e);assert.equal(g.bus.poles,'none');assert(!g.bus.live)
  const V=JSON.parse(readFileSync('src/voices.json','utf8')),used=new Set();for(let k=0;k<400;k++)for(const [kind,i] of pick({i:k%18,stop:stops[k%18],kind:'kuiv',aboard:30,left:200,bus:{live:false,v:5,s:100}},used)||[])assert(!/troll|sarv/i.test(V[kind].find(v=>v[0]===i)[1]),V[kind].find(v=>v[0]===i)[1])
 })
 const {stranded}=await import('./src/tow.js')
 check('help comes only when it is stuck fast',()=>{
  const g=new Shift({seed:4}),b=g.bus;b.place(stops[4].s+60);b.charge=0;g.i=5;assert(!stranded(g));g.callHelp();assert(!g.tow);assert(g.events.some(e=>e.type==='tow-no'))
  const [x,y]=main.at(b.s,9);b.x=x;b.y=y;b.h+=.5;b.h2=b.h;b.locate();b.jam={x:b.x,y:b.y,on:1,back:1};assert(stranded(g));g.load=Array(12).fill(g.last);g.callHelp();let n=0;while(g.tow?.stage!=='leave'&&n++<30*200)g.step(1/30,idle)
  assert(n<30*150,'takes too long');assert.equal(g.aboard,0);assert(b.gap>-.2&&b.gap<3,'gap '+b.gap);const from=b.s;for(let i=0;i<30*75&&g.phase==='drive';i++)g.step(1/30,autopilot(g));assert(b.s>from+60,'drives on')
 })
 check(long?'four doors, as long as it should be':'three doors, as long as it should be',()=>{const b=new Trolley(O+1000);assert(Math.abs(b.length-{s18:18,s12:12,i280:16.5,i260:11}[machine])<1e-9,b.length);assert.equal(kit.doorway.length,long?4:3)})
}
{
 const {kindAt,banned}=await import('./src/riders.js'),{ways}=await import('./src/road.js')
 // How deep a bicycle stands in a box of something else: less than nothing is a gap.
 const depth=(p,q)=>{const dx=p.at[0]-q.at[0],dy=p.at[1]-q.at[1],t=Math.abs(Math.cos(p.h-q.h)),w=Math.abs(Math.sin(p.h-q.h)),on=(h,a,b)=>a+b-Math.abs(dx*Math.cos(h)+dy*Math.sin(h));return Math.min(on(q.h,q.half,.85*t+.3*w),on(q.h+Math.PI/2,q.wide,.3*t+.85*w),on(p.h,.85,q.half*t+q.wide*w),on(p.h+Math.PI/2,.3,q.wide*t+q.half*w))}
 check('cycle lanes lie beside the traffic, not in it, and not in front of a stop',()=>{
  for(const p of [main,opp])for(const [a,b,w] of ways(p).rada){assert(b>a&&w>=1&&w<=2.5,[a,b,w]+'');for(let s=a+12;s<b-12;s+=5)assert(p.edge(s)>p.halfAt(s)+.5,'no room at '+s);if(p===main)for(const t of stops)assert(b<t.s-10||a>t.s,'lane in the stop at '+t.s)}
 })
 check('grown-ups ride on a track, a lane or the roadway with the traffic, and nobody drives through them',()=>{
  let seen=0,bad=0,wrong=0,shut=0,cut=0,through=[],kinds=new Set(),stood=new Set()
  for(const seed of [3,8]){const g=new Shift({seed});let n=0
   while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){g.step(1/30,autopilot(g));g.events.length=0;if(n++%3)continue
    for(const r of g.riders.list){if(r.away)continue;seen++;const p=g.riders.pose(r);if(r.way)continue
     // On a track or in a lane nobody stays for good, not even at a long red light.
     if(r.done||r.side<.35||!r.spot||Math.hypot(p.at[0]-r.spot[0],p.at[1]-r.spot[1])>3){r.spot=p.at;r.since=g.time}else if(g.time-r.since>120)stood.add((r.path===main?'main ':'opp ')+Math.round(r.s))
     const kind=kindAt(r.path,r.s),nigh=[...Array(13)].some((_,i)=>kindAt(r.path,r.s+(i-6)*8));kinds.add(kind||'road')
     // Pushing the bicycle one may stand on the pavement; riding only where a track begins or ends.
     if(!r.foot&&!kind&&!nigh&&r.v>.5&&r.side>.35)bad++
     if(!r.foot&&!kind&&!nigh&&r.dir<0)wrong++
     if(!r.foot&&!kind&&r.side<0&&banned(r.path,r.s)&&!banned(r.path,r.s-60)&&banned(r.path,r.s-8))shut++
     for(const q of g.traffic.boxes(...p.at,14))if(q.of!==r&&!q.of.bike){const d=depth(p,q);if(q.of===g.bus?d>.05:d>.3)through.push((q.of===g.bus?'bus ':'car ')+[r.path===main?'main':'opp',Math.round(r.s),d.toFixed(2)]);cut=Math.max(cut,d)}
    }}
   assert.equal(g.phase,'over','seed '+seed)}
  assert(seen>500,'hardly anybody: '+seen);assert(kinds.has('road'),[...kinds]+'');assert(bad<30,'on the pavement '+bad);assert.equal(wrong,0,'against the traffic');assert.equal(shut,0,'where it is forbidden');assert.deepEqual(through,[]);assert.deepEqual([...stood],[],'stand for minutes')
 })
 // Riders wait beside the street before rails that run slantwise, where along the street the tram is already crossing.
 const level=shared?[]:tracks.flatMap(({way,meets})=>meets.filter(m=>m.path&&kindAt(m.path,m.lo-1)==='tee').map(m=>({way,m})))
 if(level.length)check('a tram and the cyclists at its rails do not wait for each other',()=>{
  for(const {way,m} of level){
   const g=new Shift({seed:3}),t=g.traffic.trams.list.find(t=>t.way===way),R=g.riders.list,rest={away:true,rest:1e9};g.bus.place(Math.max(60,main.project(...way.at(m.from)).s-150))
   // Without any car at all nobody would ride.
   g.traffic.cars.length=1;g.traffic.cars[0].away=true;g.traffic.recycle=()=>{};for(const o of [...g.traffic.trams.list,...R])Object.assign(o,rest)
   for(let i=0;i<3;i++)Object.assign(R[i],{path:m.path,s:m.lo-12-i*4,dir:1,side:2,v:4,pace:5,away:false,way:null,exit:null,foot:null,done:false,base:null,round:null,held:0,behind:0,stay:0,wait:0,stuck:0,shun:null,life:1e4})
   Object.assign(t,{away:false,s:m.from-22,v:5,wait:0,sure:null,zone:[],claims:[],going:[],first:false})
   const over=()=>t.away||t.s>m.to+t.length,on=()=>R.slice(0,3).every(r=>r.away||r.way||r.done||r.s>m.hi+12),at=[]
   for(let i=0;i<30*150&&!(over()&&on());i++){g.step(1/30,{gas:0,brake:1,turn:0});g.events.length=0;if(over())at[0]??=i/30}
   assert(at[0]<60,'the tram stands at '+Math.round(m.lo));assert(on(),'the riders stay at '+Math.round(m.lo)+': '+R.slice(0,3).map(r=>Math.round(r.s)))}
 })
 // A car that turns in there would wait behind them on the rails, and the tram for the car (line 24, s 7627).
 if(level.length)check('nobody waits for a tram in the mouth of a side street',()=>{
  const bad=[];let n=0
  for(const {way,m} of level){
   const p=m.path,mouth=[2,4,6].some(d=>p.cross[Math.round(m.lo)-d])&&![24,26,28,30,32].some(d=>p.cross[Math.round(m.lo)-d]);if(!mouth)continue
   const g=new Shift({seed:3}),t=g.traffic.trams.list.find(t=>t.way===way),r=g.riders.list[0];g.bus.place(Math.max(60,main.project(...way.at(m.from)).s-150));g.traffic.cars.length=1;g.traffic.cars[0].away=true;g.traffic.recycle=()=>{};for(const o of [...g.traffic.trams.list,...g.riders.list])Object.assign(o,{away:true,rest:1e9})
   Object.assign(r,{path:p,s:m.lo-32,dir:1,side:2,v:4,pace:5,away:false,way:null,exit:null,foot:null,done:false,base:null,round:null,held:0,behind:0,stay:0,wait:0,stuck:0,shun:null,life:1e4});if(kindAt(p,r.s)!=='tee')continue
   Object.assign(t,{away:false,s:m.from-4,v:1,wait:0,sure:null,zone:[],claims:[],going:[],first:false});n++
   for(let i=0;i<30*20;i++){t.s=m.from-4;t.v=1;g.step(1/30,{gas:0,brake:1,turn:0});g.events.length=0}
   if(!r.away&&!r.way&&r.v<.3&&r.s<m.lo&&p.cross[Math.round(r.s)])bad.push((p===main?'main ':'opp ')+Math.round(r.s))}
  console.log('    '+n+' places');assert.deepEqual(bad,[],'in the mouth')
 })
 // Somebody whose ride ended in the mouth of a side street stood there for good, and the cars that turned in and the bus behind them with him (line 2, s 1765).
 const mouths=branches.filter(b=>b.kind==='off'&&b.side>0&&b.k===0&&b.s>200&&b.s<b.path.length-200);if(mouths.length)check('whoever has got off does not stay where cars turn into a side street',()=>{
  const bad=[]
  for(const b of mouths){
   let at=null;for(let d=0;d<30&&at==null;d++){const q=b.path.project(...b.way.at(d));if(q.off-b.path.halfAt(q.s)>2.2)at=q.s}
   if(at==null)continue
   const g=new Shift({seed:3}),r=g.riders.list[0];g.bus.place(Math.max(60,b.at-120));g.traffic.cars.length=1;g.traffic.cars[0].away=true;g.traffic.recycle=()=>{};for(const o of [...g.traffic.trams.list,...g.riders.list])Object.assign(o,{away:true,rest:1e9})
   Object.assign(r,{path:b.path,s:at,dir:1,side:.85,v:0,away:false,way:null,exit:null,foot:'end',done:true,base:null,room:null,walk:null,round:null,held:0,stay:0,wait:0,stuck:0})
   // Only the riders move on: near the terminus the shift itself would be over.
   g.step(1/30,{gas:0,brake:1,turn:0});for(let i=0;i<30*45;i++)g.riders.step(1/30,g)
   const [x,y]=g.riders.pose(r).at;let near=99;for(let d=0;d<45&&d<b.way.length;d++){const [u,v]=b.way.at(d);near=Math.min(near,Math.hypot(u-x,v-y))}
   // A car turning in goes by at 1.4 m from the box around a bicycle.
   if(!r.away&&near<1.8)bad.push((b.path===main?'main ':'opp ')+Math.round(at)+': '+near.toFixed(1))
   // Nor right beside a painted lane, where the next rider would stop behind them.
   if(!r.away&&kindAt(b.path,r.s)==='rada'&&r.side<1.4)bad.push((b.path===main?'main ':'opp ')+Math.round(at)+': beside the lane at '+Math.round(r.s)+', '+r.side.toFixed(1))}
  console.log('    '+mouths.length+' side streets');assert.deepEqual(bad,[],'in the way')
 })
 if(map.streets==null&&[main,opp].some(p=>[...Array(Math.floor(p.length))].some((_,s)=>p.nameAt(s)==='Laagna tee')))check('nobody on a bicycle in the cutting of Laagna tee',()=>{
  for(const p of [main,opp]){const at=[...Array(Math.floor(p.length)).keys()].filter(s=>p.nameAt(s)==='Laagna tee');if(at.length<900)continue;for(let s=at[0];s<=at.at(-1);s+=5)assert(banned(p,s)&&kindAt(p,s)!=='rada'&&kindAt(p,s)!=='tee','open at '+s)}
 })
 const gate=signals.find(l=>l.rail);if(gate)check('riders wait at the barriers of the railway and get clear of the rails',()=>{
  const g=new Shift({seed:3}),b=g.bus,r=g.riders.list[0];b.place(gate.s-90)
  for(const o of g.riders.list)o.away=true,o.rest=1e9
  const ride=(phase,secs,from=40)=>{g.time=2*gate.cycle-gate.shift+phase;Object.assign(r,{path:main,s:gate.s-from,dir:1,side:-.5,v:4,pace:5,away:false,way:null,exit:null,foot:null,done:false,base:null,round:null,held:0,behind:0,stay:0,wait:0,stuck:0,shun:null,life:900});for(let i=0;i<30*secs;i++){g.step(1/30,{gas:0,brake:1,turn:0});g.events.length=0}return r}
  ride(gate.green+4,40);assert(!r.away&&r.s<gate.s+.5&&r.s>gate.s-6,'did not wait: '+(r.s-gate.s).toFixed(1))
  // Over the line in the very last moment: beyond the rails before the train, 33 s after the lights change.
  ride(gate.green-1,33,5);assert(r.away||r.way||r.s>gate.end+30,'still on the rails: '+(r.s-gate.end).toFixed(1))
 })
 check('fewer riders in the rain, hardly any in snow',()=>{const n=w=>new Shift({seed:3,weather:w}).riders.list.length;assert(n('kuiv')>n('vihm')&&n('vihm')>n('lumi')&&n('lumi')<=1)})
 check('riding into a cyclist counts',()=>{
  // The gas stays down: the driver does nothing about the one in front.
  // Not every ride meets one in its own lane: the first that does.
  let g,b,r=null
  for(const seed of [4,5,6,7,8]){g=new Shift({seed});b=g.bus;let n=0
   while(!r&&g.time<LONG&&g.phase!=='over'){g.step(1/30,autopilot(g));g.events.length=0;r=n++%15||b.v<6?null:g.riders.list.find(q=>!q.away&&q.path===main&&q.dir>0&&!q.foot&&!q.way&&q.s-b.s>12&&q.s-b.s<30&&q.side<0)}
   if(r)break}
  assert(r,'nobody met');const points=g.score,at=g.time;r.s=b.s+3;r.side=guide(b.s)+b.off-main.halfAt(b.s)-guide(b.s);r.v=0
  let hit=false;for(let i=0;i<60&&!hit;i++){g.step(1/30,{gas:.4,brake:0,turn:0});hit=g.events.some(e=>e.type==='person')}
  assert(hit,'nothing happened at '+at);assert(g.score<points)
 })
}
{
 const r=await import('./src/road.js'),{hill,street,slopes}=await import('./src/plats.js'),{lanes,project}=await import('./src/byways.js')
 r.setCity(JSON.parse(readFileSync('public/linn'+(r.town||'')+'.json')))
 if(r.uphill)check('nothing stands in the streets of the hill',()=>{
  const slope=JSON.parse(readFileSync('public/toompea/toompea.json')).trees,trees=[...r.city.trees,...slopes(Array.from({length:slope.length/2},(_,i)=>[slope[i*2],slope[i*2+1]]))]
  assert.deepEqual(trees.filter(([x,y])=>street(x,y)).map(t=>t.slice(0,2)),[])
  const mine=lanes.filter(l=>{const [x,y]=l.at(l.length/2);return x>915&&x<1240&&y>100&&y<600&&street(x,y)});assert(mine.length>20)
  // Kohtu is pinched by a house corner for a few metres, and streets end a step short of each other.
  for(const l of mine){let off=0;for(let s=0;s<l.length;s++){const [x,y]=l.at(s,l.keep);off+=!r.paved(x,y);for(const q of [...hill.lamps,...hill.bollards,...hill.bins,...hill.benches,...hill.signs])assert(Math.hypot(q[0]-x,q[1]-y)>1.5,l.name+' blocked at '+q)}assert(off<=Math.max(2,l.length*.08),l.name+' off the road for '+off+' m')}
 })
}
