// Achievements on the screen: what is counted during a ride, the notice, the mention at the end and
// the second page of the driver's log. The achievements themselves are in saavutused.js.
import {lines,map} from './road.js'
import {machines} from './masinad.js'
import {history} from './log.js'
import {jobs} from './tellimused.js'
import {t,language} from './text.js'
import {list,judge,relive,clean,progress,kerb} from './saavutused.js'
const KEY='troll-saavutused',$=id=>document.getElementById(id)
// What there is to drive, from the game's own tables: a line or a vehicle that is added takes part by itself.
export const city={jobs:jobs.filter(j=>lines[j.run]).map(j=>j.id),runs:Object.keys(lines),machines:Object.keys(machines),km:Object.fromEntries(Object.keys(lines).map(k=>[k,(map.stops[k].at(-1)[1]-map.stops[k][0][1])/1000]))}
const words={et:{deed:'Saavutus',gained:['Uus saavutus','Uued saavutused'],before:'Sinu varasemad sõidud andsid juba # saavutust. Need on sõidupäevikus',before1:'Sinu varasemad sõidud andsid juba ühe saavutuse. See on sõidupäevikus',left:'Veel:'},
 en:{deed:'Achievement',gained:['New achievement','New achievements'],before:'Your earlier rides have already earned # achievements. See the ride log',before1:'Your earlier rides have already earned one achievement. See the ride log',left:'Still to go:'}}
