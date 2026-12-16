// What passengers talk about, and when. Each entry is a short exchange of recorded
// lines ([kind, number] as in voices.json). `at` ties it to the way towards a stop.
const scenes=[
 {lines:[['talk',0],['talk',1]]},{lines:[['talk',2],['talk',3]]},{lines:[['talk',4],['talk',5]]},{lines:[['talk',8],['talk',9]]},
 {lines:[['talk',6],['talk',7]],when:g=>g.bus.live},
 {at:1,lines:[['talk',14]]},{at:4,lines:[['talk',15]]},{at:6,lines:[['talk',16]],when:g=>g.bus.s<2600},{at:8,lines:[['talk',10]]},{at:11,lines:[['talk',12]]},{at:15,lines:[['talk',13]]},{at:17,lines:[['talk',11]]},
 {lines:[['talk',17]],when:g=>g.kind==='lumi'},{lines:[['talk',18]],when:g=>g.kind==='lorts'},{lines:[['chat',6]],when:g=>g.kind==='vihm'},{lines:[['weather',2]],when:g=>g.kind!=='kuiv'},
 {lines:[['talk',19]],when:g=>g.aboard>24},{lines:[['talk',20],['talk',21]],when:g=>g.aboard>20},
 {lines:[['chat',2]],when:g=>g.bus.v<6},{lines:[['chat',5]]},{lines:[['chat',7]]},{lines:[['chat',9]]},{lines:[['chat',1]],when:g=>g.left<260},{lines:[['chat',11]]}
]
// The next exchange that suits the moment; the ones about this very place go first.
export function pick(g,used,random=Math.random){
 const fits=scenes.filter(s=>!used.has(s)&&(s.at==null||s.at===g.i)&&(!s.when||s.when(g))),here=fits.filter(s=>s.at!=null),list=here.length?here:fits
 const s=list[Math.floor(random()*list.length)];if(s)used.add(s);return s?.lines
}
