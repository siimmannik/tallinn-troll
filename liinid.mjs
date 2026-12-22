// Drives one run by itself a few times: LIIN=85t node liinid.mjs 5
// Below no wire of its own (line 24) the battery is kept full here, for a trolley stands in for the bus.
import {Shift,autopilot} from './src/shift.js'
import {run,main,stops,wire} from './src/road.js'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {setRelief} from './src/relief.js'
setRelief(gunzipSync(readFileSync('public/korgus.bin')))
for(let seed=1;seed<=+(process.argv[2]||3);seed++){const g=new Shift({seed:seed*131}),bare=!wire.runs.length;const seen=[];while(g.phase!=='over'&&g.phase!=='crash'&&g.time<3000){if(bare)g.bus.charge=80;g.step(1/30,autopilot(g));for(const e of g.events.splice(0))if(e.points||['live','stowed'].includes(e.type))seen.push(e.type+'@'+Math.round(g.bus.s)+(e.type==='mark'?' '+e.gap.toFixed(2)+'/'+e.off.toFixed(1)+'/'+Math.round(e.late):''))}
console.log(run,seed,g.phase,Math.round(g.bus.s)+'/'+main.length,Math.round(g.time)+'s',Math.round(g.score),Math.round(g.bus.charge)+'%',g.phase==='crash'?JSON.stringify({c:g.crash.car.shade,v:g.crash.speed}):'',seen.join(' '))
if(g.phase!=='over'||g.score<85)process.exitCode=1}
