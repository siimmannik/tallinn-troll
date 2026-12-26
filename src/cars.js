// Other traffic on both carriageways. Each car follows the one ahead in its lane,
// the signals and the trolley, using the intelligent driver model.
import {street as main,across as opp,outward,streetSignals as signals,acrossSignals as oppSignals,aspect,course as guide,clamp,town,narrow,kopli,kit,railed,main as rail,opp as oppRail,run,crossed,oppCrossed} from './road.js'
import {branches,clear,outing,along,tracks} from './branches.js'
import {Trams,inside} from './trams.js'
import {StreetTrams,CAR} from './tanavatramm.js'
import {Fleet} from './vastutrammid.js'
import {crossings} from './walkers.js'
// Cars that come out of side streets or drive straight over our street at the lights.
const CROSSING=7,ways=new Map([main,opp].map(p=>[p,branches.filter(b=>b.kind==='off'&&b.path===p)]))
// The last of the opposite carriageway is the same road as the start of ours.
// Cars coming the other way leave before the turning loop at Mustamäe, where the trolley stands
// at the start of a run back; they also move to the kerb lane in good time.
// On line 24 they leave where our way to the turning loop by the Estonia begins.
const edge=outward?town==='24'?opp.project(...main.at(6)).s:opp.length-102:opp.project(...main.at(44)).s
// Places where the two directions cut across each other, as [opposite way, our way].
export const cuts=[];if(!railed)for(let s=10;s<opp.length-10;s+=4){const [x,y]=opp.at(s),q=main.project(x,y),turn=Math.abs(Math.sin(main.heading(q.s)-opp.heading(s)));if(Math.abs(q.off)<2.2&&q.s>5&&q.s<main.length-5&&turn>.6&&!cuts.some(c=>Math.abs(c[0]-s)<30))cuts.push([s,q.s])}
// Line 36 goes along Õismäe tee to the roundabout and back again, and the runs of both directions use the same lanes there. A car is on
// one path at a time: ours where we go too, [from, to] on the opposite path and where that is on ours. Nobody drives in the bus park.
export const both=(()=>{
 if(town!=='36')return null
 const l=[];for(let s=0;s<opp.length;s+=2){const [x,y]=opp.at(s),q=main.project(x,y);if(Math.abs(q.off)<2.2&&q.s>5&&q.s<main.length-5&&Math.cos(main.heading(q.s)-opp.heading(s))>.9)l.push([s,q.s])}
 return {from:l[0][0],to:l.at(-1)[0],ours:l[0][1],end:l.at(-1)[1]}
})()
// Line 42 weaves the same way over 50 m of the one-way ring at Sinilille: those from the other path wait for a gap, then drive on ours.
// So does line 44 for 750 m: both ways go down Neemiku tänav, round the ring at Paekalda and back.
const weave=(()=>{
 if(town!=='42'&&town!=='44')return null
 const l=[];for(let s=0;s<opp.length;s+=2){const [x,y]=opp.at(s),q=main.project(x,y);if(Math.abs(q.off)<2.2&&q.s>5&&q.s<main.length-5&&Math.cos(main.heading(q.s)-opp.heading(s))>.92)l.push([s,q.s])}
 return l.length?{from:l[0][0],to:l.at(-1)[0],ours:l[0][1],end:l.at(-1)[1]}:null
})()
const endOf=path=>path===opp?both&&!outward?both.from+30:edge:path.length
// On the way out cars from the other path are left alone while our own are still far from there.
const first=(path,bus)=>!both?0:path===main?outward?0:both.ours:outward?bus.s<both.ours-240?(both.from+both.to)/2:both.to:0
// The run back on line 73 begins in our own lane and goes round Sepa tänav: its cars set out on the far side of that ring. At its other
// end the way out crosses our lane just before the last stop: cars of that path set out past the crossing. Line 40 too turns back in our
// own lane: at Supelranna the way back sets out past our last stop.
// Lines 34 and 44 begin in the bus terminal: other cars are first met on Narva maantee.
// The first bends of line 63 at Maneeži are too tight for two long buses side by side: another line's bus joins the street after them.
const from=(c,bus)=>first(c.path,bus)+(town==='63'&&!outward&&c.path===opp&&c.length>7?180:0)+(town==='73'&&c.path===opp?outward?330:170:0)+(town==='40'&&outward&&c.path===opp?190:0)+((town==='34'||town==='44')&&outward&&c.path===main?205:0)
// The same few models in many colours; now and then a taxi or a city bus of another line.
const paints=[null,'#c9ccd0','#1d2125','#7c1f24','#24508c','#e9e9e6','#5b6a58','#8d9298','#b4522c','#2f6d6a','#d8c79a','#3a3f63']
function looks(i){
 if(i===5||i===17)return {shade:6,length:12,line:i===5?'33  VÄIKE-ÕISMÄE':'24  KADAKA',paint:null}
 // What is seen on Tallinn's streets: estate cars, hatchbacks, a few saloons, white vans.
 const shade=[8,0,9,1,7,8,3,9,4,8,2,7,9,0,8][i%15],van=shade===7,paint=van?['#eceeee','#eceeee','#d9dcdd','#e7e9e8','#3b4a5c'][i%5]:paints[1+i*5%(paints.length-1)]
 return {shade,length:{7:5.9,8:4.7,9:4.05}[shade]||4.5,paint:shade===2?null:paint,taxi:i%11===3&&!van&&shade<7}
}
// How busy the streets are by the clock, against an ordinary midday. TomTom's figures for
// Tallinn in 2025 put the evening peak well above the morning one; weekends have neither.
const week=[[0,.3],[5,.35],[6.5,.8],[7.5,1.25],[8.75,1.25],[10,1],[15,1.05],[16.25,1.45],[18,1.45],[19.5,.9],[22,.5],[24,.3]],rest=[[0,.3],[8,.4],[11,.85],[17,.85],[21,.5],[24,.3]]
export function busyAt(hour,day='T'){const l=day==='T'?week:rest;hour=(hour%24+24)%24;for(let i=1;i<l.length;i++)if(hour<=l[i][0]){const [a,u]=l[i-1],[b,v]=l[i];return u+(v-u)*(hour-a)/(b-a)}return 1}
// The most cars there ever are on the two carriageways; fewer of them are out when it is quiet.
const POOL=44
// Line 83 with a long trolley: the places where it and a van in the next lane do not fit side by side (Sõpruse pst, where the lanes shift
// sideways): the smallest room between the van and the front part of the trolley, as it passes on the path it keeps to.
export const pinch=[]
if(town==='83'&&kit.hitch){
 const L=kit.hitch.at,wide=[.98,kit.size.width/2],half=[2.85,L/2]
 for(let v=60;v<main.length-60;v+=2){
  if([-L,0,6].some(d=>main.open(v+d)<2))continue
  const [x,y]=main.at(v,main.drive(v,1)),h=main.heading(v);let least=9
  for(let s=v-4;s<v+L+6;s+=2){
   const p=main.at(s,guide(s)),q=main.at(s-L,guide(s-L)),a=Math.atan2(p[1]-q[1],p[0]-q[0]),dx=(p[0]+q[0])/2-x,dy=(p[1]+q[1])/2-y
   least=Math.min(least,Math.max(...[h,h+Math.PI/2,a,a+Math.PI/2].map(t=>Math.abs(dx*Math.cos(t)+dy*Math.sin(t))-[h,a].reduce((n,o,i)=>n+half[i]*Math.abs(Math.cos(o-t))+wide[i]*Math.abs(Math.sin(o-t)),0))))
  }
  if(least<.3)pinch.push(v)
 }
}
// Line 73, Maleva: two tracks cross the street at an angle, one into the other. Whoever stopped for a tram on the far one stood on the near
// one, that tram waited for him and he for the next: the place to stop is before both.
const edgeOf=new Map();if(town==='73')for(const path of [main,opp]){
 let first=null,end=-1e9;for(const m of tracks.flatMap(t=>t.meets).filter(m=>m.path===path).sort((a,b)=>a.lo-b.lo)){if(m.lo>end+7)first=m.lo;end=Math.max(end,m.hi);edgeOf.set(m,first)}
}
// Line 83: a light on the oncoming side that stands just behind the opening where others turn left in front of us (s 1496). At red nobody stops in the opening.
const early=new Map();if(town==='83')for(const l of oppSignals)for(const b of branches)if(b.kind==='off'&&b.path===main)for(const m of b.meets)if(m.path===opp&&l.s>m.lo+2&&l.s<m.hi+1.5)early.set(l,Math.min(early.get(l)??1e9,m.lo-1))
// On line 4 the rails cut across the carriageway before a light: cars wait before the rails, not on them.
if(railed)for(const m of [...crossed,...oppCrossed])for(const l of m.path===main?signals:oppSignals)if(l.s>m.lo+5&&l.s<m.hi+1.5)early.set(l,Math.min(early.get(l)??1e9,m.lo-1))
export class Traffic{
 constructor(seed=7,count=30,weather={grip:7.8,pace:1},busy=1,when=null){
  this.weather=weather
  let v=seed
  this.rnd=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296}
  this.cars=[]
  this.out=Math.min(POOL,Math.max(8,Math.round(count*busy)))
  for(let i=0;i<POOL;i++){
   const path=i%2?opp:main
   this.cars.push({spare:i>=this.out,away:i>=this.out,id:i,path,home:path,s:0,k:i%4<2?1:0,v:7,haste:.9+this.rnd()*.2,...looks(i),drift:0,way:0})
  }
  for(let i=POOL;i<POOL+CROSSING;i++)this.cars.push({id:i,path:null,home:null,s:0,k:0,v:0,haste:.9+this.rnd()*.2,...looks(i-POOL+33),drift:0,way:0,away:true,rest:i-POOL})
  // The patrol car waits out of sight until police.js sends it after the trolley.
  this.patrol={id:this.cars.length,path:null,home:main,s:0,k:0,v:0,haste:1,shade:10,length:4.79,paint:'#f1f3f4',drift:0,way:0,away:true,patrol:true};this.cars.push(this.patrol)
  this.trams=railed?new Fleet(()=>this.rnd()):along?new StreetTrams(()=>this.rnd(),when?.at,when?.day):new Trams(()=>this.rnd());this.time=0
 }
 // Traffic keeps to the surroundings of the trolley, from well behind it to well ahead.
 spread(bus){
  const q=opp.project(...main.at(bus.s,0)).s;let a=0,b=0
  // Nobody starts inside the trolley or right on its tail: from there on they stand ahead of it.
  const gap=15/(this.out/2)
  for(const c of this.cars){c.branch=c.turn=null;c.guest=false;if(c.patrol||c.spare){c.away=true;continue}if(!c.home){c.away=true;c.path=null;c.rest=this.rnd()*4;continue}c.path=c.home;const n=(c.path===main?a++:b++)*gap;c.s=c.path===main?bus.s-150+n*46+(n*46-150>-bus.length-28?bus.length+42:0):q-560+n*50;c.s+=this.rnd()*16;c.k=Math.min(c.k,c.path.open(c.s)-1);c.away=c.s<from(c,bus)+4||c.s>endOf(c.path)-6||town==='44'&&c.path===opp&&c.s>weave.from-8&&c.s<weave.to+8;c.drift=0}
 }
 // While the trolley is towed its half of the street is closed, and the other one too
 // where the truck has to use it. Cars already past the barrier are gone by then.
 close(tow){
  this.shut=null;if(!tow)return
  const lane=p=>{let lo=1e9,hi=-1e9;tow.pts.slice(0,(tow.stop+20)*2).forEach(([x,y],i)=>{if(i%4)return;const q=p.project(x,y);if(q.s>0&&q.s<p.length&&Math.abs(q.off)<p.halfAt(q.s)+1.5){lo=Math.min(lo,q.s);hi=Math.max(hi,q.s)}});return hi>lo&&hi-lo<400?[lo-6,hi+14]:null}
  this.shut=new Map([[main,[Math.min(tow.s0-16,tow.end-(tow.tail?150:40)),Math.max(tow.s0+20,tow.end+150)]],[opp,lane(opp)]]);this.tow=tow
  for(const c of this.cars){const z=!c.away&&this.shut.get(c.path);if(z&&c.s>z[0]&&c.s-c.length<z[1])this.leave(c)}
 }
 // Everything on wheels near a place, as boxes.
 boxes(x,y,reach){
  if(this.boxed!==this.time){this.boxed=this.time;this.all=[];for(const c of this.cars)if(!c.away){const {at,h}=this.pose(c);this.all.push({of:c,at,h,half:c.length/2,wide:c.length>6?1.2:.92})}for(const t of this.trams.list)if(!t.away)for(const q of this.trams.parts(t))this.all.push({of:t,...q});for(const r of this.riders?.list||[])if(!r.away)this.all.push({of:r,...this.riders.pose(r),half:.9,wide:.35});const b=this.bus;if(b)for(const q of b.boxes)this.all.push({of:b,...q,wide:1.28})}
  return this.all.filter(q=>Math.abs(q.at[0]-x)<reach&&Math.abs(q.at[1]-y)<reach)
 }
 // How far a car gets along its way before it meets anything that `counts`.
 // A car turning off gives the trolley a wider `berth`: its corners swing out in the bend.
 free(c,reach,counts,off=0,list=null,berth=.95){
  if(list&&!list.length)return null
  const [x0,y0]=c.path.at(c.s,0),r=reach+18,near=(list?list.filter(q=>Math.abs(q.at[0]-x0)<r&&Math.abs(q.at[1]-y0)<r):this.boxes(x0,y0,r)).filter(q=>q.of!==c&&counts(q));if(!near.length)return null
  for(let d=.5;d<reach;d+=1.5){const [x,y]=c.path.at(c.s+d,off||c.path.drive(c.s+d,c.k+c.drift)-(c.veer||0));if(near.some(q=>inside(q,x,y,q.of===this.bus?berth:.95)))return Math.max(0,d-2)}
  return null
 }
 // A car out of a side street ahead of the trolley.
 emerge(c,bus,dt){
  if((c.rest-=dt)>0||this.shut)return
  if(bus.free&&!railed){
   c.rest=.5+this.rnd()*.8;if(c.length>6.5)return
   const b=outing(bus,this.rnd);if(!b)return;const [x,y]=b.way.at(c.length+2);if(this.boxes(x,y,11).length)return
   Object.assign(c,{path:b.way,branch:b,s:c.length+2,k:0,drift:0,v:5,away:false,stuck:0,go:-1});return
  }
  c.rest=.6+this.rnd();const list=branches.filter(b=>b.kind!=='off'&&b.at>bus.s+45&&b.at<bus.s+330);if(!list.length)return
  const over=list.filter(b=>b.kind==='over'),from=over.length&&this.rnd()<.6?over:list,b=from[Math.floor(this.rnd()*from.length)],s=c.length+2,[x,y]=b.way.at(s)
  if(Math.hypot(x-bus.x,y-bus.y)<80||c.length>6.5||this.cars.some(o=>!o.away&&o.path===b.way&&o.s<s+16)||this.boxes(x,y,9).length)return
  Object.assign(c,{path:b.way,branch:b,s,k:0,drift:0,v:6,away:false,stuck:0,go:-1})
 }
 // A street that begins this near the corner is looked at before turning: further on there is no stopping. On snow that is longer for
 // those who turn across the trolley; one that waited so in front of it could hold it up for good.
 // On the tram lines it is so for ours as well, where the turn leads over the rails: it could not stop short of them and slid in the way of the tram.
 // How fast a car gets across: on snow it takes the bend more slowly (line 40, Vana-Kuuli; line 63, the turn at 5.6 km).
 // On the other lines this counts only for our half of the street: whoever turns off in front of the bus would hold it up for longer.
 across(m){return this.weather.grip<5&&(m.path===main&&!railed||town==='40'||town==='63'||town==='42'||town==='44')?3.6:5.2}
 // Over the rails on snow it counts the whole way it still has to go, at the speed it really has there, and decides while it can still stop.
 slick(m){return railed&&this.weather.grip<5&&!!m?.rails}
 brink(c){return this.weather.grip<5&&(c.path===opp||railed&&c.turn.meets[0]?.rails)?9:4}
 // Lines 36 and 63: it stopped for the trolley and slid only a little over the place where it turns. It still waits before our lane.
 late(c,b){
  const m=b.meets[0],from=m.from;if(town!=='36'&&town!=='63'||c.path!==opp||c.v>2.5||from<4||from-3<c.v*c.v/this.weather.grip)return false
  return !clear(m,(m.to-from+c.length)/this.across(m)+1.2,this.seen,c,c.jam>5)
 }
 // On a slippery road: will it be clear of the trolley's nose by the time its lane ends?
 first(c,bus){
  if(this.weather.grip>=5)return true
  let d=0;while(d<50&&main.open(c.s+d)-1>=c.k)d+=4
  const t=d/Math.max(4,c.v+1.5);return c.s-c.length-bus.s+(c.v-bus.v)*t+.5*t*t>2
 }
 // Round the corner, out of a side street or straight over.
 roam(c,dt,bus){
  const b=c.branch,f=this.weather;let room=1e3,back=0;if(c.hold>0){c.hold-=dt;room=0}
  const reach=Math.max(9,c.v*2.6+6),ahead=this.free(c,reach,q=>!(q.of.path===c.path&&q.of.s<c.s)&&(!(c.press>0)||q.of===bus||q.of.tram||q.of.bike),0,null,1.4);if(ahead!=null)room=Math.min(room,ahead)
  for(const o of this.cars)if(o!==c&&!o.away&&o.path===c.path&&o.s>c.s)room=Math.min(room,Math.max(0,o.s-o.length-2-c.s))
  // Whoever rides along a track beside the street goes first: it stops before the place where they would meet.
  for(const r of this.riders?.list||[]){
   if(r.away||r.way||r.foot||r.side<.35||r.v<.8)continue
   const {at:[px,py],h}=this.riders.pose(r),[cx,cy]=c.path.at(c.s);if(Math.hypot(px-cx,py-cy)>28)continue
   for(let d=Math.max(1,c.v*c.v/8);d<16;d+=1.5){const [x,y]=c.path.at(c.s+d),dx=x-px,dy=y-py,on=dx*Math.cos(h)+dy*Math.sin(h),t=d/Math.max(c.v,3);if(Math.abs(dx*Math.sin(h)-dy*Math.cos(h))<1.4&&on>-1&&on<r.v*(t+1.1)+1.5&&on>r.v*(t-.8)-c.length-1){room=Math.min(room,Math.max(0,d-1.6));break}}
  }
  b.meets.forEach((m,i)=>{
   // Only a street that was found free is driven onto.
   // Held up by a tram on its way to the street: it looks again before it goes on.
   if(m.wait&&i===0&&c.go>=0&&c.v<.2&&c.s<m.from-2)c.go=-1
   const line=m.wait??m.from-2,d=line-c.s
   // Found free, but then stood behind others: by now somebody may be coming, so it looks again.
   if(i===0&&c.go>=0&&c.v<.2&&c.stuck>2&&d>-.4)c.go=-1
   if(c.go>=i||d>45||c.s>m.to)return
   if(d<-.4)back=Math.max(back,line)
   // Slid over the line and the trolley already waits for it: with nobody to give way to, it drives on.
   if(narrow&&d<-.4&&b.kind==='on'&&b.path===main&&this.waited>5&&c.stuck>5)c.go=i
   // No stopping between two halves that lie close together: both have to be free.
   const next=b.meets[i+1],both=next&&next.from-m.to<c.length+2?next:null,secs=((both||m).to-m.from+c.length+m.from-2-line)/this.across(both?.path===main?both:m)+1,
    slick=this.slick(m)||this.slick(both),time=slick?((both||m).to+c.length+(b.over||0)-Math.min(c.s,line))/3.6+1:secs
   const slow=c.stuck>5;if(!clear(m,time,this.seen,c,slow)||both&&!clear(both,time+1,this.seen,c,slow))room=Math.min(room,Math.max(0,d-1));else if(d<1.2+c.v*c.v/(slick?f.grip*1.6:8))c.go=both?i+1:i
  })
  const left=c.path.length-c.s,[x,y]=c.path.at(c.s),far=Math.hypot(x-bus.x,y-bus.y)
  if(b.kind!=='on'&&left<60&&far<90)room=Math.min(room,Math.max(0,left-1))
  // Whoever turns onto our street lets people over the crossing just beyond the corner.
  if(!railed&&b.kind==='on'&&b.path===main)for(const p of this.walkers?.people||[]){const d=left+p.c.s-b.s-1.8;if(p.state==='crossing'&&d>(town==='5'||town==='36'?0:-1.5))room=Math.min(room,Math.max(0,d))}
  const curve=Math.max(...[0,4,9].map(d=>Math.abs(Math.sin(c.path.heading(c.s+d+2)-c.path.heading(c.s+d-2)))/4)),want=Math.min(10.5*c.haste*f.pace,Math.sqrt(1.9*Math.min(1,f.grip/6)/Math.max(.012,curve)),Math.sqrt(2*Math.min(2.1,f.grip*.5)*room))
  // Nose to nose with a tram that stands and waits for it, ours or one of the other direction: it goes back until the tram gets past.
  const bars=c.gives=railed&&c.stuck>6&&this.trams.bars(c,this.seen,c.gives)&&this.rear(c);if(bars){back=c.s-1;c.hold=3}let stay=false
  // Slid over the line and now stands in somebody's way: reverse to it, if there is room behind.
  // Those waiting close behind it give way backwards first, all together.
  if(back&&c.stuck>6){
   const row=[];let end=c.s;for(const o of this.cars.filter(o=>o!==c&&!o.away&&o.path===c.path&&o.s<c.s).sort((a,b)=>b.s-a.s)){if(o.s<(row.length?end-1.6:back-c.length-1.5)||o.v>1)break;row.push(o);end=o.s-o.length}
   // With a tram held up by them they back out into the street they came from as well; whoever stands close there goes back first.
   const last=row.length?end:c.s-c.length;if(bars&&last<=2){const o=this.cars.find(o=>!o.away&&o.path===b.path&&Math.abs(o.k+o.drift-b.k)<.75&&o.s>b.s+last-2&&o.s-o.length<b.s+last);stay=last<-14||!!o||row.length>0&&!this.rear(row.at(-1));if(o?.v<.2)o.yields=.3}
   if(row.length&&(end>2||bars&&!stay))for(const o of row){o.s-=.8*dt;o.v=0;o.hold=2;o.rolled=(o.rolled||0)-.8*dt}
  }
  if(back&&c.stuck>6&&!stay&&!this.cars.some(o=>o!==c&&!o.away&&o.path===c.path&&o.s<c.s&&o.s>back-c.length-1.5)){c.s=Math.max(back,c.s-.8*dt);c.rolled=(c.rolled||0)-.8*dt}
  // Face to face with the trolley in a narrow street it is the car that backs away.
  if(b.kind==='outing'&&c.stuck>3&&ahead!=null&&ahead<9&&c.s>c.length+6&&!this.free({path:{at:(s,o)=>c.path.at(2*(c.s-c.length)-s,o),drive:()=>0},s:c.s-c.length,k:0,drift:0},5,q=>q.of!==c)){c.s-=1.7*dt;c.rolled=(c.rolled||0)-1.7*dt}
  const was=c.v;c.v=Math.max(0,c.v+clamp((want-c.v)*2,-Math.min(6,f.grip*.9),1.7)*dt);c.slowing=(c.slowing||0)+((was-c.v>dt*.7||c.v<.3?1:0)-(c.slowing||0))*Math.min(1,dt*9)
  c.rolled=(c.rolled||0)+c.v*dt;c.s+=c.v*dt;c.turning=b.kind==='over'||b.kind==='outing'?0:(b.kind==='on'?left<55:c.s<26)?b.side:0
  // Whoever has been stuck long may squeeze past, and for long enough to get clear.
  c.stuck=c.v<.2?(c.stuck||0)+dt:0;c.press=c.stuck>=18?5:Math.max(0,(c.press||0)-dt)
  if(c.s>=c.path.length-.5){
   if(b.kind==='on'){c.s=b.s+c.s-c.path.length;c.path=b.path;c.k=0;c.drift=0;c.branch=null;c.turn=null;return}
   if(far>60)this.leave(c)
  }
  if(far>(b.kind==='off'?190:390)||c.stuck>45&&far>70||b.kind==='outing'&&(far>270||c.stuck>60))this.leave(c)
 }
 leave(c){c.away=true;c.guest=false;c.hold=0;c.branch=c.turn=null;c.path=c.home;if(!c.home)c.rest=1+this.rnd()*5}
 recycle(c,bus){
  if(this.here==null||Math.abs(this.hereAt-bus.s)>15){const at=main.at(bus.s,0);let q=opp.project(...at,this.here);if(both&&Math.abs(q.off)>25)q=opp.project(...at);this.here=q.s;this.hereAt=bus.s}
  const at=c.path===main?bus.s:this.here,d=c.s-at,far=c.path===main?(d>560||d<-240):(d>260||d<-640)
  if(!far&&!c.away||(both||town==='44')&&!c.away&&c.home&&Math.hypot(c.path.at(c.s)[0]-bus.x,c.path.at(c.s)[1]-bus.y)<200)return
  c.turn=null;c.guest=false;if(!c.home){this.leave(c);return}
  // Come back at the edge of sight: slow streets feed cars in from behind, or from ahead.
  const s=c.path===main?(d>0&&this.rnd()<.55||bus.pace<3?at-200-this.rnd()*30:at+430+this.rnd()*110):at-520-this.rnd()*110
  if(s<from(c,bus)+5||s>endOf(c.path)-8||Math.hypot(c.path.at(s)[0]-bus.x,c.path.at(s)[1]-bus.y)<75||town==='44'&&this.crowded(c,s,bus)||this.cars.some(o=>o!==c&&!o.away&&o.path===c.path&&Math.abs(o.s-s)<15)||this.riders?.list.some(r=>!r.away&&r.path===c.path&&r.s>s-c.length-6&&r.s<s+14)||along&&this.trams.near(c.path,s)||railed&&this.trams.busy(c.path,s,c.length,bus)){c.away=true;return}
  Object.assign(c,{s,away:false,v:7,drift:0,veer:0,k:this.rnd()<.45?0:Math.max(0,Math.min(1,c.path.open(s)-1))})
 }
 // Line 44: the street down to the ring is also the one back, so what is far along the way may stand right there.
 crowded(c,s,bus){const [x,y]=c.path.at(s);return Math.hypot(x-bus.x,y-bus.y)<160||this.cars.some(o=>o!==c&&!o.away&&o.path&&o.path!==c.path&&Math.hypot(o.path.at(o.s)[0]-x,o.path.at(o.s)[1]-y)<16)}
 // Where both directions share their lanes a car goes over to the path that it belongs on.
 swap(c,bus){
  const to=c.path===opp?(outward?c.s>both.from&&c.s<both.to-12&&bus.s>both.ours-240:c.s>both.from+4)?main:null:outward&&c.s>both.end-6?opp:null;if(!to)return
  const [x,y]=c.path.at(c.s),q=to.project(x,y,to===main?both.ours+c.s-both.from:both.to+c.s-both.end);c.path=to;c.s=q.s;c.k=Math.min(c.k,Math.max(0,to.laneCount(c.s)-1));c.turn=null;c.asked=null
 }
 // Line 42: the way to Priisle leaves the ring to the right, the way to Väike-Õismäe goes straight on, so each takes its own lane.
 blend(c,bus){
  const w=weave,over=c.path===opp&&c.s>w.from&&c.s<w.to-12,back=c.path===main&&c.guest&&c.s>w.end-6;if(!over&&!back)return
  const to=over?main:opp,[x,y]=c.path.at(c.s),q=to.project(x,y,over?w.ours+c.s-w.from:w.to+c.s-w.end),k=over&&town==='42'?outward?0:1:Math.min(c.k,to.laneCount(q.s)-1);c.guest=over;c.path=to;c.s=q.s;c.drift+=c.k-k;c.k=k;c.turn=null;c.asked=null
 }
 // Is somebody on our path where a car from the other one is about to come in, or will be soon?
 filled(c,bus){
  const at=weave.ours,near=(s,v,l)=>s>at-10-Math.max(3,v)*4.5&&s-l<at+7
  return !bus.free&&near(bus.s,bus.v,bus.length+4)||this.cars.some(o=>o!==c&&!o.away&&o.path===main&&near(o.s,o.v,o.length))
 }
 pose(c){
  if(!c.path)return {at:[1e5,1e5],h:0}
  if(c.tram){const p=this.trams.parts(c);return {at:p[1].at,h:p[0].h}}
  let off=c.path.drive(c.s,c.k+c.drift)-(c.veer||0)
  // Line 36: a long bus in the other lane keeps away from us in a bend, where the corners of both swing out.
  if(town==='36'&&c.length>7&&c.path===main&&c.k>0)off-=Math.min(.35,3*Math.max(0,main.value(main.swing,c.s-c.length/2)))
  // A long one lies along its lane with both ends: where the lanes shift sideways its back is still where the lane was, not beside its nose (line 42: there it brushed ours).
  if(c.length>7&&c.s>c.length+3){const back=c.s-c.length+2,q=c.path.at(c.s-2,off+c.path.drive(c.s-2,c.k+c.drift)-c.path.drive(c.s,c.k+c.drift)),r=c.path.at(back,off+c.path.drive(back,c.k+c.drift)-c.path.drive(c.s,c.k+c.drift));return {at:[(q[0]+r[0])/2,(q[1]+r[1])/2],h:Math.atan2(q[1]-r[1],q[0]-r[0])}}
  return {at:c.path.at(c.s-c.length/2,off),h:c.path.heading(c.s-c.length/2)}
 }
 step(dt,time,bus){
  // Where the back really is: in a bend it lies further behind along the street than the length says.
  const tail=bus.free||bus.tail?.s==null?bus.s-bus.length:clamp(bus.tail.s,bus.s-bus.length-8,bus.s-bus.length);this.round=(this.round||0)+1
  this.waited=bus.v<.3&&!bus.hold?(this.waited||0)+dt:0
  this.time=time;this.bus=bus;this.seen={bus,waited:this.waited,cars:this.riders?[...this.cars,...this.riders.road]:this.cars,time,boxes:(x,y,r)=>this.boxes(x,y,r),trams:this.trams,walkers:this.walkers,riders:this.riders,...this.weather};this.boxed=null;this.trams.step(dt,this.seen)
  const patient=this.cars.filter(o=>o.branch&&!o.away&&o.stuck>12),turned=this.cars.some(c=>c.branch&&!c.away)||this.trams.over.some(t=>!t.away&&(railed||t.claims.length)),odd=turned?this.boxes(0,0,1e9).filter(q=>q.of.branch||q.of.tram):[]
  for(const c of this.cars){
   if(c.patrol&&c.away||c.spare)continue
   if(!c.home&&c.away){this.emerge(c,bus,dt);continue}
   if(c.branch&&!c.away){this.roam(c,dt,bus);continue}
   if(!c.patrol)this.recycle(c,bus);if(c.away)continue
   if(both&&!c.patrol&&!bus.free)this.swap(c,bus)
   if(weave&&!c.patrol)this.blend(c,bus)
   // Where a bay for the stop and a lane for turning open at once (line 36, Männi), who drives outside goes straight on and not towards the trolley.
   const opens=town==='36'&&c.path.laneCount(c.s+30)>c.path.laneCount(c.s)+1
   const limit=!outward&&c.path===opp&&c.s>edge-320?0:Math.max(0,c.path.laneCount(c.s)-(opens?0:1))
   if(opens&&c.k>0&&c.k<limit&&c.drift===0){c.k++;c.drift=-1}
   // Line 42: a lane that ends beside the trolley keeps its car there until we are past it.
   const beside=town==='42'&&c.path===main&&!bus.free&&c.s>tail-2&&c.s-c.length<bus.s+2
   if(c.k>limit&&c.drift===0&&!beside){c.drift=c.k-limit;c.k=limit}
   // On a slippery road whoever is much faster than the trolley needs this much longer behind it.
   const slide=c.path===main&&!bus.free&&this.weather.grip<5?Math.max(0,c.v-bus.pace)**2/this.weather.grip:0
   // Before a turn that one lane takes cars come together in good time, wherever the trolley leaves them room.
   if(c.path.early&&c.drift===0&&c.k>c.path.open(c.s)-1&&(c.v>1||c.jam>2)&&(c.path!==main||bus.free||c.s<tail-9-slide||c.s-c.length>bus.s+8+bus.v)&&!this.cars.some(o=>o!==c&&!o.away&&o.path===c.path&&Math.abs(o.k+o.drift-c.k+1)<.75&&o.s>c.s-c.length-6-o.v*.6&&o.s-o.length<c.s+5)&&!this.riders?.list.some(r=>!r.away&&!r.way&&r.path===c.path&&r.side<=.2&&r.s>c.s-c.length-3&&r.s<c.s+5+Math.max(0,c.v-r.v)*2.5)){c.k--;c.drift=1}
   c.drift*=Math.exp(-dt*1.1);if(Math.abs(c.drift)<.01)c.drift=0
   let gap=Infinity,lead=0;const shut=this.shut?.get(c.path)
   const see=(s,v)=>{const d=s-c.s;if(d>-1.5&&d<gap){gap=d;lead=v}}
   for(const o of this.cars)if(o!==c&&!o.away&&o.path===c.path&&Math.abs(o.k+o.drift-c.k)<.75&&o.s>c.s)see(o.s-o.length,o.v)
   if(this.riders)this.mind(c,see,dt,bus)
   if(shut&&c.s<shut[0]+1)see(shut[0],0)
   if(beside&&c.k>0&&main.laneCount(c.s+3)-1<c.k&&c.s<bus.s+1)see(c.s+.2,0)
   // Behind the open doors of a tram, where its passengers step onto the street.
   if(railed)for(const [path,from,to] of this.trams.gates){const q=c.path.project(...path.at(from),c.s),e=c.path.project(...path.at(to),c.s);if(Math.abs(q.off)<14&&Math.cos(c.path.heading(q.s)-path.heading(from))>.7&&c.s<e.s-3)see(Math.max(q.s,c.s+.2),0)}
   if(railed){const r=this.trams.swerve(c);if(r)see(r[0],r[1])}
   // The rails of a street tram lie in one of the lanes (line 36).
   if(along){const r=this.trams.bar(c.path,c.s,c.v,c.length,s=>c.path.drive(s,c.k+c.drift),CAR,this.weather.grip);if(r)see(Math.max(r[0],c.s+.2),r[1])}
   // Whoever found no gap waits before the bend, not beside the trolley in it; with the trolley standing behind it, it goes on.
   if(c.path.early)for(const [from,,n,line] of c.path.early)if(line&&c.k>=n&&c.s>from-15&&c.s<line+.5&&!(this.waited>4&&c.s-c.length>bus.s+1))see(line,0)
   // Some turn off: right from the kerb lane, left from the other one.
   if(!c.turn&&!c.patrol&&c.length<6.3&&c.drift===0&&c.v>2&&(this.round+c.id)%12===0)for(const b of ways.get(c.path)){if(b.k!==c.k||b.id===c.asked)continue;const d=b.s-c.s;if(d<32||d>62)continue;
    // At Laki the outer lane ends just after a side street: whoever waited there to turn left would hold up everybody.
    if(town==='16'&&b.k>0&&c.path.laneCount(b.s+25)<=b.k)continue
    c.asked=b.id;if(this.rnd()<(b.side>0?.30:.22)){c.turn=b;break}}
   if(c.turn){const d=c.turn.s-c.s;if(c.k!==c.turn.k||d<-3)c.turn=null;else if(d<=0){const b=c.turn;Object.assign(c,{branch:b,go:b.meets[0]?.from<this.brink(c)&&!this.late(c,b)?0:-1,path:b.way,s:-d,k:0,drift:0,veer:0,turn:null,stuck:0});this.roam(c,dt,bus);continue}}
   // Two who turn left across each other could wait for ever: after half a minute they drive straight on.
   // On a tram line it is the whole tram behind it that waits, so it gives up sooner.
   if((town==='16'||town==='73'||railed||town==='34'||town==='5'||along)&&c.turn&&c.jam>(railed?22:30))c.turn=null
   // A turn across the other half waits in its own lane.
   if(c.turn){const m=c.turn.meets[0],d=c.turn.s-(c.turn.near||0)-c.s;if(m&&m.from<this.brink(c)&&d<25&&d>-1&&!clear(m,this.slick(m)?(m.to+c.length+c.turn.s-c.s)/3.6+1:(m.to-m.from+c.length)/this.across(m)+1.2,this.seen,c,c.jam>5))see(c.turn.s-(c.turn.near||0)+.6,0)}
   // Turning swings the tail out: not while the trolley goes past in the next lane.
   if(c.turn&&c.path===main&&!bus.free&&c.turn.s-c.s<9&&bus.v>1.5&&bus.s>c.s-c.length-bus.v*1.6&&tail<c.s+1&&Math.abs(bus.off-main.drive(c.s,c.k))<3.6)see(c.turn.s+.6,0)
   // Vehicles across the street, and a tram that is about to go over.
   c.jam=c.v<.2?Math.min(40,(c.jam||0)+dt):Math.max(0,(c.jam||0)-dt*2);c.push=c.jam>=20?5:Math.max(0,(c.push||0)-dt)
   if(turned){const way=this.free(c,38,q=>q.of.branch&&!(c.push>0)||q.of.tram&&(c.jam<30||q.of.v>.3),0,odd);if(way!=null)see(c.s+way+1.5,0)
    // Somebody who has waited long to turn is let through (on the lines from Kopli not while a tram keeps him: he, the cars and the tram would wait for each other).
    if(c.jam<24)for(const o of patient)if(o.branch)for(const m of o.branch.meets.slice(o.go+1))if(m.path===c.path&&!(kopli&&m.rails&&!this.trams.open(m,4,this.seen,o))){const d=m.lo-2-c.s;if(d>c.v*c.v/5&&d<60)see(c.s+d+2,0)}
    // A tram that is already over the edge of the carriageway has it, however long somebody has waited.
    // On the lines from Kopli whoever has begun to brake for it does not change his mind, and on a slippery street he begins earlier.
    const held=kopli?c.halt:0,sure=held==null?6*Math.min(1,this.weather.grip/5):6;if(held!==0)c.halt=null
    for(const t of this.trams.over)if(!t.away)for(const m of t.claims)if(m.path===c.path&&(c.jam<34||t.v>.3||railed&&t.s>m.from-1)){let d=(edgeOf.get(m)??m.lo)-2.5-c.s;if(d<=-1.5&&t.sure)d=m.lo-2.5-c.s;if(d>-1.5&&d<60&&(d>c.v*c.v/(held===m?14:sure)||t.s>m.from-2)){see(c.s+Math.max(0,d)+2,0);if(held!==0)c.halt=m}}}
   // Where a lane ends cars let each other in, one at a time.
   const less=c.path.open(c.s+14)-1;if(less>=0&&c.k>less)for(const o of this.cars)if(o!==c&&!o.away&&o.path===c.path&&o.k===less&&(o.s>c.s||o.s===c.s&&o.id<c.id)&&o.s-c.s<o.length+3)see(Math.max(c.s+.2,o.s-o.length),o.v)
   // The queue in the lane it has to join is seen before it moves over, not after: no sudden stop in front of the trolley.
   const join=c.path.open(c.s+32)-1;if(join>=0&&c.k>join)for(const o of this.cars)if(o!==c&&!o.away&&o.path===c.path&&o.k===join&&o.s-o.length>c.s+3)see(o.s-o.length,o.v)
   // Where the streets cross, the trolley goes first.
   // Where the trolley cuts across: one that is just pulling away is there sooner than its speed says.
   if(c.path===opp&&!bus.free)for(const [at,ours] of cuts){const d=ours-bus.s;if(c.s<at-5&&at-c.s<60&&d>-15&&(d<9||(bus.v>.3?Math.min(d/Math.max(1.5,bus.v),Math.sqrt(bus.v**2+2*d)-bus.v):d/1.5)<Math.max(6,1.5+(at-c.s+c.length+6)/Math.max(3,c.v*.8))))see(at-8,0)}
   if(weave&&c.path===opp&&c.s<weave.from-7&&weave.from-c.s<45&&this.filled(c,bus))see(Math.max(weave.from-8,c.s+.2),0)
   // They come out of both their lanes one after another.
   if(weave&&c.path===opp&&c.s>weave.from-70&&c.s<weave.from+4)for(const o of this.cars)if(o!==c&&!o.away&&o.path===opp&&o.k!==c.k&&o.s<weave.to&&(o.s>c.s||o.s===c.s&&o.id<c.id))see(Math.max(c.s+.2,o.s-o.length),o.v)
   // There a car sees also those ahead of it who are on the other path just then.
   if(weave){const w=weave,on=o=>o.path===main?o.s-w.ours:o.s-w.from,u=on(c),long=w.to-w.from,own=o=>o.path===main&&!o.guest;if(u>-60&&u<long+20)for(const o of this.cars){if(o===c||o.away||o.path!==main&&o.path!==opp)continue
    // Side by side they came: the one behind falls back.
    const d=on(o);if(!own(c)&&!own(o)&&d>u&&d-o.length<u+1.5&&d<long+40)see(c.s+.2,Math.max(0,o.v-3))
    if(o.path===c.path)continue;if(d>u&&d>-7&&d<long+40&&(!own(o)||d<long)&&(!own(c)||d<long-10)&&Math.abs(o.k+o.drift-(d<0||u<0?o.k:c.k))<1.1)see(Math.max(c.s+.2,c.s+d-u-o.length),o.v)}}
   // Out of the bus park at Väike-Õismäe the street is let free for us.
   if(both&&!outward&&c.path===opp&&!bus.free&&c.s<both.from-5&&both.from-c.s<70&&bus.s>both.ours-(bus.v>.3?36:24)&&bus.s<both.ours+20)see(Math.max(both.from-9,c.s+.2),0)
   // At Kose the line turns left through the oncoming lane: a queue leaves that place open.
   if(town==='5'&&c.path===opp&&!bus.free)for(const [at] of cuts)if(c.s<at-5&&at-c.s<60&&this.cars.some(o=>o!==c&&!o.away&&o.path===opp&&o.s>c.s&&o.s-o.length<at+c.length+7&&o.v<3))see(at-8,0)
   if(c.path===main&&!bus.free){
    const mate=k=>this.cars.some(o=>o!==c&&o.path===main&&o.k===k&&Math.abs(o.s-c.s)<11),clear=c.s<tail-9||c.s-c.length>bus.s+9
    // Leave a lane that only turns right well before the junction.
    if(c.v>3&&c.k===0&&c.drift===0&&main.value(main.skip,c.s+45)>.25&&limit>0&&clear&&!mate(1)&&!(along&&this.beside(c,1))){c.k=1;c.drift=-1}
    // Beside the trolley: drop back or draw ahead when it moves over.
    // A long vehicle needs the whole width of a tight bend, and a lane that ends beside
    // it is no place to be: wait behind.
    // Nobody comes beside our long bus on lines 73, 34 and 83, or any bus on lines 40 and 84, before a tight bend, on line 10 before a gentler one: its tail would sweep over them.
    const far=(town==='40'||town==='84'||(town==='42'||town==='73'||town==='34'||town==='83')&&kit.hitch)&&[14,24,34].some(d=>main.value(main.swing,bus.s+d)>.35)||pinch.some(p=>p>bus.s-bus.length&&p<bus.s+34)||town==='10'&&kit.hitch&&[4,14,24].some(d=>main.value(main.swing,bus.s+d)>.2),long=(town==='36'||town==='42')&&c.length>7&&[4,14,24,40,60,80].some(d=>main.value(main.swing,bus.s+d)>(town==='42'?.055:.09)||town==='42'&&Math.abs(main.lane(bus.s+d+8,0)-main.lane(bus.s+d,0))>Math.min(.42,5/Math.max(1,bus.v))),tight=main.value(main.swing,c.s+6)>.35||main.value(main.swing,bus.s+4)>.35||far
     // Two long buses do not fit side by side in a gentler bend either (line 36, Kaarli pst), nor where the lanes shift sideways (line 42, Tõnismägi); at 65 km/h a smaller shift is enough.
     // On line 42 one whose nose is ahead drives on, and ours waits for it (shift.js): if it stopped there, ours would brush past it.
     ||long,ends=main.open(c.s+28)-1<c.k
    // Whoever is in a narrow place already, its nose in front of ours, does not stop there but drives on out of it.
    if((tight||ends)&&!(c.s>bus.s&&pinch.some(p=>p>c.s-c.length-2&&p<c.s+2))&&c.s<bus.s+(!long?3:town==='42'?1:c.length)&&c.s>tail-14-slide){if(c.s>tail-1){if(!this.room(c,bus))see(c.s+.3,Math.max(0,bus.pace-3.5))}else see(tail,bus.pace)}
    if(!clear&&c.s>tail&&c.s-c.length<bus.s){
     const off=c.path.drive(c.s,c.k+c.drift),
      // Where its lane is about to lead it counts too.
      soon=guide(bus.s+45)-guide(bus.s)+bus.off,next=c.path.drive(c.s+45,c.k+c.drift),side=Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off),Math.abs(soon-next))
     // A tram that stands and waits for the car whose nose is level with its own: that one goes on.
     if(side<2.75){if(c.s<bus.s+(railed&&c.jam>8&&bus.v<.1?-1:2.6)){if(!this.room(c,bus))see(c.s+.3,Math.max(0,bus.pace-3))}else gap=Infinity}
    }
   }
   if(c.path===main&&!bus.free&&bus.s>c.s-2&&tail>c.s-c.length){
    const off=c.path.drive(c.s,c.k)
    // Where the street widens its lane may lead into the trolley only a little later.
    const then=c.path.drive(c.s+9,c.k)
    if(Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off),Math.abs(bus.tail.off-then))<2.55){
     see(tail,bus.pace)
     // Pull out around a trolley standing at a stop when the next lane is free.
     // It also needs the room to get across at the speed it has, on lines 5 and 36 more of it.
     if(bus.pace<2&&!c.lights&&tail-c.s<34&&tail-c.s>6+c.v*(town==='5'||town==='36'?2.2:1.2)&&c.k<limit&&!this.cars.some(o=>o!==c&&o.path===main&&o.k===c.k+1&&Math.abs(o.s-c.s)<14)&&!(along&&this.beside(c,c.k+1))){c.k++;c.drift=-1}
    }
   }
   const way=this.blocked(c,bus);if(way!=null)see(c.s+way,0)
   // Nose to nose with the tram, which can neither turn nor back up: the car gives way backwards.
   // So it does before a tram of the other direction that stands and waits for it.
   const met=railed&&c.jam>6?this.free(c,5,q=>q.of.tram&&q.of!==bus&&q.of.v<.2&&Math.cos(q.h-c.path.heading(c.s))<0,0,odd):null
   // And whoever stands on the rails before one that waits for it, with the tram on its own way too: until the tram gets past, and then it waits a little.
   const bars=c.gives=railed&&c.jam>6&&(way!=null||met!=null||!!c.gives)&&this.trams.bars(c,this.seen,c.gives)&&this.rear(c);c.shy=bars?4:Math.max(0,(c.shy||0)-dt);if(c.shy)see(c.s,0)
   // Whoever stands close behind it goes back first, and so on along the queue.
   c.yields=Math.max(0,(c.yields||0)-dt);if(railed&&(way!=null&&way<3&&c.jam>6&&bus.v<.2||met!=null||bars||c.yields>0)){
    const o=this.cars.find(o=>o!==c&&!o.away&&o.path===c.path&&Math.abs(o.k+o.drift-c.k)<.75&&o.s<c.s&&o.s>c.s-c.length-1.6);if(c.yields>0)see(c.s,0)
    if(o){if(o.v<.2)o.yields=.3}else if(this.rear(c)){c.s-=.8*dt;c.rolled=(c.rolled||0)-.8*dt}
   }
   const folk=this.walkers?.hold(c);if(folk!=null)see(c.s+folk+2,0)
   if(!c.siren)for(const l of c.path===main?signals:oppSignals){
    const line=early.get(l)>c.s-.5?early.get(l):l.s,d=line-c.s
    if(d>-.5&&d<90&&aspect(l,time)!=='green'&&(aspect(l,time)!=='amber'||d>c.v*c.v/(5*Math.min(1,this.weather.grip/5))))see(line,0)
   }
   let want=c.path.limitAt(c.s)/3.6*c.haste*this.weather.pace;for(const d of [0,6,13,22])want=Math.min(want,Math.hypot(c.path.ease[Math.min(c.path.length,Math.round(c.s+d))]*1.12,Math.sqrt(2.4*d)))
   // Beside the trolley's nose where its own lane is about to end: get ahead in time or, with others in the way, let the trolley go first.
   if(c.path===main&&!bus.free&&bus.v>2&&(c.k>0&&main.open(c.s+50)-1<c.k||railed&&this.joins(c))&&c.s>bus.s+2.6&&c.s-c.length<bus.s+6){if(gap>16&&this.first(c,bus))want=Math.max(want,bus.v+3);else if(c.s-c.length<bus.s+(this.weather.grip<5?6:2))see(c.s+.3,Math.max(0,bus.pace-3.5))}
   if(c.slow)want=c.slow
   // With the siren on it closes in on the trolley quickly.
   if(c.siren)want=Math.min(27,Math.max(want,bus.v+9))
   if(c.turn)want=Math.min(want,Math.hypot(4.4,Math.sqrt(3.2*Math.max(0,c.turn.s-c.s))))
   // Line 83: whoever would come to stand on a crossing, behind one who waits to turn left there, stops before it.
   if(town==='83'&&lead<1)for(const z of crossings){const at=c.path===main?z.s:z.opp,d=at-1.8-c.s,stand=c.s+gap-4;if(at!=null&&d>c.v*c.v/5+.5&&stand>at-1.8&&stand<at+c.length+.6)see(at+.2,0)}
   const f=this.weather,g=Math.max(.3,gap-2),star=2+Math.max(0,c.v*1.3/f.pace+c.v*(c.v-lead)/(5*Math.min(1,f.grip/5)))
   const a=1.6*(1-Math.min(3,(c.v/want)**4)-(gap<Infinity?(star/g)**2:0))
   const was=c.v;c.v=Math.max(0,c.v+clamp(a,-Math.min(7,f.grip*.92),Math.min(1.6,f.grip*.5))*dt);c.slowing=(c.slowing||0)+(((was-c.v)/dt>.7||c.v<.3?1:0)-(c.slowing||0))*Math.min(1,dt*9);c.rolled=(c.rolled||0)+c.v*dt;c.turning=c.turn?c.turn.side:c.drift>.15?1:c.drift<-.15?-1:0;c.s+=c.v*dt
   if(c.s>endOf(c.path)-6)c.away=true
  }
 }
 beside(c,k){return this.trams.taken(c.path,c.s,c.length,s=>c.path.drive(s,k))}
 // Whether the lane of a car beside the tram's nose is about to lead onto the rails.
 joins(c){return [0,15,30,45].some(d=>Math.abs(c.path.drive(c.s+d,c.k)-guide(c.s+d))<2.45)}
 // Riders on the roadway (riders.js): behind one until there is room to go by a good metre away, over the middle of the street if need be.
 mind(c,see,dt,bus){
  let want=0
  // Somebody is leaning out from the next lane: not beside them.
  if(c.k>0)for(const o of this.cars)if(o.veer>.5&&!o.away&&o.path===c.path&&o.k===c.k-1&&o.s>c.s)see(o.s-o.length,o.v)
  // Where its lane ends it comes in behind whoever rides beside it, or well before them.
  let ends=null;if(c.k>0)for(let d=0;d<=48;d+=4)if(c.path.laneCount(c.s+d)<=c.k){ends=c.s+d;break}
  for(const r of this.riders.list){
   // One who is just turning off is still in the way.
   if(r.way&&!r.away&&r.ws<7&&r.path===c.path&&(c.k+c.drift<.8||c.drift>.03||ends!=null&&ends<r.s+14)&&r.s+r.ws>c.s-c.length-2){if(c.veer>.05&&r.s+r.ws<c.s+4)want=Math.max(want,c.veer);else if(r.s>c.s)see(r.s-1.5,r.v)}
   if(r.away||r.way||r.path!==c.path||r.foot&&r.side>.4)continue
   const d=r.s-c.s;if(d>60||d<-c.length-14)continue
   if(ends!=null&&r.side<=.2){const T=(ends-c.s)/Math.max(3,c.v),u=d+(r.v-c.v)*T,w=u+(r.v-c.v)*2.5;if(Math.min(u,w)<6&&Math.max(u,w)>-c.length-3)see(Math.max(ends-1,c.s+.2),0)}
   // Turning right across their way: they go first, unless they stand, or ride behind it in the same lane.
   if(c.turn?.side>0&&c.turn.s-c.s<28&&(r.side>.2||d>-c.length)&&(r.v>.4||!(c.jam>3))){const e=c.turn.s+3-r.s;if(e>-2.5&&e<6+Math.max(r.v,2.4)*3||r.dir<0&&e<0&&e>-14)see(c.turn.s-.5,0)}
   // Past them, with a metre to spare or they faster than that: back to its own side.
   if(c.k+c.drift>.8||d<-c.length-(r.v>c.v+.5?2:1.5))continue
   if(r.side>.2){if(r.held>3&&d>2+c.v*c.v/4)see(r.s-1.4,r.v);continue}
   const wide=c.length>6?1.25:.95,need=Math.max(c.path.drive(r.s,c.k+c.drift),c.path.drive(r.s+c.length/2,c.k+c.drift))+wide+1.32-this.riders.off(r);if(need<=0)continue
   const beside=d<1.4
   // Its own lane has ended and it comes over just where they ride: back behind them, or well out until it is past.
   if(beside&&c.drift>.03){if(d>-3.5)see(c.s+.3,Math.max(0,r.v-1.5));else if(!this.coming(c,30))want=Math.max(want,need);else c.drift=Math.min(1,c.drift*Math.exp(dt*1.1))}
   // Alongside it only keeps what it has: one who rides up beside a standing car does not push it over.
   if(beside)want=Math.max(want,Math.min(need,c.veer||0))
   else if(d<18+Math.max(0,c.v-r.v)*3&&this.past(c,r,need,bus)){want=Math.max(want,need);if((c.veer||0)<need-.35)see(r.s-2.2,r.v)}
   else see(r.s-2.4,r.v)
  }
  // Face to face with somebody it straightens up little by little even so.
  c.lean=want;c.veer=(c.veer||0)+clamp(want-(c.veer||0),-Math.max(Math.min(.8,c.v*.3),c.jam>3?.15:0)*dt,Math.min(1.05,c.v*.3)*dt)
 }
 // Whether anybody comes the other way within so many metres.
 coming(c,far){const other=c.path===main?opp:main,s=other.project(...c.path.at(c.s)).s,near=(at,len)=>at<s+c.length+4&&s-at<far;return other===main&&!this.bus.free&&near(this.bus.s,this.bus.length)||this.cars.some(o=>!o.away&&o.path===other&&near(o.s,o.length))}
 // Whether there is room to pass a rider now: in the next lane, or in the oncoming one where only a line parts them.
 past(c,r,need,bus){
  if(c.turn||c.path.limitAt(c.s)>60)return false
  // It gains speed on the way: on the whole nearly as fast as it will be in the end.
  const p=c.path,rel=Math.max(1.6,((Math.min(p.limitAt(c.s)/3.6*.9*this.weather.pace,r.v+6)-r.v)*2+c.v-r.v)/3),T=(r.s-c.s+c.length+4)/rel,end=r.s+r.v*T+c.length+5
  if(T>11)return false
  for(const d of [0,.5,1])if(Math.abs(p.curvature(clamp(r.s+(end-r.s)*d,6,p.length-6)))>.02)return false
  for(const l of p===main?signals:oppSignals)if(l.s>c.s&&l.s<end)return false
  const free=(s,len,v)=>s<c.s-c.length-4-Math.max(0,v-c.v)*T*.7||s-len>end-r.v*T*.4&&v>r.v
  if(p===main&&!bus.free&&bus.s>c.s-c.length-2&&bus.s-bus.length<end)return false
  for(const o of this.cars)if(o!==c&&!o.away&&o.path===p&&(Math.abs(o.k+o.drift-1)<.9||o.k===0&&o.s>r.s)&&!(o.k===0&&o.s<c.s)&&!free(o.s,o.length,o.v))return false
  // Not out onto the rails of a tram.
  if(railed)for(const d of [0,.33,.67,1]){const s=clamp(c.s+(end-c.s)*d,1,p.length-1),o=p.drive(s,c.k),near=o=>[rail,oppRail].some(l=>{const q=l.project(...p.at(s,o));return q.s>0&&q.s<l.length&&Math.abs(q.off)<2.5});if(near(o-need)&&!near(o))return false}
  if(along&&this.trams.taken(p,end,end-c.s+c.length,s=>p.drive(s,c.k)-need))return false
  if(p.open(r.s)>1&&p.open(end)>1)return true
  // One lane each way: how far over the line it has to go, and who comes.
  const half=p.halfAt(r.s),edge=p.drive(r.s,0)-need-(c.length>6?1.25:.95);if(edge>-half+.15)return true
  const other=p===main?opp:main,at=p.at(r.s),q=other.project(...at,r.near??null);r.near=q.s
  if(!(q.off<0&&-q.off-half-other.halfAt(q.s)<1.2&&Math.cos(p.heading(r.s)-other.heading(q.s))<-.8))return false
  // Whoever comes has to be past this car too, not only past the rider: it is still that far behind.
  const come=(s,len,v)=>s-len<q.s+r.s-c.s+c.length+3&&q.s-s<T*(Math.max(v,7)+r.v)+18
  if(other===main&&!bus.free&&come(bus.s,bus.length,bus.v))return false
  return !this.cars.some(o=>!o.away&&o.path===other&&come(o.s,o.length,o.v))
 }
 // Whether a car beside a trolley that has stood for a while gets by: waiting for each other they would stay for good.
 room(c,bus){
  if(!(this.waited>4))return false
  // On line 83 its lane has to go on until it is past: at s 1462 the lanes on the left end, and it came over into the side of the trolley.
  if(town==='83')for(let s=c.s;s<bus.s+c.length+3;s++)if(c.path.laneCount(s)-1<c.k)return false
  for(let d=-1;d<bus.s-c.s+c.length+3;d+=1){
   // The whole car stands where the lane of its nose is: on line 2, where lanes shift towards the kerb after a bend, that is nearer.
   // Nor is there any where its lane ends before it is past: it would come over into the side of the trolley.
   if(c.k>0&&c.path.open(c.s+d)-1<c.k)return false
   const s=c.s+d,lane=c.path.drive(s,c.k+c.drift),[x,y]=c.path.at(s,narrow?Math.max(lane,c.path.drive(s+c.length,c.k+c.drift)):lane),h=c.path.heading(s)
   for(const q of bus.boxes){const dx=x-q.at[0],dy=y-q.at[1],cos=Math.cos(q.h),sin=Math.sin(q.h),side=(narrow?1.3:1.05)+.35*Math.abs(Math.sin(h-q.h));if(Math.abs(dx*cos+dy*sin)<q.half+side&&Math.abs(dx*sin-dy*cos)<1.275+side)return false}
  }
  return true
 }
 // Whether a car may go back: not into a tram that stands right behind it, ours or another.
 rear(c){
  const all=[this.bus,...this.trams.list.filter(t=>!t.away).map(t=>({boxes:this.trams.parts(t)}))],near=back=>{const s=c.s-c.length/2-back,at=c.path.at(s,c.path.drive(c.s,c.k+c.drift));return all.filter(b=>touch(at,c.path.heading(s),c.length/2+back/3,c.length>6?1.3:.97,b))}
  const now=near(0);return near(.6).every(b=>now.includes(b))
 }
 // How far a car can go before the trolley stands in its way, whatever the angle. Cars
 // going the same way use this only when the trolley is turned across the road.
 blocked(c,bus){
  const [mx,my]=bus.point(bus.length/2),[x0,y0]=c.path.at(c.s,0);if(Math.hypot(x0-mx,y0-my)>48)return null
  const parts=bus.boxes.filter(q=>c.path!==main||bus.free||Math.abs(Math.sin(main.heading(bus.s-6)-q.h))>=.3);if(!parts.length)return null
  for(let d=0;d<34;d+=1.5){
   const s=c.s+d;if(s>endOf(c.path)-2)break
   const [x,y]=c.path.at(s,c.path.drive(s,c.k+c.drift)-(c.veer||0)*(c.lean>0?1:Math.max(0,1-d/6))),h=c.path.heading(s)
   for(const q of parts){const dx=x-q.at[0],dy=y-q.at[1],cos=Math.cos(q.h),sin=Math.sin(q.h),side=.9+.35*Math.abs(Math.cos(h-q.h));if(Math.abs(dx*cos+dy*sin)<q.half+side&&Math.abs(dx*sin-dy*cos)<1.275+side)return Math.max(0,d-1)}
   // In a bend its body cuts the corner: past the nose of a tram that has to fit as well.
   if(railed&&d<16&&touch(c.path.at(s-c.length/2,c.path.drive(s,c.k+c.drift)),c.path.heading(s-c.length/2),c.length/2,c.length>6?1.3:.97,bus))return Math.max(0,d-1)
  }
  return null
 }
 // The car touching the trolley, if any, on either side of the street.
 hit(bus){
  for(const t of this.trams.list)if(!t.away)for(const q of this.trams.parts(t)){const r=touch(q.at,q.h,q.half,q.wide,bus);if(r)return {car:t,...r}}
  for(const c of this.cars){
   if(c.away||c.path===main&&(c.s-bus.s>10||bus.s-c.s>bus.length+6))continue
   const {at,h}=this.pose(c),r=touch(at,h,c.length/2-.1,c.shade===6?1.2:c.shade===7?.98:.85,bus);if(r)return {car:c,...r}
  }
 }
}
// Two turned boxes touch only if their shadows overlap along the sides of both.
function touch(at,h,half,wide,bus){
 for(const q of bus.boxes){
  const cos=Math.cos(q.h),sin=Math.sin(q.h),dx=at[0]-q.at[0],dy=at[1]-q.at[1];if(Math.hypot(dx,dy)>16)continue
  const along=dx*cos+dy*sin,side=dx*sin-dy*cos,t=Math.abs(Math.sin(h-q.h)),u=Math.abs(Math.cos(h-q.h))
  const ahead=dx*Math.cos(h)+dy*Math.sin(h),aside=dx*Math.sin(h)-dy*Math.cos(h)
  if(Math.abs(along)<q.half+half*u+wide*t&&Math.abs(side)<1.225+wide*u+half*t&&Math.abs(ahead)<half+q.half*u+1.225*t&&Math.abs(aside)<wide+q.half*t+1.225*u)return {along,side}
 }
 return null
}