const own=k=>words[language()][k],texts=id=>list.find(a=>a.id===id)[language()]
// Without storage the state lives as long as the page.
let mem=null,fresh=false,ring=()=>{}
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&typeof v==='object'&&!Array.isArray(v))return clean(v)}catch{}return mem}
function save(s){mem=s;try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
// The stars that each charter ride has brought at best.
export const earned=()=>{try{return load()?.jobs||{}}catch{return {}}}
// Nothing here may ever stop the game.
const safe=f=>(...a)=>{try{return f(...a)}catch(e){console.error(e)}}
// The one place where an app around the game (Steam, Google Play) hears of an achievement:
//  addEventListener('saavutus',e=>unlock(e.detail.id))
// Those earned before come again with `old` when the page opens, so that nothing is missed.
const tell=(id,at,old=false)=>dispatchEvent(new CustomEvent('saavutus',{detail:{id,at,old}}))
// Notices come one after another, each for a few seconds.
const queue=[];let shown=false,timer
function notice(small,text,seconds=5){queue.push([small,text,seconds]);if(!shown)next()}
function next(){
 const e=$('prize'),n=queue.shift();shown=!!n;if(!n){e.className='';return}
 e.replaceChildren(Object.assign(document.createElement('i'),{className:'star'}),Object.assign(document.createElement('span'),{textContent:n[1]}));if(n[0])e.lastChild.prepend(Object.assign(document.createElement('small'),{textContent:n[0]}))
 e.className='on';timer=setTimeout(next,n[2]*1000)
}
const hush=()=>{queue.length=0;clearTimeout(timer);next()}
export const start=safe(chime=>{
 ring=chime;let s=load()
 if(!s){s=relive(history(),city);save(s);const n=Object.keys(s.got).length;if(n){fresh=true;notice('',own(n>1?'before':'before1').replace('#',n),9);addEventListener('pointerdown',hush,{once:true})}}
 for(const id in s.got)tell(id,s.got[id],true)
})
function settle(ride){
 const s=load()||clean(null),was=judge(s,ride,city);if(!was.fresh.length&&!ride.over)return []
 save(was.state);for(const id of was.fresh)tell(id,ride.at);if(was.fresh.length){fresh=true;ring()}
 return was.fresh
}
// What the ride has shown so far, next to what goes into the log anyway.
function summary(g,ride,over){
 const n=g.noted||{},f=g.faults
 return {...ride,over,score:g.score,served:g.marks.length,of:g.job?g.job.halts.length:g.last-g.first+1,km:Math.max(0,g.bus.odo)/1000,start:g.trip?g.trip.at+g.trip.stops[g.first]:undefined,
  saved:n.saved||0,near:n.near||0,towed:(n['tow-done']||0)+(n['tow-charged']||0),poles:n.raising||0,aid:!!n.aid,thanked:!!g.told?.thanks,
  ontime:!f.early&&g.marks.every(m=>m.late<=30),rough:f.rough,soaked:f.soaked||0,hits:f.crash+f.wall+f.tree+f.post+f.parked+f.person}
}
// Hears every event of a ride that the player drives. `ride` gives what goes into the log.
export const note=safe((g,e,ride)=>{
 const n=g.noted??={};if(g.bus.assist)n.aid=true
 if(!/^(mark|saved|announce|raising|tow-done|tow-charged)$/.test(e.type))return
 n[e.type]=(n[e.type]||0)+1
 // Measured as the driver sees it, in whole centimetres.
 if(e.type==='mark'&&Math.round(e.gap*100)<=kerb*100)n.near=(n.near||0)+1
 for(const id of settle(summary(g,ride(),false))){(g.won??=[]).push(id);notice(own('deed'),texts(id)[0])}
})
// The end of a ride: what it brought, also what was told on the way, stands on the panel.
export const finish=safe((g,ride)=>{
 const won=[...g.won||[],...settle(summary(g,ride,true))];if(!won.length)return
 hush()
 $('gained').replaceChildren(Object.assign(document.createElement('small'),{textContent:own('gained')[won.length>1?1:0]}),...won.map(id=>{const e=document.createElement('span');e.append(Object.assign(document.createElement('i'),{className:'star'}),texts(id)[0]);e.title=texts(id)[1];return e}))
})
// ---- The second page of the log.
const [rides,deeds]=['rides','deeds'].map(k=>document.querySelector('[data-page='+k+']'))
function show(page){
 for(const b of [rides,deeds])b.setAttribute('aria-pressed',b.dataset.page===page)
 $('diary').querySelector('ol').hidden=page!=='rides';$('deeds').hidden=page!=='deeds'
}
rides.onclick=()=>show('rides');deeds.onclick=()=>show('deeds')
const figure=(a,n)=>a.unit?(Math.floor(n*10)/10).toFixed(n%1?1:0).replace('.',t('comma')):Math.floor(n)
// Those that are earned come first, the latest on top; the others in their own order, with what is still to do.
export const shelf=safe(()=>{
 const s=load()||clean(null),got=list.filter(a=>s.got[a.id]).sort((a,b)=>s.got[b.id]-s.got[a.id]),year=new Date().getFullYear()
 rides.textContent=language()==='et'?'Sõidud':'Rides';deeds.textContent=(language()==='et'?'Saavutused ':'Achievements ')+got.length+'/'+list.length
 $('deeds').replaceChildren(...[...got,...list.filter(a=>!s.got[a.id])].map(a=>{
  const at=s.got[a.id],li=document.createElement('li'),i=document.createElement('i'),d=document.createElement('div'),m=document.createElement('small'),r=document.createElement('strong'),[name,how]=a[language()];li.className=at?'got':'';i.className='star';d.textContent=name;m.textContent=how;d.append(m)
  if(at){const day=new Date(at);r.textContent=day.toLocaleDateString(language()==='et'?'et-EE':'en-GB',{day:'numeric',month:'short',...(day.getFullYear()===year?{}:{year:'numeric'})})}
  else{
   const [n,of]=progress(a,s,city)||[0,1];if(of>1){
    r.textContent=figure(a,Math.min(n,of))+'/'+figure(a,of)+(a.unit?' '+a.unit:'');const bar=document.createElement('div');bar.className='meter';bar.append(document.createElement('i'));bar.firstChild.style.width=Math.min(1,n/of)*100+'%';d.append(bar)
    const left=n>0&&a.left?.(s,city);if(left)m.textContent+=' '+own('left')+' '+left.join(', ')+'.'
   }
  }
  li.append(i,d,r);return li
 }));show(fresh?'deeds':'rides');fresh=false
})
