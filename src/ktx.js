// A trial, only with ?ktx2 in the address: the pictures of the houses in a form the graphics card keeps
// packed (KTX2, ETC1S). A phone then gets them at full size. `have` lists the sheets that exist so (public/ktx).
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {bytes,warm} from './assets.js'
import have from '../public/ktx/lehed.json' with {type:'json'}
const known=new Set(have),url=i=>'ktx/a'+i+'.ktx2'
export const trial=!!globalThis.location&&new URLSearchParams(location.search).has('ktx2')
export const packed=i=>trial&&known.has(i)&&!spoilt.has(i)
// Those that did not come so are taken as ordinary pictures the next time.
const spoilt=new Set()
export const early=i=>warm(url(i))
let loader=null
export async function sheet(renderer,i){
 // ETC2 takes half a byte a point, the others this loader would rather choose take a whole one.
 if(!loader){loader=new KTX2Loader().setTranscoderPath('ktx/').setWorkerLimit(1).detectSupport(renderer);const c=loader.workerConfig;if(c.etc2Supported)c.bptcSupported=c.dxtSupported=false}
 try{
  const b=await bytes(url(i),true),mine=loader;let timer
  // Its helper says nothing more once the phone has let it go.
  return await new Promise((yes,no)=>{timer=setTimeout(()=>{if(loader===mine)loader=null;no(Error('KTX2 '+i))},15e3);mine.parse(b,yes,no)}).finally(()=>clearTimeout(timer))
 }catch(e){spoilt.add(i);throw e}
}
// Bytes on the graphics card, smaller copies included.
export const heavy=t=>t.mipmaps.reduce((a,m)=>a+m.data.byteLength,0)
// Half the size: the largest copy is left out.
export function halve(t){t.mipmaps.shift();const {width,height}=t.mipmaps[0];t.image.width=width;t.image.height=height;t.needsUpdate=true;return t}
