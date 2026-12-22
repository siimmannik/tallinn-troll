// The part of a building seen from the pavement: shop windows under the shop signs and
// front doors along the street. All of them share one picture and become one mesh for
// each stretch of the line.
import * as T from 'three'
import {rises} from './relief.js'
import {canvas,rand} from './mesh.js'
import {weathered} from './weather.js'
const W=2048,H=1024,SHOP=[1024,384]
const goods=['#c4463a','#d9a531','#4b8f5a','#3f6fae','#e8e2d4','#8a5a3c','#c77fa0','#5fa9b8']
// What is behind the glass: a lit room with shelves, a counter and a few posters.
function shop(c,x,y,k){
 const r=rand(60+k),[w,h]=SHOP,frame=['#23282b','#e8e6df','#5a4632','#2f4a3d'][k],warm=['#f3e3c2','#e9eef2','#f6dcae','#eef0e4'][k]
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,warm);g.addColorStop(.55,['#b99c6e','#aab4bb','#a9814f','#a8ad97'][k]);g.addColorStop(1,'#4c443a');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<7;i++){const X=60+i*150;c.fillStyle='#fffdf2';c.fillRect(X,16,84,9);const q=c.createRadialGradient(X+42,22,4,X+42,22,130);q.addColorStop(0,'rgba(255,250,225,.75)');q.addColorStop(1,'rgba(255,250,225,0)');c.fillStyle=q;c.fillRect(X-90,0,264,170)}
 for(let s=0;s<4;s++)for(let i=0;i<9;i++){const X=20+i*115+r()*8,Y=92+s*56;c.fillStyle='rgba(60,50,40,.65)';c.fillRect(X,Y+36,104,5);for(let j=0;j<9;j++){if(r()<.18)continue;const b=16+r()*18;c.fillStyle=goods[r()*8|0];c.globalAlpha=.82;c.fillRect(X+3+j*11,Y+36-b,8.5,b);c.globalAlpha=1}}
 c.fillStyle='rgba(58,44,32,.9)';c.fillRect(w*.56,h*.62,w*.2,h*.3);c.fillStyle='rgba(120,96,70,.95)';c.fillRect(w*.55,h*.60,w*.22,10)
 for(let i=0;i<3;i++){const X=90+r()*(w-260),hh=150+r()*20;c.fillStyle=['#39424d','#5d3b36','#46503c'][i];c.beginPath();c.ellipse(X,h-hh-16,15,18,0,0,7);c.fill();c.beginPath();c.roundRect(X-27,h-hh,54,hh,16);c.fill()}
 // Glass: the sky and the street lie over the room.
 const s=c.createLinearGradient(0,0,w*.5,h);s.addColorStop(0,'rgba(196,216,232,.42)');s.addColorStop(.4,'rgba(130,155,172,.14)');s.addColorStop(.42,'rgba(205,222,234,.34)');s.addColorStop(.6,'rgba(90,110,122,.10)');s.addColorStop(1,'rgba(30,36,40,.34)');c.fillStyle=s;c.fillRect(0,0,w,h)
 // Door in one bay, posters on the others.
 const bays=4,door=1+k%3,bw=w/bays
 for(let i=0;i<bays;i++){
  const X=i*bw
  if(i===door){c.fillStyle='rgba(20,24,27,.25)';c.fillRect(X,0,bw,h);c.fillStyle=frame;c.fillRect(X+34,60,14,h);c.fillRect(X+bw-48,60,14,h);c.fillRect(X+34,60,bw-68,14);c.fillRect(X+34,h-46,bw-68,46);c.fillRect(X+bw/2-6,60,12,h);c.fillStyle='#d8dcde';for(const d of [-22,14])c.fillRect(X+bw/2+d,190,8,84);c.fillStyle='#fff';c.fillRect(X+64,104,50,34);c.fillStyle='#1c6b3a';c.font='700 15px Arial';c.textAlign='center';c.fillText('AVATUD',X+89,127,46)}
  else if(r()<.75){const a=X+bw*(.16+.3*r()),b=h*(.34+.14*r());c.fillStyle=['#f4d23c','#d43d34','#ffffff','#2f6db5'][(i+k)%4];c.fillRect(a,b,92,126);c.fillStyle=(i+k)%4===2?'#b3261e':'#fff';if((i+k)%4===0)c.fillStyle='#222';c.font='800 30px Arial';c.textAlign='center';c.fillText(['-30%','SOODNE','UUS','KOHV'][(i+k)%4],a+46,b+58,82);c.globalAlpha=.6;for(let j=0;j<3;j++)c.fillRect(a+14,b+78+j*13,64-j*12,5);c.globalAlpha=1}
 }
 c.fillStyle=frame;c.fillRect(0,0,w,20);c.fillRect(0,h-30,w,30);for(let i=0;i<=bays;i++)c.fillRect(Math.min(w-16,Math.max(0,i*bw-8)),0,16,h)
 c.fillStyle='rgba(255,255,255,.16)';c.fillRect(0,17,w,2);c.restore()
}
function door(c,x,y,k){
 const r=rand(90+k),w=256,h=256,[base,trim]=[['#5b3522','#7c4c31'],['#31454f','#4b636f'],['#6b6f70','#8c9192'],['#2f4434','#4a6650'],['#7a2f2a','#9a4a40'],['#3b3f44','#b9c3c8'],['#84603a','#a37c4f'],['#283a5a','#425a82']][k],glass=k%2===1
 c.save();c.translate(x,y);c.fillStyle='#3a3733';c.fillRect(0,0,w,h);c.fillStyle='#b9b2a4';c.fillRect(6,4,w-12,h);c.fillStyle='#1d1b1a';c.fillRect(22,18,w-44,h)
 // A light above the door, then one wide leaf or two.
 const q=c.createLinearGradient(0,20,0,62);q.addColorStop(0,'#8fa6b4');q.addColorStop(1,'#3c4a53');c.fillStyle=q;c.fillRect(30,24,w-60,38);c.fillStyle=trim;c.fillRect(30,62,w-60,7);c.fillRect(w/2-3,24,6,38)
 const n=k===2||k===5?1:2,lw=(w-60)/n
 for(let i=0;i<n;i++){const X=30+i*lw;c.fillStyle=base;c.fillRect(X+2,70,lw-4,h-70);for(let j=0;j<46;j++){c.fillStyle='rgba('+(r()<.5?'0,0,0':'255,255,255')+','+(.03+.05*r())+')';c.fillRect(X+4+r()*(lw-8),72,1+r()*2,h)}
  const pane=(a,b,d,e)=>{const t=c.createLinearGradient(a,b,a+d,b+e);t.addColorStop(0,'#a9bfca');t.addColorStop(.45,'#4a5860');t.addColorStop(.5,'#7f929c');t.addColorStop(1,'#2b3338');c.fillStyle=trim;c.fillRect(a-4,b-4,d+8,e+8);c.fillStyle=t;c.fillRect(a,b,d,e)}
  const panel=(a,b,d,e)=>{c.fillStyle=trim;c.fillRect(a,b,d,e);c.fillStyle=base;c.fillRect(a+4,b+5,d-6,e-7);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(a,b,d,2);c.fillRect(a,b,2,e)}
  if(glass)pane(X+16,86,lw-32,92);else{pane(X+18,86,lw-36,44);panel(X+14,140,lw-28,44)}panel(X+14,194,lw-28,48)
  c.fillStyle='#cfcabb';c.fillRect(i===0&&n===2?X+lw-13:X+(n===1?lw-18:6),156,6,30)
 }
 c.restore()
}
const at={shop:k=>[(k%2)*SHOP[0]/W,1-((k>>1)+1)*SHOP[1]/H,(k%2+1)*SHOP[0]/W,1-(k>>1)*SHOP[1]/H],door:k=>[k*256/W,0,(k+1)*256/W,256/H],plain:[.001,.0,.001,.0]}
let skin
function material(){
 if(skin)return skin
 const map=canvas(W,H,c=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);for(let k=0;k<4;k++)shop(c,k%2*SHOP[0],(k>>1)*SHOP[1],k);for(let k=0;k<8;k++)door(c,k*256,768,k);c.fillStyle='#fff';c.fillRect(W-14,H-14,14,14)})
 skin=new T.MeshLambertMaterial({name:'vitriin',map,vertexColors:true,emissive:0x2c2924,emissiveMap:map});skin.userData.glow=.5;weathered(skin,'build');return skin
}
// Gathers the fronts of one stretch. `on` gives the wall: a point on it, the direction
// along it and the direction out of it.
export class Fronts{
 constructor(){this.p=[];this.uv=[];this.c=[];this.i=[];this.places=[];this.r=[]}
 face(q,uv,col){const n=this.p.length/3,k=new T.Color(col),o=this.places.at(-1),h=1+rises(o.x,o.z);for(const v of q){this.r.push(h);this.p.push(v.x,v.y,v.z);this.c.push(k.r,k.g,k.b)}this.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);this.i.push(n,n+1,n+2,n,n+2,n+3)}
 frame(o,along,out){return (a,y,d)=>new T.Vector3(o.x+along.x*a+out.x*d,y,o.z+along.z*a+out.z*d)}
 // A solid block on the wall; plain faces take their colour from a white corner.
 block(f,a0,a1,y0,y1,d,col){const w=[.9972,.003,.9985,.005],P=f;this.face([P(a0,y0,d),P(a1,y0,d),P(a1,y1,d),P(a0,y1,d)],w,col);this.face([P(a0,y1,d),P(a1,y1,d),P(a1,y1,0),P(a0,y1,0)],w,col);this.face([P(a0,y0,0),P(a1,y0,0),P(a1,y0,d),P(a0,y0,d)],w,col);this.face([P(a0,y0,0),P(a0,y0,d),P(a0,y1,d),P(a0,y1,0)],w,col);this.face([P(a1,y0,d),P(a1,y0,0),P(a1,y1,0),P(a1,y1,d)],w,col)}
 shop(o,along,out,w,k){
  const f=this.frame(o,along,out),h=w/2,trim=[0x23282b,0xd9d7d0,0x5a4632,0x2f4a3d][k%4],top=2.92;this.places.push(o)
  this.face([f(-h,.42,.05),f(h,.42,.05),f(h,top,.05),f(-h,top,.05)],at.shop(k%4),0xffffff)
  this.block(f,-h-.12,h+.12,.12,.42,.10,0x6f6b64);this.block(f,-h-.12,-h,.42,top+.1,.16,trim);this.block(f,h,h+.12,.42,top+.1,.16,trim);this.block(f,-h,h,top,top+.12,.20,trim);this.block(f,-h,h,.42,.47,.17,trim)
 }
 door(o,along,out,k){
  const f=this.frame(o,along,out);this.places.push(o)
  this.face([f(-.86,.28,.06),f(.86,.28,.06),f(.86,2.72,.06),f(-.86,2.72,.06)],at.door(k%8),0xffffff)
  this.block(f,-1.15,1.15,.12,.28,.75,0x8f8b84);this.block(f,-1.1,1.1,2.86,2.96,.95,k%3?0x5b6064:0x7a4b33);this.block(f,-.97,-.86,.28,2.8,.12,0xb5aea1);this.block(f,.86,.97,.28,2.8,.12,0xb5aea1);this.block(f,-.97,.97,2.72,2.86,.12,0xb5aea1);this.block(f,1.14,1.28,1.5,1.72,.07,0xd8dadb)
 }
 far(o,d){return this.places.every(p=>Math.hypot(p.x-o.x,p.z-o.z)>d)}
 finish(scene){
  if(!this.i.length)return null
  const g=new T.BufferGeometry();g.setIndex(this.i);g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('rise',new T.Float32BufferAttribute(this.r,1));g.computeVertexNormals()
  const m=new T.Mesh(g,material());m.userData.shared=true;m.castShadow=m.receiveShadow=true;scene.add(m);return m
 }
}
