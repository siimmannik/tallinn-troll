// The cinema Kosmos on Pärnu maantee: the glass entrance under its wide concrete brim, of which the city's model has only a striped
// lump, and posters for a film that nobody has made. The rest of the house is the city's own.
import {height} from './relief.js'
import {lite} from './lite.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {rand} from './mesh.js'
import {side} from './majad.js'
import {last,down,text} from './soprus.js'
import {Site,flat,plates,pave} from './kohaabi.js'
const STAND=[1303.6,-536],FACE=[0,-1]
const CONCRETE=0xb4b2ab,DARK=0x2b2c2e
// The brim's outline from the west corner on, the front first; the glass stands back from it.
const brim=[[1330.6,-530.2],[1343.2,-521.8],[1352.2,-536.2],[1351.4,-538],[1336,-538]],glass=[[1334.4,-530.3],[1342.6,-524.9],[1349.6,-536],[1349,-538],[1339,-538]]
// "A Trolley in Space", shown for the first time far above the wires.
const space=(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h),r=rand(45);g.addColorStop(0,'#0b0f2c');g.addColorStop(.55,'#2b1f5c');g.addColorStop(.85,'#7d2f63');g.addColorStop(1,'#d9694b');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<150;i++){c.fillStyle=`rgba(255,250,230,${.3+r()*.7})`;c.beginPath();c.arc(r()*w,r()*h*.8,w*(.0015+r()*.0035),0,7);c.fill()}
 // A ringed planet and the Earth below.
 c.save();c.translate(w*.74,h*.35);c.rotate(-.35);c.fillStyle='#e9a94f';c.beginPath();c.arc(0,0,w*.13,0,7);c.fill();c.fillStyle='rgba(120,50,40,.35)';for(const y of [-.06,.01,.07])c.fillRect(-w*.12,w*y,w*.24,w*.018);c.strokeStyle='#f6dca0';c.lineWidth=w*.014;c.beginPath();c.ellipse(0,0,w*.22,w*.05,0,-.35,3.5);c.stroke();c.restore()
 c.fillStyle='#2f7fb8';c.beginPath();c.arc(w*.5,h*1.32,w*.78,0,7);c.fill();c.strokeStyle='rgba(170,225,255,.7)';c.lineWidth=w*.012;c.stroke();c.fillStyle='#4f9a58';c.beginPath();c.ellipse(w*.3,h*.89,w*.15,h*.022,-.25,0,7);c.ellipse(w*.66,h*.88,w*.17,h*.02,.2,0,7);c.fill()
 // The trolley climbs, its poles on a wire of stars.
 c.save();c.translate(w*.43,h*.6);c.rotate(-.42)
 const f=c.createLinearGradient(-w*.62,0,-w*.3,0);f.addColorStop(0,'rgba(255,190,90,0)');f.addColorStop(1,'#ffd070');c.fillStyle=f;c.beginPath();c.moveTo(-w*.6,w*.05);c.lineTo(-w*.31,-w*.05);c.lineTo(-w*.31,w*.08);c.fill()
 c.strokeStyle='#d9dde6';c.lineWidth=w*.009;c.lineCap='round';c.beginPath();c.moveTo(w*.02,-w*.12);c.lineTo(-w*.3,-w*.29);c.moveTo(w*.07,-w*.12);c.lineTo(-w*.25,-w*.3);c.stroke()
 c.fillStyle='#d23b2f';c.beginPath();c.roundRect(-w*.32,-w*.12,w*.64,w*.22,w*.035);c.fill();c.fillStyle='#f6ead0';c.fillRect(-w*.32,-w*.005,w*.64,w*.03);c.fillStyle='#bfe6f5';for(let i=0;i<6;i++){c.beginPath();c.roundRect(-w*.295+i*w*.099,-w*.095,w*.083,w*.075,w*.01);c.fill()}
 for(const x of [-.19,.2]){c.fillStyle='#15161c';c.beginPath();c.arc(w*x,w*.1,w*.05,0,7);c.fill();c.fillStyle='#9aa0ad';c.beginPath();c.arc(w*x,w*.1,w*.022,0,7);c.fill()}c.fillStyle='#fff2b8';c.beginPath();c.arc(w*.305,w*.055,w*.017,0,7);c.fill();c.restore()
 c.strokeStyle='rgba(255,240,190,.65)';c.lineWidth=w*.004;c.beginPath();c.moveTo(0,h*.56);c.lineTo(w*.62,h*.37);c.stroke()
 text(c,'TROLL',w/2,h*.095,`800 ${w*.27|0}px Barlow,Arial`,'#ffe9b0',w*.9);text(c,'KOSMOSES',w/2,h*.205,`800 ${w*.19|0}px Barlow,Arial`,'#ffe9b0',w*.9)
 text(c,'KAUGEMALE EI VII ÜKSKI LIIN',w/2,h*.778,`800 ${w*.074|0}px Barlow,Arial`,'#fff',w*.92);text(c,'NÜÜD KINOS',w/2,h*.945,`800 ${w*.085|0}px Barlow,Arial`,'#fff',w*.9)}
