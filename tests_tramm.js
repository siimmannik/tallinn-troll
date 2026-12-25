// The checks for a tram line; tests.js hands over to them: LIIN=T3v node tests.js, with MASIN=kt4 for the old tram
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {main,opp,stops,signals,aspect,map,run,line,machine,kit,oppCrossed,crossed,clamp,street,streetSignals,acrossSignals} from './src/road.js'
import {Tram,joints} from './src/tramm.js'
import {Shift,autopilot,parts,waiting} from './src/shift.js'
import {heard} from './src/calls.js'
import {pick} from './src/talk.js'
import {branches} from './src/branches.js'
import {kindOf,choices,shown,numberOf,wayOf} from './src/masinad.js'
const dt=1/60,idle={gas:0,brake:0,turn:0},LONG=3000,onRail=kit.pivots||joints,lead=onRail[0],check=(name,fn)=>{fn();console.log('ok  '+name)}
check('nobody on a tram says that this is a trolley',()=>{
 const said=JSON.parse(readFileSync(new URL('./src/voices.json',import.meta.url),'utf8')),text=([k,n])=>said[k].find(v=>v[0]===n)[1]
 for(const p of [null,...stops])for(let i=0;i<300;i++)for(const l of pick({kind:'kuiv',stop:p,bus:{live:true,v:3},left:300,aboard:30},new Set())||[])assert(!/troll|sarve/i.test(text(l)),text(l))
})
check('a tram is never taken for the bus of the same number',()=>{
 assert.equal(kindOf(run),'tramm');assert.equal(kindOf('3v'),'buss');assert.equal(shown(numberOf(run)),line.no.slice(1));assert.equal(numberOf('T3t'),'T3');assert.equal(wayOf('T3t'),'t')
 assert.deepEqual(choices(run),['caf','kt4']);assert(!choices('5v').includes('caf')&&!choices('81v').includes('caf'));assert.equal(machine,process.env.MASIN||'caf');assert.equal(line.no,numberOf(run))
})
check('map: rails without kinks, stops in order, an announcement for each',()=>{
 assert.equal(stops.length,map.stops[run].length);for(let i=1;i<stops.length;i++)assert(stops[i].s>stops[i-1].s+90)
 for(const p of [main,opp])for(let s=2;s<p.length-2;s++){assert(Math.abs(p.curvature(s))<.075,'bend at '+s);const d=Math.abs(Math.atan2(Math.sin(p.heading(s+1)-p.heading(s)),Math.cos(p.heading(s+1)-p.heading(s))));assert(d<.09,'kink at '+s)}
 // Two trams that meet never touch: the tracks lie apart, except in the shared loops at the ends.
 for(let s=300;s<main.length-300;s+=4){const q=opp.project(...main.at(s));assert(Math.abs(q.off)>2.35,'tracks too close at '+s+': '+q.off.toFixed(2))}
 stops.forEach((st,i)=>{for(const k of i===stops.length-1?['next','end']:i?['next','stop']:['stop']){const [,n]=heard(st.name,k==='end');assert(n>=0&&existsSync('public/haaled/et-'+k+'-'+n+'.mp3'),st.name+' '+k)}})
})
check('the body stays on the rails and in one piece all the way',()=>{
 const t=new Tram(60);let worst=0;while(t.s<main.length-3){t.v=8;t.step(dt,{...idle,gas:.3});if(Math.round(t.s)%3)continue
  for(const b of onRail)worst=Math.max(worst,Math.abs(main.project(...t.point(b),t.s-b>31||kit.pivots?t.s-b:null).off));for(let i=1;i<t.boxes.length;i++){const a=t.boxes[i-1],b=t.boxes[i],turn=Math.abs(Math.atan2(Math.sin(a.h-b.h),Math.cos(a.h-b.h)));assert(turn<.62,'folds '+turn.toFixed(2)+' at '+t.s.toFixed(0))}}
 assert(worst<.12,'off the rails by '+worst.toFixed(2))
})
check('speed and braking on steel, by weather',()=>{
 const level=(()=>{for(let s=300;s<main.length-600;s+=10){let ok=true;for(let d=0;d<420;d+=20)if(main.limitAt(s+d)<40)ok=false;if(ok)return s}return 1200})()
 const far=(grip,input,sand)=>{const t=new Tram(level);t.grip=grip;t.v=40/3.6;if(sand)t.sand();const s=t.s;let skid=0;while(t.v>0)skid+=t.step(dt,input).includes('skid');return [t.s-s,skid]}
 const up=new Tram(level);let n=0;while(up.v<40/3.6&&n<60){up.step(dt,{...idle,gas:1});n+=dt}assert(n>8&&n<20,'40 km/h in '+n.toFixed(1))
 const full=[7.8,5.2,4,2.6].map(g=>far(g,{...idle,brake:1})),hard=[7.8,5.2,4,2.6].map(g=>far(g,{...idle,emergency:true})[0]);console.log('    from 40 km/h: '+full.map(f=>f[0].toFixed(0)+' m').join(', ')+'; emergency '+hard.map(v=>v.toFixed(0)+' m').join(', '))
 for(let i=1;i<4;i++)assert(full[i][0]>=full[i-1][0]-.5&&hard[i]>=hard[i-1]-.5);for(let i=0;i<4;i++)assert(hard[i]<full[i][0]*.8)
 assert.equal(full[0][1],0);assert(full[3][1]>0);assert(far(2.6,{...idle,brake:1},true)[0]<full[3][0]-3,'sand helps')
 const spin=new Tram(level);spin.grip=2.6;let slipped=0;for(let i=0;i<240;i++)slipped=Math.max(slipped,(spin.step(dt,{...idle,gas:1}),spin.spin));assert(slipped>0)
 const soft=new Tram(level);soft.grip=2.6;for(let i=0;i<240;i++){soft.step(dt,{...idle,gas:soft.lightly});assert(!soft.spin)}
})
check('sand runs out, and nothing on a tram steers, reverses or raises poles',()=>{
 const g=new Shift({seed:3});g.traffic.cars=[];const said=()=>g.events.splice(0).map(e=>e.type);g.sand();assert(said().includes('sand'));g.sand();assert(said().includes('sand-on'))
 g.bus.sands=0;g.bus.sandUntil=-1;g.togglePoles();assert(said().includes('sand-empty'));g.toggleGear();assert(said().includes('gear-rail'));assert.equal(g.bus.way,1)
 const b=g.bus;b.place(1500);b.v=6;for(let i=0;i<120;i++)b.step(dt,{...idle,turn:1});assert(Math.abs(main.project(...b.point(lead)).off)<.05)
})
check('far too fast in a bend it leaves the rails, at the posted speed it does not',()=>{
 let best=0,at=0;for(let s=100;s<main.length-60;s++){const k=Math.abs(main.curvature(s));if(k>best){best=k;at=s}}
 const go=v=>{const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.trams.list=[];g.traffic.recycle=()=>{};g.bus.place(at-40);for(let i=0;i<600&&g.phase==='drive'&&g.bus.s<at+20;i++){g.bus.v=v??main.limitAt(g.bus.s)/3.6;g.step(dt,idle)}return g}
 const g=go(17);assert.equal(g.phase,'crash');assert(g.crash.car.derail);g.recover();assert.equal(g.phase,'drive');assert(g.bus.s<at);assert.equal(go().phase,'drive')
})
check('doors: only at the platform are people let on, and wider away they take longer',()=>{
 for(const [i,st] of stops.entries()){if(!i||i===stops.length-1)continue
  const g=new Shift({seed:3});g.traffic.cars=[];g.traffic.trams.list=[];g.i=i;g.load=[i,i,i+1];g.bus.place(st.s-1);const n=waiting(i);g.toggleDoors();assert(!g.elsewhere);for(let k=0;k<60*50&&g.doors!=='closed';k++){if(g.doors==='open'&&g.board<=0&&g.runner?.state!=='coming')g.toggleDoors();g.step(dt,{...idle,brake:1})}
  assert.equal(g.doors,'closed',st.name);assert.equal(g.i,i+1);assert(g.load.length>=1+n)}
 const g=new Shift({seed:3});g.traffic.cars=[];g.i=3;g.bus.place(stops[3].s-300);g.toggleDoors();assert(g.elsewhere);g.bus.v=3;const m=new Shift({seed:3});m.bus.place(stops[3].s);m.bus.v=3;m.toggleDoors();assert.equal(m.doors,'closed')
})
check('whoever turns off over the rails on snow waits clear of them',()=>{
 let tried=0;for(const b of branches){const r=Math.min(...(b.meets[0]?.rails||[]).map(r=>r.from)),at=main.project(...b.path.at(b.s)).s;if(b.kind!=='off'||!(r>4&&r<99)||at<200||at>main.length-200)continue
  const g=new Shift({seed:3,weather:'lumi'}),t=g.traffic,c=t.cars.find(c=>c.home===b.path&&c.length<5);g.bus.place(at-90);t.cars=[c];t.trams.list=[];t.trams.open=()=>false;t.recycle=()=>{}
  Object.assign(c,{away:false,spare:false,path:b.path,s:b.s-34,k:b.k,drift:0,v:10.4,haste:1.1,turn:b,branch:null})
  for(let i=1;i<30*18&&(c.turn||c.branch);i++){t.step(1/30,i/30,g.bus.shade);if(c.branch===b)assert(c.s<r-.6,'a car at the rails, '+at.toFixed(0)+' m: '+(c.s-r).toFixed(1))}tried++}
 console.log('    '+tried+' turns');assert(tried>3)
})
check('the autopilot opens the doors also when it slid a little past the stop',()=>{
 for(const by of [1.4,1.7,1.95]){const g=new Shift({seed:3,weather:'lumi'});g.traffic.cars=[];g.traffic.trams.list=[];g.i=2;g.bus.place(stops[2].s+by);for(let k=0;k<60&&g.doors==='closed';k++)g.step(dt,autopilot(g));assert.notEqual(g.doors,'closed',by+' m past it')}
})
check('no car is set down on a tram that comes the other way',()=>{
 for(const m of oppCrossed){const g=new Shift({seed:3}),t=g.traffic.trams;Object.assign(t.list[0],{away:false,s:(m.from+m.to)/2+15,v:0});assert(t.busy(m.path,(m.lo+m.hi)/2+2,4.5,g.bus.shade),'at '+m.from.toFixed(0)+' m')}
})
// The tram comes evenly and does not brake: whoever turns off over its rails, or comes out of a side street over them, has to keep clear by himself.
check('nobody who turns off or joins over the rails on snow gets in the way of a tram that does not brake',()=>{
 const bad=[];let n=0
 for(const b of branches){const r=b.meets.flatMap(m=>m.rails||[]).find(r=>r.path===main);if(!r||b.kind==='over'||b.kind==='off'&&!b.near&&b.meets[0].from<5)continue
  // In Kopli (370 m) two side streets of the map lie along our rails themselves; there is no place to wait beside them.
  if(b.kind==='on'&&Math.abs(main.project(...b.way.at(r.from-20)).off)<2.6)continue
  const hit=(r.lo+r.hi)/2;if(hit<260||hit>main.length-60)continue
  for(const back of [40,52,64,76,88]){const g=new Shift({seed:3,weather:'lumi'}),t=g.traffic,c=t.cars.find(c=>c.home&&c.length<5),v=8;let s=hit-back
   t.cars=[c];t.trams.list=[];t.recycle=()=>{};g.bus.place(s);n++
   Object.assign(c,b.kind==='off'?{path:b.path,s:Math.max(5,b.s-34-(b.near||0)),k:b.k,turn:b,branch:null,v:9}:{path:b.way,s:Math.max(5,r.from-45),k:0,branch:b,turn:null,v:7,go:-1,stuck:0,home:null},{away:false,spare:false,drift:0,haste:1})
   for(let i=1;s<hit+45&&s<main.length-3&&!c.away;i++){if(signals.some(l=>l.s>=s&&l.s<s+v*dt&&aspect(l,i*dt)!=='green'))break;s+=v*dt;Object.assign(g.bus,{s,v});g.bus.locate();t.step(dt,i*dt,g.bus.shade);if(t.hit(g.bus.shade)){if(i>1)bad.push(b.kind+' at '+hit.toFixed(0)+' m, tram '+back+' m away');break}}}}
 console.log('    '+n+' meetings');assert.deepEqual(bad,[])
})
check('the autopilot edges in among cars that stand on the rails for good, not into a queue that creeps on',()=>{
 let n=0
 for(const m of crossed){if(m.from<300||m.from>main.length-300||signals.some(l=>l.s>m.from-12&&l.s<m.from+6))continue
  const go=(v,jam)=>{const g=new Shift({seed:3}),c=g.traffic.cars.find(c=>c.home&&c.length<5);g.traffic.cars=[c];g.traffic.trams.list=[];g.bus.place(m.from-3.1);Object.assign(g.bus,{v:0,grade:0});Object.assign(g,{i:stops.findIndex(p=>p.s>m.from+40),still:25,doors:'closed'});g.traffic.boxes=()=>[]
   Object.assign(c,{path:m.path,s:m.lo+3,k:0,drift:0,branch:null,turn:null,away:false,spare:false,v,jam});return autopilot(g).gas>0}
  if(!go(0,9))continue;n++;assert(!go(.8,0),'creeping queue at '+m.from.toFixed(0)+' m')}
 console.log('    '+n+' crossings');assert(n>0)
})
check('at red nobody waits on the rails where they cut across the carriageway before the light',()=>{
 let n=0
 for(const m of [...crossed,...oppCrossed])for(const l of m.path===street?streetSignals:acrossSignals){if(!(l.s>m.lo+5&&l.s<m.hi+1.5))continue
  const g=new Shift({seed:3}),t=g.traffic,c=t.cars.find(c=>c.home===m.path&&c.length<5);t.cars=[c];t.trams.list=[];t.recycle=()=>{};t.emerge=()=>{};g.riders.list.length=0;let k=0;while(aspect(l,k)!=='red')k+=.5
  Object.assign(c,{away:false,spare:false,path:m.path,s:m.lo-45,k:0,drift:0,v:8,turn:null,branch:null,asked:null});g.bus.place(clamp(main.project(...m.path.at(m.lo)).s-250,40,main.length-40))
  for(let i=1;i<30*60&&aspect(l,k+i/30)==='red';i++){c.turn=null;t.step(1/30,k+i/30,g.bus.shade)}
  assert(c.s<m.lo,'stands at '+c.s.toFixed(0)+', the rails begin at '+m.lo.toFixed(0));n++}
 console.log('    '+n+' lights')
})
// A car that turns off came to stand nose to nose with a tram: it cannot go on, and the tram cannot either.
check('a car nose to nose with a standing tram goes back until the tram gets past',()=>{
 const bad=[];let n=0
 for(const b of branches)for(const m of b.meets)for(const r of m.rails||[])for(const ours of [true,false]){
  const rail=ours?main:opp;if(r.path!==rail||b.kind==='over'||r.lo<150||r.lo>rail.length-150)continue
  const g=new Shift({seed:3,weather:'lumi'}),t=g.traffic,c=t.cars.find(c=>c.home&&c.length<4.6),o=t.trams.list[0];t.cars=[c];t.trams.list=[o];t.recycle=()=>{};t.emerge=()=>{};g.walkers.people=[];g.riders.list.length=0;o.away=true;o.rest=1e9
  for(let s=Math.max(m.from,c.length);s<m.to;s+=1.5){Object.assign(c,{path:b.way,branch:b,s,k:0,drift:0,v:0,go:9,stuck:0,away:false,spare:false,turn:null,hold:0});t.boxed=null
   const q=t.boxes(...rail.at(r.lo),40).find(q=>q.of===c);let at=null;for(let d=r.lo-12;d<r.hi+4&&at==null;d+=.5)if(q&&Math.abs((rail.at(d)[0]-q.at[0])*Math.sin(q.h)-(rail.at(d)[1]-q.at[1])*Math.cos(q.h))<2.2&&Math.abs((rail.at(d)[0]-q.at[0])*Math.cos(q.h)+(rail.at(d)[1]-q.at[1])*Math.sin(q.h))<q.half+1.3)at=d-1.5
   if(at==null)continue
   if(ours){g.bus.place(at);g.i=stops.findIndex(p=>p.s>at+30);if(g.i<0)break}else{g.bus.place(clamp(main.project(...opp.at(at)).s-60,40,main.length-40));Object.assign(o,{away:false,s:at,v:0,wait:0,dwell:0,next:-1})}
   if(t.hit(g.bus.shade))continue
   n++;for(let i=1;i<30*150&&(ours?g.bus.s:o.s)<at+12&&!c.away;i++){if(ours){g.step(1/30,autopilot(g));if(g.phase==='crash')break}else t.step(1/30,i/30,g.bus.shade)}
   if(!c.away&&(ours?g.bus.s:o.s)<at+12)bad.push((ours?'ours':'oncoming')+' at '+at.toFixed(0)+' m, '+b.kind);break}}
 console.log('    '+n+' meetings');assert.deepEqual(bad,[])
})
// Whole runs by the autopilot. No car may be inside the tram, ever: every corner is tried, not only what the game counts as a crash.
const drive=(seed,weather='kuiv',part='koik',step=1/30)=>{
 const g=new Shift({seed,weather,part}),got={skid:0,marks:[],lost:[],worst:0,ran:0,through:0,open:0};let n=0
 while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){
  const was=g.bus.s;g.step(step,autopilot(g));for(const e of g.events.splice(0)){if(e.type==='skid')got.skid++;if(e.type==='mark')got.marks.push(e);else if(e.points)got.lost.push(e.type+'@'+Math.round(g.bus.s))}
  got.worst=Math.max(got.worst,Math.abs(main.project(...g.bus.point(lead),g.bus.s-lead).off));for(const l of signals)if(was<=l.s&&g.bus.s>l.s&&aspect(l,g.time)==='red')got.ran++
  if(n++%3===0)for(const c of g.traffic.cars){if(c.away)continue;const {at,h}=g.traffic.pose(c);if(Math.hypot(at[0]-g.bus.x,at[1]-g.bus.y)>45)continue
   for(const q of g.bus.boxes)for(const [f,r] of [[0,0],[c.length/2,0],[-c.length/2,0]]){const x=at[0]+Math.cos(h)*f-q.at[0]+Math.sin(h)*r,y=at[1]+Math.sin(h)*f-q.at[1]-Math.cos(h)*r,a=x*Math.cos(q.h)+y*Math.sin(q.h),o=x*Math.sin(q.h)-y*Math.cos(q.h);if(Math.abs(a)<q.half&&Math.abs(o)<1.1)got.through++}}
 }
 return [g,got]
}
for(const seed of [7,21,99])check('the whole line, traffic '+seed,()=>{
 const [g,w]=drive(seed,'kuiv','koik',dt),late=Math.max(...w.marks.map(m=>m.late)),gap=Math.max(...w.marks.map(m=>Math.abs(m.off??0)))
 console.log('    '+Math.round(g.time)+' s, '+Math.round(g.score)+' points, latest '+Math.round(late)+' s, furthest from the mark '+gap.toFixed(1)+' m '+w.lost.join(', '))
 assert.equal(g.phase,'over','stuck at '+Math.round(g.bus.s));assert(g.score>=85);assert.equal(g.faults.red+g.faults.crash+g.faults.missed,0);assert.equal(w.ran,0);assert.equal(w.through,0,'a car inside the tram');assert(w.worst<.05);assert.equal(w.marks.length,stops.length);assert(late<150)
})
check('other drivers keep clear of a tram that is driven well',()=>{
 const bad=[];let score=0;for(let seed=1;seed<=10;seed++){const [g,w]=drive(seed*131);score+=g.score;if(g.phase!=='over'||w.through||g.faults.red)bad.push(seed+':'+g.phase+'@'+Math.round(g.bus.s)+' '+w.through)}
 console.log('    mean score '+(score/10).toFixed(1));assert.equal(bad.length,0,bad.join(', '));assert(score/10>92)
})
for(const weather of ['vihm','lumi','lorts'])check('a careful run in '+weather,()=>{
 const bad=[];let score=0,time=0;for(let seed=1;seed<=4;seed++){const [g,w]=drive(seed*97,weather);score+=g.score;time+=g.time;if(g.phase!=='over'||w.through||g.faults.red)bad.push(seed+':'+g.phase+'@'+Math.round(g.bus.s)+' '+w.through)}
 console.log('    mean score '+(score/4).toFixed(1)+', '+Math.round(time/4)+' s');assert.equal(bad.length,0,bad.join(', '));assert(score/4>90)
})
check('passengers get on and off in every part of the line',()=>{
 for(const part of Object.keys(parts))for(let seed=1;seed<=2;seed++){const g=new Shift({seed,part});g.traffic.cars=[];g.traffic.recycle=()=>{};let on=g.aboard,sum=on
  while(g.phase!=='over'&&g.time<LONG){g.step(1/30,autopilot(g));for(const e of g.events.splice(0)){if(e.type==='flow'){on+=e.into-e.out;sum+=e.into}if(e.type==='saved'){on++;sum++}if(e.type==='depart')assert.equal(g.aboard,on)}}
  assert.equal(g.phase,'over',part);assert.equal(g.aboard,0);assert.equal(g.carried,sum)}
})
{
 const {kindAt,banned}=await import('./src/riders.js'),{street,across,ways}=await import('./src/road.js')
 const turn=(a,b)=>Math.abs(Math.sin(a-b)),depth=(p,q)=>{const dx=p.at[0]-q.at[0],dy=p.at[1]-q.at[1],t=Math.abs(Math.cos(p.h-q.h)),w=Math.abs(Math.sin(p.h-q.h)),on=(h,a,b)=>a+b-Math.abs(dx*Math.cos(h)+dy*Math.sin(h));return Math.min(on(q.h,q.half,.85*t+.3*w),on(q.h+Math.PI/2,q.wide??1.2,.3*t+.85*w),on(p.h,.85,q.half*t+(q.wide??1.2)*w),on(p.h+Math.PI/2,.3,(q.wide??1.2)*t+q.half*w))}
 check('cycle lanes lie beside the street and clear of the rails',()=>{
  let n=0;for(const p of [street,across])for(const [a,b,w] of ways(p).rada)for(let s=a+12;s<b-12;s+=4){n++;assert(p.edge(s)>p.halfAt(s)+.5);for(const l of [main,opp]){const q=l.project(...p.at(s,p.halfAt(s)+w/2));assert(q.s<1||q.s>l.length-1||Math.abs(q.off)>1.9||turn(l.heading(q.s),p.heading(s))>.45,'on the rails at '+s)}}
  assert(n>100)
 })
 check('cyclists keep off the rails, cross them at an angle and never before a tram',()=>{
  let seen=0,along=0,stood=0;const long=new Set();const hit=[],kinds=new Set()
  for(const seed of [3,8,21]){const g=new Shift({seed});let n=0
   while(g.phase!=='over'&&g.phase!=='crash'&&g.time<LONG){g.step(1/30,autopilot(g));g.events.length=0;if(n++%3)continue
    for(const r of g.riders.list){if(r.away)continue;seen++;const p=g.riders.pose(r)
     for(const q of g.traffic.boxes(...p.at,24))if(q.of!==r&&!q.of.bike){const d=depth(p,q),tram=q.of.tram;if(d>(tram?0:.3))hit.push((tram?'tram ':'car ')+[seed,r.path===street?'street':'across',Math.round(r.s),d.toFixed(2)])}
     // On a track or in a lane nobody stays for good.
     if(r.done||r.way||r.side<.35||!r.spot||Math.hypot(p.at[0]-r.spot[0],p.at[1]-r.spot[1])>3){r.spot=p.at;r.since=g.time}else if(g.time-r.since>120)long.add((r.path===street?'street ':'across ')+Math.round(r.s))
     // Nor does anybody who has got off stay standing there.
     if(r.foot&&r.stay>15&&r.v<.1)for(const l of [main,opp]){const q=l.project(...p.at);if(q.s>1&&q.s<l.length-1&&Math.abs(q.off)<1.7)stood++}
     if(r.way||r.foot||r.v<.5||r.dir<0)continue;kinds.add(kindAt(r.path,r.s)||'road')
     if(!banned(r.path,r.s))for(const l of [main,opp]){const q=l.project(...p.at);if(q.s>1&&q.s<l.length-1&&Math.abs(q.off)<.9&&turn(l.heading(q.s),p.h)<.35)along++}
    }}
   assert.equal(g.phase,'over','seed '+seed+' at '+Math.round(g.bus.s))}
  console.log('    '+seen+' looks, '+[...kinds]);assert(seen>500&&kinds.has('road')&&kinds.has('rada'),seen+' '+[...kinds]);assert.equal(along,0,'along the rails');assert.equal(stood,0,'waiting on the rails');assert.deepEqual([...long],[],'stand for minutes');assert.deepEqual(hit,[])
 })
}
