import {sources} from './allikad.js'
import * as T from 'three'
import {lite,stay,quickShade} from './lite.js'
import {helm} from './helm.js'
import {pult} from './pult.js'
import {materials} from './materials.js'
import {clearing} from './trees.js'
import {street,thin,surroundings,headroom,nearby,settled,shelters} from './street.js'
import {parked,distant} from './parked.js'
import {cityMap} from './kaart.js'
import {leave as kerbCars} from './solid.js'
import {buildings,stretch,clearView,foresee} from './city.js'
import {vehicle,doorway,doors,deck} from './vehicle.js'
import {loadActors,vehicle as car,human} from './actors.js'
import {dressCar,cityBus,restingBuses,ownCar} from './fleet.js'
import {patrolCar,constableOf,beat} from './patrol.js'
import {dodging} from './dodge.js'
import {tramcars} from './rails.js'
import {railway as trains} from './railway.js'
import {gardens} from './aiad.js'
import {wrecker} from './wrecker.js'
import {stranded} from './tow.js'
import {cyclists} from './cyclists.js'
import {announce,announcements,fitting,speaking,listen} from './intercom.js'
import {within} from './trolley.js'
import {model as modelFile,data} from './assets.js'
import {footway} from './footway.js'
import {pick as topic,speaksUp,pause as lull} from './talk.js'
import {groups,choose as remark,spent,quiet,speech,soon,farewell} from './grupijutt.js'
import {Shift,autopilot,parts,waiting,wireLeft} from './shift.js'
import {main,stops,wire,wireAt,endsEarly,clamp,guide,paved,setCity,city,map,lines as runs,numbers,town,run,line,outward,long,kit,wired,poled,buss,pair,machine,railed,edgeAt,job} from './road.js'
import * as charter from './tellimusleht.js'
import {draw as mapped,bearing} from './minikaart.js'
import {kindOf,choices,store,machines,numberOf,wayOf,shown} from './masinad.js'
import {heard as recording} from './calls.js'
import {record,history,best} from './log.js'
import * as prizes from './auhinnad.js'
import * as kept from './jatk.js'
import {keeping,absent,saving,redraw as keepAgain} from './salvesta.js'
import {Sound} from './sound.js'
import {weatherSystem,air} from './weather.js'
import {kinds} from './conditions.js'
import {hours} from './night.js'
import {look,lift,level,flatten} from './relief.js'
import {hill} from './toompea.js'
import {looking} from './kaunistus.js'
import {visit,stir,plant} from './kohad.js'
import {stand} from './trammitee.js'
import {under} from './tekk.js'
import {indoors,descending} from './viru.js'
import {sunk} from './tunnel.js'
import {departures,serviceDay,next as following,now,hhmm,lightAt,kinds as dayNames} from './timetable.js'
import voices from './voices.json' with {type:'json'}
import {t,say,setLanguage,language} from './text.js'

// Some hosts don't let a page fetch its own blob: addresses. Without image bitmaps
// the model loader decodes its pictures with plain image elements instead.
window.createImageBitmap=undefined
const $=id=>document.getElementById(id),sound=new Sound()
// How many come and how many drive. A free counter adds one to a number for the day; it gets
// no cookie and no name, and only the public page counts.
const tally=k=>{if(location.hostname!=='tallinn.cofoundergame.com')return;try{fetch('https://abacus.jasoncameron.dev/hit/tallinn-troll/'+k,{mode:'no-cors',keepalive:true}).catch(()=>{})}catch{}}
const hourNow=()=>new Date().toLocaleString('sv',{timeZone:'Europe/Tallinn'}).slice(0,13).replace(' ','T')
{const h=hourNow(),d=h.slice(0,10);tally('ava-'+d);tally('ava-'+h);try{if(localStorage.getItem('troll-loetud')!==d){localStorage.setItem('troll-loetud',d);tally('uus-'+d)}}catch{}}
function choose(l){
 setLanguage(l);$('lang').textContent=l==='et'?'English':'Eesti keeles'
 for(const b of document.querySelectorAll('[data-title]')){b.title=t(b.dataset.title);b.setAttribute('aria-label',b.title)}
}
choose(language())
$('lang').onclick=()=>{choose(language()==='et'?'en':'et');rest();offer();keepAgain();charter.redraw()}

quickShade(T.ShaderChunk)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene();
// Only what moves and is in sight has its place worked out anew.
scene.updateMatrixWorld=function(force){for(const c of this.children)if(c.visible&&!c.userData.still)c.updateMatrixWorld(force)}
const cam=new T.PerspectiveCamera(60,1,.08,1600);for(const l of [1,2,3])cam.layers.enable(l)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02
$('world').append(renderer.domElement)
// Sharpness gives way when the computer can't keep up, but never on a phone.
// There the next ride begins with what suited it, for a day.
let sharp=1,lean=1,slow=0,tried=null;const vain=new Set(),every=lite?90:180
if(lite)try{const o=JSON.parse(localStorage.getItem('troll-joud'));if(Date.now()-o.at<864e5&&o.lean>=.6&&o.lean<=1)lean=o.lean}catch{}
// Fewer pixels only help when drawing them is what takes the time. A phone saving its battery
// shows 30 pictures a second whatever is drawn: then the sharpness comes back and stays.
// A phone stays sharp: there small and distant things go sooner instead.
// What a phone does without then: far things sooner, shadows near by only, the rear-view cameras half as often.
function spare(){thin(lean);reached()}
function ease(){
 if(tried){
  if(slow>tried.slow*(tried.what==='sharp'?.88:.94)){vain.add(tried.what);({sharp,lean}=tried);spare();fit()}
  else if(lite)try{localStorage.setItem('troll-joud',JSON.stringify({lean,at:Date.now()}))}catch{}
  tried=null
 }
 if(slow<=20)return
 const what=lite?lean>.7&&!vain.has('lean')?'lean':null:sharp>.55&&!vain.has('sharp')?'sharp':null;if(!what)return
 tried={what,slow,sharp,lean};if(what==='sharp'){sharp*=.75;fit()}else{lean=.65;spare()}
}
// From the home screen an iPhone gives a page less height than it shows, by as much as its status bar is high: the rest
// stayed an empty strip below. The page is then made as tall as the screen.
const tall=()=>{const {width:a,height:b}=screen,full=innerWidth<innerHeight?Math.max(a,b):Math.min(a,b),gap=full-innerHeight;return navigator.standalone&&gap>0&&gap<90?full:innerHeight}
const fit=()=>{
 const high=tall(),root=document.documentElement;root.classList.toggle('full',high!==innerHeight);root.style.setProperty('--full',high+'px')
 renderer.setPixelRatio(sharp*Math.min(devicePixelRatio,1.6,Math.sqrt(2400000/innerWidth/high)))
 renderer.setSize(innerWidth,high);cam.aspect=innerWidth/high;cam.updateProjectionMatrix()
}
addEventListener('resize',fit);fit()
scene.fog=new T.FogExp2(0xc6d3dc,.0017)
const hemi=new T.HemisphereLight(0xdbeaff,0x9c9a86,1.75);scene.add(hemi)
const sun=new T.DirectionalLight(0xfff0d8,3.1)
sun.castShadow=true;sun.shadow.mapSize.setScalar(lite?1024:2048)
Object.assign(sun.shadow.camera,{near:5,far:320})
function reached(){const c=sun.shadow.camera,k=lite?lean<1?34:48:60;c.left=c.bottom=-k;c.right=c.top=k;c.updateProjectionMatrix()}
sun.shadow.bias=-.0003;sun.shadow.normalBias=.04;scene.add(sun,sun.target)
// With what is remembered from the last ride.
spare()

let sort='kuiv';try{sort=localStorage.getItem('troll-ilm')||sort}catch{}
if(!kinds.includes(sort))sort='kuiv'
// `hour` is what was chosen, `when` the light it gives: by the clock it follows the departure.
let hour='kell',when='paev';try{hour=localStorage.getItem('troll-aeg')||hour}catch{}
if(!hours.includes(hour))hour='kell'
// A charter ride has its own weather, light and time.
if(job){sort=job.sky;hour=job.light}
// The departures of today, and the one that leaves next. A line that rests today shows its next day from the morning on.
const service=serviceDay(),today=service.day,plans=job?[]:departures(today),soonest=()=>service.ahead?0:now();let trip=job?job.trip:following(plans,soonest())
const light=()=>{when=hour==='kell'?lightAt(game?.trip?game.clock/60:trip?.at??720):hour}
let part='koik';try{part=localStorage.getItem('troll-osa')||part}catch{}
if(!parts[part]||job)part='koik'
const plan=()=>({weather:sort,part,trip,job})
let watched=false,towing,strolling,cycling,railway,elron,weather,game=new Shift(plan()),mode=2,state='menu',auto=false,lights,bus,sky,pan=0,tilt=0,last=performance.now(),tipped=false,messageUntil=0,frame=0
const cars=[],crowd=[],walkers=[],keys=new Set(),held=new Set(),input={gas:0,brake:0,turn:0,emergency:false}

