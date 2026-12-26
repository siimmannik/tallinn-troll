// The map of the city with every line that can be driven. It is made from the lines
// themselves: a new one turns up here on its own.
import {absent} from './salvesta.js'
import {kindOf,shown as people} from './masinad.js'
const known={81:'#3aa0f0',85:'#ffb13d',84:'#4fd08a',83:'#e77be0',72:'#ff7a5c',24:'#c4e538',5:'#8f9bff',2:'#2fe0dc',16:'#f2f5f8',36:'#ff9db8',63:'#d9a066',11:'#b83dff',73:'#30e030',T3:'#ff4a3d',40:'#ff0080',34:'#0d9488',T4:'#ff3d7f',T2:'#c0341d',T1:'#e0948a',T5:'#ff6a00',T6:'#a85f32',10:'#fff6a0',42:'#7a9a10',44:'#3b5bff'}
const STEP=36,$=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function cityMap({map,runs,numbers,run,t,take,first,start}){
 const wired=no=>kindOf(no+'v')==='troll',railway=no=>kindOf(no+'v')==='tramm',tone=no=>known[no]||'hsl('+numbers.indexOf(no)*137%360+' 75% 68%)'
 const box=$('citymap'),c=box.querySelector('canvas'),g=c.getContext('2d'),chips=box.querySelector('.chips')
 let no=run.slice(0,-1),way=run.slice(-1),land=null,lines=null,view=null,wide=0,high=0,badges=[],badgesAt=0,queued=false,room=null
 // Lines that share a street run side by side: each point knows how many share it and which
 // place is its own. The first of them says where the street is and which side is which.
 function lay(){
  const raw=numbers.map(n=>{const p=map.paths[n+'v'],by=p.lite?STEP/12:STEP,o=[];for(let i=0;i<p.x.length;i+=by)o.push([p.x[i],p.y[i]]);o.push([p.x.at(-1),p.y.at(-1)])
   return o.map((q,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(o.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return {x:q[0],y:q[1],hx:(b[0]-a[0])/l,hy:(b[1]-a[1])/l}})})
  const CELL=50,cells=new Map(),key=(x,y)=>Math.floor(x/CELL)*1e4+Math.floor(y/CELL);raw.forEach((l,n)=>l.forEach(p=>{const k=key(p.x,p.y);if(!cells.has(k))cells.set(k,[]);cells.get(k).push([n,p])}))
  return raw.map((l,n)=>{
   const spots=l.map(p=>{
    const near=new Map([[n,[0,p]]]);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const [m,q] of cells.get(key(p.x+i*CELL,p.y+j*CELL))||[]){const d=Math.hypot(q.x-p.x,q.y-p.y);if(m!==n&&d<34&&Math.abs(q.hx*p.hx+q.hy*p.hy)>.8&&d<(near.get(m)?.[0]??1e9))near.set(m,[d,q])}
    const all=[...near.keys()].sort((a,b)=>a-b),q=near.get(all[0])[1],k=all.indexOf(n)-(all.length-1)/2,along=(p.x-q.x)*q.hx+(p.y-q.y)*q.hy
    return [q.x+q.hx*along,q.y+q.hy*along,q.hy*k,-q.hx*k]
   })
   return spots.map((_,i)=>{const r=Math.min(3,i,spots.length-1-i),s=[0,0,0,0];for(let j=-r;j<=r;j++)spots[i+j].forEach((v,k)=>{s[k]+=v/(2*r+1)});return s})
  })
 }
 // A trolley line is drawn as two wires, a bus line as one road, a tram line as a railway with sleepers.
 const pen=()=>clamp(3.4+view.k*22,4,7),at=(x,y)=>[(x-view.x)*view.k+wide/2,high/2-(y-view.y)*view.k]
 const spot=p=>{const w=pen()+1.2,[x,y]=at(p[0],p[1]);return [x+p[2]*w,y-p[3]*w]}
 // The part of the screen that the card leaves free.
 function free(){const b=box.querySelector('.card').getBoundingClientRect(),h=box.querySelector('.top').getBoundingClientRect(),z=box.querySelector('.zoom').getBoundingClientRect();return b.width>wide*.7?[0,h.bottom,wide,b.top]:[b.right,0,wide,z.left>=b.right?z.top:high]}
 function fit(all=lines.flat()){
  const x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1])),[a,b,e,d]=free(),pad=Math.min(56,wide*.06)
  const k=Math.min((e-a-pad*2)/(x1-x0),(d-b-Math.min(pad,(d-b)*.09)*2)/(y1-y0));if(all.length>=lines.flat().length)room=k;view={k,x:(x0+x1)/2-((a+e)/2-wide/2)/k,y:(y0+y1)/2+((b+d)/2-high/2)/k}
 }
 function hold(){view.k=clamp(view.k,room*.8,room*14);view.x=clamp(view.x,-7500,13500);view.y=clamp(view.y,-9000,8500)}
 function trace(l,close){for(let i=0;i<l.length;i+=2){const x=(l[i]-view.x)*view.k+wide/2,y=high/2-(l[i+1]-view.y)*view.k;g[i?'lineTo':'moveTo'](x,y)}if(close)g.closePath()}
 // Each number stands on its own line where the others are far.
 function place(){
  const pts=lines.map(l=>l.map(spot)),out=[];badgesAt=view.k
  for(const [n,l] of pts.entries()){
   let best=null;for(let f=.04;f<=.97;f+=.03){const i=Math.round((l.length-1)*f),[x,y]=l[i];let d=60;for(const [m,o] of pts.entries())if(m!==n)for(let j=0;j<o.length;j+=2)d=Math.min(d,Math.hypot(o[j][0]-x,o[j][1]-y));for(const b of out){d=Math.min(d,Math.hypot(b.sx-x,b.sy-y)*.8-8);if(Math.abs(b.sx-x)<33&&Math.abs(b.sy-y)<25)d-=100}if(!best||d>best.d+.5)best={d,i,sx:x,sy:y,n}}
   out.push(best)
  }
  badges=out
 }
 function draw(){
  queued=false;if(box.hidden||!view)return
  const r=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(wide*r)||c.height!==Math.round(high*r)){c.width=Math.round(wide*r);c.height=Math.round(high*r)}
  g.setTransform(r,0,0,r,0,0);g.fillStyle='#14242d';g.fillRect(0,0,wide,high);g.lineCap=g.lineJoin='round'
  if(land){
   for(const [k,col] of [['green','#19312f'],['water','#0a3a52']]){g.fillStyle=col;g.beginPath();for(const p of land[k])for(const q of p)trace(q,true);g.fill('evenodd')}
   for(const k of [2,1,0]){g.strokeStyle=['#3b525f','#304651','#273b46'][k];g.lineWidth=clamp([14,10,7][k]*view.k,[1.5,1,.6][k],[7,5,4][k]);g.beginPath();for(const l of land.roads[k])trace(l);g.stroke()}
  }
  const w=pen(),mine=numbers.indexOf(no),pts=lines.map(l=>l.map(spot)),line=(n,wide,col)=>{g.beginPath();pts[n].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.lineWidth=wide;g.strokeStyle=col;g.stroke()}
  const inner=(n,k,wide,col)=>{if(wired(k))line(n,wide*.3,col);else if(railway(k)){g.setLineDash([wide*.9,wide*1.5]);g.lineCap='butt';line(n,wide*.5,col);g.lineCap='round';g.setLineDash([])}}
  g.globalAlpha=.72;numbers.forEach((k,n)=>{if(n!==mine){line(n,w,tone(k));inner(n,k,w,'#14242d')}});g.globalAlpha=1;line(mine,w+7,'#0d1a22');line(mine,w+2.5,tone(no));inner(mine,no,w+2.5,'#0d1a22')
  // The stops of the chosen line; its ends always have their names, the rest where there is room.
  const p=map.paths[no+way],list=map.stops[no+way],l=lines[mine],dots=list.map(([,s])=>{const i=Math.min(p.x.length-1,Math.round(p.lite?s/12:s));let b=null,far=1e9;for(const q of l){const d=Math.hypot(q[0]-p.x[i],q[1]-p.y[i]);if(d<far){far=d;b=q}}return spot(b)}),last=list.length-1
  if(Math.abs(Math.log(view.k/badgesAt||9))>.12)place()
  const shown=badges.map(b=>{const [x,y]=pts[b.n][b.i];return {n:b.n,x,y}}),taken=[...shown.map(b=>[b.x-17,b.y-13,b.x+17,b.y+13]),...['.card','.zoom','.shut','h2'].map(q=>{const b=box.querySelector(q).getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]})]
  dots.forEach(([x,y],i)=>{const end=!i||i===last;if(!end&&view.k<.034)return;g.beginPath();g.arc(x,y,end?6.5:clamp(w*.62,2.6,4.5),0,7);g.fillStyle='#fff';g.fill();if(end){g.lineWidth=3.5;g.strokeStyle='#0d1a22';g.stroke()}})
  g.textAlign='left'
  for(const i of [0,last,...[...list.keys()].slice(1,-1)]){
   const end=!i||i===last,[x,y]=dots[i];if(!end&&view.k<.05||x<-90||x>wide+90||y<-20||y>high+20)continue
   g.font=(end?'750 15px':'600 12.5px')+' Inter,Arial';const m=g.measureText(list[i][0]).width,o=[[12,5],[-m-12,5],[-m/2,-13],[-m/2,24],...end?[[-m/2,-28],[-m/2,40],[-m/2,-42],[-m/2,56]]:[]].map(([a,b])=>{const u=end&&a<0&&a>-m?clamp(x+a,6,wide-m-6):x+a;return [u,y+b-12,u+m,y+b+3]}).filter(q=>!taken.some(z=>q[0]<z[2]+3&&q[2]>z[0]-3&&q[1]<z[3]+2&&q[3]>z[1]-2)&&q[0]>4&&q[2]<wide-4)
   if(!o.length)continue
   const over=q=>pts[mine].filter(([a,b])=>a>q[0]-2&&a<q[2]+2&&b>q[1]-2&&b<q[3]+2).length+dots.filter(([a,b])=>a>q[0]-4&&a<q[2]+4&&b>q[1]-4&&b<q[3]+4).length*3,q=o.sort((a,b)=>over(a)-over(b))[0]
   taken.push(q);g.lineWidth=4;g.strokeStyle='#0d1a22e6';g.strokeText(list[i][0],q[0],q[3]-3);g.fillStyle=end?'#fff':'#d5e1e8';g.fillText(list[i][0],q[0],q[3]-3)
  }
  // Names of the districts, where nothing else is.
  if(land){g.font='650 13px Inter,Arial';g.fillStyle='#7f98a5';for(const [n,x,y] of land.places){const [u,v]=at(x,y),m=g.measureText(n).width/2,q=[[0,0],[0,-26],[0,26],[-60,0],[60,0]].map(([a,b])=>[u+a-m,v+b-12,u+a+m,v+b+4]).find(q=>q[0]>4&&q[2]<wide-4&&!taken.some(z=>q[0]<z[2]+3&&q[2]>z[0]-3&&q[1]<z[3]+2&&q[3]>z[1]-2)&&!pts.some(l=>l.some(([a,b])=>a>q[0]-6&&a<q[2]+6&&b>q[1]-5&&b<q[3]+5)));if(q)g.fillText(n,q[0],q[3]-4)}}
  g.textAlign='center';for(const b of shown.sort((a,b)=>(a.n===mine)-(b.n===mine))){const big=b.n===mine?1.2:1;const k=numbers[b.n],half=(wired(k)?17:railway(k)?13:15)*big,tall=(railway(k)?13:11)*big;g.beginPath();g.roundRect(b.x-half,b.y-tall,half*2,tall*2,wired(k)||railway(k)?tall:4);g.fillStyle=tone(numbers[b.n]);g.fill();g.lineWidth=2;g.strokeStyle='#0d1a22';g.stroke();g.fillStyle='#0d1a22';g.font='800 '+18*big+'px Barlow';g.fillText(people(k),b.x,b.y+6.4*big)}
 }
 const redraw=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}}
 function size(){if(box.hidden)return;wide=box.clientWidth;high=box.clientHeight;fit();badgesAt=0;redraw()}
 function pick(n,w=way){
  no=n;way=w;const p=map.paths[no+way],k=(p.x.length-1)*(p.lite?12:1)/1000,near=p.x.reduce((a,x,i)=>i?a+Math.hypot(x-p.x[i-1],p.y[i]-p.y[i-1]):0,0)/1000
  $('mapRoute').textContent=first(no+way)+' → '+runs[no+way].to;$('mapFacts').textContent=(near||k).toFixed(1).replace('.',t('comma'))+' km · '+map.stops[no+way].length+' '+t('stopsCount')
  for(const b of chips.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.no===no)
  $('mapGo').disabled=absent(no)
  redraw()
 }
 const chip=n=>{const b=document.createElement('button');b.dataset.no=n;b.textContent=people(n);b.title=runs[n+'t'].to+' – '+runs[n+'v'].to;b.className=kindOf(n+'v');b.style.setProperty('--tone',tone(n));b.onclick=()=>{pick(n);if(view.k>room*1.05){fit(lines[numbers.indexOf(n)]);hold();redraw()}};return b}
 chips.replaceChildren(...['tramm','troll','buss'].flatMap(k=>{const own=numbers.filter(n=>kindOf(n+'v')===k),h=document.createElement('span');h.className=k;h.textContent=t(k+'Lines');return own.length?[h,...own.map(chip)]:[]}))
 $('mapTurn').onclick=()=>pick(no,way==='v'?'t':'v')
 $('mapGo').onclick=()=>{if(no+way===run){close();start()}else{$('mapGo').disabled=true;$('mapGo').textContent=t('changing');take(no+way,true)}}
 // One finger moves the map, two of them or the wheel make it larger; a tap chooses the line under it.
 const fingers=new Map();let moved=0
 const zoom=(x,y,by)=>{const k=view.k;view.k=clamp(k*by,room*.8,room*14);const f=1/k-1/view.k;view.x+=(x-wide/2)*f;view.y-=(y-high/2)*f;hold();redraw()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(!fingers.size)moved=0;fingers.set(e.pointerId,[e.clientX,e.clientY])}
 c.onpointermove=e=>{
  const was=fingers.get(e.pointerId);if(!was)return
  const now=[e.clientX,e.clientY],dx=now[0]-was[0],dy=now[1]-was[1];moved+=Math.hypot(dx,dy)
  if(fingers.size===2){const [o]=[...fingers].filter(([k])=>k!==e.pointerId).map(f=>f[1]);moved=99;view.x-=dx/2/view.k;view.y+=dy/2/view.k;fingers.set(e.pointerId,now);zoom((o[0]+now[0])/2,(o[1]+now[1])/2,Math.max(1,Math.hypot(now[0]-o[0],now[1]-o[1]))/Math.max(1,Math.hypot(was[0]-o[0],was[1]-o[1])));return}
  fingers.set(e.pointerId,now);if(fingers.size>1||moved<6)return
  view.x-=dx/view.k;view.y+=dy/view.k;hold();redraw()
 }
 const up=e=>{
  if(!fingers.delete(e.pointerId)||fingers.size||moved>=6||e.type!=='pointerup')return
  let best=26,hit=null;const x=e.clientX,y=e.clientY;for(const b of badges){const [u,v]=spot(lines[b.n][b.i]);if(Math.abs(u-x)<20&&Math.abs(v-y)<17){best=0;hit=numbers[b.n]}}
  if(!hit)lines.forEach((l,n)=>{for(let i=1;i<l.length;i++){const a=spot(l[i-1]),b=spot(l[i]),u=b[0]-a[0],v=b[1]-a[1],f=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1),0,1),d=Math.hypot(a[0]+u*f-x,a[1]+v*f-y);if(d<best){best=d;hit=numbers[n]}}})
  if(hit)pick(hit)
 }
 c.onpointerup=c.onpointercancel=up
 c.addEventListener('wheel',e=>{e.preventDefault();zoom(e.clientX,e.clientY,Math.exp(-clamp(e.deltaY,-120,120)*(e.ctrlKey?.01:.0022)))},{passive:false})
 const middle=()=>{const [a,b,e,d]=free();return [(a+e)/2,(b+d)/2]}
 $('mapIn').onclick=()=>zoom(...middle(),1.6);$('mapOut').onclick=()=>zoom(...middle(),1/1.6)
 function close(){box.hidden=true;$('openMap').focus({preventScroll:true})}
 box.querySelector('.shut').onclick=close
 addEventListener('keydown',e=>{if(box.hidden)return;if(e.key==='Escape')close();e.stopImmediatePropagation()},true)
 addEventListener('resize',size)
 return {
  get open(){return !box.hidden},close,
  // For a game controller: so many pixels along, and larger or smaller.
  move(x,y,by){view.x+=x/view.k;view.y-=y/view.k;zoom(...middle(),by)},
  show(){box.hidden=false;lines??=lay();pick(no,way);size();if(!land)fetch('linnakaart.json').then(r=>r.json()).then(d=>{land=d;redraw()}).catch(()=>{});document.fonts?.ready.then(redraw)}
 }
}
