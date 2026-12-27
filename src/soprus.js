// The cinema Sõprus on Vana-Posti, with its hollow front, six columns and the little square with the fountain. From the air
// the city photographed hardly more of the front than a blur. The plan is OpenStreetMap's, heights are from the city's model,
// the look is after photographs on Wikimedia Commons (looked at, not used). The films on the posters are made up.
import {height} from './relief.js'
import {lite} from './lite.js'
import {hanging} from './night.js'
import {air} from './weather.js'
import {post as fixed} from './solid.js'
import {canvas,rand} from './mesh.js'
import {side} from './majad.js'
import {spray} from './kadriorg.js'
import {Site,flat,frame,plates,grow,stuff,pave,bench} from './kohaabi.js'
const GREY=0x8b8680,PALE=0xa9a498,STONE=0xcbc8bc,CARVED=0x746f66,BRICK=0xa4644c,TIN=0xaeb8bd,DARK=0x25282a,STEP=0x9a8a80
// The front is an arc between the corners S and N, hollow by 2.55 m: `Q(u,z,d)` is u metres along it from the south, d out from it.
const S=[1449.75,227.74],N=[1452.22,254.04],SAG=2.55,CH=Math.hypot(N[0]-S[0],N[1]-S[1]),R=CH*CH/8/SAG+SAG/2,D=[(N[0]-S[0])/CH,(N[1]-S[1])/CH],O=[D[1],-D[0]],L=2*R*Math.asin(CH/2/R)
const M=[(S[0]+N[0])/2+O[0]*(R-SAG),(S[1]+N[1])/2+O[1]*(R-SAG)]
const Q=(u,z,d=0)=>{const a=(u-L/2)/R,r=R-d,c=Math.cos(a),s=Math.sin(a);return [M[0]+r*(D[0]*s-O[0]*c),z,M[1]+r*(D[1]*s-O[1]*c)]}
const spot=(u,d)=>{const [x,,y]=Q(u,0,d);return [x,y]},arc=(a,c,d,n)=>Array.from({length:n+1},(_,i)=>spot(a+(c-a)*i/n,d))
// The rest of the walls, on from the north corner: a pier, the columns along Vana-Posti, a pier, the back and the same along Müürivahe.
const rest=[N,[1443.44,257.94],[1443.01,257.09],[1427.27,263.93],[1427.65,265.01],[1418.9,268.77],[1415.55,260.72],[1417.94,259.72],[1416.53,255.28],[1415.35,251],[1414.75,247.68],[1414.03,241.76],[1414.12,235.79],[1414.48,231.58],[1415.15,227.62],[1412.58,226.97],[1414.59,218.79],[1423.93,220.98],[1423.66,222.1],[1440.19,226.18],[1440.46,225.24],S]
const plan=[...rest,...arc(0,L,0,12).slice(1,-1)]
const square=[S,[1450.17,226.53],[1456.35,228.12],[1478.78,233.88],[1479.81,234.26],[1480.78,235.22],[1481.07,236.37],[1481,237.47],[1480.22,238.73],[1458.17,251.72],[1452.76,254.92],N,...arc(L,0,0,12).slice(1,-1)]
const FLOOR=.75,EAVES=10.9,TOP=13.75,WING=5.2,BASIN=[1461.15,239.4]
// ---- Pictures: stone carving, and what shines at night.
const relief=(c,draw,ink='#7b7468')=>{for(const [o,k] of [[3,'#3b362f'],[-2,'#b9b1a0'],[0,ink]]){c.save();c.translate(o,o);c.fillStyle=c.strokeStyle=k;draw(c);c.restore()}}
const shield=(c,w,h)=>{relief(c,c=>{c.beginPath();c.moveTo(22,18);c.quadraticCurveTo(w/2,2,w-22,18);c.lineTo(w-24,h*.6);c.quadraticCurveTo(w-26,h*.72,w/2,h*.77);c.quadraticCurveTo(26,h*.72,24,h*.6);c.fill();for(const [y,r] of [[h*.8,15],[h*.88,10],[h*.95,6]]){c.beginPath();c.arc(w/2,y,r,0,7);c.fill()}for(const x of [17,w-17])for(let i=0;i<7;i++){c.beginPath();c.ellipse(x,16+i*17,13,9,x<40?.6:-.6,0,7);c.fill()}},'#857d70')
 c.lineWidth=5;c.strokeStyle='#4b453c';c.beginPath();c.arc(w/2,h*.38,17,0,7);c.stroke();c.beginPath();c.moveTo(w/2-24,h*.56);c.lineTo(w/2+22,h*.22);c.moveTo(w/2+24,h*.56);c.lineTo(w/2-22,h*.22);c.stroke();c.strokeStyle='#aaa292';c.lineWidth=2;c.beginPath();c.arc(w/2-2,h*.38-2,17,0,7);c.stroke()}
