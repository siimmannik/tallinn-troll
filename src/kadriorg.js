// Kadriorg, at the end of lines 1 and 3: the houses by the terminus, the pavilion and the Swan pond, the canal of the lower
// garden, and up the avenue the palace of 1718 with its guardhouses and flower garden. Plans from OpenStreetMap and the
// aerial photo, looks from photographs. The colours of the little pavilion are a guess; its shape is not.
import * as T from 'three'
import {canvas,rand} from './mesh.js'
import {height} from './relief.js'
import {lite} from './lite.js'
import {part,shade,side,pairs,walls} from './majad.js'
import {Site,flag,EST,frame,flat,stuff,balusters,clock,grow,globe,bench} from './kohaabi.js'
const RED=0xb4452e,CREAM=0xe8d2a4,WHITE=0xf3f0e8,GREEN=0x63a088,PANE=0xc3d0d8,STONE=0xc9c0ab
const palace=pairs([4026.4,634,4033.2,631.7,4034.8,636.3,4046.4,632.3,4041.6,618.1,4046.2,616.6,4040.4,599.7,4036.2,601.2,4031.5,587.4,4018.5,591.8,4019.8,595.6,4013.9,597.6])
const guards=[pairs([4063.1,669.3,4041.9,676.2,4040.4,671.7,4043.2,670.8,4041.8,666.5,4055.1,662.2,4056.3,665.9,4061.4,664.2]),pairs([4020.2,548,4021.8,552.7,4016.5,554.5,4017.8,558.3,4005.2,562.6,4003.8,558.4,4000.3,559.6,3998.8,555.4])]
const folly=pairs([3733,648.2,3736.4,656.4,3745.4,652.7,3742,644.5]),w27=pairs([3626.3,656.8,3659.7,656.1,3660.6,666.4,3627.4,669.6]),w29=pairs([3698.2,651.7,3698.3,664.4,3692,664.8,3692.4,667.8,3669.3,670.4,3668.9,654.3])
const w20=pairs([3679.2,598.4,3690,620,3678.5,625.8,3670.9,610.8,3660.6,615.9,3660.4,617.3,3659.7,618.4,3658,618.8,3656.9,618.5,3656.2,617.3,3650.6,606.3,3669.1,597.3,3671.5,602.2,3674.6,600.7])
const pond=pairs([3750.2,609.3,3799.6,592.2,3765.6,500.6,3715.8,518.4])
const canal=pairs([3776.5,638.6,3768.6,643,3764.1,646.7,3759.7,651.9,3756.3,657.3,3753.6,662.6,3750.9,669.5,3749,677.2,3748.5,684.4,3749,692.1,3750,699.3,3751.3,705.9,3754.5,713.4,3758.5,720.8,3762.3,726.4,3767.7,732.9,3772.7,736.9,3778.6,740.8,3785.5,744.8,3794.9,747.5,3802.7,748,3809.5,747.8,3813.8,747.2,3821.5,744.9,3824.9,755.2,3881.1,736.2,3931.2,719.1,3980.6,702.3,4024.7,687.4])
const trim={trim:[.17,WHITE],deep:.2,jamb:WHITE,ink:PANE},row=(a,c,n,w,z,h,t='aken',o=trim)=>Array.from({length:n},(_,i)=>{const m=a+(i+.5)*(c-a)/n;return [m-w/2,m+w/2,z,z+h,t,o]})
// ---- The palace, in metres along its west front from the south (v) and back from it (w).
const place=(v,w)=>[4013.9+v*.3247+w*.9458,597.6+v*.9458-w*.3247],P=(v,z,w)=>{const [x,y]=place(v,w);return [x,z,y]},S=(v,w,V,W)=>side(place(v,w),place(V,W))
const arch=(b,f,m,w,z0,z1,out,ink)=>{ // an opening with a round head
 b.face(f,m-w,m+w,z0,z1,out,'klaas',ink,part('klaas',0,1,0,.62,2));const n=8;for(let i=0;i<n;i+=2){const q=k=>f(m-Math.cos(k/n*Math.PI)*w,z1+Math.sin(k/n*Math.PI)*w,out);b.quad(f(m,z1,out),q(i+2),q(i+1),q(i),'eri',part('klaas',.4,.6,.7,.9,2),ink)}
 for(let i=0;i<n;i++){const q=(k,r)=>f(m-Math.cos(k/n*Math.PI)*r,z1+Math.sin(k/n*Math.PI)*r,out+.12);b.quad(q(i,w),q(i+1,w),q(i+1,w+.3),q(i,w+.3),'eri',flat(),WHITE)}for(const s of [-1,1])b.block(f,Math.min(m+s*w,m+s*(w+.3)),Math.max(m+s*w,m+s*(w+.3)),z0,z1,out+.12,WHITE,'krohv',out)}
