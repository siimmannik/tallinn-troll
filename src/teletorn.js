// The forecourt of the TV tower (the tower itself is in pirita.js): the wedge of concrete that climbs from the lawn to the
// first floor, the way in under glass beside it, the round café and a climbing frame. Plan from OpenStreetMap and the aerial
// photo, the wall with the name after a photograph; the framing of the glass is a guess.
import {height} from './relief.js'
import {rand} from './mesh.js'
import {side,part,shade} from './majad.js'
import {Site,flat,plates,bench,globe} from './kohaabi.js'
const CON=0xb5b6b1,DECK=0xb8c6c2,STEEL=0x8f999c,GLASS=0xbfdcd8
const NW=[9466.6,4358.9],NE=[9493.1,4364.9],SE=[9500.4,4283],SW=[9492.1,4288]
export const forecourt={name:'teletorn',at:[9485,4330],far:420,
 gone:[Array.from({length:12},(_,i)=>[9475.6+Math.cos(i*.5236)*8,4287+Math.sin(i*.5236)*8])],bare:[[[9462,4364],[9500,4372],[9507,4280],[9484,4279]]],
 *build(){
  const b=new Site(9480,4362,null,314),z0=b.base,R=rand(314),lo=[height(...NW),height(...NE)].map(v=>v-z0+.06),hi=29.3-z0
  // The wedge: from nothing at the lawn to five metres at the tower; its walls stand a little above it.
  const n=16,mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],W=t=>mix(NW,SW,t),E=t=>mix(NE,SE,t),up=(k,t)=>lo[k]+(hi-lo[k])*t
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){const p=(t,u)=>{const [x,y]=mix(W(t),E(t),u);return [x,up(0,t)*(1-u)+up(1,t)*u,y]};b.quad(p((i+1)/n,j/6),p((i+1)/n,(j+1)/6),p(i/n,(j+1)/6),p(i/n,j/6),'eri',flat(),shade(DECK,(i+j)%2?1:.98))}
  for(const [k,A] of [[0,W],[1,E]]){const s=k?1:-1;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,[p,q]=[A(t),A(u)],g=z=>Math.min(height(...p),height(...q))-z0-.4,out=(c,d,z)=>[c[0]+s*d,z,c[1]],tone=shade(CON,.95+R()*.08)
   b.quad(out(p,.35,g()),out(q,.35,g()),out(q,.35,up(k,u)+1),out(p,.35,up(k,t)+1),'eri',part('betoon'),tone);b.quad(out(p,0,up(k,t)-.2),out(q,0,up(k,u)-.2),out(q,0,up(k,u)+1),out(p,0,up(k,t)+1),'eri',part('betoon'),tone);{const l=[out(p,0,up(k,t)+1),out(q,0,up(k,u)+1),out(q,.35,up(k,u)+1),out(p,.35,up(k,t)+1)];b.quad(...k?l:l.reverse(),'eri',flat(),0xc7c8c3)}}
   b.quad(...[[A(0),0,-1],[A(0),.35,-1],[A(0),.35,up(k,0)+1],[A(0),0,up(k,0)+1]].map(([c,d,z])=>[c[0]+s*d,z,c[1]]),'eri',flat(),CON)}
  // The landing joins the ledge that runs round the foot of the tower.
  b.quad([9500.4,hi,4280],[9500.4,hi,4284],[9492.1,hi,4288],[9487,hi,4283],'eri',flat(),DECK);b.quad([9500.4,hi,4280],[9508.8,hi,4280],[9510.7,hi,4284.7],[9500.4,hi,4284],'eri',flat(),DECK)
  const rail=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.ceil(l/1.4);for(let i=0;i<=m;i++){const [x,y]=mix(p,q,i/m);b.rod([x,hi-.5,y],[x,hi+1.05,y],.025,STEEL,4)}for(const h of [.35,.7,1.05])b.rod([p[0],hi+h,p[1]],[q[0],hi+h,q[1]],.02,STEEL,4)}
  for(const [p,q] of [[[9500.8,4284],[9510.7,4284.7]],[[9487,4283],[9491.8,4288]]]){rail(p,q);b.quad([p[0],hi-1,p[1]],[q[0],hi-1,q[1]],[q[0],hi,q[1]],[p[0],hi,p[1]],'eri',part('betoon'),CON)}
  // The name in metal letters on the wall towards the road.
  const [small,big]=plates('teletornikiri',[{t:'TALLINNA',ink:'#465049',font:'600 92px Arial',w:600,h:104},{t:'TELETORN',ink:'#465049',font:'700 100px Arial',w:640,h:112}],{glow:.12}),f=side(W(0),W(1)),c=f.l*.72
  for(const [uv,a,w,z,h] of [[small,-.6,4.4,2.75,.76],[big,0,7.2,1.35,1.26]])b.quad(f(c+a-w/2,z,.4),f(c+a+w/2,z,.4),f(c+a+w/2,z+h,.4),f(c+a-w/2,z+h,.4),'teletornikiri',uv,0xffffff)
  yield
  // The way in along the east wall, under a roof of glass that keeps the winter's icicles off the visitors.
  {const m=22,p=(i,d)=>{const [x,y]=E(i/m);return [x+1+d,y]},g=height(9500,4330)-z0;for(let i=0;i<m;i++){const [a,b1]=[p(i,0),p(i+1,0)],[d,e]=[p(i,3.4),p(i+1,3.4)];b.quad([a[0],g+3.1,a[1]],[b1[0],g+3.1,b1[1]],[e[0],g+2.8,e[1]],[d[0],g+2.8,d[1]],'eri',part('klaas',0,1,0,1,2),GLASS);b.rod([d[0],g-.5,d[1]],[d[0],g+2.8,d[1]],.05,STEEL,5);b.rod([a[0],g+3.12,a[1]],[d[0],g+2.82,d[1]],.045,STEEL,4)
   const G=(x,y)=>height(x,y)-z0+.07;b.quad([b1[0],G(...b1),b1[1]],[e[0],G(...e),e[1]],[d[0],G(...d),d[1]],[a[0],G(...a),a[1]],'eri',flat(),0xb9b2a3)}}
  // The café in a dome, as its name Kuppel says.
  {const x=9475.6,y=4287,r=6,h=4.3,g=height(x,y)-z0,m=18,k=5,q=(j,i)=>{const a=j/m*6.2832,e=i/k*1.5708;return [x+Math.cos(a)*r*Math.cos(e),g+.35+h*Math.sin(e),y+Math.sin(a)*r*Math.cos(e)]}
   b.turned(x,y,[[g-.5,r+.15],[g+.35,r+.15],[g+.37,0]],0xc9cac6,m);for(let i=0;i<k;i++)for(let j=0;j<m;j++){b.quad(q(j,i),q(j+1,i),q(j+1,i+1),q(j,i+1),'eri',part('klaas',0,1,0,1,i<2?1:2),GLASS);if(i<k-1)b.rod(q(j,i),q(j,i+1),.05,0xe4e8e8,4);b.rod(q(j,i),q(j+1,i),.045,0xe4e8e8,4)}}
  // Lamps and benches along the paths.
  b.loose()
  for(const [x,y] of [[9460,4425],[9462,4398],[9463,4352],[9470,4330],[9480,4304],[9509,4300],[9508,4345]])globe(b,x,y,3.8,0x596265)
  for(const [x,y,a] of [[9464,4408,.25],[9469,4378,-1.4],[9466,4340,2.8],[9441,4306,1.2]])bench(b,x,y,a,0x9a6b43)
  // The climbing dome that stands in the blue round.
  {const x=9447.5,y=4314;b.stand(x,y);for(let j=0;j<8;j++){const p=(j,e)=>[x+Math.cos(j*.7854)*2.4*Math.cos(e),.05+1.9*Math.sin(e),y+Math.sin(j*.7854)*2.4*Math.cos(e)];for(const e of [0,.55,1.05])b.rod(p(j,e),p(j,Math.min(1.5,e+.52)),.035,0xb4402f,4),b.rod(p(j,e),p(j+1,e),.03,0xb4402f,4)}}
  return [b.finished({reach:700})]}}
