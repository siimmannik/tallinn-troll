// The end of line 73 at Kopli liinid: the wooded park south of the road, thickets by the old railway that crosses it,
// benches and people. The houses are on the city's photographed sheets. Places are from the aerial photo.
import {Shore,near,facing,grown,wild} from './rannik.js'
import {main,across as opp} from './road.js'
import {height} from './relief.js'
import {lite} from './lite.js'
const rail=[[-2720,3196],[-2617,3147],[-2560,3115],[-2537.5,3103],[-2520,3092.5],[-2506,3085],[-2492.5,3076],[-2477.5,3069],[-2468,3063],[-2450,3053],[-2435,3044],[-2419,3034],[-2401,3025.6],[-2381,3013],[-2329,2980],[-2262,2944]],paths=[[[-2486,3046],[-2461,3010],[-2438,2975],[-2434,2940]],[[-2434,2950],[-2380,2942],[-2300,2920]]]
// Outline of a wood, how far apart its trees stand, and their kinds.
const woods=[
 [[[-2474,3036],[-2430,3022],[-2376,2990],[-2334,2966],[-2268,2932],[-2232,2905],[-2232,2866],[-2480,2866]],11.5,'lllb'],
 [[[-2486,3026],[-2530,2996],[-2600,2990],[-2676,2992],[-2676,2890],[-2486,2890]],13.5,'llb'],
 [[[-2606,3150],[-2500,3093],[-2498,3066],[-2520,3044],[-2600,3034],[-2650,3066],[-2650,3165]],17,'bl'],
 [[[-2396,3046],[-2330,3010],[-2330,3000],[-2390,3030]],14,'l']]
const inside=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[d,e]=q[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const off=(l,x,y)=>Math.min(...l.slice(1).map(([c,d],i)=>{const [a,b]=l[i],k=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-(c-a)*k,y-b-(d-b)*k)}))
export function kopli(scene){
 if(!near(-2420,3060,200))return
 let s=29;const r=()=>(s=s*16807%2147483647)/2147483647
 for(const [q,gap,kinds] of woods){const step=lite?gap*1.35:gap,X=q.map(p=>p[0]),Y=q.map(p=>p[1]);for(let x=Math.min(...X);x<Math.max(...X);x+=step)for(let y=Math.min(...Y);y<Math.max(...Y);y+=step){const u=x+r()*step*.7,v=y+r()*step*.7,k=kinds[r()*kinds.length|0];if(inside(q,u,v)&&off(rail,u,v)>4.5&&paths.every(p=>off(p,u,v)>3)&&[main,opp].every(p=>Math.abs(p.project(u,v).off)>9)&&wild(u,v))grown(u,v,k)}}
 // The railway to the harbour: rusty rails and sleepers half sunk in the gravel; it stops at the edges of the street.
 const g=new Shore(0,97);g.rise=0
 for(let i=0;i+1<rail.length;i++){const [a,b]=rail[i],[c,d]=rail[i+1],l=Math.hypot(c-a,d-b),at=facing(a,b,Math.atan2(d-b,c-a)),clear=f=>{const [x,y]=at(f);return wild(x,y,1)},P=(f,h,q)=>{const [x,y]=at(f,q);return [x,h,y]},step=4
  for(let f=0;f<l;f+=step){const e=Math.min(l,f+step);if(!clear(f)||!clear(e))continue
   g.face([P(f,.13,1.75),P(e,.13,1.75),P(e,.13,-1.75),P(f,.13,-1.75)],0,(f/step|0)%3?0x8f897c:0x858271);for(let t=f+.3;t<e;t+=lite?1.33:.8)g.face([P(t,.17,1.3),P(t+.26,.17,1.3),P(t+.26,.17,-1.3),P(t,.17,-1.3)],0,0x5d5348)
   for(const q of [.78,-.78]){g.face([P(f,.29,q+.04),P(e,.29,q+.04),P(e,.29,q-.04),P(f,.29,q-.04)],0,0x9b8574);g.face([P(f,.13,q+.05),P(e,.13,q+.05),P(e,.29,q+.05),P(f,.29,q+.05)],0,0x6b4635);g.face([P(e,.13,q-.05),P(f,.13,q-.05),P(f,.29,q-.05),P(e,.29,q-.05)],0,0x6b4635)}}}
 for(const [x,y,a] of [[-2478,3029,-.98],[-2466,3012,-.98],[-2449,2987,-1]])g.crate(facing(x,y,a),-1,1,.36,.46,-.22,.22,0x8c6a48),g.crate(facing(x,y,a),-.85,.85,0,.36,-.1,.1,0x5a5d5e)
 for(const [i,[x,y,a]] of [[-2481,3040,2.1],[-2472,3027,-1],[-2471.2,3027.8,-1],[-2457,3003,2.2]].entries())g.person(x,y,.05,a,i+2)
 g.done(scene,320)
}
