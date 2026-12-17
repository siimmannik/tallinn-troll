// The tow truck as it is drawn; tow.js decides where it is. The model is fetched when the
// truck is first called.
import * as T from 'three'
import {model} from './assets.js'
import {pose,truck} from './tow.js'
import {mats} from './mesh.js'
export function wrecker(scene){
 const root=new T.Group();root.visible=false;scene.add(root);let wheels=[],lamps=[],asked=false,rolled=0,last=null
 const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.92}));shade.rotation.x=-Math.PI/2;shade.scale.set(11.5,4.2,1);shade.position.set(-1.2,.02,0);root.add(shade)
 async function fetchModel(){
  const m=(await model('street/puksiir.glb')).scene;m.position.x=-truck.front;m.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;if(o.material.name==='Vilkur'&&!lamps.includes(o.material))lamps.push(o.material)})
  wheels=['0_P','0_V','1_P','1_V','2_P','2_V'].map(n=>m.getObjectByName('Ratas_'+n)).filter(Boolean);root.add(m)
 }
 return (g,dt)=>{
  const t=g.tow;if(t&&!asked){asked=true;fetchModel().catch(e=>{console.error(e);asked=false})}
  root.visible=!!t?.pts;if(!root.visible){last=null;return}
  const p=pose(t);root.position.set(p.at[0],0,-p.at[1]);root.rotation.y=p.h+Math.PI
  if(last!=null)rolled+=t.off-last;last=t.off;for(const w of wheels)w.rotation.z=rolled/.5
  for(const m of lamps)m.emissiveIntensity=g.time%.7<.35?5:.4
 }
}
