// The trams as they are drawn: three cars that follow the curve of the track.
import * as T from 'three'
import {canvas,mats} from './mesh.js'
import {joints} from './trams.js'
import {town,paved,railed,outward} from './road.js'
import {deck} from './tekk.js'
import {night} from './night.js'
import {coat} from './paint.js'
const numbers=town==='T6'?[['6',outward?'KOPLI':'SUUR-PAALA']]:town==='T5'?[['5',outward?'KOPLI':'VANA-LÕUNA']]:town==='T1'?[['1',outward?'KOPLI':'KADRIORG']]:town==='T2'?[['2',outward?'KOPLI':'LENNUJAAM']]:town==='T4'?[['4',outward?'TONDI':'LENNUJAAM']]:town==='T3'?(outward?[['3','TONDI'],['4','TONDI'],['3','TONDI']]:[['3','KADRIORG'],['4','LENNUJAAM'],['3','KADRIORG']]):town==='72'?[['1','KOPLI'],['2','KOPLI'],['1','KADRIORG']]:town==='73'?[['2','KOPLI'],['1','KADRIORG'],['4','TONDI'],['1','KOPLI']]:[['2','ÜLEMISTE'],['4','LENNUJAAM'],['3','KADRIORG'],['4','TONDI']]
export function tramcars(scene,model,list){
 const get=n=>model.getObjectByName('Osa_'+n),shade=new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.9}),panes=[]
 // The same body, paint and glass as the player's own tram (tools/tramm.py); only the skin throws a shadow.
 model.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material,n=m.name;o.castShadow=n==='tramm_kere';o.receiveShadow=n!=='tramm_klaas'
  if(n==='tramm_klaas'){o.renderOrder=2;if(!panes.includes(m)){panes.push(m);m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;coat(m,'glass')}}
  else if(n==='tramm_kere')coat(m,'paint')
  // At night its saloon is lit from the ceiling.
  else if(n==='tramm_sisu')m.userData.glow=.7
 })
 const fold=new T.BoxGeometry(1.5,2.62,2.06),rubber=new T.MeshLambertMaterial({map:canvas(64,16,c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#17191b':'#2c2f32';c.fillRect(i*8,0,8,16)}})})
 const cars=list.map((t,i)=>{
  const [no,to]=t.line?[t.no,t.line.name==='tondi'?'TONDI':t.no==='3'?'KADRIORG':'LENNUJAAM']:numbers[i%numbers.length],sign=new T.MeshBasicMaterial({toneMapped:false,map:canvas(1024,160,c=>{c.fillStyle='#0a0805';c.fillRect(0,0,1024,160);c.fillStyle='#ffa21f';c.textBaseline='middle';c.font='700 124px Arial';c.fillText(no,44,86);c.fillText(to,220,86,770)})});sign.map.flipY=false
  return [0,1,2].map(k=>{const g=new T.Group(),m=get(k).clone();m.position.set(-(joints[k+1]-joints[k])/2,.385,0);m.traverse(o=>{if(o.isMesh&&o.material.name==='tramm_silt')o.material=sign});g.add(m)
   const b=new T.Mesh(new T.PlaneGeometry(1,1),shade);b.rotation.x=-Math.PI/2;b.scale.set(joints[k+1]-joints[k]+1.6,3.9,1);b.position.y=.022;g.add(b);if(k<2){const f=new T.Mesh(fold,rubber);f.position.set((joints[k+1]-joints[k])/2,1.72,0);f.castShadow=true;g.add(f)}g.visible=false;scene.add(g);return g})
 })
 // The contact wire over the tracks.
 const thread=new T.LineBasicMaterial({color:0x2a2d30});for(const way of railed?[]:new Set(list.map(t=>t.way))){const p=[];for(let s=0;s<=way.length;s+=6){const [x,y]=way.at(s);p.push(new T.Vector3(x,5.36,-y))}scene.add(new T.Line(new T.BufferGeometry().setFromPoints(p),thread))}
 return (trams,bus)=>{
  for(const m of panes)m.opacity=.8*(1-.45*night.dark.value)
  trams.list.forEach((t,i)=>{
   const parts=t.away?null:trams.parts(t)
   cars[i].forEach((g,k)=>{const q=parts?.[k];g.visible=!!q&&Math.hypot(q.at[0]-bus.x,q.at[1]-bus.y)<430;if(!g.visible)return;const high=paved(...q.at)?deck(...q.at)*1.076:.17;g.position.set(q.at[0],g.position.y+(high-g.position.y)*.3,-q.at[1]);g.rotation.y=q.h+Math.PI})
  })
 }
}