const passing='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const LOAD=globalThis.LOAD;let ready=false
// Everything is drawn once behind the still picture, small, so that no shader has to be put
// together before the driver's eyes: the street, and the pictures of the rear-view cameras.
// A screen cannot be in the picture that is being drawn for it.
const hidden=(m,draw)=>{const was=m.o?.visible;if(was)m.o.visible=false;draw();if(was)m.o.visible=true}
function draw0(){
 bus.update(game,0,0,input,game.aboard);view(0,0);cam.updateMatrixWorld();sun.position.copy(sun.target.position).add(w.set(70,105,82));for(const p of [...walkers,...cars])p.visible=true
 renderer.render(scene,cam);for(const m of [bus.mirrors[0],bus.saloon])if(m){bus.world(.3,-1.4,2.6,m.cam.position);bus.world(12,-2.5,.6,v);look(m.cam,v);hidden(m,()=>{renderer.setRenderTarget(m.t);renderer.render(scene,m.cam)})}
 renderer.setRenderTarget(null);view(0,mode);for(const p of walkers)p.visible=false
}
// Cars left by the kerb can be switched off on the first page.
const left=[],kerb=()=>{const on=$('parking').checked;kerbCars(on);for(const o of left){o.userData.reach=on?o.userData.far:-1;if(!on)o.visible=false}}
try{$('parking').checked=localStorage.getItem('troll-parkla')!=='0'}catch{}
$('parking').onchange=()=>{try{localStorage.setItem('troll-parkla',$('parking').checked?'1':'0')}catch{}kerb()};kerb()
// What arrives later is made ready on the side and only then shown.
const ready1=o=>Promise.resolve(renderer.compileAsync?.(o,cam,scene)).catch(()=>{})
// Its pictures are sent to the graphics card too, one in a frame: left to the moment it is
// first seen, a person's three or four pictures would all go in that one frame.
const nextFrame=()=>new Promise(r=>{let once=()=>{once=()=>{};r()};requestAnimationFrame(()=>once());setTimeout(()=>once(),120)})
const ready2=async o=>{
 await ready1(o);const seen=new Set();o.traverse(m=>{for(const a of [m.material].flat())if(a)for(const k in a)if(a[k]?.isTexture&&a[k].image&&!a[k].isRenderTargetTexture)seen.add(a[k])})
 for(const t of seen)try{if(!renderer.properties.get(t).__webglTexture){await nextFrame();renderer.initTexture(t)}}catch{}
}
// The trolley is drawn before the street: what its dashboard and walls hide need not be worked out.
const ahead=()=>bus.model.traverse(o=>{if(o.isMesh&&!o.renderOrder&&[o.material].flat().every(m=>!m.transparent))o.renderOrder=-1})
async function load(){
 const known=data('linn'+town+'.json').then(setCity),[tex]=await Promise.all([materials(renderer),loadActors(),known.then(plant).then(()=>nearby(game.bus.x,-game.bus.y)),buildings(known),document.fonts?.load('800 40px Barlow')])
 sky=new T.Mesh(new T.SphereGeometry(1400,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{map:{value:tex.clouds},photo:{value:tex.taevas},grey:{value:0},hour:{value:new T.Vector2()}},vertexShader:passing.replace('position,1.);}','position,1.);gl_Position.z=gl_Position.w*.999999;}'),fragmentShader:`
  uniform sampler2D map,photo;uniform float grey;uniform vec2 hour;varying vec3 d;
  void main(){
   vec3 n=normalize(d);float h=max(0.,n.y);
   vec2 u=n.xz/(h+.16)*.19;
   float k=texture2D(map,u).r*.65+texture2D(map,u*2.3+.3).r*.35;
   // A photograph on a fair day; its sun stands where the light comes from. It fades into the haze.
   vec3 fair=texture2D(photo,vec2(atan(n.z,n.x)/6.2831853+.5,asin(h)/1.5707963)).rgb;fair=mix(vec3(.565,.651,.716),fair,smoothstep(0.,.10,n.y));
   vec3 dull=mix(vec3(.50,.55,.59),vec3(.36,.40,.45),smoothstep(0.,.8,h))*(.82+.36*k);
   vec3 tone=mix(fair,dull,grey);
   if(hour.x>0.){
    // The last light lies low in the west; clouds catch it from below.
    float west=.5+.5*dot(normalize(n.xz+1e-4),normalize(vec2(-.86,-.5)));
    vec3 glow=mix(mix(vec3(.30,.29,.42),vec3(.98,.50,.22),west*west),vec3(.075,.105,.25),pow(h,.42)),puff=mix(vec3(.17,.16,.25),vec3(.85,.40,.30),west*(1.-h)*.9);
    tone=mix(mix(glow,puff,smoothstep(.40,.85,k)*smoothstep(.02,.25,h)*.7),vec3(.15,.16,.22)*(.8+.4*k),grey*.85);
   }
   if(hour.y>0.){
    vec3 dark=mix(vec3(.060,.060,.078),vec3(.0045,.008,.022),pow(h,.36));
    vec2 g=vec2(atan(n.z,n.x)*64.,n.y*86.),cell=floor(g),at=fract(g)-.5;float s=fract(sin(dot(cell,vec2(41.3,289.1)))*45758.5);
    float star=step(.955,s)*(1.-smoothstep(.02,.16,length(at-(vec2(fract(s*57.),fract(s*131.))-.5)*.6)))*(.3+.7*fract(s*977.))*smoothstep(.05,.3,h);
    float cloud=smoothstep(.40,.82,k)*smoothstep(.02,.22,h);
    float moon=dot(n,normalize(vec3(.55,.46,.70)));
    dark+=vec3(.9,.93,1.)*star*(1.-cloud)*(1.-grey);dark=mix(dark,vec3(.030,.032,.044),cloud*.8);
    dark+=(vec3(.95,.93,.85)*smoothstep(.99965,.99975,moon)+vec3(.10,.11,.14)*pow(max(0.,moon),240.))*(1.-cloud*.8)*(1.-grey);
    tone=mix(dark,vec3(.038,.039,.050)*(.8+.4*k),grey);
   }
   gl_FragColor=vec4(tone,1.);
   #include <colorspace_fragment>
  }`}))
 // Drawn after everything solid, behind it all: where houses stand there is no sky to work out.
 sky.renderOrder=10;scene.add(sky)
 // Reflections: a small environment of sky above and road below.
 const env=new T.Scene()
 env.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{photo:{value:tex.taevas}},vertexShader:passing,fragmentShader:'uniform sampler2D photo;varying vec3 d;void main(){float h=normalize(d).y;float a=atan(d.z,d.x)*5.,top=.10+.16*(.5+.5*sin(a*1.7+sin(a*3.1)))*step(.0,sin(a*2.3)+.75);vec3 c=h>0.?texture2D(photo,vec2(atan(d.z,d.x)/6.2831853+.5,asin(h)/1.5707963)).rgb*1.25:mix(vec3(.36,.36,.35),vec3(.13),-h);c=mix(c,mix(vec3(.30,.28,.25),vec3(.52,.49,.44),.5+.5*sin(a*4.7)),step(0.,h)*(1.-smoothstep(top-.02,top+.02,h)));c+=vec3(5.,4.6,4.)*smoothstep(.985,.998,dot(normalize(d),normalize(vec3(70.,105.,82.))));gl_FragColor=vec4(c,1.);}'})))
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;pm.dispose();scene.environmentIntensity=.55
 const autos=await modelFile('street/autod.glb?v=2'),resting=city.parked?.length?modelFile('street/pargitud.glb').catch(e=>(console.error(e),null)):null
 if(game.traffic.trams.list.length)railway=tramcars(scene,(await modelFile('street/tramm.glb?v=3')).scene,game.traffic.trams.list)
 // The houses are fetched while the street is being built, which takes the page but not the line.
 foresee(game.bus.s);await new Promise(r=>setTimeout(r));lights=street(scene);if(town==='10'){elron=trains(scene);gardens(scene)};bus=await vehicle(scene);ahead();const later=[]
 if(resting)resting.then(async m=>{if(!m)return;
  // Cars in traffic change to the light model once they are far off.
  for(const r of cars){const c=r.userData.own;if(!c||c.shade>9)continue;const far=distant(m.scene,{8:0,9:1,7:2}[c.shade],c.paint||'#e9e9e6');far.visible=false;r.userData.fine=r.children[0];r.userData.far=far;r.add(far)}
  const l=parked(m.scene);if(l[0])await ready1(l[0]);for(const o of l){o.userData.far=o.userData.reach;settled(scene,o);left.push(o)}kerb()}).catch(e=>console.error(e))
 for(const c of game.traffic.cars){
  if(c.shade===6){const root=new T.Group();scene.add(root);cars.push(root);later.push(async bare=>{const e=cityBus(bare,c.line);await ready2(e.root);root.add(e.root);root.userData.update=e.update});continue}
  if(c.patrol){const root=new T.Group();scene.add(root);cars.push(root);later.push(async()=>{const e=ownCar((await modelFile('street/politsei.glb')).scene,c);patrolCar(e);await ready2(e.root);root.add(e.root);root.userData.update=e.update});continue}
  if(c.shade>6){const e=ownCar(autos.scene,c);scene.add(e.root);e.root.userData.update=e.update;e.root.userData.own=c;cars.push(e.root);continue}
  const m=car(c.shade);m.traverse(o=>{if(o.isMesh&&o.geometry.type!=='PlaneGeometry')o.castShadow=true});m.userData.update=dressCar(m,c)
  scene.add(m);cars.push(m)
 }
 if(city.resting)later.push(async bare=>{for(const m of restingBuses(bare,line,city.resting)){await ready2(m);settled(scene,m)}})
 const down=descending();if(down)later.push(async bare=>{for(const m of restingBuses(bare,down.line,[down.at])){await ready2(m);settled(scene,m)}})
 stops.forEach((st,i)=>{
  // A group that is to be picked up fills the stop: whoever is too many for one row stands behind it.
  for(let k=0;k<(job?.stops[job.halts.indexOf(i)]?.on?14:waiting(i));k++){
   const q=k%7,back=k>6?.8:0,p=human(i*5+k*3,(i*.37+k*.23)%1),s=st.s-1.5-q*1.75-k%2*.4-back,o=edgeAt(s)+(railed?.55:1.1)+(k*7+i*3)%5*.36+back
   p.userData.home={stop:i,k,s,o};scene.add(p);crowd.push(p)
  }
 })
 for(let j=0;j<13;j++){const p=human(j*7+2,(j*.41+.2)%1);p.visible=false;scene.add(p);if(j<12)walkers.push(p);else runner=p}
 constable=constableOf(human(9,.3));constable.visible=false;scene.add(constable)
 towing=wrecker(scene);strolling=footway(scene);cycling=cyclists(scene)
 weather=weatherSystem(scene,renderer,bus,sky,sun,hemi,game.traffic.cars.length)
 // The shaders are put together while the last pictures are still on their way.
 const warm=[ready1(scene)];if(sort!=='kuiv'){renderer.setRenderTarget(weather.target);warm.push(ready1(scene));renderer.setRenderTarget(null)}
 await Promise.all([around(),...warm]);draw0();for(const id of ['start','demo','resume'])$(id).classList.remove('loading','wanted')
 document.body.classList.add('ready');ready=true;if(LOAD)LOAD.ready=true
 // The rest comes while the menu is looked at or the first metres are driven.
 setTimeout(()=>bus.others().then(async b=>{for(const f of later)await f(b)}).then(()=>bus.board(ready2)).then(ahead).catch(e=>console.error(e)),400)
 // Straight on from the other terminus.
 try{const on=JSON.parse(sessionStorage.getItem('troll-edasi'));sessionStorage.removeItem('troll-edasi');if(on?.run===run){await begin(false);game.bus.charge=Math.max(20,+on.charge||20)}}catch{}
 requestAnimationFrame(loop);if(LOAD?.want&&state==='menu')begin(LOAD.want==='demo',LOAD.want==='resume'?cutShort():null)
 if(location.hostname==='localhost')window.__game={
  get g(){return game},get bus(){return bus},scene,cam,renderer,input,air,sound,main,lift,
  view:m=>{mode=m},turn:(p,t=0)=>{pan=p;tilt=t},draw:()=>loop(performance.now(),true),tick:(n,f)=>{for(let i=0;i<n&&!f?.();i++)loop(last+1000/60,true)},
  run:s=>{for(let i=0;i<s*60;i++){game.step(1/60,autopilot(game));game.events.length=0}}
 }
}
// Brings up the street around the trolley and waits for what is closest.
function around(){const b=game.bus;return Promise.all([surroundings(b.x,-b.y),stretch(scene,renderer,b.s,b.x,b.y)])}
// `old` is a ride to go on with from its last stop (jatk.js).
async function begin(demo,old=null){
 if(dark)return afresh()
 if(old){if(old.part!==part)pickPart(old.part);if(old.sky!==sort)pick(old.sky);if(old.hour!==hour)pickHour(old.hour);if(old.trip&&old.trip[0]!==trip.at)pickTrip(plans.find(d=>d.at===old.trip[0]))}
 else{const h=hourNow();tally((demo?'vaatas-':'soitis-')+h.slice(0,10));if(!demo){tally('soitis-'+h);tally('troll-'+machine);tally(job?'tellimus-'+job.id:'liin-'+run)}}
 sound.start();game=new Shift({assist:demo||$('assist').checked,seed:Date.now()%9973,weather:sort,part,trip,job});if(old)kept.restore(game,old);if(!job)kept.start(old,demo);told.clear();light()
 $('start').disabled=$('demo').disabled=$('resume').disabled=true;$('start').textContent=t('loading');await around();$('start').disabled=$('demo').disabled=$('resume').disabled=false;$('start').textContent=t('start')
 // While the street loaded, the start page has let the vehicle roll.
 if(old)kept.restore(game,old);else game.wiper=demo&&sort!=='kuiv'?2:0
 auto=watched=demo;state='run';mode=demo?1:0;tipped=false;keys.clear();held.clear();input.gas=input.brake=input.turn=0
 for(const p of walkers)p.userData.way=null
 Object.assign(chat,{moan:-99,used:new Set(),next:lull.first,lines:[],busy:0,pa:null,called:-1})
 for(const p of crowd){p.userData.gone=0;p.userData.soak=0;dress(p,false)}
 document.body.classList.remove('menu');talk(false);$('end').hidden=true;document.activeElement?.blur()
 if(old){chat.pa={kind:'next',i:game.i,at:game.time+1.6};chat.next+=game.time;message('goneOn','good',5,old.stop)}else if(job&&!demo)note(charter.first(),'',8);else message(demo||sort==='kuiv'?'tip1':'tip-'+sort,'',7)
 $('list').hidden=true
}
// A ride of this line that the browser cut short, if its departure is still one of today's.
const cutShort=()=>{if(job)return null;const o=kept.waiting();return o&&(o.trip?o.trip[1]===today&&plans.some(d=>d.at===o.trip[0]):!plans.length)?o:null}
function offer(){const o=cutShort();$('resume').hidden=!o;$('title').classList.toggle('waits',!!o);if(o)$('resume').lastElementChild.textContent=t('lastStop')+' '+o.stop}
// Choosing the weather changes the view behind the menu at once.
for(const k in parts){const b=document.createElement('button');b.dataset.part=b.dataset.t=k;b.textContent=t(k);$('parts').append(b)}
function pickPart(k){
 part=k;$('nowPart').dataset.t=k;$('nowPart').textContent=t(k);if(!job)try{localStorage.setItem('troll-osa',k)}catch{}
 for(const b of document.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',b.dataset.part===k)
 if(state==='menu'){game=new Shift(plan());light();if(lights)around()}
}
for(const b of document.querySelectorAll('[data-part]'))b.onclick=()=>pickPart(b.dataset.part)
pickPart(part)
function pick(k){
 sort=k;$('nowSky').dataset.t=k;$('nowSky').textContent=t(k);if(!job)try{localStorage.setItem('troll-ilm',k)}catch{}
 for(const b of document.querySelectorAll('[data-sky]'))b.setAttribute('aria-pressed',b.dataset.sky===k)
 if(state==='menu'&&game.kind!==k)game=new Shift({weather:k,part,trip})
}
for(const b of document.querySelectorAll('[data-sky]'))b.onclick=()=>pick(b.dataset.sky)
pick(sort)
function pickHour(k){hour=k;light();$('nowHour').dataset.t=k==='kell'?'byClock':k;$('nowHour').textContent=t($('nowHour').dataset.t);if(!job)try{localStorage.setItem('troll-aeg',k)}catch{}for(const b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',b.dataset.hour===k)}
for(const b of document.querySelectorAll('[data-hour]'))b.onclick=()=>pickHour(b.dataset.hour)
pickHour(hour)
// Which departure to drive; the next one of the day stands ready.
function pickTrip(d){trip=d;$('trip').value=d.at;$('nowTrip').textContent=' · '+hhmm(d.at);$('tripEnds').textContent='→ '+hhmm(d.at+d.stops.at(-1));if(state==='menu'){game=new Shift(plan());light()}}
$('tripDay').dataset.t=dayNames[today];$('tripDay').textContent=t(dayNames[today])
if(plans.length){$('trip').replaceChildren(...plans.map(d=>new Option(hhmm(d.at),d.at)));$('trip').onchange=()=>pickTrip(plans.find(d=>d.at==$('trip').value));pickTrip(trip)}else $('trip').parentNode.hidden=true
// A line that does not run today says so, and which day is driven instead.
function rest(){$('rest').hidden=!service.ahead||!!job;if(service.ahead)$('rest').textContent=t('restDay').replace('#',shown(line.no)).replace('%',service.date.toLocaleDateString(language()==='et'?'et-EE':'en-GB',{day:'numeric',month:'long'}))}
rest()
// Another vehicle means another model: the page loads again.
$('machine').replaceChildren(...[...new Set([...choices(run),machine])].map(k=>{const o=new Option(t(machines[k].name),k);o.dataset.t=machines[k].name;return o}))
$('machine').value=machine;$('machine').onchange=()=>{try{localStorage.setItem(store(run),$('machine').value)}catch{return}afresh()}
// Everything that seldom changes has a page of its own behind the first one.
$('openSetup').onclick=()=>{$('title').hidden=true;$('setup').hidden=false;$('setup').scrollTop=0};$('setup').querySelector('.go').onclick=()=>{$('setup').hidden=true;$('title').hidden=false}
offer()
for(const [id,demo] of [['start',false],['demo',true],['resume',false]])$(id).onclick=()=>{if(ready)return begin(demo,id==='resume'?cutShort():null);if(LOAD){LOAD.want=id;for(const k of ['start','demo','resume'])$(k).classList.toggle('wanted',k===id);LOAD.show()}}
// The start page opens with a picture of a trolley and a bus. The first choice of a line, a
// vehicle or the weather shows the street itself, and so does everything after it in this tab.
function covered(){return document.body.classList.contains('cover')}
function uncover(){document.body.classList.remove('cover');try{sessionStorage.setItem('troll-valitud','1')}catch{}}
try{if(sessionStorage.getItem('troll-valitud'))uncover()}catch{}
for(const kind of ['click','change'])document.addEventListener(kind,e=>{if(covered()&&e.target.closest?.(kind==='click'?'#lines button,#turn,#mapTurn,#citymap .chips button,#setup .skies button,#start,#demo,#resume':'#machine,#setup'))uncover()},true)
// ---- Which line to drive. The street is built for one run, so another one loads the page anew.
const first=k=>map.stops[k][0][0]
$('route').replaceChildren(...[first(run)+' →',line.to].flatMap((n,i)=>{const e=document.createElement('span');e.style.display='inline-block';e.textContent=n;return i?[' ',e]:[e]}));document.querySelector('#next .line').textContent=job?'★':shown(line.no);document.body.classList.toggle('buss',buss);document.body.classList.toggle('tramm',railed)
if(railed)$('assist').closest('label').hidden=true
// `go` starts driving as soon as the other street is there; the battery comes along.
function take(k,go=false){
 if(k===run||state!=='menu'&&!go||$('start').disabled&&lights&&!go||absent(numberOf(k)))return
 if(go)try{sessionStorage.setItem('troll-edasi',JSON.stringify({run:k,charge:game.bus.charge}))}catch{}
 try{localStorage.setItem('troll-liin',k);localStorage.setItem('troll-osa','koik')}catch{}
 $('start').textContent=t('changing');$('start').disabled=$('demo').disabled=true
 setTimeout(()=>afresh('#'+k),30)
}
$('lines').replaceChildren();$('lines').style.setProperty('--half',Math.ceil(numbers.length/2));$('lines').style.setProperty('--third',Math.ceil(numbers.length/3));$('lines').classList.toggle('two',numbers.length>8)
for(const no of numbers){
 const b=document.createElement('button'),way=wayOf(run);b.innerHTML='<b></b><span></span>';b.firstChild.textContent=shown(no);b.title=b.lastChild.textContent=runs[no+'t'].to+' – '+runs[no+'v'].to
 b.className=kindOf(no+way);b.setAttribute('aria-pressed',no===line.no);b.disabled=absent(no);b.onclick=()=>take(no+way);$('lines').append(b)
}
function showBest(){const b=best(run);$('best').replaceChildren(...(b?[t('bestHere')+': ',Object.assign(document.createElement('b'),{textContent:Math.round(b.score)+' '+t('points')+' · '+clock(b.time)})]:[]))}
const clock=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0')
// The log: what was driven, when and how well.
function diary(){
 const rides=history().rides,ol=$('diary').querySelector('ol')
 ol.replaceChildren(...(rides.length?rides.map(r=>{const li=document.createElement('li'),no=document.createElement('b'),a=document.createElement('div'),s=document.createElement('small'),p=document.createElement('strong');no.textContent=shown(numberOf(r.run));no.className=kindOf(r.run);a.textContent=r.job?charter.named(r.job):runs[r.run]?first(r.run)+' → '+runs[r.run].to:'';s.textContent=new Date(r.at).toLocaleDateString(language()==='et'?'et-EE':'en-GB',{day:'numeric',month:'short'})+' · '+t(r.sky)+(r.when&&r.when!=='paev'?', '+t(r.when).toLowerCase():'')+' · '+(r.job?charter.words('job'):t(r.part))+' · '+clock(r.time)+' · '+r.carried+' '+t('people');a.append(s);p.textContent=Math.round(r.score);li.append(no,a,p);return li}):[Object.assign(document.createElement('li'),{textContent:t('noRides')})]))
 prizes.shelf();$('title').hidden=true;$('diary').hidden=false
}
keeping();sources();$('openDiary').onclick=diary;$('diary').querySelector('.go').onclick=()=>{$('diary').hidden=true;$('title').hidden=false}
showBest()
$('turn').onclick=()=>take(line.no+(outward?'t':'v'))
// The map of the city: any line can be chosen there and driven at once.
const atlas=cityMap({map,runs,numbers,run,t,take,first,start:()=>$('start').click()})
$('openMap').onclick=()=>atlas.show()
charter.start({go:to=>afresh(to),absent})
// ---- The stops of this run and where the trolley is among them.
function stopList(){
 $('list').querySelector('b').textContent=job?charter.named(job.id):shown(line.no)+' '+first(run)+' → '+line.to
 $('aims').replaceChildren(...(job?charter.aims(game):[]).map(text=>Object.assign(document.createElement('small'),{textContent:text})))
 $('list').querySelector('ol').replaceChildren(...stops.slice(game.first,game.last+1).map((s,j)=>[s,j+game.first]).filter(([,i])=>!job||job.halts.includes(i)).map(([s,i])=>{
  const li=document.createElement('li'),a=document.createElement('div'),b=document.createElement('span'),d=s.s-game.bus.s,at=game.leaves(i);a.textContent=s.name;if(at!=null)a.prepend(Object.assign(document.createElement('small'),{textContent:hhmm(at)}));li.className=i<game.i?'past':i===game.i?'now':''
  b.textContent=i<game.i?'✓':game.doors!=='closed'&&i===game.i&&!game.elsewhere?t('here'):d>950?(d/1000).toFixed(1).replace('.',language()==='et'?',':'.')+' km':Math.max(0,Math.round(d/10)*10)+' m';li.append(a,b);return li
 }))
}
// What to do next, in a few words; quiet while everything is in hand.
let idle=0
function advice(dt){
 const b=game.bus,left=wireLeft(b),over=wireAt(b.poleAt),ends=!!over&&endsEarly(over);idle=b.v<.1&&game.doors==='closed'?idle+dt:0
 if(auto||game.phase!=='drive'||state!=='run')return null
 if(game.police&&game.police.stage!=='after')return game.police.stage==='talk'?'papers':'police'
 if(game.doors==='open'&&game.board<=0&&!game.elsewhere&&game.ahead>20&&game.runner?.state!=='coming')return 'early'
 if(game.doors==='open')return game.board>0?(game.board>2.5?'wait':null):game.runner?.state==='coming'?null:'close'
 if(game.doors!=='closed'||b.poles==='raising'||b.poles==='lowering')return null
 if(game.tow&&game.tow.stage!=='leave')return null
 if(stranded(game))return b.jammed?'stuck':'tow'
 if(b.poles==='off')return 'off'
 if(b.poles==='up'&&ends&&left<330)return b.v<.1?'lowerNow':'lower'
 if(game.atStop)return 'open'
 if(b.v<.1&&b.poles==='down'&&b.underWire&&(!ends||left>700))return 'raise'
 const l=game.light;if(idle>5&&!(l&&l.s-b.s<14)&&game.walkers.ahead((b.shade||b).s,(b.shade||b).off)==null&&!game.traffic.trams.held?.(b)&&!game.traffic.cars.some(c=>!c.away&&(railed?Math.hypot(...c.path.at(c.s-c.length).map((q,i)=>q-b.point(-4)[i]))<8:c.path===main&&c.s-c.length>b.s-1&&c.s-c.length-b.s<9)))return 'go'
 return null
}
let advised=null
function hint(dt){
 const k=advice(dt);if(k===advised)return
 advised=k;const e=$('hint');
 // On a phone the button itself comes up when it is wanted.
 e.className=k&&!(lite&&/^(open|close|raise|lowerNow|off|tow)$/.test(k))?'on':'';if(!k)return
 const [text,key]=job&&charter.words('hints')[k==='wait'&&game.photo?'photo':k]||t('hints')[k];e.textContent=text.replace('%',hhmm(game.leaves()??0));if(key)e.append(pult.key(key))
}
function home(){
 if(dark)return afresh()
 if(!job)kept.start(null,watched);offer()
 state='menu';mode=2;auto=false;keys.clear();held.clear();$('end').hidden=$('list').hidden=true;talk(false);$('hint').className='';advised=null
 $('message').className=$('caption').className='';sound.line?.stop();sound.line=null;document.body.classList.add('menu')
 if(plans.length)pickTrip(following(plans,Math.max(soonest(),game.trip?game.clock/60-1:0)));game=new Shift(plan());light();for(const p of walkers)p.userData.way=null;for(const p of crowd){p.userData.gone=0;p.userData.soak=0;dress(p,false)}around();showBest()
}
$('quit').onclick=()=>home()
$('back').onclick=()=>{if(job){home();return charter.show()}$('back').disabled=true;$('back').textContent=t('changing');take(line.no+(outward?'t':'v'),true)}
const tool={pause:()=>pause(),leave:()=>pause(true),mute(){act.mute()},list(){$('list').hidden=!$('list').hidden;stopList()},view(){act.camera()},more(){$('hud').classList.toggle('more')}}
for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>{if(state==='run'){if(b.dataset.tool!=='more')$('hud').classList.remove('more');tool[b.dataset.tool]()}b.blur()}
const olds=new Set(['live','raising','lowering','pole-nowire'])
function message(k,kind='',seconds=3.4,...fill){
 const touch=lite&&!pult.on,id=k==='tip1'?(wired?'tipOld':k)+(touch?'Touch':''):wired&&olds.has(k)?k+'Old':k,text=pult.tip(id)||say(id);if(!text)return
 pult.write($('message'),touch?text.replace(/ \([A-Z]\)/g,''):text,s=>s.replace('%',fill[0]??'%').replace('#',fill[1]??'#'));$('message').className='on '+kind;messageUntil=performance.now()+seconds*1000
}
// A message in words of its own.
function note(text,kind='',seconds=5){$('message').textContent=text;$('message').className='on '+kind;messageUntil=performance.now()+seconds*1000}
const act={
 doors(){game.toggleDoors()},poles(){game.togglePoles()},gear(){if(!auto)game.toggleGear()},camera(){mode=(mode+1)%4;pan=tilt=0;backTo=null},horn(){sound.horn()},
 assist(){if(railed)return;const b=game.bus;b.assist=!b.assist;b.aim=b.off-guide(b.s);message(b.assist?'assistOn':'assistOff')},
 wiper(){game.wiper=(game.wiper+1)%3;message('wiper'+game.wiper,'',1.6)},
 mute(){sound.mute=!sound.mute;document.querySelector('[data-tool=mute]').classList.toggle('off',sound.mute)},tow(){game.callHelp()},mic(){talk()},list(){tool.list()}
}
const bind={KeyE:'doors',KeyP:'poles',KeyT:'gear',KeyC:'camera',KeyH:'horn',KeyR:'assist',KeyM:'mute',KeyV:'wiper',KeyK:'mic',KeyB:'tow',KeyL:'list'}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey)return
 // The space bar drives on from a pause, unless another button has been chosen with the keyboard.
 if(state==='paused'&&e.code==='Space'&&!/^(quit|back)$/.test(document.activeElement?.id)){e.preventDefault();if(!e.repeat)$('again').click();return}
 if(state!=='run')return
 if(/Arrow|Space/.test(e.code))e.preventDefault()
 // Held on from that press it does not brake yet.
 if(e.code!=='Space'||!e.repeat)keys.add(e.code)
 if(auto&&/^Key[WASD]$|Arrow/.test(e.code)){auto=false;mode=0}
 if(!e.repeat&&bind[e.code])act[bind[e.code]]()
 const n=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);if(n&&!$('mic').hidden)tell(n[1]-1)
 if(e.code==='Escape'){if($('mic').hidden)pause();else talk(false)}
})
addEventListener('keyup',e=>keys.delete(e.code))
for(const b of document.querySelectorAll('[data-do]'))b.onclick=()=>{if(state==='run')act[b.dataset.do]();$('hud').classList.remove('more');b.blur()}
for(const b of document.querySelectorAll('[data-hold]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.hold);b.classList.add('on');auto=false}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{held.delete(b.dataset.hold);b.classList.remove('on')}
}
// The microphone panel stays open over the running game; 1–6 pick a line directly.
const lines=announcements.map((_,i)=>{const b=document.createElement('button');b.innerHTML='<kbd>'+(i+1)+'</kbd><span></span>';b.onclick=()=>{tell(i);b.blur()};$('mic').querySelector('div').append(b);return b})
function talk(open=$('mic').hidden){
 $('mic').hidden=!open||state!=='run'||auto;lines.forEach((b,i)=>{b.querySelector('span').textContent=t('micLines')[i]})
 document.querySelector('[data-do=mic]').classList.toggle('call',!$('mic').hidden)
}
function tell(i){if(state==='run'&&!auto&&announce(game,i))talk(false)}
// Up and down: a head nods; from outside the camera climbs, and once it is as low as it goes, it looks up instead.
// `mine`: not while a collision is shown from a view that was not chosen.
function nod(mine){if(mine)cam.rotateX(tilt=clamp(tilt,-.7,.95))}
function raise(v,mine){
 if(!mine)return 0
 const d=cam.position.clone().sub(v),l=d.length(),flat=Math.hypot(d.x,d.z),e=Math.atan2(d.y,flat),low=Math.min(e,Math.asin(clamp((.8-v.y)/l,-1,1)))
 tilt=clamp(tilt,low-.6-e,1.35-e);const a=Math.max(low,e+tilt),k=Math.cos(a)*l/flat
 cam.position.set(v.x+d.x*k,v.y+Math.sin(a)*l,v.z+d.z*k);return a-e-tilt
}
// Drag to look around.
let drag=null
// The four large buttons in the cab can be pressed with a click or a tap.
const finger=new T.Raycaster(),spot=new T.Vector2();finger.layers.enableAll()
function pressed(e){
 if(state!=='run'||mode!==0||!bus?.buttons.length)return null
 spot.set(e.clientX/innerWidth*2-1,1-e.clientY/tall()*2);finger.setFromCamera(spot,cam);flatten(finger.ray);finger.far=1.8
 let o=finger.intersectObjects(bus.buttons,true)[0]?.object;while(o&&!o.name.startsWith('Vajuta_'))o=o.parent
 return o?{uks:'doors',sarv:'poles',koja:'wiper',kaik:'gear',signaal:'horn',mikrofon:'mic'}[o.name.slice(7).split('_')[0]]:null
}
renderer.domElement.addEventListener('pointerdown',e=>{const k=pressed(e);if(k){act[k]();return}drag={x:e.clientX,y:e.clientY,p:pan,t:tilt,id:e.pointerId}})
renderer.domElement.addEventListener('pointermove',e=>{renderer.domElement.style.cursor=pressed(e)?'pointer':''})
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){const p=drag.p-(e.clientX-drag.x)*.005;pan=mode===1||mode===2?p:clamp(p,-2.4,2.4);tilt=drag.t+(e.clientY-drag.y)*.005}})
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(drag&&e.pointerId===drag.id)drag=null})
function panel(title,text,button,action,marks=[]){
 $('endTitle').textContent=title;$('endText').textContent=text;$('again').textContent=button;$('again').onclick=action
 $('marks').replaceChildren(...marks.map(m=>{
  const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span')
  a.textContent=m.name
  b.textContent=Math.round(Math.max(0,m.gap)*100)+' cm · '+(m.late>30?Math.round(m.late)+' s '+t('late'):t('ontime'))+(m.points?' · −'+m.points:'')
  li.append(a,b);return li
 }))
 $('back').hidden=true;$('record').textContent=$('gained').textContent='';$('quit').hidden=false;$('end').hidden=false
}
function pause(leaving=false){
 if(state!=='run'||game.phase==='crash'&&leaving!==true)return
 state='paused';keys.clear();held.clear();wheel.reset();$('list').hidden=true;talk(false)
 panel(leaving===true?t('leave')+'?':t('paused'),leaving===true?t('quitText'):'',t('go'),()=>{sound.wake();state='run';$('end').hidden=true;$('again').blur();last=performance.now()})
 $('again').append(pult.key('go',t('space')))
}
// The device has taken the graphics memory back, as phones do with a page that was put aside. The
// pictures are no longer in ordinary memory, so only loading anew brings them back. The start page
// does it by itself, but not over and over; a ride waits at its last stop.
let dark=false
function lost(e){
 e.preventDefault();dark=true;renderer.domElement.style.opacity=0;if(state==='done')return
 if(state==='menu'){
  const again=()=>{if(document.hidden)return;let was=0;try{was=+sessionStorage.getItem('troll-pilt');sessionStorage.setItem('troll-pilt',Date.now())}catch{was=Date.now()}if(Date.now()-was>6e4)afresh();else sorry()}
  document.addEventListener('visibilitychange',again);return again()
 }
 state='paused';keys.clear();held.clear();$('list').hidden=true;talk(false);sorry()
}
function sorry(){$('title').hidden=$('setup').hidden=true;panel(t('lost'),t('lostText')+(cutShort()?' '+t('lostKept'):''),t('reload'),()=>afresh());$('quit').hidden=true}
renderer.domElement.addEventListener('webglcontextlost',lost)
addEventListener('blur',()=>pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();sound.sleep()}else if(state==='run')sound.wake()})
// The first touch after the page was loaded anew in the middle of things also brings the sound.
for(const n of ['pointerdown','pointerup','touchend','keydown'])addEventListener(n,()=>sound.wake(),{capture:true,passive:true})
const wheel=helm($('steer'),()=>{auto=false})
// What the back button of a phone shuts: the map, the settings, the log, the end of a ride; a ride is paused.
const afresh=stay([$('steer'),$('pedals'),renderer.domElement],()=>atlas.open?atlas.close:['setup','diary','keep','sources','jobs'].filter(k=>!$(k).hidden).map(k=>()=>$(k).querySelector(k==='keep'||k==='jobs'?'.shut':'.go').click())[0]||(state==='done'?home:state!=='run'||game.phase==='crash'?null:!$('mic').hidden?()=>talk(false):!$('list').hidden?tool.list:()=>pause()))
function controls(dt){
 wheel.step(dt,auto?game.bus.steer*280:0)
 if(auto||state==='menu'){Object.assign(input,{emergency:false},autopilot(game));return}
 const on=(...k)=>k.some(c=>keys.has(c)),gas=on('KeyW','ArrowUp')||held.has('gas'),brake=on('KeyS','ArrowDown')||held.has('brake')
 // Pedals travel instead of switching, so a short press gives a gentle response.
 // They also come back at a human pace, so tapping a key holds a pedal part of the way.
 // The triggers of a game controller say how far the foot goes, and it gets there a little sooner.
 if(pult.on){const foot=(is,to,up)=>is+clamp(to-is,-dt*6,dt*up);input.brake=foot(input.brake,pult.brake,3);input.gas=foot(input.gas,pult.brake>.05?0:pult.gas,2.6)}
 else{input.gas=clamp(input.gas+(gas?dt*(brake?0:.8):brake?-dt*6:-dt*1.7),0,1);input.brake=clamp(input.brake+(brake?dt*.95:gas?-dt*6:-dt*1.9),0,1)}
 input.emergency=on('Space')||pult.stop;if(input.emergency&&game.bus.v>.5)pult.feel('stop')
 const want=wheel.held?wheel.turn:pult.on?pult.turn:(on('KeyD','ArrowRight')?1:0)-(on('KeyA','ArrowLeft')?1:0),quick=wheel.held||pult.on?8:4
 input.turn+=clamp(want-input.turn,-dt*quick,dt*quick)
}
// Passengers answer in turn, and never over one another.
const reply={red:'red',speed:'speed',crash:'crash',pothole:'hole',late:'late',left:'door',saved:'saved'}
// How often each line has been heard, kept between rides so that the new ones come first.
let heard={};try{heard=JSON.parse(localStorage.getItem('troll-kuuldud'))||{}}catch{}
const times=([kind,i])=>heard[kind+i]||0
let captionUntil=0,soaks=0,runner,constable
function passenger(kind,hard=false){
 if(!speaksUp(kind,game.time-chat.moan,hard))return
 if(job)return grumble(kind)
 const all=voices[kind],least=Math.min(...all.map(v=>times([kind,v[0]]))),list=all.filter(v=>times([kind,v[0]])===least),[i,et,en]=list[Math.floor(Math.random()*list.length)]
 if(kind!=='crash'&&performance.now()<captionUntil-900)return
 if(kind!=='saved')chat.moan=game.time
 chat.lines=[];speak(kind,[i,et,en])
}
// A group on a charter ride has words of its own for this, and says nothing else. Nobody interrupts anybody, and when everything has
// been said it takes a while before it starts all over.
const matter={launch:'raputus',brake:'raputus',bend:'raputus',hole:'raputus',crash:'raputus',red:'reegel',speed:'reegel'}
function grumble(kind){
 const as=matter[kind],since=game.time-chat.moan;if(!as||game.aboard<1||game.time<chat.busy||performance.now()<captionUntil-900||spent(job.id,as,chat.used)&&since<150)return
 chat.moan=game.time;chat.lines=[];utter('g_'+job.id,remark(job.id,as,chat.used,Math.random,times)[0])
}
// Foreigners speak their own language whatever the language of the game is.
const abroad=()=>!!job&&groups[job.id].lang!=='et'
// Says a line and keeps the others quiet for as long as it lasts.
function utter(kind,line,least=2){
 const g=game;chat.busy=g.time+60
 sound.length(kind,line[0]).then(s=>{if(game!==g)return;const len=Math.max(least,s||line[1].length*.07);chat.busy=g.time+len+.25;if(state==='run')speak(kind,line,len+.2)})
}
function speak(kind,[i,et,en],seconds=3.2){
 heard[kind+i]=times([kind,i])+1;try{localStorage.setItem('troll-kuuldud',JSON.stringify(heard))}catch{}
 $('caption').textContent=language()==='en'?en:et;$('caption').className='on';captionUntil=performance.now()+seconds*1000
 if(language()==='et'||kind.startsWith('g_')&&abroad())setTimeout(()=>sound.voice_line(kind,i),kind==='talk'||kind==='chat'||kind.startsWith('g_')?0:250)
}
// Stop announcements and the talk among passengers share the air: one at a time.
// What the leader of a group has already said.
const told=new Set(),leader=(line,least)=>{chat.lines=[];utter('g_'+job.id,line,least)}
const chat={moan:-99,used:new Set(),next:lull.first,lines:[],busy:0,pa:null,called:-1}
function chatter(){
 const g=game,now=g.time;if(g.phase!=='drive')return
 if(job){
  if(g.i===g.last&&g.flow&&!g.elsewhere&&!g.failed&&!told.has('!')&&now>=chat.busy){told.add('!');return leader(farewell(),6)}
  if(now<chat.busy||performance.now()<captionUntil||g.aboard<1)return
  if(chat.lines.length)return utter('g_'+job.id,chat.lines.shift())
  if(g.doors!=='closed'||g.bus.v<2||performance.now()<captionUntil+1500)return
  if(!g.away){const line=speech(g,told);if(line)return leader(line,5)}
  // Small talk, once each, when neither a stop nor the leader is about to come.
  if(now<chat.next||g.bus.v<3||!g.away&&(g.left<110||soon(g,told))||spent(job.id,'jutt',chat.used))return
  chat.lines=[...remark(job.id,'jutt',chat.used,Math.random,times)];chat.next=now+quiet(job);return
 }
 if(g.stop&&!g.away&&g.doors==='closed'&&g.left<85&&g.left>4&&chat.called!==g.i&&g.bus.v>1){chat.called=g.i;chat.pa={kind:'stop',i:g.i,at:now}}
 if(chat.pa&&now>=chat.pa.at&&now>chat.busy&&performance.now()>captionUntil-600){const {kind,i}=chat.pa;chat.pa=null;const final=i===stops.length-1,[as,n]=recording(stops[i].name,final);sound.announce(kind==='next'?'next':as,n);chat.busy=now+(kind==='next'?3.6:final?6.1:1.7)}
 if(now<chat.busy||chat.pa||performance.now()<captionUntil)return
 if(!chat.lines.length){
  if(now<chat.next||g.away||g.doors!=='closed'||g.bus.v<3||g.left<110||g.aboard<4)return
  chat.lines=[...topic(g,chat.used,Math.random,times)||[]];chat.next=now+lull.least+Math.random()*lull.more
 }
 const line=chat.lines.shift();if(!line)return
 const [kind,n]=line;utter(kind,voices[kind].find(v=>v[0]===n))
}
let backTo=null
const bad=new Set(['early','yield','yield-tram','red','speed','curb','dewired','missed','pothole','skid','crash','left','police','police-run','police-forced','wall','tree','post','parked','oneway','person','scare']),good=new Set(['tow-done','tow-charged','live','ready','saved'])
const ride=()=>({run,part:job?'tellimus':part,...(job?{job:job.id}:{}),sky:sort,when,long,machine,score:Math.round(game.score),time:Math.round(game.time),carried:game.carried,at:Date.now()})
function handle(){
 for(const e of game.events.splice(0)){
  if(state!=='run')continue
  if(!watched)prizes.note(game,e,ride)
  if(!auto)pult.feel(e.type)
  kept.note(game,e,{part,sky:sort,hour,trip})
  if(e.type==='tow-come'){if(mode===0){mode=1;backTo=0}}
  if((e.type==='tow-done'||e.type==='tow-charged')&&backTo!=null){mode=backTo;backTo=null}
  // The work at the back of the old trolley is watched from behind.
  if(wired&&!auto&&(e.type==='raising'||e.type==='lowering')&&mode===0){mode=1;pan=tilt=0;backTo=0}
  if(wired&&(e.type==='live'||e.type==='stowed')&&backTo!=null&&!game.tow){mode=backTo;backTo=null}
  if(e.type==='announce'){
   // The driver has the loudspeakers now: whoever was talking stops.
   const [,et0,en0]=voices.driver[e.id],own=t('driver'),[et,en]=own!=='driver'&&own[e.id]||[et0,en0];sound.line?.stop();sound.line=null;chat.lines=[];chat.pa=null;chat.busy=Math.max(chat.busy,game.micUntil+3.5);captionUntil=0;if(et===et0)sound.announce('driver',e.id);else sound.chime()
   $('message').textContent='“'+(language()==='en'?en:et)+'”';$('message').className='on';messageUntil=performance.now()+4200;continue
  }
  if(e.type==='bump'){sound.bump(e.force);continue}
  if(e.type==='splash'){sound.splash(e.force);weather.splash(e.side,e.force,game.bus);continue}
  if(e.type==='soaked'){
   // Everyone beside the wave jumps back and stays wet.
   let hit=0
   for(const p of crowd){const u=p.userData;if(u.home.stop===e.stop&&!(u.gone>0)&&!u.soak&&Math.abs(u.home.s-e.at)<6.5){u.soak=game.time+.12+Math.random()*.2;hit++}}
   if(hit)weather.wave(e.force,game.bus)
   if(hit&&performance.now()>captionUntil-2200&&!(job&&game.time<chat.busy)&&speaksUp('soaked',game.time-chat.moan)){chat.moan=game.time;const lines=say('soakedLines');const n=soaks++%lines.length;$('caption').textContent=lines[n];if(language()==='et')setTimeout(()=>sound.voice_line('soaked',n),200);$('caption').className='on';captionUntil=performance.now()+3000}
   if(hit)message('soaked','bad',2.6)
   continue
  }
  if(e.type==='police-why'||e.type==='police-fine'){message(e.type,'bad',4.6,e.sum??e.v,e.limit);continue}
  if(job&&(e.type==='back'||e.type==='away'||e.type==='passed')){note(charter.words(e.type),e.type==='passed'?'bad':'good',5);if(e.type==='away')freely=true;continue}
  if(e.type==='back'){message(e.skipped?'back-skipped':'back','good',5);continue}
  if(e.type==='hole-ahead'){if(!auto)message(e.side<0?'hole-left':'hole-right','',3.6);continue}
  if(e.type==='flow'){leave(e);if(!job&&e.stop>=0&&e.stop!==game.last&&e.out&&game.mood>80&&Math.random()<.2){chat.lines=[['talk',22+Math.round(Math.random())]];chat.busy=Math.max(chat.busy,game.time+2.4)}continue}
  if(e.type==='depart'){chat.pa={kind:'next',i:e.to,at:game.time+1.6};continue}
  sound.play(e.type);if(reply[e.type])passenger(reply[e.type]);if(e.type==='jolt'){passenger(e.kind,e.hard);message('jolt-'+e.kind,'bad',2.2);continue}
  message(e.type==='crash'&&game.crash?.car.derail?'derail':e.type==='ready'&&(game.i===game.last||job&&!game.flow?.into)?'empty':e.type,bad.has(e.type)?'bad':good.has(e.type)?'good':'')
  if(e.type==='over'){state='done';if(game.mood>92&&game.score>=90){chat.moan=-99;passenger('smooth')};const done=job&&charter.result(game);panel(done?done.title:t('result'),(done?done.text+' ':'')+Math.round(game.score)+' '+t('points')+' · '+clock(game.time)+' · '+game.carried+' '+t('carried')+(game.fine?' · '+say('fined').replace('%',game.fine):''),t('again'),()=>begin(false),job?game.marks.map(m=>({...m,gap:m.nose})):game.marks);$('back').hidden=part!=='koik';if(done){$('record').replaceChildren(done.list);$('back').textContent=charter.words('next')}if(!watched){const r=ride();if(done)r.stars=done.n;const best=record(r);if(!done)$('record').textContent=best?t('newBest'):'';prizes.finish(game,r);charter.redraw()}}
  if(e.type==='crash')setTimeout(()=>{if(state==='run'&&game.phase==='crash')panel(t(game.crash.car.derail?'derailed':'crashed'),t('crashText'),t('replace'),()=>{game.recover();$('end').hidden=true;$('again').blur();around()})},1500)
 }
 // Told once on each device: a battery or an engine also takes one off the line.
 if(state==='run'&&!wired&&!railed&&!auto&&game.time>45&&game.bus.v>3&&(buss||game.bus.poles==='down')&&!game.police&&performance.now()>messageUntil&&!freely){freely=true;try{localStorage.setItem('troll-vabalt','1')}catch{}if(job)note(charter.words('turn'),'',7);else message('tip-free','',7)}
 if(state==='run'&&!railed&&!tipped&&wire.from<100&&game.time>9&&game.bus.underWire&&game.bus.poles==='down'){tipped=true;message('tip3','',6)}
 if(state==='run'&&!railed&&!tipped&&wire.from>=100&&wire.runs.some(([a])=>game.bus.s>a-180&&game.bus.s<a+300)&&game.bus.poles==='down'){tipped=true;message('tip2','',7)}
}
document.querySelector('[data-do=poles]').hidden=!poled&&!railed;document.querySelector('[data-do=gear]').hidden=railed
const call=Object.fromEntries(['doors','poles','wiper','gear','tow'].map(n=>[n,document.querySelector('[data-do='+n+']')]))
const ear=()=>{const i=listen(game);if(i!=null&&!abroad()){captionUntil=0;speak('reply',voices.reply.find(v=>v[0]===i),3)}}
let astray=false,freely=(()=>{try{return localStorage.getItem('troll-vabalt')==='1'}catch{return true}})()
const wrapped=a=>Math.atan2(Math.sin(a),Math.cos(a))
const marker=id=>$(id).querySelector('i')
function hud(dt){
 const b=game.bus,k=b.v*3.6,p=$('power'),o=b.box;document.body.classList.toggle('cab',mode===0)
 $('kmh').textContent=(b.way<0?'R ':'')+Math.round(k);call.gear.classList.toggle('call',b.way<0);$('kmh').className=k>game.limit+2?'fast':'';$('limit').textContent=game.limit
 if(o){if(frame%8===0||!p.textContent)p.textContent=t('gears')+' '+(b.way<0?'R':b.v<.1&&o.held?'N':o.gear||'N')+' · '+Math.round(o.rpm/50)*50+' '+t('rpm');p.className='live'}
 else if(railed){p.textContent='600 V · '+t('poles')+' '+b.sands;p.className=b.sanded||b.sands?'live':'low'}
 else{p.textContent=wired?(b.live?'600 V':t('noPower')):(b.live?'600 V · ':t('battery')+' ')+Math.round(b.charge)+' %';p.className=b.live?'live':b.poles==='off'||wired?'off':b.charge<10?'low':''}
 if(job&&frame%10===0){const s=charter.state(game);$('wish').textContent=s.text;$('wish').className=s.ok?'':'bad'}
 $('aboard').textContent=game.aboard;$('points').textContent=Math.round(game.score)
 if(game.stop){
  const d=Math.round(game.due-game.time)
  if(game.loose){
   // The way is free: by the street while the stop lies ahead on it, else as the crow flies.
   const st=game.stop,here=main.at(st.s,main.halfAt(st.s)+1),q=bearing(b,here),far=game.away||game.left<-4;$('stop').textContent=st.name;$('far').textContent=(far?'↑↗→↘↓↙←↖'[(Math.round(-q.angle/(Math.PI/4))+8)%8]+' ':'')+(far?Math.round(q.far/10)*10:Math.max(0,Math.round(game.left)))+' m'
   if(frame%4===0)mapped($('mini'),b,here)
  }else if(game.away){
   // Beside the line the sign tells the street, and how far off and which way the line is.
   const q=b.free,[x,y]=main.at(b.s,0),a=wrapped(Math.atan2(y-b.y,x-b.x)-b.h);$('stop').textContent=q.lane?.name||t('lane');$('far').textContent='↑↗→↘↓↙←↖'[(Math.round(-a/(Math.PI/4))+8)%8]+' '+Math.round(Math.hypot(x-b.x,y-b.y)/10)*10+' m'
  }else{$('stop').textContent=game.stop.name;$('far').textContent=Math.max(0,Math.round(game.left))+' m'}
  if(!job&&astray!==game.away){astray=game.away;document.querySelector('#next small').textContent=t(astray?'offline':'next')}
  const leaves=game.leaves();$('leaves').textContent=leaves==null?'':hhmm(leaves)
  $('due').textContent=(d<0?'+':'−')+Math.floor(Math.abs(d)/60)+':'+String(Math.abs(d)%60).padStart(2,'0');$('due').className=d<-30?'late':''
 }
 call.tow.hidden=!stranded(game);call.tow.classList.add('call')
 hint(dt);if(!$('list').hidden&&frame%20===0)stopList()
 ear();if(!$('mic').hidden){const now=fitting(game),busy=speaking(game);lines.forEach((b,i)=>{b.classList.toggle('fits',now[i]);b.disabled=busy});if(auto||game.phase!=='drive')talk(false)}
 const near=!railed&&game.stop&&!game.away&&game.left<48&&game.left>-11;$('dock').className=near?'on':''
 if(near){const g=b.gap,i=marker('dock');i.style.left=clamp(96-g/1.2*90,2,99)+'%';i.className=g<0?'bad':g>.6?'warn':'';$('gap').textContent=Math.round(g*100)+' cm'}
 const w=poled&&(b.live||b.underWire&&b.poles!=='down');$('wire').className=w&&(!lite||Math.abs(b.reach)>1.7)?'on':''
 if(w){const i=marker('wire'),r=Math.abs(b.reach);i.style.left=clamp(50+b.reach/4.4*48,1,99)+'%';i.className=r>3.5?'bad':r>2.4?'warn':''}
 call.wiper.classList.toggle('call',game.kind!=='kuiv'&&!game.wiper);call.wiper.hidden=game.kind==='kuiv'
 call.doors.classList.toggle('call',game.doors==='closed'?game.atStop:game.doors==='open'&&game.board<=0)
 if(railed)call.poles.classList.toggle('call',b.slipping>.25&&b.sands>0&&!b.sanded);else call.poles.classList.toggle('call',b.v<.1&&(b.poles==='off'||b.poles==='down'&&b.underWire&&Math.abs(b.reach)<2))
 const feel=$('push'),q=Math.min(1.25,game.sway);feel.style.width=q/1.25*100+'%';feel.className=q>1?'bad':q>.75?'warn':''
 $('mood').style.width=game.mood+'%';$('mood').className=game.mood<35?'bad':game.mood<70?'warn':''
 if(weather.veil()>.55&&!game.wiper&&performance.now()>messageUntil&&mode===0)message('blurry','bad',2.5)
 if(performance.now()>captionUntil)$('caption').className=''
 if(performance.now()>messageUntil)$('message').classList.remove('on')
}
const v=new T.Vector3(),w=new T.Vector3(),eye=new T.Vector3(),goal=new T.Vector3(),up=new T.Vector3(0,1,0)
// Soaked clothes are darker and shine a little.
let drenched
function dress(p,wet){
 p.traverse(o=>{if(!o.isSkinnedMesh)return;o.userData.dry??=o.material;if(wet&&!drenched){drenched=o.userData.dry.clone();drenched.color.setRGB(.30,.32,.36);drenched.roughness=.32}o.material=wet?drenched:o.userData.dry})
}
const lurch=new T.Vector2()
// Most runners come from ahead, where the driver can see them.
// Those who get off step down to the kerb, then go their way along the pavement.
function leave({out}){walkers.forEach((p,j)=>{p.userData.way=j<out?{j,at:game.flow.outAt(j),flow:game.flow,from:null}:null})}
function strollers(){
 const b=game.bus
 for(const p of walkers){
  const w=p.userData.way;p.visible=false;if(!w)continue
  if(!w.from){if(w.flow.t<w.at)continue;w.from=game.time;w.s=b.s-doorway[w.j%doors];w.a=bus.world(doorway[w.j%doors],.5,deck).clone()}
  const q=game.time-w.from,dir=w.j%2?-1:1,far=Math.max(0,q-1.1)*1.25;if(q>24||Math.abs(w.s-b.s)>160){p.userData.way=null;continue}
  const s=w.s+dir*far,o=edgeAt(s)+(railed?.6:1.25)+(w.j%4)*.12,[x,y]=main.at(s,o);v.set(x,.14+stand(s),-y);const g=clamp(q/1.1,0,1)
  if(paved(x,y)){p.userData.way=null;continue}
  const h=main.heading(s);p.rotation.y=g<1?Math.atan2(v.x-w.a.x,v.z-w.a.z):Math.atan2(dir*Math.cos(h),-dir*Math.sin(h))
  p.position.copy(w.a).lerp(v,g);p.visible=true;p.userData.calm=g<1;p.userData.pose(game.time,q*1.25*p.userData.rate,1,cam.position.distanceTo(p.position))
 }
 const r=game.runner;runner.visible=false
 if(!r||!game.flow&&r.state!=='left'||r.state==='in')return
 if(game.flow&&r.state==='coming'){r.rest=r.at-game.flow.t;r.ahead??=game.i%3!==0;r.s=b.s-doorway[r.ahead?0:doors-1]+(r.ahead?1:-1)*Math.max(0,r.rest-.7)*3.3}
 if(!(r.rest<10)||Math.abs(r.s-b.s)>140)return
 const [x,y]=main.at(r.s,edgeAt(r.s)+(railed?.7:1.35)),h=main.heading(r.s),go=r.state==='coming';runner.position.set(x,.14+stand(r.s),-y)
 const way=r.ahead?-1:1;let face=Math.atan2(way*Math.cos(h),-way*Math.sin(h));if(go&&r.rest<.7){bus.world(doorway[r.ahead?0:doors-1],.5,deck,v);face=Math.atan2(v.x-x,v.z+y);runner.position.lerp(v,1-r.rest/.7)}
 if(!go)r.sulk??=game.time
 runner.rotation.y=face;runner.visible=!!game.flow||!within(b,x,y);runner.userData.pose(game.time,go?-r.rest*11:0,go?1.35:0,cam.position.distanceTo(runner.position),0,go?-1:game.time-r.sulk)
}
function people(dt){
 const b=game.bus
 for(const p of crowd){
  const u=p.userData,{stop,k,s,o}=u.home,mine=stop===game.i
  p.visible=Math.abs(s-b.s)<(lite?110:150)&&!(u.gone>=1)&&(job?stop!==game.last:stop>=game.i&&stop<game.last);if(!p.visible)continue
  if(mine&&game.flow&&!game.elsewhere&&(!job||k<game.flow.into&&!game.photo))u.gone=Math.max(u.gone||0,clamp((game.flow.t-game.flow.inAt(k))/game.flow.walk,0,1))
  const since=u.soak?game.time-u.soak:-1;if(since>.05&&!u.damp){u.damp=true;dress(p,true)}if(!u.soak)u.damp=false
  // A quick step back from the kerb, and a slower one forward again.
  const back=since>0?.75*T.MathUtils.smoothstep(since,0,.28)*(1-.5*T.MathUtils.smoothstep(since,2.5,4)):0
  const g=clamp(u.gone||0,0,1),[x,y]=main.at(s,o+back),h=main.heading(s);u.calm=g>0
  p.position.set(x,.14+stand(s)+(since>0&&since<.3?Math.sin(since/.3*Math.PI)*.13:0),-y);let face
  if(g>0){bus.world(doorway.reduce((a,d)=>Math.abs(d-b.s+s)<Math.abs(a-b.s+s)?d:a),.5,deck,v);face=Math.atan2(v.x-x,v.z+y);p.position.lerp(v,g)}
  else face=Math.atan2(Math.cos(h+2.2+k*.5),-Math.sin(h+2.2+k*.5))
  p.rotation.y=face;u.pose(game.time,g*9*(game.flow?.walk||1.6),g>0?1:0,cam.position.distanceTo(p.position),0,since>0&&since<5?since:-1)
 }
}
function view(dt,chosen){
 const b=game.bus;level(b.x,-b.y);const portrait=cam.aspect<1;let fov
 // The driver's and passengers' heads lag behind the vehicle.
 lurch.x+=(b.a*b.way-lurch.x)*Math.min(1,dt*7);lurch.y+=(b.lateral-lurch.y)*Math.min(1,dt*7)
 cam.up.copy(up)
 // A collision is shown from in front, with the car in the picture.
 const mode=game.crash?2:chosen
 if(mode===0){
  const {eye:[x,y,z],aim}=kit.cab;bus.world(x-(portrait?.24:0)+lurch.x*.022,y-lurch.y*.018,z,cam.position);bus.world(...aim,v);look(cam,v);cam.rotateOnWorldAxis(up,-pan-b.steer*.3);nod(chosen===mode);fov=portrait?90:66
  // An old trolley shakes its driver: a hum standing still, and everything at speed.
  if(kit.shake&&state==='run'){const k=kit.shake*(.0016+.0075*Math.min(1,b.v/9)),u=game.time;cam.position.y+=k*(Math.sin(u*71)+.6*Math.sin(u*113+1));cam.position.x+=k*.45*Math.sin(u*89+2);cam.rotateZ(k*.35*Math.sin(u*97))}
 }else if(mode===1){
  if(kit.chase)bus.world(...kit.chase.slice(0,3),goal);else if(railed)bus.world(43,-5.2,7.6,goal);else if(long)bus.world(pair?33.5:28.5,pair?-4.6:-4.2,pair?7:6.3,goal);else bus.world(21,-3.4,5.4,goal);if(eye.distanceTo(goal)>(railed?46:30))eye.copy(goal);eye.lerp(goal,1-Math.exp(-dt*5))
  bus.world(kit.chase?kit.chase[3]:railed?14:pair?10:long?8:3,0,1.6,v);cam.position.copy(w.copy(eye).sub(v).applyAxisAngle(up,pan).add(v));const rest=raise(v,chosen===mode);indoors(game.bus,cam.position);cam.position.y=Math.min(cam.position.y,headroom(cam.position.x,cam.position.z));look(cam,v);cam.rotateX(rest);fov=portrait?74:52
 }else if(mode===2){
  bus.world(-9,railed&&sunk(game.bus.x,game.bus.y)?-3.9:5.2,2.1,w);bus.world(4.5,.2,1.7,v);cam.position.copy(w.sub(v).applyAxisAngle(up,pan).add(v));const rest=raise(v,chosen===mode);{const d=Math.min(9,...shelters.map(([x,y])=>Math.hypot(x-cam.position.x,y+cam.position.z))),k=clamp((7.5-d)/3.5,0,1);cam.position.y+=2.3*k*k*(3-2*k)}bus.world(-1.2,1.5,2,w);clearView(w,cam.position);indoors(game.bus,cam.position);cam.position.y=Math.min(cam.position.y,headroom(cam.position.x,cam.position.z));look(cam,v);cam.rotateX(rest);fov=portrait?78:50
 }else{const [x,y,z]=kit.inside;bus.world(x+lurch.x*.05,.1-lurch.y*.04,y,cam.position);bus.world(0,.15,z,v);look(cam,v);cam.rotateOnWorldAxis(up,-pan);nod(true);fov=portrait?86:68}
 clearing.value=mode===1||mode===2?1:0
 if(game.crash){const k=Math.max(0,1-(game.time-game.crash.time)*1.6);cam.rotateZ(Math.sin(game.time*38)*.03*k)}
 // A view from outside stays the way it was turned.
 if(pult.looks){pan=pult.look(pan,dt,mode===1||mode===2);tilt=pult.lift(tilt,dt,mode===1||mode===2)}else if(!drag&&(mode===0||mode===3)){const k=Math.exp(-dt*(b.v>1?1.6:.25));pan*=k;tilt*=k}
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
function loop(now,once){
 if(once!==true)requestAnimationFrame(loop)
 // Behind the map of the lines nothing is seen, and what is being saved needs all the strength.
 if(once!==true&&ready&&state==='menu'&&(atlas.open||covered()||saving())){last=now;return}
 if(hour==='kell'&&frame%600===0&&state==='run')light()
 const took=now-last,dt=clamp(took/1000,0,.05);last=now;frame++
 if(state==='run'&&once!==true&&took<120){slow+=(took-slow)*.03;if(frame%every===0)ease()}
 if(state==='menu'||state==='run'){
  if(state==='menu'&&game.phase!=='drive')game=new Shift(plan())
  controls(dt);for(let i=0;i<2;i++)game.step(dt/2,input);handle()
 }
 const b=game.bus
 game.blink=game.doors!=='closed'||game.stop&&!game.away&&game.left<45&&game.left>1&&b.v>.3?1:0
 bus.update(game,dt,game.crash?2:mode,input,game.aboard);lights(game.time)
 const poses=game.traffic.cars.map(c=>game.traffic.pose(c))
 game.traffic.cars.forEach((c,i)=>{const {at,h}=poses[i],m=cars[i];const away=Math.hypot(at[0]-game.bus.x,at[1]-game.bus.y);m.visible=!c.away&&away<(lean<1?230:340);if(m.userData.far){const far=away>55*lean;m.userData.far.visible=far;m.userData.fine.visible=!far}const [high,slope]=m.visible?under(at[0],at[1],h):[0,0];m.position.set(at[0],high,-at[1]);m.rotation.set(-Math.atan(slope),Math.atan2(Math.cos(h),-Math.sin(h)),0,'YXZ');if(m.visible)m.userData.update?.(c,game.time,away)})
 railway?.(game.traffic.trams,game.bus);elron?.(game);towing(game,dt)
 surroundings(game.bus.x,-game.bus.y,frame%15);if(frame%15===0){stretch(scene,renderer,game.bus.s,game.bus.x,game.bus.y);hill(scene,renderer,game.bus.x,game.bus.y,ready1);visit(scene,game.bus.x,game.bus.y,ready1)}
 view(dt,mode);people(dt);looking(game,cam);stir(game.time,game.bus.x,game.bus.y);beat(constable,game,bus,cam);strollers();if(state==='run'||state==='menu'){strolling(game,dt,cam);cycling(game,dt,cam,strolling.folk);const hit=dodging(game,dt,[...crowd,...walkers,...strolling.folk,...cycling.folk]);if(hit&&state==='run'&&!auto)game.scare(hit>1)};if(state==='run')chatter();sky.position.copy(cam.position);cam.updateMatrixWorld()
 bus.world(0,0,0,v);sun.target.position.set(v.x+Math.cos(b.h)*18,0,v.z-Math.sin(b.h)*18);sun.position.copy(sun.target.position).add(when==='hamar'?w.set(-150,44,-88):when==='oo'?w.set(88,78,112):w.set(70,105,82))
 sound.drive(game,input,state==='run',mode===1||mode===2,mode);if(state!=='menu')hud(dt)
 weather.step(game,state==='paused'||state==='done'?0:dt,cam,game.crash?2:mode,poses,frame%3,when)
 // Nothing moves any more in this frame: every place is worked out once, not once a picture.
 scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false
 // The rear-view cameras take turns, so that at most one extra picture is drawn per frame.
 const pic=lean<1?frame>>1:frame,seen=mode===0&&!(lean<1&&frame%2)&&(pic%4===0?bus.mirrors[0]:kit.outside&&pic%8===5?bus.mirrors[1]:game.doors!=='closed'?bus.monitor||bus.mirrors[1]:pic%4===2&&(game.bus.way<0||pic%8===2)?bus.monitor||bus.mirrors[1]:pic%4===1&&pan>.2?bus.mirrors[1]:pic%8===3?bus.saloon:null)
 if(seen){
  const inside=seen===bus.saloon||seen===bus.monitor&&game.doors!=='closed'
  if(inside)bus.show(true,game.aboard)
  if(seen===bus.saloon){const [x,y,z]=kit.cab.saloon;bus.world(x,.05,y,seen.cam.position);bus.world(8,.02,z,v);seen.cam.up.set(0,1,0);look(seen.cam,v)}
  else if(seen===bus.monitor){seen.aim(game,bus.world);seen.label(game)}else{const [x,y]=kit.cab.mirror;bus.world(x,seen.side*1.4,y,seen.cam.position);bus.world(12,seen.side*2.5,.6,v);look(seen.cam,v)}
  renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(seen.t);if(inside)renderer.setClearColor(0xaab6be);hidden(seen,()=>renderer.render(scene,seen.cam));renderer.setRenderTarget(null);renderer.setClearColor(0);renderer.shadowMap.autoUpdate=true
  if(inside)bus.show(false)
 }
 if(mode===0&&!game.crash)cam.layers.disable(2);else cam.layers.enable(2)
 if(mode===2)cam.layers.disable(3);else cam.layers.enable(3)
 renderer.render(scene,cam);scene.matrixWorldAutoUpdate=true
}
prizes.start(()=>sound.chime())
// A game controller does what the keys do, and moves about on the page (pult.js).
pult.join({state:()=>state,act,pause:()=>pause(),take(){if(auto){auto=false;mode=0}},map:atlas,sound(){if(sound.ac?.state==='suspended')sound.wake()},lost(text){pause();if(state==='paused')$('endText').textContent=text}})
load().catch(e=>{console.error(e);$('title').append(Object.assign(document.createElement('p'),{textContent:e.message}))})
