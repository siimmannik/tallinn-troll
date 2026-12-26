// Laagna tee paekivi pilt: node tools/paesein.mjs paesein.png, siis python -c "from PIL import Image;Image.open('paesein.png').convert('RGB').save('public/street/paesein.webp',quality=84,method=6)"
import {writeFileSync} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
function rand(seed){let v=(seed*49295+1994841)|0;return ()=>{v=Math.imul(v^v>>>16,0x45d9f3b)+14822|0;return (v>>>0)/4294967296}}
// Ten metres by five of rock, worked out as a relief and lit from above: beds between a finger and two hands thick with ragged lips, each
// broken into blocks, dark gaps that come and go, chipped hollows, and the pale streaks left by the drills. It repeats without a seam.
function relievo(W,H){
 const r=rand(42),K=1024/W,G=Array.from({length:4099},()=>r()),at=(i,j,k)=>G[((i*374+j*1871+k*977)%4099+4099)%4099]
 // Smooth noise on `nx` by `ny` cells over the whole picture.
 const noise=(x,y,nx,ny,k)=>{const u=x/1024*nx,v=y/512*ny,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g),q=(p,s)=>at(((i+p)%nx+nx)%nx,((j+s)%ny+ny)%ny,k);return (q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b}
 const edges=[0];while(edges.at(-1)<504)edges.push(edges.at(-1)+7+r()*r()*34);edges[edges.length-1]=512
 const beds=edges.length-1,cuts=edges.slice(1).map(()=>{const c=[];for(let x=r()*70;x<1024;x+=22+r()*r()*260)c.push([x,r()]);return c}),drill=Array.from({length:9},(_,i)=>[(i+.15+.7*r())*1024/9,r()*512,150+r()*300]),h=new Float32Array(W*H),dark=new Float32Array(W*H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i*K,y=j*K,Y=((y+(noise(x,y,9,5,1)-.5)*13+(noise(x,y,48,24,2)-.5)*6+(noise(x,y,150,70,3)-.5)*2.6)%512+512)%512
  let k=0;while(k<beds-1&&edges[k+1]<=Y)k++
  const C=cuts[k],X=x+(noise(x,y,60,90,4)-.5)*9;let c=C.length-1;while(c>0&&C[c][0]>X)c--;const block=X<C[0][0]?C.at(-1)[1]:C[c][1],side=Math.min(...[C[c][0],C[(c+1)%C.length][0]+(c+1===C.length?1024:0)].map(v=>Math.abs(X-v)))
  const t=edges[k+1]-edges[k],up=Y-edges[k],down=edges[k+1]-Y,gap=noise(x,k*13,13,64,5),deep=Math.max(0,gap-.38)*1.7
  let z=(block-.5)*7+(at(k,3,6)-.5)*8+(noise(x,y,26,40,7)-.5)*7+(noise(x,y,90,130,8)-.5)*3.4+(noise(x,y,300,220,9)-.5)*1.5
  z-=9*deep*Math.exp(-up/2.2)+5*deep*Math.exp(-down/2)+2.6*(block>.5?1:.3)*Math.exp(-side/1.6)
  const chip=noise(x,y,34,46,10);if(chip>.74)z-=(chip-.74)*34
  h[j*W+i]=z;dark[j*W+i]=deep*(.75*Math.exp(-up/1.9)+.25*Math.exp(-down/2))
 }
 const out=new Uint8ClampedArray(W*H*4),get=(i,j)=>h[(j+H)%H*W+(i+W)%W]
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i*K,y=j*K,o=(j*W+i)*4,z=get(i,j),dy=(get(i,j+1)-get(i,j-1))/2/K,dx=(get(i+1,j)-get(i-1,j))/2/K,q=Math.round(5/K),s=Math.round(12/K),round=(get(i,j-q)+get(i-s,j)+get(i+s,j)+get(i,j+q))/4
  // Light from above: what faces down is dark, a lip is bright; hollows lie in shade.
  let v=150*(1+Math.max(-.5,Math.min(.36,dy*.24))+Math.max(-.12,Math.min(.12,dx*.08))+Math.max(-.3,Math.min(.14,(z-round)*.024)))*(1-.62*Math.min(1,dark[j*W+i]*1.5))*(.84+.32*noise(x,y,7,6,11))*(.94+.12*noise(x,y,420,300,12))
  for(const [a,b,l] of drill){const d=Math.abs(x-a+(noise(a,y,3,20,14)-.5)*5),f=((y-b)%512+512)%512;if(d<5&&f<l)v*=1+.17*(1-d/5)*Math.min(1,f/30,(l-f)/30)}
  const run=Math.max(0,noise(x+(noise(x,y,30,16,16)-.5)*26,y,34,3,13)-.52)*1.15*(.35+.9*noise(x,y,14,9,17)),warm=Math.max(0,noise(x,y,11,7,15)-.5)*.5;v*=1-.42*run
  out[o]=v*(1.01+warm*.07-run*.02);out[o+1]=v*(1-warm*.02-run*.05);out[o+2]=v*(.965-warm*.2-run*.2);out[o+3]=255
 }
 return out
}
const W=1024,H=512,d=relievo(W,H),raw=Buffer.alloc(H*(W*4+1));for(let j=0;j<H;j++)Buffer.from(d.buffer,j*W*4,W*4).copy(raw,j*(W*4+1)+1)
const chunk=(n,b)=>{const l=Buffer.alloc(4),x=Buffer.concat([Buffer.from(n),b]),c=Buffer.alloc(4);l.writeUInt32BE(b.length);c.writeUInt32BE(crc32(x));return Buffer.concat([l,x,c])},head=Buffer.alloc(13);head.writeUInt32BE(W);head.writeUInt32BE(H,4);head.set([8,6,0,0,0],8)
writeFileSync(process.argv[2],Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
