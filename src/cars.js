// Other traffic on both carriageways. Each car follows the one ahead in its lane,
// the signals and the trolley, using the intelligent driver model.
import {main,opp,outward,signals,oppSignals,aspect,guide,clamp} from './road.js'
// The last of the opposite carriageway is the same road as the start of ours.
// Cars coming the other way leave before the turning loop at Mustamäe, where the trolley stands
// at the start of a run back; they also move to the kerb lane in good time.
const edge=outward?opp.length-102:opp.project(...main.at(44)).s
// Places where the two directions cut across each other, as [opposite way, our way].
const cuts=[];for(let s=10;s<opp.length-10;s+=4){const [x,y]=opp.at(s),q=main.project(x,y),turn=Math.abs(Math.sin(main.heading(q.s)-opp.heading(s)));if(Math.abs(q.off)<2.2&&q.s>5&&q.s<main.length-5&&turn>.6&&!cuts.some(c=>Math.abs(c[0]-s)<30))cuts.push([s,q.s])}
const endOf=path=>path===opp?edge:path.length
// The same few models in many colours; now and then a taxi or a city bus of another line.
const paints=[null,'#c9ccd0','#1d2125','#7c1f24','#24508c','#e9e9e6','#5b6a58','#8d9298','#b4522c','#2f6d6a','#d8c79a','#3a3f63']
function looks(i){
 if(i===5||i===17)return {shade:6,length:12,line:i===5?'33  VÄIKE-ÕISMÄE':'24  RANDLA',paint:null}
 // What is seen on Tallinn's streets: estate cars, hatchbacks, a few saloons, white vans.
 const shade=[8,0,9,1,7,8,3,9,4,8,2,7,9,0,8][i%15],van=shade===7,paint=van?['#eceeee','#eceeee','#d9dcdd','#e7e9e8','#3b4a5c'][i%5]:paints[1+i*5%(paints.length-1)]
 return {shade,length:{7:5.9,8:4.7,9:4.05}[shade]||4.5,paint:shade===2?null:paint,taxi:i%11===3&&!van&&shade<7}
}
export class Traffic{
 constructor(seed=7,count=30,weather={grip:7.8,pace:1}){
  this.weather=weather
  let v=seed
  this.rnd=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296}
  this.cars=[]
  for(let i=0;i<count;i++){
   const path=i%2?opp:main
   this.cars.push({id:i,path,s:0,k:i%4<2?1:0,v:7,haste:.9+this.rnd()*.2,...looks(i),drift:0,way:0})
  }
 }
 // Traffic keeps to the surroundings of the trolley, from well behind it to well ahead.
 spread(bus){
  const q=opp.project(...main.at(bus.s,0)).s;let a=0,b=0
  for(const c of this.cars){const n=c.path===main?a++:b++;c.s=c.path===main?bus.s-150+n*46+(bus.s-150+n*46>bus.s-30?45:0):q-560+n*50;c.s+=this.rnd()*16;c.k=Math.min(c.k,c.path.laneCount(c.s)-1);c.away=c.s<4||c.s>endOf(c.path)-6;c.drift=0}
 }
 recycle(c,bus){
  if(this.here==null||Math.abs(this.hereAt-bus.s)>15){this.here=opp.project(...main.at(bus.s,0),this.here).s;this.hereAt=bus.s}
  const at=c.path===main?bus.s:this.here,d=c.s-at,far=c.path===main?(d>560||d<-240):(d>260||d<-640)
  if(!far&&!c.away)return
  // Come back at the edge of sight: slow streets feed cars in from behind, or from ahead.
  const s=c.path===main?(d>0&&this.rnd()<.55||bus.pace<3?at-200-this.rnd()*30:at+430+this.rnd()*110):at-520-this.rnd()*110
  if(s<5||s>endOf(c.path)-8||this.cars.some(o=>o!==c&&!o.away&&o.path===c.path&&Math.abs(o.s-s)<15)){c.away=true;return}
  Object.assign(c,{s,away:false,v:7,drift:0,k:this.rnd()<.45?0:Math.max(0,Math.min(1,c.path.laneCount(s)-1))})
 }
 pose(c){
  const off=c.path.drive(c.s,c.k+c.drift)
  return {at:c.path.at(c.s-c.length/2,off),h:c.path.heading(c.s-c.length/2)}
 }
 step(dt,time,bus){
  const tail=bus.s-12
  for(const c of this.cars){
   this.recycle(c,bus);if(c.away)continue
   const limit=!outward&&c.path===opp&&c.s>edge-320?0:Math.max(0,c.path.laneCount(c.s)-1)
   if(c.k>limit&&c.drift===0){c.drift=c.k-limit;c.k=limit}
   c.drift*=Math.exp(-dt*1.1);if(Math.abs(c.drift)<.01)c.drift=0
   let gap=Infinity,lead=0
   const see=(s,v)=>{const d=s-c.s;if(d>-1.5&&d<gap){gap=d;lead=v}}
   for(const o of this.cars)if(o!==c&&!o.away&&o.path===c.path&&Math.abs(o.k+o.drift-c.k)<.75&&o.s>c.s)see(o.s-o.length,o.v)
   // Where the streets cross, the trolley goes first.
   if(c.path===opp)for(const [at,ours] of cuts){const d=ours-bus.s;if(c.s<at-5&&at-c.s<60&&d>-15&&(d<9||d/Math.max(1.5,bus.v)<6))see(at-8,0)}
   if(c.path===main){
    const mate=k=>this.cars.some(o=>o!==c&&o.path===main&&o.k===k&&Math.abs(o.s-c.s)<11),clear=c.s<tail-9||c.s-c.length>bus.s+9
    // Leave a lane that only turns right well before the junction.
    if(c.v>3&&c.k===0&&c.drift===0&&main.value(main.skip,c.s+45)>.25&&limit>0&&clear&&!mate(1)){c.k=1;c.drift=-1}
    // Beside the trolley: drop back or draw ahead when it moves over.
    // A long vehicle needs the whole width of a tight bend, and a lane that ends beside
    // it is no place to be: wait behind.
    const tight=main.value(main.swing,c.s+6)>.35||main.value(main.swing,bus.s+4)>.35,ends=main.laneCount(c.s+28)-1<c.k
    if((tight||ends)&&c.s<bus.s+3&&c.s>tail-14){if(c.s>tail-1)see(c.s+.3,Math.max(0,bus.pace-3.5));else see(tail,bus.pace)}
    if(!clear&&c.s>tail&&c.s-c.length<bus.s){
     const off=c.path.drive(c.s,c.k+c.drift),
      // Where its lane is about to lead it counts too.
      soon=guide(bus.s+45)-guide(bus.s)+bus.off,next=c.path.drive(c.s+45,c.k+c.drift),side=Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off),Math.abs(soon-next))
     if(side<2.75){if(c.s<bus.s+2.6)see(c.s+.3,Math.max(0,bus.pace-3));else gap=Infinity}
    }
   }
   if(c.path===main&&bus.s>c.s-2&&tail>c.s-c.length){
    const off=c.path.drive(c.s,c.k)
    // Where the street widens its lane may lead into the trolley only a little later.
    const then=c.path.drive(c.s+9,c.k)
    if(Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off),Math.abs(bus.tail.off-then))<2.55){
     see(tail,bus.pace)
     // Pull out around a trolley standing at a stop when the next lane is free.
     if(bus.pace<2&&tail-c.s<34&&tail-c.s>6&&c.k<limit&&!this.cars.some(o=>o!==c&&o.path===main&&o.k===c.k+1&&Math.abs(o.s-c.s)<14)){c.k++;c.drift=-1}
    }
   }
   const way=this.blocked(c,bus);if(way!=null)see(c.s+way,0)
   const folk=this.walkers?.hold(c);if(folk!=null)see(c.s+folk+2,0)
   for(const l of c.path===main?signals:oppSignals){
    const d=l.s-c.s
    if(d>-.5&&d<90&&aspect(l,time)!=='green'&&(aspect(l,time)!=='amber'||d>c.v*c.v/(5*Math.min(1,this.weather.grip/5))))see(l.s,0)
   }
   let want=c.path.limitAt(c.s)/3.6*c.haste*this.weather.pace;for(const d of [0,6,13,22])want=Math.min(want,Math.hypot(c.path.ease[Math.min(c.path.length,Math.round(c.s+d))]*1.12,Math.sqrt(2.4*d)))
   if(c.slow)want=c.slow
   const f=this.weather,g=Math.max(.3,gap-2),star=2+Math.max(0,c.v*1.3/f.pace+c.v*(c.v-lead)/(5*Math.min(1,f.grip/5)))
   const a=1.6*(1-Math.min(3,(c.v/want)**4)-(gap<Infinity?(star/g)**2:0))
   const was=c.v;c.v=Math.max(0,c.v+clamp(a,-Math.min(7,f.grip*.92),Math.min(1.6,f.grip*.5))*dt);c.slowing=(c.slowing||0)+(((was-c.v)/dt>.7||c.v<.3?1:0)-(c.slowing||0))*Math.min(1,dt*9);c.rolled=(c.rolled||0)+c.v*dt;c.turning=c.drift>.15?1:c.drift<-.15?-1:0;c.s+=c.v*dt
   if(c.s>endOf(c.path)-6)c.away=true
  }
 }
 // How far a car can go before the trolley stands in its way, whatever the angle. Cars
 // going the same way use this only when the trolley is turned across the road.
 blocked(c,bus){
  const [mx,my]=bus.point(6),[x0,y0]=c.path.at(c.s,0);if(Math.hypot(x0-mx,y0-my)>48)return null
  if(c.path===main&&Math.abs(Math.sin(main.heading(bus.s-6)-bus.h))<.3)return null
  const cos=Math.cos(bus.h),sin=Math.sin(bus.h)
  for(let d=0;d<34;d+=1.5){
   const s=c.s+d;if(s>endOf(c.path)-2)break
   const [x,y]=c.path.at(s,c.path.drive(s,c.k+c.drift)),dx=x-mx,dy=y-my,h=c.path.heading(s),side=.9+.35*Math.abs(Math.cos(h-bus.h))
   if(Math.abs(dx*cos+dy*sin)<6+side&&Math.abs(dx*sin-dy*cos)<1.275+side)return Math.max(0,d-1)
  }
  return null
 }
 // The car touching the trolley, if any, on either side of the street.
 hit(bus){
  for(const c of this.cars){
   if(c.away||c.path===main&&Math.abs(c.s-bus.s+4)>14)continue
   const {at,h}=this.pose(c),half=c.length/2-.1,cos=Math.cos(bus.h),sin=Math.sin(bus.h)
   const [mx,my]=bus.point(6),dx=at[0]-mx,dy=at[1]-my;if(Math.hypot(dx,dy)>15)continue
   const along=dx*cos+dy*sin,side=dx*sin-dy*cos,t=Math.abs(Math.sin(h-bus.h)),u=Math.abs(Math.cos(h-bus.h)),wide=c.shade===6?1.2:c.shade===7?.98:.85
   // Two turned boxes touch only if their shadows overlap along the sides of both.
   const ahead=dx*Math.cos(h)+dy*Math.sin(h),aside=dx*Math.sin(h)-dy*Math.cos(h)
   if(Math.abs(along)<6+half*u+wide*t&&Math.abs(side)<1.225+wide*u+half*t&&Math.abs(ahead)<half+6*u+1.225*t&&Math.abs(aside)<wide+6*t+1.225*u)return {car:c,along,side}
  }
 }
}
