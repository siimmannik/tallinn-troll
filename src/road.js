// The street as the driver meets it: two one-way carriageways sampled every metre,
// in east/north metres. Offsets are to the right of the direction of travel.
import {towns} from './linnad.js'
import {machines,pickMachine,numberOf,wayOf} from './masinad.js'
import {taken,jobOn,planned} from './tellimused.js'
import {hill,street as hillway,clear,apart} from './plats.js'
import {dig} from './gonsiori.js'
import {cutting,together,makeRoom,leaveRoom,tramLights,beside as lateral,along} from './roobas.js'
const all=Object.values(towns).map(t=>t.map),join=k=>Object.assign({},...all.map(m=>m[k])),map={lane:all[0].lane,paths:join('paths'),stops:join('stops'),wire:join('wire'),scenery:join('scenery')}
// The runs that can be driven: out to Mustamäe (v) and back (t). 81 and 85 share their city,
// the others have one each.
export const lines={'81v':{no:'81',to:'Mustamäe'},'81t':{no:'81',to:'Kaubamaja'},'85v':{no:'85',to:'Mustamäe'},'85t':{no:'85',to:'Balti jaam'},'84v':{no:'84',to:'Keskuse'},'84t':{no:'84',to:'Balti jaam'},'83v':{no:'83',to:'Mustamäe'},'83t':{no:'83',to:'Kaubamaja'},'72v':{no:'72',to:'Mustamäe'},'72t':{no:'72',to:'Kopli'},'24v':{no:'24',to:'Kadaka'},'24t':{no:'24',to:'Estonia'},'5v':{no:'5',to:'Metsakooli tee'},'5t':{no:'5',to:'Männiku'},'2v':{no:'2',to:'Mõigu'},'2t':{no:'2',to:'Balti jaam'},'16v':{no:'16',to:'Väike-Õismäe'},'16t':{no:'16',to:'Tallinn-Väike'},'36v':{no:'36',to:'Väike-Õismäe'},'36t':{no:'36',to:'Viru'},'63v':{no:'63',to:'Priisle'},'63t':{no:'63',to:'Maneeži'},'11v':{no:'11',to:'Kadaka'},'11t':{no:'11',to:'Kaubamaja'},'73v':{no:'73',to:'Kopli liinid'},'73t':{no:'73',to:'Vana-Lõuna'},'40v':{no:'40',to:'Pelguranna'},'40t':{no:'40',to:'Priisle'},'34v':{no:'34',to:'Muuga aedlinn'},'34t':{no:'34',to:'Viru keskus'},'10v':{no:'10',to:'Vana-Pääsküla'},'10t':{no:'10',to:'Väike-Õismäe'},'42v':{no:'42',to:'Väike-Õismäe'},'42t':{no:'42',to:'Priisle'},'44v':{no:'44',to:'P. Pinna'},'44t':{no:'44',to:'Viru keskus'},'T1v':{no:'T1',to:'Kadriorg'},'T1t':{no:'T1',to:'Kopli'},'T2v':{no:'T2',to:'Lennujaam'},'T2t':{no:'T2',to:'Kopli'},'T3v':{no:'T3',to:'Kadriorg'},'T3t':{no:'T3',to:'Tondi'},'T4v':{no:'T4',to:'Lennujaam'},'T4t':{no:'T4',to:'Tondi'},'T5v':{no:'T5',to:'Vana-Lõuna'},'T5t':{no:'T5',to:'Kopli'},'T6v':{no:'T6',to:'Suur-Paala'},'T6t':{no:'T6',to:'Kopli'}}
// A page built without the lines still being made has no streets for them.
for(const k in lines)if(!map.paths[k])delete lines[k]
export const numbers=[...new Set(Object.values(lines).map(l=>l.no))]
// The choice is made before the street is built; changing it loads the page again.
function chosen(){
 const g=globalThis;let k=g.process?.env?.TELLIMUS&&taken()?.run||g.process?.env?.LIIN||(g.location?.hash||'').slice(1)
 if(!lines[k])try{k=g.localStorage?.getItem('troll-liin')}catch{}
 return lines[k]?k:'81v'
}
export const run=chosen(),line=lines[run],outward=wayOf(run)==='v',back=numberOf(run)+(outward?'t':'v')
// The vehicle and its record in masinad.js. `long` has a joint, `pair` is a train of two;
// `poled` takes current from the wire, `wired` from nothing else; `buss` has no poles at all.
export const machine=pickMachine(run),kit=machines[machine]
export const long=!!kit.hitch,pair=!!kit.train,buss=kit.kind==='buss',poled=kit.power.startsWith('wire'),wired=kit.power==='wire'
// Metres from the nose to the front and the rear axle.
export const axles=kit.axles
// Which city to load: '' for 81 and 85, otherwise the line number. `home` is its first path.
export const town=line.no==='81'||line.no==='85'?'':line.no
const home=(town||'81')+'v'
// Lines 2 and 36 turn long buses through tight corners: cars leave them more room there and the autopilot minds what stands ahead.
// A tram line: the way of the run is its rail, and the cars have streets of their own beside it.
export const railed=kit.kind==='tramm'
export const narrow=town==='2'||town==='36'
// The tram lines, first only those from Kopli. Their rails go slantwise over the carriageways, and there trams and cars follow stricter rules.
export const kopli=railed
// The heights of the ground; lines 5, 2, 16 and 36 go far beyond the others and have files of their own.
// T3 runs where the heights of line 5 are known.
export const ground=town==='T3'?'korgus5.bin':town==='T1'||town==='T5'||town==='T6'?'korgusT2.bin':town==='5'||town==='16'||narrow||town==='63'||town==='73'||town==='40'||town==='34'||town==='T4'||town==='10'||town==='42'||town==='44'||town==='T2'?'korgus'+town+'.bin':'korgus.bin'
export {map}
export const LANE=map.lane
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export class Path{
 constructor(d){
  Object.assign(this,d);this.length=d.x.length-1
  // How far from the kerb a long vehicle keeps in a bend: its rear wheels cut the
  // inside of a right turn and its nose sweeps the outside of a left one. Also the speed that each bend can be taken at.
  const n=d.x.length,bend=new Float32Array(n);this.swing=new Float32Array(n);this.ease=new Float32Array(n).fill(99)
  for(let i=0;i<n;i++)bend[i]=this.curvature(i)
  // How much wider than its lanes the street is in a bend. That room belongs to the kerb
  // lane; the others keep to the left of it.
  this.spare=new Float32Array(n);const bell=Array.from({length:46},(_,k)=>Math.exp(-.5*(k/15)**2))
  for(let i=0;i<n;i++){let v=0,w=0;for(let k=-45;k<=45;k+=3){const g=bell[Math.abs(k)];v+=d.lanes[Math.max(0,Math.min(n-1,i+k))]*g;w+=g}this.spare[i]=Math.max(0,d.half[i]-v/w*LANE/2)}
  for(let i=0;i<n;i++){let right=0,w=0,most=0;for(let k=-17;k<=17;k++){const j=Math.max(0,Math.min(n-1,i+k)),g=1-Math.abs(k)/18;right+=(bend[j]<0?Math.max(0,-bend[j]-.012):Math.max(0,bend[j]-.008)*1.15)*g;w+=g;if(Math.abs(k)<7)most=Math.max(most,Math.abs(bend[j]))}this.swing[i]=Math.min(2.6,right/w*30);if(most>.006)this.ease[i]=Math.sqrt(1.25/most)}
 }
 run(list,s){let v=list[0][1];for(const [at,x] of list){if(at>s)break;v=x}return v}
 limitAt(s){return this.run(this.limit,s)}
 nameAt(s){return this.run(this.names,s)}
 value(list,s){const k=clamp(s,0,this.length-1e-6),i=Math.floor(k);return list[i]+(list[i+1]-list[i])*(k-i)}
 // Straight on beyond both ends, so that long vehicles can overhang them.
 at(s,off=0){
  const k=clamp(s,0,this.length-1e-6),h=this.heading(s),o=s-k
  return [this.value(this.x,k)+Math.cos(h)*o+Math.sin(h)*off,this.value(this.y,k)+Math.sin(h)*o-Math.cos(h)*off]
 }
 // Mathematical angle of travel, counter-clockwise from east.
 heading(s){
  const a=clamp(s-1.5,0,this.length-3),b=a+3
  return Math.atan2(this.value(this.y,b)-this.value(this.y,a),this.value(this.x,b)-this.value(this.x,a))
 }
 curvature(s){const a=this.heading(s-5),b=this.heading(s+5);return Math.atan2(Math.sin(b-a),Math.cos(b-a))/10}
 halfAt(s){return this.value(this.half,s)}
 // The kerb itself: beyond the traffic lanes where a cycle lane runs beside them.
 edge(s){return this.halfAt(s)+(this.extra?this.value(this.extra,s):0)}
 // The widest gap between two neighbouring points, a little over a metre.
 widest(){let g=1;for(let i=1;i<=this.length;i++)g=Math.max(g,Math.hypot(this.x[i]-this.x[i-1],this.y[i]-this.y[i-1]));return g*1.001}
 // Nearest place on the axis: chainage and offset. `near` keeps the search local.
 project(x,y,near=null){
  let best=0,dist=Infinity
  const pace=near==null?this.pace??=this.widest():1
  if(near==null)for(let i=0;i<=this.length;){const d=(this.x[i]-x)**2+(this.y[i]-y)**2;if(d<dist){dist=d;best=i}
   // From far off nothing nearer can come for as many metres as that is farther than the best.
   i+=7*Math.max(1,Math.floor((Math.sqrt(d)-Math.sqrt(dist))/pace/7))}
  const from=Math.max(0,near==null?best-12:Math.floor(near)-30),to=Math.min(this.length,near==null?best+12:Math.ceil(near)+30);dist=Infinity
  for(let i=from;i<=to;i++){const d=(this.x[i]-x)**2+(this.y[i]-y)**2;if(d<dist){dist=d;best=i}}
  const h=this.heading(best),dx=x-this.x[best],dy=y-this.y[best]
  return {s:best+dx*Math.cos(h)+dy*Math.sin(h),off:dx*Math.sin(h)-dy*Math.cos(h)}
 }
 laneCount(s){return this.lanes[clamp(Math.round(s),0,this.length)]}
 // The lanes that cars still use: before a turn that only one of them takes, they come together earlier than the paint does.
 open(s){const n=this.laneCount(s);if(this.early)for(const [a,b,k] of this.early)if(s>a&&s<b)return Math.min(n,k);return n}
 // Lane 0 is the one beside the kerb.
 lane(s,k){return this.halfAt(s)-LANE/2-LANE*k}
 // Where a car in lane k drives, also between lanes; it never leans over the left edge.
 drive(s,k){return Math.max(-this.halfAt(s)+1.05,this.lane(s,k)-this.value(this.spare,s)*clamp(k,0,1))}
}
export const main=new Path(map.paths[run]),opp=new Path(map.paths[back])
// Mustamäe lies right behind a bend; a vehicle needs a few metres more to stand straight.
// At a tram stop `kerb` is how far from the rail people wait, `from`–`to` its platform when it has one.
const halts=k=>map.stops[k].map(([name,s,kerb,from,to],i,all)=>({name,s:i===all.length-1&&name==='Mustamäe'?s+13:s,...(railed?{kerb,from,to}:{})}))
export const stops=halts(run),oppStops=halts(back)
// A charter ride on this run, or null, and what the vehicle says on its front.
export const job=jobOn(run)&&planned(jobOn(run),stops),sign=job?{no:'★',to:'TELLITUD'}:line
// The photographed houses are kept in sheets along one path of the city; this finds the place there.
const ref=run===home?main:new Path(map.paths[home]),near=ref===main?null:Array.from({length:Math.ceil(main.length/20)+1},(_,i)=>ref.project(...main.at(i*20)).s)
// Line 44 goes down Neemiku tänav to the ring at Paekalda and back, and so does the way out: there both paths lie in the same lanes, and
// the other half of the street is our own of a little earlier or later. For every other metre: how far to the left it lies there, and where on our way.
export const doubled=town!=='44'?null:(()=>{
 const l=[],at=[];for(let s=0;s<main.length;s+=2)l.push([s,...main.at(s),main.heading(s)])
 for(const [s,x,y,h] of l){let best=null;for(const [t,u,v,g] of l){const a=u-x,b=v-y;if(a*a+b*b<81&&Math.cos(h-g)<-.9&&(!best||a*a+b*b<best[2]))best=[Math.abs(a*Math.sin(h)-b*Math.cos(h)),t,a*a+b*b]}if(best)at[s/2]=best}
 return s=>at[clamp(Math.round(s/2),0,at.length)]||null
})()
// On a two-way street the left edge of our half is a line, not a kerb.
const joined=Array.from({length:Math.ceil(main.length/4)+1},(_,i)=>{const s=i*4,twin=doubled?.(s);if(twin)return twin[0]-main.halfAt(s)*2<1.2;const q=opp.project(...main.at(s)),gap=Math.abs(q.off)-main.halfAt(s)-opp.halfAt(q.s);return q.off<0&&gap<1.2&&Math.cos(main.heading(s)-opp.heading(q.s))<-.6})
export const shared=s=>joined[clamp(Math.round(s/4),0,joined.length-1)]
export const refAt=s=>near?near[clamp(Math.round(s/20),0,near.length-1)]:s
export const refOf=(x,y)=>ref.project(x,y).s
// The trolley keeps to the kerb lane all the way: where that lane turns right, public
// transport goes straight on from it. It rides a little to the left of the middle, so
// that a stop has to be steered into.
const kerbGap=.55,halfBus=1.275
// At a stop itself it stays by the kerb even when the street bends.
const straight=stops.map(p=>p.s)
const settle=s=>{let k=1;for(const p of straight){const d=s-p;if(d>-20&&d<22)k=Math.min(k,d<-6?(-6-d)/14:d>5?(d-5)/17:0)}return k}
// Right behind a turn the rear of a bus is still in the bend when its nose is at the sign. Coming to these stops the nose
// therefore goes further out, along the outer kerb but clear of it: metres, every 4 m from 60 m before the sign. A bus
// without a joint needs half of it.
const yard=[.6,1.2,.83,.53,.33,.26,.2,.14,.14,.14,.14,.15,.17],outer={
 '16v':[['Viadukti',[.2,.2,.1,.1,.35,.8,1.35,.9,.3,.28,.2,.12,.12]],['Väike-Õismäe parkla',yard]],
 '34t':[['Pirita',[.6,1.2,1.75,2.05,2.05,1.8,1.2,.95,.8,.6,.28,.14,.14]]],
 '36v':[['Kosmos',[.25,.3,.35,.4,.45,.48,.48,.44,.36,.23,.2,.18,.2]],['Väike-Õismäe parkla',yard]],
 '36t':[['Risti',[.45,.34,.26,.2,.16,.15,.16,.16,.15,.14,.15,.16,.16]]],
 // The way out of the ring at Paekalda: further in, for in the snow the nose runs wide there. The number is where the list begins, from the sign.
 '44t':[['Paekalda',[-.3,-.6,-.8,-.8,-.8,-.7,-.4],152]],
 '73t':[['Maleva',[.6,1.2,1.25,1.17,1,.62,.4,.38,.35,.2,.18,.18,.25]]]}[run]?.map(([n,l,d=-64])=>[stops.find(p=>p.name===n).s+d,[0,...l,0,0]])
