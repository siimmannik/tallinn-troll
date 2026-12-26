// The Viru gate and the flower stalls beside it. The city's photographed sheets have both, but blurred and with the red of
// the roofs running down the walls: here the towers get round walls of limestone and tiled cones a hand's breadth outside
// them, and the stalls their awning, buckets and flowers. Measures are from the laser points, looks from photographs.
import {Shore,near,facing,side,shade,part,felled} from './rannik.js'
import {height} from './relief.js'
import {lite} from './lite.js'
const STONE=0xf2eee8,TILE=0xb5694c
export function viruGate(scene){
 if(!near(1760,395,150))return
 // The map has no tree between the towers.
 felled((x,y)=>Math.hypot(x-1717.4,y-402.1)<1)
 const b=new Shore(0,95),g=new Shore(0,96);g.rise=0
 // A wall round a plan with its courses level, and a roof of tiles from its eaves to one point or to a ridge.
 const round=(P,z,lo,hi,out=0)=>P.forEach((p,i)=>{const q=P[(i+1)%P.length],f=side(p,q);b.wall(f,0,f.l,z+lo,z+hi,'paas',shade(STONE,.94+(i%3)*.03),[],3)})
 const roof=(P,top,z,lo,hi,over)=>{const n=P.length,c=P.map(p=>top(p)),out=P.map((p,i)=>{const d=Math.hypot(p[0]-c[i][0],p[1]-c[i][1]);return p.map((v,k)=>v+(v-c[i][k])/d*over)});P.forEach((_,i)=>{const j=(i+1)%n,m=(k,t)=>out[k].map((v,a)=>v+(c[k][a]-v)*t);for(let s=0;s<3;s++){const [t,u]=[s/3,(s+1)/3],h=v=>z+lo+(hi-lo)*v,A=m(i,t),B=m(j,t),C=m(j,u),D=m(i,u);b.face([[A[0],h(t),A[1]],[B[0],h(t),B[1]],[C[0],h(u),C[1]],[D[0],h(u),D[1]]],part('plaat',.05,.05+.5*(1-t),0,.8),shade(TILE,.95+(i%4)*.05))}
   b.face([[P[j][0],z+lo+.02,P[j][1]],[P[i][0],z+lo+.02,P[i][1]],[out[i][0],z+lo-.02,out[i][1]],[out[j][0],z+lo-.02,out[j][1]]].reverse(),0,0x6b5a48)})}
 const ring=(x,y,r,n)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r])
 for(const [x,y,eaves,top] of [[1715.95,391.65,12.2,16.2],[1719.9,406.2,12.4,16.4]]){
  const z=height(x,y),P=ring(x,y,2.42,lite?14:20);round(P,z,-.5,eaves);roof(P,()=>[x,y],z,eaves-.1,top,.42)
  b.post(x,y,[[z+top-.25,.09],[z+top+.2,.12],[z+top+.35,.03],[z+top+2.3,.025]],0x3b3a38,5);b.face([[x,z+top+1.4,y],[x+.7,z+top+1.45,y+.25],[x+.7,z+top+1.8,y+.25],[x,z+top+1.85,y]],0,0x3b3a38);b.face([[x,z+top+1.85,y],[x+.7,z+top+1.8,y+.25],[x+.7,z+top+1.45,y+.25],[x,z+top+1.4,y]],0,0x3b3a38)
  // Slits, and the course of stone where the tower was once built higher.
  for(const [a,h,w,t] of [[.2,10,.34,1],[1.5,10.1,.34,1],[-1.3,10,.34,1],[2.9,10,.34,1],[-.5,7.4,.3,1],[2.2,7.2,.55,1.6],[.6,4.9,.26,.9],[3.6,7.5,.4,1.2]]){const at=facing(x,y,a);b.crate(at,2.2,2.46,z+h,z+h+t,-w/2,w/2,0x24221f);b.crate(at,2.2,2.5,z+h+t,z+h+t+.2,-w/2-.15,w/2+.15,0xb9af9b)}
  // The low iron fence at the foot.
  const F=ring(x,y,3.1,14);F.forEach((p,i)=>{const q=F[(i+1)%14],h=.08+height(...p);if(Math.abs(p[1]-(y>400?410:388))<1.8)return;b.beam([p[0],h,p[1]],[p[0],h+.9,p[1]],.025,0x2a2b2a,3);b.beam([p[0],h+.85,p[1]],[q[0],h+.85,q[1]],.02,0x2a2b2a,3);b.beam([p[0],h+.4,p[1]],[q[0],h+.4,q[1]],.015,0x2a2b2a,3)})
 }
 // The long round-ended house south of the towers: only its roof, whose eaves and ridge were measured.
 {const z=7.45,A=[1716.6,383.2],B=[1716.95,380],P=[];for(let i=0;i<=8;i++)P.push([A[0]+Math.cos(.05+i/8*3.04)*3.2,A[1]+Math.sin(.05+i/8*3.04)*3.2]);for(let i=0;i<=8;i++)P.push([B[0]+Math.cos(3.19+i/8*3.04)*3.2,B[1]+Math.sin(3.19+i/8*3.04)*3.2]);roof(P,([,y])=>y>381.6?A:B,z,8.05,13,.3)}
 // The stalls: an awning along the wall, lit windows behind it, racks with buckets.
 {const f=side([1785.6,390.95],[1722,385.2]),z=u=>height(...((p)=>[p[0],p[2]])(f(u,0,2))),WINE=0x6e2436;let k=3;const r=()=>(k=k*16807%2147483647)/2147483647
  for(let u=8;u<56;u+=4){const h=z(u+2)+.1;b.face([f(u,h+3.05,2.5),f(u+3.9,h+3.05,2.5),f(u+3.9,h+3.75,.1),f(u,h+3.75,.1)],0,u%8?WINE:shade(WINE,1.15));b.face([f(u,h+3.74,.1),f(u+3.9,h+3.74,.1),f(u+3.9,h+3.04,2.5),f(u,h+3.04,2.5)],0,shade(WINE,.7));b.face([f(u,h+2.75,2.52),f(u+3.9,h+2.75,2.52),f(u+3.9,h+3.06,2.52),f(u,h+3.06,2.52)],0,shade(WINE,1.25));b.face([f(u+3.9,h+2.75,2.5),f(u,h+2.75,2.5),f(u,h+3.06,2.5),f(u+3.9,h+3.06,2.5)],0,WINE)
   b.face([f(u+.2,h+.9,.12),f(u+3.7,h+.9,.12),f(u+3.7,h+2.7,.12),f(u+.2,h+2.7,.12)],part('klaas',0,1,0,1,2),0xf2e6cf);b.face([f(u,h-.2,.1),f(u+4,h-.2,.1),f(u+4,h+.9,.1),f(u,h+.9,.1)],0,0x4b3a34)
   for(const [d,H] of [[1.1,.95],[1.75,.62],[2.4,.3]])b.face([f(u,h,d+.3),f(u+3.9,h,d+.3),f(u+3.9,h+H,d+.3),f(u,h+H,d+.3)],0,0x5a4030),b.face([f(u,h+H,d+.3),f(u+3.9,h+H,d+.3),f(u+3.9,h+H,d-.35),f(u,h+H,d-.35)],0,0x6e5040)
   if((u/4|0)%3===1)b.person(...(p=>[p[0],p[2]])(f(u+1.9,0,3.7)),h,1.45,u|0)}
  const BLOOM=[0xd23b4e,0xf0c433,0xf3efe6,0xe88bb0,0xc9447f,0xef8f3a,0x8b5bb0,0xf5d9de]
  for(const [d,H] of [[1.1,.95],[1.75,.62],[2.4,.3],[3.05,0]])for(let u=8.3;u<55.7;u+=lite?1.1:.52){if(d>3&&(u/4|0)%3===1)continue;const v=u+(r()-.5)*.15,p=f(v,0,d+(r()-.5)*.1),h=z(v)+.1+H,s=.15+r()*.05,ink=BLOOM[(v*1.7+d*3+r()*3|0)%8];b.post(p[0],p[2],[[h,s*.7],[h+.3,s]],[0xe9e9e4,0x33363a,0xc7ccd0][r()*3|0],5);const t=r()*.12;b.post(p[0],p[2],[[h+.28,s*.6],[h+.5,s*1.2],[h+.55,.05]],0x4f7a38,5);if(r()>.12)for(const [a,o] of [[r()*6,.55],[r()*6,.6]])b.post(p[0]+Math.cos(a)*s*o,p[2]+Math.sin(a)*s*o,[[h+.4+t,s*.45],[h+.52+t,s*.75],[h+.6+t,.03]],ink,5)}}
 // Paving of the street from the towers to where the cars may come, darker down the middle of it.
 {const S=x=>388.2+(x-1722)*.0905,N=x=>406.6+(x-1722)*.045;for(let x=1722;x<1786;x+=8)for(const [a,c,ink] of [[0,.3,0xc4b9ab],[.3,.68,0xb0a498],[.68,1,0xc4b9ab]]){const y=(x,t)=>S(x)+(N(x)-S(x))*t;g.sheet([x,.15,y(x,a)],[x+8,.15,y(x+8,a)],[x+8,.15,y(x+8,c)],[x,.15,y(x,c)],'plaat',ink,2.2)}g.sheet([1702,.15,396],[1722,.15,395.2],[1722,.15,402.6],[1702,.15,403.4],'plaat',0xbdb2a5,2.2)}
 for(const [x,y] of [[1731,405.2],[1749,395.8],[1768,398],[1784,399.4]])b.lantern(x,y,height(x,y)+.1,5,0x23282a)
 for(const [i,[x,y,a]] of [[1729,399,3],[1730,399.8,3.1],[1738,403,.2],[1744,398.5,-2.9],[1752,401.5,3],[1753,402.3,2.9],[1761,399,.1],[1768.5,403,-.2],[1773,398.6,3],[1779,402,3.1],[1780,401.2,3.2],[1710,399,.1],[1712,400,.2]].entries())if(!lite||i%2)b.person(x,y,height(x,y)+.15,a,i+1)
 b.done(scene,420);g.done(scene,300,false)
}
