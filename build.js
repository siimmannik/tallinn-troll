import {build} from 'esbuild'
import {cpSync,copyFileSync,readFileSync,writeFileSync,rmSync,readdirSync,statSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {quicker} from './three-patch.js'
import {createHash} from 'node:crypto'
import {machines,unfinished} from './src/masinad.js'
// Lines still being made come along only when asked for: POOLELI=1 npm run build.
const ready=no=>!!process.env.POOLELI||!unfinished.includes(no)
const out='dist/client/',from='node_modules/'
cpSync('public','dist/client',{recursive:true});copyFileSync('src/main.css',out+'main.css')
copyFileSync(from+'@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',out+'text.woff2')
copyFileSync(from+'@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2',out+'normal.woff2')
for(const [p,n] of [['@fontsource/barlow-condensed','Barlow'],['@fontsource-variable/inter','Inter'],['three','Three']])copyFileSync(from+p+'/LICENSE',out+'LICENSE-'+n+'.txt')
await build({entryPoints:['src/main.js'],outfile:out+'game.js',bundle:true,minify:true,format:'iife',target:'es2021',plugins:[quicker],define:{PACKED:'false',VOICES:'{}'}})
// Stamp the page with the content of its files, so a new version never mixes with cached ones.
const stamp=f=>createHash('sha1').update(readFileSync(out+f)).digest('hex').slice(0,10)
let page=readFileSync('src/index.html','utf8')
for(const f of ['main.css','game.js'])page=page.replace('"'+f+'"','"'+f+'?v='+stamp(f)+'"')
writeFileSync(out+'index.html',page)
// The same game for hosts that don't serve binary models (see src/assets.js). Everything
// that can be is compressed, and only what the chosen line and vehicle need is fetched
// before the start (src/boot.js).
const packed='dist/leht/',gz=b=>gzipSync(b,{level:9}).toString('base64'),b64=f=>readFileSync(packed+f).toString('base64'),public_=f=>JSON.parse(readFileSync('public/'+f,'utf8')),towns=['','84','83','72','24','5'].filter(ready)
rmSync(packed,{recursive:true,force:true});cpSync(out,packed,{recursive:true})
for(const no of unfinished)if(!ready(no))for(const f of ['majad'+no,'linn'+no+'.json','korgus'+no+'.bin'])rmSync(packed+f,{recursive:true,force:true})
for(const f of readdirSync(packed,{recursive:true})){
 if(/\.glb$/.test(f))writeFileSync(packed+f+'.json',JSON.stringify({gz:gz(readFileSync(packed+f))}))
 else if(/\.bin$/.test(f))writeFileSync(packed+f+'.json',JSON.stringify({base64:b64(f)}))
 else continue
 rmSync(packed+f)
}
// What the start of each run waits for comes in one file of its own.
mkdirSync(packed+'algus');for(const no of ['81','85','84','83','72','24','5'].filter(ready))for(const way of ['v','t']){
 const run=no+way,dir='majad'+(no==='81'||no==='85'?'':no)+'/',{walls,cells}=JSON.parse(execFileSync(process.execPath,['tools/algus.mjs'],{env:{...process.env,LIIN:run,MASIN:'12'}})),o={}
 for(const i of walls)o[dir+'a'+i]=b64(dir+'a'+i+'.webp');for(const c of cells)if(existsSync(packed+'street/maa_'+c+'.webp'))o['street/'+c]=b64('street/maa_'+c+'.webp');writeFileSync(packed+'algus/'+run+'.json',JSON.stringify(o))
}
// Pictures of the streets travel eight to a file.
const cellsOf=f=>public_(f).cells.map(c=>c.i+'_'+c.j),later=[],EACH=8
for(const no of towns){
 const dir='majad'+no+'/',n=readdirSync(packed+dir).filter(f=>/^a\d+\.webp$/.test(f)).length
 for(let k=0;k<n;k+=EACH){const o={};for(let i=k;i<Math.min(n,k+EACH);i++){o['a'+i]=b64(dir+'a'+i+'.webp');rmSync(packed+dir+'a'+i+'.webp')}writeFileSync(packed+dir+'p'+k/EACH+'.json',JSON.stringify(o))}
 for(const c of cellsOf('linn'+no+'.json'))if(!later.includes(c)&&existsSync(packed+'street/maa_'+c+'.webp'))later.push(c)
 rmSync(packed+dir+'majad.json',{force:true})
}
// The tall houses of the centre, a sheet to a file.
for(const f of readdirSync(packed+'tornid')){const i=/^a(\d+)\.webp$/.exec(f)?.[1];if(i)writeFileSync(packed+'tornid/p'+i+'.json',JSON.stringify({['a'+i]:b64('tornid/'+f)}));if(!/\.bin\.json$/.test(f))rmSync(packed+'tornid/'+f)}
// The hill behind the lines, two sheets to a file.
{const dir=packed+'toompea/',n=readdirSync(dir).filter(f=>/^a\d+\.webp$/.test(f)).length;for(let k=0;k<n;k+=2){const o={};for(let i=k;i<Math.min(n,k+2);i++){o['a'+i]=b64('toompea/a'+i+'.webp');rmSync(dir+'a'+i+'.webp')}writeFileSync(dir+'p'+k/2+'.json',JSON.stringify(o))}for(const f of ['toompea.json','korgus.bin.json'])rmSync(dir+f,{force:true})}
const where={};for(let k=0;k<later.length;k+=EACH){const o={};for(const c of later.slice(k,k+EACH)){o[c]=b64('street/maa_'+c+'.webp');where[c]='street/m'+k/EACH;rmSync(packed+'street/maa_'+c+'.webp')}writeFileSync(packed+'street/m'+k/EACH+'.json',JSON.stringify(o))}
// Ground no built line stands on, as of a line still being made.
for(const f of readdirSync(packed+'street'))if(f.startsWith('maa_'))rmSync(packed+'street/'+f)
for(const no of towns){const f='linn'+no+'.json',o=public_(f);o.packs=Object.fromEntries(o.cells.map(c=>c.i+'_'+c.j).filter(c=>where[c]).map(c=>[c,where[c]]));writeFileSync(packed+f,JSON.stringify({gz:gz(JSON.stringify(o))}))}
for(const f of readdirSync(packed))if(/^(kaart|liiklus|soiduplaan|tanavad)/.test(f))rmSync(packed+f)
// Voices by the dozen: what the loudspeaker says, then the passengers kind by kind.
const VOICES={},first=/^et-(next|stop|end|here|driver|reply)-/,spoken=readdirSync('public/haaled').sort((a,b)=>first.test(b)-first.test(a)||(a<b?-1:1));let pack={},weight=0,count=0
const shut=()=>{if(weight)writeFileSync(packed+'haaled'+count+++'.json',JSON.stringify(pack));pack={};weight=0}
for(const f of spoken){const n=f.replace('.mp3',''),b=readFileSync('public/haaled/'+f).toString('base64');if(weight+b.length>1.2e6)shut();pack[n]=b;weight+=b.length;VOICES[n]=count}shut();rmSync(packed+'haaled',{recursive:true})
// One program for each city, with its own streets inside and only outlines of the others.
const outline=d=>({lane:d.lane,stops:d.stops,wire:d.wire,paths:Object.fromEntries(Object.entries(d.paths).map(([k,p])=>[k,{lite:true,x:p.x.filter((_,i)=>i%12===0).map(Math.round),y:p.y.filter((_,i)=>i%12===0).map(Math.round)}]))})
const only=no=>({name:'only',setup(b){if(no==='84'||no==='72')b.onLoad({filter:/tornid\.json$/},()=>({contents:'{}',loader:'json'}));b.onLoad({filter:/soiduplaan\.json$/},({path})=>{const d=JSON.parse(readFileSync(path,'utf8'));for(const k in d.runs)if(!ready(k.slice(0,-1)))delete d.runs[k];return {contents:JSON.stringify(d),loader:'json'}});if(no==='72')b.onLoad({filter:/toompea\.json$/},()=>({contents:'{}',loader:'json'}));b.onLoad({filter:/public[\\/](kaart|liiklus|majad|tanavad)\d*(\.json|[\\/]majad\.json)$/},({path})=>{
 const [,kind,of]=/(kaart|liiklus|majad|tanavad)(\d*)(?:\.json|[\\/]majad\.json)$/.exec(path);let d=JSON.parse(readFileSync(path,'utf8'))
 if(of!==no)d=kind==='kaart'&&ready(of)?outline(d):{}
 return {contents:'import {open} from '+JSON.stringify(resolve('src/open.js'))+';export default open("'+gz(JSON.stringify(d))+'")',loader:'js',resolveDir:'.'}
})}})
for(const no of towns)await build({entryPoints:['src/main.js'],outfile:packed+'game'+no+'.js',bundle:true,minify:true,format:'iife',target:'es2021',plugins:[only(no),quicker],define:{PACKED:'true',VOICES:JSON.stringify(VOICES)}})
const NEEDS={all:['street/people.bin.json','street/cars.bin.json','street/autod.glb.json','street/pargitud.glb.json','cast/juht.glb.json','street/tramm.glb.json'],pictures:['tarmac','grass','people','cars','clouds','taevas','bark','grime'].map(n=>'street/'+n+'.webp')},TOWNS={}
for(const f of [...NEEDS.all,...new Set(Object.values(machines).map(m=>m.model.split('?')[0]+'.json')),...readdirSync(packed+'algus').map(f=>'algus/'+f),...towns.flatMap(n=>['game'+n+'.js','linn'+n+'.json','majad'+n+'/majad.bin.json'])])TOWNS[f]=statSync(packed+f).size
for(const n of towns)TOWNS['v:game'+n+'.js']=createHash('sha1').update(readFileSync(packed+'game'+n+'.js')).digest('hex').slice(0,10)
await build({entryPoints:['src/boot.js'],outfile:packed+'boot.js',bundle:true,minify:true,format:'iife',target:'es2021',define:{TOWNS:JSON.stringify(TOWNS),NEEDS:JSON.stringify(NEEDS)}})
// The menu is readable before any program has run.
const {t}=await import('./src/text.js'),{lines,numbers}=await import('./src/road.js')
let html=readFileSync('src/index.html','utf8').replace(/data-t="(\w+)"([^>]*)><\/(\w+)>/g,(m,k,rest,tag)=>'data-t="'+k+'"'+rest+'>'+(typeof t(k)==='string'?t(k).replace(/&/g,'&amp;').replace(/</g,'&lt;'):'')+'</'+tag+'>')
html=html.replace('<div id="lines" role="group"></div>','<div id="lines" role="group">'+numbers.filter(ready).map(n=>'<button><b>'+n+'</b><span>'+lines[n+'t'].to+' – '+lines[n+'v'].to+'</span></button>').join('')+'</div>').replace('<script src="game.js"></script>','<script src="boot.js"></script>')
// Named by what is in them, so that a browser never runs an old program with a new page.
for(const f of ['main.css','boot.js'])html=html.replace('"'+f+'"','"'+f+'?v='+createHash('sha1').update(readFileSync(packed+f)).digest('hex').slice(0,10)+'"')
writeFileSync(packed+'index.html',html)
