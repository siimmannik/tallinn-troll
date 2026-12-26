// Every vehicle that can be driven, one record each. It needs next to nothing itself, for boot.js and build.js read it too.
import {jobOn} from './tellimused.js'
//  kind     'troll', 'buss' or 'tramm': which lines it runs on, and what people call it
//  power    'wire-battery', 'wire' (no battery, poles worked by hand), 'gas', 'diesel', 'rail' (a tram; its body bends at `joints`)
//  motor    how it sounds: 'inverter', 'thyristor', 'rheostat', 'gas' or 'diesel'
//  needles  dials with needles instead of a screen: '14' or '9' tells which set
//  highFloor three steps up, and the windows and seats that go with it
//  model    the body file; `hitch` makes a longer one out of it: src/joint.js cuts it at `cut`,
//           bends it at `at` and lets the rear go on from `from`, `shift` metres further back
//  Lengths are metres back from the nose, heights above the road. `base` is the wheelbase, `front`
//  and `rear` the overhangs; hitch.base runs from the joint to the axle that trails.
//  launch, brakes in m/s², punch in W/kg. bite: the part of the weight on the driven axle.
const newer={kind:'troll',power:'wire-battery',motor:'inverter',needles:null,highFloor:false,shake:0,
 model:'troll/troll.glb?v=24',size:{length:12,width:2.55,height:3.5,base:5.95,front:2.75,rear:3.3},axles:[2.75,8.70],wheel:.478,deck:.36,doorway:[1.5,5.43,10.35],
 mount:7.4,boom:[6.05,3.52],poleTime:5.5,launch:2.35,brakes:4.2,bite:.62,punch:165e3/15e3,
 // Where the driver's eyes are and what they look at; the figure at the wheel; the mirrors' cameras.
 cab:{eye:[1.74,-.61,1.86],aim:[-6,-.54,-.04],pilot:[1.47,.25,.62],hands:.222,saloon:[.75,2.22,1.28],mirror:[.28,2.6,220]},
 inside:[9.2,1.95,1.55],
 aisle:[[5.35,.72],[4.95,.1],[7.15,.05],[6.15,-.1],[3.05,.12],[8.05,.02],[9.55,.62],[10.4,.5]],
 // The windscreen: half its width, its lower and upper edge, how far back it lies at each place,
 // and the wipers: height of their hubs, how far in front of the glass, then place and length.
 // `pan`: the arm carries a blade that stays upright, as on a city bus: length of the arm, half the length of the blade.
 glass:{half:1.14,low:1.16,high:2.52,foot:1.17,hub:.115,pan:[.79,.53],arms:[[-.56,1,-1],[.56,1]],deep:(y,z)=>.10+.30*(Math.abs(y)/1.2)**3.4+.115*(z-1.16)},
 // The lit room for the night: floor, ceiling, back wall, front, partition behind the driver, colour.
 room:['.25','2.74','-8.45','3.1','-6.5','1.05,.99,.88']}
const older={...newer,power:'wire',motor:'thyristor',needles:'14',highFloor:true,shake:.5,
 model:'troll/troll14.glb?v=3',size:{length:11.34,width:2.5,height:3.4,base:5.42,front:2.64,rear:3.28},axles:[2.64,8.06],wheel:.49,deck:.86,doorway:[1.30,5.17,9.35],
 mount:5.75,boom:[6.22,3.26],poleTime:16,launch:2.25,brakes:3.9,bite:.62,punch:118e3/12.5e3,
 cab:{eye:[1.62,-.61,2.17],aim:[-6,-.54,.30],pilot:[1.52,.50,.60],hands:.245,saloon:[.62,2.44,1.62],mirror:[.05,2.04,196]},
 inside:[8.5,2.40,1.95],
 aisle:[[5.2,.40],[4.3,.12],[7.15,.04],[6.15,-.02],[3.05,.10],[8.05,.02],[9.3,.26],[9.9,.06]],
 glass:{half:1.13,low:1.50,high:2.46,foot:1.50,hub:.065,arms:[[-.12,.90],[1.02,.90]],deep:(y,z)=>.035+.125*(z-1.36)+.10*(Math.abs(y)/1.2)**9},
 room:['.38','2.84','-7.84','3.05','-6.08','.86,.75,.58']}