const wreath=(c,w,h)=>{relief(c,c=>{for(const s of [-1,1])for(let i=0;i<5;i++){c.beginPath();c.ellipse(w/2+s*(34+i*9),h/2+Math.sin(i*1.7)*13,11,15-i*2,s*.6,0,7);c.fill()}c.beginPath();c.arc(w/2,h/2,32,0,7);c.fill()},'#a59d8d');c.fillStyle='#c9c2b0';c.beginPath();c.arc(w/2,h/2,24,0,7);c.fill()}
const rosette=(c,w,h)=>{relief(c,c=>{for(let i=0;i<10;i++){const a=i*.6283;c.beginPath();c.ellipse(w/2+Math.cos(a)*30,h/2+Math.sin(a)*30,15,10,a,0,7);c.fill()}});c.fillStyle='#565047';c.beginPath();c.arc(w/2,h/2,24,0,7);c.fill();c.fillStyle='#b0a898';c.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.5708,r=i%2?9:21;c.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}c.fill()}
const carving=(c,w,h)=>{c.fillStyle='#8c8577';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){c.fillStyle='#4d473e';c.beginPath();c.ellipse(x+16,h/2,14,h*.42,0,0,7);c.fill();c.fillStyle='#b3ab9a';c.beginPath();c.ellipse(x+14,h/2-2,9,h*.32,0,0,7);c.fill();c.fillStyle='#6b6458';c.fillRect(x+13,h*.2,3,h*.6)}c.fillStyle='#c2bbaa';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5)}
const leaves=(c,w,h)=>{c.fillStyle='#575147';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32)for(const [y,k] of [[h*.62,1],[h*.28,.8]]){c.fillStyle='#a19988';c.beginPath();c.ellipse(x+16,y,13*k,h*.33*k,0,0,7);c.fill();c.fillStyle='#6c6558';c.fillRect(x+15,y-h*.25*k,2,h*.5*k);c.fillStyle='#c4bdab';c.beginPath();c.arc(x+16,y-h*.26*k,7*k,0,7);c.fill()}c.fillStyle='#bdb5a4';c.fillRect(0,0,w,h*.1)}
const doors=(c,w,h)=>{c.fillStyle='#4a2a1a';c.fillRect(0,0,w,h);for(const x of [8,w/2+4]){const W=w/2-12;c.fillStyle='#7a482c';c.fillRect(x,8,W,h);const g=c.createLinearGradient(0,20,0,h*.78);g.addColorStop(0,'#8b6f45');g.addColorStop(1,'#4c3a25');c.fillStyle=g;c.fillRect(x+12,20,W-24,h*.72);c.fillStyle='#6a3d25';for(let i=1;i<4;i++)c.fillRect(x+12,20+h*.72*i/4,W-24,6);c.fillRect(x+W/2-3,20,6,h*.72);c.fillStyle='#c9a968';c.fillRect(x===8?x+W-9:x+3,h*.52,5,34)}}
export const text=(c,t,x,y,font,ink,max)=>{c.font=font;c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,max)}
// "The Last Trolleybus": an old trolley under the moon.
export const last=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#14233f');g.addColorStop(.7,'#3d5b86');g.addColorStop(1,'#c98a55');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#f4ead0';c.beginPath();c.arc(w*.68,h*.3,w*.2,0,7);c.fill()
 c.strokeStyle='#0d1523';c.lineWidth=3;c.beginPath();c.moveTo(0,h*.4);c.lineTo(w,h*.36);c.moveTo(w*.62,h*.56);c.lineTo(w*.2,h*.39);c.moveTo(w*.66,h*.56);c.lineTo(w*.26,h*.385);c.stroke();c.fillStyle='#b8342b';c.beginPath();c.roundRect(w*.2,h*.56,w*.66,h*.17,10);c.fill();c.fillStyle='#f1e3c0';c.fillRect(w*.2,h*.655,w*.66,h*.02);for(let i=0;i<5;i++){c.fillStyle='#ffe19a';c.fillRect(w*(.24+i*.122),h*.585,w*.095,h*.055)}
 for(const x of [.34,.72]){c.fillStyle='#0d1523';c.beginPath();c.arc(w*x,h*.735,w*.055,0,7);c.fill()}c.fillStyle='#0d1523';c.fillRect(0,h*.765,w,h);text(c,'VIIMANE',w/2,h*.08,'800 44px Barlow,Arial','#f4ead0',w*.9);text(c,'TROLL',w/2,h*.17,'800 54px Barlow,Arial','#f4ead0',w*.9);text(c,'AINULT SEL NÄDALAL',w/2,h*.88,'800 19px Barlow,Arial','#e9b765',w*.9)}
