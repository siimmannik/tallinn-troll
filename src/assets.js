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
export async function bytes(url){
 const plain=url.split('?')[0];if(!PACKED){const r=await fetch(url);if(!r.ok)throw Error('Download '+r.status+' '+plain);return r.arrayBuffer()}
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
// Pictures of the newer lines travel several to a file on hosts with a limit on files.
const packs=new Map()
function pack(name){
 if(!packs.has(name)){packs.set(name,file(name+'.json').then(b=>JSON.parse(new TextDecoder().decode(b))));packs.get(name).catch(()=>packs.delete(name));if(packs.size>(lite?3:12))packs.delete(packs.keys().next().value)}
 return packs.get(name)
}
// The pictures around the first stop come by themselves.
const near=PACKED&&load?.start?file(load.start).then(b=>JSON.parse(new TextDecoder().decode(b))).catch(()=>({})):Promise.resolve({})
// Asks for a pack before anything is ready to use it.
export const warm=name=>{if(PACKED&&!load?.start)pack(name).catch(()=>{})}
// The browser unpacks the picture on another thread; `flip` turns it the way textures
// usually are.
export const unpack=globalThis.createImageBitmap?.bind(globalThis)
export async function picture(load,from,name,flip=true,wide=0){
 const early=await near,key=from.replace(/[^/]+$/,'')+name,first=early[key];if(lite)delete early[key];const blob=new Blob([raw(first||(await pack(from))[name])],{type:'image/webp'})
 if(unpack)try{const b=await unpack(blob,{imageOrientation:flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none',...(lite&&wide?{resizeWidth:wide,resizeQuality:'high'}:{})}),t=release(new T.Texture(b));t.flipY=false;t.needsUpdate=true;t.addEventListener('dispose',()=>b.close());return t}catch{}
 const url=URL.createObjectURL(blob);try{const t=await load.loadAsync(url);t.flipY=flip;return t}finally{URL.revokeObjectURL(url)}
}
