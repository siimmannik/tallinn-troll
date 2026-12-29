// Sights drawn by hand where the city's photographs are too poor for a place people come to see. Each place has a file of
// its own; it is put up piece by piece when the vehicle comes near, so that the start does not wait for it.
import {main,across as opp,city} from './road.js'
import {settled} from './street.js'
import {height} from './relief.js'
import {lite} from './lite.js'
import {airport} from './lennujaam.js'
import {park} from './kadriorg.js'
import {museum} from './kumu.js'
import {shore,songs} from './reidi.js'
import {forecourt} from './teletorn.js'
import {station} from './baltijaam.js'
import {corner} from './tornimae.js'
import {store} from './stockmann.js'
import {cinema} from './soprus.js'
import {cinema as kosmos} from './kosmos.js'
import {stadium} from './kalev.js'
// A place: `at` and `far` from there (`lines`: how near a line has to pass, when that is not the same), `gone` rings within which the photographed houses give way, `bare` more rings without
// mapped trees, `roof` rings under which nothing tall stands, `*build()` that ends in a list of groups, `stir(time,x,y)` for what moves.
const all=[airport,park,museum,shore,songs,forecourt,station,corner,store,cinema,kosmos,stadium]
const inside=(p,x,y)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on}
const near=p=>[main,opp].some(w=>{for(let i=0;i<w.length;i+=40){const [x,y]=w.at(i);if(Math.hypot(x-p.at[0],y-p.at[1])<(p.lines||p.far))return true}return false})
const ringed=l=>l.map(q=>({q,x0:Math.min(...q.map(v=>v[0])),x1:Math.max(...q.map(v=>v[0])),y0:Math.min(...q.map(v=>v[1])),y1:Math.max(...q.map(v=>v[1]))}))
const mine=all.filter(near).map(p=>({p,state:0}))
const gone=ringed(mine.flatMap(m=>m.p.gone||[])),bare=ringed(mine.flatMap(m=>[...m.p.gone||[],...m.p.bare||[]]))
const within=(l,x,y)=>l.some(r=>x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1&&inside(r.q,x,y))
export const cleared=(x,y)=>within(gone,x,y)
// Under a low roof (`roof`: more rings of a place) no mast or street lamp goes up.
const low=ringed(mine.flatMap(m=>m.p.roof||[]))
export const covered=(x,y)=>within(low,x,y)
// Right after the city's plan has come: mapped trees that would stand in a sight go, and a place may add to the plan.
export function plant(){
 if(!mine.length)return
 const {trees,liigid,omad}=city,T=[];let k='',own=0
 trees.forEach((p,i)=>{if(within(bare,...p))return;T.push(p);k+=liigid?.[i]||'l';if(i<omad)own++})
 const ads=mine.flatMap(m=>m.p.ads||[]);if(ads.length)city.boards=city.boards.filter(b=>!ads.some(a=>Math.hypot(a[0]-b[1],a[1]-b[2])<2.5))
 Object.assign(city,{trees:T,liigid:k,omad:own});for(const {p} of mine){p.plant?.();for(const [x,y,s] of p.trees||[]){city.trees.push([x,y]);city.liigid+=s}}
}
// The stretches of a sheet's triangles that stay, `mid` giving the middle of one.
export function stay(spans,mid){
 if(!gone.length)return spans
 const out=[];for(const [f,e] of spans){let a=-1;for(let i=f;i<=e;i++){const on=i<e&&!cleared(...mid(i));if(on&&a<0)a=i;if(!on&&a>=0){out.push([a,i]);a=-1}}}
 return out
}
let busy=null
export function visit(scene,x,y,ready){
 if(busy)return
 const m=mine.find(m=>!m.state&&Math.hypot(x-m.p.at[0],y-m.p.at[1])<m.p.far+250);if(!m)return
 busy=m;m.state=1;const work=m.p.build();let made
 const step=()=>new Promise(r=>{let once=()=>{once=()=>{};r()};globalThis.requestAnimationFrame?.(()=>once());setTimeout(()=>once(),120)})
 ;(async()=>{
  for(let first=true;;first=false){const from=performance.now();while(performance.now()-from<(first?8:4)){const n=work.next();if(n.done){made=n.value;break}}if(made)break;await step()}
  for(const g of made){
   await ready(g)
   // What is out of the picture is told from the ground up; houses have their one height with them.
   if(g.userData.base!==undefined)for(const o of g.isMesh?[g]:g.children){const c=o.geometry.boundingSphere.center;c.y+=g.userData.base-height(c.x,-c.z)}
   if(g.userData.moving){scene.add(g);continue}
   for(const o of g.isMesh?[g]:[...g.children]){
    o.name||=m.p.name
    if(lite&&o.castShadow)o.userData.shade=60
    settled(scene,o)
   }
   await step()
  }
  m.state=2
 })().catch(e=>console.error(e)).finally(()=>{busy=null})
}
export function stir(t,x,y){for(const m of mine)if(m.state===2)m.p.stir?.(t,x,y)}
