// What makes the square before the castle and the streets up to it worth the drive: the terrace
// wall, lamps, benches and signs, the castle's front, the cathedral's porch and people looking about.
// Built only when the vehicle is near, and all of it drawn by the game itself.
import * as T from 'three'
import {uphill,shut,city} from './road.js'
import {hill,lampHead,TALL} from './plats.js'
import {draw} from './lossiplats.js'
import fronts from '../public/lossiplats/fassaadid.json' with {type:'json'}
import {Batch,mats,canvas,rand} from './mesh.js'
import {weathered,ground} from './weather.js'
import {lightUp} from './toompea.js'
import {settled} from './street.js'
import {height} from './relief.js'
import {human} from './actors.js'
import {within} from './trolley.js'
import {lite} from './lite.js'
import {night} from './night.js'
const NEAR=330
// ---- Pictures
// Courses of dressed limestone, 4 m by 2.4 m.
const ashlar=()=>canvas(512,308,(c,w,h)=>{
 const r=rand(17);c.fillStyle='#6f6a5e';c.fillRect(0,0,w,h);let y=0
 while(y<h){const t=Math.min(h-y,18+r()*20);for(let x=-r()*60;x<w;){const l=34+r()*70,k=128+r()*58|0;c.fillStyle=`rgb(${k+6} ${k} ${k-14-r()*8|0})`;c.fillRect(x+1,y+1,l-2,t-2);c.fillStyle='rgba(255,250,230,.12)';c.fillRect(x+1,y+1,l-2,2);c.fillStyle='rgba(30,26,18,.18)';c.fillRect(x+1,y+t-4,l-2,2);if(r()<.2){c.fillStyle='rgba(52,60,36,'+(.08+.14*r())+')';c.fillRect(x+1,y+1,l-2,t-2)}x+=l}y+=t}
 for(let i=0;i<5000;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,250,235,.10)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
})
const brick=()=>canvas(256,256,(c,w,h)=>{const r=rand(5);c.fillStyle='#a89a88';c.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const k=r();c.fillStyle=`rgb(${132+k*44|0} ${66+k*26|0} ${50+k*18|0})`;c.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}})
const leaves=()=>canvas(256,128,(c,w,h)=>{const r=rand(8);c.fillStyle='#26351a';c.fillRect(0,0,w,h);for(let i=0;i<3600;i++){const k=.5+r();c.fillStyle=`rgb(${58*k|0} ${88*k|0} ${34*k|0})`;c.beginPath();c.ellipse(r()*w,r()*h,2+r()*3,1+r()*2,r()*3,0,7);c.fill()}})
// Road signs side by side, 128 points each: crossing, no entry, parking, one-way, viewpoint, zone 20.
const boards=()=>canvas(768,128,c=>{
 c.fillStyle='#8d9296';c.fillRect(0,0,768,128);const at=(i,f)=>{c.save();c.translate(i*128,0);f();c.restore()},white='#f2f2ee',blue='#1656a6',red='#c3202a'
 const sq=k=>{c.fillStyle=white;c.fillRect(2,2,124,124);c.fillStyle=k;c.fillRect(7,7,114,114)},tri=(...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.fill()}
 at(0,()=>{sq(blue);c.fillStyle=white;tri(64,18,14,108,114,108);c.fillStyle='#151515';c.beginPath();c.arc(66,44,6,0,7);c.fill();c.lineWidth=7;c.strokeStyle='#151515';c.beginPath();c.moveTo(66,52);c.lineTo(62,74);c.lineTo(48,96);c.moveTo(62,74);c.lineTo(76,96);c.moveTo(52,66);c.lineTo(80,64);c.stroke()})
 at(1,()=>{c.fillStyle=red;c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle=white;c.fillRect(20,53,88,22)})
 at(2,()=>{sq(blue);c.fillStyle=white;c.font='700 92px Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',66,70)})
 at(3,()=>{sq(blue);c.fillStyle=white;c.fillRect(56,46,16,64);tri(64,14,32,54,96,54)})
 at(4,()=>{c.fillStyle='#5b3a21';c.fillRect(2,2,124,124);c.fillStyle=white;c.font='600 23px Inter,Arial,sans-serif';c.textAlign='center';c.fillText('Vaate-',64,40);c.fillText('platvorm',64,64);c.fillRect(24,88,64,9);tri(84,76,84,109,110,92)})
 at(5,()=>{c.fillStyle=white;c.fillRect(2,2,124,124);c.strokeStyle=red;c.lineWidth=12;c.beginPath();c.arc(64,54,38,0,7);c.stroke();c.fillStyle='#161616';c.font='700 42px Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('20',64,57);c.font='600 20px Inter,Arial,sans-serif';c.fillText('ALA',64,112)})
})
// ---- The castle's front. S runs along it from its south corner, 63.4 m; heights are above the sea.
const LONG=63.4,LOW=42,HIGH=58,A=[1032.93,249.3],U=[-.1235,.9923],face=(s,o)=>[A[0]+U[0]*s+U[1]*o,A[1]+U[1]*s-U[0]*o]
const COLS=[3.3,6.65,10,15.4,20.1,23.1,27.7,30.6,35.95,39.45,42.95,46.45,51.9,54.8,59.4,62.2],MID=[33.6,49],PORCH=[33.05,50.1,3.85]
const pink=(c,x,y,w,h,r,k)=>{
 c.fillStyle='#e6bfb0';c.fillRect(x,y,w,h);for(let i=0;i<w*h/1500;i++){c.fillStyle=r()<.5?'rgba(255,238,228,.045)':'rgba(120,62,50,.035)';const a=k*(.2+r()*1.6);c.beginPath();c.ellipse(x+r()*w,y+r()*h,a,a*(.5+r()),0,0,7);c.fill()}
 for(let i=0;i<w*h/500;i++){c.fillStyle=r()<.5?'rgba(90,40,30,.06)':'rgba(255,245,238,.07)';c.fillRect(x+r()*w,y+r()*h,1.5,1.5)}
}
const front=()=>{const K=lite?26:52;return canvas(Math.round(LONG*K),Math.round((HIGH-LOW)*K),(c,W,H)=>{
 const r=rand(71),X=s=>s*K,Y=h=>(HIGH-h)*K,white='#efe9df',shade='rgba(70,36,30,.30)';pink(c,0,0,W,H,r,K)
 const block=(s,h0,w,h1,k)=>{c.fillStyle=k;c.fillRect(X(s-w/2),Y(h1),w*K,(h1-h0)*K)},arch=(s,h0,w,h1,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(X(s-w/2),Y(h0));c.lineTo(X(s-w/2),Y(h1-w/2));c.arc(X(s),Y(h1-w/2),w/2*K,Math.PI,0);c.lineTo(X(s+w/2),Y(h0));c.fill()}
 const window_=(s,h0,h1,w,round,panes)=>{
  const f=round?arch:block;f(s+.05,h0-.2,w+.5,h1+.16,shade);f(s,h0-.12,w+.42,h1+.21,white);f(s,h0,w,h1,'#5a5450');f(s+.03,h0,w-.06,h1-.07,'#2a3038')
  // Sky in the panes, then white bars.
  c.save();c.beginPath();c.rect(X(s-w/2+.05),Y(h1),(w-.1)*K,(h1-h0)*K);c.clip();const g=c.createLinearGradient(0,Y(h1),X(.6),Y(h0));g.addColorStop(0,'rgba(168,190,208,.55)');g.addColorStop(.45,'rgba(96,116,132,.35)');g.addColorStop(1,'rgba(30,34,38,.1)');if(round)arch(s,h0,w-.1,h1-.05,g);else{c.fillStyle=g;c.fillRect(X(s-w/2),Y(h1),w*K,(h1-h0)*K)}c.restore()
  c.fillStyle='#e9e6de';c.fillRect(X(s)-.045*K,Y(round?h1-.1:h1),.09*K,(h1-h0-(round?.1:0))*K);for(let i=1;i<panes;i++)c.fillRect(X(s-w/2),Y(h0+(h1-h0)*i/panes)-.03*K,w*K,(i===panes-1?.10:.055)*K)
  c.strokeStyle='#e9e6de';c.lineWidth=.07*K;c.strokeRect(X(s-w/2+.03),Y(h1-(round?w/2:0)),(w-.06)*K,(h1-h0-(round?w/2:0))*K)
  block(s,h0-.28,w+.62,h0-.12,white);c.fillStyle='rgba(60,30,26,.28)';c.fillRect(X(s-w/2-.31),Y(h0-.28),(w+.62)*K,.07*K)
 }
 // Smooth bands on the ground floor and a plinth of limestone.
 for(let h=44.3;h<48.5;h+=.52){c.fillStyle='rgba(110,58,48,.20)';c.fillRect(0,Y(h),W,.035*K);c.fillStyle='rgba(255,240,232,.18)';c.fillRect(0,Y(h)+.035*K,W,.03*K)}
 for(let x=0;x<W;){const l=(.8+r()*.9)*K,k=126+r()*34|0;c.fillStyle=`rgb(${k+6} ${k} ${k-10})`;c.fillRect(x,Y(43.95),l-1.5,2*K);x+=l}c.fillStyle='rgba(30,26,22,.35)';c.fillRect(0,Y(43.95),W,.05*K)
 COLS.forEach((s,i)=>{
  const mid=i>7&&i<12,left=i<3
  if(!mid)window_(s,45.05,47.45,1.35,left,3)
  if(mid){window_(s,49.55,53.35,1.5,true,4);window_(s,55.1,56.3,1.35,false,2)
   // Curved hoods over the tall windows of the great hall.
   c.fillStyle='rgba(80,40,34,.28)';c.beginPath();c.ellipse(X(s),Y(53.84),1.32*K,.5*K,0,Math.PI,0);c.fill();c.fillStyle=white;c.beginPath();c.ellipse(X(s),Y(53.92),1.3*K,.52*K,0,Math.PI,0);c.lineTo(X(s+1),Y(53.92));c.ellipse(X(s),Y(53.86),1*K,.3*K,0,0,Math.PI,true);c.fill();block(s,53.6,.34,54.25,white)
  }else{window_(s,49.85,52.35,1.35,left,3);window_(s,54.3,56.35,1.3,false,3)
   if(left){c.fillStyle='rgba(80,40,34,.28)';c.beginPath();c.ellipse(X(s),Y(52.86),1.12*K,.36*K,0,Math.PI,0);c.fill();c.fillStyle=white;c.beginPath();c.ellipse(X(s),Y(52.93),1.1*K,.36*K,0,Math.PI,0);c.lineTo(X(s+.85),Y(52.93));c.ellipse(X(s),Y(52.88),.85*K,.2*K,0,0,Math.PI,true);c.fill()}}
 })
 // Under the eaves the wall is darker, and by the ground it is splashed.
 let g=c.createLinearGradient(0,0,0,.9*K);g.addColorStop(0,'rgba(50,24,20,.42)');g.addColorStop(1,'rgba(50,24,20,0)');c.fillStyle=g;c.fillRect(0,0,W,.9*K);g=c.createLinearGradient(0,Y(44.6),0,Y(43));g.addColorStop(0,'rgba(40,30,24,0)');g.addColorStop(1,'rgba(40,30,24,.35)');c.fillStyle=g;c.fillRect(0,Y(44.6),W,2*K)
})}
// The entrance hall with its three arches, 16.4 m by 7 m; the sides use its left end.
const hall=()=>{const K=lite?26:52,L=PORCH[1]-PORCH[0];return canvas(Math.round(L*K),7*K,(c,W,H)=>{
 const r=rand(23),Y=h=>(49-h)*K,white='#efe9df';pink(c,0,0,W,H,r,K);for(let h=44.3;h<48.4;h+=.52){c.fillStyle='rgba(110,58,48,.22)';c.fillRect(0,Y(h),W,.035*K);c.fillStyle='rgba(255,240,232,.18)';c.fillRect(0,Y(h)+.035*K,W,.03*K)}
 for(const [s,w,top] of [[2.75,2.3,47.7],[8.2,3.9,47.9],[13.65,2.3,47.7]]){
  const a=(d,k)=>{const R=w/2+d;c.fillStyle=k;c.beginPath();c.moveTo((s-R)*K,H);c.lineTo((s-R)*K,Y(top-w/2));c.arc(s*K,Y(top-w/2),R*K,Math.PI,0);c.lineTo((s+R)*K,H);c.fill()}
  a(.3,white);const g=c.createLinearGradient(0,Y(top),0,H);g.addColorStop(0,'#2b211d');g.addColorStop(.6,'#4a3a31');g.addColorStop(1,'#5a4a3e');a(0,g)
  // Doors of oak and glass at the back of the hall.
  c.save();c.beginPath();c.rect((s-w/2)*K,Y(top),w*K,H);c.clip();const d=w*.62;c.fillStyle='#33231a';c.fillRect((s-d/2)*K,Y(top-w*.42),d*K,H);c.fillStyle='rgba(255,214,150,.34)';for(const k of [-1,1])for(let j=0;j<3;j++)c.fillRect((s+k*d*.25-d*.17)*K,Y(top-w*.42-.25-j*.95),d*.34*K,.75*K);c.restore()
  c.fillStyle=white;c.fillRect((s-.2)*K,Y(top+.42),.4*K,.62*K)
 }
 for(let x=0;x<W;){const l=(.8+r()*.9)*K,k=126+r()*34|0;c.globalCompositeOperation='source-over';x+=l}
 c.fillStyle='#8c877b';for(const [a,b] of [[0,1.3],[4.2,5.95],[10.45,12.2],[15.1,16.4]])c.fillRect(a*K,Y(43.95),(b-a)*K,2*K)
})}
// The cathedral's west porch: 8.67 m wide, wall to 9 m, gable to 11.4 m.
const portal=()=>{const K=lite?32:64;return canvas(Math.round(8.67*K),Math.round(11.4*K),(c,W,H)=>{
 const r=rand(37),X=s=>s*K,Y=h=>H-h*K,stone='#d9d3c6';c.fillStyle=stone;c.fillRect(0,0,W,H)
 for(let y=0;y<11.4;y+=.42){c.fillStyle='rgba(90,80,66,.20)';c.fillRect(0,Y(y),W,1.4);for(let x=(Math.round(y/.42)%2)*.45;x<8.7;x+=.9)c.fillRect(X(x),Y(y+.42),1.4,.42*K)}
 c.fillStyle='#837d72';c.fillRect(0,Y(1.5),W,1.5*K);for(let x=0;x<8.7;x+=1.1){c.fillStyle='rgba(30,28,24,.4)';c.fillRect(X(x),Y(1.5),1.5,1.5*K)}
 c.fillStyle='#a8483a';for(const h of [6.75,8.3])c.fillRect(0,Y(h),W,.2*K);c.fillStyle='#f1ece0';c.fillRect(0,Y(8.62),W,.32*K)
 for(let x=.2;x<8.6;x+=.5){c.fillStyle='#f1ece0';c.beginPath();c.arc(X(x+.2),Y(8.1),.2*K,0,Math.PI);c.fill()}
 // Rings of red and white stones about the way in.
 const mid=4.33,ring=(R,n,f)=>{for(let i=0;i<n;i++){c.fillStyle=f(i);c.beginPath();c.moveTo(X(mid),Y(4.2));c.arc(X(mid),Y(4.2),R*K,Math.PI+i/n*Math.PI,Math.PI+(i+1.04)/n*Math.PI);c.fill()}}
 ring(2.75,1,()=>'#efe9dc');ring(2.55,23,i=>i%2?'#a4493a':'#efe6d6');ring(2.1,1,()=>'#e9e2d3');for(const k of [-1,1]){c.fillStyle='#efe9dc';c.fillRect(X(mid+k*2.42-.33),Y(4.2),.66*K,3.2*K);c.fillStyle='#8f3f33';c.fillRect(X(mid+k*2.42-.4),Y(4.35),.8*K,.22*K);c.fillRect(X(mid+k*2.42-.4),Y(1.3),.8*K,.22*K);c.fillStyle='rgba(60,50,40,.35)';c.fillRect(X(mid+k*2.42+.18),Y(4.1),.15*K,2.9*K)}
 ring(1.85,1,()=>'#1c1512');c.fillStyle='#1c1512';c.fillRect(X(mid-1.85),Y(4.2),3.7*K,3.3*K)
 // Two doors of dark oak under a lit picture.
 for(const k of [-1,1]){c.fillStyle='#4a2f1d';c.fillRect(X(mid+k*.8-.72),Y(3.9),1.44*K,3*K);c.strokeStyle='#26170d';c.lineWidth=.05*K;for(let j=0;j<4;j++)c.strokeRect(X(mid+k*.8-.52),Y(3.7-j*.7),1.04*K,.55*K);c.fillStyle='#b18b46';c.fillRect(X(mid+k*.17-.03),Y(2.4),.07*K,.3*K)}
 const g=c.createRadialGradient(X(mid),Y(4.9),2,X(mid),Y(4.7),1.5*K);g.addColorStop(0,'#c79a43');g.addColorStop(1,'#5f4520');c.fillStyle=g;c.beginPath();c.arc(X(mid),Y(4.2),1.5*K,Math.PI,0);c.fill()
 // Mosaic in the gable: a figure on gold, only hinted at.
 const gold=(x,y,a,b)=>{c.fillStyle='#8c3b2f';c.beginPath();c.ellipse(X(x),Y(y),(a+.12)*K,(b+.12)*K,0,0,7);c.fill();c.fillStyle='#c9a04a';c.beginPath();c.ellipse(X(x),Y(y),a*K,b*K,0,0,7);c.fill();for(let i=0;i<260;i++){const t=r()*6.3,q=Math.sqrt(r());c.fillStyle=['#e6c878','#a47a2c','#d8b45c'][i%3];c.fillRect(X(x)+Math.cos(t)*q*a*K,Y(y)+Math.sin(t)*q*b*K,2.4,2.4)}c.fillStyle='#e8cf8c';c.beginPath();c.arc(X(x),Y(y+b*.35),b*.33*K,0,7);c.fill();c.fillStyle='#38506e';c.beginPath();c.ellipse(X(x),Y(y-b*.4),a*.52*K,b*.55*K,0,0,7);c.fill();c.fillStyle='#8a5a40';c.beginPath();c.arc(X(x),Y(y+b*.33),b*.17*K,0,7);c.fill()}
 gold(mid,9.75,.72,.72)
})}
// Windows and doors of the old houses, 1.8 m by 2.7 m each with their surrounds: three windows, a cellar light, two doors.
const openings=glow=>canvas(1792,384,(c,W,H)=>{
 c.clearRect(0,0,W,H);if(glow){c.fillStyle='#000';c.fillRect(0,0,W,H)}
 const pane=(x,y,w,h)=>{const g=c.createLinearGradient(x,y,x+w*.6,y+h);g.addColorStop(0,'#7f929f');g.addColorStop(.4,'#4b5963');g.addColorStop(1,'#20262b');c.fillStyle=g;c.fillRect(x,y,w,h)}
 const win=(i,cols,rows,frame,trim)=>{const x=i*256+58,y=62,w=140,h=250;if(glow){const a=w/cols,b=h/rows;for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#d9b98a');g.addColorStop(1,'#8f6a3c');c.fillStyle=g;c.fillRect(x+k*a+(k%2?4:8),y+j*b+5,a-12,b-10)}return};c.fillStyle='rgba(30,24,20,.35)';c.fillRect(x-22,y-22,w+48,h+50);c.fillStyle=trim;c.fillRect(x-24,y-24,w+48,h+42);c.fillStyle='rgba(40,34,28,.4)';c.fillRect(x-24,y+h+14,w+48,4);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x-24,y-24,w+48,3);c.fillStyle='#2a2522';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle=frame;c.fillRect(x,y,w,h);const a=w/cols,b=h/rows;for(let j=0;j<rows;j++)for(let k=0;k<cols;k++)pane(x+k*a+(k%2?4:8),y+j*b+5,a-12,b-10);c.fillStyle='rgba(255,246,226,.22)';c.fillRect(x+10,y+10,16,h-20);c.fillRect(x+w-26,y+10,16,h-20);c.fillStyle='rgba(10,8,6,.35)';c.fillRect(x,y,w,7);c.fillStyle=trim;c.fillRect(x-32,y+h+4,w+64,13)}
 win(0,2,3,'#efece4','#ddd6c8');win(1,2,4,'#e9e6dc','#d2cabb');win(2,2,3,'#6d4c33','#cfc7b8');if(glow)return
 {const x=3*256+70,y=290;c.fillStyle='#8f897c';c.fillRect(x-12,y-12,140,74);c.fillStyle='#1c1d1e';c.fillRect(x,y,116,50);c.strokeStyle='#4a4d4f';c.lineWidth=5;for(let k=1;k<5;k++){c.beginPath();c.moveTo(x+k*23,y);c.lineTo(x+k*23,y+50);c.stroke()}}
 {const x=6*256+128,arch=(w,t)=>{c.beginPath();c.moveTo(x-w,H-6);c.lineTo(x-w,t+w*1.7);c.quadraticCurveTo(x-w,t+w*.7,x,t);c.quadraticCurveTo(x+w,t+w*.7,x+w,t+w*1.7);c.lineTo(x+w,H-6);c.closePath()};c.fillStyle='#cfcabd';arch(74,8);c.fill();c.fillStyle='#8d877b';arch(62,24);c.fill();c.save();arch(52,40);c.clip();pane(x-52,30,104,350);c.strokeStyle='#3a3936';c.lineWidth=2;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(x+k*17,30);c.lineTo(x+k*17,H);c.stroke()}for(let k=40;k<H;k+=20){c.beginPath();c.moveTo(x-60,k);c.lineTo(x+60,k);c.stroke()}c.fillStyle='#b9b3a6';c.fillRect(x-4,40,8,H);c.restore()}
 for(const [i,k,round] of [[4,'#3f4d3a',true],[5,'#5a3522',false]]){const x=i*256+38,w=180,top=70;c.fillStyle='#c6bfb0';if(round){c.beginPath();c.moveTo(x-20,H);c.lineTo(x-20,top+80);c.arc(x+w/2,top+80,w/2+20,Math.PI,0);c.lineTo(x+w+20,H);c.fill();c.fillStyle='#211a15';c.beginPath();c.moveTo(x,H);c.lineTo(x,top+80);c.arc(x+w/2,top+80,w/2,Math.PI,0);c.lineTo(x+w,H);c.fill();c.save();c.clip()}else{c.fillRect(x-20,top-30,w+40,H);c.fillStyle='#211a15';c.fillRect(x,top-8,w,H);c.save()}
  c.fillStyle=k;c.fillRect(x+5,top+74,w/2-8,H);c.fillRect(x+w/2+3,top+74,w/2-8,H);pane(x+8,top-4,w-16,68);c.fillStyle=k;c.fillRect(x+w/2-3,top-10,6,90);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=4;for(const q of [x+16,x+w/2+14])for(const [a,b] of [[top+88,90],[top+192,100]])c.strokeRect(q,a,w/2-30,b);c.fillStyle='#b9924c';c.fillRect(x+w/2+8,top+186,6,20);c.restore()}
})
const plaster=()=>canvas(512,512,(c,w,h)=>{const r=rand(61);c.fillStyle='#e6e6e4';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.03)':'rgba(60,56,50,.016)';c.beginPath();c.ellipse(r()*w,r()*h,14+r()*70,10+r()*50,r()*3,0,7);c.fill()}for(let i=0;i<9000;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.10)':'rgba(40,36,30,.09)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}for(let i=0;i<14;i++){c.strokeStyle='rgba(60,54,46,.16)';c.lineWidth=1;c.beginPath();let x=r()*w,y=r()*h;c.moveTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+=r()*26-13,y+=r()*30);c.stroke()}})
// The lime colours of the old town: the hue the wall has from the air, as light as it is by day.
const LIME=[[.105,.42,.80],[.12,.22,.84],[.07,.30,.82],[.045,.30,.80],[.24,.12,.78],[.58,.10,.78],[.10,.10,.86]],hsl={}
function tint(ink,q){const c=new T.Color(ink);c.getHSL(hsl,T.SRGBColorSpace);const [h,s,l]=LIME[q*LIME.length|0],strong=hsl.s>.2;return hsl.h<.17&&strong?c.setHSL(hsl.h,.14+hsl.s*1.3,.76,T.SRGBColorSpace):c.setHSL(h,s,l,T.SRGBColorSpace)}
// The houses along the streets, a finger's breadth before the walls that were photographed from the air.
function houses(level){
 const r=rand(97),paint={},T1=new T.Color(),light=new T.Color(0xe9e3d6)
 for(const [x,y,u,v,sole,top,ink,dome,home] of fronts){
  const l=Math.hypot(u-x,v-y),ux=(u-x)/l,uy=(v-y)/l,eave=top/10,F=(s,o,h)=>[x+ux*s+uy*o,h,y+uy*s-ux*o],g=s=>height(x+ux*s+uy*.6,y+uy*s-ux*.6)+.1,foot=Math.max(g(0),g(l)),low=Math.min(g(0),g(l)),H=eave-foot;if(H<2.6||sole/10-foot>2)continue
  const base=dome?new T.Color(0xe3dfd3):(paint[home+':'+Math.round(top/25)]||=tint(ink,r())).clone(),wall=base.getHex(),box=(a,c,o,d,e,f,mat,col)=>{const at=(p,q)=>[x+ux*q+uy*p,y+uy*q-ux*p];level.box(at,o,d,e,f,a,c,mat,col)}
  const flat=(a,c,e,f,o,mat,uv,col=0xffffff)=>level.quad(F(a,o,e),F(c,o,e),F(c,o,f),F(a,o,f),mat,uv,col)
  const skin=dome?'kirikusein':'majasein';flat(0,l,low-.6,eave,.05,skin,[0,(low-.6)/4,l/4,eave/4],wall)
  box(0,l,.02,.09,low-.6,foot+.55,skin,T1.copy(base).multiplyScalar(.62).getHex());const trim=T1.copy(base).lerp(light,.6).getHex()
  if(l>4){box(0,l,.03,.24,eave-.34,eave-.12,skin,trim);box(0,l,.03,.34,eave-.12,eave+.02,skin,trim)}
  if(dome){const n=Math.floor(l/6.5)||(l>3.4?1:0),h=Math.min(8,H*.62),w=h*.3;if(H>5)for(let i=0;i<n;i++){const s=(i+.5)*l/n;flat(s-w/2,s+w/2,foot+H*.22,foot+H*.22+h,.1,'majaavad',[6.01/7,0,6.99/7,1])}continue}
  const floors=Math.max(1,Math.round((H-.5)/3.6)),tall=(H-.5)/floors,n=Math.max(1,Math.round((l-.6)/(2.7+r()*.6))),gap=l/n,kind=r()*3|0,door=l>7?1+Math.floor(r()*(n-1)):-1
  if(floors>1&&l>6)box(0,l,.03,.12,foot+.5+tall-.12,foot+.5+tall+.06,'majasein',trim)
  if(l<2.4)continue
  for(let f=0;f<floors;f++)for(let i=0;i<n;i++){
   const s=(i+.5)*gap,W=Math.min(1.8,gap*.94),K=W/1.8,h=Math.min(2.7*K,tall*.98)
   if(!f&&i===door){const k=4+(r()*2|0);flat(s-W/2,s+W/2,g(s)-.05,g(s)+2.75,.11,'majaavad',[(k+.01)/7,0,(k+.99)/7,1]);box(s-W/2-.1,s+W/2+.1,.05,.6,low-.5,g(s)+.12,'kivi',0x9d978c);continue}
   const z=foot+.55+f*tall+(tall-h)*.45-.1,dark=r()>.3,mat=dark?'majaavad':'valgeaken';flat(s-W/2,s+W/2,z,z+h,.1,mat,[(kind+.01)/7,0,(kind+.99)/7,1])
  }
 }
}
// ---- Shapes
function build(){
 const b=new Batch(),far=new Batch(),level=new Batch(),muur='muur'
 level.rise=far.rise=1
 // Walls: along each line of [x, y, top]; a top over 15 is a height above the sea.
 for(const [kind,w,...p] of hill.fences){
  const n=p.length/3,mat=[muur,'kivi','tellis'][kind],P=[];let run=0
  for(let i=0;i+1<n;i++){const [x,y,t,u,v,z]=p.slice(i*3,i*3+6),m=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/2));for(let k=i?1:0;k<=m;k++)P.push([x+(u-x)*k/m,y+(v-y)*k/m,t+(z-t)*k/m])}
  const side=P.map((q,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [(c[1]-a[1])/l*w/2,-(c[0]-a[0])/l*w/2]})
  if(kind===3){P.forEach(([x,y,t],i)=>{if(i){const [u,v,z]=P[i-1];for(const h of [t,t*.55,.25])b.beam([u,h,v],[x,h,y],.018,'metal',0x2c3032,4);for(let k=0;k<8;k++){const f=(k+.5)/8;b.beam([u+(x-u)*f,.2,v+(y-v)*f],[u+(x-u)*f,t,v+(y-v)*f],.009,'metal',0x2c3032,3)}}b.beam([x,0,y],[x,t+.06,y],.028,'metal',0x26292b,5)});continue}
  const Q=P.map(([x,y,t],i)=>{const [a,c]=side[i],top=t>15?t:height(x,y)+t,l=Math.min(height(x+a*4,y+c*4),height(x,y),top-.3),r=Math.min(height(x-a*4,y-c*4),height(x,y),top-.3);return {x,y,a,c,top,low:Math.min(l,r)-.4}})
  for(let i=1;i<Q.length;i++){const q=Q[i-1],s=Q[i],l=Math.hypot(s.x-q.x,s.y-q.y),S=kind===2?1:4,V=kind===2?1:2.4
   for(const k of [1,-1]){const e=[q.x+q.a*k,q.y+q.c*k],f=[s.x+s.a*k,s.y+s.c*k],m=[[e[0],q.low,e[1]],[f[0],s.low,f[1]],[f[0],s.top,f[1]],[e[0],q.top,e[1]]],z=level.part(mat,q.x,q.y),o=z.p.length/3;for(const [j,v] of m.entries()){z.p.push(v[0],v[1],-v[2]);z.c.push(1,1,1);z.r.push(1);z.uv.push((run+(j===1||j===2?l:0))/S,v[1]/V)}z.i.push(...k>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2])}
   // Capping slabs reach a little over both faces.
   const g=.07+w/2,h=w/2,cap=(q,k,y)=>[q.x+q.a/h*g*k,q.top+y,q.y+q.c/h*g*k],col=kind===2?0x9a5a48:0xc9c3b4
   level.quad(cap(q,-1,.12),cap(s,-1,.12),cap(s,1,.12),cap(q,1,.12),'kivi',[0,0,1,1],col);for(const k of [1,-1])level.quad(cap(q,k,-.02),cap(s,k,-.02),cap(s,k,.12),cap(q,k,.12),'kivi',[0,0,1,1],col);run+=l}
  for(const [q,k] of [[Q[0],-1],[Q.at(-1),1]]){const e=[q.x+q.a,q.y+q.c],f=[q.x-q.a,q.y-q.c];level.quad([e[0],q.low,e[1]],[f[0],q.low,f[1]],[f[0],q.top,f[1]],[e[0],q.top,e[1]],mat,[0,q.low/2.4,w/4,q.top/2.4])}
 }
 // The garden runs level to its wall, over the steep ground behind it.
 {const D=hill.deck,F=hill.fences[0].slice(2);for(let i=0;i+7<D.length;i+=4){const [a,c,d,e,f,g,h,k]=D.slice(i,i+8),top=(x,y)=>{let m=1e9,t=43.5;for(let j=0;j<F.length;j+=3){const q=Math.hypot(F[j]-x,F[j+1]-y);if(q<m){m=q;t=F[j+2]}}return t-.85},n=Math.max(1,Math.ceil(Math.hypot(f-a,g-c)/4))
  for(let j=0;j<n;j++){const L=(p,q,t)=>p+(q-p)*t,s=j/n,t=(j+1)/n,A=[L(a,f,s),L(c,g,s)],B=[L(a,f,t),L(c,g,t)],C=[L(d,h,t),L(e,k,t)],E=[L(d,h,s),L(e,k,s)],q=[[...A,top(...A)],[...B,top(...B)],[...C,height(...C)+.12],[...E,height(...E)+.12]].map(([x,y,z])=>[x,z,y]);level.quad(...q,'gravel',[A[0]/3,A[1]/3,C[0]/3,C[1]/3])}}}
 // A round corner tower of the old bastion, where the wall turns north.
 {const [cx,cy,R]=[973.2,210.6,3.3],n=28,low=Math.min(...[0,1,2,3].map(i=>height(cx+Math.cos(i*1.57)*R,cy+Math.sin(i*1.57)*R)))-.5,top=43.75;for(let i=0;i<n;i++){const P=(k,h,r=R)=>[cx+Math.cos(k/n*6.2832)*r,h,cy+Math.sin(k/n*6.2832)*r],u=R*6.2832/4;level.quad(P(i,low),P(i+1,low),P(i+1,top),P(i,top),muur,[i/n*u,low/2.4,(i+1)/n*u,top/2.4]);level.quad(P(i,top,R+.08),P(i+1,top,R+.08),P(i+1,top+.13,R+.08),P(i,top+.13,R+.08),'kivi',[0,0,1,1],0xc9c3b4);level.quad(P(i,top+.13,R+.08),P(i+1,top+.13,R+.08),P(i+1,top+.13,0),P(i,top+.13,0),'kivi',[0,0,1,1],0xb8b2a3)}}
 // Clipped hedges about the lawns of the garden.
 for(const p of hill.plots){const n=p.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,x=p[i*2],y=p[i*2+1],u=p[j*2],v=p[j*2+1],l=Math.hypot(u-x,v-y);if(l<.1)continue;const ax=(u-x)/l,ay=(v-y)/l,at=(f,r)=>[x+ax*f+ay*r,y+ay*f-ax*r],w=.24,m=l/1.2,Q=(f,r,h)=>{const [e,q]=at(f,r);return [e,h,q]};for(const [r,s] of [[w,1],[-w,-1]])b.quad(Q(-.12,r,.05),Q(l+.12,r,.05),Q(l+.12,r*.86,.55),Q(-.12,r*.86,.55),'hekk',[0,0,m,.5]);b.quad(Q(-.12,w*.86,.55),Q(l+.12,w*.86,.55),Q(l+.12,-w*.86,.55),Q(-.12,-w*.86,.55),'hekk',[0,.5,m,.9])}}
 // ---- Lamps: tall ones along the ways up, cast-iron lanterns on the square, brackets in the old streets.
 const iron=0x23282a,glass=(x,y,h,k=1)=>{
  for(let i=0;i<4;i++){const P=(j,r,z)=>[x+Math.cos(j*1.5708+.785)*r*k,h+z*k,y+Math.sin(j*1.5708+.785)*r*k];b.quad(P(i,.12,0),P(i+1,.12,0),P(i+1,.21,.42),P(i,.21,.42),'laternaklaas',[0,0,1,1],0xffffff);b.quad(P(i,.25,.42),P(i+1,.25,.42),P(i+1,.03,.62),P(i,.03,.62),'plain',[0,0,1,1],iron);b.beam(P(i,.12,0),P(i,.21,.42),.012*k,'plain',iron,3)}
  b.beam([x,h+.6*k,y],[x,h+.74*k,y],.02*k,'plain',iron,4)}
 hill.lamps.forEach((l,i)=>{
  const [x,y]=l,[u,v,h]=lampHead(l,i)
  if(i<TALL){b.post(x,y,[[0,.09],[1.1,.09],[1.16,.065],[7.1,.045]],'metal',0x3a4144,10);b.beam([x,7.05,y],[u,7.5,v],.03,'metal',0x3a4144,5);const c=Math.cos(l[2]/100),s=Math.sin(l[2]/100);b.box((f,r)=>[u+c*f+s*r,v+s*f-c*r],-.42,.2,7.42,7.52,-.14,.14,'plain',0x4b5255);b.box((f,r)=>[u+c*f+s*r,v+s*f-c*r],-.34,.12,7.405,7.42,-.1,.1,'laternaklaas')}
  else{b.post(x,y,[[0,.17],[.18,.17],[.24,.11],[.8,.095],[.86,.12],[.94,.07],[3.1,.045],[3.16,.08],[3.24,.05],[3.4,.05]],'plain',iron,12);glass(x,y,3.4,1.15)}
 })
 for(const [x,y,d] of hill.lanterns){const c=Math.cos(d/100),s=Math.sin(d/100),P=(o,h)=>[x+c*o,h,y+s*o];b.beam(P(0,3.75),P(.75,4.15),.02,'plain',iron,4);b.beam(P(0,4.25),P(.75,4.15),.02,'plain',iron,4);b.beam(P(.02,3.6),P(.02,4.4),.03,'plain',iron,4);glass(x+c*.75,y+s*.75,3.45)}
 for(const [x,y] of hill.bollards)b.post(x,y,[[0,.13],[.62,.115],[.72,.09],[.78,.04],[.79,.001]],'plain',0xb7b1a5,12)
 for(const [x,y] of hill.bins)b.post(x,y,[[0,.2],[.85,.23],[.88,.25],[.95,.25],[.97,.1],[.97,.001]],'plain',0x2d3436,14)
 for(const [x,y,d,kind] of hill.benches){const c=Math.cos(d/100),s=Math.sin(d/100),at=(f,r)=>[x+c*f+s*r,y+s*f-c*r];if(kind){for(let k=0;k<4;k++)b.box(at,-.2+k*.12,-.1+k*.12,.54,.58,-.85,.85,'plain',0xe8e6de);for(let k=0;k<3;k++)b.box(at,-.3,-.26,.7+k*.13,.8+k*.13,-.85,.85,'plain',0xe8e6de);for(const r of [-.7,.7]){b.box(at,-.28,-.22,.1,1.05,r-.03,r+.03,'plain',0x2a2e30);b.box(at,.16,.22,.1,.54,r-.03,r+.03,'plain',0x2a2e30)}}else{b.box(at,-.24,.24,.42,.56,-.95,.95,'plain',0xb9b3a6);for(const r of [-.6,.6])b.box(at,-.18,.18,.1,.42,r-.14,r+.14,'plain',0x9c968a)}}
 for(const [x,y,d,k] of hill.signs){
  const c=Math.cos(d/100),s=Math.sin(d/100),P=(o,h,f)=>[x-s*o+c*f,h,y+c*o+s*f],h=k===4?1.9:2.35,w=.31;b.beam([x,0,y],[x,h+.72,y],.03,'metal',0x8f979b,7)
  if(k===1){const n=20;for(let i=0;i<n;i++){const q=j=>P(Math.cos(j/n*6.2832)*w,h+.33+Math.sin(j/n*6.2832)*w,.035),z=b.part('margid',x,y),o=z.p.length/3,uv=j=>[(1.5+Math.cos(j/n*6.2832)*.48)/6,.5+Math.sin(j/n*6.2832)*.48];for(const [v,t] of [[P(0,h+.33,.035),[.25,.5]],[q(i),uv(i)],[q(i+1),uv(i+1)]]){z.p.push(v[0],v[1],-v[2]);z.c.push(1,1,1);z.r.push(0);z.uv.push(...t)}z.i.push(o,o+1,o+2)}}
  else b.quad(P(-w,h,.035),P(w,h,.035),P(w,h+.66,.035),P(-w,h+.66,.035),'margid',[k/6+.002,.01,(k+1)/6-.002,.99])
  if(k!==1)b.quad(P(w,h,.028),P(-w,h,.028),P(-w,h+.66,.028),P(w,h+.66,.028),'plain',[0,0,1,1],0x7d8488)
 }
 for(const [x,y,u,v] of shut()){const l=Math.hypot(u-x,v-y),c=(u-x)/l,s=(v-y)/l,at=(f,r)=>[x+c*f+s*r,y+s*f-c*r];for(const f of [.4,l/2,l-.4]){b.box(at,f-.05,f+.05,0,1.05,-.05,.05,'plain',0x8d9296);b.box(at,f-.09,f+.09,0,.1,-.4,.4,'plain',0x5b6063)}for(const h of [.45,.8])for(let i=0,n=Math.round(l/.5);i<n;i++)b.box(at,i*l/n,(i+1)*l/n,h,h+.2,-.03,.03,'plain',i%2?0xc4261f:0xf1f0ea)}
 houses(level)
 // ---- The castle: a sharp picture a hand's breadth before the photographed wall, and what stands out of it.
 const F=(s,o,h)=>{const [x,y]=face(s,o);return [x,h,y]},box=(s0,s1,o0,o1,h0,h1,mat,col)=>level.box((o,s)=>face(s,o),o0,o1,h0,h1,s0,s1,mat,col),white=0xece6da,O=.09
 level.quad(F(0,O,LOW),F(LONG,O,LOW),F(LONG,O,HIGH),F(0,O,HIGH),'loss',[0,0,1,1])
 const gable=(a,c,h,o)=>{const m=(a+c)/2,z=level.part('krohv',...face(m,o)),n=z.p.length/3;for(const q of [F(a,o,HIGH),F(c,o,HIGH),F(m,o,h)]){z.p.push(q[0],q[1],-q[2]);const k=new T.Color(0xdcaa9b);z.c.push(k.r,k.g,k.b);z.r.push(1);z.uv.push(0,0)}z.i.push(n,n+1,n+2)
  // Sloping mouldings and a round shield between them.
  for(const e of [a,c]){const l=(o,d)=>F(e+(e<m?-.25:.25),o,HIGH+.02+d),t=(o,d)=>F(m,o,h+.12+d);level.quad(l(o+.34,0),t(o+.34,0),t(o+.34,.26),l(o+.34,.26),'krohv',[0,0,1,1],white);level.quad(l(o+.34,.26),t(o+.34,.26),t(o-.4,.26),l(o-.4,.26),'krohv',[0,0,1,1],0xb5674f);level.quad(l(o-.05,0),t(o-.05,0),t(o+.34,0),l(o+.34,0),'krohv',[0,0,1,1],0xbdb5a8)}
  const R=.62,y=HIGH+(h-HIGH)*.42;for(let i=0;i<18;i++){const P=(j,r)=>F(m+Math.cos(j/18*6.2832)*r,o+.06,y+Math.sin(j/18*6.2832)*r*1.15);level.quad(P(i,R),P(i+1,R),P(i+1,R*.76),P(i,R*.76),'krohv',[0,0,1,1],white);level.quad(P(i,R*.76),P(i+1,R*.76),P(i+1,0),P(i,0),'krohv',[0,0,1,1],0xc9a24e)}}
 gable(0,13.1,60.85,O);gable(MID[0],MID[1],60.05,O+.12)
 box(-.05,LONG,O,O+.42,57.62,57.9,'krohv',white);box(-.05,LONG,O,O+.55,57.9,58.05,'krohv',0xd9d2c5);box(-.02,LONG,O,O+.16,48.82,49.05,'krohv',white)
 for(const s of [.35,12.75,MID[0]+.35,37.7,41.2,44.7,MID[1]-.35,LONG-.4]){box(s-.33,s+.33,O,O+.12,s>MID[0]&&s<MID[1]?49.05:49.1,57.2,'krohv',white);box(s-.43,s+.43,O,O+.2,57.2,57.62,'krohv',white);box(s-.41,s+.41,O,O+.18,49.05,49.4,'krohv',white)}
 for(const s of [13.3,33.2,49.4]){const [x,y]=face(s,O+.2);level.beam([x,43,y],[x,57.7,y],.07,'plain',0x6d4a40,8)}
 // The hall before the doors carries a balcony.
 {const [p,q,o]=PORCH,e=o+.22,w=.24;level.quad(F(p,e,LOW),F(q,e,LOW),F(q,e,49),F(p,e,49),'loss2',[0,0,1,1]);level.quad(F(p,O,LOW),F(p,e,LOW),F(p,e,49),F(p,O,49),'loss2',[0,0,.0785,1]);level.quad(F(q,e,LOW),F(q,O,LOW),F(q,O,49),F(q,e,49),'loss2',[0,0,.0785,1])
  box(p-.15,q+.15,O,e+.18,48.85,49.1,'krohv',white);box(p,q,O,e+.05,49.1,49.13,'krohv',0x9c978c)
  const post=(s,d)=>box(s-.16,s+.16,d-.16,d+.16,49.1,50.12,'krohv',white);for(const s of [p+.1,p+5.6,q-5.6,q-.1])post(s,e-.05);const rail=(a,c)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.round(l/.16);for(const h of [49.24,50.02]){const A=F(...a,h),C=F(...c,h);level.beam(A,C,.022,'metal',0x2a2e30,4)}for(let i=1;i<n;i++){const t=i/n,s=a[0]+(c[0]-a[0])*t,d=a[1]+(c[1]-a[1])*t;level.beam(F(s,d,49.24),F(s,d,50.02),.009,'metal',0x2a2e30,3)}}
  rail([p+.1,e-.05],[q-.1,e-.05]);rail([p+.1,O],[p+.1,e-.05]);rail([q-.1,O],[q-.1,e-.05])
  // Three flags over the doors.
  for(const s of [p+5.6,q-5.6]){const a=F(s,e+.05,50.1),c=F(s,e+1.5,52.6);level.beam(a,c,.03,'plain',0xe4e1d8,5);const P=(t,d)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-d,a[2]+(c[2]-a[2])*t];for(let k=0;k<3;k++)level.quad(P(.45,.32*k+.32),P(.98,.32*k+.32),P(.98,.32*k),P(.45,.32*k),'lipud',[0,0,1,1],[0x1f6fc4,0x15171a,0xf2f2ee][k])}}
 // The cathedral's porch and its granite steps down to the pavement.
 {const p=[1069.3,300.3],q=[1072.1,292.1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l,G=(s,o,h)=>[p[0]+ux*s+uy*o,h,p[1]+uy*s-ux*o],out=1,Z=43.6,z=level.part('portaal',p[0],p[1]),n=z.p.length/3
  for(const [s,h,u,v] of [[0,Z,0,0],[l,Z,1,0],[l,Z+9,1,9/11.4],[l/2,Z+11.4,.5,1],[0,Z+9,0,9/11.4]]){const g=G(s,out*.08,h);z.p.push(g[0],g[1],-g[2]);z.c.push(1,1,1);z.r.push(1);z.uv.push(u,v)}z.i.push(n,n+1,n+2,n,n+2,n+3,n,n+3,n+4)
  const low=Math.min(height(...[0,2].map(i=>G(l/2,out*2,0)[i])),height(p[0],p[1]));for(let k=0;k<5;k++)level.box((f,r)=>{const g=G(l/2+r,out*f,0);return [g[0],g[2]]},0,2-k*.38,low-.2,low+.2+(k+1)*.15,-2.5+k*.1,2.5-k*.1,'krohv',0x9d978c)}
 const g=new T.Group();b.finish(g,{cast:['plain','metal','hekk'],reach:210});{const l=new T.Group();level.finish(l,{cast:[muur,'krohv','loss2'],reach:NEAR});
  // What is out of the picture is told from the ground up, and these heights are from the sea.
  for(const o of [...l.children]){const c=o.geometry.boundingSphere.center;c.y-=height(c.x,-c.z);g.add(o)}}return g
}
function materials(){
 const L=(name,p,kind='build')=>{const m=mats[name]=new T.MeshLambertMaterial({name,vertexColors:true,...p});weathered(m,kind);m.userData.windows=false;return m}
 L('muur',{map:ashlar(),side:T.DoubleSide});L('tellis',{map:brick(),side:T.DoubleSide});L('hekk',{map:leaves(),side:T.DoubleSide});L('margid',{map:boards(),side:T.DoubleSide,emissive:0x141414});L('lipud',{side:T.DoubleSide})
 // Painted plaster and stone of the castle, in the same warm light at night as the photographed one.
 const lit=(name,p)=>{const m=mats[name]=new T.MeshLambertMaterial({name,vertexColors:true,...p});lightUp(m)}
 L('kivi',{side:T.DoubleSide});lit('krohv',{side:T.DoubleSide});lit('loss',{map:front(),side:T.DoubleSide});lit('loss2',{map:hall(),side:T.DoubleSide});lit('portaal',{map:portal(),side:T.DoubleSide})
 for(const n of ['loss','loss2','portaal'])mats[n].map.anisotropy=8
 L('majasein',{map:plaster(),side:T.DoubleSide});lit('kirikusein',{map:mats.majasein.map,side:T.DoubleSide});for(const n of ['majaavad','valgeaken']){L(n,{map:n==='majaavad'?openings():mats.majaavad.map,alphaTest:.5,side:T.DoubleSide,...n==='valgeaken'?{emissive:0xffb765,emissiveMap:openings(true),emissiveIntensity:0}:{}})}mats.majaavad.map.wrapS=T.ClampToEdgeWrapping
 const glow=mats.laternaklaas=new T.MeshLambertMaterial({name:'laternaklaas',vertexColors:true,color:0xe8e4d6,emissive:0xffc878,side:T.DoubleSide});glow.userData.glow=0
}
// ---- Visitors
let folk=[],state=0
function visitors(scene){folk=hill.people.slice(0,lite?10:24).map(([x,y,d],i)=>{const p=human(i*5+2,(i*.41+.17)%1);p.position.set(x,.14,-y);p.rotation.y=d/100+Math.PI/2;p.visible=false;scene.add(p);return {p,x,y}})}
// Every frame: they look about, and step out of the picture where a vehicle comes through.
export function looking(g,cam){
 if(state!==2)return
 mats.laternaklaas.emissiveIntensity=night.dark.value*1.6;mats.valgeaken.emissiveIntensity=night.dark.value*1.5
 for(const [i,{p,x,y}] of folk.entries()){const d=Math.hypot(cam.position.x-x,cam.position.z+y);p.visible=d<140&&!within(g.bus,x,y,.5);if(p.visible)p.userData.pose(g.time+i*3,0,0,d,Math.sin(g.time*.21+i*2)*.3)}
}
export function approach(scene,renderer,x,y,ready){
 // The stones are laid in the Old Town's streets too.
 if(uphill&&city.kivi?.length&&Math.hypot(x-1350,y-600)<750)draw()
 if(!uphill||state||Math.hypot(x-1085,y-250)>430)return
 state=1;(async()=>{
  await draw();materials();const g=build();await ready(g);for(const o of [...g.children]){o.name='lossiplats';if(o.material.userData.flat)ground.push(o);if(o.castShadow)o.userData.shade=60;settled(scene,o)}
  visitors(scene);state=2
 })().catch(e=>console.error(e))
}
