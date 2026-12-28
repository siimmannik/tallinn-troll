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
// Where the map has the lit case by the pavement, and the long board: between the paved square by the road and the drive to the car park.
const STAND=[1305.9,-513.6],FACE=[-.2,-.98],BOARD=[[1317.3,-488.2],[1324.6,-499.2]],PILLAR=[1313.3,-488.7]
const CONCRETE=0xb4b2ab,DARK=0x2b2c2e
// The brim's outline from the west corner on, the front first; the glass stands back from it.
const brim=[[1330.6,-530.2],[1343.2,-521.8],[1352.2,-536.2],[1351.4,-538],[1336,-538]],glass=[[1334.4,-530.3],[1342.6,-524.9],[1349.6,-536],[1349,-538],[1339,-538]]
// "A Trolley in Space", shown for the first time far above the wires. Everything is drawn to the size `S`.
const sky=(c,w,h,S,low)=>{
 const g=c.createLinearGradient(0,0,0,h),r=rand(45);g.addColorStop(0,'#0b0f2c');g.addColorStop(.55,'#2b1f5c');g.addColorStop(.85,'#7d2f63');g.addColorStop(1,'#d9694b');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0,n=150*w/h;i<n;i++){c.fillStyle=`rgba(255,250,230,${.3+r()*.7})`;c.beginPath();c.arc(r()*w,r()*h*low,S*(.0015+r()*.0035),0,7);c.fill()}}
const planet=(c,x,y,S)=>{c.save();c.translate(x,y);c.rotate(-.35);c.fillStyle='#e9a94f';c.beginPath();c.arc(0,0,S*.13,0,7);c.fill();c.fillStyle='rgba(120,50,40,.35)';for(const y of [-.06,.01,.07])c.fillRect(-S*.12,S*y,S*.24,S*.018);c.strokeStyle='#f6dca0';c.lineWidth=S*.014;c.beginPath();c.ellipse(0,0,S*.22,S*.05,0,-.35,3.5);c.stroke();c.restore()}
const earth=(c,x,y,S,lands)=>{c.fillStyle='#2f7fb8';c.beginPath();c.arc(x,y,S*.78,0,7);c.fill();c.strokeStyle='rgba(170,225,255,.7)';c.lineWidth=S*.012;c.stroke();c.fillStyle='#4f9a58';c.beginPath();for(const [u,v,a,b,t] of lands){c.moveTo(x+S*u,y+S*v);c.ellipse(x+S*u,y+S*v,S*a,S*b,t,0,7)}c.fill()}
const craft=(c,x,y,S,turn)=>{
 c.save();c.translate(x,y);c.rotate(turn);const w=S
 const f=c.createLinearGradient(-w*.62,0,-w*.3,0);f.addColorStop(0,'rgba(255,190,90,0)');f.addColorStop(1,'#ffd070');c.fillStyle=f;c.beginPath();c.moveTo(-w*.6,w*.05);c.lineTo(-w*.31,-w*.05);c.lineTo(-w*.31,w*.08);c.fill()
 c.strokeStyle='#d9dde6';c.lineWidth=w*.009;c.lineCap='round';c.beginPath();c.moveTo(w*.02,-w*.12);c.lineTo(-w*.3,-w*.29);c.moveTo(w*.07,-w*.12);c.lineTo(-w*.25,-w*.3);c.stroke()
 c.fillStyle='#d23b2f';c.beginPath();c.roundRect(-w*.32,-w*.12,w*.64,w*.22,w*.035);c.fill();c.fillStyle='#f6ead0';c.fillRect(-w*.32,-w*.005,w*.64,w*.03);c.fillStyle='#bfe6f5';for(let i=0;i<6;i++){c.beginPath();c.roundRect(-w*.295+i*w*.099,-w*.095,w*.083,w*.075,w*.01);c.fill()}
 for(const x of [-.19,.2]){c.fillStyle='#15161c';c.beginPath();c.arc(w*x,w*.1,w*.05,0,7);c.fill();c.fillStyle='#9aa0ad';c.beginPath();c.arc(w*x,w*.1,w*.022,0,7);c.fill()}c.fillStyle='#fff2b8';c.beginPath();c.arc(w*.305,w*.055,w*.017,0,7);c.fill();c.restore()}
