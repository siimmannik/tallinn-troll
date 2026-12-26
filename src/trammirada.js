// The tram track as it lies in the ground: grooved rails set in the asphalt of a street, in paving or in grass, and
// sleepers on gravel in the tunnel. What lies between the rails is known from the aerial photograph (tools/trammipind.py).
import * as T from 'three'
import {mats,canvas,rand} from './mesh.js'
import {main,opp,paved,walked,lawn,city,railed} from './road.js'
import {sunk,vault,underground,shade} from './tunnel.js'
import {BED,SIDE,setDeck,deck} from './tekk.js'
import {deck as lid} from './viru.js'
import data from './rada.json' with {type:'json'}
const cells=data.kinds.map(l=>{const s=new Set();let v=0;for(const d of l)s.add(v+=d);return s})
const RAIL=.5335,HALF=1.25,STEP=3
// The one stretch of line 2 with concrete between the rails and patterned blocks between the tracks: by Rotermann, from
// Vanasadam to Laeva (the aerial photo shows it nowhere else). Along the middle of the outward track.
const blocky=[[2245.4,1279.2,2242.3,1268.6,2238.7,1257.2,2235.4,1246.7,2232.1,1236.2,2228.8,1225.7,2224.4,1214.5,2218.6,1205.2],[2101.4,1143.6,2096.1,1133.0,2095.3,1121.0,2097.3,1109.2,2101.0,1097.8,2105.0,1086.5,2109.5,1074.3,2113.6,1063.0,2117.5,1051.7,2121.5,1040.4,2125.6,1029.1,2129.8,1017.8,2133.9,1006.6,2138.1,995.3,2142.2,984.1,2146.4,972.8,2150.5,961.5,2154.9,949.3,2159.0,938.0,2163.0,926.7,2166.4,915.2,2167.7,903.3,2166.5,891.4]]
const along=(l,x,y)=>{for(let i=0;i+3<l.length;i+=2){const u=l[i+2]-l[i],v=l[i+3]-l[i+1],q=u*u+v*v,k=((x-l[i])*u+(y-l[i+1])*v)/q;if(k>=-.001&&k<=1.001&&Math.abs((x-l[i])*v-(y-l[i+1])*u)/Math.sqrt(q)<6)return true}return false}
const halt=(x,y)=>railed&&blocky.some(l=>along(l,x,y))
// The old track of Tartu maantee: cracked concrete between the rails, wavy blocks with weeds in the joints beside them.
const worn=[2450.4,2.6,2465.2,-10.9,2480.9,-23.1,2498.0,-33.6,2515.6,-43.0,2532.5,-51.6,2550.4,-60.6,2568.4,-69.3,2586.6,-77.7,2604.9,-85.8,2623.3,-93.5,2641.8,-101.2,2660.2,-108.9,2678.7,-116.7,2696.2,-124.1,2714.5,-132.0,2733.0,-139.7,2751.3,-147.7,2769.0,-156.9,2786.0,-167.5,2801.8,-179.8,2816.9,-192.8,2832.0,-206.0,2847.5,-218.7,2862.2,-230.7,2877.7,-243.4,2893.1,-256.1,2908.5,-268.9,2923.9,-281.6,2939.3,-294.4,2954.7,-307.1,2970.1,-319.9,2985.6,-332.6,3000.2,-344.6,3015.7,-357.3,3031.2,-369.9,3046.7,-382.6,3062.2,-395.3,3077.6,-407.9,3093.1,-420.6,3108.6,-433.2,3124.1,-445.9,3139.6,-458.6,3154.2,-470.7,3169.6,-483.5,3185.2,-495.9,3200.4,-509.0,3215.7,-521.9,3231.0,-534.8,3246.2,-547.7,3261.5,-560.6,3276.8,-573.5,3291.1,-586.0,3306.2,-599.1,3321.2,-612.3,3336.5,-625.2,3353.8,-635.1]
// The loop at the airport: dark concrete, also below the canopy of the stop (viru.js).
const turn=[4453.8,-1591.6,4451.0,-1599.1,4449.3,-1606.9,4448.5,-1614.9,4448.3,-1622.9,4448.2,-1630.9,4449.2,-1638.8,4453.0,-1645.7,4459.3,-1650.6,4467.0,-1652.7,4474.9,-1653.0,4482.9,-1653.1,4490.9,-1653.2,4498.9,-1653.2,4506.9,-1653.4,4514.9,-1653.5,4522.9,-1653.6,4530.9,-1652.6,4538.0,-1649.2,4543.8,-1643.6,4547.6,-1636.7,4549.0,-1628.8,4547.8,-1620.9]
// 'paved' the street itself, 'grass', 'stone', 'gravel', 'slab' by Rotermann, 'worn' or 'dark'.
const kind=(x,y)=>{
 if(paved(x,y))return 'paved'
 if(railed&&sunk(x,y))return 'gravel'
 if(halt(x,y))return 'slab'
 // Below the deck of Linnahall nothing grows, and the aerial photo does not see there.
 if(railed&&lid(x,y)<2)return 'stone'
 if(railed&&along(worn,x,y))return 'worn'
 if(railed&&along(turn,x,y))return 'dark'
 const k=(Math.floor(x/4)+4096)*8192+Math.floor(y/4)+4096
 return cells[0].has(k)?'grass':cells[1].has(k)?'stone':walked(x,y)?'stone':'grass'
}
function materials(){
 if(mats.rail)return
 const over={vertexColors:true,transparent:true,depthWrite:false},L=(name,p)=>mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,...p}),{name}),grit=(c,r,w,h,n,a)=>{for(let i=0;i<n;i++){const k=r();c.fillStyle=k<.45?'rgba(0,0,0,'+a+')':'rgba(255,250,240,'+a+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}}
 // A grooved rail from above, 20 cm across: the ragged joint beside it, the worn head, the groove and its lip.
 const rail=(edge,seed,head=['#5b554e','#86837d','#a9a8a4'])=>canvas(128,512,(c,w,h)=>{
  const r=rand(seed);c.clearRect(0,0,w,h)
  for(let y=0;y<h;y+=3){const a=9+r()*7,b=9+r()*7;c.fillStyle=edge;c.fillRect(a,y,w-a-b,3)}
  const bar=(x0,x1,col)=>{c.fillStyle=col;c.fillRect(x0,0,x1-x0,h)}
  bar(27,72,head[0]);bar(33,66,head[1]);bar(40,58,head[2]);bar(72,93,'#141312');bar(93,103,'#5f574e')
  for(let i=0;i<420;i++){c.fillStyle=r()<.5?'rgba(94,62,38,.30)':'rgba(40,38,36,.22)';c.fillRect(27+r()*74,r()*h,1+r()*4,3+r()*26)}
 })
 const top={...over,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}
 L('rail',{map:rail('rgba(34,33,32,.86)',5),...top})
 L('vanarail',{map:rail('rgba(24,22,20,.92)',13,['#6d6a66','#a3a5a6','#c9cdd0']),...top})
 L('rohurail',{map:rail('rgba(70,60,44,.92)',9),...top})
 // Beside a rail in the grass: gravel and bare soil with blades reaching over it.
 L('narmas',{...over,polygonOffset:true,polygonOffsetFactor:-1.2,polygonOffsetUnits:-2,map:canvas(256,512,(c,w,h)=>{const r=rand(31);c.clearRect(0,0,w,h);for(let i=0;i<9000;i++){const d=(r()+r()+r()-1.5)/1.5,k=62+r()*78;c.fillStyle='rgba('+[k*1.05,k*.95,k*.78].map(v=>v|0)+','+(.25+.6*r())*(1-Math.abs(d)*.55)+')';const q=1.5+r()*4;c.fillRect(w/2+d*w*.46,r()*h,q,q)}})})
 // Paving blocks of 20 by 10 cm, laid across the track and stained by it.
 L('sillutis',{map:canvas(512,512,(c,w,h)=>{const r=rand(17);c.fillStyle='#57514a';c.fillRect(0,0,w,h);const bw=64,bh=32;for(let j=0;j<h/bh;j++)for(let i=-1;i<w/bw;i++){const k=122+r()*46,x=i*bw+(j%2)*bw/2;c.fillStyle='rgb('+[k*1.03,k*.97,k*.87].map(v=>v|0)+')';for(const o of [0,w])c.fillRect(x+o+1.5,j*bh+1.5,bw-3,bh-3)}grit(c,r,w,h,9000,.09)})})
 // By Rotermann: slabs of brushed concrete, 3.2 m of the way across by 4 m along, darker outside the rails and with grit from
 // the sand boxes; between the two tracks blocks of 30 by 15 cm, pale and dark.
 const slab=canvas(1024,1024,(c,w,h)=>{
  const r=rand(51),m=w/3.2,X=x=>w/2+x*m
  c.fillStyle='#a5a59f';c.fillRect(0,0,w,h);for(const k of [-1,1]){c.fillStyle='#77797a';c.fillRect(k<0?0:X(RAIL),0,X(-RAIL),h)}
  for(let i=0;i<34;i++){const x=r()*w,y=r()*h,q=50+r()*170,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,r()<.55?'rgba(50,52,54,.13)':'rgba(236,234,224,.13)');g.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=g;for(const o of [-h,0,h]){c.save();c.translate(0,o);c.fillRect(x-q,y-q,q*2,q*2);c.restore()}}
  for(let i=0;i<5200;i++){const l=30+r()*170;c.fillStyle=r()<.55?'rgba(38,40,42,.10)':'rgba(255,255,250,.09)';c.fillRect(r()*w-l/2,r()*h,l,1+r()*1.3)}
  for(const o of [-RAIL,RAIL]){const g=c.createLinearGradient(X(o-.22),0,X(o+.22),0);g.addColorStop(0,'rgba(40,38,36,0)');g.addColorStop(.5,'rgba(40,38,36,.5)');g.addColorStop(1,'rgba(40,38,36,0)');c.fillStyle=g;c.fillRect(X(o-.22),0,.44*m,h)}
  c.fillStyle='rgba(32,32,33,.85)';c.fillRect(X(-RAIL),0,2*RAIL*m,4);c.fillRect(0,h*.5,X(-RAIL),3);c.fillRect(X(RAIL),h*.5,w,3);for(const x of [-1.02,1.02])c.fillRect(X(x),0,3,h)
  for(let i=0;i<620;i++){const q=1+r()*3.4;c.fillStyle='rgba(28,27,27,'+(.45+r()*.45)+')';c.beginPath();c.arc(X((r()+r()+r()-1.5)*.36),(.12+.76*(r()+r())/2)*h,q*.7,0,7);c.fill()}
 }),blocks=canvas(512,512,(c,w,h)=>{const r=rand(61);c.fillStyle='#2f2f2f';c.fillRect(0,0,w,h);const bw=64,bh=32;for(let j=0;j<h/bh;j++){let pale=r()<.5;const row=Array.from({length:w/bw},()=>{if(r()<.55)pale=!pale;return pale});for(let i=0;i<=w/bw;i++){const on=row[i%row.length],k=(on?184:88)+((i*37+j*91)%23)-11,x=i*bw-(j%2)*bw/2;c.fillStyle='rgb('+[k,k,k*.98].map(v=>v|0)+')';c.fillRect(x+1.5,j*bh+1.5,bw-3,bh-3);if(!i&&j%2)c.fillRect(w-bw/2+1.5,j*bh+1.5,bw,bh-3)}}grit(c,r,w,h,9000,.1)})
 L('rajaplaat',{map:slab});L('kirju',{map:blocks});const low={polygonOffset:true,polygonOffsetFactor:-.8,polygonOffsetUnits:-1.5};L('rajaplaat1',{map:slab,...low});L('kirju1',{map:blocks,...low})
 // Tartu maantee: a slab 1.1 m wide in lengths of 5 m, stained and cracked; blocks of 22 by 11 cm with wavy sides.
 L('vanaplaat',{map:canvas(512,1024,(c,w,h)=>{
  const r=rand(91),blot=(x,y,q,z,col)=>{for(const o of [-h,0,h]){c.save();c.translate(x,y+o);c.scale(1,z);const g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.fillRect(-q,-q,2*q,2*q);c.restore()}}
  c.fillStyle='#969087';c.fillRect(0,0,w,h)
  for(let i=0;i<46;i++)blot(r()*w,r()*h,50+r()*150,.5+r(),r()<.5?'rgba(196,180,152,.20)':'rgba(92,88,84,.17)')
  for(const x of [0,w]){const g=c.createLinearGradient(x,0,Math.abs(x-130),0);g.addColorStop(0,'rgba(116,92,66,.36)');g.addColorStop(1,'rgba(150,118,80,0)');c.fillStyle=g;c.fillRect(x?w-130:0,0,130,h)}
  for(let i=0;i<9;i++)blot(w*(.42+r()*.16),r()*h,46+r()*50,1.6+r(),'rgba(52,50,50,.26)')
  for(let i=0;i<7;i++)blot(w*(.2+r()*.6),r()*h,14+r()*22,.6,'rgba(30,29,30,.5)')
  grit(c,r,w,h,15000,.08)
  const crack=(x,y,a,n,t)=>{c.lineWidth=t;c.beginPath();c.moveTo(x,y);for(let i=0;i<n;i++){a+=(r()-.5)*.9;x+=Math.cos(a)*16;y+=Math.sin(a)*9;c.lineTo(x,y);if(t>1.2&&r()<.13)forks.push([x,y,a+(r()<.5?-.8:.8),4+r()*6|0,1])}c.stroke()},forks=[]
  c.strokeStyle='rgba(34,30,27,.8)';for(const [x,y,a,n] of [[0,120,.5,17],[w,430,2.5,14],[90,700,1.2,18],[w*.72,860,1.9,10]])crack(x,y,a,n,2.2);while(forks.length)crack(...forks.shift())
  c.strokeStyle='rgba(44,40,38,.5)';c.lineWidth=1.1;for(const [x,y] of [[w*.62,300],[w*.36,790]])for(let k=0;k<13;k++){const q=9+k*3.6,b=r()*6;c.beginPath();c.ellipse(x+r()*3,y+r()*3,q,q*.52,0,b,b+2+r()*3.4);c.stroke()}
  c.fillStyle='rgba(28,25,23,.85)';c.fillRect(0,0,w,5);for(const x of [0,w])for(let y=0;y<h;y+=4)c.fillRect(x?w-9-r()*16:0,y,26,4)
 })})
 L('laine',{map:canvas(1024,1024,(c,w,h)=>{
  const r=rand(97),W=64,H=128,wave=[[0,-5],[16,-5],[30,5],[46,5],[60,-5]];c.fillStyle='#3b352e';c.fillRect(0,0,w,h)
  for(let i=0;i<=w/W;i++)for(let j=-1;j<=h/H;j++){
   const n=(i%(w/W))*31+((j+h/H)%(h/H))*17,k=134+(n*7919%21)-10,x=i*W,y=j*H+(i%2)*H/2;c.fillStyle='rgb('+[k*1.04,k*.98,k*.89].map(v=>v|0)+')'
   const side=[0,64].flatMap(o=>wave.map(([a,d])=>[d,a+o])).filter(([,a])=>a>1&&a<H-1);c.beginPath();c.moveTo(x-4,y+2);for(const [d,a] of side)c.lineTo(x+d+1.7,y+a);c.lineTo(x-4,y+H-2);c.lineTo(x+W/2,y+H+3);c.lineTo(x+W-7,y+H-2);for(const [d,a] of [...side].reverse())c.lineTo(x+W+d-1.7,y+a);c.lineTo(x+W-7,y+2);c.lineTo(x+W/2,y+7);c.closePath();c.fill()
  }
  grit(c,r,w,h,26000,.09);for(let i=0;i<60;i++){const x=Math.round(r()*w/W)*W,y=r()*h;for(let k=0;k<16;k++){c.fillStyle='rgba('+[70+r()*40,92+r()*46,44].map(v=>v|0)+',.75)';c.fillRect(x+(r()-.5)*15,y+(r()-.5)*34,2+r()*3,2+r()*4)}}
 })})
 // The airport: concrete 3.2 m across in lengths of 6 m, brushed along and dark with use; reddish and grey slabs of its platforms.
 L('tumeplaat',{map:canvas(512,1024,(c,w,h)=>{const r=rand(111);c.fillStyle='#74716c';c.fillRect(0,0,w,h);for(let i=0;i<30;i++){const x=r()*w,y=r()*h,q=40+r()*120,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,r()<.6?'rgba(34,32,30,.16)':'rgba(190,184,172,.12)');g.addColorStop(1,'rgba(100,100,100,0)');c.fillStyle=g;for(const o of [-h,0,h]){c.save();c.translate(0,o);c.fillRect(x-q,y-q,q*2,q*2);c.restore()}}for(let i=0;i<4200;i++){c.fillStyle=r()<.6?'rgba(26,25,24,.13)':'rgba(230,226,216,.07)';c.fillRect(r()*w,r()*h,1+r()*1.4,20+r()*110)}grit(c,r,w,h,9000,.08);c.fillStyle='rgba(22,21,20,.8)';c.fillRect(0,0,w,4);c.fillStyle='rgba(22,21,20,.45)';c.fillRect(0,h*.5,w,2)})})
 L('punakivi',{map:canvas(512,512,(c,w,h)=>{const r=rand(113);c.fillStyle='#2b2624';c.fillRect(0,0,w,h);for(let j=0;j<8;j++){let x=-r()*150;while(x<w){const l=150+r()*110,k=.88+r()*.24,red=r()<.62;c.fillStyle='rgb('+(red?[126,103,98]:[122,116,112]).map(v=>v*k|0)+')';c.fillRect(x+1.5,j*64+1.5,l-3,61);x+=l}}grit(c,r,w,h,9000,.1)})})
 // Beside the old rails: a broken edge, dark gaps where blocks have sunk, and tufts of grass.
 L('serv',{...over,polygonOffset:true,polygonOffsetFactor:-1.2,polygonOffsetUnits:-2,map:canvas(128,1024,(c,w,h)=>{const r=rand(101);c.clearRect(0,0,w,h);let e=40;for(let y=0;y<h;y+=5){e+=(r()-.5)*13;e=Math.max(20,Math.min(74,e));c.fillStyle='rgba(38,33,28,.88)';c.fillRect(0,y,e,5);c.fillStyle='rgba(150,140,124,.5)';if(r()<.5)c.fillRect(r()*e,y,5+r()*10,4)}for(let i=0;i<7;i++){const y=r()*h,x=14+r()*50;for(let k=0;k<26;k++){c.fillStyle='rgba('+[78+r()*44,96+r()*40,50+r()*20].map(v=>v|0)+',.9)';c.fillRect(x+(r()-.5)*44,y+(r()-.5)*46,2+r()*3,4+r()*9)}}})})
 // The platform itself: an edge of pale granite in lengths of a metre, dark plates with studs for the blind, reddish granite.
 L('graniit',{map:canvas(128,512,(c,w,h)=>{const r=rand(71);c.fillStyle='#c4c3bd';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const k=r();c.fillStyle=k<.4?'rgba(70,70,70,.32)':k<.7?'rgba(255,255,252,.4)':'rgba(140,138,132,.4)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}c.fillStyle='rgba(40,40,40,.8)';c.fillRect(0,0,w,4)})})
 L('muhkplaat',{map:canvas(256,256,(c,w,h)=>{const r=rand(73);c.fillStyle='#5a5c5e';c.fillRect(0,0,w,h);grit(c,r,w,h,3000,.12);const n=6,q=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)*q,y=(j+.5)*q;c.fillStyle='rgba(18,18,19,.62)';c.beginPath();c.arc(x+2.5,y+3,q*.33,0,7);c.fill();c.fillStyle='#7d7f80';c.beginPath();c.arc(x,y,q*.31,0,7);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.arc(x-1.5,y-2,q*.2,0,7);c.fill()}c.fillStyle='rgba(22,22,22,.9)';c.fillRect(0,0,w,3);c.fillRect(0,0,3,h)})})
 const slabs=(R,G,B,dark,pale,warm)=>({map:canvas(512,512,(c,w,h)=>{const r=rand(79);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=.94+r()*.12;c.fillStyle='rgb('+[R*k,G*k,B*k].map(v=>v|0)+')';c.fillRect(i*w/2,j*h/2,w/2,h/2)}for(let i=0;i<21000;i++){const k=r();c.fillStyle=k<.3?dark:k<.62?pale:warm;c.fillRect(r()*w,r()*h,1+r()*2.6,1+r()*2.6)}c.fillStyle='rgba(58,48,44,.85)';for(const o of [0,w/2]){c.fillRect(o,0,3,h);c.fillRect(0,o,w,3)}})})
 L('perroon',slabs(182,152,136,'rgba(74,62,58,.42)','rgba(238,212,190,.42)','rgba(190,136,112,.32)'));L('perroon0',slabs(158,157,151,'rgba(80,80,80,.2)','rgba(232,232,226,.22)','rgba(150,146,136,.2)'))
 // Two metres and a half of gravel, and of track on it with four sleepers.
 const stones=(c,r,w,h)=>{c.fillStyle='#6d6962';c.fillRect(0,0,w,h);for(let i=0;i<15000;i++){const k=74+r()*108,q=2+r()*5,x=r()*w,y=r()*h;c.fillStyle='rgb('+[k*1.02,k,k*.95].map(v=>v|0)+')';c.fillRect(x,y,q,q*(.6+r()*.6))}}
 const gravel=canvas(512,512,(c,w,h)=>stones(c,rand(29),w,h)),sleepers=canvas(512,512,(c,w,h)=>{
  const r=rand(23);stones(c,r,w,h)
  for(let i=0;i<4;i++){const y=i*h/4+34;c.fillStyle='rgba(20,18,16,.55)';c.fillRect(38,y-5,w-76,66);const k=138+r()*22;c.fillStyle='rgb('+[k,k*.98,k*.94].map(v=>v|0)+')';c.fillRect(43,y,w-86,54);for(const x of [.5-RAIL/2.5,.5+RAIL/2.5]){c.fillStyle='#3a332d';c.fillRect(x*w-26,y+10,52,34);c.fillStyle='#75675a';for(const e of [-20,14])c.fillRect(x*w+e,y+20,7,14)}}
 })
 L('liiprid',{map:sleepers});L('killustik',{map:gravel});if(railed){underground('liiprid0',sleepers);underground('killustik0',gravel)}
 // A flat-footed rail on sleepers: its bright top, and its rusty side.
 L('roobas',{map:canvas(32,256,(c,w,h)=>{const r=rand(3);c.fillStyle='#6f665d';c.fillRect(0,0,w,h);c.fillStyle='#9c9a96';c.fillRect(8,0,16,h);for(let i=0;i<120;i++){c.fillStyle='rgba(70,55,42,.25)';c.fillRect(r()*w,r()*h,1+r()*3,4+r()*18)}})})
 mats.roobas.userData.windows=false;if(railed)underground('roobas0',mats.roobas.map)
}
// What the weather and the picture of the wet street have to know of them: [kind of weather, material].
export const wetted=[...['sillutis','rajaplaat','rajaplaat1','kirju','kirju1','graniit','muhkplaat','perroon','perroon0'].map(n=>['walk',n]),['walk','vanaplaat'],['walk','laine'],['walk','tumeplaat'],['walk','punakivi'],['decal','serv'],['decal','vanarail'],['ground','liiprid'],['ground','killustik'],['build','sein'],['decal','narmas'],['decal','rohurail'],['decal','rail'],['build','roobas']]
export const flatNames=['rail','vanarail','serv','vanaplaat','laine','tumeplaat','punakivi','rohurail','narmas','sillutis','rajaplaat','rajaplaat1','kirju','kirju1','liiprid','killustik','roobas']
// One track after another; `b` takes the ground, `top` what lies on it.
export function lay(b,top,lines){
 materials();setDeck(lines.map(l=>l.line))
 const own=railed?[main,opp]:[],shift=n=>n===0?0:n===1?-.004:-.008
 lines.forEach(({line,rank=2})=>{
  // Points no farther apart than STEP, with the way across at each: the pieces meet at their corners.
  const q=[];for(let i=0;i+3<line.length;i+=2){const [ax,ay,bx,by]=line.slice(i,i+4),l=Math.hypot(bx-ax,by-ay);if(l<.05)continue;const n=Math.max(1,Math.ceil(l/STEP));for(let k=0;k<n;k++)q.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  if(q.length<1)return;q.push(line.slice(-2))
  const N=q.length,D=new Float64Array(N);for(let i=1;i<N;i++)D[i]=D[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])
  const dir=(i,j)=>{const l=Math.hypot(q[j][0]-q[i][0],q[j][1]-q[i][1])||1;return [(q[j][0]-q[i][0])/l,(q[j][1]-q[i][1])/l]}
  const across=q.map((_,i)=>{const a=dir(Math.max(0,i-1),Math.max(1,i)),c=dir(Math.min(N-2,i),Math.min(N-1,i+1)),t=[a[0]+c[0],a[1]+c[1]],l=Math.hypot(...t)||1,u=[t[1]/l,-t[0]/l],k=Math.max(.6,u[0]*a[1]-u[1]*a[0]);return [u[0]/k,u[1]/k]})
  const seat=s=>{let lo=0,hi=N-1;while(hi-lo>1){const m=lo+hi>>1;D[m]<=s?lo=m:hi=m}return [lo,Math.max(0,Math.min(1,(s-D[lo])/((D[hi]-D[lo])||1)))]}
  const at=(s,o)=>{const [i,f]=seat(s),j=i+1,p=k=>[q[k][0]+across[k][0]*o,q[k][1]+across[k][1]*o],a=p(i),c=p(j);return [a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f]}
  const L=D[N-1]
  // Where the other way of this line lies in the same rails, the first has laid them.
  const doubled=s=>{if(rank!==1)return false;const p=at(s,0),r=main.project(...p);return r.s>1&&r.s<main.length-1&&Math.abs(r.off)<.12}
  const what=s=>doubled(s)?'none':kind(...at(s,0))
  // Runs of one kind; the border is found to a hand's breadth. A lone cell of another kind is passed over.
  let runs=[],from=0,now=what(0);const edge=(a,c,k)=>{while(c-a>.08){const m=(a+c)/2;what(m)===k?a=m:c=m}return (a+c)/2}
  for(let s=Math.min(1.5,L);;s=Math.min(L,s+1.5)){const k=what(s);if(k!==now){const e=edge(Math.max(0,s-1.5),s,now);runs.push([now,from,e]);from=e;now=k}if(s>=L)break}
  runs.push([now,from,L])
  runs=runs.reduce((l,r)=>{const p=l.at(-1);if(p&&(p[0]===r[0]||r[2]-r[1]<5&&r[0]!=='paved'&&p[0]!=='paved'&&r[0]!=='none'&&p[0]!=='none'))p[2]=r[2];else l.push([...r]);return l},[])
  const dy=shift(rank)
  runs.forEach(([k,a,c],n)=>{
   if(k==='none'||c-a<.02)return
   const stations=[];for(let i=0;i<N;i++)if(D[i]>a+.05&&D[i]<c-.05)stations.push(D[i])
   const hard=k==='paved',prev=runs[n-1]?.[0],next=runs[n+1]?.[0]
   // The border of the street may lie aslant: every line along the track ends where it meets it itself.
   const meets=(s0,o,into)=>{const p=s=>paved(...at(s,o));let best=s0,d=9;for(let e=-3.5;e<3.5;e+=.25){const x=s0+e,y=x+.25;if(x<0||y>L)continue;if(p(x)===(into<0)&&p(y)===(into>0)&&Math.abs(e+.12)<d){d=Math.abs(e+.12);let lo=x,hi=y;for(let i=0;i<4;i++){const m=(lo+hi)/2;p(m)===(into<0)?lo=m:hi=m}best=(lo+hi)/2}}return best}
   const start=o=>prev==='paved'||hard&&prev&&prev!=='none'?meets(a,o,hard?1:-1):a,stop=o=>next==='paved'||hard&&next&&next!=='none'?meets(c,o,hard?-1:1):c
   // A strip between two lines, from its own beginning to its own end.
   const band=(o0,o1,y0,y1,mat,U,V,col=0xffffff,to=b)=>{
    const F=typeof o0==='function'?o0:()=>o0,G=typeof o1==='function'?o1:()=>o1,s0=start(F(a)),s1=start(G(a)),e0=stop(F(c)),e1=stop(G(c)),mid=stations.filter(s=>s>Math.max(s0,s1)+.03&&s<Math.min(e0,e1)-.03),rows=[[s0,s1],...mid.map(s=>[s,s]),[e0,e1]]
    for(let i=0;i+1<rows.length;i++){const [p,r]=rows[i],[t,w]=rows[i+1],f=F((p+a*0)),g=G(r),m=typeof mat==='function'?mat((p+t)/2):mat;if(t<=p&&w<=r)continue;const A=at(p,f),B=at(r,g),C=at(w,G(w)),E=at(t,F(t));to.quad([A[0],y0,A[1]],[B[0],y1,B[1]],[C[0],y1,C[1]],[E[0],y0,E[1]],m,[f/U+.5,p/V,g/U+.5,t/V],col);if(/^(liiprid|roobas)0$/.test(m))shade(to,m,[A,B,C,E].map((v,k)=>[v[0],k===1||k===2?y1:y0,v[1]]))}
   }
   const id=(name,s)=>{const [x,y]=at(s,0),m=name+'#'+Math.floor(x/city.cell)+','+Math.floor(y/city.cell);return mats[m]?m:'farland'}
   if(!hard){
    const lid=k==='gravel'?s=>vault(...at(s,0))>0?'liiprid':'liiprid0':null,mat=k==='grass'?s=>id('grass',s):k==='gravel'?lid:'sillutis',Y=BED+dy
    // Narrower where the street or its kerb runs close by; as far as the middle where the other track is near.
    const wide=side=>s=>{let w=HALF;if(k!=='gravel')for(const p of own){if(rank>1||own[rank]===p)continue;const r=p.project(...at(s,0));if(r.s<1||r.s>p.length-1)continue;const t=p.at(r.s,0),o=at(s,1),z=at(s,0),d=(t[0]-z[0])*(o[0]-z[0])+(t[1]-z[1])*(o[1]-z[1]);if(Math.sign(d)===side&&Math.abs(d)>1.9&&Math.abs(d)<(k==='slab'?6:4.8))w=Math.max(w,Math.abs(d)/2+.01)}const beside=()=>[-4,0,4].every(d=>paved(...at(Math.max(0,Math.min(L,s+d)),side*w)));while(w>.8&&beside())w-=.15;if(k==='slab'&&w===HALF)w=1.36;if(k==='dark'&&w===HALF)w=1.42;return side*w}
    const memo=f=>{const m=new Map();return s=>{const i=Math.round(s*50);if(!m.has(i))m.set(i,f(s));return m.get(i)}},left=memo(wide(-1)),right=memo(wide(1))
    const V=k==='gravel'?2.5:k==='stone'?1.6:6,U=k==='gravel'?2.5:k==='stone'?1.6:6
    if(k==='slab'){const l=s=>Math.max(left(s),-1.2),g=s=>Math.min(right(s),1.2),q=[l,-RAIL,0,RAIL,g];for(let i=0;i<4;i++)band(q[i],q[i+1],Y,Y,'rajaplaat',3.2,4);for(const [o,e] of [[left,l],[g,right]])if(Math.abs(o(a)-e(a))>.3||Math.abs(o((a+c)/2)-e((a+c)/2))>.3)band(o,e,Y,Y,'kirju',2.4,2.4);else band(o,e,Y,Y,'rajaplaat',3.2,4)}
    else if(k==='worn'){band(left,-RAIL,Y,Y,'laine',1.8,1.8);band(-RAIL,0,Y,Y,'vanaplaat',1.1,5);band(0,RAIL,Y,Y,'vanaplaat',1.1,5);band(RAIL,right,Y,Y,'laine',1.8,1.8)}
    else if(k==='dark'){band(left,-RAIL,Y,Y,'tumeplaat',3.2,6);band(-RAIL,0,Y,Y,'tumeplaat',3.2,6,0xa8a9ab);band(0,RAIL,Y,Y,'tumeplaat',3.2,6,0xa8a9ab);band(RAIL,right,Y,Y,'tumeplaat',3.2,6)}
    else{band(left,-RAIL,Y,Y,mat,U,V);band(-RAIL,0,Y,Y,mat,U,V);band(0,RAIL,Y,Y,mat,U,V);band(RAIL,right,Y,Y,mat,U,V)}
    if(k!=='gravel'){const side=k==='grass'?s=>id('grass',s):'kerb',out=k==='grass'?.34:.02,low=k==='grass'?.10:0;band(s=>left(s)-out,left,low,Y,side,k==='grass'?6:1,k==='grass'?6:1.05);band(right,s=>right(s)+out,Y,low,side,k==='grass'?6:1,k==='grass'?6:1.05)}
    if(k==='gravel'){const m=s=>vault(...at(s,0))>0?'roobas':'roobas0';for(const o of [-RAIL,RAIL]){band(o-.033,o+.033,.2,.2,m,.066,2,0xffffff);band(o-.05,o-.033,Y,.2,m,9,2,0x6b5646);band(o+.033,o+.05,.2,Y,m,9,2,0x6b5646)}}
    else for(const o of [-RAIL,RAIL]){if(k==='worn'){const d=Math.sign(o),n=o+d*.03,f=o+d*.21;band(Math.min(n,f),Math.max(n,f),Y+.006,Y+.006,'serv',1,4.2,0xffffff,{quad:(A,B,C,E,m,uv,col)=>top.quad(A,B,C,E,m,[d>0?0:1,uv[1],d>0?1:0,uv[3]],col)})}
     if(k==='grass')band(o-.24,o+.24,Y+.006,Y+.006,'narmas',-.48,3,0xffffff,top)
     // The groove is on the inner side.
     const h=Y+.014,w=.1;rails(o,w,h,h,k==='grass'?'rohurail':k==='worn'||k==='dark'?'vanarail':'rail')}
   }else{
    // Where that stretch is level with a street: the same slabs in the asphalt.
    if(railed)for(let s=a,on=null;;s=Math.min(c,s+1)){const h=s<c&&halt(...at(s,0));if(h&&on===null)on=s;if(!h&&on!==null){flush(on,s);on=null}if(s>=c)break}
    rise(a,c)
    for(const o of [-RAIL,RAIL])rails(o,.1,.0105,.0105,'rail')
   }
   function flush(f,t){
    const rows=[f,...stations.filter(s=>s>f+.05&&s<t-.05),t],gap=s=>{let m=0;for(const p of own){if(rank>1||own[rank]===p)continue;const z=at(s,0),r=p.project(...z);if(r.s<1||r.s>p.length-1)continue;const q=p.at(r.s,0),o=at(s,1),d=(q[0]-z[0])*(o[0]-z[0])+(q[1]-z[1])*(o[1]-z[1]);if(Math.abs(d)>2.5&&Math.abs(d)<6)m=d/2}return m}
    const g=rows.map(gap),put=(i,o0,o1,e0,e1,mat,U,V)=>{const s=rows[i],e=rows[i+1],A=at(s,o0),B=at(s,o1),C=at(e,e1),E=at(e,e0);const z=p=>[p[0],.0065+deck(...p)*1.01,p[1]];b.quad(z(A),z(B),z(C),z(E),mat,[o0/U+.5,s/V,o1/U+.5,e/V])}
    for(let i=0;i+1<rows.length;i++){if(rows[i+1]<=rows[i])continue;put(i,-1.2,1.2,-1.2,1.2,'rajaplaat1',3.2,4);const x=g[i],y=g[i+1];if(x*y>0&&Math.abs(x)>1.25){const k=Math.sign(x);k>0?put(i,1.2,x,1.2,y,'kirju1',2.4,2.4):put(i,x,-1.2,y,-1.2,'kirju1',2.4,2.4)}}
   }
   // The asphalt of the street, brought up to the rail.
   function rise(a,c){
    const O=[...SIDE.map(([o])=>-o).reverse(),-RAIL,0,RAIL,...SIDE.map(([o])=>o)],n=Math.max(1,Math.ceil((c-a)/1.5))
    // Each line along the track begins where it comes out of the bed, or past its end where the street runs on beside it.
    const find=(s0,o,into)=>{const p=s=>paved(...at(s,o));let best=null,d=9;for(let e=-10;e<10;e+=.25){const x=s0+e;if(x<0||x+.25>L||p(x)!==(into<0)||p(x+.25)!==(into>0)||Math.abs(e+.12)>=d)continue;d=Math.abs(e+.12);let lo=x,hi=x+.25;for(let i=0;i<4;i++){const m=(lo+hi)/2;p(m)===(into<0)?lo=m:hi=m}best=(lo+hi)/2}return best}
    const col=O.map(o=>{const inner=Math.abs(o)<1.3,f=prev&&prev!=='none'?find(a,o,1)??(inner?start(o):null):a,t=next&&next!=='none'?find(c,o,-1)??(inner?stop(o):null):c;return {o,inner,a:f??Math.max(0,a-9),c:t??Math.min(L,c+9),A:f!==null,C:t!==null}})
    const G=Array.from({length:n+1},(_,j)=>col.map(q=>{const s=q.a+(q.c-q.a)*j/n,p=at(s,q.o),h=deck(...p);return [p[0],h<.003?-.012:q.inner||j===0&&q.A||j===n&&q.C||paved(...p)?h:Math.min(h,.07),p[1],h]}))
    for(let j=0;j<n;j++)for(let i=0;i+1<O.length;i++){
     const Q=[G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]];if(Q.every(p=>p[3]<.003))continue
     const z=b.part(id('asphalt',Math.max(0,Math.min(L,(a+(c-a)*(j+.5)/n)))),Q[0][0],Q[0][2]),m=z.p.length/3
     for(const p of Q){z.p.push(p[0],p[1],-p[2]);z.uv.push(p[0]/5,p[2]/5);z.c.push(1,1,1);z.r.push(0)}
     const [A,B,C]=Q,up=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0])>0;up?z.i.push(m,m+1,m+2,m,m+2,m+3):z.i.push(m,m+2,m+1,m,m+3,m+2)
    }
   }
   function rails(o,w,y0,y1,mat){
    const s0=start(o),e0=stop(o),rows=[s0,...stations.filter(s=>s>s0+.03&&s<e0-.03),e0],turn=o<0?[0,1]:[1,0],put=(s,t,h0,h1)=>{const A=at(s,o-w),B=at(s,o+w),C=at(t,o+w),E=at(t,o-w);top.quad([A[0],h0,A[1]],[B[0],h0,B[1]],[C[0],h1,C[1]],[E[0],h1,E[1]],mat,[turn[0],s/2,turn[1],t/2])}
    // In a street the rail lies in the asphalt, however high that stands.
    if(hard){const Z=s=>.0105+deck(...at(s,o))/BED*(BED+dy+.0035),r=[];for(let i=0;i<rows.length;i++){r.push(rows[i]);if(i+1<rows.length&&(Z(rows[i])>.011||Z(rows[i+1])>.011))for(let j=1;j<3;j++)r.push(rows[i]+(rows[i+1]-rows[i])*j/3)}for(let i=0;i+1<r.length;i++)if(r[i+1]>r[i])put(r[i],r[i+1],Z(r[i]),Z(r[i+1]))}
    else for(let i=0;i+1<rows.length;i++)if(rows[i+1]>rows[i])put(rows[i],rows[i+1],y0,y1)
   }
  })
 })
}
