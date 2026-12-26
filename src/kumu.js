// Kumu, the art museum of 2006 in the slope between Kadriorg and Laagna street: a crescent of green copper, glass and pale
// dolomite, its round court behind a long curved wall, and the skylights of the exhibition hall that stand in the lawn.
// Plan and heights from the city's model and the aerial photo; the map takes the skylights for cottages, which they are not.
import {height} from './relief.js'
import {part,pairs,walls,shade} from './majad.js'
import {Site,frame,flat,clock,globe} from './kohaabi.js'
const COPPER=0xa6dccc,GLASS=0x9fd6d2,DARK=0x2b3234
const ring=pairs([4287.1,373.7,4293.2,376.2,4357.4,330.3,4357.1,323.8,4344.9,325.3,4331.4,329.4,4319.6,335.3,4304.7,346.8,4296.3,356.8,4291.1,364.9]),body=pairs([4287.7,397.2,4303.6,384.8,4372.7,331,4364.1,330.1,4352.6,330.5,4344,332.1,4329.8,337.1,4315.8,345.7,4306.3,354.5,4297.9,365.8,4291.8,378.7,4289.6,386.1])
const court=[[4357.1,323.8],[4369,324],[4380,326],[4391,329.6],[4402,335],[4412,342],[4420,349.5],[4427,359],[4432.5,370],[4436.5,381],[4439.5,392],[4440,403]],west=[[4286,430],[4282.6,412],[4282.4,396],[4284.4,384],[4287.1,373.7]]
const lights=pairs([4313.4,327,4320.6,323,4328,320,4335.4,317.4,4343,315,4350.8,314,4358.4,313,4366.4,313,4374,314,4381.8,315.2,4389.6,317.6,4396.8,320.4,4404,323.6,4411,327.6])
const rows=[[4326,404,4348.4,387],[4321.6,397.6,4343.6,380.4],[4316.8,391.6,4338.8,374.4],[4311.6,386,4334,369],[4333,411,4355,394]]
// A skylight: white tin on the sunny side, glass towards the north. `a` the way the ridge runs.
const lantern=(b,x,y,a,l,w,h)=>{const at=frame(x,y,a),P=(f,r,z)=>{const [e,n]=at(f,r);return [e,z,n]},L=l/2,W=w/2,q=(...v)=>b.quad(...v);
 q(P(-L,W,-.4),P(L,W,-.4),P(L,W,.5),P(-L,W,.5),'eri',flat(),0xd9dcdb);q(P(-L,W,.5),P(L,W,.5),P(L,-W*.1,h),P(-L,-W*.1,h),'eri',part('plekk'),0xf2f4f3)
 q(P(L,-W,-.4),P(-L,-W,-.4),P(-L,-W,.35),P(L,-W,.35),'eri',flat(),0x9aa0a0);q(P(L,-W,.35),P(-L,-W,.35),P(-L,-W*.1,h),P(L,-W*.1,h),'eri',part('pikk',0,l>9?.98:.5,0,1,2),0x9db4bd)
 for(const s of [-1,1]){q(P(s*L,-W,-.4),P(s*L,W,-.4),P(s*L,W,.5),P(s*L,-W,.35),'eri',flat(),0xcfd3d2);q(P(s*L,-W,.35),P(s*L,W,.5),P(s*L,-W*.1,h),P(s*L,-W*.1,h),'eri',flat(),0xcfd3d2)}}
