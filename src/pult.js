// A game controller, by the browser's own Gamepad API. Until one is plugged in there is nothing
// here but a listener that waits for it; from then on it is read once a frame, also behind the
// menu and the map, where the game itself draws nothing.
import {t,language} from './text.js'
import {words} from './pultitekst.js'
import {poled,buss,railed} from './road.js'
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),T=k=>words[language()][k]
// The order of the buttons is the standard one: 0–3 right hand, 4–7 shoulders and triggers, 8 and 9
// the small ones in the middle, 10 and 11 the sticks pressed in, 12–15 the cross.
const names={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3'],ps:['cross','ring','square','triangle','L1','R1','L2','R2','Share','Options','L3','R3']}
const drive={0:'doors',2:'poles',3:'camera',4:'horn',5:'wiper',8:'list',11:'mute',12:'mic',13:'gear',14:'assist',15:'tow'},OK=0,BACK=1,PAUSE=9
// Which button does the work of a key.
const keys={E:0,Space:1,P:2,C:3,H:4,V:5,S:6,W:7,L:8,Esc:9,M:11,K:12,T:13,R:14,B:15,D:'steer',go:0}
const shapes={cross:'<path d="M5 5 15 15M15 5 5 15"/>',ring:'<circle cx="10" cy="10" r="6"/>',square:'<path d="M4.5 4.5h11v11h-11z"/>',triangle:'<path d="M10 3.6 16.6 15H3.4z"/>'}
let host=null,on=false,kind='xbox',ps5=false,raf=0,mine=-1,busy=0,last=0,was=new Map(),rest=null,rumble=true,shaken=0,stop=false,at=null,root=null,again=0,way='',moved=0,movedAt=0,box=null
const seen=new Map(),val={gas:0,brake:0,turn:0,look:0,lift:0}
try{rumble=localStorage.getItem('troll-varin')!=='0'}catch{}

// ---- How a button looks: the letters of an Xbox pad, the signs of a PlayStation one.
const svg=(s,c)=>'<svg viewBox="0 0 20 20" class="'+c+'" aria-hidden="true">'+s+'</svg>'
function face(n){
 if(n==='steer'||n==='look')return (n==='steer'?'L':'R')+(kind==='xbox'?'S':'')+(n==='steer'?' ↔':' ↔ ↕')
 if(n>11)return svg('<path class="arms" d="M6.8 1h6.4v5.8H19v6.4h-5.8V19H6.8v-5.8H1V6.8h5.8z"/><path class="arm" d="M6.8 1h6.4v6.6L10 10.4 6.8 7.6z" transform="rotate('+[0,180,270,90][n-12]+' 10 10)"/>','cross4')
 if(n===8&&kind==='ps'&&ps5)return 'Create'
 const s=names[kind][n];return shapes[s]?svg(shapes[s],s):n<4?'<b class="'+s+'">'+s+'</b>':s
}
const round=n=>n<4||n>11
function paint(e){
 const n=keys[e.dataset.key],pad=on&&n!==undefined;e.classList.toggle('nupp',pad);e.classList.toggle('ring',pad&&round(n))
 if(pad)e.innerHTML=face(n);else e.textContent=e.dataset.was
}
const repaint=()=>{for(const e of document.querySelectorAll('[data-key]'))paint(e)}
function mark(e,key,was=key){e.dataset.key=key;e.dataset.was=was;paint(e);return e}
const badge=n=>'<span class="nupp'+(round(n)?' ring':'')+'">'+face(n)+'</span>'

// ---- Who drives: the last one touched, the pad or the keys, the mouse and the finger.
function use(v){
 if(v===on)return
 on=v;document.body.classList.toggle('pult',v);try{v?sessionStorage.setItem('troll-pult',kind+(ps5?5:'')):sessionStorage.removeItem('troll-pult')}catch{}
 moved=0;if(!v){let_go();rest=null;$('valik')?.remove()}
 repaint();legend();overview()
}
const let_go=()=>{val.gas=val.brake=val.turn=val.look=val.lift=0;stop=false}
const off=()=>{if(on)use(false)}
// These listen before all others: the map keeps the keys to itself.
addEventListener('keydown',off,true);addEventListener('pointerdown',off,true);addEventListener('wheel',off,{capture:true,passive:true})
addEventListener('pointermove',e=>{if(!on||e.pointerType!=='mouse')return;if(e.timeStamp-movedAt>400)moved=0;movedAt=e.timeStamp;moved+=Math.abs(e.movementX)+Math.abs(e.movementY);if(moved>12)use(false)},true)

const pads=()=>{try{return [...navigator.getGamepads?.()||[]].filter(p=>p&&p.connected!==false&&p.mapping==='standard'&&p.buttons.length>15&&p.axes.length>3)}catch{return []}}
function whose(p){
 const id=p.id||'',k=/054c|playstation|dualshock|dualsense|^wireless controller/i.test(id)?'ps':'xbox',five=/0ce6|0df2|dualsense/i.test(id);mine=p.index
 if(k!==kind||five!==ps5){kind=k;ps5=five;if(on)try{sessionStorage.setItem('troll-pult',k+(five?5:''))}catch{}repaint();legend()}
 overview()
}
const pressed=b=>b.pressed||b.value>.5
function wake(){if(!raf&&host&&pads().length){last=performance.now();raf=requestAnimationFrame(tick)}}
addEventListener('gamepadconnected',wake)

function tick(now){
 raf=0;const all=pads(),dt=clamp((now-last)/1000,0,.05);last=now
 if(mine>=0&&!all.some(p=>p.index===mine)){mine=-1;const lost=on;if(lost){if(host.state()==='run')host.lost(T('lost'));use(false)}overview()}
 for(const k of was.keys())if(!all.some(p=>p.index===k))was.delete(k)
 if(!all.length)return
 raf=requestAnimationFrame(tick)
 let p=null,fresh=null,met=false
 for(const q of all){
  const d=q.buttons.map(pressed),old=was.get(q.index);was.set(q.index,d);if(!old&&d.some(Boolean))met=true
  // The press by which a browser first finds the pad only shows where one is, unless the pad was in use before the page was loaded anew.
  const e=d.map((v,i)=>v&&!(old?old[i]:!on));if(q.index===mine){p=q;fresh=e;if(d.some(Boolean)||q.axes.some(a=>Math.abs(a)>.3))busy=now}else if(!old||e.some(Boolean))seen.set(q.index,e);else seen.delete(q.index)
 }
 // One pad at a time. Some computers show the same one twice, so another takes over only when this one rests.
 if(!p||now-busy>1500)for(const q of all)if(q.index!==mine&&seen.has(q.index)&&(!p||!p.buttons.some(pressed))){p=q;fresh=seen.get(q.index);busy=now;whose(q);break}
 seen.clear();if(!p)return
 // Somebody else's window is in front: the pad belongs to that one.
 if(!document.hasFocus()){let_go();return}
 const now6=[...p.axes.slice(0,4),p.buttons[6].value,p.buttons[7].value];rest=rest?rest.map((v,i)=>Math.abs(now6[i])<Math.abs(v)?now6[i]:v):now6
 const any=met||fresh.some(Boolean);if(p.buttons.some(pressed))host.sound()
 if(!on){
  if(!any&&!now6.some((v,i)=>Math.abs(v-rest[i])>.3))return
  use(true);if(host.state()!=='run'){settle();return}
 }
 const [lx,ly,rx,ry]=now6.map(v=>{const a=Math.max(0,Math.abs(v)-.13)/.85;return Math.sign(v)*Math.min(1,a)}),held=p.buttons.map(pressed)
 root=over();if(at!==root)settle()
 const driving=host.state()==='run'&&(!root||root.id==='mic')
 if(driving){
  // The stick is short: finer near the middle than the wheel on the screen.
  val.turn=railed?0:Math.sign(lx)*Math.abs(lx)**1.7;val.gas=pedal(now6[5]);val.brake=pedal(now6[4]);val.look=Math.sign(rx)*Math.abs(rx)**1.4;val.lift=Math.sign(ry)*Math.abs(ry)**1.4
  if(!held[BACK])stop=false;else if(fresh[BACK]&&!root)stop=true
  if(val.gas>.2||val.brake>.2||Math.abs(val.turn)>.15||stop)host.take()
  for(const n in drive)if(fresh[n]&&!(root&&(n==OK||n>11))){host.act[drive[n]]();if(n==8)$('list').querySelector('.now')?.scrollIntoView({block:'center'})}
  if(ry&&!$('list').hidden)$('list').scrollTop+=ry*dt*900
  if(fresh[PAUSE]){host.pause();return}
 }else let_go()
 if(!root)return
 // On the page the cross and the left stick lead from one thing to the next; over the running game only the cross does.
 const side=held[15]-held[14]||(driving||Math.abs(lx)<.45||Math.abs(ly)>Math.abs(lx)?0:Math.sign(lx)),down=held[13]-held[12]||(driving||Math.abs(ly)<.45||Math.abs(lx)>=Math.abs(ly)?0:Math.sign(ly)),w=down?'y'+down:side?'x'+side:''
 if(w!==way){way=w;again=now+420;if(w)go(down?0:side,down)}else if(w&&now>again){again=now+110;go(down?0:side,down)}
 if(root.id==='citymap'){if(rx||ry||val.gas||val.brake||now6[5]>.05||now6[4]>.05)host.map.move(rx*dt*700,ry*dt*700,Math.exp((pedal(now6[5])-pedal(now6[4]))*dt*1.6))}
 else if(ry&&!driving){const e=reel();if(e)e.scrollTop+=ry*dt*1100}
 if(fresh[OK])accept();else if(fresh[BACK]||fresh[PAUSE]&&root.id==='end')back(fresh[PAUSE])
}
const pedal=v=>clamp((v-.04)/.94,0,1)

// ---- The page: what lies on top, and where one is on it.
const shows=e=>e.getClientRects().length>0
function over(){
 const s=host.state();if(!$('citymap').hidden)return $('citymap')
 if(s==='run'&&$('end').hidden)return $('mic').hidden?null:$('mic')
 return [...document.querySelectorAll('section.panel')].filter(shows).pop()||null
}
const spots=r=>[...r.querySelectorAll('button,select,input')].filter(e=>!e.disabled&&shows(e))
const first=r=>r.id==='title'?$($('resume').hidden?'start':'resume'):r.id==='end'?$('again'):r.querySelector(r.id==='mic'?'.fits':/^(citymap|valik|diary)$/.test(r.id)?'[aria-pressed=true]':'button:not([hidden]),input')||spots(r)[0]
const places=new Map()
// A panel that has just come up: back to where one was on it, otherwise to what is most likely wanted.
function settle(){
 root=over();if(!root||root.id==='mic'||root.id==='end')places.clear();const same=at===root;at=root;legend();if(!root||same&&root.contains(document.activeElement))return
 const e=places.get(root);(e&&shows(e)&&!e.disabled?e:first(root))?.focus({preventScroll:!/^(title|citymap|valik)$/.test(root.id)})
}
// What can be scrolled on it: the panel itself or a list inside.
const reel=()=>[root,...root.querySelectorAll('ol')].find(e=>shows(e)&&e.scrollHeight>e.clientHeight+4)
const area=e=>(e.closest('label')||e).getBoundingClientRect()
function go(x,y){
 const e=document.activeElement;if(!root.contains(e)||e===root)return settle0()
 const a=area(e),l=y&&reel(),r=l&&l.getBoundingClientRect()
 // What is out of sight is scrolled to first, and a list between here and there is read through.
 if(l&&(l===root?y>0?a.top>r.bottom-12:a.bottom<r.top+12:y>0?a.top<r.top&&l.scrollTop<l.scrollHeight-l.clientHeight-2:a.top>r.top&&l.scrollTop>2)){l.scrollTop+=y*110;return}
 let best=null,least=1e9
 for(const o of spots(root)){
  if(o===e)continue;const b=area(o),far=x>0?b.left-a.right:x<0?a.left-b.right:y>0?b.top-a.bottom:a.top-b.bottom;if(far<-5)continue
  const aside=x?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right);if(x&&aside)continue
  const cost=far+aside*2+Math.abs(x?b.top+b.bottom-a.top-a.bottom:b.left+b.right-a.left-a.right)*.08;if(cost<least){least=cost;best=o}
 }
 if(!best){if(l)l.scrollTop+=y*110;return}
 best.focus({preventScroll:true});(best.closest('label')||best).scrollIntoView({block:'nearest'})
}
const settle0=()=>first(root)?.focus({preventScroll:true})
function accept(){
 const e=document.activeElement;if(!root.contains(e)||e.disabled)return settle0()
 places.set(root,e);if(e.tagName==='SELECT')options(e);else{e.click();legend()}
}
function back(menu){
 if(root.id==='title')return
 if(root.id==='valik')return root.remove()
 if(root.id==='mic')return host.act.mic()
 // A pause goes on, a finished ride ends on the start page; a collision leaves only one way.
 if(root.id==='end'){const s=host.state();if(s==='paused')$('again').click();else if(s==='done'&&!menu)$('quit').click();return}
 const e=root.querySelector('.shut')||root.querySelector('.go');e?.click()
}
// A browser's own list of choices cannot be opened or walked through with a pad, so it gets one here.
function options(s){
 const list=document.createElement('section'),h=document.createElement('h2');list.id='valik';list.className='panel';h.textContent=s.closest('div').querySelector('label')?.textContent||'';list.append(h)
 for(const o of s.options){const b=document.createElement('button');b.textContent=o.textContent;b.setAttribute('aria-pressed',o.selected);b.onclick=()=>{list.remove();if(s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))}};list.append(b)}
 document.body.append(list);settle()
}
// What the buttons do on this page, in the corner.
function legend(){
 let e=$('abi');if(!e){e=document.createElement('div');e.id='abi';document.body.append(e)}
 e.hidden=!on||!root;if(e.hidden)return
 const m=root.id==='citymap',stuck=root.id==='title'||root.id==='end'&&host.state()==='run'
 e.innerHTML=[[badge(OK),T('pick')],...stuck?[]:[[badge(BACK),T('back')]],...m?[['<span class="nupp">'+(kind==='xbox'?'RS':'R')+'</span>',T('move')],[badge(6)+badge(7),T('size')]]:root.id!=='mic'&&reel()?[['<span class="nupp">'+(kind==='xbox'?'RS':'R')+' ↕</span>',T('scroll')]]:[]].map(([b,w])=>'<span>'+b+' '+w+'</span>').join('')
}
// The buttons on the page of settings, as long as a pad is plugged in.
function overview(){
 if(!host)return
 if(!box){box=document.createElement('div');box.id='pult';box.innerHTML='<label class="switch"><input type="checkbox"><span><b></b><small></small></span></label><b></b><ul></ul>';$('setup').querySelector('.keys').before(box);const c=box.querySelector('input');c.checked=rumble;c.onchange=()=>{rumble=c.checked;try{localStorage.setItem('troll-varin',rumble?'1':'0')}catch{}feel('curb')}}
 box.hidden=mine<0;$('setup').querySelector('.keys').hidden=on&&mine>=0;if(mine<0)return
 const [title,small,head]=[box.querySelector('b'),box.querySelector('small'),box.lastChild.previousSibling];title.textContent=T('rumble');small.textContent=T('rumbleHint');head.textContent=T('pad')
 const rows=[[7,t('gas')],[6,t('brake')],...railed?[]:[['steer',T('steer')]],['look',T('look')],[0,t('doors')],[1,T('stop')],...poled||railed?[[2,t('poles')]]:[],[3,t('camera')],[4,t('horn')],[5,t('wiper')],[12,t('mic')],...railed?[]:[[13,t('gear')],[14,t('assist')],[15,t('tow')]],[8,t('stopList')],[11,t('sound')],[9,t('paused')]]
 box.lastChild.innerHTML=rows.map(([n,w])=>'<li>'+badge(n)+'<span>'+w+'</span></li>').join('')
}

