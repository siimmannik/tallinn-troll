// The entrance of the department store Stockmann on the corner of Liivalaia and Tartu maantee. The city's photograph of the
// round front is good, but the canopy lay painted flat on the wall and the glass above it stayed dark at night. So the
// glass, the canopy on its cables and the doors are put before it. Outline of the canopy from OpenStreetMap, heights measured
// on the photographed wall, the look by day and night after a photograph. The rest of the light is in night.js (`fronts`).
import {height} from './relief.js'
import {lite} from './lite.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {canvas,rand} from './mesh.js'
import {part,pairs,side} from './majad.js'
import {Site,flat,plates,grow,stuff,flag} from './kohaabi.js'
const DARK=0x202325,STEEL=0xbdbbb4,BRASS=0x9c7647
// The front from the south to the north, as it stands in the city's model.
const curve=[[2399.2,-51.3],[2400.1,-48.1],[2400.8,-44.1],[2400.5,-40.7],[2400.2,-37.8],[2399.2,-33.5],[2398,-30.4],[2395.9,-26.6]]
const roof=pairs([2400.2,-41,2406.4,-45.3,2406.4,-37.8,2405,-32.5,2403.3,-27.8,2399,-33.9])
// The square before it, paved from the wall to the kerb; the city's map has it as grass.
const square=[2375.5,-93.6,2375.9,-93.5,2397.1,-54.7,2400.2,-46.5,2400.1,-41,2398.9,-34,2397.1,-29.5,2394,-25.2,2393.8,-24,2391.3,-22.3,2381.4,-13.8,2381,-13.9,2375.5,-23.9,2376,-12,2376,-10.2,2378.8,-6.1,2380.4,-5,2381.9,-4.8,2383.3,-5.2,2394.5,-12.4,2402.9,-17.4,2408.5,-24.2,2413.1,-31.1,2415.6,-37.9,2416.1,-40.8,2416.2,-49.2,2415.7,-52.2,2411.3,-60.3,2386.6,-102.1,2377.8,-115.5,2372,-112,2372.8,-92.1]
const LOW=1.25,HIGH=8.3
const out=(l,d)=>l.map((p,i)=>{const a=l[Math.max(0,i-1)],c=l[Math.min(l.length-1,i+1)],k=Math.hypot(c[0]-a[0],c[1]-a[1]);return [p[0]+(c[1]-a[1])/k*d,p[1]-(c[0]-a[0])/k*d]})
const along=l=>{const D=[0];for(let i=1;i<l.length;i++)D.push(D[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return Object.assign(s=>{let i=1;while(i<l.length-1&&D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]);return [l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t]},{l:D.at(-1),D})}
// Two floors of a bright shop: ceiling with lamps, white walls, shelves and racks. Painted dark, for by day the glass is.
function rooms(c,w,h){
 let s=7;const r=()=>(s=s*16807%2147483647)/2147483647
 for(const [y,H] of [[0,h*.5],[h*.5,h*.5]]){
  const g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,'#6f6a5c');g.addColorStop(.3,'#7d7869');g.addColorStop(1,'#565043');c.fillStyle=g;c.fillRect(0,y,w,H)
  for(let i=0;i<46;i++){c.fillStyle='#a5a08e';c.fillRect(r()*w,y+6+r()*20,7+r()*12,2.5)}
  for(let x=4;x<w;){const W=22+r()*46;if(r()<.72){c.fillStyle=['#8d8879','#4a463d','#655d4e','#77705f'][r()*4|0];const top=y+H*(.34+r()*.22);c.fillRect(x,top,W,y+H-top);for(let k=0;k<4;k++)for(let u=x+3;u<x+W-4;u+=5+r()*4){c.fillStyle=['#a39b86','#5a3d34','#3d4750','#8a6f4e','#b0ab9c','#2f2c29'][r()*6|0];const z=top+6+k*(y+H-top)/4;c.fillRect(u,z,3.5,6+r()*8)}}x+=W+4+r()*16}
  c.fillStyle='#3a372f';c.fillRect(0,y+H-7,w,7)}
 // The sky on the glass.
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(70,84,94,.42)');g.addColorStop(1,'rgba(38,46,52,.30)');c.fillStyle=g;c.fillRect(0,0,w,h)
}
function doors(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9a8560');g.addColorStop(1,'#5d4d35');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#b9a47a';for(let i=0;i<9;i++)c.fillRect(12+i*w/9,12,14,5);c.fillStyle='#3f3a31';for(const x of [.12,.31,.58,.83])c.fillRect(w*x,h*.52,16,h*.48)
}
function paving(b){
 const map=canvas(256,256,c=>{const r=rand(77);c.fillStyle='#d6d3cd';c.fillRect(0,0,256,256);for(let i=0;i<26;i++){const x=r()*256,y=r()*256,R=20+r()*46;for(const [u,v] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){const g=c.createRadialGradient(x+u,y+v,0,x+u,y+v,R);g.addColorStop(0,i%2?'rgba(120,110,98,.10)':'rgba(255,250,240,.12)');g.addColorStop(1,'rgba(128,118,105,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}}for(let i=0;i<5200;i++){c.fillStyle=r()<.5?'rgba(60,52,44,.10)':'rgba(255,255,255,.11)';c.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}},false,true)
 b.loose();b.flat([square],.152,stuff('stockmanniplats',{map}).name,5,0xa9a8a6,()=>false,.05);b.level()
}
function front(b){
 const g=height(2403,-38);b.level();b.rise=1;b.base=0
 const [shop,door]=plates('stockmann',[{w:1000,h:256,draw:rooms},{w:300,h:120,draw:doors}],{glow:3,side:512})
 const l=out(curve,.14),way=along(l),slice=(p,a,c,z0=0,z1=1)=>[p[0]+(p[2]-p[0])*a,p[1]+(p[3]-p[1])*z0,p[0]+(p[2]-p[0])*c,p[1]+(p[3]-p[1])*z1]
 const rows=8,cell=(HIGH-LOW)/rows,cols=Math.round(way.l/1.12)
 for(let i=0;i+1<l.length;i++){
  const f=side(l[i],l[i+1]),q=(z0,z1,d,m,uv,ink)=>b.quad(f(0,g+z0,d),f(f.l,g+z0,d),f(f.l,g+z1,d),f(0,g+z1,d),m,uv,ink)
  q(LOW,HIGH,0,'stockmann',slice(shop,way.D[i]/way.l,way.D[i+1]/way.l),0xffffff);q(-.8,LOW,.03,'eri',flat(),0x24272a)
  for(let k=0;k<=rows;k++){const z=LOW+k*cell,w=k===0||k===rows?.09:.032;q(z-w,z+w,.05,'eri',flat(),DARK)}
 }
 for(let i=0;i<=cols;i++){const s=way.l*i/cols,[p,q]=[way(Math.max(0,s-.05)),way(Math.min(way.l,s+.05))],f=side(p,q),w=i%4?.028:.055,m=f.l/2;b.quad(f(m-w,g,.06),f(m+w,g,.06),f(m+w,g+HIGH,.06),f(m-w,g+HIGH,.06),'eri',flat(),DARK)}
 // The canopy: wide outside and narrow at the wall, falling a little outwards, with a dark edge and light below.
 const A=roof[0],B=roof[5],rim=along([[2406.4,-45.3],[2406.8,-41.6],[2406.4,-37.8],[2405.8,-35.1],[2405,-32.5],[2403.3,-27.8]]),n=lite?8:14,under=stuff('stockmannialune',{emissive:0x2a251c},.75).name
 const I=k=>[A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n],O=k=>rim(rim.l*k/n),P=([x,y],z)=>[x,g+z,y]
 for(let k=0;k<n;k++){const [a,c,d,e]=[O(k),O(k+1),I(k+1),I(k)]
  b.quad(P(a,3.62),P(c,3.62),P(d,4.05),P(e,4.05),'eri',part('plekk',0,.35),0x54585b);b.quad(P(a,3.3),P(c,3.3),P(d,3.55),P(e,3.55),under,flat(),0xcdbf9f);b.quad(P(a,3.3),P(c,3.3),P(c,3.68),P(a,3.68),'eri',flat(),DARK)}
 for(const k of [0,n])b.quad(P(I(k),3.55),P(O(k),3.3),P(O(k),3.68),P(I(k),4.1),'eri',flat(),DARK)
 // The frame of steel at the wall, and the cables that hold the canopy.
 const u=[B[0]-A[0],B[1]-A[1]],L=Math.hypot(...u),N=[u[1]/L,-u[0]/L],at=(k,d)=>[A[0]+u[0]*k+N[0]*d,A[1]+u[1]*k+N[1]*d]
 for(const k of [0,1])b.rod(P(at(k,.75),0),P(at(k,.75),6.75),.2,STEEL,8)
 b.rod(P(at(-.03,.75),6.6),P(at(1.03,.75),6.6),.22,STEEL,8);b.rod(P(at(0,.75),4.9),P(at(1,.75),4.9),.07,STEEL,5)
 for(let i=0;i<10;i++){const k=(i>>1)/4*.9+.05+(i%2?.045:-.045),e=rim(rim.l*(.04+.92*i/9));b.rod(P(at(k,.75),6.6),P([e[0]+(at(k,0)[0]-e[0])*.07,e[1]+(at(k,0)[1]-e[1])*.07],3.68),.035,STEEL,4)}
 // The porch with its doors, columns before it.
 const S=[at(-.05,.2),at(-.05,3),at(1.05,3),at(1.05,.2)]
 for(let i=0;i<3;i++){const f=side(S[i],S[i+1]),m=Math.round(f.l/1.25);b.quad(f(0,g,0),f(f.l,g,0),f(f.l,g+3.4,0),f(0,g+3.4,0),'stockmann',i===1?door:slice(door,0,.4),0xffffff)
  for(let j=0;j<=m;j++){const v=f.l*j/m;b.block(f,v-.045,v+.045,g,g+3.4,.06,BRASS)}for(const z of [.05,2.35,3.3])b.block(f,0,f.l,g+z,g+z+.1,.07,BRASS)}
 for(const k of [-.22,1.22]){const p=at(k,4);fixed(...p);b.turned(...p,[[g-.3,.2],[g+3.42,.2]],0x4b3f33,10)}
 {const [x,y]=at(.5,3.6);hanging.push([x,3.2,-y,1])}
 // Two flags on the Liivalaia side.
 b.level();for(const [x,y] of [[2389.9,-80.2],[2388.4,-83.1]]){fixed(x,y);b.stand(x,y);flag(b,x,y,9.5,[0xf3f4f0,0xf3f4f0,0x1f6b4a],.9,1.5,2.4)}
}
export const store={name:'stockmann',at:[2400,-40],far:300,bare:[roof],roof:[grow(roof,.5)],
 *build(){const a=new Site(2403,-38,height(2403,-38),41);paving(a);front(a);return [a.finished({reach:700})]}}
