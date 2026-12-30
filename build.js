import {build} from 'esbuild'
import {cpSync,copyFileSync,readFileSync,writeFileSync,rmSync,readdirSync,statSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import {quicker} from './three-patch.js'
import {createHash} from 'node:crypto'
import {machines,unfinished,shown,kindOf} from './src/masinad.js'
// Lines still being made come along only when asked for: POOLELI=1 npm run build.
const ready=no=>!!process.env.POOLELI||!unfinished.includes(no)
const out='dist/client/',from='node_modules/'
rmSync(out,{recursive:true,force:true});cpSync('public','dist/client',{recursive:true});copyFileSync('src/main.css',out+'main.css')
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
const packed='dist/leht/',gz=b=>gzipSync(b,{level:9}).toString('base64'),b64=f=>readFileSync(packed+f).toString('base64'),public_=f=>JSON.parse(readFileSync('public/'+f,'utf8')),towns=readdirSync('public').map(f=>/^kaart(T?\d*)\.json$/.exec(f)?.[1]).filter(n=>n!=null&&ready(n))
rmSync(packed,{recursive:true,force:true});cpSync(out,packed,{recursive:true})
for(const no of unfinished)if(!ready(no))for(const f of ['linn'+no+'.json','korgus'+no+'.bin'])rmSync(packed+f,{force:true})
// The houses and the ground go as they are, a file for each sheet and square: every line takes
// from the same ones, and a new line leaves the others' files alone.
for(const f of readdirSync(packed,{recursive:true})){
 if(/^majad[\\/]/.test(f)){if(/\.json$/.test(f))rmSync(packed+f);continue}
 if(/\.glb$/.test(f))writeFileSync(packed+f+'.json',JSON.stringify({gz:gz(readFileSync(packed+f))}))
 else if(/\.bin$/.test(f))writeFileSync(packed+f+'.json',JSON.stringify({base64:b64(f)}))
 else continue
 rmSync(packed+f)
}
const {lines}=await import('./src/road.js'),START={};for(const run in lines)if(ready(lines[run].no))START[run]=Object.fromEntries(JSON.parse(execFileSync(process.execPath,['tools/algus.mjs'],{env:{...process.env,LIIN:run,MASIN:''}})).map(f=>[f,statSync(packed+f).size]))
// The tall houses of the centre, a sheet to a file.
for(const f of readdirSync(packed+'tornid')){const i=/^a(\d+)\.webp$/.exec(f)?.[1];if(i)writeFileSync(packed+'tornid/p'+i+'.json',JSON.stringify({['a'+i]:b64('tornid/'+f)}));if(!/\.bin\.json$/.test(f))rmSync(packed+'tornid/'+f)}
// The hill behind the lines, two sheets to a file.
{const dir=packed+'toompea/',n=readdirSync(dir).filter(f=>/^a\d+\.webp$/.test(f)).length;for(let k=0;k<n;k+=2){const o={};for(let i=k;i<Math.min(n,k+2);i++){o['a'+i]=b64('toompea/a'+i+'.webp');rmSync(dir+'a'+i+'.webp')}writeFileSync(dir+'p'+k/2+'.json',JSON.stringify(o))}for(const f of ['toompea.json','korgus.bin.json'])rmSync(dir+f,{force:true})}rmSync(packed+'lossiplats',{recursive:true,force:true})
for(const no of towns)writeFileSync(packed+'linn'+no+'.json',JSON.stringify({gz:gz(JSON.stringify(public_('linn'+no+'.json')))}))
for(const f of readdirSync(packed))if(/^(kaart|liiklus|soiduplaan|tanavad|rattad)/.test(f))rmSync(packed+f)
// Voices by the dozen: what the loudspeaker says, then the passengers kind by kind.
const VOICES={},first=/^et-(next|stop|end|here|driver|reply)-/,spoken=readdirSync('public/haaled').sort((a,b)=>first.test(b)-first.test(a)||(a<b?-1:1));let pack={},weight=0,count=0
const shut=()=>{if(weight)writeFileSync(packed+'haaled'+count+++'.json',JSON.stringify(pack));pack={};weight=0}
for(const f of spoken){const n=f.replace('.mp3',''),b=readFileSync('public/haaled/'+f).toString('base64');if(weight+b.length>1.2e6)shut();pack[n]=b;weight+=b.length;VOICES[n]=count}shut();rmSync(packed+'haaled',{recursive:true})
// One program for each city, with its own streets inside and only outlines of the others.
const outline=d=>({lane:d.lane,stops:d.stops,wire:d.wire,paths:Object.fromEntries(Object.entries(d.paths).map(([k,p])=>[k,{lite:true,x:p.x.filter((_,i)=>i%12===0).map(Math.round),y:p.y.filter((_,i)=>i%12===0).map(Math.round)}]))})
const only=no=>({name:'only',setup(b){b.onLoad({filter:/soiduplaan\.json$/},({path})=>{const d=JSON.parse(readFileSync(path,'utf8'));for(const k in d.runs)if(!ready(k.slice(0,-1)))delete d.runs[k];return {contents:JSON.stringify(d),loader:'json'}});for(const f of ['tornid','toompea'])if(!public_(f+'/'+f+'.json').drop[no||'81'])b.onLoad({filter:f==='toompea'?/(toompea|lossiplats|fassaadid)\.json$/:/tornid\.json$/},()=>({contents:'{}',loader:'json'}));b.onLoad({filter:/public[\\/]rattad\.json$/},({path})=>({contents:JSON.stringify({[no]:JSON.parse(readFileSync(path,'utf8'))[no]||{}}),loader:'json'}));b.onLoad({filter:/public[\\/](kaart|liiklus|tanavad|majad[\\/]liin)T?\d*\.json$/},({path})=>{
 const [,kind,n]=/(kaart|liiklus|tanavad|liin)(T?\d*)\.json$/.exec(path),of=n==='81'?'':n;let d=JSON.parse(readFileSync(path,'utf8'))
 if(of!==no)d=kind==='kaart'&&ready(of)?outline(d):{}
 return {contents:'import {open} from '+JSON.stringify(resolve('src/open.js'))+';export default open("'+gz(JSON.stringify(d))+'")',loader:'js',resolveDir:'.'}
})}})
for(const no of towns)await build({entryPoints:['src/main.js'],outfile:packed+'game'+no+'.js',bundle:true,minify:true,format:'iife',target:'es2021',plugins:[only(no),quicker],define:{PACKED:'true',VOICES:JSON.stringify(VOICES)}})
const NEEDS={all:['street/people.bin.json','street/cars.bin.json','street/autod.glb.json','street/pargitud.glb.json','cast/juht.glb.json','street/tramm.glb.json'],pictures:['tarmac','grass','people','cars','clouds','taevas','bark','grime'].map(n=>'street/'+n+'.webp')},TOWNS={}
for(const f of [...NEEDS.all,...new Set(Object.values(machines).map(m=>m.model.split('?')[0]+'.json')),...towns.flatMap(n=>['game'+n+'.js','linn'+n+'.json'])])TOWNS[f]=statSync(packed+f).size
for(const n of towns)TOWNS['v:game'+n+'.js']=createHash('sha1').update(readFileSync(packed+'game'+n+'.js')).digest('hex').slice(0,10)
await build({entryPoints:['src/boot.js'],outfile:packed+'boot.js',bundle:true,minify:true,format:'iife',target:'es2021',define:{TOWNS:JSON.stringify(TOWNS),NEEDS:JSON.stringify(NEEDS),START:JSON.stringify(START)}})
// The menu is readable before any program has run.
const {t}=await import('./src/text.js'),{numbers}=await import('./src/road.js')
let html=readFileSync('src/index.html','utf8').replace(/data-t="(\w+)"([^>]*)><\/(\w+)>/g,(m,k,rest,tag)=>'data-t="'+k+'"'+rest+'>'+(typeof t(k)==='string'?t(k).replace(/&/g,'&amp;').replace(/</g,'&lt;'):'')+'</'+tag+'>')
html=html.replace('<div id="lines" role="group"></div>','<div id="lines" role="group">'+numbers.filter(ready).map(n=>'<button class="'+kindOf(n+'v')+'"><b>'+shown(n)+'</b><span>'+lines[n+'t'].to+' – '+lines[n+'v'].to+'</span></button>').join('')+'</div>').replace('<script src="game.js"></script>','<script src="boot.js"></script>')
// Named by what is in them, so that a browser never runs an old program with a new page.
for(const f of ['main.css','boot.js'])html=html.replace('"'+f+'"','"'+f+'?v='+createHash('sha1').update(readFileSync(packed+f)).digest('hex').slice(0,10)+'"')
// Everything there is, with hashes and sizes, and which files each line takes: src/salvesta.js keeps
// the game by this list for playing without a connection. The page names the version it belongs to.
copyFileSync('src/sw.js',packed+'sw.js')
const sha=b=>createHash('sha1').update(b).digest('hex').slice(0,20),names=readdirSync(packed,{recursive:true}).map(f=>f.replace(/\\/g,'/')).filter(f=>!/(^|\/)LICENSE|^(ktx|\.well-known|index\.html|jaga\.jpg|sw\.js|salvesta\.json)($|\/)/.test(f)&&statSync(packed+f).isFile()).sort()
const files=names.map(f=>[f,sha(readFileSync(packed+f)),statSync(packed+f).size]),nth=new Map(names.map((f,i)=>[f,i])),own={}
for(const no of towns){
 const city=public_('linn'+no+'.json'),need=['game'+no+'.js','linn'+no+'.json',...public_('majad/liin'+(no||'81')+'.json').sheets.flatMap(([i])=>['majad/a'+i+'.webp','majad/a'+i+'.bin']),...(city.paas?['street/paesein.webp']:[]),...city.cells.filter(c=>!c.nofoto).map(c=>'street/maa_'+c.i+'_'+c.j+'.webp')]
 for(const f of need)if(!nth.has(f))throw Error('Line '+(no||'81')+' needs a file that is not there: '+f)
 own[no||'81']=[...new Set(need.map(f=>nth.get(f)))]
}
const special=new Set(Object.values(own).flat()),version=sha(JSON.stringify(files)+html);html=html.replace('<meta name="viewport"','<meta name="versioon" content="'+version+'"><meta name="viewport"')
files.push(['index.html',sha(html),Buffer.byteLength(html)])
writeFileSync(packed+'index.html',html);writeFileSync(packed+'salvesta.json',JSON.stringify({version,files,common:files.map((_,i)=>i).filter(i=>!special.has(i)),lines:own}))
