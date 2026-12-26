// The Baltic station beside the tram stop: the tracks and platforms behind the station with orange electric trains, the low
// hall of the suburban trains and the market hall with its row of gables. Tracks, platforms and outlines from OpenStreetMap,
// heights from the city's model, looks after photographs. The trains carry no name.
import {height} from './relief.js'
import {lite} from './lite.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {part,pairs,walls,shade,side} from './majad.js'
import {Site,frame,flat,plates,clock,grow,bench,stuff,pave} from './kohaabi.js'
const STONE=0xfdf3de,TIN=0x62686d,DARK=0x2a2e31,TIMBER=0x9a6a42,RED=0x7a3a28,ORANGE=0xe4571c,ZINC=0x8b9195
const market=pairs([755.6,957.1,778,944.9,803.6,937.6,787.7,928.7,790.1,899.4,827.4,877.1,835.3,870.6,880.8,847.5,894.6,871.1,904.3,865.3,917.3,873.3,953.3,895.7,945.5,903.3,840,964.6])
const hall=pairs([987.3,855.9,999.8,863.7,1006.4,853.4,1024.1,864.6,1022.6,867.1,1027.9,870.4,1054.1,829.2,998.2,793.4,994.2,799.6,1014.8,812.7]),shell=pairs([1008.1,852.1,1027.1,864.1,1039.2,845,1020.2,833.3]),yard=pairs([1021,830.7,1027.3,820.7,1041.1,829.5,1036.9,836,1029.6,831.4,1027.4,834.8])
const rails=[[992,810,858,724.5,760,662],[987,819,858,737,829,718,780,682],[981,827,907,780,853,744,800,705],[976,835,900,787,848,751,777,701],[971,844,896,796,866,776,842,758,817,738,777,701],[973,856,932,830,902,811,869,791,838,765,811,739,777,701],[930,841,920,834,880,808,863,795,839,772,811,739],[920,752,907,745,760,651]].map(pairs)
const decks=[[853,752,872,760,892,773,907,782,932,799,981,830,978,835,957,821,937,809,919,797,888,777],[858,745,860,741,875,750,901,767,928,784,967,809,987,821,983,827,967,816,952,807,924,789,909,779],[862,738,865,733,889,748,908,760,924,770,951,787,975,802,992,813,989,818,972,807,951,794,933,782,913,770],[760,652,792,673,819,691,847,709,878,729,912,750,909,756,893,745,867,729,832,707,794,683,757,659],[789,666,792,660,809,672,830,685,850,698,870,710,901,730,919,741,915,747,895,735,872,720,857,710,839,699],[848,760,851,756,876,774,915,799,946,820,976,838,973,843,957,833,922,811,902,798],[843,768,846,764,873,784,917,812,943,829,975,849,973,854,948,838,906,811,886,799,869,788],[868,797,870,793,900,812,933,833,930,838,882,808]].map(pairs)
const long=l=>{const D=[0];for(let i=1;i<l.length;i++)D.push(D[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const at=s=>{let i=1;while(i<l.length-1&&D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]),[p,q]=[l[i-1],l[i]];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,Math.atan2(q[1]-p[1],q[0]-p[0])]};return {length:D.at(-1),at}}
const RAIL=15.02 // the yard is level: heads of the rails above the sea
// One coach on a track from s0 to s1; `nose` its sloping end, 1 in front, -1 behind.
function coach(b,way,s0,s1,nose,z){
 const p=way.at((s0+s1)/2),at=frame(...p),L=(s1-s0)/2-.35,P=(f,r,h)=>{const [x,y]=at(f,r);return [x,z+h,y]},q=(A,B,C,D,ink,t,uv)=>b.quad(A,B,C,D,'eri',uv||(t?part(t):flat()),ink),W=1.42,a=nose<0?-L+2.6:-L,c=nose>0?L-2.6:L
 for(const s of [-1,1]){const w=(f0,f1,h0,h1,ink,o=0,uv)=>q(P(f0,s*(W+o),h0),P(f1,s*(W+o),h0),P(f1,s*(W+o),h1),P(f0,s*(W+o),h1),ink,0,uv);w(a,c,.45,1.05,0x3b3f42);w(a,c,1.05,3.75,ORANGE)
  w(a+.4,c-.4,2.05,3.05,0x20262b,.015);const n=Math.round((c-a-1)/2.1);for(let i=0;i<n;i++){const u=a+.7+i*(c-a-1.4)/n;w(u,u+1.5,2.12,2.98,0x9fb4bd,.022,part('klaas',0,1,0,1,3))}
  for(const u of [a+(c-a)*.3,a+(c-a)*.72]){w(u-.75,u+.75,1.02,3.2,0xd9dcdc,.03);for(const e of [-.38,.38])w(u+e-.27,u+e+.27,1.9,3,0x9fb4bd,.036,part('klaas',0,1,0,1,3));w(u-.03,u+.03,1.02,3.2,0x55595b,.04)}
  for(const [u,h0,h1] of [[a+(c-a)*.12,1.1,1.55],[a+(c-a)*.5,1.35,1.8],[a+(c-a)*.86,1.1,1.55]])q(P(u-1.6,s*(W+.02),h0),P(u-1.1,s*(W+.02),h0),P(u+1.4,s*(W+.02),h1),P(u+.9,s*(W+.02),h1),0xf2f0ea)
  q(P(a,s*W,3.75),P(c,s*W,3.75),P(c,s*1.05,4.15),P(a,s*1.05,4.15),0x54595c);for(const f of [a+2.2,c-2.2])b.cube(at,f-1.2,f+1.2,s>0?.55:-1,s>0?1:-.55,z+.05,z+.75,0x26282a)
 }
 q(P(a,1.05,4.15),P(c,1.05,4.15),P(c,-1.05,4.15),P(a,-1.05,4.15),0x5d6265);for(const f of [a+(c-a)*.25,a+(c-a)*.6])b.cube(at,f-1.3,f+1.3,-.8,.8,z+4.1,z+4.5,0x474c4f)
 for(const e of [-1,1]){const f0=e<0?a:c,f1=e*L;if(e===nose){for(const s of [-1,1])q(P(f0,s*W,.45),P(f1-e*.5,s*1.15,.45),P(f1-e*.9,s*1.05,2.2),P(f0,s*W,3.75),ORANGE),q(P(f0,s*W,3.75),P(f1-e*.9,s*1.05,2.2),P(f0,s*1.05,4.15),P(f0,s*1.05,4.15),0x20262b)
   q(P(f1-e*.5,-1.15,.45),P(f1-e*.5,1.15,.45),P(f1,1,1.3),P(f1,-1,1.3),0x33373a);q(P(f1,-1,1.3),P(f1,1,1.3),P(f1-e*.9,1.05,2.2),P(f1-e*.9,-1.05,2.2),ORANGE);q(P(f1-e*.9,-1.05,2.2),P(f1-e*.9,1.05,2.2),P(f0,1.05,4.15),P(f0,-1.05,4.15),0x1b2126);for(const s of [-.75,.75])q(P(f1+e*.01,s-.2,1.38),P(f1+e*.01,s+.2,1.38),P(f1-e*.18,s+.2,1.6),P(f1-e*.18,s-.2,1.6),0xf4f2e4)}
  else q(P(f1,-1.2,.6),P(f1,1.2,.6),P(f1,1.2,3.9),P(f1,-1.2,3.9),0x2c3033)}
}
function railway(b){
 b.level();b.rise=1;b.base=0;const z=RAIL
 const ways=rails.map(long)
 for(const w of ways){const step=lite?12:6,n=Math.ceil(w.length/step);for(let i=0;i<n;i++){const p=w.at(i*step),q=w.at(Math.min(w.length,(i+1)*step)),P=(c,r,h)=>[c[0]+Math.sin(c[2])*r,z+h,c[1]-Math.cos(c[2])*r]
   b.quad(P(p,2,-.16),P(q,2,-.16),P(q,-2,-.16),P(p,-2,-.16),'eri',part('krohv',0,1,0,1),i%2?0x7b736a:0x766d64);for(const e of [-1,1])b.quad(P(p,e*2.6,-.7),P(q,e*2.6,-.7),P(q,e*2,-.16),P(p,e*2,-.16),'eri',flat(),0x6b635a)
   for(const r of [-.76,.76]){b.quad(P(p,r+.035,0),P(q,r+.035,0),P(q,r-.035,0),P(p,r-.035,0),'eri',flat(),0xb9b7b2);for(const e of [-.035,.035])b.quad(P(p,r+e,-.15),P(q,r+e,-.15),P(q,r+e,0),P(p,r+e,0),'eri',flat(),0x5a4436)}}
  if(!lite)for(let s=.4;s<Math.min(w.length,150);s+=.9){const c=w.at(s),P=(f,r)=>[c[0]+Math.cos(c[2])*f+Math.sin(c[2])*r,z-.13,c[1]+Math.sin(c[2])*f-Math.cos(c[2])*r];b.quad(P(-.12,1.3),P(.12,1.3),P(.12,-1.3),P(-.12,-1.3),'eri',flat(),0x8c8880)}
  // Buffer stop.
  const e=w.at(.8),at=frame(...e);for(const r of [-.75,.75])b.cube(at,-.12,.12,r-.1,r+.1,z-.2,z+1.1,0x8d2f22);b.cube(at,-.1,.2,-1.2,1.2,z+.85,z+1.15,0xc9c6bf)}
 // Platforms: paving a step up, a pale edge with a yellow line, lamps bent like a sickle, benches.
 for(const d of decks){const q=clock(d),top=z+.55;b.lid(q,top,0xa79f94);const inner=clock(grow(q,-.75)),line=clock(grow(q,-.95))
  for(const f of walls(q))b.quad(f(0,z-.3,0),f(f.l,z-.3,0),f(f.l,top,0),f(0,top,0),'eri',flat(),0xb5b0a6);for(let i=0;i<q.length;i++){const j=(i+1)%q.length;b.quad([inner[i][0],top+.012,inner[i][1]],[inner[j][0],top+.012,inner[j][1]],[q[j][0],top+.012,q[j][1]],[q[i][0],top+.012,q[i][1]],'eri',flat(),0xc6c2b8);b.quad([line[i][0],top+.016,line[i][1]],[line[j][0],top+.016,line[j][1]],[inner[j][0],top+.016,inner[j][1]],[inner[i][0],top+.016,inner[i][1]],'eri',flat(),0xd9b53a)}
  // The middle line: from the end near the station down the platform.
  const mid=long(middle(d))
  for(let s=9,i=0;s<mid.length-4;s+=17,i++){const [x,y,a]=mid.at(s);if(x<800)break;const at=frame(x,y,a),P=(f,r,h)=>{const [e,n]=at(f,r);return [e,top+h,n]},bend=[[0,0],[.12,.9],[.12,2.2],[0,3.2],[-.35,4],[-.95,4.5]];b.cube(at,-.35,.35,-.45,.45,top,top+.16,DARK)
   for(let k=0;k+1<bend.length;k++){const [r,h]=bend[k],[u,v]=bend[k+1],w=.17-k*.02;for(const e of [-.09,.09])b.quad(P(e,r-w,h),P(e,r+w,h),P(e,u+w*.88,v),P(e,u-w*.88,v),'eri',flat(),DARK);for(const g of [-1,1])b.quad(P(-.09,r+g*w,h),P(.09,r+g*w,h),P(.09,u+g*w*.88,v),P(-.09,u+g*w*.88,v),'eri',flat(),0x383d40)}
   b.cube(frame(...at(0,-.75),a),-.12,.12,-.4,.45,top+4.38,top+4.46,0xf6f1df,'klaas');if(i%2)bench(b,...at(6,0),a+1.57,0x596065,top)}
 }
 // Masts of the overhead line between the platforms, arms and wires above each track.
 for(const [k,w] of ways.entries()){let last=null;for(let s=14;s<w.length-4;s+=lite?46:38){const p=w.at(s),P=(r,h)=>[p[0]+Math.sin(p[2])*r,z+h,p[1]-Math.cos(p[2])*r];if(k%2===0&&k<7){const [x,,y]=P(-2.7,0);b.turned(x,y,[[z-.3,.17],[z+8.4,.11]],0xa2a5a3,6);b.rod(P(-2.7,6.9),P(.25,6.5),.04,ZINC,4);b.rod(P(-2.7,8),P(0,6.9),.03,ZINC,4)}
   const h=[P(0,5.6),P(0,6.7)];b.rod(h[0],h[1],.015,DARK,3);if(last){b.rod(last[0],h[0],.018,DARK,3);const m=[0,1,2].map(i=>(last[1][i]+h[1][i])/2);m[1]-=.75;b.rod(last[1],m,.016,DARK,3);b.rod(m,h[1],.016,DARK,3)}last=h}}
 for(const [k,s,n] of [[2,4,4],[3,5,3],[1,62,3]]){let u=s;for(let i=0;i<n;i++){coach(b,ways[k],u,u+18.6,i===0?-1:i===n-1?1:0,z);u+=18.6}}
}
// The middle of a long narrow outline that starts at one end: opposite corners paired.
const middle=d=>{const a=d.reduce((m,p,i)=>p[0]>d[m][0]?i:m,0),z=d.reduce((m,p,i)=>p[0]<d[m][0]?i:m,0),n=d.length,one=[],two=[];for(let i=a;;i=(i+1)%n){one.push(d[i]);if(i===z)break}for(let i=a;;i=(i+n-1)%n){two.push(d[i]);if(i===z)break}const A=long(one),B=long(two);return Array.from({length:9},(_,i)=>{const p=A.at(A.length*i/8),q=B.at(B.length*i/8);return [(p[0]+q[0])/2,(p[1]+q[1])/2]})}
// ---- The market. `k` runs across the gables from the south, `w` along them towards the square.
const O=[882,852],D=[.486,.874],E=[.874,-.486],spot=(k,w)=>[O[0]+D[0]*k+E[0]*w,O[1]+D[1]*k+E[1]*w],peaks=[[-4,21.3],[0,21.9],[7,25.4],[15.5,21.2],[20.5,24.4],[27,21.2],[35,25],[45,21.1],[53.3,24.4],[61.2,21.2],[70,24.6],[78.6,21.3]]
const roofed=k=>{let i=0;while(i<peaks.length-2&&peaks[i+1][0]<k)i++;const [a,p]=peaks[i],[c,q]=peaks[i+1];return p+(q-p)*(k-a)/(c-a)}
const span=k=>{const l=market.map(([x,y])=>[(x-O[0])*D[0]+(y-O[1])*D[1],(x-O[0])*E[0]+(y-O[1])*E[1]]),X=[];for(let i=0;i<l.length;i++){const p=l[i],q=l[(i+1)%l.length];if(p[0]>k!==q[0]>k)X.push(p[1]+(q[1]-p[1])*(k-p[0])/(q[0]-p[0]))}return X.length>1?[Math.min(...X),Math.max(...X)]:null}
function bazaar(b){
 const g=14.8,K=[...new Set([...peaks.map(p=>p[0]),...Array.from({length:40},(_,i)=>i*2-.4),18.6,18.7,22.4,22.5])].filter(k=>k>-.6&&k<78.2).sort((a,c)=>a-c),P=(k,w,z)=>{const [x,y]=spot(k,w);return [x,z,y]};b.level();b.rise=1;b.base=0
 for(let i=0;i+1<K.length;i++){const a=K[i],c=K[i+1],A=span(a+.01),C=span(c-.01);if(!A||!C)continue;const za=roofed(a),zc=roofed(c),out=(a+c)/2>27?3.2:1.2,m=(a+c)/2,up=zc>za
  b.quad(P(a,A[1]+out,za),P(c,C[1]+out,zc),P(c,C[0]-.4,zc),P(a,A[0]-.4,za),'eri',part('plekk',0,Math.min(1,(c-a)/6),0,1),up?0x858b90:TIN)
  // Glass near the ridge on the side away from the sun.
  if(!up&&zc>22.6&&za>23.2)b.quad(P(a,A[1]-6,za+.08),P(c,C[1]-6,zc+.08),P(c,C[0]+8,zc+.08),P(a,A[0]+8,za+.08),'eri',part('klaas',0,1,0,1,2),0x8fa6b2)
  b.quad(P(a,A[1]+out,za-.4),P(c,C[1]+out,zc-.4),P(c,C[1]+out,zc),P(a,A[1]+out,za),'eri',flat(),DARK);b.quad(P(a,A[1],za-.35),P(c,C[1],zc-.35),P(c,C[1]+out,zc-.35),P(a,A[1]+out,za-.35),'eri',part('liistud'),TIMBER)
  // The front: red laths on the low southern part, limestone further on, the gable above it glazed.
  const lath=m<27,lim=g+4.6
  if(lath)b.quad(P(a,A[1],g-.6),P(c,C[1],g-.6),P(c,C[1],zc-.3),P(a,A[1],za-.3),'eri',part('liistud',0,(c-a)/3,0,1),RED)
  else{b.quad(P(a,A[1],lim),P(c,C[1],lim),P(c,C[1],zc-.3),P(a,A[1],za-.3),'eri',part('klaas',0,1,0,1,i%3?1:3),0x8a9aa0);if(i%2)b.rod(P(a,A[1]+.05,lim),P(a,A[1]+.05,za-.3),.06,DARK,4)}
  b.quad(P(a,A[0],g-.6),P(c,C[0],g-.6),P(c,C[0],zc-.3),P(a,A[0],za-.3),'eri',part('paas',0,.6,0,1),STONE)
 }
 // The long walls beside the tram and beside the railway: limestone, a dark band under the eaves, small windows.
 for(const [p,q] of [[[840,964.6],[945.5,903.3]],[[880.8,847.5],[835.3,870.6]],[[835.3,870.6],[790.1,899.4]]]){const f=side(q,p),n=Math.round(f.l/7),z=roofed((p[0]-O[0])*D[0]+(p[1]-O[1])*D[1]);b.wall(f,g-.8,z-1.2,'paas',STONE,n>2?Array.from({length:n},(_,i)=>{const c=f.l*(i+.5)/n;return [c-1,c+1,g+1.6,g+3.2,'aken',{ink:0x4a5054,deep:.2}]}):[]);b.block(f,0,f.l,z-1.2,z-.05,.5,0x3a3f43,'profiil')}
 for(const [p,q] of [[[908.7,868],[917.3,873.3]],[[917.3,873.3],[953.3,895.7]],[[953.3,895.7],[945.5,903.3]]]){const f=side(p,q);b.wall(f,g-.8,g+4.6,'paas',STONE,f.l>20?[8,17,33].map(u=>[u,u+2.6,g+.1,g+3,'klaas',{ink:0x8a9aa0,deep:.25,home:3}]):[])}
 // Struts of timber under the deep roofs, the sign and the pyramid of glass over the way down.
 for(const k of [35,45,53.3,61.2,70]){const [,w]=span(k);for(const s of [-1,1])b.rod(P(k,w+.2,g+3),P(k+s*3.2,w+3,roofed(k+s*3.2)-.5),.14,0x7a4a2e,5);b.rod(P(k,w+.25,g),P(k,w+.25,g+3),.17,0x7a4a2e,6)}
 const [uv]=plates('turusilt',[{w:300,h:260,draw:(c,w,h)=>{const hex=(m,ink)=>{c.fillStyle=ink;c.beginPath();for(const [x,y] of [[.5,0],[1,.27],[1,.73],[.5,1],[0,.73],[0,.27]])c.lineTo(m+x*(w-2*m),m+y*(h-2*m));c.fill()};hex(0,'#20262b');hex(9,'#f4f3ee');c.fillStyle='#20262b';c.textAlign='center';c.textBaseline='middle';c.font='600 30px Arial';c.fillText('BALTI JAAMA',w/2,h*.3);c.font='800 92px Arial';c.fillText('TURG',w/2,h*.57)}}],{glow:.8,side:256})
 {const k=53.3,[,w]=span(k),z=roofed(k)-3.3,o=w+3.3;b.quad(P(k-1.4,o,z),P(k+1.4,o,z),P(k+1.4,o,z+2.4),P(k-1.4,o,z+2.4),'turusilt',uv,0xffffff)}
 {const c=[46,span(46)[1]+6.5],r=4.2,tip=P(...c,g+6.2),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>P(c[0]+a*r,c[1]+d*r*.8,g+.1));for(let i=0;i<4;i++){const a=q[i],d=q[(i+1)%4];b.quad(a,d,tip,tip,'eri',part('klaas',0,1,0,1,3),0xa9bcc0);b.rod(a,tip,.09,DARK,5);b.rod(a,d,.09,DARK,4);const m=a.map((v,j)=>(v+d[j])/2);b.rod(m,tip,.05,DARK,4)}}
 for(let i=0;i<9;i++){const [x,y]=spot(24+i*5.4,span(27)[1]+13+i*3.1),z=height(x,y);b.turned(x,y,[[z-.05,.2],[z+.12,.42],[z+.42,.5],[z+.72,.4],[z+.92,.02]],i%4===1?0x6b6864:0xb7b1a8,9)}
}
// ---- The hall of the suburban trains: glass between dark frames under a band of limestone, the arched roof behind.
function suburban(b){
 const g=15,z=20.6;b.level();b.rise=1;b.base=0;const q=clock(hall)
 for(const f of walls(q)){const n=Math.max(1,Math.round(f.l/2.6));b.wall(f,g-.8,g+.55,'betoon',0xa5a49e);for(let i=0;i<n;i++){const a=f.l*i/n,c=f.l*(i+1)/n;b.face(f,a+.06,c-.06,g+.55,z-1.35,-.1,'klaas',0xa8b6ba,part('klaas',0,1,0,1,i%3?3:1));b.block(f,a-.06,a+.06,g+.55,z-1.35,.05,DARK)}b.block(f,-.35,f.l+.35,z-1.35,z,.35,STONE,'paas');b.block(f,-.4,f.l+.4,z,z+.12,.42,0x74797c)}
 // The court in the middle, and the roof with it left out.
 for(const f of walls(clock(yard).reverse()))b.wall(f,g-.5,z,'krohv',0xb9b4a8)
 b.lid(q,z-.01,0x74777a)
 const S=clock(shell),fs=walls(S),far=[0,1,2,3].map(i=>fs[i].l),i0=far[0]>far[1]?0:1,A=fs[i0],n=12,rise=u=>z+1.6+3.4*Math.sin(Math.PI*u/A.l)**.8,B=(u,h,d)=>A(u,h,-d),dep=fs[i0+1].l
 for(let i=0;i<n;i++){const a=A.l*i/n,c=A.l*(i+1)/n;b.quad(B(a,rise(a),-.9),B(c,rise(c),-.9),B(c,rise(c),dep+.9),B(a,rise(a),dep+.9),'eri',part('plekk',0,.4,0,1),0x9aa1a5);for(const d of [0,dep]){b.quad(B(a,z,d),B(c,z,d),B(c,rise(c)-.1,d),B(a,rise(a)-.1,d),'eri',part('klaas',0,1,0,1,i%2?3:1),0x93a7ae);b.rod(B(a,z,d),B(a,rise(a),d),.06,DARK,4)}for(const d of [-.9,dep+.9])b.quad(B(a,rise(a)-.35,d),B(c,rise(c)-.35,d),B(c,rise(c),d),B(a,rise(a),d),'eri',flat(),0xc9ccca)}
 for(const f of [fs[i0+1],fs[(i0+3)%4]])b.wall(f,z,z+1.7,'paas',STONE)
}
// ---- The canopy before the main entrance, where people wait for the bus: a thick pale rim, wide at the doors, with a field
// of long openings for daylight, and from there an arm that narrows along the bus lane. Outline from OpenStreetMap and the
// aerial photo, the looks after street photographs of 2026. `s` runs along the street from the south, `r` in from it.
const canopy=pairs([1002.1,772.4,1005.8,766.5,1014.9,770.5,1035.7,779.7,1038,776.2,998.7,751.5,995,758,990.8,765.1]),CEIL=3.35,TOP=4.2
const forecourt=[989.2,763.1,989,763.9,989.4,764.5,1006.2,775.6,1008.6,784.5,1020.1,796,1051.7,796,1052.3,795.5,1057.2,786.6,1057.2,785.9,1056.9,785.5,1050.1,781.1,1041.2,776.4,1035.9,773.3,999.9,750.7,996,748.5,995.3,748.5,994.8,748.8,991.7,753.7,992,754.6,994.3,756.2,994.2,757.1,993.6,757.9,991.7,759.3]
function shelter(b){
 const g=height(1010,764),z=g+CEIL,t=g+TOP,q=clock(canopy),A=Math.atan2(24.7,39.3),way=frame(998.7,751.5,A),P=(s,r,h)=>{const [x,y]=way(s,-r);return [x,h,y]}
 const lamp=stuff('katusetuli',{emissive:0x8a8478},.85).name,under=stuff('katusealune',{emissive:0x3f4144},.25).name,top=stuff('jaamakatus').name,rim=stuff('jaamaserv',{},.2).name,RIM=0xcfd0cd,BLACK=0x1b1d1f
 pave(b,forecourt,0x9c9b99);b.level();b.rise=1;b.base=0
 // Roof and ceiling with the openings left out, so that the sun falls through them; their sides are white.
 const slots=Array.from({length:9},(_,i)=>{const s=3+i*.98;return [[s,5.4],[s+.44,5.4],[s+.44,9.1],[s,9.1]]}),holes=slots.map(l=>l.flatMap(([s,r])=>way(s,-r)))
 b.flat([q.flat(),...holes],t,top,4,0x7f8483);b.flat([q.flat(),...holes],z,under,4,0xe9e6e1)
 for(const l of slots)l.forEach((p,i)=>{const o=l[(i+1)%4];b.quad(P(...p,z),P(...o,z),P(...o,t),P(...p,t),'eri',flat(),0xe6e9ea)})
 for(const f of walls(q)){b.quad(f(0,z,0),f(f.l,z,0),f(f.l,t,0),f(0,t,0),rim,flat(),RIM);b.block(f,-.03,f.l+.03,t-.02,t+.05,.03,0x8d9291,'krohv',-.25);const n=Math.round(f.l/3.6);for(let i=1;i<n;i++){const u=f.l*i/n;b.quad(f(u-.012,z,.006),f(u+.012,z,.006),f(u+.012,t,.006),f(u-.012,t,.006),'eri',flat(),0x6f7372)}}
 // Joints between the boards of the ceiling, and its flat lamps.
 const deep=s=>s<14?15.3:8.6-(s-14)*.146,line=(s0,r0,s1,r1,w=.012)=>{const l=Math.hypot(s1-s0,r1-r0),x=(r1-r0)/l*w,y=(s1-s0)/l*w;b.quad(P(s0-x,r0+y,z-.008),P(s1-x,r1+y,z-.008),P(s1+x,r1-y,z-.008),P(s0+x,r0-y,z-.008),'eri',flat(),0x8a857a)}
 for(let s=1.5;s<46;s+=lite?3:1.5)if(s>2.8&&s<11.5){line(s,.1,s,5.2);line(s,9.3,s,deep(s))}else line(s,.1,s,deep(s))
 for(const [r,e] of [[2.6,46],[5.2,36],[9.3,13.7],[12.4,13.7]])line(.6,r,e,r)
 const light=(s,r)=>{const at=frame(...way(s,-r),A);b.cube(at,-.65,.65,-.08,.08,z-.06,z,0xfff1d6);b.quad(P(s-.62,r-.07,z-.065),P(s+.62,r-.07,z-.065),P(s+.62,r+.07,z-.065),P(s-.62,r+.07,z-.065),lamp,flat(),0xfff4dc)}
 for(let s=4;s<45;s+=5.6)light(s,3.6);for(const s of [3,8,12.5])light(s,11.4)
 for(const [s,r] of [[7,3.4],[23,3],[38,2.6]]){const [x,y]=way(s,-r);hanging.push([x,CEIL-.1,-y,1])}
 // Thick black columns: one row along the street, more before the doors.
 const post=(s,r)=>{const [x,y]=way(s,-r);fixed(x,y);b.turned(x,y,[[g-.3,.19],[z-.05,.19],[z-.05,.25],[z,.25]],BLACK,lite?8:14)}
 for(let i=0;i<8;i++)post(1.4+i*6.25,1.5);for(const s of [2,7.2,12.4])post(s,10.3);for(const s of [4.6,9.8])post(s,14.2)
 // Benches that look at the street, and litter bins with a slanting lid.
 for(let i=0;i<7;i++)if(i!==1)bench(b,...way(4.5+i*6.25,-2),A-1.5708,0x43342a,g)
 for(const [s,r] of [[2.4,1.7],[13,1.7],[31.7,1.7],[44.1,1.8],[11.6,10.4]]){const at=frame(...way(s,-r),A);b.cube(at,-.26,.26,-.24,.24,g,g+.98,0x2c2f31);const T=(f,o,h)=>{const [x,y]=at(f,o);return [x,g+h,y]};b.quad(T(-.3,.28,1),T(.3,.28,1),T(.3,-.28,1.2),T(-.3,-.28,1.2),'eri',flat(),0x222527);for(const f of [-.26,.26])b.quad(T(f,.24,.98),T(f,-.24,.98),T(f,-.24,1.17),T(f,.24,1.02),'eri',flat(),0x2c2f31)}
 // Names: of the station on the rim, of the shop on the edge of the roof beside the doors, of the owner on the station's roof;
 // and the boards with the next departures.
 const [name,shop,owner,times]=plates('jaamakiri',[{t:'BALTI JAAM',font:'600 92px "Barlow Condensed",Barlow,Arial',ink:'#3d4346',w:440,h:96},
  {w:560,h:104,draw:(c,w,h)=>{c.textBaseline='middle';c.textAlign='left';c.font='900 112px Arial';c.fillStyle='#d8202a';c.fillText('SELVER',4,h*.55,392);c.beginPath();c.moveTo(412,16);c.lineTo(552,10);c.lineTo(556,88);c.lineTo(404,94);c.fill();c.fillStyle='#fff';c.textAlign='center';c.font='900 70px Arial';c.fillText('ABC',482,h*.52,124)}},
  {w:420,h:130,draw:(c,w,h)=>{c.lineWidth=20;c.strokeStyle='#2f8a63';c.beginPath();c.ellipse(62,66,42,50,0,.35,5.6);c.stroke();c.beginPath();c.moveTo(66,72);c.lineTo(104,72);c.stroke();c.strokeStyle='#2b86bd';c.beginPath();c.ellipse(134,66,38,50,0,0,6.3);c.stroke();c.fillStyle='#f3f5f4';c.font='700 84px Arial';c.textBaseline='middle';c.textAlign='left';c.fillText('Group',186,h*.54,228)}},
  {w:220,h:90,draw:(c,w,h)=>{c.fillStyle='#101214';c.fillRect(0,0,w,h);c.fillStyle='#ff8a1e';c.font='700 20px Arial';c.textBaseline='top';['5  Männiku  2 min','84  Keskuse  4 min','73  Tehnikaülikool  7 min'].forEach((v,i)=>c.fillText(v,8,8+i*27,204))}}],{glow:.85})
 const sign=(f,a,c,z0,z1,d,uv)=>b.quad(f(a,z0,d),f(c,z0,d),f(c,z1,d),f(a,z1,d),'jaamakiri',uv,0xffffff)
 {const f=side([1038,776.2],[1035.7,779.7]);sign(f,.55,3.65,z+.1,z+.78,.02,name)}{const f=side([998.7,751.5],[1038,776.2]);sign(f,1,4.1,z+.1,z+.78,.02,name)}
 {const f=side([1005.8,766.5],[1002.1,772.4]);sign(f,.2,6.8,t+.15,t+1.38,-.15,shop);for(const u of [.6,2.4,4.2,6.2])b.rod(f(u,t,-.35),f(u,t+1.1,-.2),.025,0x54595b,4)}
 {const f=side([962.4,747.6],[1001.6,772.5]),h=g+13.6;sign(f,32,39.2,h+.3,h+2.5,-.5,owner);for(const u of [33,35,37,38.6])b.rod(f(u,h-.4,-1.2),f(u,h+1.9,-.6),.04,0x8b9092,4)}
 for(const [s,r] of [[1.6,12.4],[13.2,12]]){const at=frame(...way(s,-r),A);b.cube(at,-.06,.06,-.62,.62,z-.62,z-.1,BLACK);b.rod(P(s,r-.4,z-.1),P(s,r-.4,z),.02,BLACK,4);b.rod(P(s,r+.4,z-.1),P(s,r+.4,z),.02,BLACK,4)
  for(const e of [-1,1])b.quad(P(s+e*.07,r-e*.58,z-.59),P(s+e*.07,r+e*.58,z-.59),P(s+e*.07,r+e*.58,z-.13),P(s+e*.07,r-e*.58,z-.13),'jaamakiri',times,0xffffff)}
}
export const station={name:'baltijaam',at:[940,850],far:240,gone:[grow(market,3.5),grow(hall,3)],bare:[...decks,market,canopy],roof:[grow(canopy,.6)],
 *build(){
  const a=new Site(890,890,14.8,18);bazaar(a);const out=[a.finished({reach:800})];yield
  const c=new Site(1020,835,15,27);suburban(c);out.push(c.finished({reach:600}));yield
  const d=new Site(1012,765,height(1010,764),33);shelter(d);out.push(d.finished({reach:420,cast:['eri','jaamakatus']}));yield
  const b=new Site(900,780,RAIL,70);railway(b);out.push(b.finished({reach:520,cast:[]}));return out}}
