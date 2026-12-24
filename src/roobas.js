// What a rail asks of the street beside it: where it crosses a carriageway, and which lights
// the tram goes by. Only geometry and times, no imports: road.js calls it for tram lines.
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
// Places where the rail cuts across a carriageway or comes into its lanes: `from`–`to` along the
// rail, `lo`–`hi` along the street. Where it only runs in a lane, cars just follow the tram.
export function cutting(rail,streets){
 const out=[]
 for(const path of streets){
  let now=null
  for(let s=4;s<rail.length-4;s++){
   const [x,y]=rail.at(s),q=path.project(x,y);if(q.s<3||q.s>path.length-3||Math.abs(q.off)>path.halfAt(q.s)+.6||Math.abs(Math.sin(turn(path.heading(q.s),rail.heading(s))))<.12)continue
   if(now&&s-now.to<8){now.to=s;now.lo=Math.min(now.lo,q.s);now.hi=Math.max(now.hi,q.s)}else out.push(now={path,from:s,to:s,lo:q.s,hi:q.s})
  }
 }
 // The body is wider than the rail and its corners swing out.
 return out.filter(m=>m.to-m.from>cutting.least).map(m=>({...m,from:m.from-2,to:m.to+2,lo:m.lo-2.4,hi:m.hi+2.4})).sort((a,b)=>a.from-b.from)
}
cutting.least=5
// Both halves of one crossing work together: the far half takes the times of the near one.
export function together(near,far,a,b){
 for(const l of far){const [x,y]=b.at(l.s);const o=near.map(n=>[Math.hypot(a.at(n.s)[0]-x,a.at(n.s)[1]-y),n]).sort((p,q)=>p[0]-q[0])[0];if(o&&o[0]<62)Object.assign(l,{cycle:o[1].cycle,green:o[1].green,shift:o[1].shift})}
}
// The light before a place where the rail cuts across a carriageway.
const guard=(m,street,own,other)=>(m.path===street?own:other).filter(l=>l.s<m.lo&&m.lo-l.s<48).at(-1)
// Where a tram has to get across, the cars' green is short enough to leave it the time, on both halves of the crossing.
export function makeRoom(rail,street,own,across,other){
 for(const m of cutting(rail,[street,across])){const l=guard(m,street,own,other);if(!l)continue;const g=Math.min(l.green,l.cycle-34),at=m.path.at(l.s);for(const [p,list] of [[street,own],[across,other]])for(const o of list)if(o!==l&&o.shift===l.shift&&o.cycle===l.cycle&&Math.hypot(p.at(o.s)[0]-at[0],p.at(o.s)[1]-at[1])<75)o.green=g;l.green=g}
}
// The tram's own lights. Beside the street it goes with the cars' green. Where it cuts across a
// carriageway it has a phase of its own, `alone`, that begins when the cars have had time to stop.
// A tram needs 80 m to stop from 50 km/h, so its amber comes earlier than the cars'.
export function tramLights(rail,street,own,across,other){
 const cuts=cutting(rail,[street,across]),out=[]
 for(const m of cuts){
  const l=guard(m,street,own,other);if(!l)continue
  let s=m.from-5;const q=street.project(...rail.at(m.from-10));if(m.path===street&&Math.abs(q.off)<9)s=Math.min(s,m.from-Math.max(0,m.lo-l.s))
  const was=out.at(-1);if(was&&s-was.s<30)continue
  out.push({s,end:s,cycle:l.cycle,green:l.cycle-l.green-23,amber:5,shift:l.shift-l.green-5+l.cycle,alone:true})
 }
 // Beside the street: the line lies level with the cars' line.
 let near=null;for(const l of own){
  let best=null;for(let s=6;s<rail.length-6;s+=1){const q=street.project(...rail.at(s),near);if(Math.abs(q.s-l.s)<1.2&&Math.abs(q.off)<14&&Math.cos(turn(street.heading(q.s),rail.heading(s)))>.85){best=s;break}near=Math.abs(q.off)>40?null:q.s}
  if(best!=null&&!out.some(o=>o.alone?best-o.s>-34&&best-o.s<75:Math.abs(o.s-best)<22))out.push({s:best,end:best+l.end-l.s,cycle:l.cycle,green:l.green-4,amber:7,shift:l.shift})
  near=null
 }
 return out.sort((a,b)=>a.s-b.s)
}
// Where a tram has its rails just beside the second lane, the cars of that lane keep a little to the right (line 1, Narva maantee).
export function leaveRoom(path,rails){
 const n=path.spare.length,need=new Float32Array(n),wide=new Float32Array(n)
 for(const rail of rails)for(let s=2,near=null;s<rail.length-2;s++){
  const q=path.project(...rail.at(s),near);near=Math.abs(q.off)>30?null:q.s;const i=Math.round(q.s);if(i<0||i>=n||path.laneCount(i)<2||Math.abs(Math.cos(turn(path.heading(i),rail.heading(s))))<.9)continue
  const gap=path.drive(i,1)-q.off;if(gap>1.3&&gap<2.6)need[i]=Math.max(need[i],Math.min(.5,2.6-gap))
 }
 for(let i=0;i<n;i++)for(let k=-12;k<=12;k++)wide[i]=Math.max(wide[i],need[i+k]||0)
 for(let i=0;i<n;i++){let v=0;for(let k=-10;k<=10;k++)v+=wide[Math.max(0,Math.min(n-1,i+k))];path.spare[i]-=v/21}
}
// How far to the side of the street the rail lies, for each metre of the street.
export function beside(rail,street){
 const t=new Float32Array(Math.ceil(street.length)+1).fill(NaN);let near=null
 for(let s=0;s<rail.length;s++){const q=street.project(...rail.at(s),near);near=Math.abs(q.off)>30?null:q.s;if(Math.abs(q.off)<24)t[Math.max(0,Math.min(t.length-1,Math.round(q.s)))]=q.off}
 let last=t.find(v=>v===v)??0;for(let i=0;i<t.length;i++)if(t[i]===t[i])last=t[i];else t[i]=last
 return s=>t[Math.max(0,Math.min(t.length-1,Math.round(s)))]
}
// The place on the street for each metre of the rail, [chainage, offset]; it never goes backwards.
export function along(rail,street){
 const S=new Float32Array(Math.ceil(rail.length)+1),O=new Float32Array(S.length);let near=null
 for(let i=0;i<S.length;i++){let q=street.project(...rail.at(i),near);if(Math.abs(q.off)>40)q=street.project(...rail.at(i));near=q.s;S[i]=q.s;O[i]=q.off}
 for(let i=1;i<S.length;i++)S[i]=Math.max(S[i],S[i-1])
 return s=>{const k=Math.max(0,Math.min(S.length-1.001,s)),i=Math.floor(k),f=k-i;return [S[i]+(S[i+1]-S[i])*f+(s-k),O[i]+(O[i+1]-O[i])*f]}
}
