import {build} from 'esbuild'
import {cpSync,copyFileSync,readFileSync,writeFileSync,rmSync,readdirSync} from 'node:fs'
import {quicker} from './three-patch.js'
import {createHash} from 'node:crypto'
const out='dist/client/',from='node_modules/'
cpSync('public','dist/client',{recursive:true});copyFileSync('src/main.css',out+'main.css')
copyFileSync(from+'@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',out+'text.woff2')
copyFileSync(from+'@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2',out+'normal.woff2')
for(const [p,n] of [['@fontsource/barlow-condensed','Barlow'],['@fontsource-variable/inter','Inter'],['three','Three']])copyFileSync(from+p+'/LICENSE',out+'LICENSE-'+n+'.txt')
await build({entryPoints:['src/main.js'],outfile:out+'game.js',bundle:true,minify:true,format:'iife',target:'es2021',plugins:[quicker],define:{PACKED:'false'}})
// Stamp the page with the content of its files, so a new version never mixes with cached ones.
const stamp=f=>createHash('sha1').update(readFileSync(out+f)).digest('hex').slice(0,10)
let page=readFileSync('src/index.html','utf8')
for(const f of ['main.css','game.js'])page=page.replace('"'+f+'"','"'+f+'?v='+stamp(f)+'"')
writeFileSync(out+'index.html',page)
// The same game for hosts that don't serve binary models (see src/assets.js).
const packed='dist/leht/'
rmSync(packed,{recursive:true,force:true});cpSync(out,packed,{recursive:true})
for(const f of readdirSync(packed,{recursive:true})){
 if(!/\.(glb|bin)$/.test(f))continue
 writeFileSync(packed+f+'.json',JSON.stringify({base64:readFileSync(packed+f).toString('base64')}));rmSync(packed+f)
}
// Pictures of the streets travel eight to a file.
const b64=f=>readFileSync(packed+f).toString('base64'),cellsOf=f=>JSON.parse(readFileSync('public/'+f,'utf8')).cells.map(c=>c.i+'_'+c.j),later=[]
for(const no of ['','84','83','72']){
 const dir='majad'+no+'/',n=readdirSync(packed+dir).filter(f=>/^a\d+\.webp$/.test(f)).length
 for(let k=0;k<n;k+=8){const o={};for(let i=k;i<Math.min(n,k+8);i++){o['a'+i]=b64(dir+'a'+i+'.webp');rmSync(packed+dir+'a'+i+'.webp')}writeFileSync(packed+dir+'p'+(k>>3)+'.json',JSON.stringify(o))}
 for(const c of cellsOf('linn'+no+'.json'))if(!later.includes(c))later.push(c)
}
const where={};for(let k=0;k<later.length;k+=8){const o={};for(const c of later.slice(k,k+8)){o[c]=b64('street/maa_'+c+'.webp');where[c]='street/m'+(k>>3);rmSync(packed+'street/maa_'+c+'.webp')}writeFileSync(packed+'street/m'+(k>>3)+'.json',JSON.stringify(o))}
for(const no of ['','84','83','72']){const f='linn'+no+'.json',o=JSON.parse(readFileSync('public/'+f,'utf8'));o.packs=Object.fromEntries(o.cells.map(c=>c.i+'_'+c.j).filter(c=>where[c]).map(c=>[c,where[c]]));writeFileSync(packed+f,JSON.stringify(o))}
for(const f of readdirSync(packed))if(/^kaart/.test(f))rmSync(packed+f)
writeFileSync(packed+'haaled.json',JSON.stringify(Object.fromEntries(readdirSync('public/haaled').map(f=>[f.replace('.mp3',''),readFileSync('public/haaled/'+f).toString('base64')]))));rmSync(packed+'haaled',{recursive:true})
await build({entryPoints:['src/main.js'],outfile:packed+'game.js',bundle:true,minify:true,format:'iife',target:'es2021',plugins:[quicker],define:{PACKED:'true'}})
copyFileSync('src/index.html',packed+'index.html')
