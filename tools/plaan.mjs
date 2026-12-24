// How far behind the real timetable the careful driver falls: LIIN=5t MASIN=i280 node tools/plaan.mjs (AEG=22:30,23:10 picks the departures)
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib'
import {Shift,autopilot} from '../src/shift.js'
import {setRelief} from '../src/relief.js'
import {ground,run,main} from '../src/road.js'
import {departures,next,hhmm} from '../src/timetable.js'
setRelief(gunzipSync(readFileSync('public/'+ground)))
const times=process.env.AEG?.split(',').map(t=>['T',+t.slice(0,2)*60+ +t.slice(3)])
for(const [day,at] of times||[['T',480],['T',720],['T',1020],[departures('P').length?'P':'T',1200]]){const trip=next(departures(day),at),g=new Shift({seed:11,trip});let need=0,raw=0
 while(g.phase!=='over'&&g.phase!=='crash'&&g.time<6000){g.step(1/30,autopilot(g));for(const e of g.events.splice(0))if(e.type==='mark'){const r=g.time-g.due;raw=Math.max(raw,r);need=Math.max(need,(r-60)/g.time)}}
 console.log(run,process.env.MASIN,day,hhmm(trip.at),g.phase,Math.round(g.time)+'s plaan',Math.round(trip.stops.at(-1)*60),'max hilineb',Math.round(raw),'vaja',(need*100).toFixed(1)+'%','punkte',Math.round(g.score))}
