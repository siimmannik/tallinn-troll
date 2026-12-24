// New houses the city has no photograph of, drawn by hand from what they look like: the harbour (Tallink Spa & Conference,
// Porto Franco, Golden Gate) and the grey towers in Ülemiste. Plans are from OpenStreetMap, heights of storeys are reckoned.
import {lite} from './lite.js'
import {House,part,shade,side,pairs,walls} from './majad.js'
const flat=()=>part('krohv',.4,.5,.4,.5),mid=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
// Letters of plain strokes in a box one high.
const letters={A:[[0,0,.35,1,.7,0],[.12,.35,.58,.35]],C:[[.68,.8,.5,1,.2,1,0,.8,0,.2,.2,0,.5,0,.68,.2]],E:[[.6,0,0,0,0,1,.6,1],[0,.53,.5,.53]],F:[[0,0,0,1,.6,1],[0,.53,.5,.53]],H:[[0,0,0,1],[.65,0,.65,1],[0,.52,.65,.52]],I:[[0,0,0,1]],K:[[0,0,0,1],[.62,1,0,.42],[.2,.6,.65,0]],L:[[0,1,0,0,.55,0]],N:[[0,0,0,1,.65,0,.65,1]],O:[[.2,0,.5,0,.7,.2,.7,.8,.5,1,.2,1,0,.8,0,.2,.2,0]],P:[[0,0,0,1,.5,1,.65,.87,.65,.6,.5,.47,0,.47]],R:[[0,0,0,1,.5,1,.65,.87,.65,.6,.5,.47,0,.47],[.32,.47,.68,0]],S:[[0,.15,.2,0,.5,0,.65,.2,.65,.38,.5,.52,.15,.52,0,.65,0,.85,.15,1,.45,1,.62,.86]],T:[[0,1,.7,1],[.35,0,.35,1]]}
const width=s=>s==='I'?.25:s===' '?.55:.95
function text(b,f,s,m,z,h,out,ink){
 let u=m-([...s].reduce((a,c)=>a+width(c),0)-.25)*h/2;const t=.075*h,uv=flat()
 for(const c of s){for(const l of letters[c]||[])for(let i=0;i+3<l.length;i+=2){const [x,y,X,Y]=l.slice(i,i+4).map(v=>v*h),k=t/Math.hypot(X-x,Y-y),n=[(y-Y)*k,(X-x)*k],e=[(X-x)*k*.8,(Y-y)*k*.8];b.quad(...[[x-e[0]-n[0],y-e[1]-n[1]],[X+e[0]-n[0],Y+e[1]-n[1]],[X+e[0]+n[0],Y+e[1]+n[1]],[x-e[0]+n[0],y-e[1]+n[1]]].map(([p,q])=>f(u+p,z+q,out)),'eri',uv,ink)}u+=width(c)*h}
}
// A plate from u to v and g to h with one hole [a, c, d, e] whose corners are round by `r`, and the edge of the hole behind it.
function pierced(b,f,u,v,g,h,[a,c,d,e],r,out,ink,deep){
 const m=lite?3:4,uv=part('krohv',.45,.45,.45,.45),dark=shade(ink,.72),C=[[v,g,c-r,d+r],[v,h,c-r,e-r],[u,h,a+r,e-r],[u,g,a+r,d+r]],ring=C.map(([,,x,y],k)=>Array.from({length:m+1},(_,j)=>{const t=(k-1+j/m)*Math.PI/2;return [x+Math.cos(t)*r,y+Math.sin(t)*r]}))
 const Q=(l,tone)=>b.quad(...l,'eri',uv,tone),P=([x,y])=>f(x,y,out),In=([x,y])=>f(x,y,out-deep),edge=(p,q)=>Q([P(p),P(q),In(q),In(p)],dark)
 C.forEach((c,k)=>{const l=ring[k],n=C[(k+1)%4],s=ring[(k+1)%4][0];for(let j=0;j<m;j++){Q([P(c),P(l[j]),P(l[j+1]),P(l[j+1])],ink);edge(l[j],l[j+1])}Q([P(c),P(n),P(s),P(l[m])],ink);if(Math.hypot(s[0]-l[m][0],s[1]-l[m][1])>.05)edge(l[m],s)})
}
// Something square on a roof.
const crate=(b,q,z,y,ink)=>{for(const f of walls(q))b.face(f,0,f.l,z,y,0,'krohv',ink,flat());b.lid(q,y,ink)}
// A stretch of glass in panes of about `w`, some of them lit.
const panes=(b,f,a,c,z,y,out,t,w,ink,home)=>{const n=Math.max(1,Math.round((c-a)/w));for(let i=0;i<n;i++)b.face(f,a+(c-a)*i/n,a+(c-a)*(i+1)/n,z,y,out,t,ink,part(t,0,1,0,1,home??b.home(),b.cold))}
// ---- Golden Gate (Ahtri 6, 2025): four storeys behind a golden plate with tall round-headed holes and circles, two of dark glass below,
// round corners, and a gate through the middle.
function golden(scene){
 const q=pairs([2167.17,750.2,2167.63,756.43,2156.11,757.91,2157.06,767.29,2151.75,769.26,2149.24,765.35,2119.61,778.85,2120.63,781.38,2103.21,788.42,2112.07,807.05,2129.51,799.61,2130.57,802.06,2159.54,789.47,2157.22,784.36,2162.51,782.09,2164.09,785.62,2211.15,766.01,2203.79,749.54,2188.96,755.27,2187.51,747.78])
 const b=new House(q,911),n=q.length,GOLD=0xcfae62,DARK=0x7a6a48,z0=7.7,z1=8.8,top=23.4,soft=new Set([0,8,9,16,17,19]),R=2.6,plan=[]
 const near=(i,j)=>soft.has(i)?mid(q[i],q[j],R/Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1])):q[i]
 for(let i=0;i<n;i++){
  const j=(i+1)%n,A=near(j,i),B=near(i,j),f=side(A,B),gate=i===13||i===3,m=Math.max(1,Math.round(f.l/2.9)),w=f.l/m
  if(soft.has(i)){
   // The round corner: glass from below the edge of the roof down to the ground, held by the golden bands.
   const C=near(i,(i+n-1)%n),at=t=>mid(mid(B,q[i],t),mid(q[i],C,t),t);for(let k=0;k<4;k++){const a=at(k/4),c=at((k+1)/4),g=side(a,c);plan.push(a);b.face(g,0,g.l,-1,z0,-.05,'klaas',0x9fb0b4,part('klaas',0,1,0,1,3));for(let s=0;s<4;s++)b.face(g,0,g.l,z1+.2+s*3.4,z1+.2+(s+1)*3.4,-.05,'klaas',0xd4e2e6,part('klaas',0,1,0,1,b.home(),b.cold));b.block(g,0,g.l,z0,z1+.2,.12,GOLD);b.block(g,0,g.l,z1+13.8,top,.12,GOLD)}plan.push(C)
  }else plan.push(q[i])
  for(let k=0;k<m;k++){
   const u=k*w,v=u+w,a=u+.24,c=v-.24,r=(c-a)/2-.02,p=(k*2+i)%5,cut=p===1?z1+10.9:p===2?z1+2.9:p===3?z1+6.9:0
   for(let s=0;s<4;s++)b.face(f,u,v,z1-.2+s*3.55,z1-.2+(s+1)*3.55,-.32,'klaas',0xd4e2e6,part('klaas',0,1,0,1,b.home(),b.cold))
   if(cut){pierced(b,f,u,v,z1,cut,[a,c,z1+.3,cut-.22],r,0,GOLD,.32);pierced(b,f,u,v,cut,top-.4,[a,c,cut+.22,top-.75],r,0,GOLD,.32)}else pierced(b,f,u,v,z1,top-.4,[a,c,z1+.3,top-.75],r,0,GOLD,.32)
   if(!gate)b.block(f,u-.14,u+.14,-1,z0,.02,DARK,'krohv',-.5)
  }
  if(!gate)panes(b,f,0,f.l,-1,3.8,-.45,'vitriin',4.4,0xd5dbdc,3);panes(b,f,0,f.l,3.8,z0,-.45,'klaas',3,0xb7c3c6)
  b.block(f,0,f.l,z0,z1,.12,GOLD,'krohv',-.3);b.block(f,0,f.l,top-.45,top,.14,GOLD,'krohv',-.3)
 }
 // Through the gate.
 for(const [i,j] of [[4,13],[14,3]]){const f=side(q[i],q[j]);for(const [z,y] of [[-1,3.8],[3.8,z0]])panes(b,f,0,f.l,z,y,0,'pikk',3,0xd9c48a,3)}
 b.sheet(...[4,3,14,13].map(i=>[q[i][0],z0,q[i][1]]),'krohv',GOLD)
 b.lid(plan,top-.1,0xcfc6a6);for(const l of [[[2113,790.5],[2117,799],[2146,786.5],[2142,777.8]],[[2168,768.5],[2171.5,776.3],[2202,763.5],[2198.5,755.5]]])crate(b,l,top-.1,top+1.7,0x5b6064)
 b.done(scene)
}
// ---- Porto Franco, Laeva 1: at the corner by the tram a pale grid over a tall hall of glass, the rest orange with narrow windows between fins.
function porto(scene){
 const q=pairs([2031.79,894.7,2031.63,928.6,2052.66,929.42,2053.9,915.21,2085.7,917.17,2085.88,913.27,2097.87,913.8,2097.69,919.38,2117.27,920.35,2116.64,932.99,2137.21,934.46,2142.81,919.86,2154.34,920.71,2160.36,903.16,2139.09,901.58,2139.19,899.89,2096.9,897.38,2095.94,899.72,2081.44,898.9,2081.57,896.75])
 const b=new House(q,912),PALE=0xc3c1ba,CLAY=0xb5654a,top=24
 walls(q).forEach((f,i)=>{
  if(i===14)panes(b,f,0,f.l,-1,top,0,'pikk',3,0x8d999d,0)
  else if(i>7&&i<14){
   const n=Math.round(f.l/3.3),w=f.l/n,z0=8.2,z1=11,h=3.85
   panes(b,f,0,f.l,-1,3.6,-1.4,'vitriin',4.4,0xdfeaec,3);panes(b,f,0,f.l,3.6,z0,-1.4,'klaas',3.3,0xdfeaec,2);b.quad(f(0,z0,-1.4),f(f.l,z0,-1.4),f(f.l,z0,0),f(0,z0,0),'eri',flat(),shade(PALE,.7))
   for(let k=0;k<=n;k++){const u=Math.max(0,Math.min(f.l-.7,k*w-.35));b.block(f,u,u+.7,z1,top-1.4,.12,PALE,'krohv',-.45);if(k%2===0||k===n)b.block(f,u,u+.7,-1,z0,.02,PALE,'krohv',-1)}
   // In the grid a beam is left out here and there, and two storeys look like one.
   for(let s=0;s<3;s++)for(let k=0;k<n;k++){b.face(f,k*w,(k+1)*w,z1+s*h,z1+(s+1)*h,-.4,'klaas',0xe6f0f3,part('klaas',0,1,0,1,b.home(),b.cold));if(s&&(k*5+s*3+i)%4)b.block(f,k*w+.35,(k+1)*w-.35,z1+s*h-.3,z1+s*h+.3,.03,PALE,'krohv',-.4)}
   b.block(f,-.1,f.l+.1,z0,z1,.3,PALE,'betoon',-.4);b.block(f,-.15,f.l+.15,top-1.55,top,.4,shade(PALE,1.08),'betoon',-.4)
   if(i>11)text(b,f,'PORTO FRANCO',f.l/2,z0+.75,1.3,.38,0xf7f5ee)
  }else{
   const n=Math.max(1,Math.round(f.l/2.45)),w=f.l/n,H=f.l<2?[]:[[6.2,3.8],[11.5,3.1],[15.4,3.1],[19.3,3.1]].flatMap(([z,h])=>Array.from({length:n},(_,k)=>[k*w+w*.3,k*w+w*.8,z,z+h,'klaas',{deep:.25,jamb:CLAY}]))
   panes(b,f,0,f.l,-1,4.4,-.3,'vitriin',4.4,0xb7c3c6);b.wall(f,4.4,top,'krohv',CLAY,H)
   if(f.l>2)for(let k=0;k<n;k++)b.block(f,k*w-.18,k*w+.3,4.4,top-.1,.26,k%2?shade(CLAY,.9):shade(CLAY,1.1))
  }
 })
 b.lid(q,top-.15,0xdedcd4);crate(b,[[2060,900.5],[2060,908],[2078,909],[2078,901.5]],top-.15,top+1.5,0xb9b9b4);b.done(scene)
}
// ---- Tallink Spa & Conference Hotel (Sadama 11a, 2007): to the street a wall of green glass with waves of a paler print between
// tall columns of steel; a pool in the yard towards the tram. How the other walls look is not known: plain grey sheet.
function hotel(scene){
 const q=pairs([2041.06,1239.53,2038.14,1250.13,2045.22,1252.12,2035.19,1288.79,2034.32,1322.32,2048.22,1323.1,2049.1,1303.05,2070.87,1303.61,2070.21,1323.77,2083.81,1324.53,2085.3,1298.52,2092.29,1267.84,2100.99,1270.03,2104.8,1257.96])
 const b=new House(q,913),TEAL=0x9fd8cf,PRINT=0x7fb0a8,STEEL=0xc3ccd3,SLATE=0xa3a7aa,top=20.4
 const glass=(f,g)=>{for(let s=0;s<5;s++)panes(b,f,0,f.l,s?s*4.05:-1,(s+1)*4.05,g,'pikk',3,TEAL)}
 walls(q).forEach((f,i)=>{
  if(i===13||i>4&&i<8){
   const n=i===13?10:Math.max(2,Math.round(f.l/6)),w=f.l/n,front=i===13
   glass(f,0)
   for(let k=0;k<n;k++)for(let j=0;j<(front?6:3);j++){
    const z=t=>1.2+j*(front?3.05:5.6)+Math.sin(t*3.2+j*1.7+k*2.4+i)*1.1,y=t=>z(t)+.75+.6*Math.sin(t*2.6+j+k*1.3),m=lite?4:7
    for(let e=0;e<m;e++){const u=(k+e/m)*w,v=(k+(e+1)/m)*w,c=x=>Math.max(.05,Math.min(top-.6,x));b.quad(f(u,c(z(e/m)),.04),f(v,c(z((e+1)/m)),.04),f(v,c(y((e+1)/m)),.04),f(u,c(y(e/m)),.04),'eri',flat(),PRINT)}
   }
   for(let k=front?0:1;k<=(front?n:n-1);k++){const r=front?.95:.7,u=Math.max(.6,Math.min(f.l-.6,k*w));b.rod(f(u,-1,r*.6),f(u,front?23:19,r*.6),r,front?STEEL:0x8fa9bd,lite?8:12);const c=front?23:19;b.rod(f(u,c,r*.6),f(u,c+.02,r*.6),r,0x8d969c,lite?8:12,.01)}
   b.block(f,0,f.l,top-.35,top,.1,0xb9c4c4,'krohv',-.3);if(!front)return
   b.block(f,0,f.l,16.15,16.4,.12,0xdfe6e6)
   for(const [k,z] of [[.35,12.2],[1.3,8.1],[2.4,12.2],[3.6,12.2],[6.4,8.1],[7.3,12.2],[8.7,12.2],[8.3,8.1]]){b.block(f,k*w,k*w+1.9,z-.25,z,1.1,0x3b4145);b.block(f,k*w,k*w+1.9,z,z+1,1.12,0xa9cdc8,'krohv',1.06)}
   // The way in, between two columns.
   b.face(f,4.15*w,5.85*w,-.5,3.5,.06,'pikk',0x8d9a9c,part('pikk',0,1,0,1,3));b.block(f,4.1*w,5.9*w,3.6,4.6,2.6,0xdfe3e3);text(b,f,'TALLINK',5*w,3.82,.55,2.64,0x2b5f8f)
   return
  }
  const n=Math.max(1,Math.round(f.l/3.6)),H=f.l<4?[]:[5.4,9.3,13.2,17.1].flatMap(z=>Array.from({length:n},(_,k)=>{const u=(k+.5)*f.l/n;return [u-.7,u+.7,z,z+1.5,'lai',{ink:0x9a9fa3,deep:.16,jamb:SLATE}]}))
  b.wall(f,-1,4.2,'betoon',0xbdbab2,f.l<4?[]:Array.from({length:n},(_,k)=>[(k+.2)*f.l/n,(k+.8)*f.l/n,.6,3.2,'pikk',{deep:.2,jamb:0xbdbab2,home:k%3?0:1}]));b.wall(f,4.2,top,'profiil',SLATE,H);b.block(f,-.05,f.l+.05,top-.2,top+.15,.1,0x3e4347,'krohv',-.25)
 })
 // The pool and its terrace.
 const lay=(l,z,ink)=>b.lid(pairs(l),z,ink);lay([2049.4,1304.3,2048.7,1322.6,2069.8,1323.2,2070.4,1304.8],.3,0xb7ada0);lay([2050.4,1305.3,2050,1317,2060,1317.4,2060.4,1305.6],.55,0xe5e3dc);lay([2050.9,1305.8,2050.5,1316.5,2059.5,1316.9,2059.9,1306.1],.58,0x3f9fc4)
 b.lid(q,top-.05,0x595d60);crate(b,[[2053,1267],[2051,1286],[2076,1287.5],[2080,1270]],top-.05,top+2.2,0x83898c);b.done(scene)
}
// ---- Lõõtsa 8 and 8a (2008, 2013): bands of pale grey metal, between them windows in a row with a blank plate here and there.
function towers(scene,q,H,l,seed){
 const b=new House(q,seed),GREY=0xb4bcc3,h=(H-.8)/l
 walls(q).forEach(f=>{
  const n=Math.max(1,Math.round(f.l/1.55)),w=f.l/n
  panes(b,f,0,f.l,-1,h-.55,-.25,'pikk',3.1,0xc3cfd2,2)
  for(let s=0;s<l;s++){
   const z=s*h+h-.55,y=s===l-1?H:z+1.75
   b.block(f,-.03,f.l+.03,z,y,.1,GREY,'krohv',-.25);for(let k=1;k<4;k++)b.quad(f(0,z+k*.42,.105),f(f.l,z+k*.42,.105),f(f.l,z+k*.42+.07,.105),f(0,z+k*.42+.07,.105),'eri',flat(),0x858d95)
   if(s<l-1)for(let k=0;k<n;k++){const p=b.r(),u=k*w,v=u+w;if(f.l<2||p<.22)b.face(f,u,v,y,z+h,0,'krohv',p<.03?0xc98a4e:0x9aa3ab,flat());else b.face(f,u,v,y,z+h,0,'klaas',0xf2f5f6,part('klaas',0,1,0,1,b.home(),b.cold))}
  }
 })
 b.lid(q,H-.3,0x6b6e70);return b
}
function agur(scene){const q=pairs([4523.97,-1395.56,4524.25,-1357.14,4549.39,-1357.32,4549.12,-1395.74]),b=towers(scene,q,35,10,914)
 crate(b,[[4531,-1384],[4531,-1368],[4541,-1368],[4541,-1384]],34.7,37.2,0x8d9499)
 // The bridge to the next house.
 for(const [i,k] of [[[4549.2,-1379],[4563.5,-1373.4]],[[4563.5,-1368.4],[4549.2,-1374]]]){const f=side(i,k);panes(b,f,0,f.l,4.2,7,0,'pikk',3,0xc3cfd2);b.block(f,0,f.l,3.7,4.2,.05,0x9aa3ab,'krohv',-.2);b.block(f,0,f.l,7,7.4,.05,0x9aa3ab,'krohv',-.2)}
 b.lid([[4549.2,-1379],[4549.2,-1374],[4563.5,-1368.4],[4563.5,-1373.4]],7.3,0x6b6e70);b.lid([[4549.2,-1379],[4549.2,-1374],[4563.5,-1368.4],[4563.5,-1373.4]],3.75,0x7b8287);b.done(scene)}
function nurkse(scene){const q=pairs([4580.2,-1390.72,4580.22,-1396.68,4563.61,-1396.72,4563.36,-1349.68,4612.21,-1349.68,4612.24,-1355.97,4627.67,-1355.98,4627.66,-1349.8,4644.26,-1349.76,4644.37,-1396.8,4595.72,-1396.76,4595.71,-1390.73]);towers(scene,q,36,12,915).done(scene)}
// Garages under a lawn: on the map they are houses, in the street there is only grass.
const buried=[[-1990.2,-3280.7],[-2677.2,-3286.9],[-1489,-3349.6],[-1779.3,-3249.9],[-1847.9,-3217.2],[-1954.1,-3141.2],[-792.2,-2622.9],[1690.3,-719.7]]
export const more=[[2140,780,golden],[2110,908,porto],[2060,1280,hotel],[4536,-1376,agur],[4572,-1375,nurkse],...buried.map(p=>[...p,null])]