// "Poles Down": a drama that every trolley driver knows.
export const down=(c,w,h)=>{c.fillStyle='#ece4d2';c.fillRect(0,0,w,h);c.fillStyle='#c8372c';c.beginPath();c.arc(w/2,h*.47,w*.36,0,7);c.fill();c.strokeStyle='#1c1d20';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(w*.18,h*.72);c.lineTo(w*.72,h*.25);c.moveTo(w*.3,h*.74);c.lineTo(w*.86,h*.36);c.stroke();c.fillStyle='#f5cf4a';for(let i=0;i<12;i++){const a=i*.5236,r=i%2?12:32;c.beginPath();c.moveTo(w*.72,h*.25);c.lineTo(w*.72+Math.cos(a)*r,h*.25+Math.sin(a)*r);c.lineTo(w*.72+Math.cos(a+.3)*8,h*.25+Math.sin(a+.3)*8);c.fill()}
 text(c,'SARVED MAAS',w/2,h*.1,'800 40px Barlow,Arial','#1c1d20',w*.9);text(c,'DRAAMA. 600 VOLTI.',w/2,h*.87,'800 20px Barlow,Arial','#c8372c',w*.9)}
const sign=(c,w,h)=>{c.fillStyle='#c4241f';c.fillRect(0,0,w,h);text(c,'KINO',w/2,h*.38,'italic 800 74px Barlow,Arial','#fff',w*.9);text(c,'»SÕPRUS«',w/2,h*.78,'800 30px Barlow,Arial','#fff',w*.9)}
const letters=(c,w,h)=>{c.font='700 158px Rockwell,"Roboto Slab",Georgia,"Noto Serif",serif';c.textAlign='center';c.textBaseline='alphabetic';[...'SÕPRUS'].forEach((t,i)=>{const x=w*(i+.5)/6;c.save();c.translate(x,0);c.scale(Math.min(1.5,138/c.measureText(t).width),1);c.lineWidth=9;c.strokeStyle='#5d574d';c.strokeText(t,3,h-24);c.fillStyle='#fbf6e6';c.fillText(t,0,h-28);c.restore()})}
// ---- The house.
function house(b){
 const [arms,ring,rose,belt,crown]=plates('soprusekivi',[{w:120,h:200,draw:shield},{w:180,h:100,draw:wreath},{w:110,h:110,draw:rosette},{w:256,h:64,draw:carving},{w:256,h:100,draw:leaves}],{glow:.04})
 const [name,p1,p2,door,kino]=plates('soprusekiri',[{w:1000,h:200,draw:letters},{w:260,h:400,draw:last},{w:260,h:400,draw:down},{w:220,h:330,draw:doors},{w:220,h:150,draw:sign}],{glow:.8,side:512})
 const pic=(f,u,z,w,h,d,uv,m='soprusekivi')=>b.quad(f(u-w/2,z,d),f(u+w/2,z,d),f(u+w/2,z+h,d),f(u-w/2,z+h,d),m,uv,0xffffff)
 // Along the arc everything is laid in short straight pieces.
 const along=(a,c,put,step=lite?2.4:1.4)=>{const n=Math.max(1,Math.round((c-a)/step));for(let i=0;i<n;i++)put(a+(c-a)*i/n,a+(c-a)*(i+1)/n)}
 const band=(a,c,z0,z1,d,ink,from=0,t)=>along(a,c,(u,v)=>b.block(Q,u,v,z0,z1,d,ink,t,from)),sheet=(a,c,z0,z1,d,ink)=>along(a,c,(u,v)=>b.face(Q,u,v,z0,z1,d,'krohv',ink,flat()))
 const shelf=(a,c,z,d0,d1,ink)=>along(a,c,(u,v)=>b.quad(Q(u,z,d1),Q(v,z,d1),Q(v,z,d0),Q(u,z,d0),'eri',flat(),ink))
 // A cornice in four steps with small blocks below it; `o` is how far the wall below stands back from it.
 const cornice=(f,a,c,o,run)=>{const l=(z0,z1,d,ink)=>run?band(a,c,z0,z1,d+o,ink,-.3):b.block(f,a-d,c+d,z0,z1,d+o,ink,'krohv',-.3)
  l(12.35,12.62,.16,PALE);l(12.8,13,.62,0xb29a8a);l(13,13.45,.86,PALE);l(13.45,TOP,1,0xc6bfae)
  if(!lite)for(let u=a+.1;u<c;u+=.42)b.block(f,u,u+.22,12.62,12.8,.42+o,STONE)
  l(12.62,12.8,.24,CARVED)}
 // Side walls, piers and the back.
 rest.slice(0,-1).forEach((p,i)=>{
  const f=side(p,rest[i+1]),row=i===2||i===18,pier=f.l>9&&!row,H=[]
  if(row){
   const n=6,w=(f.l-1.3)/n,at=k=>.65+k*w
   for(let k=0;k<n;k++)H.push([at(k)+w/2-.8,at(k)+w/2+.8,.45,3.3,k%2?'klaas':'uks',{ink:k%2?0xffffff:0x7a4a30,deep:.55,jamb:BRICK}])
   b.wall(f,-1.5,EAVES,'krohv',GREY,H)
   for(let k=0;k<n;k++){const m=at(k)+w/2;b.block(f,m-1,m+1,3.3,3.52,.42,STONE);b.block(f,m-.72,m+.72,3.52,3.66,.34,STONE);b.block(f,m-.13,m+.13,3.66,4.35,.2,STONE);pic(f,m,7.75,1.25,2,.05,arms);pic(f,m,10,.62,.62,.05,rose)}
   for(let k=0;k<=n;k++)column(b,...(([x,,y])=>[x,y])(f(at(k),0,.28)),.3,.44,belt,crown)
   b.block(f,0,f.l,EAVES,12.35,.95,PALE);b.block(f,0,f.l,EAVES-.02,EAVES+.24,.99,0xa59d8d);for(let k=0;k<3;k++)b.block(f,-.3,f.l+.3,-1.5,.45-k*.15,.9+k*.34,STEP)
   cornice(f,0,f.l,.95);return}
  if(pier)H.push([f.l/2-.5,f.l/2+.5,4.9,8.3,'klaas',{deep:.22,trim:[.12,PALE],jamb:GREY}])
  b.wall(f,-1.5,EAVES,'krohv',GREY,H);b.block(f,0,f.l,EAVES,12.35,.06,PALE);b.block(f,-.12,f.l+.12,-1.5,.62,.12,STONE);if(f.l>2)cornice(f,0,f.l,0)
  if(!lite&&f.l>2)for(let z=1.3;z<EAVES;z+=.68)b.quad(f(0,z,.012),f(f.l,z,.012),f(f.l,z+.03,.012),f(0,z+.03,.012),'eri',flat(),0x6f685f)
  if(pier)pic(f,f.l/2,9.1,1.7,.95,.05,ring)
  // The red sign and a lantern where Vana-Posti goes round the corner.
  if(i===4){const u=.55;for(const [a,c] of [[.25,1.45],[1.45,.25]])b.quad(f(u+(a<c?-.03:.03),3.1,a),f(u+(a<c?-.03:.03),3.1,c),f(u+(a<c?-.03:.03),3.92,c),f(u+(a<c?-.03:.03),3.92,a),'soprusekiri',kino,0xffffff);b.rod(f(u,4,0),f(u,4,1.5),.03,DARK);b.rod(f(u,4.5,0),f(u,4.7,.9),.03,DARK);const [x,,y]=f(u,0,.9);b.turned(x,y,[[4.7,.05],[4.8,.17],[5.2,.24],[5.3,.05]],0xf3e3b6,6);hanging.push([x,4.7,-y,1])}
 })
 // Front: a plain wing at either end, the porch between them.
 const E=L-WING,IN=-2.4
 for(const [a,c] of [[0,WING],[E,L]]){
  sheet(a,c,-1.5,EAVES,0,GREY);b.block(Q,a,c,-1.5,.62,.14,STONE);const m=(a+c)/2
  if(!lite)for(let z=1.3;z<EAVES;z+=.68)along(a,c,(u,v)=>b.quad(Q(u,z,.012),Q(v,z,.012),Q(v,z+.03,.012),Q(u,z+.03,.012),'eri',flat(),0x6f685f))
  b.block(Q,m-.72,m+.72,.95,3.35,.08,0xc08a5a);pic(Q,m,1.07,1.2,2.15,.1,a?p2:p1,'soprusekiri');pic(Q,m,3.65,1.7,.95,.05,ring)
 }
 for(const u of [WING,E])b.quad(Q(u,-1,0),Q(u,-1,IN),Q(u,EAVES,IN),Q(u,EAVES,0),'eri',flat(),0x8a4a34)
 sheet(WING,E,FLOOR,EAVES,IN,BRICK);band(WING,E,EAVES-.75,EAVES,IN+.1,0x6d675d,IN);shelf(WING,E,EAVES,IN,0,0x8d867a);shelf(WING,E,FLOOR,IN,.4,STEP)
 for(let k=0;k<5;k++)band(WING-.5-k*.12,E+.5+k*.12,FLOOR-.15*(k+1)-(k===4?1:0),FLOOR-.15*k,.4+k*.36,k%2?0x8f8077:STEP,-.2)
 const w=(E-WING-1.3)/5,at=k=>WING+.65+k*w
 for(let k=0;k<6;k++)column(b,...spot(at(k),-.62),FLOOR,.5,belt,crown)
 for(let k=0;k<5;k++){
  const m=at(k)+w/2,mid=k>0&&k<4
  if(mid){b.block(Q,m-1.05,m+1.05,FLOOR,3.85,IN+.12,0x9a7f6c,'krohv',IN);pic(Q,m,FLOOR,1.75,2.85,IN+.15,door,'soprusekiri');b.block(Q,m-1.12,m+1.12,3.85,4.05,IN+.4,STONE,'krohv',IN);b.block(Q,m-.95,m+.95,4.05,4.6,IN+.2,PALE,'krohv',IN);b.block(Q,m-.55,m+.55,4.6,4.8,IN+.2,PALE,'krohv',IN);pic(Q,m,4.02,1.25,.68,IN+.24,ring);pic(Q,m,7,1.5,2.45,IN+.06,arms);pic(Q,m,9.55,.7,.5,IN+.06,rose)}
  else{b.block(Q,m-.8,m+.8,1.35,3.6,IN+.14,CARVED,'krohv',IN);pic(Q,m,1.5,1.3,1.95,IN+.17,k?p1:p2,'soprusekiri');pic(Q,m,4.25,2.05,3.15,-.95,k?p2:p1,'soprusekiri')}
  const [x,y]=spot(m,-1.2);if(k%2===0)hanging.push([x,4.6,-y,1])
 }
 band(0,L,EAVES,12.35,.05,PALE,-.6);band(0,L,EAVES,EAVES+.24,.1,0xa59d8d,-.6);for(let k=0;k<6;k++)b.block(Q,at(k)+w/2-w/2-.11,at(k)+.11,11.75,11.97,.12,CARVED)
 cornice(Q,-.9,L+.9,0,true)
 // The attic with the name, and the tin roof behind it.
 const back=[[1443.6,256.2],[1441.2,227]],A=arc(.45,L-.45,-.45,10),up=[...A,...back]
 for(const [p,q] of [[A.at(-1),back[0]],back,[back[1],A[0]]]){const f=side(p,q);b.wall(f,TOP-.2,16.6,'krohv',PALE);b.block(f,-.1,f.l+.1,16.6,16.9,.14,0xc6bfae,'krohv',-.3)}
 sheet(.45,L-.45,TOP-.1,16.6,-.45,PALE);band(.35,L-.35,16.6,16.9,-.3,0xc6bfae,-.9);shelf(-.9,L+.9,TOP,-.5,1,0x9aa0a2)
 {const m=L/2,W=7.2,n=6;for(let i=0;i<n;i++){const a=m-W/2+W*i/n,c=a+W/n,uv=[name[0]+(name[2]-name[0])*i/n,name[1],name[0]+(name[2]-name[0])*(i+1)/n,name[3]];b.quad(Q(a,14.45,-.3),Q(c,14.45,-.3),Q(c,15.97,-.3),Q(a,15.97,-.3),'soprusekiri',uv,0xffffff)}}
 for(const u of [2.6,L-2.6])pic(Q,u,14.55,1.25,1.25,-.4,rose)
 const top=[...A.map((_,i)=>spot(4+(L-8)*i/10,-4)),[1444.6,250.5],[1443,233]];b.slope(up,top,16.9,18.6,'plekk',TIN);b.lid(top,18.6,TIN)
 // Lower roofs over the hall.
 b.lid(plan.map(([x,y])=>[x,y]),TOP-.05,0x7d8385);b.hip([[1417.5,251.5],[1443,251.5],[1443,230.5],[1417.5,230.5]],TOP-.05,2.5,'plekk',TIN)
}
// An eight-sided column of pale stone with a carved belt and a crown of leaves.
function column(b,x,y,z,r,belt,crown){
 b.turned(x,y,[[z-1,r+.2],[z+.18,r+.2],[z+.2,r+.08],[z+.34,r+.02],[EAVES-1.3,r]],STONE,8)
 const wrap=(z0,z1,r0,r1,uv)=>{for(let i=0;i<8;i++){const P=(j,h,q)=>[x+Math.cos(j*.7854)*q,h,y+Math.sin(j*.7854)*q],u=(uv[2]-uv[0])/4,a=uv[0]+u*(i%4);b.quad(P(i,z0,r0),P(i+1,z0,r0),P(i+1,z1,r1),P(i,z1,r1),'soprusekivi',[a,uv[1],a+u,uv[3]],0xffffff)}}
 wrap(6.95,7.75,r+.06,r+.06,belt);wrap(EAVES-1.35,EAVES-.2,r+.04,r+.2,crown);b.turned(x,y,[[EAVES-.2,r+.2],[EAVES-.2,r+.26],[EAVES,r+.26]],PALE,8)
}
// ---- The square: paving, the round basin, clipped hedges in stone beds, benches, lamps and bollards.
const beds=[[1458.4,249.2,1463.7,246.1],[1466.4,244.5,1471.6,241.4],[1471.5,234.6,1465.6,233.1],[1462.3,232.3,1456.9,230.9]]
function place(b){
 pave(b,square.flat(),0xa5a29d,.2)
 const z=height(...BASIN)-b.base+.18;b.turned(...BASIN,[[z-.6,3.6],[z+.4,3.6],[z+.4,3.2],[z+.16,3.15],[z+.16,0]],k=>k>2?0x55717a:k===1?0xc4c1b8:0x9b9890,lite?18:28)
 const hedge=stuff('hekk',{map:canvas(128,128,c=>{const r=rand(51);c.fillStyle='#3c5a26';c.fillRect(0,0,128,128);for(let i=0;i<1500;i++){c.fillStyle=['#2b451b','#4f7431','#64893c','#35521f'][r()*4|0];c.beginPath();c.ellipse(r()*128,r()*128,2+r()*2,1.4,r()*3,0,7);c.fill()}})},.14).name
 for(const [x0,y0,x1,y1] of beds){
  const l=Math.hypot(x1-x0,y1-y0),at=frame(x0,y0,Math.atan2(y1-y0,x1-x0)),[mx,my]=at(l/2,.6),g=height(mx,my)-b.base+.16,P=(f,r,z)=>{const [x,y]=at(f,r);return [x,z,y]},q=(...p)=>b.quad(...p,hedge,[0,0,l/1.6,.7],0xffffff)
  b.cube(at,0,l,-.7,.7,g-.5,g+.3,0xb3b0a8);const a=.18,c=l-.18,h=g+.95
  q(P(a,.5,g+.3),P(c,.5,g+.3),P(c,.46,h),P(a,.46,h));q(P(c,-.5,g+.3),P(a,-.5,g+.3),P(a,-.46,h),P(c,-.46,h));q(P(a,.46,h),P(c,.46,h),P(c,-.46,h),P(a,-.46,h));for(const f of [a,c])b.quad(P(f,-.5,g+.3),P(f,.5,g+.3),P(f,.46,h),P(f,-.46,h),hedge,[0,0,.6,.5],0xffffff)
 }
 b.loose()
 for(const [x,y] of [[1460.2,246.3],[1466.6,242.7],[1466.7,235.3],[1460.2,233.7]])bench(b,x,y,Math.atan2(BASIN[1]-y,BASIN[0]-x),0x5b3d2a)
 for(const [x,y] of [[1456.4,250.4],[1455,230]]){b.stand(x,y);fixed(x,y);b.turned(x,y,[[0,.16],[.9,.14],[1,.08],[6.3,.05],[6.4,.09]],DARK,8);const a=Math.atan2(BASIN[1]-y,BASIN[0]-x);for(const [k,h] of [[0,5.95],[Math.PI,5.35]]){const X=x+Math.cos(a+k)*.55,Y=y+Math.sin(a+k)*.55;b.rod([x,h+.3,y],[X,h+.3,Y],.03,DARK);b.turned(X,Y,[[h-.18,.24],[h,.27],[h+.12,.13],[h+.34,.03]],DARK,8);b.turned(X,Y,[[h-.2,.02],[h-.17,.22]],0xf6e7bd,8)}hanging.push([x+Math.cos(a)*.6,5.7,-y-Math.sin(a)*.6,1])}
 for(const [x0,y0,x1,y1] of [[1458.6,229.2,1477.8,234.1],[1460.4,249.8,1479.2,238.8]]){const n=8;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;b.stand(x,y);fixed(x,y);b.turned(x,y,[[0,.1],[.78,.08],[.82,.11],[.9,.1],[.98,.02]],DARK,6)}}
 b.level()
}
// What the summer brings: the jets of the fountain and four towers of petunias. In snow they are gone.
let summer=null
function season(){
 const z=height(...BASIN)+.31,s=new Site(...BASIN,0),m=spray()
 for(const [dx,dy,h,w] of [[0,0,3,.36],[.75,0,1,.16],[-.75,0,1,.16],[0,.75,1,.16],[0,-.75,1,.16]])for(let i=0;i<3;i++){const a=i*1.047,c=Math.cos(a)*w,e=Math.sin(a)*w,x=BASIN[0]+dx,y=BASIN[1]+dy;s.quad([x-c,z,y-e],[x+c,z,y+e],[x+c,z+h,y+e],[x-c,z+h,y-e],m,[0,0,1,1])}
 const bloom=stuff('petuunia',{map:canvas(256,256,c=>{const r=rand(63);c.fillStyle='#2c3a1f';c.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const k=r();c.fillStyle=k<.34?['#5b3a8c','#7350a0'][r()*2|0]:k<.52?['#b0503a','#c06a48'][r()*2|0]:k<.66?'#8a3048':k<.7?'#d8cfd0':['#3d5528','#2f4420','#4f6a34'][r()*3|0];c.beginPath();c.arc(r()*256,r()*256,2+r()*2.6,0,7);c.fill()}})},.14).name
 for(const [x,y] of [[1469.7,242.6-1.9],[1469.6,235.4],[1455.9,247.2],[1454.8,232.8]]){const g=height(x,y)+.18;s.turned(x,y,[[g,.46],[g+.4,.52]],0x3b3a36,10);const T=[[g+.3,.6],[g+.8,.7],[g+1.5,.64],[g+2,.48],[g+2.25,.24],[g+2.31,0]],n=lite?8:12;for(let k=0;k+1<T.length;k++)for(let i=0;i<n;i++){const P=(j,[h,r])=>{const q=r*(1+.05*Math.sin(j%n*2.4+k*1.9));return [x+Math.cos(j/n*6.2832)*q,h,y+Math.sin(j/n*6.2832)*q]};s.quad(P(i,T[k]),P(i+1,T[k]),P(i+1,T[k+1]),P(i,T[k+1]),bloom,[i/n*3,k*.4,(i+1)/n*3,k*.4+.4],0xffffff)}}
 const g=s.finished({cast:['petuunia'],reach:300});g.userData.moving=true;g.name='soprus-suvi';return summer=g
}
// `lines`: the house is there for every line that can turn into the Old Town, not only for those that pass near it.
export const cinema={name:'soprus',at:[1450,241],far:420,lines:2600,gone:[grow(plan,1.7)],bare:[grow(plan,1.7),square],
 *build(){
  const a=new Site(1457,241,height(1457,241),91);house(a);const out=[a.finished({reach:900})];yield
  const b=new Site(1457,241,height(1457,241),92);place(b);out.push(b.finished({reach:320}));yield
  out.push(season());return out},
 stir(t,x,y){if(summer)summer.visible=air.snow.value<.5&&Math.hypot(x-BASIN[0],y-BASIN[1])<320}}