// ---- Light and short: milliseconds, the heavy motor and the fine one.
const taps={curb:[150,.25,.45],pothole:[130,.45,.35],crash:[380,.85,.8],wall:[260,.65,.6],tree:[240,.6,.55],post:[220,.55,.5],parked:[260,.65,.6],stop:[110,.12,.30]}
function feel(k){
 const a=taps[k];if(!on||!rumble||!a)return
 // The emergency brake asks again every frame.
 const now=performance.now();if(k==='stop'&&now<shaken)return
 shaken=now+a[0]-10;try{pads().find(p=>p.index===mine)?.vibrationActuator?.playEffect?.('dual-rumble',{startDelay:0,duration:a[0],strongMagnitude:a[1],weakMagnitude:a[2]})?.catch?.(()=>{})}catch{}
}

export const pult={
 get on(){return on},get gas(){return val.gas},get brake(){return val.brake},get turn(){return val.turn},get stop(){return stop},feel,
 // Where the driver looks: in the cab as far as the stick is pushed, outside round and round.
 look(pan,dt,outside){return outside?pan-val.look*dt*1.9:pan+(val.look*1.55-pan)*(1-Math.exp(-dt*7))},
 // Up and down: the stick pushed forward looks up.
 lift(tilt,dt,outside){return outside?tilt+val.lift*dt*1.3:tilt+(-val.lift*.8-tilt)*(1-Math.exp(-dt*7))},
 get looks(){return val.look!==0||val.lift!==0},
 // A small label with a key on it, or with the button that does the same.
 key:(key,was)=>mark(document.createElement('kbd'),key,was),
 // A tip that names keys by their letters, such as (E). `fill` puts in the numbers and the names,
 // which may have single letters of their own.
 write(e,text,fill){
  if(!on){e.textContent=fill(text);return}
  e.textContent='';let from=0;text.replace(/(^|[^\p{L}\d])([EPTCKHVRMLBWSD])(?=$|[^\p{L}\d])/gu,(m,a,k,i)=>{e.append(fill(text.slice(from,i+a.length)),mark(document.createElement('span'),k));from=i+m.length;return m});e.append(fill(text.slice(from)))
 },
 tip:k=>on&&!buss&&!railed?T('m')[k]:undefined,
 // `h`: state(), act, pause(), lost(text), take(), sound() and the map.
 join(h){
  host=h;for(const k of document.querySelectorAll('#actions kbd'))mark(k,k.textContent)
  $('lang').addEventListener('click',()=>{overview();legend()})
  // Another line or vehicle loads the page anew, and a browser hides the pad until it is touched again.
  let k=null;try{k=sessionStorage.getItem('troll-pult')}catch{}if(k){kind=k.startsWith('ps')?'ps':'xbox';ps5=k==='ps5';use(true);root=over();settle()}
  wake()
 }
}
