// Phones and tablets: the browser shuts a page that takes too much memory, so pictures are
// kept smaller there, fewer are held at once, and no spare copies are left behind.
export const lite=!!globalThis.matchMedia?.('(pointer:coarse)').matches
const unpack=globalThis.createImageBitmap?.bind(globalThis)
// The most pixels any one picture of a model may have on a phone.
const most=13e5
// Makes a picture smaller before it goes to the graphics card.
export async function shrink(t,max=most){
 const i=t?.image;if(!lite||!unpack||!i?.width||i.width*i.height<=max)return t
 const k=Math.sqrt(max/(i.width*i.height)),w=Math.round(i.width*k),h=Math.round(i.height*k)
 try{
  const b=await unpack(i,{resizeWidth:w,resizeHeight:h,resizeQuality:'high',imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})
  if(b.width!==w)return t
  t.image=b;t.flipY=false;t.needsUpdate=true;if('src' in i)i.src=''
 }catch{}
 return t
}
// The same for everything in a loaded model. Pictures that are shared stay shared.
export async function slim(gltf){
 if(!lite)return gltf
 const seen=new Map();gltf.scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const k in m)if(m[k]?.isTexture){const s=m[k].source;seen.has(s)?seen.get(s).add(m[k]):seen.set(s,new Set([m[k]]))}})
 for(const set of seen.values()){const [first,...rest]=set;await shrink(first);for(const t of rest){t.flipY=first.flipY;t.needsUpdate=true}}
 return gltf
}
// Lets go of the copy in ordinary memory once the graphics card has the picture.
export const release=t=>{if(lite)t.onUpdate=()=>{t.onUpdate=null;t.image?.close?.()};return t}
// A phone takes a pull from the edge of the screen for "back": the controls keep it.
export function stay(nodes,leaving){
 if(!lite)return ()=>{}
 for(const n of nodes)n.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 let guard=false;addEventListener('popstate',()=>{if(guard){guard=false;leaving()}})
 // One step of history to spare, so that "back" pauses the ride instead of ending it.
 return ()=>{if(!guard)try{history.pushState({ride:1},'');guard=true}catch{}}
}
