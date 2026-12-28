// Phones and tablets: the browser shuts a page that takes too much memory, so pictures are
// kept smaller there, fewer are held at once, and no spare copies are left behind.
export const lite=!!globalThis.matchMedia?.('(pointer:coarse)').matches
const unpack=globalThis.createImageBitmap?.bind(globalThis)
// The most pixels any one picture of a model may have on a phone.
const most=13e5
// How bumpy and how shiny a surface is shows only as light on it, so those pictures get by with a quarter.
const rough=/^(normalMap|roughnessMap|metalnessMap)$/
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
 const seen=new Map(),plain=new Set();gltf.scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const k in m)if(m[k]?.isTexture){const s=m[k].source;if(!rough.test(k))plain.add(s);seen.has(s)?seen.get(s).add(m[k]):seen.set(s,new Set([m[k]]))}})
 for(const [source,set] of seen){const [first,...rest]=set;await shrink(first,plain.has(source)?most:most/4);for(const t of rest){t.flipY=first.flipY;t.needsUpdate=true}}
 return gltf
}
// Lets go of the copy in ordinary memory once the graphics card has the picture.
// Shadows on a phone: four looks at the shadow map for each point, blended, in place of sixteen.
export function quickShade(chunks){
 if(!lite)return
 const k='shadowmap_pars_fragment',s=chunks[k],from=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),to=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',from);if(from<0||to<0)return
 chunks[k]=s.slice(0,from)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec2 texel=1./shadowMapSize,uv=shadowCoord.xy,f=fract(uv*shadowMapSize-.5);uv-=f*texel;float z=shadowCoord.z;
   shadow=mix(mix(texture2DCompare(shadowMap,uv,z),texture2DCompare(shadowMap,uv+vec2(texel.x,0.),z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,texel.y),z),texture2DCompare(shadowMap,uv+texel,z),f.x),f.y);
  `+s.slice(to)
}
export const release=t=>{if(lite)t.onUpdate=()=>{t.onUpdate=null;t.image?.close?.()};return t}
// A phone takes a pull from the edge of the screen for "back": the controls keep it. Elsewhere "back"
// shuts what lies on top, as in any other app, and leaves the game only when nothing does.
// `top` gives what shuts it, or nothing. Returns what loads the page anew, at another address if need be.
export function stay(nodes,top){
 const load=to=>{if(to)try{history.replaceState(null,'',to)}catch{}location.reload()}
 if(!lite)return load
 for(const n of nodes)n.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 // As long as something is open there is one step of history to spare. It is given back when
 // that was shut in another way, or before the page is loaded anew: the browser would take the
 // step before for another page then, and that one names the line that was driven first.
 let spare=!!history.state?.ride,wait=false,then=null
 const settle=()=>{if(wait||then||!!top()===spare)return;try{if(spare){wait=true;history.back()}else{history.pushState({ride:1},'');spare=true}}catch{}}
 addEventListener('popstate',()=>{
  const pressed=spare&&!wait;wait=false;spare=!!history.state?.ride
  if(then){const go=then;then=()=>{};return go()}
  if(pressed&&!spare)top()?.()
  settle()
 })
 addEventListener('click',()=>setTimeout(settle));setInterval(settle,300)
 return to=>{if(!spare)return load(to);then=()=>load(to);if(!wait){wait=true;history.back()}setTimeout(()=>then(),1500)}
}
