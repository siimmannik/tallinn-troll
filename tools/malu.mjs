// How much room the pictures of the houses and the ground take on the graphics card along a run, on a phone (TELEFON=1)
// or a computer: as it would be with whole sheets, and as src/pakk.js and src/lehed.js make it.
// The last figure is what the pictures and shapes of the whole run weigh to download.
// LIIN=T2v TELEFON=1 node tools/malu.mjs; without LIIN every run both ways. Ends with an error when a phone needs over 300 MB.
import {readFileSync,existsSync,openSync,readSync,closeSync,statSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
const phone=!!process.env.TELEFON;if(phone)globalThis.matchMedia=()=>({matches:true})
const {main,refAt,town,run,lines}=await import('../src/road.js')
if(!process.env.LIIN){let bad=0;for(const k in lines)try{process.stdout.write(execFileSync(process.execPath,['tools/malu.mjs'],{env:{...process.env,LIIN:k}}))}catch(e){process.stdout.write(e.stdout);bad=1}process.exit(bad)}
const {towns}=await import('../src/linnad.js'),{reach,fits,CLOSE,SOON}=await import('../src/lehed.js'),{lay,weight}=await import('../src/pakk.js')
// Width and height of a webp file.
function size(f){const b=Buffer.alloc(40),h=openSync(f,'r');readSync(h,b,0,40,0);closeSync(h);const k=b.toString('latin1',12,16);if(k==='VP8 ')return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];if(k==='VP8L'){const v=b.readUInt32LE(21);return [(v&16383)+1,(v>>14&16383)+1]}return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]}
// Where the triangles of the line's own houses are on a sheet, as city.js reads them.
function places(i,runs){
 const b=gunzipSync(readFileSync('public/majad/a'+i+'.bin')),n=new DataView(b.buffer,b.byteOffset).getInt32(0,true),column=o=>{const c=new Uint16Array(n);let k=0;for(let i=0;i<n;i++)c[i]=k=k+(b[o+i]|b[o+n+i]<<8)&65535;return c},u=column(16+3*n*2),v=column(16+4*n*2),out=[]
 const spans=[];if(runs)for(let k=0,at=0;k<runs.length;k+=2){at+=runs[k];spans.push([at,at+=runs[k+1]])}else spans.push([0,n/3])
 for(const [f,e] of spans)for(let k=f*3;k<e*3;k++)out.push(u[k],v[k]);return new Uint16Array(out)
}
let slowest=0
const sheets=towns[town].homes.sheets.map(([i,runs,parts])=>{let [w,h]=size('public/majad/a'+i+'.webp');if(phone){h=Math.round(h*1024/w);w=1024}const uv=places(i,runs),t=performance.now(),p=lay(uv,w,h);slowest=Math.max(slowest,performance.now()-t);return {i,parts,whole:weight(w,h),full:p?weight(p.w,p.h):weight(w,h),bytes:0,wanted:false,kept:false,away:0,small:false,on:false}})
const city=JSON.parse(readFileSync('public/linn'+town+'.json','utf8')),S=city.cell,ground=city.cells.filter(c=>!c.nofoto&&existsSync('public/street/maa_'+c.i+'_'+c.j+'.webp')).map(c=>({c,bytes:weight(...size('public/street/maa_'+c.i+'_'+c.j+'.webp')),on:false}))
const drop=s=>{s.wanted=s.kept=s.small=false;s.bytes=0},sum=l=>l.reduce((a,s)=>a+s.bytes,0),before=[0,0],after=[0,0];let half=0,near=0,again=0;const files=new Set(),file=f=>files.add('public/'+f)
for(let s=0;s<main.length;s+=10){
 const [x,y]=main.at(s),at=refAt(s);let was=0
 for(const o of sheets){const r=reach(o.parts,at,x,y);o.r=r;o.away=r.away;if(r.want){o.on=true;file('majad/a'+o.i+'.webp');file('majad/a'+o.i+'.bin')}else if(!r.hold)o.on=false;if(o.on)was+=o.whole;if(!r.want&&o.wanted&&!r.hold)drop(o);o.kept=o.wanted&&!r.want}
 const put=o=>{o.bytes=0;o.small=!fits(sheets,o.full,drop)&&o.away>CLOSE&&o.full>350e3;o.bytes=o.small?o.full/4:o.full}
 for(const o of [...sheets].sort((a,b)=>a.away-b.away))if(o.r.want&&!o.wanted){o.wanted=true;put(o)}else if(o.small&&o.away<SOON&&(o.away<=CLOSE||fits(sheets,o.full-o.bytes,drop))){again++;put(o)}
 for(const c of ground){const d=Math.hypot(Math.max(c.c.i*S-x,0,x-(c.c.i+1)*S),Math.max(c.c.j*S-y,0,y-(c.c.j+1)*S));if(d<(phone?260:420)){c.on=true;file('street/maa_'+c.c.i+'_'+c.c.j+'.webp')}else if(d>(phone?420:760))c.on=false;if(c.on)was+=c.bytes}
 const now=sum(sheets)+sum(ground.filter(c=>c.on));if(was>before[0])before.splice(0,2,was,s);if(now>after[0])after.splice(0,2,now,s)
 half=Math.max(half,sheets.filter(o=>o.small).length);near=Math.max(near,sheets.filter(o=>o.small&&o.away<=CLOSE).length)
}
const MB=a=>String(Math.round(a[0]/1e6)).padStart(5)+' MB @'+String(a[1]).padEnd(6)
console.log(run.padEnd(4),phone?'phone':'computer','whole sheets',MB(before),'now',MB(after),'half size at most',half,'near',near,'made sharp',again,'slowest plan',slowest.toFixed(0)+' ms','download',([...files].reduce((a,f)=>a+statSync(f).size,0)/1e6).toFixed(1)+' MB')
if(phone&&after[0]>300e6)process.exitCode=1
