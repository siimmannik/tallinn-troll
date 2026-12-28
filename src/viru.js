// The bus terminal under Viru keskus, where lines 34 and 44 set out: a low hall with columns, lamps in the ceiling and a glazed
// waiting room. The photographed model knows the building only from above, as a block that stands on the ground, so
// whatever of it hangs lower than the ceiling is cut away here.
import {main,opp,outward,town,city} from './road.js'
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {crossingFace} from './city.js'
import {height} from './relief.js'
import {hanging} from './night.js'
import {post as fixed} from './solid.js'
import {flight,WIDE,wall,END} from './linnahall.js'
import * as way from './gonsiori.js'
// The floor lies 1.4 m below Narva maantee (tools/viru.py): the ceiling has to clear a bus halfway up the way out.
export const HIGH=5.2
// The hall seen from above. Sides 5 to 8 are the way out to Narva maantee, along the round front of the building.
// The back wall stands where the building ends towards Gonsiori tänav (BACK).
const BACK=301,viru=[[2053,BACK],[2086,BACK],[2084,412],[2071,428.6],[2057.2,429.4],[2057.2,430.3],[2052.8,429.7],[2049.9,428.2],[2047.1,426],[2045.2,423.8],[2044.4,421],[2045,416],[2053,408]],out=i=>i>4&&i<9
// What is cut out of the building: the hall, and its front as far as the wall of the tower, which stays whole.
const gap=[[2052.1,BACK-1],[2087,BACK-1],[2085,412.4],[2071.4,429.3],[2057.3,429.4],[2057.3,430.7],[2052.6,430.1],[2049.5,428.6],[2046.6,426.3],[2045,424.2],[2045.7,423.4],[2045,421],[2045.3,415.6],[2052.1,407.4]]
// Tram 2 goes below the stairs of Linnahall: a passage 56 m long, drawn in linnahall.js.
const linnahall=town==='T2'
const hall=linnahall?[flight(-WIDE,wall),flight(WIDE,wall),flight(WIDE,END),flight(-WIDE,END)]:viru
const lane=outward?main:opp,here=town==='34'||town==='44'||linnahall,within=(l,x,y)=>{let on=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>y!==l[j][1]>y&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])on=!on;return on}
// Every line but 10 and 72 can be driven below the gallery between Viru keskus and Kaubamaja over Gonsiori tänav. The model of the
// town stands its walls on the street: what hangs lower than CLEAR over the roadway is cut away, but for the stairs in the refuge.
const CLEAR=5.6,gallery=town==='10'||town==='72'?null:way.gallery,below=[[2060,265.3],[2093,265.3],[2093,295.2],[2058.2,295.2],[2058.9,283],[2061,282.8],[2061.2,276.4],[2060,276.4]]
export const opened=!!gallery
// The stop at the airport lies under a canopy of concrete, which the photographed models lack: its outline from the aerial photo.
const airport=town==='T2'||town==='T4',canopy=[[4467,-1638.5],[4526,-1642.1],[4523.6,-1657.7],[4485.3,-1657.1],[4481.3,-1660],[4472.8,-1665.2],[4471.1,-1664.4],[4471.1,-1645.6]]
const mid=linnahall?flight(0,39):[2067,376],wide=hall.map(([x,y])=>{const d=Math.hypot(x-mid[0],y-mid[1]),k=1+.9/d;return [mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]})
// How far a place is from the deck, for the outside camera (headroom in street.js).
export const deck=(x,y)=>{const over=gallery?Math.hypot(Math.max(2059-x,0,x-2091.6),Math.max(262-y,0,y-299)):99;if(!linnahall)return over;const a=(x-1917.5)*.9978+(y-1296)*.067,n=(y-1296)*.9978-(x-1917.5)*.067;return Math.min(over,Math.hypot(Math.max(0,Math.abs(a)-WIDE),Math.max(0,wall-n,n-END)))}
const halls=[...(here?[wide]:[]),...(airport?[canopy]:[]),...(gallery?[gallery]:[])]
// While the bus is in the terminal, the outside camera does not go back through its wall.
export const indoors=(bus,at)=>{if((town==='34'||town==='44')&&within(viru,bus.x,bus.y))at.z=Math.min(at.z,-BACK-.8)}
export const roofed=(x,y)=>halls.some(l=>within(l,x,y))
// The same for a vertex shader: no rain or snow falls at `p` in the hall.
const inside=l=>'{bool on=false;'+l.map(([x,y],i)=>{const [u,v]=l.at(i-1),g=n=>n.toFixed(2);return `if((${g(y)}>-p.z)!=(${g(v)}>-p.z)&&p.x<${g((u-x)/(v-y||1e-6))}*(-p.z-(${g(y)}))+${g(x)})on=!on;`}).join('')+'if(on)fade=0.;}'
export const dryInside=halls.map(inside).join('')
// And for the ground in a fragment shader: `open` is nought under the roof, where the floor stays dry and free of snow.
// The box round the hall is looked at first, for the shader runs along the whole line.
const boxed=l=>{const [[a,c],[d,e]]=[0,1].map(k=>l.map(p=>p[k])).map(l=>[Math.min(...l),Math.max(...l)].map(v=>v.toFixed(1)));return `if(vPlace.x>${a}&&vPlace.x<${c}&&-vPlace.z>${d}&&-vPlace.z<${e}){vec3 p=vPlace;float fade=1.;${inside(l)}open=min(open,fade);}\n`}
export const underRoof=code=>halls.length&&code?'float open=1.;'+halls.map(boxed).join('')+code.replace(/\b(snow|slush|wet)\b/g,'($1*open)'):code
// Cuts the hall and the way below the gallery out of a sheet of houses: triangles that reach into them are split small, and what
// lies in them is left out.
export function hollow(pos,uv,rise){
 const reaching=[2045,2093,264,431],touches=i=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<3;k++){const x=pos[(i+k)*3],y=-pos[(i+k)*3+2];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return x1>reaching[0]&&x0<reaching[1]&&y1>reaching[2]&&y0<reaching[3]}
 let any=false;for(let i=0;i<rise.length&&!any;i+=3)any=touches(i);if(!any)return null
 let out=[pos,uv,rise];if(gallery)out=cut(...out,below,height(2075,280)+CLEAR,[2056,2094,264,296]);if(town==='34'||town==='44')out=cut(...out,gap,height(...mid)+HIGH+1.05,[2044,2088,BACK-2,431]);return out
}
function cut(pos,uv,rise,hole,top,[w,e,a,z]){
 const at=(i,k)=>[pos[i*3],pos[i*3+1],pos[i*3+2],uv[i*2],uv[i*2+1]][k],P=[],U=[],R=[]
 const half=(a,b)=>a.map((v,i)=>(v+b[i])/2),put=(t,r)=>{for(const v of t){P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);R.push(r)}}
 const split=(t,r,n)=>{
  const x0=Math.min(...t.map(v=>v[0])),x1=Math.max(...t.map(v=>v[0])),y0=Math.min(...t.map(v=>-v[2])),y1=Math.max(...t.map(v=>-v[2])),low=Math.min(...t.map(v=>v[1]))+r-1
  if(x1<w||x0>e||y1<a||y0>z||low>top)return put(t,r)
  const l=[0,1,2].map(i=>Math.hypot(...[0,1,2].map(k=>t[i][k]-t[(i+1)%3][k]))),i=l.indexOf(Math.max(...l))
  if(l[i]<.7||n>14){const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3);if(!(within(hole,c[0],-c[2])&&c[1]+r-1<top))put(t,r);return}
  const m=half(t[i],t[(i+1)%3]);split([t[i],m,t[(i+2)%3]],r,n+1);split([m,t[(i+1)%3],t[(i+2)%3]],r,n+1)
 }
 for(let i=0;i<rise.length;i+=3)split([0,1,2].map(k=>[0,1,2,3,4].map(q=>at(i+k,q))),rise[i],0)
 return [new Float32Array(P),new Uint16Array(U),new Float32Array(R)]
}
export function terminal(scene){
 if(airport)shelter(scene)
 if(gallery&&way.dug)passage(scene)
 if(!here||linnahall)return
 // No snow lies under a roof.
 const m=mats.hall,was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.fragmentShader=s.fragmentShader.replaceAll('top*snow','0.*snow')};m.customProgramCacheKey=()=>'hall'
 const b=new Batch(true),base=height(...mid),F=.17,n=hall.length;b.rise=1+base
 const wall=(p,q,z0,z1,mat,ink)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(1,Math.round(l/6));for(let i=0;i<k;i++){const m=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],a=m(i/k),c=m((i+1)/k);b.quad([a[0],z0,a[1]],[c[0],z0,c[1]],[c[0],z1,c[1]],[a[0],z1,a[1]],mat,[0,0,1,1],ink)}}
 // All sides but the way out; the one towards the waiting room is glass above a low plinth.
 for(let i=0;i<n;i++){
  const p=hall[i],q=hall[(i+1)%n];if(!linnahall&&out(i)){wall(p,q,HIGH-.5,HIGH+.3,'hall',0x8d9194);const u=v=>[v[0]+(i===5&&v===p?0:-.35),v[1]+.42];wall(u(p),u(q),HIGH-.5,HIGH+1.75,'hall',0x3d4850);continue}
  if(i===1){wall(p,q,0,.7,'hall',0x4a5053);wall(p,q,.7,3.3,'valgusklaas',0x8fa3a8);wall(p,q,3.3,HIGH,'hall',0x6c7275);for(let y=BACK+2;y<412;y+=3)b.beam([p[0]+(q[0]-p[0])*(y-BACK)/(412-BACK)-.05,.6,y],[p[0]+(q[0]-p[0])*(y-BACK)/(412-BACK)-.05,3.4,y],.05,'hall',0x2f3436,4)}
  else{wall(p,q,0,1.1,'hall',0x5a6063);wall(p,q,1.1,HIGH,'hall',i===0?0x33383a:0xa7aaa8)}
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let d=0;d<l;d+=1.5)fixed(p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l)
 }
 // The floor on both sides of the lane, and the ceiling with its beams and rows of lamps.
 const side=(d,from,to)=>{const l=[];for(let s=from;s<=to;s+=3)l.push(...lane.at(s,d*(lane.halfAt(s)+.32)));return l}
 // The floor climbs with the lane towards the way out, so it lies on the ground, unlike the walls.
 const g=new Batch();g.flat([[...side(1,9,139),2057.4,429.3,2071,428.4,2084,412,2086,BACK]],F,'hall',3,0x9d9f9c);g.flat([[...side(-1,9,136),2046.4,424.6,2045,416,2053,408,2053,BACK]],F,'hall',3,0x85888a);g.finish(scene,{reach:420})
 b.flat([hall.flat()],HIGH,'hall',4,0x7d8284)
 for(let y=306.2;y<424;y+=8.4){const e=y<410?2053.2:2047,w=y<412?2084.4:2074;b.box((f,r)=>[f,y+r],e,w,HIGH-.42,HIGH,-.22,.22,'hall',0x6d7274)}
 for(const x of [2057.5,2064,2069.2,2078.6,2082])for(let y=310.2;y<(x>2077?408:420);y+=8.4)b.box((f,r)=>[x+r,y+f],-1.5,1.5,HIGH-.14,HIGH-.06,-.11,.11,'hallituli',0xfff6e2)
 for(let y=304;y<425;y+=26)hanging.push([y<415?2070:2064,HIGH-.1,-y,0])
 // Columns stand along both edges of the platforms, with a yellow band at the height of a bumper.
 for(let s=17.2;s<119;s+=8.4)for(const d of [1,-1]){const [x,y]=lane.at(s,d*(lane.halfAt(s)+(d>0?2.9:1.5)));if(!within(hall,x,y))continue;b.post(x,y,[[0,.3],[HIGH,.3]],'hall',0xc7c8c4,14);b.post(x,y,[[.5,.315],[1.1,.315]],'hall',0xd9a92c,14);fixed(x,y)}
 // Benches by the glass and the number of the platform over the kerb.
 for(let y=312;y<400;y+=11){const x=2084.6-(y-BACK)*.018;b.box((f,r)=>[x+r,y+f],-1.1,1.1,F+.38,F+.44,-.9,-.45,'hall',0x8a6a4a);for(const f of [-.9,.9])b.box((g,r)=>[x+r,y+f+g],-.04,.04,F,F+.38,-.85,-.5,'hall',0x2e3336)}
 b.finish(scene,{reach:420})
 return base
}
// The bus on its way down to the terminal, as in the photograph: it stands with its rear out of the gallery.
export const descending=()=>{if(!gallery||!way.dug)return null;const x=2093.4,y=281.95;return {line:'34',at:[x,y,Math.PI+.075,-way.depth(x),Math.atan(way.slope)]}}
// The glass of the gallery's east face, 20 panels by 3, with the name of the house on it; the photographed one is a blur.
const glazing=()=>canvas(2048,384,(c,w,h)=>{
 const r=rand(77),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fa6b6');g.addColorStop(.5,'#8098a9');g.addColorStop(1,'#73899a');c.fillStyle=g;c.fillRect(0,0,w,h)
 const X=i=>i*w/20,rows=[0,.305,.79,1]
 for(let i=0;i<20;i++)for(let j=0;j<3;j++){c.fillStyle=r()<.5?'rgba(255,255,255,'+r()*.07+')':'rgba(20,40,56,'+r()*.09+')';c.fillRect(X(i),rows[j]*h,w/20,(rows[j+1]-rows[j])*h)}
 // The house across the street is seen in the glass.
 c.fillStyle='rgba(112,104,92,.30)';c.beginPath();c.moveTo(X(10),h);c.lineTo(X(11.2),h*.62);c.lineTo(X(15),h*.36);c.lineTo(X(19.4),h*.3);c.lineTo(X(19.4),h);c.fill()
 for(let i=0;i<9;i++)for(let j=0;j<2;j++){c.fillStyle='rgba(44,52,58,.28)';c.fillRect(X(12.6+i*.74),h*(.56+j*.21),w*.011,h*.11)}
 // Windows of the shop by Kaubamaja.
 for(const i of [1.7,2.75]){c.fillStyle='#3b4952';c.fillRect(X(i),h*.31,w*.046,h*.47)}
 c.fillStyle='rgba(38,54,66,.55)';for(let i=0;i<=20;i++)c.fillRect(X(i)-1.5,0,3,h);for(const v of rows)c.fillRect(0,v*h-1.5,w,3)
 c.textAlign='center';c.textBaseline='alphabetic'
 for(const [t,u,wide,y,size] of [['viru',.706,.236,.615,150],['keskus',.7105,.113,.782,50]]){c.save();c.translate(u*w,y*h);c.font='800 '+size+'px Barlow, Arial';c.scale(wide*w/c.measureText(t).width,1);for(const [o,ink] of [[5,'#4c565d'],[3,'#6f787e'],[0,'#dfe2e2']]){c.fillStyle=ink;c.fillText(t,-o*.7,o*.8)}c.restore()}
})
const plate=()=>canvas(512,128,(c,w,h)=>{c.fillStyle='#e8ebec';c.fillRect(0,0,w,h);c.fillStyle='#d9481c';c.beginPath();c.arc(62,64,38,0,7);c.fill();c.fillStyle='#e8ebec';c.fillRect(48,38,9,52);c.strokeStyle='#e8ebec';c.lineWidth=9;c.beginPath();c.moveTo(82,40);c.lineTo(58,64);c.lineTo(82,88);c.stroke();c.fillStyle='#d9481c';c.font='700 62px Barlow, Arial';c.textBaseline='middle';c.fillText('kaubamaja',122,62,370)})
// Four signs on one picture: no entry, no higher than 3.6 m, pass on either side, and the plate about buses.
const tokens=()=>canvas(512,512,c=>{
 const disc=(x,y,r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 c.fillStyle='#8d9499';c.fillRect(0,0,512,512);disc(128,128,122,'#f4f4f2');disc(128,128,115,'#c4161c');c.fillStyle='#f4f4f2';c.fillRect(38,104,180,48)
 disc(384,128,122,'#c4161c');disc(384,128,94,'#f6f5f0');c.fillStyle='#16181a';c.font='700 88px Barlow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('3,6 m',384,132,168)
 disc(128,384,122,'#f4f4f2');disc(128,384,115,'#1454a4');c.strokeStyle=c.fillStyle='#f4f4f2';c.lineWidth=20;for(const s of [-1,1]){c.beginPath();c.moveTo(128+s*10,318);c.quadraticCurveTo(128+s*52,346,128+s*58,398);c.stroke();c.beginPath();c.moveTo(128+s*28,392);c.lineTo(128+s*90,392);c.lineTo(128+s*62,446);c.fill()}
 c.fillStyle='#f6f5f0';c.fillRect(256,256,256,256);c.strokeStyle='#16181a';c.lineWidth=6;c.strokeRect(264,264,240,240);c.fillStyle='#16181a';c.font='700 46px Barlow, Arial';c.fillText('Välja arvatud',384,312,220);c.fillText('liiniveok',384,366,220);c.fillRect(376,398,16,46);c.beginPath();c.moveTo(352,436);c.lineTo(416,436);c.lineTo(384,484);c.fill()})
// Below the gallery: panels, beams, lamps and round columns along the pavements, the dark way down to the terminal in the
// refuge, and what hangs and stands in front of it.
function passage(scene){
 const L=(name,map,glow)=>mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}),{name,userData:{glow}})
 L('viruklaas',glazing(),.14);L('virusilt',plate(),.6);L('virumargid',tokens(),.12)
 const b=new Batch(true),base=height(2075,280),[A,B,C,D]=gallery,at=way.under,GREY=0x8a9297,DARK=0x3d4850;b.rise=1+base
 const upright=(p,q,z0,z1,mat,ink,uv=[0,0,1,1])=>b.quad([p[0],z0,p[1]],[q[0],z0,q[1]],[q[0],z1,q[1]],[p[0],z1,p[1]],mat,uv,ink)
 const ground=(x,y)=>height(x,y)-base
 // The roof over the street, its edge on both sides, and the glass.
 b.flat([gallery.flat()],CLEAR-.06,'hall',4,0x6b7174)
 for(const [p,q,o] of [[A,D,-.12],[B,C,.12]]){upright([p[0]+o,p[1]],[q[0]+o,q[1]],CLEAR-.25,CLEAR+.05,'hall',DARK);upright([p[0]-o,p[1]],[q[0]-o,q[1]],CLEAR-.25,CLEAR,'hall',DARK)}
 upright([B[0]+.14,B[1]],[C[0]+.14,C[1]],CLEAR,17.72-base,'viruklaas',0xffffff)
 for(let i=1;i<6;i++)b.beam([at(i/6,0)[0],CLEAR-.2,at(i/6,0)[1]],[at(i/6,1)[0],CLEAR-.2,at(i/6,1)[1]],.2,'hall',0x5a6063,4)
 for(const u of [.08,.25,.42,.58,.75,.92])for(const v of [.12,.3,.7,.9]){const [x,y]=at(u,v);b.box((f,r)=>[x+f,y+r],-.8,.8,CLEAR-.14,CLEAR-.07,-.11,.11,'hallituli',0xfff6e2)}
 for(const v of [.3,.7])for(const u of [.25,.75]){const [x,y]=at(u,v);hanging.push([x,CLEAR-.1,-y,0])}
 for(const [v,from,n] of [[.155,.06,6],[.835,.06,6],[.962,.06,2]])for(let i=0;i<n;i++){const [x,y]=at(1-from-i*(1-2*from)/5,v),z=ground(x,y);b.post(x,y,[[z-.1,.27],[CLEAR,.27]],'hall',0xb4babd,18);b.post(x,y,[[z+.1,.29],[z+.9,.29]],'hall',0x9aa1a5,18);fixed(x,y)}
 // Piers where the walls that stay were cut.
 for(const [x,y,w] of [[2091.5,265.15,.3],[2089.35,295.35,.3],[2061.1,265.15,-.3],[2059.1,295.35,-.3]])b.box((f,r)=>[x+f,y+r],-.45+w*.3,.35+w*.3,ground(x,y)-.3,CLEAR,-.5,.5,'hall',0x8a8f90)
 // The lower roof before the windows of Kaubamaja, with its name.
 {const o=.45,[p,q,r,s]=[at(0,.01),at(1,.01),at(1,.205),at(0,.205)],e=v=>[v[0]+o,v[1]];b.flat([[p,e(q),e(r),s].flat()],4.85,'hall',4,0x747b7f);upright(s,e(r),4.85,CLEAR,'hall',0xa9b4bb);upright(e(q),e(r),4.85,CLEAR+.55,'hall',0xc3cdd3);b.flat([[q,e(q),e(r),r].flat()],CLEAR+.55,'hall',4,0x9aa3a8)
  const [m,n]=[at(1,.115),at(1,.198)].map(v=>[v[0]+o+.03,v[1]]);upright(m,n,5.02,6.0,'virusilt',0xffffff)}
 // The way down: its floor, its walls and the dark behind them.
 const S=way.south,N=way.north,street=height(...way.mouth[0])-base,far=6,run=[];for(let k=0;k<2;k++)for(let i=k?1:0;i<=far;i++){const t=i/far,m=(p,q)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],a=m(S[k],S[k+1]),c=m(N[k],N[k+1]);run.push({a,c,z:street+way.depth((a[0]+c[0])/2),in:k===1||i===far})}
 const mix=(ink,k)=>[16,8,0].reduce((o,s)=>o|Math.round((ink>>s&255)*k)<<s,0)
 for(let i=0;i+1<run.length;i++){const p=run[i],q=run[i+1],k=q.in?Math.max(.12,.55-.1*(i-far)):1
  b.quad([p.a[0],p.z,p.a[1]],[p.c[0],p.z,p.c[1]],[q.c[0],q.z,q.c[1]],[q.a[0],q.z,q.a[1]],'hall',[0,0,1,1],mix(0x5d5f60,k))
  for(const e of ['a','c']){const top=v=>v.in&&q.in?CLEAR:ground(...v[e])+.14;b.quad([p[e][0],p.z,p[e][1]],[q[e][0],q.z,q[e][1]],[q[e][0],top(q),q[e][1]],[p[e][0],top(p),p[e][1]],'hall',[0,0,1,1],mix(0x7d8386,k*(e==='a'?.8:1)))}}
 {const e=run[run.length-1];upright(e.a,e.c,e.z,CLEAR,'hall',0x060708)}
 // Its outer walls below the gallery, as far as the stairs, and the piers at its mouth.
 for(const [v,w] of [[way.LOW-.012,1],[way.HIGH+.012,-1]]){for(let i=0;i<5;i++)upright(at(i/5,v),at((i+1)/5,v),-.4,CLEAR,'hall',0x737b80);const [x,y]=at(1,v+w*.004);b.box((f,r)=>[x+f,y+r],-.35,.12,ground(x,y)-.1,CLEAR,-.27,.27,'hall',GREY)}
 // Low walls with a railing on both sides of the open part.
 for(const [l,o] of [[S,-.14],[N,.14]]){const n=6,P=t=>[l[0][0]+(l[1][0]-l[0][0])*t,l[0][1]+(l[1][1]-l[0][1])*t+o];for(let i=0;i<n;i++){const p=P(.12+.88*i/n),q=P(.12+.88*(i+1)/n),g=ground(...p)+.14,h=ground(...q)+.14;for(const d of [-.12,.12])b.quad([p[0],g,p[1]+d],[q[0],h,q[1]+d],[q[0],h+.32,q[1]+d],[p[0],g+.32,p[1]+d],'hall',[0,0,1,1],0x9c9f9e);b.quad([p[0],g+.32,p[1]-.12],[q[0],h+.32,q[1]-.12],[q[0],h+.32,q[1]+.12],[p[0],g+.32,p[1]+.12],'hall',[0,0,1,1],0xb0b3b1);b.beam([p[0],g+.3,p[1]],[p[0],g+1.05,p[1]],.025,'hall',0x596066,5);for(const z of [.7,1.05])b.beam([p[0],g+z,p[1]],[q[0],h+z,q[1]],.022,'hall',0x596066,5)
   if(!i)b.quad([p[0],g,p[1]-.12],[p[0],g,p[1]+.12],[p[0],g+.32,p[1]+.12],[p[0],g+.32,p[1]-.12],'hall',[0,0,1,1],0x9c9f9e)}}
 // A sign faces those who come from the east; `cell` is its place on the picture.
 const token=(x,y,z,size,i,j)=>{const n=20,u=[.25+i*.5,.75-j*.5],m=b.part('virumargid',x,y),o=m.p.length/3;for(const [f,ink] of [[.02,1],[-.02,.5]])for(let k=0;k<n;k++){const t=k/n*6.2832;m.p.push(x+f,z+Math.sin(t)*size,-(y+Math.cos(t)*size));m.uv.push(u[0]+Math.cos(t)*.236,u[1]+Math.sin(t)*.236);m.c.push(ink,ink,ink);m.r.push(b.rise)}
  for(const f of [0,n])for(let k=1;k+1<n;k++)m.i.push(...f?[o+f,o+f+k+1,o+f+k]:[o+f,o+f+k,o+f+k+1])}
 // Blue arrows on striped posts at the nose of the refuge on either side of the way down.
 for(const [x,y] of [[2106.7,280.1],[2106.8,286]]){const g=ground(x,y)+.14;for(let k=0;k<6;k++)b.post(x,y,[[g+k*.2,.09],[g+k*.2+.2,.09]],'hall',k%2?0xf0f1ef:0x1f5aa8,10);b.post(x,y,[[g+1.2,.03],[g+1.9,.03]],'hall',0x9aa1a5,8);token(x+.06,y,g+1.65,.32,0,1);fixed(x,y)}
 // The mast in the refuge: its long arm carries the signs for the way down and three small lights over it.
 {const x=2104.6,y=279.75,g=ground(x,y)+.14,H=g+7.3,INK=0x2c3236,arm=o=>[x+.02*o,y+o];b.post(x,y,[[g,.16],[g+.9,.16],[g+1,.11],[H+.15,.09]],'hall',INK,12);b.beam([...arm(-9.6)].toSpliced(1,0,H+.35),[...arm(0)].toSpliced(1,0,H),.055,'hall',INK,8);b.beam([...arm(0)].toSpliced(1,0,H),[...arm(5.4)].toSpliced(1,0,H),.055,'hall',INK,8);fixed(x,y)
  for(const [o,i] of [[2.55,0],[4.05,1]]){const [p,q]=arm(o);token(p+.1,q,H+.72,.32,i,0);const m=b.part('virumargid',p,q),k=m.p.length/3;for(const [r,z,u,v] of [[-.3,-.42,.5,0],[.3,-.42,1,0],[.3,.32,1,.5],[-.3,.32,.5,.5]]){m.p.push(p+.1,H+z,-(q+r));m.uv.push(u+(u<.75?.01:-.01),v+(v<.25?.01:-.01));m.c.push(1,1,1);m.r.push(b.rise)}m.i.push(k,k+1,k+2,k,k+2,k+3)}
  for(const o of [2,3.35,4.8]){const [p,q]=arm(o);b.beam([p,H,q],[p,H-1.7,q],.022,'hall',INK,5);b.box((f,r)=>[p+f,q+r],-.12,.12,H-2,H-1.7,-.3,.3,'hall',0x1b1f22)}
  // Lights for those who come the other way are seen from behind.
  for(const o of [-1.9,-4.6,-7.4]){const [p,q]=arm(o),z=H+.35*-o/9.6;b.box((f,r)=>[p+f,q+r],-.13,.13,z-.5,z+.5,-.17,.17,'hall',0x1b1f22)}}
 // The round mark on the stair tower of Kaubamaja. It is read from the south-west; from the street it is seen from behind.
 {const X=2075.2,Y=261.65,Z=29.3-base,R=1.7,a=-.63,ux=Math.cos(a),uy=Math.sin(a),INK=0x7f888d,P=(u,v,d)=>[X+ux*u-uy*d,Z+v,Y+uy*u+ux*d],n=28
  const bar=(l,close)=>{for(let i=0;i<l.length-(close?0:1);i++){const [p,q]=[l[i],l[(i+1)%l.length]];for(const [d,f] of [[-.2,-1],[.2,1]])b.quad(...(f>0?[P(p[0],p[1],d),P(q[0],q[1],d),P(q[2],q[3],d),P(p[2],p[3],d)]:[P(q[0],q[1],d),P(p[0],p[1],d),P(p[2],p[3],d),P(q[2],q[3],d)]),'hall',[0,0,1,1],INK);b.quad(P(p[0],p[1],-.2),P(q[0],q[1],-.2),P(q[0],q[1],.2),P(p[0],p[1],.2),'hall',[0,0,1,1],0x5d666b);b.quad(P(p[2],p[3],.2),P(q[2],q[3],.2),P(q[2],q[3],-.2),P(p[2],p[3],-.2),'hall',[0,0,1,1],0x5d666b)}}
  bar(Array.from({length:n},(_,i)=>{const t=i/n*6.2832,c=Math.cos(t),s=Math.sin(t);return [c*R,s*R,c*(R-.32),s*(R-.32)]}),true)
  const line=(u,v,p,q,w=.17)=>{const l=Math.hypot(p-u,q-v),x=-(q-v)/l*w,y=(p-u)/l*w;bar([[u+x,v+y,u-x,v-y],[p+x,q+y,p-x,q-y]])};line(-.5,-1.32,-.5,1.32);line(-.4,0,.85,1.12);line(-.4,0,.85,-1.12)
  b.post(X,Y,[[25.6-base,.11],[Z-R+.1,.11]],'hall',INK,10);b.box((f,r)=>[X+f,Y+r],-1.1,1.1,25.65-base,26.1-base,-.5,.5,'hall',0x6d767b)}
 b.finish(scene,{reach:700,cast:['hall']})
 // The crossing before it. Line 42 has its own there.
 if(town!=='42'){const g=new Batch(),P=(f,r)=>[2112.5-.085*(f-273)+r,.0127,f];for(let y=273.6;y<293;y+=1.1)g.quad(P(y,-1.6),P(y,1.6),P(y+.5,1.6),P(y+.5,-1.6),'paint',[0,0,.5,1]);g.finish(scene)}
}
// The canopy at the airport: a slab on round columns, the lane beside the rails, and an island with benches between it and the
// road of the buses. Measured off a photograph by the gauge of the rails; the spacing of the columns is a guess.
function shelter(scene){
 const base=height(4497,-1650),b=new Batch(true),g=new Batch(),CEIL=6.15,TOP=6.95,track=x=>-1652.9-(x-4470)*.0135,P=(x,o,h)=>[x,h,track(x)+o]
 const L=(name,p)=>mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...p}),{name})
 // Raw concrete from below: panels of 2.5 by 1.25 m, streaked, with the joints of the boards.
 const under=canvas(1024,1024,(c,w,h)=>{const r=rand(131);c.fillStyle='#a9a096';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<2;i++){c.fillStyle=r()<.5?'rgba(80,70,62,'+r()*.09+')':'rgba(222,212,198,'+r()*.1+')';c.fillRect(i*512,j*256,512,256)}for(let i=0;i<46;i++){const x=r()*w,y=r()*h,q=40+r()*150,g=c.createRadialGradient(0,0,0,0,0,q);g.addColorStop(0,r()<.55?'rgba(76,66,58,.17)':'rgba(232,224,212,.15)');g.addColorStop(1,'rgba(150,140,130,0)');c.save();c.translate(x,y);c.scale(1.6,.6);c.fillStyle=g;c.fillRect(-q,-q,2*q,2*q);c.restore()}for(let i=0;i<9000;i++){c.fillStyle=r()<.5?'rgba(60,52,46,.10)':'rgba(236,228,216,.09)';c.fillRect(r()*w,r()*h,1+r()*5,1+r()*2)}c.fillStyle='rgba(52,46,42,.75)';for(let j=0;j<4;j++)c.fillRect(0,j*256,w,3);for(const x of [0,512])c.fillRect(x,0,3,h)})
 L('lagi',{map:under,emissive:0xffffff,emissiveMap:under,emissiveIntensity:.16});L('ylekaik',{map:crossingFace(),emissive:0x222222}).userData.glow=.12
 b.rise=1+base
 const ring=canopy.flat();b.flat([ring],CEIL,'lagi',5);b.flat([ring],TOP,'beton',4,0x8e9295)
 canopy.forEach((p,i)=>{const q=canopy[(i+1)%canopy.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);b.quad([p[0],CEIL,p[1]],[q[0],CEIL,q[1]],[q[0],TOP,q[1]],[p[0],TOP,p[1]],'beton',[0,0,l/3,1],0xb7b2a8)})
 for(let x=4481.3;x<4523;x+=10)b.quad([x-.12,TOP+.03,-1657],[x+.12,TOP+.03,-1657],[x+.12,TOP+.03,-1641.6],[x-.12,TOP+.03,-1641.6],'beton',[0,0,1,1],0x5c6063)
 const pillar=(x,y)=>{b.post(x,y,[[-.3,.27],[CEIL,.27]],'hall',0xcfd1cf,18);b.post(x,y,[[4.35,.27],[4.35,.36],[4.43,.36],[4.43,.27]],'hall',0x8d9294,18);b.post(x,y,[[5.6,.27],[5.6,.31],[5.85,.31],[5.85,.27]],'hall',0x8d9294,18);fixed(x,y)}
 for(let i=0;i<10;i++){const x=4475.5+i*5;pillar(x,track(x)+4.5);if(i%2===0)pillar(x+1,-1642.1)
  // The wire hangs from a rope between a column and the wall of the building.
  if(i%2===0){const w=-1657.5;b.beam([x,5.74,track(x)+4.4],[x,5.74,w],.011,'hall',0x24282a,3);b.beam([x,5.74,track(x)-1.1],[x,5.74,track(x)-.8],.035,'hall',0x3a2f2a,6);b.beam([x,5.74,track(x)+.8],[x,5.74,track(x)+1.1],.035,'hall',0x3a2f2a,6);b.beam([x,5.74,track(x)],[x,5.56,track(x)],.012,'hall',0x24282a,3)}
  for(const o of [-2.9,2.6,7.4])if(i%2)b.quad([x-.9,CEIL-.03,track(x)+o-.1],[x+.9,CEIL-.03,track(x)+o-.1],[x+.9,CEIL-.03,track(x)+o+.1],[x-.9,CEIL-.03,track(x)+o+.1],'hallituli',[0,0,1,1],0xfff6e2)}
 for(const x of [4478,4494,4510])hanging.push([x,CEIL-.1,-(track(x)+1.5),0])
 // Benches back to back with the road, and the signs of the crossing at the end of the island.
 for(const x of [4483,4486.2,4498,4501.2,4513]){const at=(f,r)=>[x+f,track(x)+4.95+r];b.box(at,-1.2,1.2,.3+.38,.3+.46,-.28,.24,'hall',0x7b5b3e);b.box(at,-1.2,1.2,.3+.5,.3+.92,.24,.3,'hall',0x7b5b3e);for(const f of [-1.25,1.17])b.box(at,f,f+.08,.25,.3+.95,-.32,.34,'hall',0x1e454b)}
 for(const [x,o] of [[4476.8,3.95],[4478.2,5]]){const y=track(x)+o;b.post(x,y,[[.2,.03],[2.95,.03]],'hall',0x9aa1a5,8);for(const [d,u,v] of [[-.04,1,0],[.04,0,1]])b.quad([x+d,2.25,y+.33],[x+d,2.25,y-.33],[x+d,2.91,y-.33],[x+d,2.91,y+.33],'ylekaik',[u,0,v,1])}
 b.finish(scene,{reach:700,cast:['beton','hall']})
 // The ground: the lane as dark as the track, and the island with its kerb.
 const strip=(x0,x1,o0,o1,h0,h1,mat,U,V,ink=0xffffff)=>{for(let x=x0;x<x1;x+=3){const e=Math.min(x1,x+3),f=o=>typeof o==='function'?o:()=>o,q=f(o0),p=f(o1);g.quad(P(x,q(x),h0),P(e,q(e),h0),P(e,p(e),h1),P(x,p(x),h1),mat,mat==='punakivi'?[0,x/1.6,(p(x)-q(x))/1.6,e/1.6]:[q(x)/U,x/V,p(x)/U,e/V],ink)}}
 const W=4474,E=4523,road=x=>-1647.62-track(x)
 strip(W,E,1.38,3.62,.156,.156,'tumeplaat',3.2,6);for(const [x0,x1] of [[4463.5,W],[E,4529]])strip(x0,x1,1.38,road,.156,.156,'tumeplaat',3.2,6)
 strip(W,E,3.6,3.6,.1,.3,'graniit',1,1,0x8a8988);strip(W,E,3.6,3.8,.3,.3,'graniit',.2,1,0x9b9a98);strip(W,E,3.8,x=>road(x)-.2,.3,.3,'punakivi',1,1);strip(W,E,x=>road(x)-.2,road,.3,.3,'graniit',.2,1,0x9b9a98);strip(W,E,road,road,.3,0,'graniit',1,1,0x8a8988)
 for(const x of [W,E]){const q=[P(x,3.6,.1),P(x,road(x),.1),P(x,road(x),.3),P(x,3.6,.3)];g.quad(...(x===E?q:q.reverse()),'graniit',[0,0,1,2],0x8a8988)}
 g.finish(scene)
}
