// Hoiab pööravad autod asfaldil: iga kõrvaltänava raja jaoks arvutatakse, kui palju seda kõrvale nihutada.
// node tools/nurgad.mjs [24 …] (pärast liiklus.py-d) → võti `fix` failides public/liiklus{N}.json
import {readFileSync,writeFileSync} from 'node:fs'
import {execFile} from 'node:child_process'
const RUNS={'':['81v','81t','85v','85t'],84:['84v','84t'],83:['83v','83t'],72:['72v','72t'],24:['24v','24t'],5:['5v','5t'],2:['2v','2t'],16:['16v','16t'],63:['63v','63t'],11:['11v','11t'],73:['73v','73t'],T3:['T3v','T3t'],40:['40v','40t'],34:['34v','34t'],T4:['T4v','T4t'],10:['10v','10t'],42:['42v','42t'],44:['44v','44t'],T2:['T2v','T2t'],T1:['T1v','T1t'],T5:['T5v','T5t'],T6:['T6v','T6t']}
if(!process.env.NURK){
 const one=LIIN=>new Promise((ok,no)=>execFile(process.execPath,['tools/nurgad.mjs'],{env:{...process.env,LIIN,NURK:'1'},maxBuffer:1e8},(e,out,err)=>{process.stderr.write(err);e?no(e):ok(JSON.parse(out))}))
 const want=process.argv.slice(2);await Promise.all(Object.entries(RUNS).filter(([town])=>!want.length||want.includes(town||'81')).map(async([town,runs])=>{
  const fix=Object.assign({},...await Promise.all(runs.map(one))),file='public/liiklus'+(town||'')+'.json',map=JSON.parse(readFileSync(file,'utf8'));map.fix=fix;writeFileSync(file,JSON.stringify(map))
 }))
 process.exit()
}
const {setCity,paved:slow,town,run,clamp}=await import('../src/road.js')
setCity(JSON.parse(readFileSync('public/linn'+town+'.json','utf8')))
const known=new Map(),paved=(x,y)=>{const a=Math.round(x*8),b=Math.round(y*8),k=a*1e6+b;let v=known.get(k);if(v===undefined)known.set(k,v=slow(a/8,b/8));return v}
// Nihutamata rajad: sama objekt, mida loeb branches.js.
for(const m of await Promise.all(['','84','83','72','24','5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44'].map(n=>import('../public/liiklus'+n+'.json',{with:{type:'json'}}))))delete m.default.fix
const {branches,sign}=await import('../src/branches.js')
const HALF=1.0,out={},n=[0,0,0]
const off=w=>{let k=0;for(let s=0;s<=w.length;s++)for(const d of [-.85,.85])if(!paved(...w.at(s,d)))k++;return k}
const radius=w=>{let m=99;for(let s=3;s<w.length-3;s++){const a=w.heading(s-1),b=w.heading(s+1);m=Math.min(m,2/Math.max(.01,Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))))}return m}
for(const b of branches){
 const w=b.way,x=[...w.x],y=[...w.y],N=x.length,D=new Float64Array(N),before=off(w),r0=radius(w);if(!before)continue
 // Trolli tänavaga liitub rada ilma jõnksuta.
 const hold=i=>Math.min(1,b.kind==='off'?i/5:b.kind==='on'?(N-1-i)/5:1)
 // Enne pööret ei kaldu auto naaberrajale, kus võib olla troll.
 const P=b.path,stays=(i,t)=>{if(b.kind==='over')return true;const q=P.project(...w.at(i,t),b.s),h=P.halfAt(clamp(q.s,0,P.length));if(Math.abs(q.off)>h)return true;const l=P.drive(clamp(q.s,0,P.length),b.k);return b.side<0?q.off<l+.25:q.off>l-.45}
 let best=before,kept=null,bend=r0
 for(let round=0;round<40;round++){
  const want=new Float64Array(N)
  for(let i=0;i<N;i++){
   const fits=t=>paved(...w.at(i,D[i]+t-HALF))&&paved(...w.at(i,D[i]+t+HALF));if(fits(0))continue
   for(let t=.2;t<=3.6;t+=.2){const a=fits(t),c=fits(-t);if(a||c){want[i]=a&&c?0:a?t:-t;break}}
  }
  // Naaberpunktid tulevad kaasa, et joon jääks sujuvaks.
  for(let i=0;i<N;i++){let v=0,g=0;for(let k=-7;k<=7;k++){const j=i+k;if(j<0||j>=N)continue;const u=Math.exp(-.5*(k/3)**2);v+=want[j]*u;g+=u}D[i]+=v/g*.8}
  for(let pass=0;pass<2;pass++){const c=[...D];for(let i=1;i<N-1;i++)D[i]=(c[i-1]+2*c[i]+c[i+1])/4}
  for(let i=0;i<N;i++){D[i]*=hold(i);for(let n=0;n<9&&Math.abs(D[i])>.05&&!stays(i,D[i]);n++)D[i]*=n<8?.75:0}
  const list=[...D].map(v=>Math.round(v*10));w.shift(list);const now=off(w),r=radius(w);w.x=[...x];w.y=[...y]
  if(now<best&&r>Math.min(r0,3.9)-.2){best=now;kept=list;bend=r}
 }
 n[0]++;if(kept){out[sign(b.kind,b.path,b.s,b.k)]=kept;n[1]++}if(best>6)n[2]++
 if(process.env.KOIK===run)console.error(b.kind,b.side,Math.round(b.s),before,'→',best,'raadius',r0.toFixed(1),bend.toFixed(1))
}
console.error(run,'harusid',branches.length,'väljas',n[0],'parandatud',n[1],'ikka üle 3 m väljas',n[2])
console.log(JSON.stringify(out))
