// The real departures of Tallinn's trolleybus lines, from the city's open data
// (tools/soiduplaan.py). Every trip has its own running time: slower in the rush hour.
import all from '../public/soiduplaan.json' with {type:'json'}
import {run} from './road.js'
export const kinds={T:'workday',L:'saturday',P:'sunday'}
const two=n=>String(n).padStart(2,'0')
// Which timetable applies on a date: holidays run as Sundays.
export function dayKind(d=new Date()){return all.days[d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())]||(d.getDay()===0?'P':d.getDay()===6?'L':'T')}
export const since=all.since
// Departures of one day: when the trip starts, in minutes, and its minutes at each stop.
export const departures=(day,k=run)=>(all.runs[k]?.[day]||[]).map(([at,p])=>({at,day,stops:all.runs[k].p[p]}))
// The day whose timetable is driven: today, or on a line that rests today the next day it runs, `ahead` days from now.
export function serviceDay(k=run,d=new Date()){
 for(let ahead=0;ahead<15;ahead++){const date=new Date(d.getFullYear(),d.getMonth(),d.getDate()+ahead),day=dayKind(date);if(all.runs[k]?.[day]?.length)return {day,date,ahead}}
 return {day:dayKind(d),date:d,ahead:0}
}
export const hhmm=m=>{m=Math.floor(m+1e-6);return two(Math.floor(m/60)%24)+':'+two(m%60)}
// The first one from a moment on; after the last one, the first of the morning.
export function next(list,minutes){return list.find(d=>d.at>=minutes)||list[0]}
export const now=(d=new Date())=>d.getHours()*60+d.getMinutes()
// How high the sun stands in Tallinn, degrees, at so many minutes of the local day.
export function sunAt(minutes,d=new Date()){
 const start=new Date(d.getFullYear(),0,0),n=Math.floor((d-start)/864e5),tilt=-23.44*Math.cos(2*Math.PI*(n+10)/365),zone=-new Date(d.getFullYear(),d.getMonth(),d.getDate(),12).getTimezoneOffset()/60
 const hour=minutes/60-zone+24.75/15-12,r=Math.PI/180,lat=59.44*r
 return Math.asin(Math.sin(lat)*Math.sin(tilt*r)+Math.cos(lat)*Math.cos(tilt*r)*Math.cos(hour*15*r))/r
}
export const lightAt=(m,d)=>{const h=sunAt(m,d);return h>1?'paev':h>-7?'hamar':'oo'}
