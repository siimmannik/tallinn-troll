// Achievements: what they are, and the rule that says which of them a ride has earned. Nothing
// here knows the screen (that is auhinnad.js) or the street, so tests run it on made-up rides.
// The ids are for good: Steam and Google Play will know the achievements by them.
import {kindOf,numberOf,wayOf,shown} from './masinad.js'
// A ride: {run,part,machine,sky,when,score,carried,at} as in the log, and since there are achievements also
//  over    the end was reached; until then only what is marked `live` can be earned
//  served  stops where the doors were opened, `of` how many there were
//  km, start (minutes of the day by the timetable), saved, near, thanked, towed
//  ontime, rough, soaked, hits, aid, poles, demo
// Rides from an older log lack the second half: what they cannot prove they do not earn.
const whole=r=>r.part==='koik',all=r=>r.served===undefined||r.served===r.of,tram=r=>kindOf(r.run)==='tramm'
// Every collision costs at least five points, which is how an old ride shows that it had none.
const unhurt=r=>r.hits===undefined?r.score>95:r.hits===0
const no=runs=>[...new Set(runs.map(numberOf))],driven=(s,c)=>c.runs.filter(k=>k in s.runs)
const those=(runs,k)=>no(runs).filter(n=>kindOf(n+'v')===k)
// Every line of one kind that the game has at the time, and which of them are still to be driven.
const every=k=>({count:(s,c)=>[those(driven(s,c),k).length,those(c.runs,k).length],left:(s,c)=>{const d=those(driven(s,c),k);return those(c.runs,k).filter(n=>!d.includes(n)).map(shown)}})
const both=runs=>runs.filter(k=>wayOf(k)==='v'&&runs.includes(numberOf(k)+'t')).length
// Metres from the kerb. At a stop in a bend the rear of a long vehicle cannot come this near, so ten in a row would be out of reach.
export const kerb=.2
// `ride` looks at one ride, `count` at everything so far and says how much of how much is done.
export const list=[
 {id:'first_ride',ride:()=>true,
  et:['Esimene ots','Sõida üks sõit lõpuni. Ka liini lõik loeb.'],en:['Maiden Run','Finish a ride. A part of a line counts too.']},
 {id:'there_and_back',count:(s,c)=>[Math.min(1,both(driven(s,c))),1],
  et:['Edasi-tagasi','Sõida sama liin otsast lõpuni mõlemas suunas.'],en:['There and Back Again','Drive the same line from end to end both ways.']},
 {id:'three_kinds',count:s=>[s.kinds.length,3],
  et:['Kolm ühes','Sõida lõpuni trolli, bussi ja trammiga.'],en:['Three in One','Finish a ride by trolleybus, by bus and by tram.']},
 {id:'full_marks',ride:r=>whole(r)&&all(r)&&r.score>=100,
  et:['Täie sajaga','Sõida terve liin kõigi peatustega ja 100 punktiga.'],en:['Full Marks','Drive a whole line with all its stops and 100 points.']},
 {id:'golden_wheel',count:s=>[s.full.length,5],
  et:['Kuldne rool','Saa 100 punkti viiel eri liinil.'],en:['The Golden Wheel','Score 100 points on five different lines.']},
 {id:'smooth_ride',ride:r=>whole(r)&&r.rough===0,
  et:['Kohv ei loksu','Sõida terve liin nii, et ükski järsk liigutus reisijaid ei raputa.'],en:['Not a Drop Spilled','Drive a whole line without one jolt to the passengers.']},
 {id:'on_time',ride:r=>whole(r)&&r.served===r.of&&r.ontime===true,
  et:['Kell käib sinu järgi','Sõida terve liin nii, et igas peatuses oled õigel ajal.'],en:['Set Your Watch by It','Drive a whole line and be on time at every stop.']},
 {id:'kerb_ten',live:true,ride:r=>!tram(r)&&r.near>=10,
  et:['Nagu liimitud','Peatu ühel sõidul kümnes peatuses kuni 20 cm kaugusel äärekivist.'],en:['Kerb Whisperer','On one ride, stop within 20 cm of the kerb at ten stops.']},
 {id:'no_aid',ride:r=>whole(r)&&!tram(r)&&r.aid===false,
  et:['Rool omas käes','Sõida trolli või bussiga terve liin ilma roolimisabita.'],en:['Both Hands on the Wheel','Drive a whole trolleybus or bus line without the steering aid.']},
 {id:'all_trams',...every('tramm'),
  et:['Rööpad peas','Sõida otsast lõpuni kõik trammiliinid.'],en:['On the Right Track','Drive every tram line from end to end.']},
 {id:'all_trolleys',...every('troll'),
  et:['Sarved püsti!','Sõida otsast lõpuni kõik trolliliinid.'],en:['Poles Up!','Drive every trolleybus line from end to end.']},
 {id:'all_buses',...every('buss'),
  et:['Rattad käivad ringi','Sõida otsast lõpuni kõik bussiliinid.'],en:['The Wheels on the Bus','Drive every bus line from end to end.']},
 {id:'every_run',count:(s,c)=>[driven(s,c).length,c.runs.length],
  et:['Linn peopesal','Sõida otsast lõpuni iga liin mõlemas suunas.'],en:['Tallinn, Forwards and Backwards','Drive every line from end to end both ways.']},
 {id:'snow_safe',ride:r=>whole(r)&&r.sky==='lumi'&&unhurt(r),
  et:['Tasa ja targu','Sõida terve liin lumega ja ilma kokkupõrketa.'],en:['Snow Problem','Drive a whole line in snow without a collision.']},
 {id:'dry_feet',ride:r=>whole(r)&&!tram(r)&&/^(vihm|lorts)$/.test(r.sky)&&r.soaked===0,
  et:['Kuivad püksid','Sõida trolli või bussiga terve liin vihmas või lörtsis, pritsimata ühtegi ootajat märjaks.'],en:['Dry Trousers','Drive a whole trolleybus or bus line in rain or slush without splashing anyone at a stop.']},
 {id:'all_weather',count:s=>[s.skies.length,4],
  et:['Iga ilmaga','Sõida lõpuni kuivaga, vihmaga, lumega ja lörtsiga.'],en:['Whatever the Weather','Finish a ride in the dry, in rain, in snow and in slush.']},
 {id:'night_owl',ride:r=>r.when==='oo',
  et:['Öökull','Lõpeta üks sõit öösel.'],en:['Night Owl','Finish a ride at night.']},
 {id:'early_bird',ride:r=>r.start<360,
  et:['Enne kukke ja koitu','Vali seadetes väljumine enne kella kuut hommikul ja sõida lõpuni.'],en:['Before the Rooster','Choose a departure before six in the morning and finish the ride.']},
 {id:'old_skoda',ride:r=>/^(14|9)$/.test(r.machine),
  et:['Vana arm ei roosteta','Sõida lõpuni vana Škodaga, kas 14Tr või 9Tr.'],en:['Old Love Never Rusts','Finish a ride in an old Škoda, the 14Tr or the 9Tr.']},
 {id:'trolley_train',ride:r=>r.machine==='99',
  et:['Kaks ühe hinnaga','Sõida lõpuni 9Tr rongiga: kaks trolli järjest.'],en:['Two for the Price of One','Finish a ride with the 9Tr train, two trolleybuses in a row.']},
 {id:'ikarus',ride:r=>/^i2[68]0$/.test(r.machine),
  et:['Ikarose lend','Sõida lõpuni Ikarusega.'],en:['The Flight of Ikarus','Finish a ride in an Ikarus.']},
 {id:'every_vehicle',count:(s,c)=>[c.machines.filter(k=>s.machines.includes(k)).length,c.machines.length],
  et:['Depoo võtmed','Sõida lõpuni iga sõidukiga, mis depoos on.'],en:['Keys to the Depot','Finish a ride with every vehicle in the depot.']},
 {id:'battery_only',ride:r=>whole(r)&&/^1[28]$/.test(r.machine)&&r.poles===0&&r.towed===0,
  et:['Juhtmevaba','Sõida terve trolliliin aku pealt, sarvi kordagi tõstmata.'],en:['Unplugged','Drive a whole trolleybus line on the battery and never raise the poles.']},
 {id:'tow_truck',live:true,ride:r=>r.towed>0,
  et:['Sõbra sleppis','Jää vooluta või kinni ja lase abiautol end välja aidata.'],en:['Friends in Tow Places','Get stuck or run out of power and let the tow truck help you out.']},
 {id:'thanks',live:true,ride:r=>r.thanked===true,
  et:['Aitäh sõitmast!','Täna lõpp-peatuses reisijaid mikrofoniga.'],en:['Thanks for Riding','Thank the passengers over the microphone at the last stop.']},
 {id:'runners',live:true,count:s=>[s.saved,10],
  et:['Jookse, ma ootan!','Oota peatuses ära kümme jooksjat.'],en:['Run, I’ll Wait!','Wait at the stop for ten people who come running.']},
 {id:'thousand',count:s=>[s.people,1000],
  et:['Tuhat tere','Vea lõpetatud sõitudel kokku 1000 reisijat.'],en:['A Thousand Hellos','Carry 1000 passengers in all on finished rides.']},
 {id:'marathon',unit:'km',count:s=>[s.km,42.195],
  et:['Maraton istudes','Sõida kokku 42,2 km.'],en:['Marathon, Sitting Down','Drive 42.2 km in all.']},
 {id:'tartu',unit:'km',count:s=>[s.km,186],
  et:['Tartusse välja','Sõida kokku 186 km, sama palju kui Tallinnast Tartusse.'],en:['All the Way to Tartu','Drive 186 km in all, as far as from Tallinn to Tartu.']},
 {id:'charter',ride:r=>r.job!==undefined&&r.stars>0,
  et:['Eritellimus','Vii ühe tellimusveo grupp kohale.'],en:['Made to Order','Deliver the group of one charter ride.']},
 {id:'charter_stars',count:(s,c)=>[(c.jobs||[]).filter(k=>s.jobs[k]>=3).length,c.jobs?.length||0],
  et:['Kolm tärni','Teeni iga tellimusveo eest kolm tärni.'],en:['Three-Star Service','Earn three stars for every charter ride.']},
 {id:'three_days',count:s=>[Math.min(3,s.days),3],
  et:['Kolm vahetust järjest','Lõpeta sõit kolmel päeval järjest.'],en:['Three Shifts Running','Finish a ride on three days in a row.']}
]
// What is kept: `got` says when each was earned, the rest adds up all rides. Whatever is broken starts from nothing,
// and what a later version has added is left as it is.
const number=v=>Number.isFinite(v)&&v>0?v:0,words=v=>Array.isArray(v)?[...new Set(v.filter(k=>typeof k==='string'))]:[]
const table=v=>Object.fromEntries(Object.entries(v&&typeof v==='object'&&!Array.isArray(v)?v:{}).filter(([,n])=>Number.isFinite(n)))
export function clean(v){
 const o=v&&typeof v==='object'&&!Array.isArray(v)?v:{}
 return {...o,got:table(o.got),runs:table(o.runs),jobs:table(o.jobs),full:words(o.full),kinds:words(o.kinds),machines:words(o.machines),skies:words(o.skies),people:number(o.people),saved:number(o.saved),km:number(o.km),days:number(o.days),day:number(o.day)}
}
// Days are counted as the calendar on the wall does, whatever the clock change.
const dayOf=at=>{const d=new Date(at);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function add(s,r,c){
 const put=(k,v)=>{if(v&&!s[k].includes(v))s[k].push(v)}
 if(whole(r)){s.runs[r.run]=Math.max(s.runs[r.run]||0,number(r.score));if(all(r)&&r.score>=100)put('full',numberOf(r.run))}
 if(typeof r.job==='string'&&number(r.stars))s.jobs[r.job]=Math.max(s.jobs[r.job]||0,r.stars)
 put('kinds',kindOf(r.run));put('machines',r.machine);if(/^(kuiv|vihm|lumi|lorts)$/.test(r.sky))put('skies',r.sky)
 s.people+=number(r.carried);s.saved+=number(r.saved);s.km=Math.round((s.km+(r.km===undefined?whole(r)?number(c.km?.[r.run]):0:number(r.km)))*1e3)/1e3
 const day=dayOf(r.at);if(day!==s.day){s.days=day===s.day+1?s.days+1:1;s.day=day}
}
export const progress=(a,s,c)=>a.count?a.count(s,c):null
// The rule itself. `city` is what there is to drive: {runs, machines, km}. Gives a new state and
// the ids that this ride has earned; what was given in is left alone.
export function judge(state,ride,city){
 const s=clean(state),fresh=[]
 if(!ride||ride.demo||typeof ride.run!=='string'||!/^\w+[vt]$/.test(ride.run)||!Number.isFinite(ride.at))return {state:s,fresh}
 if(ride.over)add(s,ride,city)
 const now=ride.over?s:{...s,saved:s.saved+number(ride.saved)}
 for(const a of list){
  if(s.got[a.id]||!ride.over&&!a.live)continue
  const [n,of]=a.count?a.count(now,city):[a.ride(ride)?1:0,1]
  if(of>0&&n>=of){s.got[a.id]=ride.at;fresh.push(a.id)}
 }
 return {state:s,fresh}
}
// The rides of an older version, from its log: the last forty and the best one of every run.
export function relive(log,city){
 const seen=new Set(),rides=[...Array.isArray(log?.rides)?log.rides:[],...Object.values(log?.best&&typeof log.best==='object'?log.best:{})].filter(r=>r&&typeof r==='object'&&Number.isFinite(r.at)&&!seen.has(r.at)&&seen.add(r.at)).sort((a,b)=>a.at-b.at)
 return rides.reduce((s,r)=>judge(s,{...r,over:true},city).state,clean(null))
}
