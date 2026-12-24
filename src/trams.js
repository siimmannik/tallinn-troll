// Trams on their own tracks. At our street they wait for a gap; the cars then let them
// over, but the trolley always goes first.
import {tracks,along,clear} from './branches.js'
import {aspect,main} from './road.js'
export const joints=[0,11.3,21.3,30.7],LONG=31
export class Trams{
 constructor(rnd){
  this.rnd=rnd;this.list=[]
  for(const t of tracks)for(let i=0;i<(t.way.length>900?3:1);i++)this.list.push({...t,s:0,v:0,length:LONG,tram:true,away:true,rest:i*14+rnd()*12,slowing:0,first:true})
 this.over=this.list
  if(along)this.list.push({...along,meets:[],s:0,v:0,length:LONG,tram:true,street:true,away:true,rest:rnd()*8,slowing:0,first:true})
 }
 // The middle and direction of each of the three cars.
 parts(t){return [0,1,2].map(i=>{const a=t.way.at(t.s-joints[i]),b=t.way.at(t.s-joints[i+1]);return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],h:Math.atan2(a[1]-b[1],a[0]-b[0]),half:(joints[i+1]-joints[i])/2,wide:1.2}})}
 // Along the street among the cars: our lights, its own stops, and whoever stands on the rails ahead.
 along(t,dt,g){
  let room=1e3;t.m=main.project(...t.way.at(t.s)).s
  for(const {at,g:l} of t.lights){const d=at-1-t.s,c=aspect(l,g.time);if(d>-.5&&d<90&&c!=='green'&&(c!=='amber'||d>t.v*t.v/2.4))room=Math.min(room,Math.max(0,d-.5))}
  const next=t.stops.find(s=>s[0]>t.s-.5&&s!==t.done);t.gate=null;if(next){if(next[0]-t.s<1&&t.v<.15){t.halt=(t.halt||0)+dt;if(next[1]&&t.halt<20)t.gate=[main.project(...t.way.at(t.s-LONG)).s,main.project(...t.way.at(t.s)).s];if(t.halt>22){t.done=next;t.halt=0}}room=Math.min(room,Math.max(0,next[0]-t.s))}
  for(let d=1;d<60;d+=2){const [x,y]=t.way.at(t.s+d);if(g.boxes(x,y,45).some(q=>q.of!==t&&inside(q,x,y,1.6))){room=Math.min(room,Math.max(0,d-4));break}}
  let top=10.5;for(let d=0;d<50;d+=5){const k=Math.abs(Math.sin(t.way.heading(Math.min(t.way.length,t.s+d+6))-t.way.heading(t.s+d)))/6;if(k>.004)top=Math.min(top,Math.hypot(Math.max(3,Math.sqrt(.7/k)),Math.sqrt(1.8*Math.max(0,d-3))))}
  const want=Math.min(top,Math.sqrt(2*1*room)),was=t.v;t.v=Math.max(0,t.v+Math.max(-1.8,Math.min(.9,(want-t.v)*1.5))*dt);if(room<.3&&t.v<.4)t.v=0
  t.slowing+=((was-t.v>dt*.4||t.v<.2?1:0)-t.slowing)*Math.min(1,dt*6);t.s+=t.v*dt;t.wait=t.v<.2?t.wait+dt:0
  if(t.s>t.way.length-2||Math.min(this.far(t.way,t.s,g.bus),this.far(t.way,t.s-LONG,g.bus))>470)Object.assign(t,{away:true,rest:12+this.rnd()*38})
 }
 far(way,s,b){const [x,y]=way.at(s);return Math.hypot(x-b.x,y-b.y)}
 step(dt,g){
  const b=g.bus
  for(const t of this.list){
   if(t.away){
    if((t.rest-=dt)>0)continue
    // Come in where the track starts, or on a long line just out of sight.
    let s=t.way.length>900?LONG+this.rnd()*(t.way.length-LONG-40):LONG+1
    const d=this.far(t.way,s,b),back=this.far(t.way,s-LONG,b),most=t.way.length>900?420:380
    if(d>most||!t.first&&Math.min(d,back)<(t.way.length>900?170:55)||t.meets.some(m=>s>m.from-6&&s<m.to+LONG+4)||this.list.some(o=>o!==t&&!o.away&&o.way===t.way&&Math.abs(o.s-s)<90)){t.rest=1+this.rnd()*2;continue}
    Object.assign(t,{s,v:7,away:false,wait:0,sure:null,zone:[],claims:[],going:[],first:false});continue
   }
   if(t.street){this.along(t,dt,g);continue}
   let room=1e3;t.claims=[]
   // Halves of the street that lie closer together than a tram is long are crossed in one go.
   for(let i=0;i<t.meets.length;){
    let j=i+1;while(j<t.meets.length&&t.meets[j].from-t.meets[j-1].to<LONG+6)j++
    const all=t.meets.slice(i,j),d=all[0].from-2.5-t.s;i=j
    if(t.s>all.at(-1).to+LONG+1||d>70)continue
    if(d<25)t.claims.push(...all)
    if(t.sure===all[0])continue
    // Decided while there is still room to stop; after that it goes through.
    // Nor does it set out when the trolley stands where the rails lead after the crossing.
    let free=true;for(let e=all[0].from-2;free&&e<all.at(-1).to+12;e+=2){const [x,y]=t.way.at(e);if(b.boxes.some(q=>inside({...q,wide:1.28},x,y,1.5)))free=false}
    if(free&&all.every(m=>clear(m,(m.to-all[0].from+LONG+8+Math.max(0,d))/6.5,g,null,t.wait>5))){if(d<3+t.v*t.v/2.6){t.sure=all[0];t.zone=all}}
    else room=Math.min(room,Math.max(0,d-1))
   }
   for(const o of this.list)if(o!==t&&!o.away&&o.way===t.way&&o.s>t.s)room=Math.min(room,Math.max(0,o.s-LONG-12-t.s))
   // Somebody is standing on the track.
   for(let d=1;d<26;d+=2){const [x,y]=t.way.at(t.s+d);if(g.boxes(x,y,45).some(q=>q.of!==t&&(t.wait<25||q.of===b)&&inside(q,x,y,1.1))){room=Math.min(room,Math.max(0,d-3));break}}
   const curve=Math.abs(Math.sin(t.way.heading(t.s+9)-t.way.heading(t.s-5))),want=Math.min(curve>.12?4.6:10.5,Math.sqrt(2*1.1*room))
   const was=t.v;t.v=Math.max(0,t.v+Math.max(-2.2,Math.min(.9,(want-t.v)*1.5))*dt);t.slowing+=((was-t.v>dt*.4||t.v<.2?1:0)-t.slowing)*Math.min(1,dt*6)
   t.s+=t.v*dt;t.wait=t.v<.2?t.wait+dt:0;t.going=t.sure?t.zone.filter(m=>t.s<m.to+LONG):[]
   const d=Math.min(this.far(t.way,t.s,b),this.far(t.way,t.s-LONG,b))
   if(t.s>t.way.length+(t.way.length>900?0:6)||d>(t.way.length>900?470:420)){t.away=true;t.rest=12+this.rnd()*38}
  }
 }
}
export const inside=(q,x,y,by=0)=>{const dx=x-q.at[0],dy=y-q.at[1],c=Math.cos(q.h),s=Math.sin(q.h);return Math.abs(dx*c+dy*s)<q.half+by&&Math.abs(dx*s-dy*c)<q.wide+by}