const giant=(b,f,u,z0,z1,w=.55)=>{b.block(f,u-w,u+w,z0,z1,.2,WHITE);b.block(f,u-w-.12,u+w+.12,z0,z0+.45,.3,WHITE);b.block(f,u-w-.16,u+w+.16,z1-.7,z1,.34,WHITE)}
const crown=(b,f,z)=>{b.block(f,-.25,f.l+.25,z,z+.5,.3,WHITE);b.block(f,-.45,f.l+.45,z+.5,z+.72,.6,WHITE);b.block(f,-.5,f.l+.5,z+.72,z+.8,.64,GREEN)}
function castle(b,deck){
 const top=12.2,main=3.9
 // Volumes: the west body of three storeys, and behind it the garden side with a wing at each end.
 const west=S(38.5,0,0,0),SW=S(0,0,0,6.2),NW=S(38.5,6.8,38.5,0),s1=S(0,6.2,-4,6.2),s2=S(-4,6.2,-4,19.9),n1=S(43.4,7,38.5,7),n2=S(43.4,19.6,43.4,7),eS=S(-4,19.9,10.6,19.9),eN=S(28.5,19.6,43.4,19.6),eM=S(10.6,24.4,28.5,24.4),mS=S(10.6,19.9,10.6,24.4),mN=S(28.5,24.4,28.5,19.6),back=S(10.6,19.7,28.5,19.7)
 const low=(f,h)=>{b.wall(f,-3,main,'krohv',RED,h);b.block(f,-.1,f.l+.1,-3,.35,.16,0xbdb5a5);b.block(f,-.15,f.l+.15,main-.32,main,.24,WHITE)}
 const high=(f,ink,h)=>b.wall(f,main,top,'krohv',ink,h)
 // West front: four windows, the middle with its portal, four windows.
 const A=[.4,13.1],B=[25.4,38.1],up=(a,c,n)=>[...row(a,c,n,1.25,main+1.15,2.35),...row(a,c,n,1.25,main+5.35,1.95)]
 low(west,[...row(...A,4,1.2,.75,2),...row(...B,4,1.2,.75,2),...[15,23.5].map(m=>[m-.6,m+.6,.4,2.7,'aken',trim])])
 b.wall(west,main,top,'krohv',CREAM,up(...A,4),0,13.4);b.wall(west,main,top,'krohv',CREAM,up(...B,4),25.1,38.5)
 b.wall(west,main,top,'krohv',RED,[...row(14,16.9,1,1.25,main+1.15,2.35),...row(21.6,24.5,1,1.25,main+1.15,2.35),...row(14,16.9,1,1.25,main+5.35,1.95),...row(21.6,24.5,1,1.25,main+5.35,1.95)],13.4,25.1)
 for(const [a,c] of [A,B])for(let i=0;i<4;i++){const m=a+(i+.5)*(c-a)/4;b.block(west,m-.95,m+.95,main+3.72,main+3.95,.26,WHITE);b.block(west,m-.6,m+.6,main+3.95,main+4.15,.2,WHITE);b.block(west,m-.2,m+.2,main+3.55,main+3.95,.3,0xd9a628);b.block(west,m-.8,m+.8,main+4.6,main+5.1,.05,RED)}
 for(const u of [.55,6.75,12.9,25.6,31.75,37.95])giant(b,west,u,main,top);for(const u of [14,17.3,21.2,24.5])giant(b,west,u,main,top,.38)
 arch(b,west,19.25,1.05,main+.5,main+2.9,.03,PANE)
 {const n=12,q=(i,r)=>west(19.25+Math.cos(i/n*6.2832)*r*.8,main+6.4+Math.sin(i/n*6.2832)*r,.05);for(let i=0;i<n;i++){b.quad(q(i,1.15),q(i+1,1.15),q(i+1,1.4),q(i,1.4),'eri',flat(),WHITE)}for(let i=0;i<n;i+=2)b.quad(west(19.25,main+6.4,.04),q(i,1.15),q(i+1,1.15),q(i+2,1.15),'eri',part('klaas',.4,.6,.7,.9),PANE)}
 // Portal: a balcony on columns before three doors.
 b.block(west,14.2,24.3,main-.45,main,2.6,WHITE);balusters(b,west,14.3,24.2,main,{o:2.4,every:3.3});for(const u of [14.35,24.15])balusters(b,side(west(u,0,0).filter((_,i)=>i!==1),west(u,0,2.4).filter((_,i)=>i!==1)),0,2.3,main,{every:2.3})
 for(const u of [14.7,17.7,20.8,23.8]){const [x,,y]=west(u,0,2.2);b.turned(x,y,[[0,.34],[.2,.34],[.22,.26],[main-.75,.22],[main-.6,.32],[main-.45,.32]],WHITE,8)}
 for(const u of [17.6,19.25,20.9])b.face(west,u-.65,u+.65,.1,2.9,.06,'klaas',PANE,part('klaas',0,1,0,1,1));b.block(west,14,24.5,-.4,.12,3.2,STONE,'betoon')
 // The gable with its scrolls and the crowned arms on top, white along the edge.
 {const m=19.25,z=x=>{const d=Math.abs(x-m);return top+.75+(d<1.6?3.5:d<2.7?3.5-1.5*Math.sin((d-1.6)/1.1*1.57):d<4.4?2-1.0*(1-Math.cos((d-2.7)/1.7*1.57)):d<5.7?1:.02)},X=[-5.85,-5.7,-4.4,-3.5,-2.7,-2.3,-1.9,-1.6,0,1.6,1.9,2.3,2.7,3.5,4.4,5.7,5.85].map(v=>v+m)
  b.gable(west,X[0],X.at(-1),top+.7,z,X,'krohv',RED);for(let i=0;i+1<X.length;i++)b.rod(west(X[i],z(X[i])+.06,-.05),west(X[i+1],z(X[i+1])+.06,-.05),.17,WHITE,4)
  const [x,,y]=west(m,0,-.1);b.turned(x,y,[[top+4.2,.5],[top+4.5,.35],[top+5,.62],[top+5.5,.45],[top+5.8,.2],[top+6.1,.24],[top+6.3,.02]],WHITE,7)}
 const plain=(f,n)=>{low(f,n?row(0,f.l,n,1.2,.75,2):[]);high(f,CREAM,n?[...row(0,f.l,n,1.25,main+1.15,2.35),...row(0,f.l,n,1.25,main+5.35,1.95)]:[]);for(const u of [.55,f.l-.55])giant(b,f,u,main,top,.45)}
 plain(SW,1);plain(NW,1);plain(s1,0);plain(n1,0);plain(s2,4);plain(n2,4)
 // Garden side: its ground floor is the storey above the west one.
 for(const f of [eS,eN]){const q=f===eS?[0,14.6]:[0,14.9],end=f===eS?[0,5.6]:[9.3,14.9],mid=f===eS?[5.6,14.6]:[0,9.3];high(f,CREAM,[...row(...end,1,1.3,main+1.15,2.35),...row(...end,1,1.3,main+5.35,1.95),...row(...mid,3,1.1,main+5.9,1.35),...row(...mid,3,1.3,main+1.15,2.35)]);b.wall(f,main-1,main,'krohv',RED);for(const u of [...end.map((v,i)=>v+(i?-.55:.55)),mid[f===eS?1:0]])giant(b,f,u,main,top,.45);b.block(f,...mid,main+4.4,main+4.75,1,WHITE)}
 for(const [f,n] of [[mS,1],[mN,1],[eM,0]]){b.wall(f,main-1,main+4.4,'krohv',RED,n?row(0,f.l,1,1.3,main+1.15,2.35):[...row(.4,6.4,2,1.3,main+1.15,2.35),...row(11.5,17.5,2,1.3,main+1.15,2.35)]);b.block(f,-.2,f.l+.2,main+4.4,main+4.8,.3,WHITE);balusters(b,f,.1,f.l-.1,main+4.8,{o:-.2});for(const u of n?[.4,f.l-.4]:[.4,3.4,6.6,11.3,14.5,17.5])b.block(f,u-.3,u+.3,main,main+4.4,.16,WHITE)}
 arch(b,eM,8.95,1.15,main+.2,main+2.7,.04,PANE);b.lid([place(10.6,19.7),place(28.5,19.7),place(28.5,24.4),place(10.6,24.4)],main+4.7,0xb9b2a4)
 high(back,RED,row(1,16.9,5,1.1,main+5.9,1.35));{const m=8.95,z=x=>top+.75+Math.max(0,2.2*Math.cos(Math.min(1,Math.abs(x-m)/4.6)*1.57)),X=[-4.6,-3.4,-2.2,-1,0,1,2.2,3.4,4.6].map(v=>v+m);b.gable(back,X[0],X.at(-1),top+.7,z,X,'krohv',RED);for(let i=0;i+1<X.length;i++)b.rod(back(X[i],z(X[i])+.05,-.05),back(X[i+1],z(X[i+1])+.05,-.05),.16,WHITE,4);const [x,,y]=back(m,0,-.1);b.turned(x,y,[[top+2.9,.4],[top+3.6,.5],[top+4.3,.2],[top+4.5,.02]],WHITE,6)}
 for(let i=0;i<5;i++)b.block(eM,8.95-2.6-i*.35,8.95+2.6+i*.35,deck-.6,Math.max(deck+.02,main-.05-i*.16),1.5+i*.35,STONE,'betoon')
 // Cornice, balustrade, the green roof and its chimneys.
 for(const f of [west,SW,NW,s1,n1,s2,n2,eS,eN,back]){crown(b,f,top);if(f===west){balusters(b,f,.2,13.1,top+.8,{o:-.1});balusters(b,f,25.4,38.3,top+.8,{o:-.1})}else if(f!==back)balusters(b,f,.1,f.l-.1,top+.8,{o:-.1})}
 b.lid(palace.filter((_,i)=>i!==5&&i!==6),top+.78,GREEN);b.hip([place(1,1.2),place(37.5,1.2),place(37.5,18.4),place(1,18.4)].reverse(),top+.8,2.6,'plekk',GREEN);
 for(const [v,w] of [[7,9.8],[31.5,9.8],[14,6],[24.5,6]]){const at=(f,r)=>place(v+f,w+r);b.cube(at,-.9,.9,-.6,.6,top+1.6,top+4.4,WHITE);b.cube(at,-1.02,1.02,-.72,.72,top+4.4,top+4.6,0x8d9995)}
 {const [x,y]=place(19.25,9.8);b.rod([x,top+3,y],[x,top+9,y],.06,WHITE,6,.03);b.turned(x,y,[[top+9,.02],[top+9.1,.14],[top+9.25,.02]],0xd9a628,6)}
}
// ---- The garden behind it lies a storey higher, on a terrace that the map of heights only knows as a slope.
const plot=[[4010,569],[4021,545.5],[4079,526],[4119,648],[4062,670.5],[4043,664]]
function* garden(g,b,base,deck){
 stuff('parter',{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,map:canvas(1024,512,c=>{
  const r=rand(12);c.fillStyle='#a98f7f';c.fillRect(0,0,1024,512);for(let i=0;i<9000;i++){c.fillStyle=r()<.5?'rgba(80,50,40,.16)':'rgba(255,235,220,.16)';c.fillRect(r()*1024,r()*512,2,2)}
  // One bed: box hedges in scrolls round a middle of flowers.
  c.save();c.translate(768,256);c.fillStyle='#c4673f';c.beginPath();c.roundRect(-236,-236,472,472,70);c.fill();c.lineWidth=17;c.strokeStyle='#3f5a2b';c.stroke()
  for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);c.beginPath();c.moveTo(-150,-205);c.bezierCurveTo(-60,-120,60,-120,150,-205);c.moveTo(-190,-150);c.bezierCurveTo(-140,-60,-60,-60,-52,-148);c.moveTo(190,-150);c.bezierCurveTo(140,-60,60,-60,52,-148);c.stroke();for(let i=0;i<70;i++){c.fillStyle=['#e8d048','#d8456a','#f2eee4','#e07a2c'][r()*4|0];c.beginPath();c.arc((r()-.5)*150,-190+r()*34,4+r()*3,0,7);c.fill()}c.restore()}
  c.fillStyle='#4a6a31';c.beginPath();c.arc(0,0,74,0,7);c.fill();c.fillStyle='#a98f7f';c.beginPath();c.arc(0,0,52,0,7);c.fill();c.fillStyle='#557a37';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.restore()
 })})
 const lift=b.rise,q=clock(plot)
 {b.flat([q.flat()],deck,'parter',4,0xffffff,()=>false,.05);const e=b.part('parter').uv;for(let i=0;i<e.length;i++)if(i%2===0)e[i]=Math.abs(e[i])%1*.46+.01}
 const bed=(x,y,s,a=-.33)=>{const at=frame(x,y,a),z=deck+.02,Q=(f,r)=>{const [u,v]=at(f,r);return [u,z,v]};b.quad(Q(-s,s),Q(s,s),Q(s,-s),Q(-s,-s),'parter',[.505,.02,.995,.98],0xffffff)}
 for(const [x,y] of [[4076,648],[4102,640],[4069,627.5],[4093,619],[4052,581],[4076,573],[4044,558.5],[4069,549.5]])bed(x,y,8.6)
 b.rise=lift
 // Two round basins, each with one tall jet.
 for(const [x,y] of [[4060.8,564.6],[4084.8,632.6]]){const z=deck;b.turned(x,y,[[z-.2,5.5],[z+.5,5.5],[z+.55,5.2],[z+.42,4.9],[z+.3,4.8],[z+.3,0]],k=>k>3?0x4d6a72:STONE,16);jet(g,x,y,z+.3+base,4.2,.5)}
 // Retaining wall on both sides of the palace, white panels between pilasters, a balustrade on top, and the red ramps.
 for(const f of walls(q).filter(f=>f.l>1)){const west=(f.p[0]+f.q[0])/2<4030;b.wall(f,-.5,deck,'krohv',west?WHITE:CREAM);b.block(f,0,f.l,-.5,.5,.1,0xa9a69b);for(let u=.3;u<f.l;u+=3.4)b.block(f,u,u+.4,.5,deck,.1,WHITE);b.block(f,0,f.l,deck-.2,deck+.02,.2,WHITE);balusters(b,f,.1,f.l-.1,deck,{o:-.2,urns:!west})}
 for(const [v,s] of [[-4,-1],[43.4,1]]){const f=s<0?S(v,7,v-9,7):S(v+9,7,v,7),z=u=>s<0?deck*(1-u/9):deck*u/9;b.gable(f,0,9,-.6,u=>Math.max(-.5,z(u)),[],'krohv',RED);b.rod(f(0,z(0)+.1,0),f(9,z(9)+.1,0),.16,WHITE)}
 {const f=S(-4,6.5,-37,4),k=S(66,4,43.4,6.5);for(const w of [f,k]){b.wall(w,-1,deck,'krohv',WHITE);balusters(b,w,.1,w.l-.1,deck,{o:-.2})}}
 yield
 // Guardhouses: one storey under a hipped green roof.
 for(const p of guards){
  const c=clock(p);b.rise=lift+deck
  for(const f of walls(c)){const n=Math.floor(f.l/3.2);b.wall(f,-2,3.5,'krohv',f.l>8?CREAM:RED,row(.6,f.l-.6,n,1.15,.95,1.9));b.block(f,0,f.l,-2,.35,.1,0xb9b2a4);for(const u of [.3,f.l-.3])b.block(f,u-.3,u+.3,.35,3.5,.1,WHITE);b.block(f,-.3,f.l+.3,3.5,3.85,.4,WHITE)}
  const L=walls(c).reduce((a,f)=>f.l>a.l?f:a),[px,py]=L.p,d=[(L.q[0]-px)/L.l,(L.q[1]-py)/L.l],R=c.map(([x,y])=>[(x-px)*d[0]+(y-py)*d[1],(x-px)*d[1]-(y-py)*d[0]]),lo=[0,1].map(k=>Math.min(...R.map(r=>r[k]))-.5),hi=[0,1].map(k=>Math.max(...R.map(r=>r[k]))+.5),K=(u,v)=>[px+d[0]*u+d[1]*v,py+d[1]*u-d[0]*v]
  b.hip([K(lo[0],lo[1]),K(hi[0],lo[1]),K(hi[0],hi[1]),K(lo[0],hi[1])],3.8,3.4,'plekk',GREEN)
 }
 b.rise=lift
}
// Water thrown up: a few crossed sheets of white that thin out upwards.
export const spray=()=>stuff('juga',{transparent:true,depthWrite:false,opacity:.75,map:canvas(64,128,c=>{const r=rand(8);for(let i=0;i<520;i++){const y=r()*128,w=(1-Math.abs(y/64-1)*.0)*(6+(128-y)*.0+y*.16);c.fillStyle='rgba(246,250,252,'+(.10+r()*.35)+')';c.fillRect(32+(r()-.5)*w*2,y,1+r()*2,2+r()*7)}})},.05).name
let water=null
function jet(g,x,y,z,h,w,fan=0){
 const m=spray();water??=new Site(x,y,0);const n=fan||3
 for(let i=0;i<n;i++){const a=i/n*(fan?6.2832:Math.PI),c=Math.cos(a),s=Math.sin(a);if(!fan)water.quad([x-c*w,z,y-s*w],[x+c*w,z,y+s*w],[x+c*w,z+h,y+s*w],[x-c*w,z+h,y-s*w],m,[0,0,1,1]);else for(let k=0;k<4;k++){const u=j=>[x+c*w*j/4,z+h*4*(j/4)*(1-j/4)*.9+h*.12*j/4*(1-j/4),y+s*w*j/4],p=u(k),q=u(k+1),t=.16;water.quad([p[0]-s*t,p[1]-t,p[2]+c*t],[p[0]+s*t,p[1]+t,p[2]-c*t],[q[0]+s*t,q[1]+t,q[2]-c*t],[q[0]-s*t,q[1]-t,q[2]+c*t],m,[.3,.1,.7,.6])}}
}
// ---- The Swan pond with its island and white rotunda.
const C=[3752.9,544.3]
function swan(g,b){
 const base=b.base,q=clock(pond),z=height(...C)-base
 for(const f of walls(q))for(let u=0,n=Math.ceil(f.l/9);u<n;u++){const a=f.l*u/n,c=f.l*(u+1)/n;b.block(f,a,c,z-.5,z+.16,.55,0xd5cdba,'betoon',-.05)}
 b.turned(...C,[[z-.6,9.6],[z+.85,9.5],[z+.86,9.75],[z+.98,9.75],[z+.98,9.2]],k=>k?0xd5cdba:0xb8ae98,28,'paas')
 b.turned(...C,[[z+.95,9.2],[z+1.05,3.6]],0x6f9440,28);b.turned(...C,[[z+.95,3.7],[z+1.35,3.7],[z+1.35,0]],0xdedacf,8)
 // Eight sides: posts, round arches, a cornice with a balustrade, and the green dome.
 const n=8,R=3.3,L=z+1.35,V=(i,r=R)=>[C[0]+Math.cos((i+.5)/n*6.2832)*r,C[1]+Math.sin((i+.5)/n*6.2832)*r]
 for(let i=0;i<n;i++){
  const f=side(V(i+1),V(i)),w=f.l;b.block(f,-.13,.13,L,L+4.3,.12,WHITE,'krohv',-.12)
  const m=8,r=w/2-.2,at=k=>[w/2-Math.cos(k/m*Math.PI)*r,L+2.6+Math.sin(k/m*Math.PI)*r];for(let k=0;k<m;k++){const [a,c]=at(k),[d,e]=at(k+1);b.quad(f(a,c,0),f(d,e,0),f(d,L+4.1,0),f(a,L+4.1,0),'eri',flat(),WHITE)}for(const [a,c] of [[0,.2],[w-.2,w]])b.quad(f(a,L+2.6,0),f(c,L+2.6,0),f(c,L+4.1,0),f(a,L+4.1,0),'eri',flat(),WHITE)
  b.block(f,-.12,w+.12,L+4.1,L+4.5,.3,WHITE);balusters(b,f,0,w,L+4.5,{h:.6,o:.1,every:9});if(i!==1)balusters(b,f,.1,w-.1,L,{h:.75,every:9})
 }
 b.turned(...C,[[L+4.5,3.1],[L+4.9,2.95],[L+5.8,2.6],[L+6.6,1.9],[L+7.1,1.1],[L+7.35,.25],[L+7.6,.14],[L+7.8,.2],[L+8,.02]],k=>k<5?0x7fa596:WHITE,16)
 b.quad(...[[0],[2],[4],[6]].map(([i])=>{const [x,y]=V(i,3.2);return [x,L+4.05,y]}),'eri',flat(),0xe4e1d8)
 // Star fountains, the white balconies in the corners, benches and lamps along the walks.
 for(const [x,y] of [[3763.8,570.3],[3741.4,519.6]]){b.turned(x,y,[[z-.1,.7],[z+.2,.6],[z+.25,.2],[z+.5,.1]],0x2f3432,8);jet(g,x,y,z+base+.4,3.4,4.6,12);jet(g,x,y,z+base+.4,4.4,.35)}
 pond.forEach((p,i)=>{const a=pond[(i+3)%4],c=pond[(i+1)%4],u=[a,c].map(o=>{const l=Math.hypot(o[0]-p[0],o[1]-p[1]);return [(o[0]-p[0])/l,(o[1]-p[1])/l]}),R=6.5,at=t=>{const s=Math.sin(t*1.5708),k=Math.cos(t*1.5708);return [p[0]+(u[0][0]*k+u[1][0]*s)*R,p[1]+(u[0][1]*k+u[1][1]*s)*R]},l=clock([p,...Array.from({length:7},(_,k)=>at(k/6))]);b.lid(l,z+.3,0xd8d2c4);for(const f of walls(l))if(f.l<3){b.wall(f,z-.6,z+.3,'paas',0xffffff);balusters(b,f,0,f.l,z+.3,{h:.85,every:9,o:-.15})}})
 const [A,B,D,E]=pond;for(const [p,q,o] of [[B,D,1],[D,E,1],[E,A,1]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1]*o,d[0]*o],out=(C[0]-p[0])*n[0]+(C[1]-p[1])*n[1]>0?-1:1;for(let t=14;t<l-8;t+=12){const k=(s,m)=>[p[0]+d[0]*s+n[0]*m*out,p[1]+d[1]*s+n[1]*m*out],s=b.rise;b.loose();const [x,y]=k(t,5.4);bench(b,x,y,Math.atan2(-n[1]*out,-n[0]*out));if(Math.round((t-14)/12)%2===0)globe(b,...k(t+6,4.6));b.rise=s}}
}
// ---- By the terminus: two blocks of flats of this century, the white corner house and the green-roofed pavilion.
function* corner(b){
 const lift=q=>{b.rise=1+Math.min(...q.map(p=>height(...p)))}
 for(const [p,street] of [[w27,1],[w29,1]]){
  const q=clock(p);lift(q);const GREY=0xc9c5bc,DARK=0x4a4440,WOOD=0x9a6b45
  for(const f of walls(q)){
   const front=f.l>25&&Math.abs(f.p[1]-f.q[1])<8&&(f.p[1]+f.q[1])/2<658,n=Math.max(1,Math.floor(f.l/3.6)),w=f.l/n,H=[]
   for(let s=0;s<4;s++)for(let i=0;i<n;i++){const m=(i+.5)*w,z=.75+s*3;if(f.l<4)continue;if(front&&i%3===1)H.push([m-1.35,m+1.35,z-.35,z+2.05,'lai',{deep:1.1,jamb:shade(WOOD,1.1)}]);else H.push(front?[m-1.1,m+1.1,z+.1,z+1.75,'lai',{deep:.2}]:[m-.45,m+.45,z,z+1.9,'klaas',{deep:.2}])}
   b.wall(f,-1,12.4,'krohv',front?GREY:0xd9d9d6,H);b.block(f,0,f.l,-1,.35,.06,0x7f7c76,'betoon');b.block(f,-.05,f.l+.05,12.4,12.7,.1,DARK)
   if(front)for(let i=0;i<n;i++){const m=(i+.5)*w;if(i%3===1)for(let s=1;s<4;s++){b.block(f,m-1.5,m+1.5,s*3+.15,s*3+.35,.7,0xb5b1a8,'betoon');b.face(f,m-1.45,m+1.45,s*3+.35,s*3+1.35,.66,'klaas',0x9fb0b4,part('klaas',.1,.9,.1,.6))}else if(i%3===2)for(let s=0;s<4;s++)b.block(f,m+1.15,m+1.65,s*3+.6,s*3+2.6,.05,WOOD,'liistud')}
  }
  // The top storey stands back, clad in dark boards.
  const c=[0,1].map(k=>q.reduce((s,v)=>s+v[k],0)/q.length),t=q.map(([x,y])=>{const l=Math.hypot(x-c[0],y-c[1]);return [x-(x-c[0])/l*2,y-(y-c[1])/l*2]});b.lid(q,12.6,0x8c8a85);for(const f of walls(t)){const n=Math.floor(f.l/3.6);b.wall(f,12.6,15.1,'profiil',0x6a5f57,f.l>5?row(.4,f.l-.4,n,2,12.95,1.6,'lai',{deep:.12}):[]);b.block(f,-.3,f.l+.3,15.1,15.35,.4,DARK)}b.lid(t,15.3,0x7a7874)
 }
 yield
 {const q=clock(w20);lift(q);const W=0xf0ede5,TIN=0xb9c2c6
  for(const f of walls(q)){const n=Math.floor(f.l/2.9),h=n?[1,4.35,7.7].flatMap(z=>row(.7,f.l-.7,n,1.15,z,1.85,'aken',{trim:[.12,0xffffff],deep:.18,jamb:W})):[];if(!n&&f.l>1.1)h.push(...[1,4.35,7.7].map(z=>[.15,f.l-.15,z,z+1.85,'klaas',{deep:.12}]));b.wall(f,-1,11,'krohv',W,h);b.block(f,0,f.l,-1,.55,.1,0xa9a59b,'betoon');for(const z of [3.95,10.7])b.block(f,-.1,f.l+.1,z,z+(z>9?.4:.16),z>9?.45:.12,0xfaf8f2)}
  b.hip([[3691,620.4],[3678.3,626.7],[3667.4,604.5],[3680,597.7]].reverse(),11.05,4,'plekk',TIN);b.hip([[3650,606.1],[3656.4,619],[3676,609.5],[3669.4,596.6]],11.05,3.6,'plekk',TIN);b.turned(3658.3,616.4,[[11.05,3],[12.6,2.2],[14.2,.3],[15,.02]],TIN,10,'plekk')
  for(const [x,y] of [[3683,612],[3664,607]])b.cube(frame(x,y,.46),-.5,.5,-.35,.35,13,16.2,0xb5705a)}
 {const q=clock(folly);lift(q)
  for(const f of walls(q)){b.wall(f,-1,3.1,'krohv',0xece3cd,row(.5,f.l-.5,3,1.5,.75,2,'aken',{trim:[.1,WHITE],deep:.16,jamb:WHITE}));b.block(f,0,f.l,-1,.4,.08,0xa9a59b,'betoon');for(const u of [.25,f.l-.25])b.block(f,u-.25,u+.25,.4,3.1,.08,WHITE);b.block(f,-.35,f.l+.35,3.1,3.35,.5,WHITE)}
  const c=[0,1].map(k=>q.reduce((s,v)=>s+v[k],0)/4),k=(m,z)=>q.map(([x,y])=>[c[0]+(x-c[0])*m,c[1]+(y-c[1])*m]);b.slope([...k(1.12)].reverse(),[...k(.52)].reverse(),3.35,5,'plekk',0x9cc7b4);for(const f of walls(k(.5)))b.wall(f,4.8,5.9,'krohv',0xece3cd,row(.2,f.l-.2,3,.8,5.05,.7,'klaas',{deep:.06}));b.slope([...k(.62)].reverse(),[...k(.03)].reverse(),5.9,7.6,'plekk',0x9cc7b4)}
}
export const park={name:'kadriorg',at:[3850,610],far:470,
 gone:[grow(palace,1.5),...guards.map(q=>grow(q,1.5)),grow(folly,2.6),[[3664,611],[3674,610],[3677,619],[3666,621]],grow(w27,1),grow(w29,1),grow(w20,1.5),[[3748,539],[3758,539],[3758,550],[3748,550]]],
 bare:[plot,grow(palace,4)],
 *build(){
  const g=[],front=height(4005,612),b=new Site(4025,612,front,81),deck=Math.max(3.3,...[4040,4055,4070,4085,4100].flatMap(x=>[555,575,600,625,645].map(y=>height(x-(600-y)*.33+0,y)-front)).filter(v=>v<5))+.06;water=null;castle(b,deck);yield;yield* garden(g,b,front,deck);yield
  const p=new Site(...C,null,82);swan(g,p);yield
  for(const f of walls(clock(canal))){const m=p.rise;p.loose();if(f.l<100&&!(f.p[0]>4015&&f.q[0]<3790))for(let a=0;a<f.l;a+=7)p.block(f,a,Math.min(f.l,a+7),-.3,.16,.5,0xcfc6b2,'betoon',-.05);p.rise=m}
  yield* corner(p);if(water)g.push(water.finished({cast:[],reach:260}));g.push(b.finished({cast:['eri'],reach:700}),p.finished({reach:600}));return g}}