const oldest={...older,motor:'rheostat',needles:'9',shake:1,
 sign:'#181816',board:'#e6e4d6',model:'troll/troll9.glb?v=6',size:{length:10.97,width:2.5,height:3.4,base:5.38,front:2.27,rear:3.32},axles:[2.27,7.65],wheel:.525,deck:.81,doorway:[1.03,4.97,9.12],mount:4.98,boom:[6.4,3.05],
 glass:{half:1.02,low:1.78,high:2.53,foot:1.78,hub:.03,arms:[[-.50,.60],[.50,.60]],deep:(y,z)=>.022+.16*Math.abs(y)**2.6+.27*(z-1.8)},
 cab:{...older.cab,mirror:[.64,2.21,196],eye:[1.22,-.52,2.36],aim:[-6,-.46,.62],pilot:[1.13,.80,.52],hands:.28}}
const trails=(doorway,shift,from)=>[...doorway,...doorway.map(d=>d+shift)].filter((_,i)=>from.includes(i))
// Solaris Urbino on natural gas (tools/solaris.py). `outside`: its right mirror is in sight of
// the driver without a turn of the head. `sign`: the colour of the letters above the windscreen.
// 239 kW in 17 or 12-odd tonnes and the people is some 13–14 W/kg at the engine; a quarter of it
// stays in the gearbox and the fans. The weights are estimates.
const gasBus={...newer,kind:'buss',power:'gas',motor:'gas',kneels:true,model:'troll/solaris.glb?v=2',outside:true,sign:'#f4f6f2',
 size:{length:12,width:2.55,height:3.5,base:5.90,front:2.70,rear:3.40},axles:[2.70,8.60],doorway:[1.22,5.475,10.31],
 glass:{half:1.16,low:1.05,high:2.42,foot:1.06,hub:.065,pan:[.79,.53],arms:[[-.56,1,-1],[.56,1]],deep:(y,z)=>.021+.189*(Math.abs(y)/1.2)**4.8+.043*(z-1.05)},
 poleTime:0,launch:1.55,brakes:3.9,punch:10.6,bite:.55}
// Ikarus of the eighties (tools/ikarus.py): 141 kW diesel, five gears by hand (kast.js). `mass`:
// tonnes with an ordinary load of people. The 280 is 12.5 t empty, the 260 about 9 t.
const ikarus={...older,kind:'buss',power:'diesel',motor:'diesel',mass:10.8,needles:'ikarus',shake:.5,model:'troll/ikarus.glb?v=3',outside:true,sign:'#181816',board:'#e6e4d6',drop:['Ainult_280','Saba_280'],
 size:{length:11,width:2.5,height:3.16,base:5.40,front:2.46,rear:3.14},axles:[2.46,7.86],wheel:.492,deck:.94,doorway:[1.12,5.41,9.88],poleTime:0,launch:1.4,brakes:3.9,bite:.62,
 cab:{eye:[1.62,-.61,2.20],aim:[-6,-.54,.42],pilot:[1.52,.60,.60],hands:.245,saloon:[.60,2.62,1.75],mirror:[.42,2.35,206]},inside:[8.9,2.42,1.95],
 aisle:[[5.4,.10],[4.3,.0],[6.9,.0],[3.3,.0],[8.3,.02],[9.9,.30],[10.4,-.1],[7.6,.0]],
 glass:{half:1.17,low:1.66,high:2.90,foot:1.60,hub:.06,arms:[[-.80,.80,-1],[.78,.80]],deep:(y,z)=>.05+.107*(z-1.62)+.33*(1-Math.max(0,1-(Math.abs(y)/1.25)**5)**.2)},
 room:['.40','2.90','-7.64','2.95','-5.86','.90,.85,.76']}