const cream='#ffe9b0',type=(n,k=800)=>`${k} ${n|0}px Barlow,Arial`
const space=(c,w,h)=>{
 sky(c,w,h,w,.8);planet(c,w*.74,h*.35,w);earth(c,w*.5,h*1.32,w,[[-.2,-.66,.15,.034,-.25],[.16,-.675,.17,.031,.2]])
 c.strokeStyle='rgba(255,240,190,.65)';c.lineWidth=w*.004;c.beginPath();c.moveTo(0,h*.56);c.lineTo(w*.62,h*.37);c.stroke();craft(c,w*.43,h*.6,w,-.42)
 text(c,'TROLL',w/2,h*.095,type(w*.27),cream,w*.9);text(c,'KOSMOSES',w/2,h*.205,type(w*.19),cream,w*.9)
 text(c,'KAUGEMALE EI VII ÜKSKI LIIN',w/2,h*.778,type(w*.074),'#fff',w*.92);text(c,'NÜÜD KINOS',w/2,h*.945,type(w*.085),'#fff',w*.9)}
// The same film on the long board by the car park.
const long=(c,w,h)=>{
 sky(c,w,h,h*1.2,.95);planet(c,w*.915,h*.3,h*1.15);earth(c,w*.72,h*2.02,h*1.55,[[-.22,-.7,.17,.035,-.25],[.2,-.71,.2,.032,.22]])
 c.strokeStyle='rgba(255,240,190,.65)';c.lineWidth=3;c.beginPath();c.moveTo(w*.42,h*.3);c.lineTo(w*.87,h*.05);c.stroke();craft(c,w*.69,h*.54,h*1.5,-.2)
 text(c,'TROLL KOSMOSES',w*.225,h*.3,type(h*.34),cream,w*.41);text(c,'KAUGEMALE EI VII ÜKSKI LIIN',w*.225,h*.57,type(h*.12),'#fff',w*.41)
 text(c,'KINODES PÄRAST VIIMAST VÄLJUMIST',w*.225,h*.78,type(h*.098,700),'#f3b27e',w*.41)}
const neon=(c,w,h)=>{c.font=type(h*.86);c.textAlign='center';c.textBaseline='middle';c.letterSpacing='12px';c.fillStyle='#ff5b45';c.fillText('KOSMOS',w/2+6,h*.54,w*.98);c.letterSpacing='0px'}
// The board's back: dark planks that have been painted over many a night.
const tags=(c,w,h)=>{
 const r=rand(12);for(let x=0;x<w;x+=16){const k=48+r()*22|0;c.fillStyle=`rgb(${k+6},${k+3},${k})`;c.fillRect(x,0,15,h);c.fillStyle='#141312';c.fillRect(x+15,0,1,h)}
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 for(const [t,x,y,n,a,fill,edge] of [['SARVED',.17,.6,.42,-.05,'#b8483d','#e9dccb'],['ÜLES',.48,.55,.5,.04,'#7d8f96','#1b1b1d'],['TROLL',.8,.6,.55,-.03,'#c4574a','#d8e3e6']]){c.save();c.translate(w*x,h*y);c.rotate(a);c.font=`italic 900 ${h*n|0}px Barlow,Arial`;c.lineWidth=h*.1;c.strokeStyle=edge;c.strokeText(t,0,0,w*.26);c.lineWidth=h*.035;c.strokeStyle='#17171a';c.strokeText(t,0,0,w*.26);c.fillStyle=fill;c.fillText(t,0,0,w*.26);c.restore()}
 for(let i=0;i<16;i++){let x=r()*w,y=h*(.1+r()*.8);c.strokeStyle=['#d9d4c8','#9fb4c0','#d06a58','#111'][i%4];c.lineWidth=2+r()*2;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.3)*50;y+=(r()-.5)*46;c.quadraticCurveTo(x+(r()-.5)*50,y-24,x+16,y)}c.stroke()}}
