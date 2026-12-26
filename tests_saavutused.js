// The rule of the achievements on made-up rides, and what the counting in a real ride hands to it.
//  node tests_saavutused.js
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
// A browser small enough for auhinnad.js: some storage, some elements, and what it tells the app.
const box={},told=[];globalThis.addEventListener=()=>{};globalThis.localStorage={getItem:k=>box[k]??null,setItem(k,v){if(box.full)throw Error('full');box[k]=String(v)}}
const element=()=>{const e={children:[],style:{},dataset:{},hidden:false,className:'',textContent:'',setAttribute(){},append(...c){e.children.push(...c)},prepend(...c){e.children.unshift(...c)},replaceChildren(...c){e.children=c},querySelector:()=>element(),get firstChild(){return e.children[0]},get lastChild(){return e.children.at(-1)}};return e},page={}
globalThis.document={getElementById:k=>page[k]??=element(),querySelector:k=>page[k]??=element(),querySelectorAll:()=>[],createElement:element,documentElement:{}}
globalThis.dispatchEvent=e=>told.push(e.detail)
const {lines,ground}=await import('./src/road.js'),{machines}=await import('./src/masinad.js'),{list,judge,relive,clean}=await import('./src/saavutused.js'),prizes=await import('./src/auhinnad.js'),{Shift}=await import('./src/shift.js'),{setRelief}=await import('./src/relief.js'),{history}=await import('./src/log.js')
let bad=0;const check=(name,f)=>{try{f();console.log('  ok  '+name)}catch(e){bad++;console.log('FAIL  '+name+'\n      '+(e.stack||e).split('\n').slice(0,4).join('\n      '))}}
const city=prizes.city,runs=city.runs,day=864e5,noon=new Date(2026,11,1,12).getTime()
// An ordinary ride that earns nothing special: 90 points on line 81 on a dry day.
const plain={run:'81v',part:'koik',machine:'12',sky:'kuiv',when:'paev',score:90,carried:90,at:noon,over:true,served:19,of:19,km:8.3,start:720,saved:0,near:0,towed:0,poles:1,aid:true,thanked:false,ontime:false,rough:2,soaked:0,hits:0}
const go=(...rides)=>rides.reduce((s,r)=>judge(s,{...plain,...r},city).state,null),has=(id,...rides)=>id in go(...rides).got
const yes=(id,...rides)=>assert(has(id,...rides),id+' should be earned'),not=(id,...rides)=>assert(!has(id,...rides),id+' should not be earned')
const every=(k,way='v')=>runs.filter(r=>r.endsWith(way)&&k.test(r)).map(run=>({run})),trams=/^T/,trolleys=/^(72|8\d)/,buses=/^(?!T|72|8\d)/
check('the list: ids for good, texts in both languages',()=>{
 assert(list.length>=25&&list.length<=32);assert.equal(new Set(list.map(a=>a.id)).size,list.length)
 for(const a of list){assert(/^[a-z]+(_[a-z]+)*$/.test(a.id));assert(!a.ride!==!a.count,a.id);for(const l of ['et','en']){assert(a[l].length===2&&a[l][0].length<=32&&a[l][1].length<=110,a.id+' '+l);assert(/[.!]$/.test(a[l][1]),a.id)}}
})
const cases={
 first_ride:[[{part:'algus'}],[{over:false}]],
 there_and_back:[[{run:'81v'},{run:'81t'}],[{run:'81v'},{run:'83t'}],[{run:'81v'},{run:'81t',part:'kesklinn'}]],
 three_kinds:[[{run:'81v'},{run:'5v',machine:'s18'},{run:'T3v',machine:'caf',part:'tondi'}],[{run:'81v'},{run:'5v',machine:'s18'}]],
 full_marks:[[{score:100}],[{score:99}],[{score:100,part:'algus'}],[{score:100,served:18}]],
 golden_wheel:[['81v','83v','85t','5v','T1v'].map(run=>({run,score:100})),['81v','81t','83v','85t','5v'].map(run=>({run,score:100})),['81v','83v','85t','5v','T1v'].map((run,i)=>({run,score:i?100:99}))],
 smooth_ride:[[{rough:0}],[{rough:1}],[{rough:0,part:'lopp'}]],
 on_time:[[{ontime:true}],[{ontime:false}],[{ontime:true,served:18}],[{ontime:true,part:'algus'}]],
 kerb_ten:[[{near:10}],[{near:9}],[{run:'T1v',machine:'caf',near:20}]],
 no_aid:[[{aid:false}],[{aid:true}],[{aid:false,part:'algus'}],[{run:'T1v',machine:'caf',aid:false}]],
 all_trams:[every(trams),every(trams).slice(1),every(trams).map((r,i)=>i?r:{...r,part:'koplibalti'})],
 all_trolleys:[every(trolleys),every(trolleys).slice(1)],all_buses:[every(buses),every(buses).slice(1)],
 every_run:[runs.map(run=>({run})),runs.slice(1).map(run=>({run}))],
 snow_safe:[[{sky:'lumi'}],[{sky:'lumi',hits:1}],[{sky:'lorts'}],[{sky:'lumi',part:'algus'}]],
 dry_feet:[[{sky:'vihm'}],[{sky:'vihm',soaked:1}],[{sky:'lumi'}],[{sky:'vihm',run:'T1v',machine:'caf'}],[{sky:'lorts',part:'algus'}]],
 all_weather:[['kuiv','vihm','lumi','lorts'].map(sky=>({sky})),['kuiv','vihm','lumi'].map(sky=>({sky}))],
 night_owl:[[{when:'oo',part:'lopp'}],[{when:'hamar'}]],early_bird:[[{start:359}],[{start:360}],[{start:undefined}],[{start:1445}]],
 old_skoda:[[{machine:'14'}],[{machine:'99'}]],trolley_train:[[{machine:'99'}],[{machine:'9'}]],ikarus:[[{run:'5v',machine:'i280'}],[{run:'5v',machine:'s18'}]],
 every_vehicle:[Object.keys(machines).map(machine=>({machine})),Object.keys(machines).slice(1).map(machine=>({machine}))],
 battery_only:[[{poles:0}],[{poles:1}],[{poles:0,towed:1}],[{poles:0,part:'algus'}],[{run:'5v',machine:'s18',poles:0}]],
 tow_truck:[[{towed:1}],[{towed:0}]],thanks:[[{thanked:true}],[{thanked:false}]],
 runners:[Array(5).fill({saved:2}),Array(3).fill({saved:3})],thousand:[Array(10).fill({carried:100}),Array(9).fill({carried:111})],
 marathon:[Array(6).fill({km:7.04}),Array(6).fill({km:7.03})],tartu:[Array(10).fill({km:18.6}),Array(10).fill({km:18.59})],
 charter:[[{part:'tellimus',job:'laev',stars:1}],[{part:'tellimus',job:'laev',stars:0}],[{}]],
 charter_stars:[city.jobs.map(job=>({part:'tellimus',job,stars:3})),city.jobs.slice(1).map(job=>({part:'tellimus',job,stars:3})),city.jobs.map((job,i)=>({part:'tellimus',job,stars:i?3:2}))],
 three_days:[[0,1,2].map(d=>({at:noon+d*day})),[0,1,3].map(d=>({at:noon+d*day})),[0,0,1].map((d,i)=>({at:noon+d*day+i}))]
}
check('every one can be earned, and not at its edge',()=>{
 assert.deepEqual(Object.keys(cases).sort(),list.map(a=>a.id).sort())
 for(const [id,[good,...edges]] of Object.entries(cases)){yes(id,...good);for(const e of edges)not(id,...e)}
})
check('the plain ride earns the first one only, and nothing twice',()=>{
 const a=judge(null,plain,city);assert.deepEqual(a.fresh,['first_ride']);const b=judge(a.state,{...plain,at:noon+1},city);assert.deepEqual(b.fresh,[]);assert.equal(b.state.got.first_ride,noon)
})
check('the demo never counts',()=>{for(const [good] of Object.values(cases)){const s=go(...good.map(r=>({...r,demo:true})));assert.deepEqual(s,clean(null))}})
check('what is given in is left alone',()=>{const s=go({}),was=JSON.stringify(s);judge(s,{...plain,run:'81t',score:100,at:noon+day},city);assert.equal(JSON.stringify(s),was)})
check('on the way only the live ones, and nothing is added up yet',()=>{
 const r={...plain,over:false,near:10,towed:1,thanked:true,saved:10,score:100,when:'oo'},{state,fresh}=judge(null,r,city)
 assert.deepEqual(fresh.sort(),['kerb_ten','runners','thanks','tow_truck']);assert.equal(state.saved,0);assert.equal(state.km,0);assert.deepEqual(state.runs,{})
 assert.equal(judge(state,{...r,over:true},city).state.saved,10)
})
check('days in a row: over a year, a clock change and back in time',()=>{
 const at=(...d)=>({at:new Date(...d).getTime()});yes('three_days',at(2026,11,30,23,59),at(2026,11,31,0,1),at(2027,0,1,22));yes('three_days',at(2027,2,27,23),at(2027,2,28,23,30),at(2027,2,29,0,10));not('three_days',at(2027,5,3),at(2027,5,2),at(2027,5,1))
})
check('a new line takes part, and whoever had them all keeps it',()=>{
 const wider={...city,runs:[...runs,'T9v','T9t']},s=go(...every(trams)),a=list.find(a=>a.id==='all_trams');assert(s.got.all_trams)
 assert(judge(s,{...plain,at:noon+5},wider).state.got.all_trams);const fresh=every(trams).reduce((s,r)=>judge(s,{...plain,...r},wider).state,null),n=every(trams).length
 assert(!fresh.got.all_trams);assert.deepEqual(a.count(fresh,wider),[n,n+1]);assert.deepEqual(a.left(fresh,wider),['9']);assert(judge(fresh,{...plain,run:'T9t'},wider).state.got.all_trams)
 // A line that is taken off is not asked for.
 assert(judge(null,{...plain,run:'T1v'},{...city,runs:['T1v','T1t','81v']}).state.got.all_trams);assert(!judge(null,plain,{...city,runs:['81v']}).state.got.all_trams)
})
const old={run:'81v',part:'koik',sky:'kuiv',when:'paev',long:false,machine:'12',score:90,time:1500,carried:90,at:noon}
check('rides of an older version count as far as they prove something',()=>{
 const s=relive({rides:[{...old,run:'81t',at:noon+day,sky:'lumi',score:97},{...old,when:'oo',machine:'14'}],best:{'83v':{...old,run:'83v',score:100,at:noon-day},'81v':old}},city)
 assert.deepEqual(Object.keys(s.got).sort(),['first_ride','full_marks','night_owl','old_skoda','snow_safe','there_and_back','three_days'].sort());assert.equal(s.got.first_ride,noon-day);assert.equal(s.got.there_and_back,noon+day)
 assert.equal(s.people,270);assert(Math.abs(s.km-city.km['81v']-city.km['81t']-city.km['83v'])<.01)
 const g=relive({rides:[{...old,sky:'lumi',score:95},{run:'5v',part:'algus',score:100,at:noon+1}],best:{}},city).got;for(const id of ['snow_safe','full_marks','smooth_ride','on_time','no_aid','dry_feet','battery_only','kerb_ten','early_bird'])assert(!g[id],id)
})
check('nonsense in the storage or the log earns nothing and stops nothing',()=>{
 for(const v of [null,7,'x',[],{},{got:[1],runs:'a',full:{},kinds:[1,null,'troll'],km:'many',people:-5,days:NaN},{got:{first_ride:'yesterday'}}]){const s=judge(v,plain,city).state;assert(s.got.first_ride===noon);assert(s.km>8&&s.people===90)}
 assert.deepEqual(clean({later:{a:1},got:{from_later:5}}).later,{a:1});assert.equal(judge({got:{from_later:5}},plain,city).state.got.from_later,5)
 for(const v of [null,{},{rides:'x'},{rides:[null,1,{},{run:5,at:1},{at:noon},{run:'../v',at:noon}],best:[null]}])assert.deepEqual(relive(v,city),clean(null))
 for(const r of [null,undefined,{},{run:'81v',over:true}])assert.deepEqual(judge(null,r,city),{state:clean(null),fresh:[]})
 for(const v of ['','{','null','[]','{"rides":5}','{"rides":[null,{"run":3}]}']){box['troll-paevik']=v;assert.deepEqual(history(),{rides:[],best:{}})}
})
check('the first start: old rides are taken over once, with one message',()=>{
 box['troll-paevik']=JSON.stringify({rides:[{...old,score:100},{...old,run:'81t',at:noon-day}],best:{}});delete box['troll-saavutused'];told.length=0;prizes.start(()=>{})
 const n=Object.keys(JSON.parse(box['troll-saavutused']).got).length;assert(n>=3);assert.equal(told.length,n);assert(told.every(d=>d.old));assert(page.prize.children[1].textContent.includes(String(n)))
 page.prize.children=[];prizes.start(()=>{});assert.equal(page.prize.children.length,0)
})
// A ride of the game itself, moved along by hand.
setRelief(gunzipSync(readFileSync('public/'+ground)))
const real=(events=[],set={})=>{const g=Object.assign(new Shift({assist:false,trip:{at:330,day:'T',stops:Array(60).fill(0).map((_,i)=>i*2)}}),set),r=()=>({run:'81v',part:'koik',sky:'kuiv',when:'paev',machine:'12',score:g.score,carried:g.carried,at:noon});for(const e of events)prizes.note(g,e,r);return [g,r]}
const wipe=()=>{box['troll-saavutused']='{}';told.length=0},mark=gap=>({type:'mark',gap,late:0})
check('counting in a ride: the kerb, runners, thanks and the tow truck',()=>{
 wipe();real([...Array(9).fill(mark(.10)),...Array(9).fill(mark(.206))]);assert.equal(told.length,0)
 real([...Array(5).fill(mark(.1)),mark(.6),...Array(5).fill(mark(.204))]);assert.deepEqual(told.map(d=>d.id),['kerb_ten']);assert(!told[0].old)
 real(Array(10).fill({type:'saved'}));real([{type:'tow-charged'}]);real([{type:'announce'}],{told:{thanks:true}});assert.deepEqual(told.map(d=>d.id),['kerb_ten','runners','tow_truck','thanks'])
})
check('the end of a ride reads what the game has counted',()=>{
 const end=(change=()=>{},events=[])=>{wipe();const [g,r]=real(events);g.marks=Array.from({length:g.last-g.first+1},()=>({gap:.3,late:0,points:0}));g.bus.odo=8300;change(g);prizes.finish(g,r());return told.map(d=>d.id)}
 const good=['first_ride','full_marks','smooth_ride','on_time','no_aid','early_bird','battery_only'];if(lines['81v']&&!process.env.LIIN)assert.deepEqual(end().sort(),good.sort())
 const less=(id,change,events)=>assert(!end(change,events).includes(id),id);less('on_time',g=>{g.marks[3].late=31});less('on_time',g=>{g.faults.early=1});less('on_time',g=>g.marks.pop());less('full_marks',g=>g.marks.pop());less('smooth_ride',g=>g.faults.rough++);less('battery_only',()=>{},[{type:'raising'}])
 // The aid was on for a while.
 {wipe();const [g,r]=real();g.bus.assist=true;prizes.note(g,{type:'bump'},r);g.bus.assist=false;prizes.finish(g,r());assert(!told.some(d=>d.id==='no_aid'))}
 // On a full disk everything lives on in memory.
 end();box.full=true;delete box['troll-saavutused'];const [g,r]=real();told.length=0;prizes.finish(g,r());assert(!told.some(d=>d.id==='first_ride'));delete box.full
})
console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)
