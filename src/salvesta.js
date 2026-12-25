// Keeps the game, or a few lines of it, on the phone or computer, so that it opens without a
// connection (sw.js). The list of all files with their hashes and sizes comes from build.js. A file
// lies under its hash: whatever was interrupted goes on from there, a new version fetches only what
// has changed, and the kept version stays whole until all of the new one is there.
import {t} from './text.js'
import {numbers,line} from './road.js'
import {kindOf,shown} from './masinad.js'
const $=id=>document.getElementById(id),BOX='mang',ROOT=new URL('./',location.href.split(/[?#]/)[0]).href,at=k=>ROOT+'_s/'+k
export const townOf=no=>no==='85'?'81':no
// Set when the page itself came from what was kept: the lines that are there.
const only=document.documentElement.dataset.vorguta?.split(' ')
export const absent=no=>!!only&&!only.includes(townOf(no))
// Set as well when that page finds that there is a connection after all, and the list has come.
const alone=()=>!!only&&!list
const able=PACKED&&'serviceWorker' in navigator&&'caches' in globalThis&&!!globalThis.crypto?.subtle
const MIME={js:'text/javascript',json:'application/json',css:'text/css',webp:'image/webp',png:'image/png',mp3:'audio/mpeg',woff2:'font/woff2',html:'text/html; charset=utf-8',txt:'text/plain; charset=utf-8',webmanifest:'application/manifest+json'}
const mb=n=>Math.max(1,Math.round(n/1e6)),wait=ms=>new Promise(r=>setTimeout(r,ms))
const read=async()=>{try{const r=await (await caches.open(BOX)).match(at('kaart'));return r?await r.json():null}catch{return null}}
let list=null,mine=null,have=new Set(),busy=null,problem='',done=0,total=0
const known=async()=>new Set((await (await caches.open(BOX)).keys()).map(q=>q.url.slice(at('').length)))
const straight=async(url,cache)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),9e4);try{const r=await fetch(url,{cache,headers:{'x-otse':'1'},signal:c.signal});return {ok:r.ok,status:r.status,body:r.ok?await r.arrayBuffer():null}}finally{clearTimeout(t)}}
async function look(){
 mine=await read();have=await known()
 try{const r=await straight('salvesta.json','no-cache');if(r.ok)list=JSON.parse(new TextDecoder().decode(r.body))}catch{}
}
// Which files so many lines take, those that all share first.
const files=towns=>{const s=new Set(list.common);for(const n of towns)for(const i of list.lines[n]||[])s.add(i);return [...s].map(i=>list.files[i])}
const left=towns=>{const seen=new Set();let n=0;for(const [,h,size] of files(towns))if(!have.has(h)&&!seen.has(h)){seen.add(h);n+=size}return n}
async function bring([name,hash],box,job){
 for(let bad=0;;){
  if(job.stop)throw Error('stop')
  let b;try{const r=await straight(name,bad?'reload':'no-cache');if(!r.ok&&r.status!==404)throw Error(r.status);b=r.body||new ArrayBuffer(0);job.lost=0}catch{job.lost++;if(job.lost>12)problem='keepWait';draw();await wait(Math.min(8000,700*job.lost));continue}
  const h=[...new Uint8Array(await crypto.subtle.digest('SHA-1',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,20)
  // Something else than the list promised: the page has just been renewed.
  if(h!==hash){if(++bad>2)throw Error('renewed');await wait(1500);continue}
  await box.put(at(hash),new Response(b,{headers:{'content-type':MIME[name.split('.').pop()]||'application/octet-stream'}}));have.add(hash);if(problem==='keepWait')problem='';return b.byteLength
 }
}
async function save(towns){
 if(busy||!list)return
 const job=busy={stop:false,lost:0};problem='';done=0;draw()
 // The screen has to stay on: a phone that sleeps stops everything.
 let lock=null;const hold=()=>{if(!document.hidden&&busy===job)navigator.wakeLock?.request('screen').then(l=>{lock=l}).catch(()=>{})};hold();document.addEventListener('visibilitychange',hold)
 try{
  navigator.storage?.persist?.().catch(()=>{});await navigator.serviceWorker.register('sw.js')
  for(let round=0;;round++)try{
   const old=mine,want=[...new Set([...(old?.towns||[]).filter(n=>list.lines[n]),...towns])],box=await caches.open(BOX),got=[];total=left(want);done=0
   for(const n of want){
    const todo=files([n]).filter(f=>!have.has(f[1]));let i=0
    await Promise.all(Array.from({length:6},async()=>{while(i<todo.length){const f=todo[i++];if(have.has(f[1]))continue;try{done+=await bring(f,box,job)}catch(e){job.stop||=e.message!=='renewed';i=1e9;throw e}draw()}}))
    got.push(n)
    // What was kept before gives way only when all of its lines are here anew.
    if(old&&old.version!==list.version&&!old.towns.every(k=>got.includes(k)||!list.lines[k]))continue
    const all=mine?.version===list.version?[...new Set([...mine.towns,...got])]:got
    const next={version:list.version,towns:all,files:Object.fromEntries(files(all).map(([f,h])=>[f,h]))}
    await box.put(at('kaart'),new Response(JSON.stringify(next)));mine=next;(await navigator.serviceWorker.ready).active?.postMessage('uus');draw()
   }
   const keep=new Set([...Object.values(mine.files),'kaart','olek']);for(const k of await known())if(!keep.has(k)){await box.delete(at(k));have.delete(k)}
   break
  }catch(e){if(e.message!=='renewed'||round>2)throw e;await wait(4000);await look()}
 }catch(e){if(e.message!=='stop')problem=e.name==='QuotaExceededError'?'keepFull':e.message==='renewed'?'keepLater':'keepFailed';if(!/stop|renewed/.test(e.message))console.error(e)}
 busy=null;lock?.release?.().catch(()=>{});document.removeEventListener('visibilitychange',hold);have=await known().catch(()=>have);draw()
}
async function drop(){
 if(busy)return
 await caches.delete(BOX);for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();mine=null;have=new Set();problem='';draw()
}
const every=()=>[...new Set(numbers.map(townOf))],fresh=()=>!list||mine?.version===list.version,here=n=>!!mine?.towns.includes(n)
function draw(){
 if($('keep').hidden)return
 const all=every(),n=mine?all.filter(here).length:0,go=$('keepAll'),rest=list?left([...all]):0,say=(k,...v)=>v.reduce((s,x)=>s.replace('#',x),t(k))
 $('keepState').textContent=problem&&problem!=='keepWait'?t(problem):busy?t(problem||'keepBusy'):alone()?t('keepOffline'):!list?t('keepNone'):!n?t('keepEmpty'):!fresh()?t('keepOld'):n===all.length?t('keepWhole'):say('keepSome',n,all.length)
 $('keepState').className=problem&&problem!=='keepWait'?'bad':!busy&&n===all.length&&fresh()?'good':''
 go.hidden=!list||!busy&&n===all.length&&fresh();go.classList.toggle('loading',!!busy)
 go.style.setProperty('--done',busy&&total?Math.round(done/total*100)+'%':'0%')
 go.textContent=busy?say('keepStop',mb(done),mb(total)):n===all.length?say('keepRenew',mb(rest)):say(have.size?'keepRest':'keepAll',mb(rest))
 $('keepLines').replaceChildren(...all.map(k=>{
  const b=document.createElement('button'),ok=here(k)&&fresh();b.className=kindOf(k+'v')+(here(k)?' here':'');b.disabled=!!busy||!list||ok
  b.innerHTML='<b></b><small></small>';b.firstChild.textContent=k==='81'?'81/85':shown(k);b.lastChild.textContent=here(k)?'✓':list?mb(left([k]))+' MB':'';b.onclick=()=>save([k]);return b}))
 $('keepDrop').hidden=alone()||!!busy||!have.size
}
export function keeping(){
 $('openKeep').hidden=!able;if(!able)return
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches
 $('keepApple').hidden=!apple||app||!!only
 $('openKeep').onclick=async()=>{$('title').hidden=true;$('keep').hidden=false;$('keep').scrollTop=0;draw();if(!busy)await look().catch(()=>{});draw()}
 $('keep').querySelector('.shut').onclick=()=>{$('keep').hidden=true;$('title').hidden=false}
 $('keepAll').onclick=()=>{if(busy)busy.stop=true;else save(every())}
 $('keepDrop').onclick=()=>{if(confirm(t('keepSure')))drop()}
}
export const saving=()=>!!busy
export const redraw=()=>{if(able)draw()}
