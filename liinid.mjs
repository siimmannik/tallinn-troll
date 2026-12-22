// Drives one run by itself a few times: LIIN=85t node liinid.mjs 5, a bus with MASIN=s18,
// one part of a long line with OSA=manniku, other weather with ILM=vihm (lumi, lorts)
import {Shift,autopilot} from './src/shift.js'
import {run,main,stops,wire,buss,ground} from './src/road.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {setRelief} from './src/relief.js'
setRelief(gunzipSync(readFileSync('public/'+ground)))
for(let seed=1;seed<=+(process.argv[2]||3);seed++){const g=new Shift({seed:seed*131,part:process.env.OSA||'koik',weather:process.env.ILM||'kuiv'});const seen=[],wrong=new Set();while(g.phase!=='over'&&g.phase!=='crash'&&g.time<(main.length>12e3?6000:3000)){g.step(1/30,autopilot(g));for(const e of g.events.splice(0)){if(buss&&/^(raising|lowering|live|stowed|dewired|pole-)/.test(e.type))wrong.add(e.type);if(e.points||['live','stowed'].includes(e.type))seen.push(e.type+'@'+Math.round(g.bus.s)+(e.type==='mark'?' '+e.gap.toFixed(2)+'/'+e.off.toFixed(1)+'/'+Math.round(e.late):''))}}
console.log(run,seed,g.phase,Math.round(g.bus.s)+'/'+main.length,Math.round(g.time)+'s',Math.round(g.score),Math.round(g.bus.charge)+'%',g.phase==='crash'?JSON.stringify({c:g.crash.car.shade,v:g.crash.speed}):'',seen.join(' '))
if(wrong.size)console.log('a bus asked for the wire:',[...wrong].join())
if(g.phase!=='over'||g.score<85||wrong.size)process.exitCode=1}
