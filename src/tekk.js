// Where a tram leaves its own bed for a street the rail goes on as level as it lay, and the asphalt comes up to it: over
// the whole of a crossing, and over some way down into a street where trams and cars go together. `deck` tells how high
// the asphalt then stands above the plain street; what drives, walks or is painted there goes up with it.
import {paved} from './road.js'
export const BED=.158
// Metres down into a street, the longest crossing that stays level, and how far it reaches past the end of the bed: at its
// full height first (HOLD), for the edge of a street may lie aslant and one rail come to it before the other.
const DOWN=18,LEVEL=36,PAST=4,CELL=6,STEEP=.013,HOLD=4
// Beside the track: so far from its middle, so much of the height. The mesh has its corners at the same places.
export const SIDE=[[1.25,1],[2.1,.87],[3,.55],[4,.2],[5.2,0]]
const beside=d=>{if(d<=1.25)return 1;for(let i=1;i<SIDE.length;i++)if(d<SIDE[i][0]){const [a,h]=SIDE[i-1],[b,k]=SIDE[i];return h+(k-h)*(d-a)/(b-a)}return 0}
const soft=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},key=(x,y)=>(Math.floor(x/CELL)+4096)*8192+Math.floor(y/CELL)+4096
let cells=null,ways=null
export const spread=()=>!!cells
// The map cuts a track into pieces: those that go straight on into each other are one.
function chains(lines){
 const left=lines.filter(l=>l.length>3).map(l=>[...l]),out=[],turned=l=>{const r=[];for(let i=l.length-2;i>=0;i-=2)r.push(l[i],l[i+1]);return r}
 const way=(l,i,j)=>{const x=l[j]-l[i],y=l[j+1]-l[i+1],d=Math.hypot(x,y)||1;return [x/d,y/d]},on=(a,b)=>{const n=a.length;if(Math.hypot(a[n-2]-b[0],a[n-1]-b[1])>.3)return false;const p=way(a,n-4,n-2),q=way(b,0,2);return p[0]*q[0]+p[1]*q[1]>.95}
 while(left.length){
  let c=left.pop()
  for(let more=true;more;){more=false;for(let i=0;i<left.length;i++){const l=left[i],r=turned(l),a=on(c,l)?[...c,...l.slice(2)]:on(c,r)?[...c,...r.slice(2)]:on(l,c)?[...l,...c.slice(2)]:on(r,c)?[...r,...c.slice(2)]:null;if(a){c=a;left.splice(i,1);more=true;break}}}
  out.push(c)
 }
 return out
}
export function setDeck(lines){
 cells=new Map();ways=new Map();const all=[]
 for(const l of chains(lines)){
  const q=[];let rest=0
  for(let i=0;i+3<l.length;i+=2){const [ax,ay,bx,by]=l.slice(i,i+4),d=Math.hypot(bx-ax,by-ay);if(d<.01)continue;const u=(bx-ax)/d,v=(by-ay)/d;let s=rest;for(;s<d;s++)q.push([ax+u*s,ay+v*s,u,v]);rest=s-d}
  const n=q.length,on=q.map(p=>paved(p[0],p[1])),h=new Float32Array(n),runs=[]
  for(let i=0;i<n;){let j=i;while(j<n&&on[j]===on[i])j++;runs.push([on[i],i,j]);i=j}
  // A sliver of another surface in the middle of a street is still the street.
  for(let k=1;k+1<runs.length;k++)if(!runs[k][0]&&runs[k][2]-runs[k][1]<3){runs[k-1][2]=runs[k+1][2];runs.splice(k,2);k--}
  for(const [street,a,b] of runs){
   const before=a>0,after=b<n
   if(!street)for(let i=a;i<b;i++)h[i]=BED*Math.max(before?soft(1-(i-a+1-HOLD)/PAST):0,after?soft(1-(b-i-HOLD)/PAST):0)
   else for(let i=a;i<b;i++)h[i]=before&&after&&b-a<=LEVEL?BED:BED*Math.max(before?soft(1-(i-a)/DOWN):0,after?soft(1-(b-1-i)/DOWN):0)
  }
  all.push({q,on,h,n})
  for(const [x,y] of q){const k=key(x,y);ways.has(k)?ways.get(k).push(x,y):ways.set(k,[x,y])}
 }
 const fill=()=>{cells=new Map();for(const {q,h,n} of all)for(let i=0;i<n;i++)if(h[i]>.0005){const [x,y,u,v]=q[i],k=key(x,y);let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push(x,y,u,v,h[i],i+1<n?h[i+1]-h[i]:0)}}
 // Where tracks meet they lie equally high, and each comes to that height gently.
 fill()
 for(let k=0;k<2;k++){
  for(const {q,on,h,n} of all){for(let i=0;i<n;i++)if(on[i])h[i]=Math.max(h[i],deck(q[i][0],q[i][1]));for(let i=1;i<n;i++)if(on[i])h[i]=Math.max(h[i],h[i-1]-STEEP);for(let i=n-2;i>=0;i--)if(on[i])h[i]=Math.max(h[i],h[i+1]-STEEP)}
  fill()
 }
}
export function deck(x,y){
 if(!cells?.size)return 0
 let best=0
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cells.get(key(x+i*CELL,y+j*CELL));if(c)for(let k=0;k<c.length;k+=6){
  const dx=x-c[k],dy=y-c[k+1],a=dx*c[k+2]+dy*c[k+3];if(a>.75||a<-.75)continue
  const f=beside(Math.abs(dx*c[k+3]-dy*c[k+2]));if(f){const v=(c[k+4]+c[k+5]*a)*f;if(v>best)best=v}
 }}
 return Math.min(best,BED)
}
// Whether a track passes nearer than r (at most CELL).
export function tracked(x,y,r){
 if(ways)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=ways.get(key(x+i*CELL,y+j*CELL));if(c)for(let k=0;k<c.length;k+=2)if(Math.hypot(x-c[k],y-c[k+1])<r)return true}
 return false
}
// How high the asphalt is under a car, and its slope from the back to the front.
export function under(x,y,h,half=1.35){if(!cells?.size)return [0,0];const u=Math.cos(h)*half,v=Math.sin(h)*half,a=deck(x+u,y+v),b=deck(x-u,y-v);return [(a+b)/2,(a-b)/(2*half)]}
// What lies flat on the street, in small pieces that follow it.
const flat=/^(paint|puddle|wheel|seam|gutter|patchDark|patchPale|crack\d|cover|hole|slab)$/
export function over(a,b,c,d,mat,uv,put){
 if(!cells?.size||!flat.test(mat)||a[1]>.05||b[1]>.05||c[1]>.05||d[1]>.05)return false
 const at=(u,v)=>[0,1,2].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v)
 if(![[0,0],[1,0],[1,1],[0,1],[.5,.5]].some(([u,v])=>{const p=at(u,v);return deck(p[0],p[2])>.001}))return false
 const long=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2]),n=Math.min(12,Math.max(1,Math.ceil(Math.max(long(a,b),long(d,c))/.6))),m=Math.min(40,Math.max(1,Math.ceil(Math.max(long(a,d),long(b,c))/.6)))
 const P=(i,j)=>{const p=at(i/n,j/m),h=deck(p[0],p[2]);if(h>0)p[1]+=h+.004;return p}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++)put(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),[uv[0]+(uv[2]-uv[0])*i/n,uv[1]+(uv[3]-uv[1])*j/m,uv[0]+(uv[2]-uv[0])*(i+1)/n,uv[1]+(uv[3]-uv[1])*(j+1)/m])
 return true
}
