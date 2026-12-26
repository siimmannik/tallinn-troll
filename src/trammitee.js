// What a tram line needs beside the street: its own rails, the wire on its masts, platforms, and the
// places for the stops and the signals that street.js puts up.
import {main,opp,stops,oppStops,street,across,signals,oppSignals,edgeAt,paved,railed,city,town} from './road.js'
import {Batch} from './mesh.js'
import {post as fixed} from './solid.js'
import {hanging} from './night.js'
import {towns} from './linnad.js'
import {sunk} from './tunnel.js'
import {deck,spread,tracked,BED} from './tekk.js'
import {roofed} from './viru.js'
const frame=(path,s,off=0)=>{const h=path.heading(s),[x,y]=path.at(s,off);return (f,r)=>[x+Math.cos(h)*f+Math.sin(h)*r,y+Math.sin(h)*f-Math.cos(h)*r]}
const pair=[[main,opp],[opp,main]],step=4
// How far a spot is from the nearer of the two tracks.
const off=(x,y,path=null)=>Math.min(...[main,opp].filter(p=>p!==path).map(p=>{const q=p.project(x,y);return q.s<1||q.s>p.length-1?99:Math.abs(q.off)}))
// The map gives a bend as a few points 5–15 m apart, and rails drawn straight between them had corners. Here a
// curve goes through the points; a long straight stays straight up to a few metres before the bend.
function curve(l){
 const p=[];for(let i=0;i<l.length;i+=2)if(!p.length||Math.hypot(l[i]-p.at(-1)[0],l[i+1]-p.at(-1)[1])>.3)p.push([l[i],l[i+1]]);if(p.length<3)return l
 const far=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),dir=(a,b)=>{const d=far(a,b);return [(b[0]-a[0])/d,(b[1]-a[1])/d]},q=[p[0]]
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],d=far(a,b),u=dir(a,b),n=i>1?Math.max(6,far(p[i-2],a)*1.3):0,m=i+1<p.length?Math.max(6,far(b,p[i+1])*1.3):0
  if(n+m<d*.8){if(n)q.push([a[0]+u[0]*n,a[1]+u[1]*n]);if(m)q.push([b[0]-u[0]*m,b[1]-u[1]*m])}
  q.push(b)
 }
 const N=q.length,L=q.slice(1).map((b,i)=>far(q[i],b)),D=q.slice(1).map((b,i)=>dir(q[i],b)),t=q.map((_,i)=>{const a=D[Math.max(0,i-1)],b=D[Math.min(N-2,i)],u=L[Math.max(0,i-1)],v=L[Math.min(N-2,i)];return [(a[0]*v+b[0]*u)/(u+v),(a[1]*v+b[1]*u)/(u+v)]})
 const out=[...q[0]];for(let i=0;i<N-1;i++){
  const a=q[i],b=q[i+1],d=L[i],bent=Math.max(...[t[i],t[i+1]].map(k=>Math.abs(k[0]*D[i][1]-k[1]*D[i][0]))),n=bent<.012?1:Math.ceil(d/1.5)
  for(let j=1;j<=n;j++){const k=j/n,e=k*k*(3-2*k),f=k*(1-k)*(1-k)*d,g=-k*k*(1-k)*d;out.push(...[0,1].map(c=>a[c]+(b[c]-a[c])*e+t[i][c]*f+t[i+1][c]*g))}
 }
 return out
}
const curves=new WeakMap()
export const curved=rails=>{let r=curves.get(rails);if(!r)curves.set(rails,r=rails.map(([k,l,...m])=>k==='tram'?[k,curve(l),...m]:[k,l,...m]));return r}
// The map's rails, without those that lie where the trams of this line go: these are drawn from their
// own way, so that the wheels stand on the steel.
export function laid(rails){
 const out=rails.filter(r=>r[0]!=='tram')
 for(const [kind,l] of curved(rails)){
  if(kind!=='tram')continue
  let part=[]
  const end=()=>{if(part.length>3)out.push(['tram',part]);part=[]},same=[],gap=[],size=[]
  for(let i=0;i+3<l.length;i+=2){
   const mx=(l[i]+l[i+2])/2,my=(l[i+1]+l[i+3])/2,h=Math.atan2(l[i+3]-l[i+1],l[i+2]-l[i]),off=Math.min(...[main,opp].map(p=>{const q=p.project(mx,my);return Math.abs(q.off)<.95&&Math.abs(Math.cos(p.heading(q.s)-h))>.985?Math.abs(q.off):9}))
   same.push(off<9);gap.push(off);size.push(Math.hypot(l[i+2]-l[i],l[i+3]-l[i+1]))
  }
  // A track that branches off goes on until it meets ours: its rails used to end in the open almost a metre beside them.
  const ours=[...same];for(let i=0;i<ours.length;i++)for(const d of [1,-1])if(!ours[i]&&ours[i+d]){let j=i+d,way=0;while(ours[j]&&gap[j]>.3&&way<20){way+=size[j];j+=d}if(ours[j]&&gap[j]<=.3)for(let k=i+d;k!==j;k+=d)same[k]=false}
  for(let i=0;i+3<l.length;i+=2){
   if(same[i/2]){end();continue}
   if(!part.length)part.push(l[i],l[i+1]);part.push(l[i+2],l[i+3])
  }
  end()
 }
 for(const [rank,p] of [main,opp].entries()){const l=[];let s=0;while(s<p.length){{const i=Math.round(s),e=[1,4,6,4,1],v=q=>i<2||i+2>p.length?q[i]:e.reduce((t,w,k)=>t+w*q[i+k-2],0)/16;l.push(v(p.x),v(p.y))}s+=[0,2,4,6].some(d=>Math.abs(p.curvature(Math.min(p.length,s+d)))>.002)?1:step}l.push(p.x[p.length],p.y[p.length]);out.push(['tram',l,rank])}
 return out
}
// On grass and gravel the track lies on a bed of its own, above the street (street.js): the tram, its wire
// and its platforms go up with it (tekk.js).
const beds=new Map()
export const bed=(s,path=main)=>{
 if(!railed||!spread())return 0
 let l=beds.get(path);if(!l)beds.set(path,l=Float32Array.from({length:path.length+1},(_,i)=>(paved(path.x[i],path.y[i])?deck(path.x[i],path.y[i])/BED:1)*.17))
 const t=Math.max(0,Math.min(l.length-1.001,s)),i=Math.floor(t);return l[i]+(l[i+1]-l[i])*(t-i)
}
// How high the people stand who wait right beside the rail.
export const stand=s=>railed&&edgeAt(s)<2?bed(s):0
// A platform of its own where the map has one or where people wait right beside the rail.
const plats=path=>(path===main?stops:oppStops).filter(p=>p.kerb<2).map(p=>({...p,from:Math.max(3,p.from??p.s-34),to:Math.min(path.length-2,p.to??p.s+2)}))
// Reddish granite on the platforms, and at the newest also the granite edge and the studded plates; the rest are grey.
const red=/^(Linnahall|Vanasadam|Laeva|Keskturg|Bussijaam|Ülemiste linnak)$/,studs=/^(Linnahall|Vanasadam|Laeva)$/
// Paths as signs() of street.js wants them: the edge of the pavement is where the people stand.
const edges=(path,list)=>s=>{let e=2.2,d=70;for(const p of list){const k=Math.abs(p.s-14-s);if(k<d){d=k;e=p.kerb<2?p.kerb+.1:p.kerb}}return e}
const seen=(path,list)=>{const e=edges(path,list);return {at:(s,o)=>path.at(s,o),heading:s=>path.heading(s),project:(x,y)=>path.project(x,y),halfAt:e,edge:e,length:path.length}}
// At the loops both ways share a platform, and one post is enough.
const others=oppStops.filter(p=>{const [x,y]=opp.at(p.s);return !stops.some(q=>{const [u,v]=main.at(q.s);return Math.hypot(u-x,v-y)<25&&Math.cos(main.heading(q.s)-opp.heading(p.s))>.5})})
export const halts=railed?[[seen(main,stops),stops],[seen(opp,others),others]]:null
// Whether a shelter has room there: not on a carriageway nor on the other track.
export const roomy=(path,s)=>[-2.3,0,2.3].every(a=>[1.7,3.4].every(o=>{const [x,y]=path.at(s+a,path.halfAt(s+a)+o);return !paved(x,y)&&off(x,y)>1.75}))
// The signals of the trams, each beside its own track.
export const own=railed?[[main,signals],[opp,oppSignals]]:[]
export function beside(path,s0){
 for(const side of [1,-1])for(const o of [1.75,2.1,2.6,3.2,4,5,6])for(const d of [1.2,.2,-1,2.5,-2.5,4,-4,6,-6]){const [x,y]=path.at(s0+d,side*o);if(!paved(x,y)&&off(x,y,path)>1.6)return [s0+d,side*o]}
 for(const o of [7,8,9,10,12])for(const d of [1.2,-1,4,-4]){const [x,y]=path.at(s0+d,o);if(!paved(x,y))return [s0+d,o]}
 return [s0+1,1.75]
}
const within=(x,y)=>(city.houses||[]).some(({p})=>{if(Math.abs(p[0]-x)>150||Math.abs(p[1]-y)>150)return false;let on=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on})
export function tramway(scene){
 const b=new Batch(),near=new Batch(false,100)
 for(const [path] of pair){
  for(const p of plats(path)){
   // As wide as there is room, and never over the carriageway or the other track.
   const wide=s=>{let w=.6;while(w<3.4){const [x,y]=path.at(s,p.kerb+w+.3);if(paved(x,y)||off(x,y,path)<1.55)break;w+=.35}return w}
   let a=p.from,wa=wide(a);const P=(s,o,h)=>{const [x,y]=path.at(s,o);return [x,h,y]}
   for(;a<p.to;){
    const e=Math.min(p.to,a+3),we=wide(e),k=p.kerb,Y=.15+bed(a,path),Z=.15+bed(e,path),v=a-p.from,z=e-p.from,fine=studs.test(p.name),m=fine?Math.min(.9,wa,we):.3,air=p.name==='Lennujaam',top=air?'punakivi':red.test(p.name)?'perroon':'perroon0'
    if(fine){b.quad(P(a,k,Y),P(a,k+.3,Y),P(e,k+.3,Z),P(e,k,Z),'graniit',[0,v,1,z]);b.quad(P(a,k+.3,Y),P(a,k+m,Y),P(e,k+m,Z),P(e,k+.3,Z),'muhkplaat',[0,v/.6,(m-.3)/.6,z/.6])}
    else if(air)b.quad(P(a,k,Y),P(a,k+.3,Y),P(e,k+.3,Z),P(e,k,Z),'graniit',[0,v,1,z],0x9b9a98)
    else{b.quad(P(a,k,Y),P(a,k+.3,Y),P(e,k+.3,Z),P(e,k,Z),'plain',[0,0,1,1],0xc4c2ba);b.quad(P(a,k+.42,Y+.004),P(a,k+.56,Y+.004),P(e,k+.56,Z+.004),P(e,k+.42,Z+.004),'plain',[0,0,1,1],0xe0c044)}
    if(Math.max(wa,we)>m)b.quad(P(a,k+m,Y),P(a,k+wa,Y),P(e,k+we,Z),P(e,k+m,Z),top,[0,v/1.6,((wa+we)/2-m)/1.6,z/1.6])
    b.quad(P(a,k,0),P(e,k,0),P(e,k,Z),P(a,k,Y),...(fine?['graniit',[0,v,1,z],0xb9b7b0]:['plain',[0,0,1,1],0xb3b1a9]));b.quad(P(a,k+wa,0),P(e,k+we,0),P(e,k+we,Z),P(a,k+wa,Y),'plain',[0,0,1,1],0xa3a19a);a=e;wa=we
   }
  }
 }
 // Where a tram has to stop at its signal: a short bar across the track.
 for(const [path,list] of own)for(const l of list){const P=(s,o)=>{const [x,y]=path.at(s,o);return [x,.0145,y]};b.quad(P(l.s+.7,-1.15),P(l.s+.7,1.15),P(l.s+1,1.15),P(l.s+1,-1.15),'paint')}
 // Masts: on the right of the outward track, or between the two, with an arm over both wires.
 const W0=5.5
 const place=(path,s)=>{for(const o of [2.35,2.9,3.6,4.6,5.8,7.2,-2.35,-2.9,-3.6]){const [x,y]=path.at(s,o);if([[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,c])=>!paved(x+a,y+c))&&off(x,y,path)>1.5&&Math.abs(path.project(x,y).off)>1.5&&!tracked(x,y,1.6)&&!within(x,y)&&!stops.concat().some(p=>Math.abs(p.s-14-s)<22&&path===main&&o>0&&o<p.kerb+3.2))return o}return null}
 for(let s=14;s<main.length-8;s+=30){
  let q=null,o=null;for(const d of [0,4,-4,8,-8,12,-12]){o=place(main,s+d);if(o!=null){q=s+d;break}}if(q==null||sunk(...main.at(q))||roofed(...main.at(q)))continue
  const up=bed(q),W=W0+up
  const at=frame(main,q,o),[x,y]=at(0,0),mid=main.project(x,y);fixed(x,y)
  b.post(x,y,[[0,.125],[7.4,.085]],'plain',0x5d6568);near.post(x,y,[[0,.2],[.12,.2],[.14,.13]],'plain',0x7d8386)
  // The arm goes over each wire within reach, square to the track.
  const over=[main.at(q,0),(()=>{const [u,v]=main.at(q,0),p=opp.project(u,v);return Math.abs(p.off)<5?opp.at(p.s,0):null})()].filter(Boolean).sort((a,c)=>Math.hypot(c[0]-x,c[1]-y)-Math.hypot(a[0]-x,a[1]-y))
  const far=over[0],l=Math.hypot(far[0]-x,far[1]-y);if(l>9)continue
  b.beam([x,6.35+up,y],[far[0],6.25+up,far[1]],.03,'plain',0x5d6568,5);b.beam([x,7.3,y],[x+(far[0]-x)*.8,6.33+up,y+(far[1]-y)*.8],.012,'wire',0xffffff,3)
  for(const [u,v] of over){near.beam([u,6.27+up,v],[u,W,v],.012,'wire',0xffffff,3);near.beam([u,6+up,v],[u+(x-u)/l*.55,6.27+up,v+(y-v)/l*.55],.014,'plain',0x5d6568,3)}
 }
 // Lamps of the paths and squares by the rails (tools/lambid.py), where no lamp of a street reaches.
 const L=towns[town].map.lamps||[],lit=hanging.map(([x,,z])=>[x,-z])
 for(let i=0;i<L.length;i+=2){
  const x=L[i]/10,y=L[i+1]/10;if(paved(x,y)||off(x,y)<1.6||sunk(x,y)||roofed(x,y)||lit.some(([u,v])=>Math.hypot(u-x,v-y)<17)||within(x,y))continue
  const q=[main,opp].map(p=>p.at(p.project(x,y).s)).sort((a,c)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(c[0]-x,c[1]-y))[0],d=Math.hypot(q[0]-x,q[1]-y)||1,arm=Math.min(1.1,d-1.5),u=(q[0]-x)/d,v=(q[1]-y)/d,to=k=>[x+u*k,y+v*k]
  lit.push([x,y]);fixed(x,y);b.post(x,y,[[0,.075],[1.1,.075],[1.16,.058],[6.6,.045]],'plain',0x8d9498);const [a,c]=to(arm*.45),[e,f]=to(arm);b.beam([x,6.5,y],[a,6.86,c],.03,'plain',0x8d9498,5);b.beam([a,6.86,c],[e,6.88,f],.08,'plain',0xd7dadb,4);hanging.push([to(arm*.8)[0],6.78,-to(arm*.8)[1],hanging.length])
 }
 // The wire itself, and the one that carries it.
 for(const [path] of pair)for(let s=0;s<path.length;s+=6){const e=Math.min(path.length,s+6),[x,y]=path.at(s),[u,v]=path.at(e);b.beam([x,W0-.12+bed(s,path),y],[u,W0-.12+bed(e,path),v],.009,'wire',0xffffff,3)}
 b.finish(scene,{cast:['plain']});near.finish(scene,{reach:110})
}
