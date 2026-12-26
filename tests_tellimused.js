// The charter rides: node tests_tellimused.js drives all of them, node tests_tellimused.js laev only that one.
// Each needs a street of its own, so each runs in a process of its own (TELLIMUS=id).
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {jobs,people} from './src/tellimused.js'
const id=process.env.TELLIMUS
if(!id){
 const {texts}=await import('./src/tellimustekst.js'),{kinds}=await import('./src/conditions.js'),{machines,kindOf}=await import('./src/masinad.js')
 assert.equal(new Set(jobs.map(j=>j.id)).size,jobs.length);assert.deepEqual(Object.keys(texts).sort(),jobs.map(j=>j.id).sort())
 for(const j of jobs){
  const no=j.run.slice(0,-1),map=JSON.parse(readFileSync('public/kaart'+(/^8[15]$/.test(no)?'':no)+'.json')),names=map.stops[j.run].map(s=>s[0])
  assert(kinds.includes(j.sky)&&/^(paev|hamar|oo)$/.test(j.light),j.id);assert.equal(machines[j.machine].kind,kindOf(j.run),j.id)
  assert(j.stops.length>1&&j.stops[0].on&&j.stops.at(-1).m>0,j.id);assert(j.stops.every((h,i)=>!i||h.m>j.stops[i-1].m&&names.indexOf(h.n,names.indexOf(j.stops[i-1].n)+1)>0),j.id)
  assert(people(j)<150);for(const l of ['et','en'])assert.equal(texts[j.id][l].filter(Boolean).length,3,j.id)
  for(const l of texts[j.id].lines){assert(names.includes(l[0]),j.id+': '+l[0]);assert(l[1]&&l[2])}
 }
 console.log('ok  '+jobs.length+' charter rides are whole')
 const left=jobs.filter(j=>!process.argv[2]||j.id===process.argv[2])
 await Promise.all(Array.from({length:4},async()=>{for(let j;j=left.shift();)await new Promise(done=>execFile(process.execPath,['tests_tellimused.js'],{env:{...process.env,TELLIMUS:j.id}},(e,out,err)=>{console.log((e?'VIGA ':'ok  ')+j.id+' '+out.trim()+(e?'\n'+err:''));if(e)process.exitCode=1;done()}))}))
}else{
 const {Shift,autopilot}=await import('./src/shift.js'),{job,run,machine,ground}=await import('./src/road.js'),{stars}=await import('./src/tellimused.js'),{setRelief}=await import('./src/relief.js'),{gunzipSync}=await import('node:zlib')
 setRelief(gunzipSync(readFileSync('public/'+ground)));assert.equal(job.id,id);assert.equal(run,job.run);assert.equal(machine,job.machine)
 const make=seed=>new Shift({seed,weather:job.sky,job}),out=[]
 for(const seed of [262,524]){
  const g=make(seed);let full=0,out0=0;while(!/over|crash/.test(g.phase)&&g.time<3000){g.step(1/30,autopilot(g));full=Math.max(full,g.aboard);for(const e of g.events.splice(0))if(e.type==='flow'&&job.stops[job.halts.indexOf(e.stop)]?.look)out0+=e.out}
  const s=stars(g),of=people(job);assert.equal(g.phase,'over');assert.equal(g.marks.length,job.halts.length);assert(g.carried>=of&&g.carried<=of+job.halts.length,'carried '+g.carried+' of '+of);assert.equal(g.aboard,0)
  if(job.stops.some(h=>h.look))assert(out0>=job.stops[0].on,'nobody got out for pictures');assert(g.score>=90);assert(s.all[0]&&s.all[1],JSON.stringify([s,g.marks]));if(job.wish.kind!=='kerb')assert(s.all[2],JSON.stringify(g.faults));out.push(Math.round(g.time/60)+' min '+s.n+'*')
 }
 // Whoever drives past the group, or past the place where they want to get off, has not delivered them. Where the way is free
 // they wait for ten minutes, for one can come round again; on rails or under the wire it is over at once.
 const g=make(5),said=[];while(g.phase!=='over'&&g.time<900){const far=g.loose&&g.left<-60;g.step(1/30,{gas:g.bus.v<8&&!far?.6:0,brake:far?1:0,turn:0});if(g.phase==='crash')g.recover();said.push(...g.events.splice(0).map(e=>e.type))}
 assert.equal(g.phase,'over');assert(g.failed);assert.equal(stars(g).n,0);assert.equal(g.loose,!/^T/.test(run)&&machine!=='9');if(g.loose){assert(g.time>600&&g.time<760,'waited '+g.time);assert.equal(said.filter(e=>e==='passed').length,1)}else assert(g.time<400)
 // Beside the line the clock runs on, and coming back skips no stop of the group.
 if(g.loose){
  const {main,setCity,town}=await import('./src/road.js'),{lanes}=await import('./src/byways.js');setCity(JSON.parse(readFileSync('public/linn'+town+'.json','utf8')))
  const q=make(3),b=q.bus,l=lanes.filter(l=>l.name&&l.length>60).sort((a,c)=>c.length-a.length).find(l=>{const p=main.project(...l.at(30));return Math.abs(p.off)>40&&p.s>200&&p.s<main.length-200}),[x,y]=l.at(20,l.keep)
  Object.assign(b,{x,y,h:l.heading(20),v:0,free:{lane:l}});b.h2=b.h;b.locate();const due=q.due,i=q.i;for(let k=0;k<240;k++)q.step(1/30,{gas:0,brake:1,turn:0});assert(q.away);assert.equal(q.due,due);q.rejoin();assert.equal(q.i,i);assert(!q.failed)
 }
 console.log(run+' '+machine+': '+out.join(', '))
}
