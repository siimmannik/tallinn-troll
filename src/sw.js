// Lets the page open without a connection, once its files have been kept (salvesta.js). It is only
// there for those who asked for that. Everything kept lies in one box: each file under the hash of
// what is in it, and `kaart`, which says what name had which hash in the version that was kept.
const BOX='mang',ROOT=self.registration.scope
let map=null,first=null
const box=()=>caches.open(BOX),read=async k=>{const r=await (await box()).match(ROOT+'_s/'+k);return r?r.json():null}
const kept=async name=>{map??=await read('kaart');const h=map?.files[name];return h?(await box()).match(ROOT+'_s/'+h):null}
// On the wireless of a plane or a train requests may just hang.
const within=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('late')),ms);p.then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})})
// `first`: what was kept is what the open page needs, so it comes from the box and not from the net.
const choose=async v=>{first=v;await (await box()).put(ROOT+'_s/olek',new Response(JSON.stringify({first:v})))}
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{if(e.data==='uus'){map=null;first=null}})
async function open(request){
 map=await read('kaart')
 let r=null
 try{
  // Past the browser's own store: an old page there would ask for files that are gone.
  r=await within(fetch(request.url,{cache:'no-cache',redirect:'manual'}),5000)
  if(!map)return r
  // What a wireless network puts in its place is not our page.
  const v=r.ok&&/name="versioon" content="(\w+)"/.exec(await within(r.clone().text(),5000))?.[1]
  if(v){await choose(v===map.version);return r}
 }catch(e){if(!map)throw e}
 const page=await kept('index.html');if(!page)return r||fetch(request)
 await choose(true)
 return new Response((await page.text()).replace('<html ','<html data-vorguta="'+map.towns.join(' ')+'" '),{headers:{'content-type':'text/html; charset=utf-8'}})
}
async function file(request,name){
 first??=!!(await read('olek'))?.first
 if(first)return await kept(name)||fetch(request)
 const net=fetch(request);net.catch(()=>{})
 try{return await within(net,8000)}catch{return await kept(name)||net}
}
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET'||!q.url.startsWith(ROOT)||q.headers.has('x-otse'))return
 const name=q.url.slice(ROOT.length).split(/[?#]/)[0]
 if(name==='sw.js'||name==='salvesta.json')return
 e.respondWith(q.mode==='navigate'&&(name===''||name==='index.html')?open(q):file(q,name))
})
