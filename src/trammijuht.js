// Drives the tram by itself, for the tests and the demonstration ride. Like a careful driver it looks
// at the rails ahead, the lights, the people at the crossings and whoever is about to go over the rails.
import {main,kit,street,signals,crossed,aspect,clamp,kopli,beyond,course} from './road.js'
import {inside,berth} from './trams.js'
import {rail} from './tramm.js'
import {height} from './relief.js'
// How far before a signal it aims to stop: line 2 has one at the foot of a slope, where it came to stand just behind it in the rain.
const SHORT=kopli?2.2:1
export function drive(g){
 const b=g.bus,out={gas:0,brake:0,turn:0}
 if(g.doors==='open'&&g.board<=0){if(!g.elsewhere&&g.ahead>25)return out;if(g.runner?.state!=='coming')g.toggleDoors();return out}
 if(g.doors!=='closed')return {...out,brake:1}
 // Slid a little past the place on snow: whoever stands there and does not drive on opens the doors too.
 if(g.stop&&g.atStop&&g.left<1.5&&g.left>-2){g.toggleDoors();return {...out,brake:1}}
 // Downhill the slope takes its share of the brake, so it begins earlier: also before a slope that only begins ahead.
 const f=b.hold2,[x1,y1]=main.at(b.s),[x2,y2]=main.at(Math.min(main.length,b.s+40)),dip=clamp(9.81*Math.max(-b.grade,b.v>3?(height(x1,y1)-height(x2,y2))/40:0)-.05,0,.55),firm=Math.min(1.15,rail.brake*f*.8)-dip*.7,soft=Math.min(.82,firm);let room=g.stop&&g.left>-2?Math.max(0,g.left):250,hard=.72
 const near=d=>{if(d<room)room=Math.max(0,d);if(d<b.v*b.v/1.7)hard=.9}
 // On amber it goes on only if it cannot stop, or gets there before the red even when it slows for a stop behind the light.
 // A second light close behind the first counts too: seen only from the first on, it came too late to stop on snow downhill.
 for(const l of signals){if(l.s<b.s-.5||l!==g.light&&l.s>b.s+20+b.v*b.v/(2*Math.max(.3,soft-dip)))continue;const c=aspect(l,g.time),d=l.s-b.s,late=c==='amber'&&d/Math.max(.5,b.v*.72)>l.green+(l.amber||3)-(g.time+l.shift)%l.cycle&&d>b.v*b.v/(f<.95?1.8*rail.brake*f-2*dip:3-3.4*dip);if(c!=='green'&&d>-.4&&(c!=='amber'||late||d>b.v*b.v/(1.8*firm)||g.halting===l.s)){near(d-SHORT);if(hard>.8)hard=1;g.halting=l.s}else if(c==='green'&&g.halting===l.s)g.halting=0}
 const u=b.shade,seen=g.walkers.ahead(u.s,u.off),folk=seen!=null&&Math.abs(beyond<12?course(seen+2.6):u.off)<beyond+(beyond<12?1:0)?seen:null;if(folk!=null&&(b.v<.5||folk-u.s>b.v*b.v/(2.2*firm)))near(folk-u.s-.5)
 // Whatever stands or drives on the rails, with the way that somebody driving ahead needs to stop himself; from further off the faster the tram goes.
 const reach=Math.min(110,14+b.v*b.v/(2*soft)+b.v*2),[x0,y0]=main.at(b.s+reach/2),boxes=g.traffic.boxes(x0,y0,reach/2+18).filter(q=>q.of!==u&&!q.of.tram)
 if(boxes.length)for(let d=.5;d<reach;d+=1.5){const s=b.s+d;if(s>main.length)break;const [x,y]=main.at(s),by=berth(s),q=boxes.find(q=>inside(q,x,y,by));if(q){near(d-3+(q.of.v>1&&Math.cos(q.h-main.heading(s))>.8?Math.max(q.of.v*1.2,q.of.v*q.of.v/2.6):0));break}}
 // One that has stood still for a while beside the rails waits for the tram: go.
 for(const c of g.traffic.cars)if(!c.away&&c.branch&&!(c.stuck>5&&b.v<1))c.branch.meets.forEach((m,i)=>{if(c.go>=i&&c.s<m.to+c.length)for(const r of m.rails||[]){const d=r.lo-2.5-b.s;if(r.path===main&&d>-2&&d<reach)near(d)}})
 // Cars still in the carriageway that the rails cut across.
 // Those that stand there for their own light would keep it waiting for good: after a while it edges in, and they let it. Not before a queue that creeps on: that clears the place by itself.
 for(const m of crossed){const d=m.from-3-b.s;if(d<-1.5||d>reach)continue;if(d<1.5&&g.still>20)g.edging=m;for(const c of g.traffic.cars)if(!c.away&&c.path===m.path&&!(g.edging===m&&c.v<.3&&c.jam>3)&&c.s>m.lo-1-c.v*1.6-(c.v>.5?2:0)&&c.s-c.length<m.hi+1){near(d);break}}
 // So does one that has been let out of a side street right onto that place.
 for(const m of crossed){const d=m.from-3-b.s;if(d>-1.5&&d<reach&&g.traffic.cars.some(c=>!c.away&&c.branch?.kind==='on'&&c.branch.path===m.path&&c.go>=0&&!(c.stuck>5)&&c.branch.s>m.lo-10&&c.branch.s-c.length<m.hi+1))near(d)}
 let top=Math.min(g.limit,main.limitAt(b.s+14))/3.6*.95*Math.min(1,g.weather.pace+.08)
 // A car beside the nose whose lane leads onto the rails is let go first.
 for(const c of g.traffic.cars)if(!c.away&&c.path===street&&c.s>u.s+2.6&&c.s-c.length<u.s+4&&g.traffic.joins(c))top=Math.min(top,Math.max(2.5,c.v-2))
 for(let d=0;d<70;d+=3){const e=Math.min(main.ease[Math.min(main.length,Math.round(b.s+d))],main.limitAt(b.s+d)/3.6*.95);if(e<top)top=Math.min(top,Math.hypot(e,Math.sqrt(2*soft*.8*Math.max(0,d-2))))}
 // Never so hard that the wheels slide: sliding they brake less.
 const most=Math.min(1,(rail.brake*f*.97/kit.brakes)**(1/1.2));hard=Math.min(most,hard+dip*.7)
 const safe=Math.min(top,Math.sqrt(Math.max(0,2*(soft-dip)*(room-.2))))
 if(b.v<safe-.35)out.gas=Math.min(.9,b.lightly)
 // The brake that takes it just to the place, with what the slope adds or takes away.
 const need=(room<240?b.v*b.v/(2*Math.max(.4,room-.15)):0)-9.81*Math.min(0,b.grade)*(b.v>.3?1:0);if(b.v>top+.1)out.brake=clamp((b.v-top)*.45+.3,0,hard)
 if(need>.62*soft&&room<120){out.gas=0;out.brake=Math.max(out.brake,clamp((need/kit.brakes)**(1/1.2)*1.02,.1,Math.min(most,Math.max(hard,.9*f))))}else if(room<4&&b.v>.4)out.gas=0
 if(room<.5&&b.v<.7)out.brake=.5+dip
 // On snow or wet leaves up a slope the wheels need sand; so they do when it has to stop at once.
 out.sand=!b.sanded&&b.sands>0&&(b.spin>.05&&b.v<2.5||b.slide>.2&&room<b.v*b.v/2+4)
 if(room<b.v*b.v/(2.6-1.6*dip)-1&&b.v>3)out.emergency=true
 return out
}
