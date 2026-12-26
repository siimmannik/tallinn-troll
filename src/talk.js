// What passengers talk about, and when. Each entry is a short exchange of recorded
// lines ([kind, number] as in voices.json). `at` ties it to the way towards a stop, by its name.
import {outward,line,poled} from './road.js'
// Seconds before the first exchange, the least between two, and up to how many more.
export const pause={first:35,least:75,more:55}
// Whether a passenger speaks up about what the driver did. A crash, or thanks, always gets its word; everything else is
// let pass now and then, and never follows closely on the last complaint: the message on the screen says it anyway.
const patient={hole:.35,launch:.5,brake:.5,bend:.5}
export function speaksUp(kind,since,hard=false,random=Math.random){return kind==='crash'||kind==='saved'||since>=30&&(hard||random()<(patient[kind]??1))}
const T=(...n)=>n.map(i=>['talk',i])
const scenes=[
 {lines:T(24,25)},{lines:T(26,27)},{lines:T(28,29)},{lines:T(30)},{lines:T(31,32)},{lines:T(33,34)},{lines:T(35,36)},{lines:T(37,38)},{lines:T(39)},{lines:T(40)},{lines:T(41)},{lines:T(42)},{lines:T(43,44)},{lines:T(45,46)},{lines:T(49)},{lines:T(50,51)},
 {lines:T(75)},{lines:T(76,77,78)},{lines:T(79)},{lines:T(80,81)},{lines:T(82)},{lines:T(83)},{lines:T(84)},{lines:T(85,86)},{lines:T(87)},{lines:T(88)},{lines:T(89)},{lines:T(90)},
 {lines:T(48),when:g=>g.kind==='kuiv'},{lines:T(52),when:g=>g.kind==='lumi'},{lines:T(53),when:g=>g.kind==='vihm'},{lines:T(54),when:g=>g.kind==='vihm'||g.kind==='lorts'},{lines:T(55),when:g=>g.kind==='lorts'},
 {at:'Estonia',lines:T(56),when:()=>outward},{at:'Kelmiküla',lines:T(59,60)},{at:'Välja',lines:T(57)},{at:'Marja',lines:T(61,62)},{at:'Akadeemia tee',lines:T(58)},
 {at:'Sepa',lines:T(63)},{at:'Marati',lines:T(64)},{at:'Ädala',lines:T(65)},{at:'Kolde puiestee',lines:T(66)},{at:'Linnu tee',lines:T(67)},{at:'Siili',lines:T(68)},{at:'Vambola',lines:T(69)},{at:'Keskuse',lines:T(70)},{at:'Toompark',lines:T(71)},{at:'Kelmiküla',lines:T(72),when:()=>line.no!=='81'&&outward},{at:'Koidu',lines:T(73)},{at:'Taksopark',lines:T(74)},
 {lines:[['talk',0],['talk',1]]},{lines:[['talk',2],['talk',3]]},{lines:[['talk',4],['talk',5]]},{lines:[['talk',8],['talk',9]]},
 {lines:[['talk',6],['talk',7]],when:g=>g.bus.live},
 {at:'Estonia',lines:[['talk',14]]},{at:'Hotell Tallinn',lines:[['talk',15]]},{at:'Ristiku',lines:[['talk',16]],when:g=>outward&&g.left>150},{at:'Hipodroom',lines:[['talk',10]]},{at:'Löwenruh',lines:[['talk',12]]},{at:'Szolnok',lines:[['talk',13]]},{at:'Akadeemia tee',lines:[['talk',11]]},
 {lines:[['talk',17]],when:g=>g.kind==='lumi'},{lines:[['talk',18]],when:g=>g.kind==='lorts'},{lines:[['chat',6]],when:g=>g.kind==='vihm'},{lines:[['weather',2]],when:g=>g.kind!=='kuiv'},
 {lines:[['talk',19]],when:g=>g.aboard>24},{lines:[['talk',20],['talk',21]],when:g=>g.aboard>20},
 {lines:[['chat',2]],when:g=>g.bus.v<6},{lines:[['chat',5]]},{lines:[['chat',7]]},{lines:[['chat',9]]},{lines:[['chat',1]],when:g=>g.left<260},{lines:[['chat',11]]}
]
// Lines that name the trolley, its poles or its fare are not for a bus or a tram.
const trolley=new Set([0,2,4,6,10,27,37,57,68,69,74])
// The next exchange that suits the moment: what has been heard least, on this ride or any
// before it, and among those the ones about this very place.
export function pick(g,used,random=Math.random,times=()=>0){
 const fits=scenes.filter(s=>!used.has(s)&&!(!poled&&s.lines.some(([k,n])=>k==='talk'&&trolley.has(n)))&&(s.at==null||s.at===g.stop?.name)&&(!s.when||s.when(g))),least=Math.min(...fits.map(s=>times(s.lines[0]))),fresh=fits.filter(s=>times(s.lines[0])===least),here=fresh.filter(s=>s.at!=null),list=here.length?here:fresh
 const s=list[Math.floor(random()*list.length)];if(s)used.add(s);return s?.lines
}
