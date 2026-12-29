// The Kalev stadium on Juhkentali: two banks of seats that curve along the running track, open to the sky, with the
// commentators' box on the western one. Plan from OpenStreetMap and the aerial photo; the heights are a guess from the plan's seven metres.
import {height} from './relief.js'
import {part,shade} from './majad.js'
import {Site,flat,frame} from './kohaabi.js'
import {lite} from './lite.js'
const CON=0xb3b1aa,SEATS=[0x77736b,0x6c6963,0x827d73],WHITE=0xe9e8e3
// Outer and inner edge of each bank, from south to north.
const WEST=[[[2476.2,-876.4],[2465.6,-848.8],[2460.8,-828.5],[2456.6,-800],[2460.8,-773.9],[2467.6,-747.3],[2475.4,-728.6]],[[2492.1,-868.4],[2482,-843.8],[2477.9,-825.5],[2476,-807.4],[2476.6,-789.2],[2480.9,-765],[2489.3,-734.7]]]
const EAST=[[[2594.8,-877.3],[2607.7,-842.2],[2612.9,-801.6],[2611.8,-781.3],[2607.8,-761.8],[2595.9,-728.6]],[[2578.7,-868.7],[2588.9,-843.8],[2595.1,-807.6],[2594,-790],[2592,-771.2],[2580.5,-736.2]]]
const along=l=>{const d=[0];for(let i=1;i<l.length;i++)d.push(d[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return t=>{const s=t*d.at(-1);let i=1;while(i<l.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]);return [l[i-1][0]+(l[i][0]-l[i-1][0])*k,l[i-1][1]+(l[i][1]-l[i-1][1])*k]}}
const TOP=6.2,LOW=1.1
export const stadium={name:'kalev',at:[2535,-800],far:420,lines:2600,
 gone:[WEST,EAST].map(([o,i])=>[...o,...[...i].reverse()]),
 *build(){
  const b=new Site(2535,-800,null,707),z0=b.base,rows=lite?9:18,parts=13
  for(const [o,i] of [WEST,EAST]){
   const out=along(o),inn=along(i),east=o===EAST[0],P=(t,u,z)=>{const p=inn(t),q=out(t);return [p[0]+(q[0]-p[0])*u,z,p[1]+(q[1]-p[1])*u]}
   // Seen from the track the western bank runs the other way round, so its faces turn over.
   const q=(a,c,d,e,t,ink,uv)=>east?b.quad(a,c,d,e,'eri',uv||(t==='krohv'?flat():part(t)),ink):b.quad(c,a,e,d,'eri',uv||(t==='krohv'?flat():part(t)),ink)
   const under=(t,u)=>{const p=P(t,u,0);return height(p[0],p[2])-z0-.5}
   for(let k=0;k<parts;k++){
    // A stair between every two blocks, as pale stripes in the aerial photo.
    for(const [s,e,stair] of [[k/parts,(k+.09)/parts,true],[(k+.09)/parts,(k+1)/parts,false]]){
     for(let r=0;r<rows;r++){const u=r/rows,v=(r+1)/rows,z=LOW+(TOP-LOW)*u,w=LOW+(TOP-LOW)*v,ink=stair?CON:shade(SEATS[(k*7+r)%3],.95+((k*5+r*3)%7)*.015)
      q(P(e,u,z),P(s,u,z),P(s,u,w),P(e,u,w),'krohv',shade(CON,.5));q(P(e,u,w),P(s,u,w),P(s,v,w),P(e,v,w),'krohv',ink)}
     // The low wall in front and the tall one behind.
     q(P(e,0,under(e,0)),P(s,0,under(s,0)),P(s,0,LOW),P(e,0,LOW),'betoon',CON)
     q(P(s,1,under(s,1)),P(e,1,under(e,1)),P(e,1,TOP+1),P(s,1,TOP+1),'betoon',CON);q(P(e,.985,TOP),P(s,.985,TOP),P(s,.985,TOP+1),P(e,.985,TOP+1),'betoon',CON);q(P(e,.985,TOP+1),P(s,.985,TOP+1),P(s,1,TOP+1),P(e,1,TOP+1),'krohv',shade(CON,1.08))
    }
    // Buttresses on the outer wall.
    {const p=P(k/parts,1,0),n=P(k/parts,0,0),a=Math.atan2(p[2]-n[2],p[0]-n[0]);b.cube(frame(p[0],p[2],a),0,.45,-.3,.3,under(k/parts,1),TOP+.4,shade(CON,.92),'betoon')}
    yield
   }
   for(const [t,turn] of [[0,true],[1,false]])for(let r=0;r<rows;r++){const u=r/rows,v=(r+1)/rows,w=LOW+(TOP-LOW)*v,l=[P(t,u,under(t,u)),P(t,v,under(t,v)),P(t,v,w),P(t,u,w)];turn?q(...l,'krohv',shade(CON,.94)):q(l[1],l[0],l[3],l[2],'krohv',shade(CON,.94))}
  }
  // The box of the commentators on the back of the western bank.
  {const at=frame(2459.3,-800,0);b.cube(at,-3,3,-11.5,11.5,height(2456,-800)-z0-.5,TOP+1,shade(CON,1.05),'betoon');b.cube(at,-3,3,-11.5,11.5,TOP+1,TOP+3.9,WHITE);b.cube(at,-3.3,3.6,-11.9,11.9,TOP+3.9,TOP+4.2,0x4a4f52)
   for(let i=0;i<8;i++)b.cube(at,3,3.05,-11+i*2.8,-8.6+i*2.8,TOP+1.7,TOP+3.4,0x2b363c)}
  return [b.finished({reach:900})]}}
