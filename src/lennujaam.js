// Tallinn Airport. The terminal of 1980 under its blue glazed sheds, before it the car park of 2018 behind fins of rusty
// steel, the long-stay car park with its cars, and the apron with aircraft on their stands and one on its way.
// Plans were measured from the city's open models and the aerial photo, heights from the same; how it looks, from photographs.
// The aircraft carry no airline's name.
import * as T from 'three'
import {city} from './road.js'
import {Batch,mats,canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {lite} from './lite.js'
import {part,shade,side,pairs,walls} from './majad.js'
import {Site,auto,flag,EST,frame,flat,plates,stuff} from './kohaabi.js'
const RUST=0xa0542a,BASE=39.8,DECK=4.6
// The deck of the car park, clockwise, with the slots between its five fingers, and the opening in it.
const deck=pairs([4339.5,-1790.9,4340.2,-1788.3,4341.8,-1786.6,4422.7,-1736.6,4426.4,-1735.3,4432.4,-1734.3,4476.8,-1734.6,4473.8,-1946.9,4437,-1946.6,4434.8,-1945.8,4420.3,-1922.8,4419.5,-1920.3,4420.1,-1917.7,4421.4,-1916.2,4435.1,-1907.7,4435.2,-1898.3,4417.3,-1909.3,4415.5,-1909.8,4414,-1909.7,4411.2,-1908,4400.1,-1890.1,4399.6,-1888.4,4399.7,-1886.5,4400.2,-1885.1,4401.4,-1883.8,4433.7,-1863.8,4429.5,-1857.1,4398,-1876.6,4396.7,-1877.2,4394.6,-1877.4,4392.5,-1876.8,4391,-1875.5,4379.8,-1857.1,4379.8,-1854,4381.6,-1851.5,4434.3,-1818.7,4430.2,-1811.9,4377.7,-1844.4,4375.6,-1845.2,4373.6,-1845,4371.3,-1843.6,4360.2,-1825.9,4359.5,-1823.7,4359.8,-1821.8,4360.9,-1819.7,4362.2,-1818.7,4397.7,-1796.6,4393.6,-1790,4358.2,-1811.9,4355.2,-1812.9,4353,-1812.4,4351.3,-1811.2,4340.4,-1793.6])
const well=pairs([4401.7,-1784.9,4405.9,-1791.6,4433.8,-1774.2,4429.6,-1767.6])
const hall=[[4477,-1742.2],[4473.8,-1947.2],[4527.6,-1947.6],[4530.4,-1744]]
const inside=(p,x,y)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on}
const paints=[0xc9ccd0,0x24282c,0x8d9298,0xe9e9e6,0x3d4147,0xb9bcc0,0x24365c,0x5b6a58,0x6e2025,0x14171a,0xa9a295]
// ---- The car park behind its fins. From below each fin is a strip of steel with round holes that stands out from the wall,
// widest at a knee whose height runs up and down along the front in slow waves.
function steel(){
 stuff('corten',{alphaTest:.5,map:canvas(256,256,c=>{
  const r=rand(31);c.fillStyle='#b9683a';c.fillRect(0,0,256,256)
  for(let i=0;i<420;i++){const x=r()*256,y=r()*256,h=20+r()*120;c.fillStyle=['rgba(92,42,20,','rgba(214,128,62,','rgba(120,58,28,'][i%3]+(.05+r()*.16)+')';c.fillRect(x,y,1+r()*7,h)}
  c.globalCompositeOperation='destination-out';for(let j=0;j<8;j++)for(let i=0;i<8;i++){c.beginPath();c.arc(i*32+16+(j%2?8:-8),j*32+16,8.6,0,7);c.fill()}
 })})
}
function* parking(g){
 const b=new Site(4400,-1840,BASE,71),fins=new Batch(true),lamp=stuff('valgel',{},.3).name,W=walls(deck),UP=1.25,uv=flat();fins.rise=1+BASE
 // Decks, their edges and what one sees between the fins: columns, lamps and parked cars.
 {const e=b.part('eri').uv,n=e.length,u=part('betoon',.4,.6,.2,.3);b.flat([deck.flat(),well.flat()],DECK,'eri',4,0xe2ddd2);b.flat([deck.flat(),well.flat()],DECK-.62,lamp,4,0x77756f);for(let i=n;i<e.length;i+=2){e[i]=u[0];e[i+1]=u[1]}}
 b.loose();b.flat([deck.flat()],.19,lamp,4,0x5c5f61);b.level();yield
 const front=[...W.map((f,i)=>[f,i>7||i<5]),...walls([...well].reverse()).map(f=>[f,true])];let s=0
 for(const [f,rusty] of front){
  b.block(f,-.04,f.l+.04,DECK-.62,DECK+.12,.02,0xbdb8ad,'krohv',-.3)
  if(!rusty){s+=f.l;continue}
  for(const z of [.55,1.05])b.rod(f(0,DECK+z,-.05),f(f.l,DECK+z,-.05),.022,0xb9bfc2,3)
  // Mesh in the opening of the lower storey, as thin wires.
  for(const z of [1.1,1.7])b.rod(f(0,z-.6,-.05),f(f.l,z-.6,-.05),.014,0x8f9698,3)
  const n=Math.max(1,Math.round(f.l/.92)),w=f.l/n
  for(let k=0;k<n;k++){
   const u=(k+.5)*w,t=s+u,[x,,y]=f(u,0,.4),lo=b.ground(x,y)+.16,hi=DECK+UP,knee=lo+(hi-lo)*(.5+.33*Math.sin(t*.085)+.09*Math.sin(t*.31)),a=.2+.13*Math.sin(t*.13),m=.62+.3*Math.sin(t*.052+1.3),c=.2+.14*Math.sin(t*.11+2)
   const P=(z,o)=>f(u,z,o),q=(z0,o0,z1,o1)=>{fins.quad(P(z0,.02),P(z0,o0),P(z1,o1),P(z1,.02),'corten',[0,z0/.8,1,z1/.8],0xffffff);const e=fins.part('corten').uv,i=e.length-8;e[i]=0;e[i+2]=o0/.8;e[i+4]=o1/.8;e[i+6]=0
    if(!lite)b.quad(f(u-.035,z0,o0),f(u+.035,z0,o0),f(u+.035,z1,o1),f(u-.035,z1,o1),'eri',uv,0x7d3f20)}
   q(lo,a,knee,m);q(knee,m,hi,c)
  }
  // A low foot of concrete under them.
  for(let k=0,m=Math.max(1,Math.round(f.l/6));k<m;k++){const u=f.l*k/m,v=f.l*(k+1)/m,G=(u,o)=>{const [x,,y]=f(u,0,o);return b.ground(x,y)};b.quad(f(u,G(u,.5)-.3,.5),f(v,G(v,.5)-.3,.5),f(v,G(v,.5)+.2,.5),f(u,G(u,.5)+.2,.5),'eri',uv,0xa9a49a);b.quad(f(u,G(u,.5)+.2,.5),f(v,G(v,.5)+.2,.5),f(v,G(v,0)+.2,-.1),f(u,G(u,0)+.2,-.1),'eri',uv,0xb5b0a6)}
  s+=f.l;if(f.l>20)yield
 }
 const r=rand(9),along=[.8504,.5261],across=[.5261,-.8504],T0=(u,v)=>[4340+along[0]*u+across[0]*v,-1790+along[1]*u+across[1]*v]
 for(let u=6;u<150;u+=8.2)for(let v=4;v<200;v+=7.9){
  const [x,y]=T0(u,v);if(x>4443||!inside(deck,x,y)||inside(well,x,y))continue
  const g0=b.ground(x,y);b.beam([x,g0,y],[x,DECK-.6,y],.24,lamp,0x9b978e,lite?4:6)
  if((Math.round(u/8.2)+Math.round(v/7.9))%2===0){const [p,q]=T0(u+4,v),[c,d]=T0(u+6.6,v);if(inside(deck,p,q)&&inside(deck,c,d)){const n=[across[0]*.12,across[1]*.12];b.quad([p-n[0],DECK-.68,q-n[1]],[p+n[0],DECK-.68,q+n[1]],[c+n[0],DECK-.68,d+n[1]],[c-n[0],DECK-.68,d-n[1]],'hallituli',[0,0,1,1],0xe9efe9)}}
  if(!lite&&r()<.3){const [c,d]=T0(u+4.1,v+2.6);if(inside(deck,c,d)&&!inside(well,c,d))auto(b,c,d,Math.atan2(across[1],across[0]),paints[r()*11|0],{z:b.ground(c,d)+.19,rough:true})}
 }
 yield
 // Behind it all the wall under the road before the terminal.
 b.quad([4445,-2,-1764],[4443,-2,-1925],[4443,DECK-.6,-1925],[4445,DECK-.6,-1764],'eri',part('betoon'),0x6b6a66)
 // Upon the deck: cars, lamps, the stairs' heads and the painted bays.
 for(let i=0;i<(lite?14:34);i++){const x=4350+r()*88,y=-1935+r()*180;if(inside(deck,x,y)&&!inside(well,x,y)&&[[3,0],[-3,0],[0,3],[0,-3]].every(([a,c])=>inside(deck,x+a,y+c)))auto(b,x,y,Math.atan2(across[1],across[0])+(r()<.5?Math.PI:0),paints[r()*11|0],{z:DECK+.01})}
 for(let u=14;u<96;u+=26)for(const v of [11,36,62.5,86,111]){const [x,y]=T0(u+v*.12,v);if(!inside(deck,x,y)||inside(well,x,y)||x>4440)continue;b.rod([x,DECK,y],[x,DECK+8,y],.075,0x8f979b,6);b.cube(frame(x,y,.55),-.9,.9,-.12,.12,DECK+7.95,DECK+8.07,0x5b6266);for(const f of [-.6,.6]){const [e,n]=frame(x,y,.55)(f,0);b.quad([e-.2,DECK+7.94,n-.1],[e+.2,DECK+7.94,n-.1],[e+.2,DECK+7.94,n+.1],[e-.2,DECK+7.94,n+.1],'hallituli',[0,0,1,1],0xfff3dc)}}
 for(const [x,y] of [[4349,-1799],[4369,-1833],[4388.5,-1865],[4408.5,-1898],[4431,-1938]]){const at=frame(x,y,-1.02);b.cube(at,-2.6,2.6,-1.5,1.5,DECK,DECK+2.9,0xb9b4aa,'betoon');b.quad(...[[-2.6,2.9],[2.6,2.9],[2.6,4],[-2.6,2.9]].map(([f,z])=>{const [e,n]=at(f,-1.5);return [e,DECK+z,n]}),'eri',uv,0xb0aba1)}
 // The stairs up from the bus stop, in the slot in the middle, with their rails of the same steel.
 {const A=[4406,-1831.4],B=[4427.5,-1818.1],l=Math.hypot(B[0]-A[0],B[1]-A[1]),at=frame(...A,Math.atan2(B[1]-A[1],B[0]-A[0])),z0=b.ground(...A)+.16,n=lite?16:34,H=DECK-z0,P=(f,r,z)=>{const [x,y]=at(f,r);return [x,z,y]}
  for(let i=0;i<n;i++){const f=l*i/n,g=l*(i+1)/n,a=z0+H*i/n,c=z0+H*(i+1)/n;b.quad(P(f,2.1,a),P(f,-2.1,a),P(f,-2.1,c),P(f,2.1,c),'eri',uv,0x9d988e);b.quad(P(f,2.1,c),P(f,-2.1,c),P(g,-2.1,c),P(g,2.1,c),'eri',uv,0xc3beb3)}
  for(const r of [-2.2,2.2]){fins.quad(P(0,r,z0-.2),P(l,r,DECK-.4),P(l,r,DECK+1.1),P(0,r,z0+1.1),'corten',[0,0,l/.8,1.6],0xe8d8cc);b.rod(P(0,r,z0+1.12),P(l,r,DECK+1.12),.035,0xc3c8ca,4)}
  b.quad(P(l,-2.1,DECK),P(l,2.1,DECK),P(l+7,2.1,DECK),P(l+7,-2.1,DECK),'eri',uv,0xc3beb3)}
 // The long roof between the road and the car park.
 {const q=[[4449.6,-1767.8],[4459,-1759.4],[4457,-1926],[4449,-1914]],R=walls(q);b.lid(q,9.1,0xdcd8ce);b.lid(q,8.55,0x5d5b58);for(const f of R)b.block(f,0,f.l,8.5,9.14,.05,RUST,'plekk',-.1);for(let y=-1772;y>-1912;y-=9.05)for(const x of [4451.5,4456]){b.rod([x,DECK,y],[x,8.6,y],.13,0x4b4e50,6)}
  for(let y=-1776;y>-1910;y-=9.05)b.quad([4453,8.53,y],[4454.4,8.53,y],[4454.4,8.53,y-2.6],[4453,8.53,y-2.6],'hallituli',[0,0,1,1],0xfff3dc)}
 // The road upstairs and what waits there.
 b.quad([4459.6,DECK+.02,-1735],[4471.6,DECK+.02,-1735],[4468.6,DECK+.02,-1946],[4457,DECK+.02,-1946],'eri',part('betoon',.4,.6,.2,.3),0x6d6f71)
 for(let i=0;i<9;i++)auto(b,4470.2-(i*6.3+12)*.0156,-1764-i*6.3,-1.586,i%3===2?0x24282c:0xe9e9e6,{z:DECK+.03,taxi:i<6});for(let i=0;i<5;i++)auto(b,4469.3,-1838-i*7.4,-1.586,paints[i*3%11],{z:DECK+.03,van:i===3})
 const f=fins.finish(new T.Group(),{cast:['corten'],reach:700});f.userData.base=BASE;g.push(f,b.finished({reach:900}))
}
// ---- The terminal: a hall of glass under a long roof in sheds, the high side in the middle.
function* terminal(g){
 const b=new Site(4500,-1840,BASE,72),f=side(hall[0],hall[1]),L=f.l,BLUE=0x4f9ad6,DARK=0x274766,NAVY=0x1f3650,uv=flat(),n=22,w=(L-8)/n,low=10.1,[name]=plates('lennusilt',[{t:'TALLINNA LENNUJAAM',w:900,h:76,ink:'#f7f8f6',font:'800 70px Arial'}],{glow:.95})
 // `d` counts into the building from the front edge of the roof. Section: flat, up to the ridge, a step down, down again, flat.
 const P=(u,z,d)=>f(u,z,-d),bay=k=>4+k*w,top=k=>k<2||k>=n-3?14.3:17.6,lift=u=>u/L*.4
 // The glass front under the overhang, upstairs only; below lies the car park's deck.
 for(let k=0;k<Math.round(L/3.1);k++){const m=Math.round(L/3.1),u=k*L/m,v=(k+1)*L/m,door=k%11===5||k%11===6;b.face(f,u,v,DECK-1,7.4,-3.2,'pikk',0xc9d6d8,part('pikk',0,1,0,1,2));b.face(f,u,v,7.4,9.1,-3.2,'klaas',0xb7cbd2,part('klaas',0,1,0,1,1));if(door)b.block(f,u+.2,v-.2,7,7.3,-1.4,0x3a3f42,'krohv',-3.2)}
 b.quad(P(0,9.05,.1),P(L,9.05,.1),P(L,9.05,3.2),P(0,9.05,3.2),'eri',uv,0x55504b)
 for(let u=1.5;u<L;u+=6.05){b.block(f,u-.14,u+.14,8.6,9.05,-.15,0x8a9094,'krohv',-3.2);if(Math.round(u/6.05)%2)b.rod(P(u,DECK,.55),P(u,9.05,.55),.12,0x6d7478,6)}
 b.block(f,-.1,L+.1,9.05,low+.05,.06,RUST,'plekk',-.4)
 for(let u=6;u<L-4;u+=9.3){const q=P(u,9.03,1.6);b.quad([q[0]-.5,9.03,q[2]-.8],[q[0]+.5,9.03,q[2]-.8],[q[0]+.5,9.03,q[2]+.8],[q[0]-.5,9.03,q[2]+.8],'hallituli',[0,0,1,1],0xffeecb)}
 yield
 // Roof. Each shed is blue sheet between two dark beams that stand up from it.
 const Q=(u,v,d0,z0,d1,z1,ink,t='profiil',M=3)=>b.sheet(P(u,z0,d0),P(v,z0,d0),P(v,z1,d1),P(u,z1,d1),t,ink,M)
 b.quad(P(0,low,0),P(L,low,0),P(L,low,9.5),P(0,low,9.5),'eri',uv,0x6f7478);b.quad(P(0,low,36.5),P(L,low,36.5),P(L,low,53.4),P(0,low,53.4),'eri',uv,0x5f6468)
 for(let k=0;k<n;k++){
  const u=bay(k),v=bay(k+1),h=top(k),full=h>15,D=full?25.6:18.3
  Q(u,v,8.6,low+.1,D-3.2,h-1.5,k%3===1?shade(BLUE,1.08):BLUE,'plekk',4.6);Q(u,v,D-3.2,h-1.5,D,h,NAVY,'plekk',6)
  if(full){Q(u,v,D,14.4,D,h+.5,NAVY,'plekk',6);Q(u,v,D,h+.5,D-.5,h+.5,NAVY,'plekk',6);Q(u,v,D-.5,h-.3,D-.5,h+.5,NAVY,'plekk',6);Q(u,v,D,14.4,37.5,low+.1,shade(BLUE,.94),'plekk',4.6)}
  else{b.quad(P(u,h,D),P(v,h,D),P(v,h,29),P(u,h,29),'eri',uv,0x5f6468);Q(u,v,29,h,37.5,low+.1,shade(BLUE,.94),'plekk',4.6)}
  if(!(k%8===3))continue
  // A few roof lights and boxes, as in the aerial photo.
  b.cube(frame(...[0,2].map(i=>P((u+v)/2,0,44)[i]),0),-2.2,2.2,-1.6,1.6,low,low+1.5,0x8d9396)
 }
 yield
 for(let k=0;k<=n;k++){
  const u=bay(k),h=Math.max(top(Math.min(k,n-1)),top(Math.max(0,k-1))),D=h>15?25.6:18.3
  for(const s of [-.32,.32]){b.quad(P(u+s,low-.2,7.4),P(u+s,h-.4,D),P(u+s,h+.55,D),P(u+s,low+1.15,7.4),'eri',uv,DARK);b.quad(P(u+s,low-.2,37.9),P(u+s,h>15?14:h,h>15?D:29),P(u+s,h>15?15.2:h+.55,h>15?D:29),P(u+s,low+.9,37.9),'eri',uv,DARK)}
  b.quad(P(u-.32,low+1.15,7.4),P(u+.32,low+1.15,7.4),P(u+.32,h+.55,D),P(u-.32,h+.55,D),'eri',uv,shade(DARK,1.2));b.quad(P(u-.32,low+.9,37.9),P(u+.32,low+.9,37.9),P(u+.32,h>15?15.2:h+.55,h>15?D:29),P(u-.32,h>15?15.2:h+.55,h>15?D:29),'eri',uv,shade(DARK,1.2))
  b.quad(P(u-.32,low-.1,7.4),P(u+.32,low-.1,7.4),P(u+.32,low+1.15,7.4),P(u-.32,low+1.15,7.4),'eri',uv,shade(DARK,.9))
 }
 // Its two ends: plaster below, dark glass up to the slope of the roof.
 for(const [u,out] of [[0,-1],[L,1]]){
  const E=out<0?side(P(0,0,53.4).filter((_,i)=>i!==1),P(0,0,0).filter((_,i)=>i!==1)):side(P(L,0,0).filter((_,i)=>i!==1),P(L,0,53.4).filter((_,i)=>i!==1)),D=x=>out<0?E.l-x:x,line=x=>{const d=D(x);return d<8.6?low:d<18.3?low+(d-8.6)*.433:d<29?14.3:d<37.5?14.3-(d-29)*.49:low}
  b.wall(E,-2,DECK,'betoon',0xc4beb2);b.wall(E,DECK,9,'krohv',0xb8b5ae,Array.from({length:11},(_,i)=>[2+i*4.6,5.4+i*4.6,5.4,8.3,'pikk',{home:i%3?0:2,ink:0xb9c8cc}]));b.block(E,-.1,E.l+.1,9,low+.05,.06,RUST,'plekk',-.3)
  b.gable(E,E.l>45?(out<0?E.l-37.5:8.6):0,out<0?E.l-8.6:37.5,low,line,[18.3,29,E.l-18.3,E.l-29].filter(x=>x>0),'pikk',0x9fb6c0)
 }
 // To the apron a plain wall with a band of windows.
 {const E=side(P(L,0,53.4).filter((_,i)=>i!==1),P(0,0,53.4).filter((_,i)=>i!==1)),m=Math.floor(E.l/6);b.wall(E,-2,low,'krohv',0xaeb1b1,Array.from({length:m},(_,i)=>[1+i*6,5.4+i*6,5.6,8.2,'pikk',{home:i%4?0:2,ink:0xb9c8cc}]).filter(h=>h[1]<E.l-.5));b.block(E,0,E.l,low-.7,low+.1,.06,RUST,'plekk',-.3)}
 // The name stands on the edge of the roof, on thin posts, and shines at night.
 for(const u of [26,L-88]){for(let i=0;i<=8;i++)b.rod(P(u+i*3,low,.35),P(u+i*3,low+1.9,.35),.04,0x5f686d,3);b.quad(P(u-1,low+.25,.25),P(u+25,low+.25,.25),P(u+25,low+2.25,.25),P(u-1,low+2.25,.25),'lennusilt',name)}
 // The mast with the flag at the northern end of the road.
 const [fx,fy]=[4463.5,-1741];b.rise=1+BASE+DECK;flag(b,fx,fy,15,EST,.4,4.6,2.9);b.level()
 // Lamps along the road upstairs.
 for(let y=-1750;y>-1940;y-=27){b.rod([4460.6,DECK,y],[4460.6,DECK+8.5,y],.08,0x7f888c,6);b.rod([4460.6,DECK+8.4,y],[4463.2,DECK+8.7,y],.05,0x7f888c,4);b.quad([4462.4,DECK+8.6,y-.15],[4463.3,DECK+8.7,y-.15],[4463.3,DECK+8.7,y+.15],[4462.4,DECK+8.6,y+.15],'hallituli',[0,0,1,1],0xfff3dc)}
 g.push(b.finished({reach:1300}))
}
// ---- Aircraft. `prop`: high wing, propellers and the tailplane on top of the fin. Its tail tells it from the others, no name.
const plane=(b,x,y,h,{L=36,R=1.95,span=34,prop=false,tail=0x2b5c8f,z=0}={})=>{
 const at=frame(x,y,h),P=(f,r,u)=>{const [e,n]=at(f,r);return [e,z+u,n]},uv=flat(),W=0xf1f2f1,n=lite?10:14,c=prop?R+1.15:R+1.75,q=(a,d,e,g,k)=>b.quad(a,d,e,g,'eri',uv,k)
 const S=[[-L/2,R*.62,.12],[-L*.42,R*.46,.42],[-L*.27,R*.08,.94],[-L*.2,0,1],[L*.33,0,1],[L*.4,-.02*R,.93],[L*.455,-.12*R,.68],[L*.485,-.24*R,.38],[L/2,-.32*R,.06]],ring=([f,u,k],i)=>P(f,Math.cos(i/n*6.2832)*R*k,c+u+Math.sin(i/n*6.2832)*R*k)
 for(let j=0;j+1<S.length;j++)for(let i=0;i<n;i++)q(ring(S[j],i),ring(S[j],i+1),ring(S[j+1],i+1),ring(S[j+1],i),i>=n*.55&&i<n*.95?0xd5d8d9:W)
 // The cockpit and the row of windows.
 for(const s of [-1,1]){q(P(L*.43,s*R*.86,c+.18*R),P(L*.467,s*R*.56,c+.14*R),P(L*.452,s*R*.4,c+.5*R),P(L*.425,s*R*.66,c+.56*R),0x1b2429);q(P(-L*.2,s*(R+.02),c+.2*R),P(L*.32,s*(R+.02),c+.2*R),P(L*.32,s*R*.96,c+.36*R),P(-L*.2,s*R*.96,c+.36*R),0x55636c)}
 const slabs=(l,k,t=.18)=>{const [a,d,e,g]=l;q(a,d,e,g,k);const o=v=>[v[0],v[1]-t,v[2]];q(o(a),o(d),o(e),o(g),shade(k,.72));q(o(a),o(d),d,a,shade(k,.95));q(o(e),o(g),g,e,shade(k,.8))}
 const wz=prop?c+R*.92:c-R*.55,sw=prop?0:L*.13,cr=prop?L*.085:L*.17,ct=prop?cr*.62:L*.045,f0=prop?L*.05:L*.09
 for(const s of [-1,1]){
  slabs([P(f0,s*R*.5,wz),P(f0-sw-(cr-ct)*.3,s*span/2,wz+(prop?0:1.3)),P(f0-sw-(cr-ct)*.3-ct,s*span/2,wz+(prop?0:1.3)),P(f0-cr,s*R*.5,wz)],0xd9dddd,.28)
  if(!prop)q(P(f0-sw-(cr-ct)*.3-.3,s*span/2,wz+1.3),P(f0-sw-(cr-ct)*.3-ct,s*span/2,wz+1.3),P(f0-sw-(cr-ct)*.3-ct-.7,s*(span/2+.4),wz+3.3),P(f0-sw-(cr-ct)*.3-ct+.1,s*(span/2+.4),wz+3.3),tail)
  const e=s*span*(prop?.15:.165),fe=prop?f0+.8:f0-L*.02,ez=prop?wz-.35:wz-1,re=prop?.62:1.02,le=prop?4.4:3.7
  b.rod(P(fe-le,e,ez),P(fe-le*.25,e,ez),re*.62,shade(W,.9),10,re);b.rod(P(fe-le*.25,e,ez),P(fe+le*.25,e,ez),re,0xe6e8e8,10,re*.94);b.rod(P(fe+le*.25,e,ez),P(fe+le*.26,e,ez),re*.9,0x2a2f32,10,.02)
  if(prop)for(let k=0;k<6;k++){const a=k*1.0472+.3;q(P(fe+1.25,e+Math.cos(a-.08)*.2,ez+Math.sin(a-.08)*.2),P(fe+1.25,e+Math.cos(a+.08)*.3,ez+Math.sin(a+.08)*.3),P(fe+1.2,e+Math.cos(a+.05)*1.95,ez+Math.sin(a+.05)*1.95),P(fe+1.2,e+Math.cos(a-.05)*1.95,ez+Math.sin(a-.05)*1.95),0x2d3235)}
  // The tailplane, and the wheels.
  const tz=prop?c+R+L*.15:c+R*.5,tf=prop?-L*.45:-L*.4;slabs([P(tf,s*.2,tz),P(tf-L*.05,s*span*.18,tz+.2),P(tf-L*.08,s*span*.18,tz+.2),P(tf-L*.075,s*.2,tz)],0xe1e4e4,.14)
  const g=s*(prop?2:2.9),gf=-L*.03;b.rod(P(gf,g*.8,c-R*.7),P(gf,g,.5),.13,0x9aa1a5,4);b.rod(P(gf,g-.35,.5),P(gf,g+.35,.5),.5,0x1b1d1f,8);b.rod(P(gf,g-.36,.5),P(gf,g-.35,.5),.02,0x8c9194,8,.5)
 }
 b.rod(P(L*.37,0,c-R*.7),P(L*.37,0,.38),.1,0x9aa1a5,4);b.rod(P(L*.37,-.25,.38),P(L*.37,.25,.38),.38,0x1b1d1f,8)
 for(const s of [-.14,.14])q(P(-L*(prop?.33:.31),s,c+R*.9),P(-L*(prop?.44:.45),s,c+R*.6),P(-L*(prop?.5:.51),s*.6,c+R+L*.155),P(-L*(prop?.44:.45),s*.6,c+R+L*.155),tail)
}
let mover=null
const lane=[[5650,-1995],[4900,-1984],[4862,-1974],[4840,-1950],[4833,-1915],[4833,-1862],[4840,-1838],[4860,-1822],[4890,-1818],[5650,-1814]]
function* apron(g){
 const m=stuff('platvorm',{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,map:canvas(256,256,c=>{const r=rand(4);c.fillStyle='#e4e4e2';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.10)';c.fillRect(r()*256,r()*256,1+r()*3,1+r()*3)}for(let i=0;i<40;i++){c.fillStyle='rgba(40,40,40,'+r()*.06+')';c.fillRect(0,r()*256,256,1+r()*5)}})},.09),f=new Batch(true)
 const lay=(l,z,ink,s=9)=>f.flat([l],z,m.name,s,ink,()=>false,.05)
 lay([4532,-1950,4530.6,-1744,4536,-1736,4538,-1671,4553,-1651,4611,-1653,4618,-1675,4657,-1688,4734,-1698,4745,-1711,5130,-1706,5130,-2026,4876,-2019,4849,-2025,4838,-2040,4840,-2055,4853,-2082,4899,-2130,4849,-2130,4807,-2082,4795,-2059,4795,-2025,4772,-1998,4672,-1998,4657,-2005,4645,-2025,4645,-2055,4574,-2048,4566,-2022,4547,-2009],.3,0x9a9c9d);yield
 const slab=(x0,y0,x1,y1)=>lay([x0,y0,x1,y0,x1,y1,x0,y1],.32,0xd6d0c1);slab(4565,-1810,4763,-1778);slab(4564,-1926,4712,-1890);slab(4556,-1691,4611,-1662);for(const x of [4873,4914,4955,4996,5036,5077])slab(x-8,-1756,x+8,-1722);slab(4904,-1942,4959,-1881);slab(4994,-1942,5049,-1881);slab(5084,-1942,5128,-1881)
 // Yellow lines to follow.
 const paint=(l,w=.3)=>{for(let i=0;i+1<l.length;i++){const [a,c]=[l[i],l[i+1]],d=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[(a[1]-c[1])/d*w,(c[0]-a[0])/d*w];f.quad([a[0]-n[0],.34,a[1]-n[1]],[c[0]-n[0],.34,c[1]-n[1]],[c[0]+n[0],.34,c[1]+n[1]],[a[0]+n[0],.34,a[1]+n[1]],m.name,[0,0,1,1],0xd9b631)}}
 paint(lane.slice(0,-1).concat([[5128,-1816]]).map(([x,y])=>[Math.min(x,5128),y]));paint([[4556,-1972],[4790,-1975],[4850,-1962]]);paint([[4833,-1950],[4826,-2010],[4824,-2050],[4840,-2088],[4872,-2128]]);for(const x of [4578,4619,4659,4700])paint([[x,-1972],[x,-1932]])
 f.finish(new T.Group(),{reach:1100}).children.forEach(o=>g.push(o));yield
 // Where the aerial photo shows aircraft there are aircraft, and a few more at the bridges.
 const b=new Site(4800,-1850,null,73);b.loose();const N=Math.PI/2,z=.32
 plane(b,4873,-1735,N,{L:25,R:1.35,span:27,prop:true,tail:0x3c7f7a,z});plane(b,5036,-1737,N,{L:27,R:1.4,span:28,prop:true,tail:0x2b5c8f,z});plane(b,4955,-1737,N,{tail:0x8f2f3a,z});plane(b,5077,-1735,N,{L:39,span:35,tail:0xc77a28,z});plane(b,4761,-1889,2.05,{tail:0x5c7d3d,L:38,span:36,z});yield
 plane(b,4621,-1787,-N,{tail:0x2f6f8f,z});plane(b,4607,-1908,N,{tail:0xb8433a,L:33,z});plane(b,4689,-1908,N,{tail:0x34506f,z});plane(b,4600,-1974,.06,{L:25,R:1.35,span:27,prop:true,tail:0x6d4a7c,z});yield
 // Steps, carts and vans between them, lamps on tall masts, and the solar panels on the lawn.
 for(const [x,y,a,k] of [[4632,-1770,.3,0xe9e9e6],[4615,-1892,1.4,0xf0c419],[4742,-1880,2,0xe9e9e6],[4662,-1960,.1,0xf0c419],[4880,-1762,0,0xe9e9e6],[4945,-1762,0,0x2b5c8f]])auto(b,x,y,a,k,{z,van:true})
 for(const [x,y] of [[4544,-1790],[4544,-1900],[4660,-1700],[4865,-1709],[4945,-1709],[5025,-1709]]){b.stand(x,y);b.rod([x,0,y],[x,24,y],.28,0x9aa2a6,8,.14);b.cube(frame(x,y,0),-1.6,1.6,-.4,.4,24,24.9,0x6d7579);for(const s of [-1,1])b.quad([x-1.5,23.98,y+s*.1],[x+1.5,23.98,y+s*.1],[x+1.5,24.8,y+s*.44],[x-1.5,24.8,y+s*.44],'hallituli',[0,0,1,1],0xfff3dc)}
 b.loose();for(const y of [-2038,-2051.5,-2065.6])for(let x=4661;x<4730;x+=6)b.quad([x,.5,y-1.6],[x+5.8,.5,y-1.6],[x+5.8,2.3,y+1.6],[x,2.3,y+1.6],'eri',part('klaas',.1,.9,.45,.6),0x5a78a8)
 b.level();g.push(b.finished({reach:1200}));yield
 // One is on its way from the runway and back to it.
 const c=new Site(0,0,0,74);c.loose();plane(c,0,0,0,{tail:0x2b5c8f,z:.3});mover=new T.Group();for(const o of [...c.finish(new T.Group(),{cast:[],reach:1500}).children]){o.frustumCulled=false;mover.add(o)}mover.visible=false;mover.userData.moving=true;mover.name='lennuk';g.push(mover)
}
const steps=lane.slice(1).map((q,i)=>Math.hypot(q[0]-lane[i][0],q[1]-lane[i][1])),far=steps.reduce((a,c)=>a+c,0)
function stir(t,x,y){
 if(!mover)return
 const near=Math.hypot(x-4800,y+1900)<1100;let d=t*8.5%(far+500);mover.visible=near&&d<far;if(!mover.visible)return
 let i=0;while(d>steps[i])d-=steps[i++]
 const at=(k,d)=>{const l=lane,a=l[k],c=l[k+1],q=d/steps[k];return [a[0]+(c[0]-a[0])*q,a[1]+(c[1]-a[1])*q]},ahead=(k,d)=>{while(d>steps[k]&&k<steps.length-1)d-=steps[k++];return at(k,Math.min(d,steps[k]))},p=at(i,d),n=ahead(i,d+9)
 mover.position.set(p[0],0,-p[1]);mover.rotation.y=Math.atan2(n[1]-p[1],n[0]-p[0])
}
// ---- Cars of those who have flown away: rows [y, x from, x to, how full], as in the aerial photo.
const rows=[[-1498,4325,4342,.6],[-1520,4346,4394,.45],[-1531,4346,4405,.35],[-1539,4316,4340,.4],[-1539,4346,4412,.4],[-1551,4305,4338,.45],[-1551,4346,4416,.8],[-1564,4396,4422,.8],[-1601,4346,4440,.3],[-1607,4352,4440,.35],[-1619,4346,4440,.55],[-1625,4346,4440,.6],[-1636.5,4305,4338,.5],[-1636.5,4346,4440,.9],[-1642,4346,4440,.92],[-1653.5,4315,4338,.5],[-1653.5,4346,4440,.93],[-1659,4346,4366,.95],[-1659,4378,4440,.9],[-1670,4325,4338,.5],[-1670,4346,4424,.95],[-1682,4346,4390,.97],[-1687.5,4346,4390,.97],[-1699.5,4349,4398,.95],[-1704.5,4349,4396,.9],[-1717.5,4352,4382,.85],[-1704,4492,4528,.3],[-1728,4488,4526,.45]]
const EDGE=4428
function* guests(){const r=rand(44);for(const [y,a,c,k] of rows)for(let x=a+1.3;x<c;x+=2.6)if(r()<k){const v=r();yield [x+r()*.3,y+r()*.4,(r()<.5?1.57:-1.57)+r()*.04-.02,v<.5?0:v<.96?1:2,r()*77|0]}}
function* away(g){const b=new Site(4380,-1620,null,75);b.loose();for(const [x,y,h,v,p] of guests())if(x<=EDGE)auto(b,x,y,h,v===2?0xe7e9e8:paints[p%11],{z:.02,van:v===2,rough:true});g.push(b.finished({cast:[],reach:420}))}
export const airport={name:'lennujaam',at:[4500,-1840],far:950,stir,
 gone:[[[4336,-1797],[4338,-1785],[4422,-1733],[4478.2,-1733],[4478.2,-1740.6],[4531.6,-1740.6],[4531.6,-1835],[4527.5,-1835],[4527.5,-1869],[4532,-1869],[4532,-1951],[4433,-1951],[4416,-1922],[4416,-1914],[4396,-1888]]],
 bare:[[[4336,-1797],[4338,-1785],[4422,-1733],[4531,-1733],[4531,-1951],[4433,-1951],[4416,-1922],[4416,-1914],[4405,-1912],[4376,-1860],[4356,-1826]],[[4532,-1950],[4531,-1744],[4538,-1655],[4657,-1688],[4745,-1711],[5130,-1706],[5130,-2026],[4876,-2019],[4840,-2055],[4899,-2130],[4849,-2130],[4795,-2025],[4672,-1998],[4645,-2055],[4574,-2048],[4547,-2009]]],
 // The cars beside the tram's stop stand with those of the kerbs (parked.js) and are as good; the rest are the light ones.
 plant(){const l=city.parked;if(l)for(const [x,y,h,v,p] of guests())if(x>EDGE)l.push(Math.round(x*10),Math.round(y*10),Math.round(h*100),v+4*p)},
 *build(){steel();const g=[];yield* parking(g);yield;yield* away(g);yield;yield* terminal(g);yield;yield* apron(g);return g}}
