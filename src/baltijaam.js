// The Baltic station beside the tram stop: the tracks and platforms behind the station with orange electric trains, the low
// hall of the suburban trains and the market hall with its row of gables. Tracks, platforms and outlines from OpenStreetMap,
// heights from the city's model, looks after photographs. The trains carry no name.
import {height} from './relief.js'
import {lite} from './lite.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {part,pairs,walls,shade,side} from './majad.js'
import {Site,frame,flat,plates,clock,grow,bench,stuff} from './kohaabi.js'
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
// ---- The canopy before the main entrance: a thin flat roof on slender columns, wide at the doors, with a field of small
// openings for daylight, and from there a long arm that narrows along the bus lane. Outline from OpenStreetMap and the aerial
// photo, the height from the length of its shadow. The columns and what it looks like from below are a guess.
const canopy=pairs([1002.1,772.4,1005.8,766.5,1014.9,770.5,1035.7,779.7,1038,776.2,998.7,751.5,995,758,990.8,765.1]),CEIL=3.75,TOP=4.1
function shelter(b){
 b.level();b.rise=1;b.base=0;const g=height(1010,764),z=g+CEIL,t=g+TOP,q=clock(canopy),lamp=stuff('katusetuli',{emissive:0x8a8478},.85).name,under=stuff('katusealune',{emissive:0x30353a},.2).name
 b.lid(q,t,0x8b8f8e);b.flat([q.flat()],z,under,4,0xd9dcdd);for(const f of walls(q)){b.quad(f(0,z,0),f(f.l,z,0),f(f.l,t,0),f(0,t,0),'eri',flat(),0x4a4f52);b.block(f,0,f.l,t,t+.06,.03,0x9da2a2,'krohv',-.25)}
 // Daylight through small squares, set like bricks.
 const at=frame(1000.6,760.6,.573),sq=(f,r,h,w,m,ink)=>{const P=(a,c)=>{const [x,y]=at(a,c);return [x,h,y]};b.quad(P(f-w,r+w),P(f+w,r+w),P(f+w,r-w),P(f-w,r-w),m,flat(),ink)}
 for(let i=0;i<10;i++)for(let k=0;k<6;k++){const f=(i-4.5)*.95+(k%2)*.42-.2,r=(k-2.5)*.8;sq(f,r,z-.015,.27,lamp,0xf4f7f6);sq(f,r,t+.015,.27,'eri',0xdfe6e8)}
 // Along the arm: columns, lamps between them, benches.
 const A=[1003.5,760.8],Z=[1035.2,777.4],l=Math.hypot(Z[0]-A[0],Z[1]-A[1]),way=frame(...A,Math.atan2(Z[1]-A[1],Z[0]-A[0])),post=(x,y)=>{fixed(x,y);b.turned(x,y,[[g-.3,.11],[z,.11]],0xe4e6e4,10)}
 for(let i=0;i<=5;i++)post(...way(l*i/5,0));for(const [x,y] of [[993.6,763.8],[998.6,754.4],[1002.6,769.4]])post(x,y)
 for(let i=0;i<5;i++){const c=l*(i+.5)/5,P=(f,r)=>{const [x,y]=way(c+f,r);return [x,z-.02,y]};b.quad(P(-1.3,.06),P(1.3,.06),P(1.3,-.06),P(-1.3,-.06),lamp,flat(),0xfff4dc);if(i%3===1){const [x,y]=way(c,0);hanging.push([x,CEIL,-y,1])}
  if(i<4)bench(b,...way(c,.55),Math.atan2(Z[1]-A[1],Z[0]-A[0])-1.5708,0x8a6a48,g)}
}
export const station={name:'baltijaam',at:[940,850],far:240,gone:[grow(market,3.5),grow(hall,3)],bare:[...decks,market,canopy],roof:[grow(canopy,.6)],
 *build(){
  const a=new Site(890,890,14.8,18);bazaar(a);const out=[a.finished({reach:800})];yield
  const c=new Site(1020,835,15,27);suburban(c);out.push(c.finished({reach:600}));yield
  const d=new Site(1012,765,height(1010,764),33);shelter(d);out.push(d.finished({reach:420}));yield
  const b=new Site(900,780,RAIL,70);railway(b);out.push(b.finished({reach:520,cast:[]}));return out}}
