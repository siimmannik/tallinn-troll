// Puud tänavatelt ära: node tools/puud.mjs → public/lossiplats/puud.json. Käivita pärast tools/lossiplats.py.
// Iga liini kõik puud (ka Toompea nõlvade omad) kõigi sõiduteede vastu, päris võrade järgi: tüvi ei tohi olla
// asfaldil ega 30 cm lähedal, ja sõiduki kõrguse (3,3 m) sees ei tohi ükski oks ulatuda äärekivist üle.
// Mida saab kuni 3 m kõrvale nihutada, nihutatakse; muu jääb ära. "node tools/puud.mjs kontroll" ainult kontrollib.
import {readFileSync,writeFileSync,rmSync} from 'node:fs'
import {build} from 'esbuild'
import {gunzipSync} from 'node:zlib'
const none=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='data'?new Uint8ClampedArray(4*512*512):none,apply:()=>none,construct:()=>none,set:()=>true})
globalThis.document={createElement:()=>({width:0,height:0,style:{},getContext:()=>none})};globalThis.PACKED=false
// Mängu failid pannakse esbuildiga kokku, sest osa neist loeb json-i nii, nagu ainult esbuild oskab.
const TMP='tools/.puud.mjs';await build({stdin:{contents:"export {grow} from './src/trees.js';export {mats} from './src/mesh.js';export {street} from './src/plats.js';export {setRelief,height} from './src/relief.js'",resolveDir:'.'},outfile:TMP,bundle:true,format:'esm',platform:'node',define:{PACKED:'false',VOICES:'{}'}})
const {grow,mats,street,setRelief,height}=await import('./.puud.mjs');rmSync(TMP);const land=f=>setRelief(gunzipSync(readFileSync('public/'+f)));land('korgus.bin')
const HIGH=3.3,json=f=>JSON.parse(readFileSync(f,'utf8')),FILE='public/lossiplats/puud.json',only=process.argv[2]==='kontroll',was=only?json(FILE):{}
// Võra kaugus tüvest iga suuna kohta allpool kõrgust h (puu enda mõõdus); lehepildi nurgad on tühjad.
const N=24,shapes={}
for(const k of 'lbmpk'){mats['lehed_'+k]??={name:'x'+k};mats['okkad_'+k]??={name:'y'+k}}
for(const k of 'lbmpk')for(const v of [0,1]){
 const pts=[];for(const m of grow(k,v,true)){const p=m.geometry.attributes.position,leaf=/^[xy]/.test(m.material?.name||'');for(let i=0;i<p.count;i+=4){const c=[0,1,2].map(j=>(p.array[i*3+j]+p.array[i*3+3+j]+p.array[i*3+6+j]+p.array[i*3+9+j])/4);for(let q=0;q<4&&i+q<p.count;q++){const f=leaf?.72:1;pts.push([0,1,2].map(j=>c[j]+(p.array[(i+q)*3+j]-c[j])*f))}}}
 shapes[k+v]=pts
}
const low=(k,v,h)=>{const r=new Float64Array(N);for(const [x,y,z] of shapes[k+v])if(y<h){const d=Math.hypot(x,z),a=Math.floor(((Math.atan2(-z,x)/6.28318+1)%1)*N);r[a]=Math.max(r[a],d)}return r},memo=new Map()
// Tee võib olla puu jalast kõrgemal või madalamal; loeb kõrgus tee pinnast.
const reach=(k,v,h)=>{const q=Math.round(Math.max(0,h)*10)/10,n=k+v+q;if(!memo.has(n))memo.set(n,Math.max(...low(k,v,q)));return memo.get(n)}
const hash=(x,y,a,b)=>((x*a+y*b)%1+1)%1
function streets(town){
 const C=json('public/linn'+(town==='81'?'':town)+'.json'),S=C.cell,bands=new Map()
 for(const c of C.cells)for(const p of c.asphalt)for(const r of p)for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){const e=[r[j],r[j+1],r[i],r[i+1]];if(e[1]===e[3])continue;for(let k=Math.floor(Math.min(e[1],e[3])/8);k<=Math.floor(Math.max(e[1],e[3])/8);k++){const q=c.i+','+k;if(!bands.has(q))bands.set(q,[]);bands.get(q).push(e)}}
 const map=(x,y)=>{let on=false;for(const e of bands.get(Math.floor(x/S)+','+Math.floor(y/8))||[])if(e[1]>y!==e[3]>y&&x<(e[2]-e[0])*(y-e[1])/(e[3]-e[1])+e[0])on=!on;return on}
 return {C,on:town==='72'?map:(x,y)=>map(x,y)||street(x,y)}
}
// Mis selle puuga valesti on: 'tüvi', 'oks' või ei midagi. Pööre tuleb puu järjekorranumbrist, seepärast kõik suunad.
function wrong(on,x,y,k,base,v){
 for(let a=0;a<8;a++)for(const d of [0,.35])if(on(x+Math.cos(a*.785)*d,y+Math.sin(a*.785)*d))return 'tüvi'
 const s=base+hash(x,y,7.3,3.1)*.5,w=.9+hash(x,y,3.7,9.1)*.26
 const foot=height(x,y);for(let a=0;a<N;a++)for(let d=.5;d<=5;d+=.25){const u=x+Math.cos(a/N*6.283)*d,z=y+Math.sin(a/N*6.283)*d;if(on(u,z)){const h=(HIGH+height(u,z)-foot)/s;for(const q of k)for(const p of v)if(reach(q,p,h)*s*w-.25>=d)return 'oks'}}
 return ''
}
const out={},T=json('public/toompea/toompea.json')
const mend=(name,list,on,inside)=>{
 const bad={tüvi:0,oks:0},fix=[];let gone=0
 for(const {x,y,k,base,v} of list){
  const why=wrong(on,x,y,k,base,v);if(!why)continue;bad[why]++
  let best=null;for(let d=.4;d<=3.01&&!best;d+=.4)for(let a=0;a<16&&!best;a++){const u=+(x+Math.cos(a*.3927)*d).toFixed(1),z=+(y+Math.sin(a*.3927)*d).toFixed(1);if(!wrong(on,u,z,k,base,v)&&!inside(u,z)&&!list.some(q=>q.x!==x&&Math.abs(q.x-u)<2.5&&Math.abs(q.y-z)<2.5))best=[u,z]}
  if(!best)gone++;fix.push([x,y,...best||[]])
 }
 console.log(name,'puid',list.length,'tüvi teel',bad.tüvi,'oks tee kohal',bad.oks,only?'':'nihkus '+(fix.length-gone)+' ära '+gone);return fix
}
const apply=(fix,pairs)=>{const by=new Map((fix||[]).map(([x,y,...to])=>[x+','+y,to]));return pairs.flatMap(q=>{const to=by.get(q.x+','+q.y);return to?to.length?[{...q,x:to[0],y:to[1]}]:[]:[q]})}
const hill=[];let count=0
for(const town of ['81','84','83','72','24','5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44']){
 if(town==='5'||town==='2'||town==='16'||town==='36'||town==='63'||town==='73'||town==='40'||town==='34'||town==='T4'||town==='10'||town==='42'||town==='T2'||town==='44')land('korgus'+town+'.bin')
 if(town==='T3')land('korgus5.bin')
 if(town==='T1'||town==='T5'||town==='T6')land('korgusT2.bin')
 const {C,on}=streets(town),houses=[...C.houses.map(h=>h.p),...C.distant.map(h=>h.slice(0,-1))].map(p=>({p,b:[0,1].map(o=>p.filter((_,i)=>i%2===o)).flatMap(l=>[Math.min(...l)-1,Math.max(...l)+1])}))
 const inside=(x,y)=>houses.some(({p,b})=>{if(x<b[0]||x>b[1]||y<b[2]||y>b[3])return false;let o=false;for(const [dx,dy] of [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]])for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y+dy!==p[j+1]>y+dy&&x+dx<(p[j]-p[i])*(y+dy-p[i+1])/(p[j+1]-p[i+1])+p[i])o=!o;return o})
 let list=C.trees.map(([x,y],i)=>({x,y,k:C.liigid?.[i]||'l',base:(i<C.omad?1.08:.8)+(town==='10'&&C.liigid?.[i]==='p'?.4:0),v:[0,1]}));if(only)list=apply(was[town],list)
 out[town]=mend(town,list,on,inside);count+=out[town].length
 // Liin 5 möödub mäest samu tänavaid mööda nagu 81 ja 24 (16 ja 36 samuti), liin 2 nagu 84.
 if(town!=='72'&&town!=='5'&&town!=='2'&&town!=='16'&&town!=='36'&&town!=='63'&&town!=='11'&&town!=='73'&&town!=='T3'&&town!=='40'&&town!=='34'&&town!=='T4'&&town!=='10'&&town!=='42'&&town!=='T2'&&town!=='T1'&&town!=='T5'&&town!=='T6'&&town!=='44')hill.push([on,inside])
}
land('korgus.bin')
{const n=T.trees.length/2;let list=Array.from({length:n},(_,i)=>({x:T.trees[i*2],y:T.trees[i*2+1],k:'lm',base:1.12,v:[0]}));if(only)list=apply(was.toompea,list)
 // Nõlvapuu liik oleneb järjekorrast, mis äravõtmisel muutub: iga liigi jaoks.
 out.toompea=mend('Toompea nõlvad',list.flatMap(q=>[q]),(x,y)=>hill.some(([on])=>on(x,y)),(x,y)=>hill.some(([,f])=>f(x,y)));count+=out.toompea.length}
if(only){if(count){console.log('VIGA: puid tee peal',count);process.exitCode=1}}else writeFileSync(FILE,JSON.stringify(out))
