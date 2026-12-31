import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {raw} from './open.js'
import {lite,slim,release} from './lite.js'
// PACKED is set for hosts that serve no binary model files: each one then comes
// as a JSON file holding the same bytes, compressed, in base64. Boot.js may have asked
// for some of them already.
const load=globalThis.LOAD
async function file(url){load?.asked.add(url);const e=load?.early[url];if(e){delete load.early[url];try{return await e}catch{}}if(load)return load.take(url);const r=await fetch(url);if(!r.ok)throw Error('Download '+r.status+' '+url);return new Uint8Array(await r.arrayBuffer())}
async function unzip(b){
 if(globalThis.DecompressionStream)try{return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch{}
 return gunzipSync(b)
}
// `as`: this file is served as it is, also on the packed page.
export async function bytes(url,as=false){
 const plain=url.split('?')[0];if(PACKED&&as)return (await file(url)).buffer;if(!PACKED){const r=await fetch(url);if(!r.ok)throw Error('Download '+r.status+' '+plain);return r.arrayBuffer()}
 const text=new TextDecoder().decode(await file(plain+'.json')),b=raw(text.slice(text.lastIndexOf(':')+2,-2))
 return (text.startsWith('{"gz"')?await unzip(b):b).buffer
}
export async function data(url){return PACKED?JSON.parse(new TextDecoder().decode(new Uint8Array(await bytes(url.replace(/\.json$/,''))))):(await fetch(url)).json()}
const said=new Map()
// Spoken lines: one file each, or packed by the dozen.
export async function speech(name){
 if(!PACKED)return (await fetch('haaled/'+name+'.mp3')).arrayBuffer()
 const pack=VOICES[name];if(pack==null)throw Error(name)
 if(!said.has(pack)){said.set(pack,fetch('haaled'+pack+'.json').then(r=>r.json()));said.get(pack).catch(()=>said.delete(pack));if(lite&&said.size>3)said.delete(said.keys().next().value)}
 return raw((await said.get(pack))[name]).buffer
}
export const model=async url=>slim(await new GLTFLoader().parseAsync(await bytes(url),''))
// The backdrops' pictures travel together, those of the street one by one (`photo`).
const packs=new Map()
function pack(name){
 if(!packs.has(name)){packs.set(name,file(name+'.json').then(b=>JSON.parse(new TextDecoder().decode(b))));packs.get(name).catch(()=>packs.delete(name));if(packs.size>(lite?3:12))packs.delete(packs.keys().next().value)}
 return packs.get(name)
}
// Asks for a file before anything is ready to use it.
export const warm=url=>{if(!PACKED||!load||load.asked.has(url))return;load.asked.add(url);const p=load.early[url]=load.take(url,'low');p.catch(()=>{delete load.early[url]})}
// The browser unpacks the picture on another thread; `flip` turns it the way textures
// usually are.
export const unpack=globalThis.createImageBitmap?.bind(globalThis)
export const picture=async(load,from,name,flip=true,wide=0)=>shown(load,raw((await pack(from))[name]),flip,wide)
export const photo=async(load,url,flip=true,wide=0)=>{if(PACKED)return shown(load,await file(url),flip,wide);const t=await load.loadAsync(url);t.flipY=flip;return t}
// Safari unpacks a picture on the thread that draws, whatever is asked of it, and the street stands still meanwhile.
// On a phone a helper does it, a picture at a time; where there can be none, it is done here as before.
let helper;const due=new Map();let count=0
function aside(blob,how){
 if(!lite||helper===null||!globalThis.Worker)return unpack(blob,how)
 try{
  if(!helper){
   helper=new Worker(URL.createObjectURL(new Blob(['let line=Promise.resolve();onmessage=({data:{id,blob,how}})=>{line=line.then(async()=>{try{const b=await createImageBitmap(blob,how);postMessage({id,b},[b])}catch(e){postMessage({id})}})}'],{type:'text/javascript'})))
   const quit=()=>{helper=null;for(const [,d] of due)unpack(d.blob,d.how).then(d.yes,d.no);due.clear()}
   helper.onmessage=({data:{id,b}})=>{const d=due.get(id);if(!d)return;due.delete(id);if(b)d.yes(b);else unpack(d.blob,d.how).then(d.yes,d.no)}
   helper.onerror=helper.onmessageerror=quit
  }
  // A helper that the phone has let go says nothing more; then what waits for it is done here.
  return new Promise((yes,no)=>{const id=++count,mine=helper;due.set(id,{blob,how,yes,no});helper.postMessage({id,blob,how});setTimeout(()=>{if(due.has(id)&&helper===mine)helper.onerror()},15e3)})
 }catch{helper=null;return unpack(blob,how)}
}
async function shown(load,data,flip,wide){
 const blob=new Blob([data],{type:'image/webp'})
 if(unpack)try{const b=await aside(blob,{imageOrientation:flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none',...(lite&&wide?{resizeWidth:wide,resizeQuality:'high'}:{})}),t=release(new T.Texture(b));t.flipY=false;t.needsUpdate=true;t.addEventListener('dispose',()=>b.close());return t}catch{}
 const url=URL.createObjectURL(blob);try{const t=await load.loadAsync(url);t.flipY=flip;return t}finally{URL.revokeObjectURL(url)}
}
