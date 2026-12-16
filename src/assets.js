import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
// PACKED is set for hosts that serve no binary model files: each one then comes
// as a JSON file holding the same bytes in base64.
export async function bytes(url){
 const plain=url.split('?')[0],response=await fetch(PACKED?plain+'.json':url)
 if(!response.ok)throw Error('Download '+response.status+' '+plain)
 if(!PACKED)return response.arrayBuffer()
 const text=atob((await response.json()).base64),out=new Uint8Array(text.length)
 for(let i=0;i<out.length;i++)out[i]=text.charCodeAt(i)
 return out.buffer
}
let spoken
// Passenger lines: one file each, or all of them in one when packed.
export async function speech(name){
 if(!PACKED)return (await fetch('haaled/'+name+'.mp3')).arrayBuffer()
 spoken??=fetch('haaled.json').then(r=>r.json())
 const text=atob((await spoken)[name]);return Uint8Array.from(text,c=>c.charCodeAt(0)).buffer
}
export const model=async url=>new GLTFLoader().parseAsync(await bytes(url),'')