// The advertising column waits for its next bills.
const bare=(c,w,h)=>{c.fillStyle='#d9dcd8';c.fillRect(0,0,w,h);const r=rand(5);for(let i=0;i<40;i++){c.fillStyle=`rgba(120,125,120,${r()*.12})`;c.fillRect(r()*w,r()*h,8+r()*40,10+r()*60)}for(let i=0;i<5;i++){let x=w*(.1+r()*.7),y=h*(.55+r()*.35);c.strokeStyle='#5b6063';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++)c.lineTo(x+=6+r()*8,y+=(r()-.5)*22);c.stroke()}}
// One pane of the foyer, lit from within.
const foyer=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8a6a42');g.addColorStop(.5,'#5b4630');g.addColorStop(1,'#2a221b');c.fillStyle=g;c.fillRect(0,0,w,h);for(const x of [.25,.7]){const q=c.createRadialGradient(w*x,h*.12,0,w*x,h*.12,w*.3);q.addColorStop(0,'#ffe3ab');q.addColorStop(1,'rgba(255,215,150,0)');c.fillStyle=q;c.fillRect(0,0,w,h*.5)}c.fillStyle='#1d1d1f';for(const x of [0,w/2-3,w-6])c.fillRect(x,0,6,h);c.fillRect(0,0,w,7);c.fillRect(0,h*.74,w,5);c.fillRect(0,h-12,w,12)}
// `ads`: advertisements on the map that are drawn here instead.
export const cinema={name:'kosmos',ads:[STAND,[1323,-492.7],PILLAR],at:[1340,-532],far:420,lines:2600,
 gone:[[[1329.4,-530.4],[1343.4,-520.4],[1353,-535.4],[1352,-537.3],[1336.4,-537.3]]],
 *build(){
  const b=new Site(1340,-531,height(1340,-531),93),[film,p1,p2,hall,name,wide]=plates('kosmosekiri',[{w:400,h:612,draw:space},{w:260,h:400,draw:last},{w:260,h:400,draw:down},{w:260,h:300,draw:foyer},{w:500,h:100,draw:neon},{w:1640,h:396,draw:long}],{glow:.85,side:1024}),[rough,bill]=plates('kosmoselaud',[{w:1200,h:350,draw:tags},{w:200,h:400,draw:bare}],{glow:.04,side:1024}),PIC='kosmosekiri',BARE='kosmoselaud'
  const show=(f,u,z,w,h,d,uv,on=PIC)=>b.quad(f(u-w/2,z,d),f(u+w/2,z,d),f(u+w/2,z+h,d),f(u-w/2,z+h,d),on,uv,0xffffff)
  // Seen from outside, `f` runs from left to right.
  const across=(ring,i)=>side(ring[(i+1)%ring.length],ring[i])
  for(const i of [0,1,4]){
   const f=across(glass,i),n=Math.max(1,Math.round(f.l/2.4)),w=f.l/n
   b.block(f,0,f.l,-1,.25,.1,DARK);for(let k=0;k<n;k++)show(f,(k+.5)*w,.25,w,2.65,0,hall)
   b.block(f,-.15,f.l+.15,2.85,3.75,.2,0x4a3a2e)
   if(i===0)[p1,film,film,p2].forEach((uv,k)=>{const u=f.l/2+(k-1.5)*1.95;b.block(f,u-.69,u+.69,.5,2.68,.12,DARK);show(f,u,.57,1.3,2.03,.14,uv)}),show(f,f.l/2,2.95,3.6,.72,.24,name)
   if(i===4)show(f,f.l/2,.57,1.3,2.03,.1,film)
  }
  // The brim leans outwards all round and has a thick edge.
  brim.forEach((p,i)=>{if(i===3||i===2)return;const j=(i+1)%brim.length,q=brim[j],a=glass[i],c=glass[j],h=(o,z)=>[o[0],z,o[1]];b.quad(h(c,3.9),h(a,3.9),h(p,4.95),h(q,4.95),'eri',flat(),0x9d9b95);const f=across(brim,i);b.block(f,0,f.l,4.93,5.28,.02,CONCRETE)})
  for(const i of [0,1,4]){const f=across(glass,i);for(let u=.4;u<f.l;u+=2)b.block(f,u,u+.35,3.7,4,.05,0x6d6458)}b.lid(brim,5.26,0x8f908d);b.lid(glass,3.92,0x77756f)
  pave(b,[1334.4,-530.3,1342.6,-524.9,1343.2,-521.8,1339.4,-516.2,1326.8,-524.6,1330.6,-530.2],0xa9a6a0)
  // The great banner on the timber tower, towards the road.
  const wall=side([1346,-549.2],[1346,-555.2]);b.block(wall,-.12,6.12,5.45,14.8,.22,DARK);show(wall,3,5.57,6,9.1,.25,film)
  for(const [x,y] of [[1337.4,-526.6],[1340.6,-524.5]])hanging.push([x,4.1,-y,1])
  yield
  // A lit case on the pavement, for those who only drive by.
  b.stand(...STAND);const [x,y]=STAND,at=side([x+FACE[1]*.7,y-FACE[0]*.7],[x-FACE[1]*.7,y+FACE[0]*.7]);fixed(x,y)
  b.block(at,.1,1.3,-.1,.5,.1,DARK,'krohv',-.1);b.block(at,0,at.l,.5,2.7,.12,DARK,'krohv',-.12);show(at,at.l/2,.57,1.3,2,.14,film)
  const back=side([x-FACE[1]*.7,y+FACE[0]*.7],[x+FACE[1]*.7,y-FACE[0]*.7]);show(back,back.l/2,.57,1.3,2,.14,film)
  // The long board on its posts.
  b.stand((BOARD[0][0]+BOARD[1][0])/2,(BOARD[0][1]+BOARD[1][1])/2);const l=side(...BOARD)
  b.block(l,0,l.l,1.35,4.25,.14,DARK,'krohv',-.14);show(l,l.l/2,1.45,l.l-.2,2.7,.16,wide);
  const rear=side(BOARD[1],BOARD[0]);b.block(rear,0,rear.l,.35,4.3,.3,DARK,'krohv',.16);show(rear,rear.l/2,.4,rear.l-.06,3.85,.32,rough,BARE)
  // A stub of limestone wall ends the row towards the street.
  {const a=[1317.1,-487.6],c=[1315.4,-485];b.stand(...c);const f=side(c,a);b.block(f,0,f.l,-.6,.6,.35,0xffffff,'paas',-.35);b.block(f,-.05,f.l+.05,.6,.7,.4,0xb7b2a4,'krohv',-.4);fixed(...c);fixed(1316.2,-486.3)}
  for(let k=0;k<5;k++){const u=.3+k*(l.l-.6)/4,[X,,Y]=l(u,0);b.block(l,u-.07,u+.07,-.4,1.4,.07,DARK,'krohv',-.07);fixed(X,Y)}
  b.level()
  yield
  // Low limestone walls by the drive and beside the square; posts and boulders keep the cars where they belong.
  for(const [p,q] of [[[1332.6,-491.6],[1323.6,-477.4]],[[1307.3,-507.9],[1315.3,-519.1]]]){b.stand((p[0]+q[0])/2,(p[1]+q[1])/2);const f=side(p,q);b.block(f,0,f.l,-.8,.62,.2,0xffffff,'paas',-.2);b.block(f,-.05,f.l+.05,.62,.72,.25,0xb7b2a4,'krohv',-.25)}
  // The advertising column: pale paper between dark ribs, a green foot and cap.
  {const [X,Y]=PILLAR;b.stand(X,Y);fixed(X,Y);b.turned(X,Y,[[-.2,.86],[.32,.86],[.4,.76],[.42,.7]],0x27352f,16);b.turned(X,Y,[[3.35,.7],[3.38,.95],[3.5,.95],[3.72,.3],[3.76,.01]],0x27352f,16)
   for(let i=0;i<12;i++){const p=k=>[X+Math.cos(k/12*6.2832)*.72,Y+Math.sin(k/12*6.2832)*.72],f=side(p(i),p(i+1));show(f,f.l/2,.4,f.l,2.96,0,bill,BARE);if(i%4===0)b.block(f,-.07,.07,.4,3.36,.05,0x27352f)}}
  // A rail on the wall beside the square, over the drop to the ponds.
  for(const [p,q] of [[[1307.3,-507.9],[1315.3,-519.1]]]){b.stand((p[0]+q[0])/2,(p[1]+q[1])/2);const f=side(p,q);b.block(f,0,f.l,1.6,1.66,.03,0x6f7675,'krohv',-.03);b.block(f,0,f.l,.86,.9,.02,0x6f7675,'krohv',-.02);for(let u=0;u<=f.l;u+=.17)b.block(f,u,u+.025,.72,1.6,.012,0x6f7675,'krohv',-.012)}
  // Lamps along the drive, their long arms over it.
  {const e=[.84,.55];for(const [X,Y] of [[1316.8,-486.9],[1321.1,-493.2],[1325.2,-500]]){b.stand(X,Y);const x=X,y=Y;fixed(x,y);b.turned(x,y,[[-.3,.09],[3.4,.085],[3.45,.06],[8,.045],[8.02,0]],0x8f979a,7);const f=side([x,y],[x+e[0]*2.6,y+e[1]*2.6]);b.quad(f(0,7.92,.035),f(f.l,8.75,.035),f(f.l,8.83,.035),f(0,8.02,.035),'eri',flat(),0x8f979a);b.quad(f(f.l,8.75,-.035),f(0,7.92,-.035),f(0,8.02,-.035),f(f.l,8.83,-.035),'eri',flat(),0x8f979a);b.quad(f(0,7.92,-.035),f(f.l,8.75,-.035),f(f.l,8.75,.035),f(0,7.92,.035),'eri',flat(),0x6f7678);b.block(f,f.l-.55,f.l+.1,8.74,8.88,.13,0x4a5052,'krohv',-.13);hanging.push([x+e[0]*2.5,8.7,-(y+e[1]*2.5),1])}}
  // Four steps up from the pavement beside the wall. The square slopes, so towards the posts they run out one after another.
  {const A=[1307.3,-507.9],B=[1309.2,-504.2],f=side(B,A);b.stand(1307.6,-506);for(let k=1;k<5;k++)b.block(f,f.l*(k-.5)/4,f.l,-.4,.15+k*.11,(4-k)*.36+.04,k%2?0xb3afa4:0xa9a59a,'krohv',-.2)
   b.loose();const P=(x,y,z)=>[x,z,y],a=P(...A,.6),g=P(1319.3,-509.3,.16);b.quad(a,P(1315.3,-519.1,.4),P(1317.1,-516.9,.16),g,'eri',flat(),0x7d7c78);b.quad(a,g,P(1313.4,-503,.16),P(...B,.16),'eri',flat(),0x7d7c78)}
  const row=(line,step,put)=>{for(let i=0;i+1<line.length;i++){const [p,q]=[line[i],line[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/step));for(let k=0;k<n;k++){const X=p[0]+(q[0]-p[0])*k/n,Y=p[1]+(q[1]-p[1])*k/n;b.stand(X,Y);fixed(X,Y);put(X,Y,i*7+k)}}}
  row([[1310.2,-502.3],[1314.4,-493.9],[1316.6,-489.6]],1.7,(X,Y)=>b.turned(X,Y,[[-.2,.13],[.95,.12],[1,.05],[1,0]],0x9c9a90,6))
  row([[1325,-501.4],[1321.9,-504.8],[1319.3,-509.3],[1317.1,-516.9]],2,(X,Y,k)=>b.turned(X,Y,[[-.1,.55+k%3*.08],[.25,.5+k%2*.12],[.48,.28],[.55,0]],[0x8d8a82,0x9b958a,0x7f7d78][k%3],7));b.level()
  return [b.finished({reach:lite?600:900})]}}