// One pane of the foyer, lit from within.
const foyer=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8a6a42');g.addColorStop(.5,'#5b4630');g.addColorStop(1,'#2a221b');c.fillStyle=g;c.fillRect(0,0,w,h);for(const x of [.25,.7]){const q=c.createRadialGradient(w*x,h*.12,0,w*x,h*.12,w*.3);q.addColorStop(0,'#ffe3ab');q.addColorStop(1,'rgba(255,215,150,0)');c.fillStyle=q;c.fillRect(0,0,w,h*.5)}c.fillStyle='#1d1d1f';for(const x of [0,w/2-3,w-6])c.fillRect(x,0,6,h);c.fillRect(0,0,w,7);c.fillRect(0,h*.74,w,5);c.fillRect(0,h-12,w,12)}
export const cinema={name:'kosmos',at:[1340,-532],far:420,lines:2600,
 gone:[[[1329.4,-530.4],[1343.4,-520.4],[1353,-535.4],[1352,-537.3],[1336.4,-537.3]]],
 *build(){
  const b=new Site(1340,-531,height(1340,-531),93),[film,p1,p2,hall]=plates('kosmosekiri',[{w:600,h:920,draw:space},{w:260,h:400,draw:last},{w:260,h:400,draw:down},{w:260,h:300,draw:foyer}],{glow:.85,side:1024}),PIC='kosmosekiri'
  const show=(f,u,z,w,h,d,uv)=>b.quad(f(u-w/2,z,d),f(u+w/2,z,d),f(u+w/2,z+h,d),f(u-w/2,z+h,d),PIC,uv,0xffffff)
  // Seen from outside, `f` runs from left to right.
  const across=(ring,i)=>side(ring[(i+1)%ring.length],ring[i])
  for(const i of [0,1,4]){
   const f=across(glass,i),n=Math.max(1,Math.round(f.l/2.4)),w=f.l/n
   b.block(f,0,f.l,-1,.25,.1,DARK);for(let k=0;k<n;k++)show(f,(k+.5)*w,.25,w,3.2,0,hall)
   if(i===0)[p1,film,film,p2].forEach((uv,k)=>{const u=f.l/2+(k-1.5)*1.95;b.block(f,u-.72,u+.72,.72,2.98,.12,DARK);show(f,u,.8,1.34,2.06,.14,uv)})
   if(i===4)show(f,f.l/2,.8,1.34,2.06,.1,film)
  }
  // The brim leans outwards all round and has a thick edge.
  brim.forEach((p,i)=>{if(i===3||i===2)return;const j=(i+1)%brim.length,q=brim[j],a=glass[i],c=glass[j],h=(o,z)=>[o[0],z,o[1]];b.quad(h(c,3.4),h(a,3.4),h(p,4.75),h(q,4.75),'eri',flat(),0x9d9b95);const f=across(brim,i);b.block(f,0,f.l,4.72,5.3,.02,CONCRETE)})
  b.lid(brim,5.28,0x8f908d);b.lid(glass,3.42,0x77756f)
  pave(b,[1334.4,-530.3,1342.6,-524.9,1343.2,-521.8,1339.4,-516.2,1326.8,-524.6,1330.6,-530.2],0xa9a6a0)
  // The great banner on the timber tower, towards the road.
  const wall=side([1346,-549.2],[1346,-555.2]);b.block(wall,-.12,6.12,5.35,14.8,.22,DARK);show(wall,3,5.47,6,9.2,.25,film)
  for(const [x,y] of [[1337.4,-526.6],[1340.6,-524.5]])hanging.push([x,3.9,-y,1])
  yield
  // A lit case on the pavement, for those who only drive by.
  b.stand(...STAND);const [x,y]=STAND,at=side([x+FACE[1]*.7,y-FACE[0]*.7],[x-FACE[1]*.7,y+FACE[0]*.7]);fixed(x,y)
  b.block(at,.1,1.3,-.1,.5,.1,DARK,'krohv',-.1);b.block(at,0,at.l,.5,2.7,.12,DARK,'krohv',-.12);show(at,at.l/2,.57,1.3,2,.14,film)
  const back=side([x-FACE[1]*.7,y+FACE[0]*.7],[x+FACE[1]*.7,y-FACE[0]*.7]);show(back,back.l/2,.57,1.3,2,.14,film);b.level()
  return [b.finished({reach:lite?600:900})]}}