export const machines={
 12:{...newer,name:'short'},
 18:{...newer,name:'longer',hitch:{cut:9.65,at:10.25,from:10.85,shift:6.65,base:5.10},doorway:trails(newer.doorway,6.65,[0,1,4,5]),inside:[15.85,1.95,1.55],
  aisle:[[5.35,.72],[11.95,.62],[7.15,.05],[6.15,-.1],[13.8,.04],[8.05,.02],[16.2,.62],[17.05,.5],[3.05,.12],[12.8,-.12],[14.9,.05]]},
 14:{...older,name:'retro'},
 9:{...oldest,name:'retro9'},
 // Two of the oldest coupled into a train, as they ran in Tallinn too: a whole trolley on a rigid `bar`.
 99:{...oldest,name:'retro99',train:true,hitch:{cut:10.97,at:11.32,from:11.95,shift:11.95,base:8.28,bar:2.90},doorway:trails(oldest.doorway,11.95,[0,1,2,3,4,5]),inside:[20.4,2.40,1.95],
  aisle:[...older.aisle,...older.aisle.map(([a,y])=>[a+11.95,y])]},
 s18:{...gasBus,name:'solaris18',punch:9.6,bite:.42,hitch:{cut:9.55,at:10.10,from:10.66,shift:6,base:4.50,top:2.95},doorway:[1.22,5.475,11.475,16.31],inside:[15.2,1.95,1.55],
  aisle:[[5.35,.72],[11.3,.62],[7.15,.05],[6.15,-.1],[13.15,.04],[8.05,.02],[15.55,.62],[16.4,.5],[3.05,.12],[12.15,-.12],[14.25,.05]]},
 s12:{...gasBus,name:'solaris12'},
 // The same engine and first gear pull a third less weight.
 i260:{...ikarus,name:'ikarus260',launch:1.75},
 i280:{...ikarus,name:'ikarus280',size:{...ikarus.size,length:10.30,rear:2.44},mass:15.2,bite:.44,hitch:{steer:.4,cut:9.20,at:9.72,from:10.24,shift:6.20,base:4.34,top:3.0,low:.46,rubber:true,own:'Saba_280'},doorway:[1.12,5.41,11.01,15.37],inside:[14.9,2.42,1.95],
  aisle:[[5.4,.10],[11.0,.30],[6.9,.0],[3.3,.0],[13.0,.0],[8.3,.02],[15.3,.30],[14.2,.0],[4.3,.0],[12.0,-.05]]},
 // CAF Urbos AXL (tools/tramm_glb.py). `joints`: where its three parts begin and end; each part follows
 // the rails by itself. `launch` and `brakes` as in the earlier game about tram 3, m/s².
 caf:{kind:'tramm',power:'rail',motor:'tram',name:'caf',model:'troll/urbos.glb?v=2',poles:null,sign:'#ffa21f',joints:[0,11.3,21.3,30.7],
  size:{length:30.7,width:2.4,height:3.45,base:7.2,front:2.05,rear:21.45},axles:[2.05,9.25],wheel:.30,deck:.4,doorway:[6.49,9.64,16.38,23.07,26.2],
  mount:16.2,poleTime:0,launch:1.07,brakes:1.24,bite:1,punch:14,
  cab:{eye:[1.75,0,1.93],aim:[-6,0,.10],pilot:[1.6,0,0],hands:0,saloon:[.6,2.5,1.62],mirror:[.2,2.2,200]},
  glass:{half:.98,low:1.24,high:2.50,foot:1.24,hub:.05,arms:[[0,1.12]],deep:(y,z)=>.25+.55*(z-1.26)+.15*y*y},
  room:['.42','2.95','-9.3','2.05','-7.2','1.05,1.0,.90'],
  inside:[20.4,2.25,1.55],aisle:[[8.0,.1],[5.4,-.1],[13.4,.05],[18.6,-.05],[11.6,.1],[24.6,0],[28.0,.05],[15.2,.2],[20.4,-.1],[22.0,.15],[6.5,.3],[27.2,-.1]]},
 // Tatra KT4SU of the eighties (tools/tatra.py): 4 × 40 kW in 19.5 tonnes, two halves on one bogie each, whose
 // centres are `pivots`. `chase`: how far behind the view from outside flies, and what it looks at.
 kt4:{kind:'tramm',power:'rail',motor:'tatra',name:'kt4',model:'troll/tatra.glb?v=2',poles:null,sign:'#181816',board:'#eceae2',joints:[0,9.055,18.11],pivots:[4.605,13.505],outside:true,shake:.5,chase:[30,-4.4,6.4,8],
  size:{length:18.11,width:2.2,height:3.1,base:5.6,front:3.65,rear:8.86},axles:[4.605,13.505],wheel:.35,deck:.9,doorway:[2.61,7.08,11.03,15.5],
  mount:4.45,poleTime:0,launch:1.0,brakes:1.24,bite:1,punch:7.5,
  cab:{eye:[1.32,-.12,2.16],aim:[-6,-.06,.55],pilot:[1.30,.62,.12],hands:0,saloon:[2.02,2.58,1.5],mirror:[.98,2.16,196]},
  glass:{half:.70,low:1.68,high:2.92,foot:1.62,hub:.05,arms:[[-.05,.62],[.52,1.02]],deep:(y,z)=>.03+.216*(z-1.64)+.11*y*y},
  room:['.5','3.0','-9.4','-.2','-7.25','.76,.71,.60'],
  inside:[16.4,2.30,1.9],aisle:[[7.2,.15],[3.0,.1],[11.0,.2],[5.1,.05],[15.3,.15],[8.2,.05],[12.6,.05],[14.1,.05],[6.1,.05],[4.2,.0]]}
}
// The order in the menu, and what each kind of line starts with.
export const order=['12','18','14','9','99','s18','s12','i280','i260','caf','kt4']
const usual={troll:'12',buss:'s18',tramm:'caf'},stored={troll:'troll-masin',buss:'buss-masin',tramm:'tramm-masin'}
// Lines that the city runs with a shorter bus.
const own={10:'s12',11:'s12',73:'s12',34:'s12',44:'s12'}
// The number and the direction of a run such as 81v, 5t or 24Av.
export const numberOf=run=>run.slice(0,-1),wayOf=run=>run.at(-1)
// Lines that are still being made: they run in the tests, and on the page only when it was built
// with POOLELI=1. The published page knows nothing of them.
export const unfinished=[]
// Tallinn's trolley lines are these five; every other line is a bus.
// A tram line has a T in front of its number, so that tram 3 is never taken for bus 3.
export const kindOf=run=>/^T\d$/.test(numberOf(run))?'tramm':/^(72|81|83|84|85)$/.test(numberOf(run))?'troll':'buss'
// The number as people know it.
export const shown=no=>no.replace(/^T(?=\d)/,'')
export const choices=run=>order.filter(k=>machines[k].kind===kindOf(run))
export const store=run=>stored[kindOf(run)]
// Which vehicle drives a run: trolleys and buses are remembered apart, so that trying the one
// never loses the choice of the other. Tests may put any vehicle on any line (MASIN=s18), and
// on one's own computer so may the address (?masin=s18).
export function pickMachine(run,g=globalThis){
 const job=jobOn(run,g)
 const free=g.process?.env?.MASIN||(g.location?.hostname==='localhost'?new URLSearchParams(g.location.search).get('masin'):null)
 // A tram stays on its rails, and nothing else can drive on them.
 if(free&&Object.hasOwn(machines,free)&&(machines[free].kind==='tramm')===(kindOf(run)==='tramm'))return free
 // A charter ride comes with its own vehicle.
 if(job)return job.machine
 let k;try{k=g.localStorage?.getItem(store(run))}catch{}
 return choices(run).includes(k)?k:own[numberOf(run)]||usual[kindOf(run)]
}
