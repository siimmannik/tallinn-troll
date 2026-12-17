// Data that travels compressed inside the program: see pack() in build.js.
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
export const raw=text=>{const s=atob(text),out=new Uint8Array(s.length);for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i);return out}
export const open=text=>JSON.parse(new TextDecoder().decode(gunzipSync(raw(text))))