const out=s=>{for(const [from,l] of outer||[]){const d=(s-from)/4,i=Math.floor(d);if(i>=0&&i<l.length-1)return (l[i]+(l[i+1]-l[i])*(d-i))*(!long?.5:kit.power==='diesel'?1.12:1)}return 0}
// The kerb bends away to the right all along these stops: on its own the nose stands up to a metre off while the tail is by the
// kerb. The line itself goes nearer there, without the last slide to the kerb: metres, every 4 m from 24 m before the sign.
const bent={'84v':['Männi',[0,0,0,0,.3,.6,.7,.5]],'72t':['Sirbi',[0,0,0,.1,.2,.3,.3,.2]],'16t':['Meistri',[0,0,0,0,.1,.2,.25,.2]],'10v':['Meistri',[0,0,0,0,.1,.2,.25,.2]]}[run],bentAt=bent?stops.find(p=>p.name===bent[0]).s:1e6
export const hugs=s=>Math.abs(s-bentAt)<1
const closer=s=>{const l=bent?.[1],d=(s-bentAt)/4+7,i=Math.floor(d);return l&&i>=0&&i<=l.length?(l[i-1]||0)+((l[i]||0)-(l[i-1]||0))*(d-i):0}
// The stop by the Estonia (line 24) lies between two tight left turns: how far right of the axis
// the nose may be at so many metres from the sign, to stand along the kerb and leave it clean.
const ring=[[-46,1],[-39,1.6],[-32,4.6],[-27,4.8],[-21,2.2],[-14,2.2],[-9,2.275],[1,2.275],[5,1.8],[9,1.4],[18,1.4],[30,2.2]],theatre=town==='24'?stops.find(p=>p.name==='Estonia').s:1e6
const nose=s=>{const d=s-theatre,i=ring.findIndex(r=>r[0]>d);if(i<1)return 99;const [a,u]=ring[i-1],[b,v]=ring[i];return u+(v-u)*(d-a)/(b-a)}
export const guide=s=>{const r=nose(s),k=main.halfAt(s)-kerbGap-halfBus;return r<99?Math.min(r,k):k+out(s)+closer(s)-settle(s)*Math.min(main.value(main.swing,s)*(long?1.4:1),Math.max(0,2*main.halfAt(s)-3.3))}
// The old trolley has no battery. In its day the wire ran the whole way.
const strung=(k,p)=>wired&&!map.scenery[k]?[[-12,p.length+12]]:map.wire[k]||[]
// The wire comes in one or more stretches; `from` and `to` are those of the longest.
const most=strung(run,main).reduce((a,b)=>b[1]-b[0]>a[1]-a[0]?b:a,[0,0])
export const wire={runs:strung(run,main),from:most[0],to:most[1],height:5.6,gap:.6},oppWired=strung(back,opp)
// The trolley wires that a bus only drives below: along its own street and where theirs turns away.
export const sceneryWire={main:map.scenery[run]||[],opp:map.scenery[back]||[],strands:(towns[town].map.strands||[]).map(d=>new Path(d))}
export const wireAt=s=>wire.runs.find(([a,b])=>s>a+2&&s<b)||null
// Whether a stretch runs out before the end of the line.
export const endsEarly=w=>w[1]<main.length-60
export const wireOffset=s=>guide(s)-.5
// Whether a place is paved for traffic (even-odd rule over the mapped outlines).
// The surroundings are loaded separately, for the picture only.
export const city={cells:[]}
// Line 72 never comes near Toompea; the others have its streets and what is parked there too.
export const uphill=!!hill&&town!=='72'
// The trees of the map were found from the air, some of them by a crown over the tram's track: none stands on it.
function felled({trees,liigid,omad},rails){
 const near=new Set(),key=(x,y)=>Math.round(x)*65536+Math.round(y),put=(x,y)=>{for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(i*i+j*j<6)near.add(key(x+i,y+j))}
 for(const [k,p] of rails)if(k==='tram')for(let i=0;i+3<p.length;i+=2){const u=p[i+2]-p[i],v=p[i+3]-p[i+1],n=Math.ceil(Math.hypot(u,v));for(let s=0;s<=n;s++)put(p[i]+u*s/(n||1),p[i+1]+v*s/(n||1))}
 if(railed)for(const p of [main,opp])for(let s=0;s<p.length;s++)put(...p.at(s))
 const stay=trees.map(([x,y])=>!near.has(key(x,y)))
 return {trees:trees.filter((_,i)=>stay[i]),liigid:[...liigid].filter((_,i)=>stay[i]).join(''),omad:stay.slice(0,omad).filter(Boolean).length}
}
export function setCity(data){Object.assign(city,data,felled(clear(data.trees||[],data.liigid,data.omad??1e9,town),data.rails||[]));if(uphill)city.parked=[...apart(city.parked||[]),...hill.cars.flatMap(([x,y,h,k])=>[Math.round(x*10),Math.round(y*10),h,k])];dig(city);city.at=new Map(data.cells.map(c=>[c.i+','+c.j,c]))}
// Ways down from Toompea that this town's map does not go on with: closed by a barrier.
export const shut=()=>uphill?hill.ends.filter(([a,b,c,d])=>{const x=(a+c)/2,y=(b+d)/2,l=Math.hypot(x-1080,y-250);return !within('asphalt',x+(x-1080)/l*2.5,y+(y-250)/l*2.5)}).map(([a,b,c,d])=>{const x=(a+c)/2,y=(b+d)/2,l=Math.hypot(x-1080,y-250),u=(1080-x)/l*1.6,v=(250-y)/l*1.6;return [a+u,b+v,c+u,d+v]}):[]
export const paved=(x,y)=>within('asphalt',x,y)||uphill&&hillway(x,y),lawn=(x,y)=>within('grass',x,y),walked=(x,y)=>within('walk',x,y)
// The centre that all lines share: a ring from tools/kesklinn.py.
export const downtown=(x,y)=>{const p=city.kesk;if(!p)return false;let on=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on}
// Whether the railway of line 10 passes this close: nothing is set up on its tracks.
export const tracked=(x,y,d=3)=>town==='10'&&city.rails.some(([k,p])=>{if(k!=='rail')return false;for(let i=0;i+3<p.length;i+=2){const u=p[i+2]-p[i],v=p[i+3]-p[i+1],t=Math.max(0,Math.min(1,((x-p[i])*u+(y-p[i+1])*v)/(u*u+v*v||1)));if(Math.hypot(p[i]+u*t-x,p[i+1]+v*t-y)<d)return true}return false})
// The edges of a square's outlines by strips of eight metres from south to north, so that a place is
// held against those at its own height only.
const strips=new WeakMap(),STRIP=8
function edges(c,kind){
 let s=strips.get(c[kind]);if(s)return s
 s=[];const y0=c.j*city.cell,n=Math.ceil(city.cell/STRIP),at=y=>Math.max(0,Math.min(n-1,Math.floor((y-y0)/STRIP)));for(let k=0;k<n;k++)s.push([])
 for(const p of c[kind])for(const r of p)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){const u=r[i+1],v=r[j+1];if(u!==v)for(let k=at(Math.min(u,v)),e=at(Math.max(u,v));k<=e;k++)s[k].push(r[i],u,r[j],v)}
 strips.set(c[kind],s);return s
}
function within(kind,x,y){
 let inside=false
 const S=city.cell,j=Math.floor(y/S),c=city.at?.get(Math.floor(x/S)+','+j);if(!c)return false
 const e=edges(c,kind)[Math.min(Math.ceil(S/STRIP)-1,Math.floor((y-j*S)/STRIP))]
 for(let i=0;i<e.length;i+=4)if(e[i+1]>y!==e[i+3]>y&&x<(e[i+2]-e[i])*(y-e[i+1])/(e[i+3]-e[i+1])+e[i])inside=!inside
 return inside
}
// Neighbouring signals of one crossing work together.
function group(path){
 const out=[]
 for(const s of path.signals){
  if(s<30||s>path.length-30)continue
  const last=out.at(-1)
  if(last&&s-last.end<48){last.end=s;continue}
  out.push({s:s-2.5,end:s})
 }
 const all=out.map((g,i)=>({...g,cycle:58+(i*7)%15,green:34+(i*5)%9,shift:(i*23)%58}))
 // The level crossing by Pääsküla: red while the barriers are down for a train (railway.js), the same for both
 // directions. Soon after line 10t sets out a train goes by, and the street is open again when the bus gets there.
 if(town==='10'){const q=[[-5138,-7921],[-5136,-7932]].map(p=>path.project(...p).s);all.push({s:Math.min(...q)-9,end:Math.max(...q)+4,cycle:263,green:203,shift:175,rail:true});all.sort((a,b)=>a.s-b.s)}
 return all
}
// The carriageway beside us and the one coming the other way. For everything but a tram that is the way itself.
const sides=towns[town].map.streets
// On the lines from Kopli a street of a single lane cuts straight over the rails too (Suurtüki).
if(kopli)cutting.least=3
export const street=railed?new Path(map.paths[sides[run]]):main,across=railed?new Path(map.paths[sides[back]]):opp
export const streetSignals=group(street),acrossSignals=group(across)
if(railed){together(streetSignals,acrossSignals,street,across);for(const r of [main,opp])makeRoom(r,street,streetSignals,across,acrossSignals)}
export const signals=railed?tramLights(main,street,streetSignals,across,acrossSignals):streetSignals,oppSignals=railed?tramLights(opp,across,acrossSignals,street,streetSignals):acrossSignals
if(town==='T1')for(const p of [street,across])leaveRoom(p,[main,opp])
// Where our rail and the opposite one cut across the carriageways.
export const crossed=railed?cutting(main,[street,across]):[],oppCrossed=railed?cutting(opp,[street,across]):[]
// On the lines from Kopli a car stops before both tracks, not between them: on one it would keep the other tram waiting for good.
if(kopli)for(const m of crossed)for(const n of oppCrossed)if(m.path===n.path&&Math.abs(m.lo-n.lo)<16)m.lo=n.lo=Math.min(m.lo,n.lo)
// Where our vehicle goes, measured on the street that the cars use; and for each metre of our rail the place on that street.
export const course=railed?lateral(main,street):guide,level=railed?along(main,street):null
// Whoever waits to cross the street this far from the rails does not wait for the tram; by Balti jaam (the lines from Kopli) they are 10 m apart.
export const beyond=kopli?10:12
// The stops as they lie along the street.
export const beside=railed?stops.map(p=>({...p,s:level(p.s)[0]})):stops
// The names of the runs whose side streets and corners belong to those two.
export const own=railed?sides[run]:run,other=railed?sides[back]:back
// What there is for bicycles beside each run: `rada` painted lanes, `tee` cycle tracks, `keeld` no cycling (tools/rattarajad.py), and `nool` the arrows on the lanes (tools/nooled.py).
// Lanes that only change colour follow on each other: `opens` and `ends` say where one really begins and stops, narrowing over 9 m.
export const ways=p=>{const d={rada:[],tee:[],keeld:[],nool:[],...towns[town].bikes[p===street?own:p===across?other:'']};return {...d,rada:d.rada.map(([a,b,w,red])=>[a,b,w,red,!d.rada.some(q=>q[1]===a),!d.rada.some(q=>q[0]===b)])}}
for(const p of [street,across]){p.extra=new Float32Array(p.length+1);for(const [a,b,w,,opens,ends] of ways(p).rada)for(let i=a;i<b&&i<=p.length;i++)p.extra[i]=w*Math.min(1,opens?(i-a)/9:1,ends?(b-1-i)/9:1)}
// The edge of the pavement or platform, where people wait and walk.
export const edgeAt=s=>{if(!railed)return main.halfAt(s);let e=1.3,d=70;for(const p of stops){const k=p.from==null?Math.abs(p.s-14-s):Math.max(0,p.from-s,s-p.to);if(k<d){d=k;e=p.kerb}}return e}
export function aspect(l,t){
 const p=(t+l.shift)%l.cycle
 return p<l.green?'green':p<l.green+(l.amber||3)?'amber':p<l.cycle-1.5?'red':'redamber'
}
