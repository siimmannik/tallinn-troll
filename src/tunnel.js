// The way of tram 4 below the railway and Suur-Sõjamäe street at Ülemiste (city.tunnel, tools/korgus5.py).
// The ground is sunk there to the floor of the tunnel; what lies above, the walls and the portals are built here
// at heights of their own. Rows go from north to south: [y, floor, ground in the west, ground in the east].
import * as T from 'three'
import {main,opp,city} from './road.js'
import {Batch,mats,canvas,rand} from './mesh.js'
import {concrete} from './landmarks.js'
import {hanging,night} from './night.js'
const WEST=4496,EAST=4526,ROOM=2.75,CLEAR=6.15,road=0x5b5e61,edge=0xbab7ae
// How far a place is from the lid, for the outside camera (headroom in street.js).
export const vault=(x,y)=>{const t=city.tunnel;return t?Math.hypot(Math.max(WEST-x,0,x-EAST),Math.max(t.south-y,0,y-t.north)):99}
// Whether a place lies under the lid or in the open cutting beside it.
export const sunk=(x,y)=>{const t=city.tunnel;return !!t&&x>WEST&&x<EAST&&y<t.north+3&&y>t.end-2}
// Under the lid nothing gets wet or white, and the light is that of its own lamps, worked out beforehand and kept in
// the colours of the corners (lamplit). By day some of it comes in from the ends.
const ends={value:new T.Vector2()}
export function underground(name,map,p={}){
 return mats[name]||=Object.assign(new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide,...p}),{name,onBeforeCompile:s=>{
  Object.assign(s.uniforms,{ends,dusk:night.dark});s.vertexShader='varying float vAlong;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAlong=-position.z;')
  s.fragmentShader='uniform vec2 ends;uniform float dusk;varying float vAlong;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=diffuseColor.rgb*(1.+.75*(1.-dusk)*exp(-max(0.,min(abs(vAlong-ends.x),abs(vAlong-ends.y)))/6.));\n#include <opaque_fragment>')
 },customProgramCacheKey:()=>'maa-all'})
}
let lamps=null
const lamplit=(x,y,h)=>{
 if(!lamps)frame()
 let v=.30;for(const [a,b,c] of lamps){const d=(x-a)**2+(y-b)**2+(h-c)**2;if(d<420)v+=3.4/(d+3.2)*(1-d/420)}return Math.min(1.12,v)
}
// A piece laid by `batch.quad` just before takes the light at its corners, each `[x,h,y]`.
export function shade(b,mat,corners){
 const z=b.part(mat,corners[0][0],corners[0][2]),n=z.c.length-12;corners.forEach(([x,h,y],i)=>{const v=lamplit(x,y,h);for(let k=0;k<3;k++)z.c[n+i*3+k]*=v})
}
let rows=null
function frame(){
 const t=city.tunnel
 // Where both tracks lie at each row, and so the walls beside them.
 const across=y=>{const x=[main,opp].map(p=>{let best=0,d=1e9;for(let i=0;i<=p.length;i++){const e=Math.abs(p.x[i]-4510)<60?Math.abs(p.y[i]-y):1e9;if(e<d){d=e;best=i}}const wide=ROOM/Math.max(.6,Math.abs(Math.sin(p.heading(best))));return [p.x[best]-wide,p.x[best]+wide]}).flat();return [Math.min(...x),Math.max(...x)]}
 rows=t.rows.map(([y,floor,w,e])=>{const [l,r]=across(y);return {y,floor,w,e,l,r,over:x=>w+(e-w)*Math.max(0,Math.min(1,(x-WEST)/(EAST-WEST)))}})
 ends.value.set(t.north,t.south)
 lamps=rows.filter((r,i)=>r.y>=t.south-1&&i%2===1).flatMap(r=>[[r.l+1.15,r.y,5.95],[r.r-1.15,r.y,5.95]])
}
// Concrete as it comes out of its forms: boards of 3 by 1.5 m, the holes of the ties, streaks of water, dirt at the foot.
function materials(){
 if(mats.sein)return
 const map=canvas(1024,1024,(c,w,h)=>{
  const r=rand(41),m=w/6;c.fillStyle='#b7b3a9';c.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){const k=r()*26-13;c.fillStyle=k<0?'rgba(60,58,52,'+(-k/90)+')':'rgba(255,253,244,'+k/80+')';c.fillRect(i*3*m,j*1.5*m,3*m,1.5*m)}
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h,q=60+r()*200,d=r()<.6,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,d?'rgba(70,66,58,.07)':'rgba(255,252,240,.10)');g.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=g;for(const o of [-w,0,w]){c.save();c.translate(o,0);c.fillRect(x-q,y-q,q*2,q*2);c.restore()}}
  for(let i=0;i<16000;i++){c.fillStyle=r()<.55?'rgba(40,38,34,.13)':'rgba(255,255,250,.13)';c.fillRect(r()*w,r()*h,1+r()*2.4,1+r()*2.4)}
  for(let i=0;i<260;i++){c.fillStyle='rgba(52,49,44,.5)';const q=1+r()*2.6;c.beginPath();c.arc(r()*w,r()*h,q,0,7);c.fill()}
  // The joints, with a pale lip where the concrete ran in between the boards.
  for(let j=0;j<4;j++){c.fillStyle='rgba(48,45,40,.62)';c.fillRect(0,j*1.5*m,w,3);c.fillStyle='rgba(255,253,245,.35)';c.fillRect(0,j*1.5*m+3,w,2)}
  for(let i=0;i<2;i++){c.fillStyle='rgba(40,37,33,'+(i?.6:.95)+')';c.fillRect(i*3*m-1,0,i?3:9,h);c.fillStyle='rgba(255,253,245,.32)';c.fillRect(i*3*m+(i?2:8),0,2,h)}
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(const v of [.36,1.14]){const x=(i*1.5+.75)*m,y=(j*1.5+v)*m;c.fillStyle='rgba(235,231,220,.4)';c.beginPath();c.arc(x,y+1,6,0,7);c.fill();c.fillStyle='rgba(38,35,31,.88)';c.beginPath();c.arc(x,y,4,0,7);c.fill()}
  for(let i=0;i<46;i++){const x=r()<.45?(r()*2|0)*3*m+r()*8:r()*w,y=(r()*4|0)*1.5*m,l=60+r()*360,q=3+r()*13,g=c.createLinearGradient(0,y,0,y+l),k=r()<.7?'58,52,43':'226,222,208';g.addColorStop(0,'rgba('+k+','+(.16+r()*.2)+')');g.addColorStop(1,'rgba('+k+',0)');c.fillStyle=g;c.fillRect(x,y,q,l)}
  const g=c.createLinearGradient(0,h-1.1*m,0,h);g.addColorStop(0,'rgba(52,47,40,0)');g.addColorStop(1,'rgba(52,47,40,.58)');c.fillStyle=g;c.fillRect(0,h-1.1*m,w,1.1*m)
 })
 mats.sein=Object.assign(new T.MeshLambertMaterial({vertexColors:true,map}),{name:'sein'});mats.sein.userData.windows=false
 underground('tunnelisein',map);underground('tunnelikate',null);underground('tunnelivalgus',null,{toneMapped:false,fog:false})
 underground('tunnelimark',canvas(256,128,(c,w,h)=>{c.fillStyle='#0b8a4b';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#f4fff6';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.lineCap=c.lineJoin='round';c.lineWidth=13
  c.beginPath();c.arc(92,30,11,0,7);c.fill();c.beginPath();c.moveTo(86,50);c.lineTo(74,78);c.lineTo(92,92);c.lineTo(86,112);c.moveTo(74,78);c.lineTo(60,96);c.lineTo(42,96);c.moveTo(84,54);c.lineTo(104,66);c.lineTo(116,58);c.moveTo(82,54);c.lineTo(62,54);c.lineTo(54,68);c.stroke()
  c.beginPath();c.moveTo(146,64);c.lineTo(216,64);c.moveTo(190,38);c.lineTo(216,64);c.lineTo(190,90);c.stroke()}),{toneMapped:false})
}
export function tunnel(scene){
 const t=city.tunnel;if(!t)return
 concrete();materials();if(!rows)frame();const b=new Batch(),low=new Batch(),base=t.rows[0][1],at=v=>v-base
 const lid=rows.filter(r=>r.y>=t.south-1),open=rows.filter(r=>r.y<=t.south+3),grass=y=>{const k='grass#'+Math.floor(4510/city.cell)+','+Math.floor(y/city.cell);return mats[k]?k:'farland'}
 // The lid may lie a little above the ground around it, so that the wire has room below.
 const top=(r,x)=>Math.max(r.over(x),r.floor+CLEAR+.4)
 b.rise=base+1
 const each=(list,f)=>{for(let i=0;i+1<list.length;i++)f(list[i],list[i+1])}
 const lay=(x0,x1,up,mat,col,when=()=>true)=>each(lid,(a,c)=>{if(when((a.y+c.y)/2))b.quad([x0,at(top(c,x0))+up,c.y],[x1,at(top(c,x1))+up,c.y],[x1,at(top(a,x1))+up,a.y],[x0,at(top(a,x0))+up,a.y],typeof mat==='function'?mat(a.y):mat,[x0/6,a.y/6,x1/6,c.y/6],col)})
 for(const [x0,x1] of [[WEST-.5,4504],[4504,4515],[4515,EAST+.5]])lay(x0,x1,.03,grass,0xffffff)
 // Suur-Sõjamäe street and the beginning of Keevise street go on over it, and so do the tracks of the railway.
 const strip=(x0,y0,x1,y1,up,col)=>{const f=(x,y)=>{const i=Math.max(0,Math.min(lid.length-2,Math.floor((lid[0].y-y)/4))),a=lid[i],c=lid[i+1],k=(a.y-y)/(a.y-c.y);return at(top(a,x)*(1-k)+top(c,x)*k)+up};const n=Math.max(1,Math.round(Math.abs(y1-y0)/4));for(let i=0;i<n;i++){const p=y0+(y1-y0)*i/n,q=y0+(y1-y0)*(i+1)/n;b.quad([x0,f(x0,q),q],[x1,f(x1,q),q],[x1,f(x1,p),p],[x0,f(x0,p),p],'beton',[0,0,1,1],col)}}
 strip(4502.6,-1111,4508.4,t.south+3,.05,road);strip(WEST-.5,-1106.4,EAST+.5,-1115.6,.07,road);strip(WEST-.5,-1110.9,EAST+.5,-1111.05,.09,0xd8d8d2)
 for(const y of new Set(city.rails.filter(r=>r[0]==='rail').flatMap(([,l])=>[[l[0],l[1]],[l.at(-2),l.at(-1)]]).filter(([x,y])=>Math.abs(x-WEST)<2&&y<t.north&&y>t.south).map(p=>p[1]))){strip(WEST-.5,y+1.7,EAST+.5,y-1.7,.09,0x77726a);for(const o of [-.76,.76])strip(WEST-.5,y+o+.035,EAST+.5,y+o-.035,.22,0x9a8f86)}
 // Inside: walls and a ceiling of concrete, a floor of gravel. Under the lid in pieces of about a metre, for the light.
 const inner=(a,c,p,n,m,mat,uv,col,to=b)=>{
  // `p` gives the place at a share of the way along and of the way across: [x, height above the floor, y].
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=[i/n,(i+1)/n],v=[j/m,(j+1)/m],q=[p(u[0],v[0]),p(u[1],v[0]),p(u[1],v[1]),p(u[0],v[1])],floor=k=>a.floor+(c.floor-a.floor)*u[k],e=(k,l)=>[uv[0]+(uv[2]-uv[0])*u[k],uv[1]+(uv[3]-uv[1])*v[l]],[u0,v0]=e(0,0),[u1,v1]=e(1,1)
   to.quad(...q.map(([x,h,y],k)=>[x,to===low?h:at(floor(k===1||k===2?1:0))+h,y]),mat,[u0,v0,u1,v1],col);shade(to,mat,q)}
 },mix=(a,c,k)=>a+(c-a)*k
 each(lid,(a,c)=>{
  for(const [k,s] of [['l',1],['r',-1]]){
   const x=(u,o=0)=>mix(a[k],c[k],u)+s*o,y=u=>mix(a.y,c.y,u),roof=u=>mix(top(a,a[k])-a.floor,top(c,c[k])-c.floor,u)-.4,along=(o0,h0,o1,h1,mat,col,n=2)=>inner(a,c,(u,v)=>[x(u,mix(o0,o1,v)),mix(h0,h1,v),y(u)],n,1,mat,[a.y/6,0,c.y/6,Math.max(.05,(Math.abs(o1-o0)+Math.abs(h1-h0))/6)],col)
   inner(a,c,(u,v)=>[x(u),mix(0,roof(u),v),y(u)],3,5,'tunnelisein',[a.y/6,0,c.y/6,(top(a,a[k])-a.floor-.4)/6],0xc9c7c0)
   // A walk along the wall with a yellow edge, a rail for the hand, and the cables on their shelf.
   along(.56,.13,.56,.40,'tunnelisein',0x96938b);along(.56,.40,.48,.40,'tunnelikate',0xc9a227);along(.48,.40,0,.40,'tunnelisein',0xb5b2aa)
   along(.07,1.42,.12,1.42,'tunnelikate',0xaeb4b6);along(.12,1.42,.12,1.36,'tunnelikate',0x7c8386)
   along(0,3.52,.26,3.52,'tunnelikate',0x4c5154);along(.26,3.48,.26,3.60,'tunnelikate',0x8d9496);for(const [o,h,q,col] of [[.21,3.60,.05,0x23262a],[.14,3.60,.07,0x2d2a28],[.07,3.60,.06,0x7a3a22]])along(o,h,o,h+q,'tunnelikate',col)
  }
  inner(a,c,(u,v)=>[mix(mix(a.l,a.r,v),mix(c.l,c.r,v),u),mix(top(a,mix(a.l,a.r,v))-a.floor,top(c,mix(c.l,c.r,v))-c.floor,u)-.4,mix(a.y,c.y,u)],3,8,'tunnelisein',[a.y/6,.24,c.y/6,.24+(a.r-a.l)/6],0xb9b6ae)
  inner(a,c,(u,v)=>[mix(mix(a.l,a.r,v),mix(c.l,c.r,v),u),.135,mix(a.y,c.y,u)],2,6,'killustik0',[a.y/2.5,0,c.y/2.5,(a.r-a.l)/2.5],0xffffff,low)
 })
 each(open,(a,c)=>{for(const [k,s] of [['l',1],['r',-1]]){const high=r=>at(Math.max(r.over(r[k]),r.floor+.25)),p=[[a[k],at(a.floor)-.4,a.y],[c[k],at(c.floor)-.4,c.y],[c[k],high(c),c.y],[a[k],high(a),a.y]],v=(high(a)-at(a.floor))/6;s<0?b.quad(...p,'sein',[a.y/6,-.066,c.y/6,v],0xffffff):b.quad(p[1],p[0],p[3],p[2],'sein',[c.y/6,-.066,a.y/6,v],0xffffff)}
  low.quad([c.l,.135,c.y],[c.r,.135,c.y],[a.r,.135,a.y],[a.l,.135,a.y],'killustik',[0,c.y/2.5,(a.r-a.l)/2.5,a.y/2.5],0xffffff)})
 // Beside the open way up the ground goes on level behind the wall, with a railing on top of it.
 each(open,(a,c)=>{for(const [k,s] of [['l',-1],['r',1]]){const p=r=>[r[k],at(Math.max(r.over(r[k]),r.floor+.25)),r.y],q=(r,d,up=0)=>{const [x,h,y]=p(r);return [x+s*d,h+up,y]},m=[q(a,0),q(a,.35),q(c,.35),q(c,0)],far=[q(a,.35),q(a,8.4),q(c,8.4),q(c,.35)],deep=a.over(a[k])-a.floor
  b.quad(...(s<0?m:m.reverse()),'beton',[0,0,1,1],edge);if(deep>.5)b.quad(...(s<0?far:far.reverse()),grass(a.y),[0,a.y/6,1.4,c.y/6])
  if(deep>.8)for(const h of [.55,1.05])b.beam(q(a,.18,h),q(c,.18,h),h>1?.035:.02,'metal',0x5d6468,5);if(deep>.8)b.beam(q(a,.18),q(a,.18,1.05),.03,'metal',0x5d6468,4)}})
 // Where the lid lies above the ground beside it, its sides show.
 each(lid,(a,c)=>{for(const [x,s] of [[WEST-.5,1],[EAST+.5,-1]]){const q=[[x,at(a.over(x))-.6,a.y],[x,at(top(a,x))+.03,a.y],[x,at(top(c,x))+.03,c.y],[x,at(c.over(x))-.6,c.y]];b.quad(...(s<0?q:q.reverse()),'beton',[0,0,1,1],0xa9a69d)}})
 // The portals: a face around the opening with a parapet.
 for(const [r,s] of [[lid[0],1],[lid.at(-1),-1]]){
  const y=r.y+s*.05,x0=s>0?4482:r.l-7,x1=s>0?4542:r.r+7,f=x=>at(top(r,x)),face=(a,c,h0,h1)=>{const q=[[c,h0(c),y],[a,h0(a),y],[a,h1(a),y],[c,h1(c),y]],o=at(r.floor),v=[(h0(a)-o)/6,(h1(a)-o)/6];s>0?b.quad(...q,'sein',[c/6,v[0],a/6,v[1]],0xffffff):b.quad(q[1],q[0],q[3],q[2],'sein',[a/6,v[0],c/6,v[1]],0xffffff)},foot=()=>at(r.floor)-.4,head=x=>f(x)-.4,crest=x=>f(x)+.95
  face(x0,r.l,foot,crest);face(r.r,x1,foot,crest);face(r.l,r.r,head,crest)
  b.quad([x0,crest(x0),y-(s>0?.5:0)],[x1,crest(x1),y-(s>0?.5:0)],[x1,crest(x1),y+(s>0?0:.5)],[x0,crest(x0),y+(s>0?0:.5)],'beton',[0,0,1,1],edge);{const q=[[x0,f(x0)-.1,y-s*.5],[x1,f(x1)-.1,y-s*.5],[x1,crest(x1),y-s*.5],[x0,crest(x0),y-s*.5]];b.quad(...(s>0?q:q.reverse()),'beton',[0,0,1,1],0xa9a69d)}
 }
 // Lamps under the ceiling, always lit, what the wire hangs from, and the green signs that show the way out.
 for(const [x,y] of lamps){const i=Math.max(0,Math.min(lid.length-2,lid.findIndex(r=>r.y<=y)-0)),r=lid[i],h=at(top(r,x))-.4-.03;for(const [w,d,l,mat,col] of [[.15,0,.95,'tunnelikate',0x8b9194],[.10,.05,.88,'tunnelivalgus',0xffffff]]){b.quad([x-w,h-d-.05,y-l],[x-w,h-d-.05,y+l],[x+w,h-d-.05,y+l],[x+w,h-d-.05,y-l],mat,[0,0,1,1],col);for(const k of [-1,1])b.quad([x+k*w,h-d-.05,y-l],[x+k*w,h-d-.05,y+l],[x+k*w,h+.03,y+l],[x+k*w,h+.03,y-l],mat,[0,0,1,1],col)}}
 lid.forEach((r,i)=>{if(i%3===1){const h=Math.min(5.85,top(r,4510)-.45-r.floor),x=(r.l+r.r)/2;if(i%6===4)hanging.push([x+(i%12===4?-1.9:1.9),h-.05,-r.y,1]);b.beam([r.l,at(r.floor)+h+.06,r.y],[r.r,at(r.floor)+h+.06,r.y],.06,'metal',0x5d6468,5)}
  // Towards the nearer end.
  if(i%5===2)for(const [k,s] of [['l',1],['r',-1]]){const x=r[k]+s*.04,h=at(r.floor)+2.35,north=r.y-t.south>t.north-r.y,u=(north?1:-1);b.quad([x,h,r.y-u*.42],[x,h,r.y+u*.42],[x,h+.42,r.y+u*.42],[x,h+.42,r.y-u*.42],'tunnelimark',[0,0,1,1],0xffffff)}})
 b.rise=0;b.finish(scene,{cast:['beton','sein']});low.finish(scene)
}