export const museum={name:'kumu',at:[4360,330],far:430,
 gone:[[[4283,404],[4283,366],[4300,342],[4308,318],[4340,306],[4378,305],[4392,272],[4438,272],[4440,298],[4420,333],[4381,334],[4354,358],[4364,394],[4336,418],[4310,391],[4291,402]]],
 *build(){
  const b=new Site(4350,300,null,91),z0=b.base,D=42.1-z0,low=25.8-42.1,g=[];b.level();b.rise+=D
  // The outer ring: a foot of dolomite, over it a band of dark glass, a roof of glass.
  for(const f of walls(clock(ring))){const out=f.l<40;b.wall(f,f.p[0]<4310?-14:-2.5,2.3,'paas',0xffffff);if(!out)continue
   const n=Math.max(1,Math.round(f.l/2.6));for(let i=0;i<n;i++)b.face(f,f.l*i/n,f.l*(i+1)/n,2.3,5.9,-.06,'klaas',0x8fa9ac,part('klaas',0,1,0,1,i%4?0:2));b.block(f,-.05,f.l+.05,2.15,2.4,.1,DARK);b.block(f,-.05,f.l+.05,5.85,6.15,.12,0x6f9c90)}
  b.lid(clock(ring),6.05,0x3c5360)
  yield
  // The crescent itself, over it: copper laid in courses, with long panes; the roof climbs towards the court.
  const chord=(x,y)=>((x-4287.7)*.6143+(y-397.2)*.789),top=(x,y)=>9.7+Math.max(-1.9,chord(x,y)*.075)
  for(const f of walls(clock(body))){
   const T=(p)=>top(...p),north=f.l>18,z=u=>T(f.p)+(T(f.q)-T(f.p))*u/f.l
   if(!north){b.gable(f,0,f.l,5.9,u=>z(u)-.2,[],'paas',COPPER);if(f.l>8&&f.p[0]<4364)b.face(f,.3,f.l-.3,6.3,7.9,.05,'pikk',GLASS,part('pikk',0,1,0,1,f.p[0]%3<1?2:0));b.gable(f,0,f.l,low,()=>5.95,[],'paas',f.p[0]>4350||f.p[0]<4295?COPPER:0xffffff);}
   else{ // Towards the court: seven panes of milky green glass between black posts, copper at both ends, dark beneath.
    const n=Math.round(f.l/9.4),w=f.l/n;for(let i=0;i<n;i++){const end=f.l>60&&(i===0||i===n-1),a=i*w,c=a+w;b.wall(f,low-1,low+3.4,'klaas',0x59666a,[],a,c);if(end)b.wall(f,low+3.4,z(a)-.2,'paas',COPPER,[],a,c);else for(let k=0;k<4;k++){const h=(z(a)-.2-low-3.4)/4;b.face(f,a+.25,c-.25,low+3.4+k*h,low+3.4+(k+1)*h,.02,'krohv',shade(0x9fd2cc,1-.05*k),part('krohv',.1,.9,.1,.9))}b.block(f,a-.22,a+.22,low,z(a)-.1,.3,DARK)}}
   b.quad(f(0,z(0)-.25,.15),f(f.l,z(f.l)-.25,.15),f(f.l,z(f.l),.15),f(0,z(0),.15),'eri',part('plekk'),0x7db3a2)
  }
  {const e=b.part('eri'),s=e.p.length,q=clock(body);b.lid(q,0,0xb9beba);for(let i=s;i<e.p.length;i+=3)e.p[i+1]=top(e.p[i],-e.p[i+2])}
  yield
  // Walls of dolomite round the court, a grey coping on them; on the side of the lawn they are no higher than a parapet.
  for(const [l,h] of [[court,1.35],[west,-3]])for(let i=0;i+1<l.length;i++){const [f]=walls([l[i+1],l[i]]);for(const [w,k] of [[f,0],[walls([l[i],l[i+1]])[0],-.7]]){const M=[(w.p[0]+w.q[0])/2,(w.p[1]+w.q[1])/2];b.wall(w,Math.min(low,height(...M)-42.1-.5),h,'paas',0xffffff,[],0,w.l,k?.35:.35)}b.block(f,-.1,f.l+.1,h,h+.14,.45,0xc9c6bd,'krohv',-.45)}
  b.loose()
  for(const [x,y] of lights)lantern(b,x,y,Math.atan2(x-4362,-(y-404)),4.9,6.2,2.5)
  for(const [x,y,u,v] of rows)lantern(b,(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),Math.hypot(u-x,v-y),3.8,1.9)
  // The low glass roof in the lawn by the street, how high is not known: kept low.
  {const q=clock(pairs([4396.6,292.6,4432.4,290.4,4431.6,278.6,4396,280.4]));for(const f of walls(q)){b.wall(f,-1,.9,'betoon',0xbfc4c4);b.block(f,-.1,f.l+.1,.9,1.05,.12,0x8e9799)}
   const [A,B,C,E]=q,m=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];for(let i=0;i<12;i++)for(let j=0;j<4;j++){const P=(u,v)=>{const s=m(m(A,B,u),m(E,C,u),v);return [s[0],1+(.5-Math.abs(v-.5))*.9,s[1]]};b.quad(P(i/12,j/4),P((i+1)/12,j/4),P((i+1)/12,(j+1)/4),P(i/12,(j+1)/4),'eri',part('klaas',0,1,0,.66,i%5===1&&j%2?2:0),0xb9ccd0)}}
  for(const [x,y] of [[4384,300],[4408,312],[4425,326]])globe(b,x,y,3.4,0x5d6669)
  g.push(b.finished({reach:800}));return g}}
