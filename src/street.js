// Everything that stands still along the section, from the OpenStreetMap extract.
import {lite} from './lite.js'
import * as T from 'three'
import {street as main,across as opp,stops,oppStops,oppWired,outward,line,streetSignals as signals,acrossSignals as oppSignals,wire,wireOffset,sceneryWire,LANE,aspect,guide,paved,tracked,downtown,city,uphill,town,railed,ways,clamp,doubled} from './road.js'
import {tunnel,vault} from './tunnel.js'
import {lay} from './trammirada.js'
import {tramway,laid,curved,halts,own,beside,roomy} from './trammitee.js'
import {shown as number} from './masinad.js'
import {flaws,oppFlaws,slabs} from './surface.js'
import {Batch,mats,rand,canvas} from './mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {plate,squares} from './materials.js'
import {trees} from './trees.js'
import {cutting,rooted} from './laagna.js'
import {photo as fetched,warm} from './assets.js'
import {hanging,night} from './night.js'
import {standing,gather} from './merge.js'
import {lanes as byways} from './byways.js'
import {post as fixed} from './solid.js'
import {parked} from './cyclists.js'
import {height,extent} from './relief.js'
import {list as photographed,boards,crossingSigns} from './city.js'
import {taken} from './skyline.js'
import {gone} from './toompea.js'
import {claims,concrete,landmarks,plastered} from './landmarks.js'
import {cleared,covered} from './kohad.js'
import {ordinary} from './tavamajad.js'
import {pave,carve,ours} from './lossiplats.js'
import {lamplight} from './plats.js'
import {roofed,deck} from './viru.js'
import {tracked as railway} from './tekk.js'
const frame=(path,s,off=0)=>{const h=path.heading(s),[x,y]=path.at(s,off);return (f,r)=>[x+Math.cos(h)*f+Math.sin(h)*r,y+Math.sin(h)*f-Math.cos(h)*r]}
// Lines that see the open sea.
const sea=town==='5'||town==='73'||town==='40'||town==='34'||town==='42'||town==='44'
// Two sheds on a pier off Pirita tee; the pier is not in the map, so they would stand in the sea.
const afloat=new Set([2601,2602])
const kerbH=.14,area=r=>{let a=0;for(let i=0,n=r.length;i<n;i+=2)a+=r[i]*r[(i+3)%n]-r[(i+2)%n]*r[i+1];return a/2}
// The photographs of the ground, one for each 400 m square, come and go with the trolley.
const photos=[]
// Small waves for the bay beside Pirita tee: rows of ripples that fit together at the edges of
// one picture, laid twice at different sizes so that no pattern shows, and broad darker gusts.
function waves(m){
 const N=256,h=new Float32Array(N*N),r=rand(5),W=[];for(let k=0;k<34;k++){const a=.5+(r()-.5)*1.7,f=3+r()*r()*20;W.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),r()*6.2832,1/(1+f*.35)])}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=0;for(const [a,b,p,s] of W)v+=Math.sin((a*i+b*j)/N*6.2832+p)*s;h[j*N+i]=v}
 const at=(i,j)=>h[((j+N)%N)*N+(i+N)%N],map=canvas(N,N,c=>{const d=c.createImageData(N,N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;d.data[k]=128+(at(i-1,j)-at(i+1,j))*70;d.data[k+1]=128+(at(i,j-1)-at(i,j+1))*70;d.data[k+2]=128+at(i,j)*22;d.data[k+3]=255}c.putImageData(d,0,0)})
 map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 m.roughness=.22;m.map=map
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   vec3 w1=texture2D(map,vMapUv).rgb-.5,w2=texture2D(map,vMapUv.yx*.23+.3).rgb-.5,w3=texture2D(map,vMapUv*.021).rgb-.5;
   float far=smoothstep(60.,900.,length(vViewPosition));
   diffuseColor.rgb*=1.+w3.b*.9+(w1.b*.8+w2.b*.9)*(1.-far*.6);`).replace('#include <normal_fragment_maps>',`
   {vec2 g=(w1.xy*.55+w2.xy*.5+w3.xy*.2)*(1.-far*.5);normal=normalize(normal+(viewMatrix*vec4(g.x,0.,-g.y,0.)).xyz);}`)
 }
}
function ground(scene){
 const b=new Batch(),spots=new Map(),box=(x,z)=>Math.floor(x/44)*1e5+Math.floor(z/44);for(const p of [main,opp])for(let i=0;i<Math.floor(p.length/12);i++){const q=[p.x[i*12],-p.y[i*12]],k=box(...q);if(!spots.has(k))spots.set(k,[]);spots.get(k).push(q)}
 const close=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of spots.get(box(x+i*44,z+j*44))||[])if(Math.abs(q[0]-x)<44&&Math.abs(q[1]-z)<44)return true;return false}
 // The wide country beyond the mapped squares, as far as heights are known and then on level
 // to the end of the world. A mapped square may lie outside the heights: the level country begins beyond it.
 const S=city.cell,mapped=new Set(city.cells.map(c=>c.i+','+c.j)),[w0,s0,e0,n0]=extent(),I=city.cells.map(c=>c.i),J=city.cells.map(c=>c.j),W=Math.min(Math.floor(w0/S),...I),E=Math.max(Math.ceil(e0/S),...I.map(i=>i+1)),O=Math.min(Math.floor(s0/S),...J),K=Math.max(Math.ceil(n0/S),...J.map(j=>j+1)),end=Math.max(9e3,...[w0,s0,e0,n0].map(v=>Math.abs(v)+3e3))
 for(let i=W;i<E;i++)for(let j=O;j<K;j++)if(!mapped.has(i+','+j))b.flat([[i*S,j*S,i*S+S,j*S,i*S+S,j*S+S,i*S,j*S+S]],-.08,'farland',6,0xffffff,()=>false,.4)
 const flat=r=>b.flat([r],-.08,'farland',6,0xffffff,null)
 for(let i=W;i<E;i++){flat([i*S,-end,i*S+S,-end,i*S+S,O*S,i*S,O*S]);flat([i*S,K*S,i*S+S,K*S,i*S+S,end,i*S,end])}
 for(let j=O;j<K;j++){flat([-end,j*S,W*S,j*S,W*S,j*S+S,-end,j*S+S]);flat([E*S,j*S,end,j*S,end,j*S+S,E*S,j*S+S])}
 for(const [x,X] of [[-end,W*S],[E*S,end]])for(const [y,Y] of [[-end,O*S],[K*S,end]])flat([x,y,X,y,X,Y,x,Y])
 for(const c of city.cells){
  const id='#'+c.i+','+c.j;const photo=squares.make(c.i,c.j,city.cell,c.tone,+[.1,.5,.9].some(u=>[.1,.5,.9].some(v=>downtown((c.i+u)*city.cell,(c.j+v)*city.cell))));photos.push({c,photo,flat:photo.value,state:0})
  for(const p of c.asphalt)b.flat(p,0,'asphalt'+id,5,0xffffff,close)
  for(const p of c.grass)b.flat(p,kerbH-.03,'grass'+id,6,0xffffff,()=>false,.07)
  for(const p of c.walk)b.flat(p,kerbH,'walk'+id,3.4,0xffffff,()=>false,.05)
  for(const p of c.water){
   b.flat(p,-.04,'water',sea?9:4)
   // The bank, down to the water and a little below.
   // The open sea goes on from square to square: no bank between them, and a second sheet beneath closes the joints.
   if(sea)b.flat(p,-.3,'water',9,0xffffff,()=>false,.2)
   const S=city.cell,joint=(a,b)=>sea&&Math.abs(a-b)<.05&&Math.abs(a/S-Math.round(a/S))*S<.05
   for(const r of p)for(let i=0,n=r.length;i<n;i+=2)if(!joint(r[i],r[(i+2)%n])&&!joint(r[i+1],r[(i+3)%n]))b.quad([r[i],-.35,r[i+1]],[r[(i+2)%n],-.35,r[(i+3)%n]],[r[(i+2)%n],kerbH,r[(i+3)%n]],[r[i],kerbH,r[i+1]],'kerb',[0,0,1,1],0x3d4a2c)
  }
 }
 for(const p of city.kerbs)for(const r of p){
  const s=area(r)>0?1:-1,n=r.length
  for(let i=0;i<n;i+=2){
   const ax=r[i],ay=r[i+1],bx=r[(i+2)%n],by=r[(i+3)%n],l=Math.hypot(bx-ax,by-ay);if(l<.02||ours((ax+bx)/2,(ay+by)/2))continue
   const hole=r!==p[0],k=(hole?-1:1)*s*(hole?-1:1),nx=(by-ay)/l*.16*k,ny=-(bx-ax)/l*.16*k,o=hole?-1:1
   b.quad([ax,0,ay],[bx,0,by],[bx,kerbH+.01,by],[ax,kerbH+.01,ay],'kerb',[0,0,l/1.05,1],0xc9c7c0)
   b.quad([ax,kerbH+.01,ay],[bx,kerbH+.01,by],[bx+nx*o,kerbH+.01,by+ny*o],[ax+nx*o,kerbH+.01,ay+ny*o],'kerb',[0,0,l/1.05,1])
  }
 }
 // Sheet metal fences behind the pavement, on a low concrete foot.
 for(const [high,...p] of city.fences||[])for(let i=0;i+3<p.length;i+=2){
  const [ax,ay,bx,by]=p.slice(i,i+4),l=Math.hypot(bx-ax,by-ay),nx=(by-ay)/l,ny=-(bx-ax)/l,wall=(o,u,v,col,s=0,e=1)=>{const x0=ax+(bx-ax)*s+nx*o,y0=ay+(by-ay)*s+ny*o,x1=ax+(bx-ax)*e+nx*o,y1=ay+(by-ay)*e+ny*o;o<0?b.quad([x1,u,y1],[x0,u,y0],[x0,v,y0],[x1,v,y1],'plain',[0,0,1,1],col):b.quad([x0,u,y0],[x1,u,y1],[x1,v,y1],[x0,v,y0],'plain',[0,0,1,1],col)}
  const cap=(o,y,col)=>b.quad([ax-nx*o,y,ay-ny*o],[ax+nx*o,y,ay+ny*o],[bx+nx*o,y,by+ny*o],[bx-nx*o,y,by-ny*o],'plain',[0,0,1,1],col)
  for(const o of [-1,1]){wall(o*.11,-.4,.32,0x8d8b84);wall(o*.03,.32,high,0x69727a);for(let k=0,n=Math.round(l/.5);k<n;k++)wall(o*.045,.32,high-.03,0x59626a,(k+.3)/n,(k+.62)/n)}
  cap(.11,.32,0x9a988f);cap(.06,high,0x7a838a)
 }
 // Tram rails set in the street, in paving or in grass.
 const top=new Batch(),all=[...railed?laid(city.rails):curved(city.rails),...spans().filter(s=>s.street).map(s=>['tram',[...s.A,...s.B]])].filter(r=>r[0]==='tram')
 lay(b,top,all.map(([,line,rank])=>({line,rank})))
 if(sea)waves(mats.water)
 mats.kerb.side=T.DoubleSide
 b.finish(scene);const over=top.finish(new T.Group());for(const m of over.children)m.renderOrder=m.material===mats.narmas?1:2;scene.add(over);carve();pave(scene)
}
function markings(scene){
 const b=new Batch(),Y=.012
 // A line that a track crosses is broken there; only stop lines and the broad bars of a crossing go on over the rails.
 const strip=(path,a,c,o1,o2,col=0xffffff)=>{
  const at=(o,s)=>typeof o==='function'?o(s):o,P=(s,o)=>{const [x,y]=path.at(s,at(o,s));return [x,Y,y]},thin=at(o2,a)-at(o1,a)<.3
  for(let s=a;s<c;s+=thin?2:4){const e=Math.min(c,s+(thin?2:4));if(thin&&[s,(s+e)/2,e].some(t=>railway(...path.at(t,(at(o1,t)+at(o2,t))/2),.85)))continue;b.quad(P(s,o1),P(s,o2),P(e,o2),P(e,o1),'paint',[0,0,.3,(e-s)/4],col)}
 }
 for(const path of [main,opp]){
  const halts=path===main?signals:oppSignals,quiet=s=>halts.some(l=>s>l.s-1&&s<l.end+9)
  for(let s=4;s<path.length-6;s+=9){
   if(quiet(s)||quiet(s+3))continue
   const n=Math.min(path.laneCount(s),path.laneCount(s+3)),near=halts.some(l=>l.s-s>0&&l.s-s<34)
   for(let k=1;k<n;k++){const o=t=>path.halfAt(t)-LANE*k;const w=path===main&&k===1&&s>wire.from-20?.12:.06;strip(path,s,s+(near?9:3),t=>o(t)-w,t=>o(t)+w)}
  }
  for(const l of halts){const h=path.halfAt(l.s);strip(path,l.s+.8,l.s+1.2,-h+.2,path.edge(l.s)-.2)}
  for(const c of path.crossings){if(c<6||c>path.length-6)continue;const h=path.halfAt(c),e=path.edge(c);for(let o=-h+.5;o<e-.4;o+=1.05)strip(path,c-1.6,c+1.6,o,o+.52)}
 }
 // Cycle lanes: a solid line towards the traffic, broken where others may cross it, and a bicycle after each junction and now and then.
 for(const path of [main,opp])for(const [a,z,w,,opens,ends] of ways(path).rada){
  const list=path===main?signals:oppSignals,quiet=s=>list.some(l=>s>l.s+.7&&s<l.end+7)||path.crossings.some(c=>Math.abs(s-c)<2.2),cross=s=>path.cross[clamp(Math.round(s),0,path.length)],apart=s=>opens&&s<a+12||ends&&s>z-14||[-14,-7,0,7,14,20].some(d=>cross(s+d))
  let sign=opens?14:60
  for(let s=a+(opens?2:0);s<z-(ends?3:0);s+=2){
   if(quiet(s)||quiet(s+2)){sign=6;continue}
   strip(path,s,s+(apart(s)?1:2),t=>path.halfAt(t)-.05,t=>path.halfAt(t)+.07);if(cross(s)){sign=6;continue}
   if((sign-=2)>0||s>z-16||opens&&s<a+10||path.crossings.some(c=>c>s-3&&c<s+6))continue
   sign=74;const k=Math.min(.5,w/2-.13),o=path.halfAt(s)+w/2+.03,P=(t,d)=>{const [x,y]=path.at(s+t,o+d);return [x,Y,y]};b.quad(P(0,-k),P(0,k),P(2*k,k),P(2*k,-k),'bike')
  }
 }
 // The arrows of the lanes, 5 m long, where the map knows them: ahead 1, right 2, left 4, back 8. None over rails.
 for(const path of [main,opp])for(const [s,k,way] of ways(path).nool){
  const P=(f,r)=>{const [x,y]=path.at(s+f,path.lane(s+f,k)+r);return [x,Y,y]},put=(m,...q)=>b.quad(...(m<0?q.reverse():q).map(([f,r])=>P(f,r*m)),'paint')
  if([-5,-2.5,0].some(f=>{const [x,,y]=P(f,0);return railway(x,y,1.7)}))continue
  if(way===8){put(1,[-5,.2],[-5,.36],[-1,.36],[-1,.2]);put(1,[-1.2,-.36],[-1.2,.2],[-1,.2],[-1,-.36]);put(1,[-1.9,-.36],[-1.9,-.2],[-1.2,-.2],[-1.2,-.36]);put(1,[-3.2,-.28],[-3.2,-.28],[-1.9,.08],[-1.9,-.64]);continue}
  const on=way&1,low=on?1:0;put(1,[-5,-.08],[-5,.08],[on?-1.3:-3,.08],[on?-1.3:-3,-.08]);if(on)put(1,[-1.3,-.38],[-1.3,.38],[0,0],[0,0])
  for(const [bit,m] of [[2,1],[4,-1]])if(way&bit){put(m,[-3-low,-.08],[-3-low,.08],[-2-low,.32],[-1.55-low,.32]);put(m,[-2.55-low,.32],[-1.75-low,.88],[-1.75-low,.88],[-.95-low,.32])}
 }
 // Where the trams run in the street, its lines keep off their rails: how far to the right of the line, at `s`, each track lies.
 const steel=[];for(const [kind,l] of (railed?laid(city.rails):curved(city.rails)))if(kind==='tram')for(let i=0;i+3<l.length;i+=2)steel.push([l[i],l[i+1],l[i+2],l[i+3]])
 const near=new Map();for(const g of steel)for(let i=Math.floor((Math.min(g[0],g[2])-14)/60);i<=Math.floor((Math.max(g[0],g[2])+14)/60);i++)for(let j=Math.floor((Math.min(g[1],g[3])-14)/60);j<=Math.floor((Math.max(g[1],g[3])+14)/60);j++){const k=i+','+j;(near.get(k)||near.set(k,[]).get(k)).push(g)}
 const tracks=s=>{const [x,y]=main.at(s),h=main.heading(s),c=Math.cos(h),n=Math.sin(h),out=[]
  for(const [ax,ay,bx,by] of near.get(Math.floor(x/60)+','+Math.floor(y/60))||[]){const f=(ax-x)*c+(ay-y)*n,g=(bx-x)*c+(by-y)*n;if(f*g>0||Math.abs(g-f)<.3)continue;const t=f/(f-g),o=(ax+(bx-ax)*t-x)*n-(ay+(by-ay)*t-y)*c;if(o>-14&&o<3&&!out.some(p=>Math.abs(p-o)<.8))out.push(o)}
  return out.sort((a,b)=>a-b)}
 // The middle between two tracks that a line at `o` would touch, or null where there are none.
 const between=(s,o)=>{const l=tracks(s);for(let i=0;i+1<l.length;i++)if(l[i+1]-l[i]<4.4&&o>l[i]-1.1&&o<l[i+1]+1.1)return (l[i]+l[i+1])/2;return null}
 // A painted island where the directions drift apart without a kerb between them.
 // Where columns of posters stand in it, it is a real one: paved, with a kerb around, open only for the crossings.
 const posts=city.boards.filter(q=>q[0]==='column').map(([,x,y])=>({x,y,s:main.project(x,y).s})),S=city.cell
 const raised=(s,h,e)=>posts.some(q=>Math.abs(q.s-s)<11&&(o=>o<h&&o>e)(main.project(q.x,q.y).off))&&!main.crossings.some(c=>c>s-2&&c<s+4.4)
 let run=[];const isles=[]
 for(let s=8;s<main.length-8;s+=2.4){
  const edge=t=>{const h=-main.halfAt(t),[x,y]=main.at(t,h),q=opp.project(x,y);return [h,h-(opp.halfAt(q.s)+q.off)*-1]},[h,e]=edge(s),g=h-e
  if(g<1.3||g>7||doubled?.(s)||signals.some(l=>s>l.s-3&&s<l.end+11)||![.2,.5,.8].every(k=>paved(...main.at(s,h-g*k)))){if(run.length>7){for(const q of run)q();isles.push([s-run.length*2.4,s])}run=[];continue}
  const P=(t,o)=>{const [x,y]=main.at(t,o);return [x,Y,y]}
  // No hatching over rails: a double line between the two tracks instead.
  const on=tracks(s).filter(o=>o>e-1&&o<h+1)
  if(on.length){const m=between(s,(h+e)/2)??between(s,h)??between(s,e),m2=between(s+2.4,(h+e)/2)??between(s+2.4,h)??between(s+2.4,e);run.push(()=>{if(m!==null&&m2!==null&&Math.abs(m-m2)<.5)for(const o of [-.15,.15])strip(main,s,s+2.4,t=>m+(m2-m)*(t-s)/2.4+o-.06,t=>m+(m2-m)*(t-s)/2.4+o+.06)});continue}
  if(raised(s,h,e)){
   const [h2,e2]=edge(s+2.4),open=t=>{const [u,v]=edge(t);return !raised(t,u,v)||u-v<1.3||u-v>7},a=[s,h-.25],c=[s+2.4,h2-.25],d=[s+2.4,e2+.25],f=[s,e+.25],up=([t,o],y)=>{const [x,n]=main.at(t,o);return [x,y,n]}
   run.push(()=>{
    const [x,y]=main.at(s+1.2,(h+e)/2);b.flat([[a,c,d,f].flatMap(q=>main.at(...q))],kerbH,'walk#'+Math.floor(x/S)+','+Math.floor(y/S),3.4)
    const side=(q,w)=>{b.quad(up(q,0),up(w,0),up(w,kerbH+.01),up(q,kerbH+.01),'kerb',[0,0,2.3,1],0xc9c7c0)},rim=(q,w,k)=>b.quad(up(q,kerbH+.01),up(w,kerbH+.01),up([w[0],w[1]+k],kerbH+.01),up([q[0],q[1]+k],kerbH+.01),'kerb',[0,0,2.3,1])
    side(a,c);side(d,f);rim(a,c,-.16);rim(d,f,.16);if(open(s-2.4))side(f,a);if(open(s+2.4))side(c,d)
   });continue}
  run.push(()=>{
  const clear=(a,b,c,d)=>![0,.2,.4,.6,.8,1].some(k=>railway(...main.at(a+(c-a)*k,b+(d-b)*k),.85))
  for(const o of [h,e])if(clear(s,o,s+2.4,o))b.quad(P(s,o-.06),P(s,o+.06),P(s+2.4,o+.06),P(s+2.4,o-.06),'paint')
  if(clear(s+.2,h,s+.2+g*.6,e))b.quad(P(s+g*.6,e),P(s,h),P(s+.4,h),P(s+.4+g*.6,e),'paint')
  })
 }
 // A double line parts the directions where there is no island between them, in the middle of what lies between the two.
 for(let s=6;s<main.length-8;s+=2){
  if(signals.some(l=>s>l.s-1&&s<l.end+9)||isles.some(([a,z])=>s>a-2&&s<z))continue
  // Where the other half is ours as well, its line is painted once, by the first of the two.
  const twin=doubled?.(s);if(twin){const far=doubled(s+2);if(twin[1]>s&&far?.[1]>s&&Math.max(twin[0],far[0])-main.halfAt(s)*2<2.2)for(const o of [-.15,.15])strip(main,s,s+2,t=>-(t<s+1?twin:far)[0]/2+o-.06,t=>-(t<s+1?twin:far)[0]/2+o+.06);continue}
  const mid=t=>{const h=-main.halfAt(t),[x,y]=main.at(t,h),q=opp.project(x,y);return [h,-opp.halfAt(q.s)-q.off]}
  const [h,gap]=mid(s),[h2,gap2]=mid(s+2);if(Math.abs(gap)>2.2||Math.abs(gap2)>2.2||![.5,-.5].every(o=>paved(...main.at(s+1,h-gap/2+o))))continue
  const m=between(s,h-gap/2),m2=between(s+2,h2-gap2/2);if((m===null)!==(m2===null))continue
  for(const o of [-.15,.15]){const a=(m??h-gap/2)+o,c=(m2??h2-gap2/2)+o;strip(main,s,s+2,t=>a+(c-a)*(t-s)/2-.06,t=>a+(c-a)*(t-s)/2+.06)}
 }
 // The bicycles lie on top of the coloured lanes and the wear.
 const g=b.finish(new T.Group());for(const m of g.children)if(m.material===mats.bike)m.renderOrder=4
 scene.add(g)
}
// Wear: joints between the paved strips, wheel tracks, repairs, covers and holes.
// Cycle tracks beside the line (tools/rattateed.py): a smooth dark band over the pavement,
// with a broken white line down its middle and a bicycle painted on it now and then.
function cycleways(scene){
 const b=new Batch(),Y=kerbH+.02
 // A width below nought is a path shared with those on foot: no line down the middle and fewer signs.
 for(const [wide,...l] of city.cycle||[]){
  const w=Math.abs(wide),shared=wide<0
  let run=0,sign=18
  for(let i=0;i+3<l.length;i+=2){
   const ax=l[i],ay=l[i+1],d=Math.hypot(l[i+2]-ax,l[i+3]-ay);if(d<.05)continue
   const ux=(l[i+2]-ax)/d,uy=(l[i+3]-ay)/d,nx=uy,ny=-ux,h=w/2,P=(t,o,y)=>[ax+ux*t+nx*o,y,ay+uy*t+ny*o]
   for(let t=0;t<d;t+=2){
    const e=Math.min(d,t+2),m=(t+e)/2
    // Where it crosses a street there is only the street.
    if(!paved(ax+ux*m,ay+uy*m)){
     const cell='walk#'+Math.floor((ax+ux*m)/city.cell)+','+Math.floor((ay+uy*m)/city.cell);b.quad(P(t,-h,Y),P(t,h,Y),P(e,h,Y),P(e,-h,Y),mats[cell]?cell:'plain',[0,run/3.4,w/3.4,(run+e-t)/3.4],mats[cell]?0xb0b2b6:0x4d4f52)
     if(!shared&&w>2.1&&Math.floor(run/2)%3===0)b.quad(P(t,-.05,Y+.006),P(t,.05,Y+.006),P(e,.05,Y+.006),P(e,-.05,Y+.006),'paint')
     if((sign-=e-t)<0&&e-t>1.9){sign=shared?160:70;const o=!shared&&w>2.1?w/4:0,k=Math.max(.3,Math.min(.55,shared?.5:w/4-.05));b.quad(P(t,o-k,Y+.008),P(t,o+k,Y+.008),P(t+2*k,o+k,Y+.008),P(t+2*k,o-k,Y+.008),'bike',[0,0,1,1])}
    }
    run+=e-t
   }
  }
 }
 b.finish(scene)
}
function worn(scene){
 const b=new Batch(),r=rand(88)
 const ribbon=(path,s0,s1,o0,o1,mat,y,v=1,col=0xffffff)=>{
  const P=(s,o)=>{const [x,n]=path.at(s,typeof o==='function'?o(s):o);return [x,y,n]}
  for(let s=s0;s<s1-.01;s+=4){const e=Math.min(s1,s+4);b.quad(P(s,o0),P(s,o1),P(e,o1),P(e,o0),mat,v==='fit'?[0,(s-s0)/(s1-s0),1,(e-s0)/(s1-s0)]:[0,(s-s0)/v,1,(e-s0)/v],col)}
 }
 for(const [path,list] of [[main,flaws],[opp,oppFlaws]]){
  const L=path.length
  for(let s=2;s<L-8;s+=24){
   const e=Math.min(L-4,s+24),n=Math.min(path.laneCount(s),path.laneCount(e))
   for(let k=0;k<n;k++){
    const c=t=>path.lane(t,k);for(const d of [-.92,.92])ribbon(path,s,e,t=>c(t)+d-.42,t=>c(t)+d+.42,'wheel',.004)
    if(k)ribbon(path,s,e,t=>path.halfAt(t)-LANE*k+.2,t=>path.halfAt(t)-LANE*k+.32,'seam',.007,6)
   }
   if(!path.cross[Math.round(s+12)]){ribbon(path,s,e,t=>path.edge(t)-.62,t=>path.edge(t),'gutter',.005,3);ribbon(path,s,e,t=>-path.halfAt(t)+.5,t=>-path.halfAt(t),'gutter',.005,3)}
  }
  for(const f of list){
   if(f.kind==='patch')ribbon(path,f.s,Math.min(L-4,f.s+f.l),f.off-f.w/2,f.off+f.w/2,f.dark?'patchDark':'patchPale',.0055,'fit',f.dark?0xffffff:0xf2efe8)
   else if(f.kind==='cut')ribbon(path,f.s,f.s+f.w,f.from,f.to,'patchDark',.006,'fit')
   else{
    const [x,y]=path.at(f.s,f.off),q=f.kind==='crack'?f.l/2:f.r*(f.kind==='hole'?1.25:1.08),a=f.turn||0,c=Math.cos(a)*q,d=Math.sin(a)*q,h=f.kind==='crack'?.0075:.009
    b.quad([x-c+d,h,y-d-c],[x+c+d,h,y+d-c],[x+c-d,h,y+d+c],[x-c-d,h,y-d+c],f.kind==='crack'?'crack'+f.type:f.kind)
   }
  }
 }
 // A coloured lane, where the map says that it is one.
 for(const path of [main,opp])for(const [a,z,,red,opens,ends] of ways(path).rada)if(red)for(let s=a+(opens?6:0),e=z-(ends?8:0);s<e;s+=4)ribbon(path,s,Math.min(e,s+4),t=>path.halfAt(t)+.08,t=>path.edge(t)-.05,'slab',.0048,'fit',0xb4574a)
 for(const p of slabs)for(let s=p.from;s<p.to;s+=5.5)ribbon(main,s,Math.min(p.to,s+5.5),t=>main.halfAt(t)-LANE+.1,t=>main.halfAt(t),'slab',.0062,'fit',0xf4f4f2)
 const g=b.finish(new T.Group());for(const m of g.children){m.renderOrder=m.material.userData.order;m.userData.fine=true}scene.add(g)
}
// A house stands at the height of the lowest ground along its walls.
function floor(p,n=p.length>>1){let low=99;for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[i*2],ay=p[i*2+1],bx=p[j*2],by=p[j*2+1],k=Math.ceil(Math.hypot(bx-ax,by-ay)/8);for(let e=0;e<k;e++)low=Math.min(low,height(ax+(bx-ax)*e/k,ay+(by-ay)*e/k))}return 1+(low===99?0:low)}
// In the garden suburb of Muuga on line 34 the slopes meet in one point over small houses that are no plain rectangle.
const suburb=(p,n)=>town==='34'&&p[0]>10700&&n<=12&&Math.abs(area(p))<320
function pitched(b,P,H,ink){
 const n=P.length,c=[0,0];for(const q of P){c[0]+=q[0]/n;c[1]+=q[1]/n}
 const v=q=>{const d=Math.hypot(q[0]-c[0],q[1]-c[1])||1;return [c[0]+(q[0]-c[0])*(1+.5/d),H-.12,c[1]+(q[1]-c[1])*(1+.5/d)]},R=[c[0],H+Math.sqrt(Math.abs(area(P.flat())))*.24,c[1]]
 P.forEach((q,i)=>b.quad(v(q),v(P[(i+1)%n]),R,R,'roof',[0,0,1,1],ink))
}
// In the shared centre (tools/kesklinn.py) many a house has its photograph on another line's sheets, which are fetched
// only when the vehicle is near. Until all of them stand, an ordinary house stands there.
const doubles=[];let outOf=null
function standins(scene,draw){
 const b=new Batch(false,250),runs=[],at=z=>z.i.length
 for(const [key,i,sheets] of photographed.near||[]){
  if(key==='pack'||taken[key].has(i)||gone[key].has(i))continue
  const h=(key==='fill'?city.houses:city.distant)[i],before=new Map(Object.values(b.parts).map(z=>[z,at(z)]))
  if(key==='fill')draw(b,h.p,h.h,Math.max(1,h.l),h.k,true);else draw(b,h.slice(0,-1),h.at(-1),Math.max(1,Math.round((h.at(-1)-1)/3)),'yes',false)
  for(const z of Object.values(b.parts))if(at(z)>(before.get(z)||0))runs.push([z,before.get(z)||0,at(z),sheets])
 }
 const parts=Object.values(b.parts),group=new T.Group();b.finish(group,{cast:['maja','roof','plain']})
 parts.forEach((z,k)=>{const mesh=group.children[k],own=runs.filter(r=>r[0]===z);doubles.push({mesh,all:mesh.geometry.index.array.slice(),own})})
 for(const m of [...group.children])scene.add(m)
}
// Draws the ones whose photographs do not stand yet. `sheets`: all of the line's by number.
export function swap(sheets){
 if(!doubles.length)return
 const up=l=>l.every(i=>sheets.get(i)?.mesh),now=doubles.map(d=>d.own.map(r=>up(r[3])?1:0).join('')).join();if(now===outOf)return;outOf=now
 for(const d of doubles){
  const key=d.own.map(r=>up(r[3])?1:0).join('');if(d.key===key)continue;d.key=key
  const x=d.mesh.geometry.index;let e=0;for(const [,f,t,l] of d.own)if(!up(l)){x.array.set(d.all.subarray(f,t),e);e+=t-f}
  x.needsUpdate=true;d.mesh.geometry.setDrawRange(0,e);d.mesh.visible=e>0
 }
}
function houses(scene){
 const b=new Batch(false,500)
 // Buildings the city has photographed are drawn in city.js; these fill the gaps.
 const draw=(b,p,H,l,k,near)=>{const n=p.length/2;if(claims(p,n,k==='construction')||cleared(...[0,1].map(j=>p.reduce((a,v,i)=>i%2===j?a+v/n:a,0))))return;b.rise=floor(p,n);ordinary(b,p,H,l,k,near,plastered(p,n),suburb(p,n)&&pitched)}
 for(const i of photographed.far){if(taken.far.has(i)||gone.far.has(i))continue;const h=city.distant[i],H=h[h.length-1];draw(b,h.slice(0,-1),H,Math.max(1,Math.round((H-1)/3)),'yes',false)}
 photographed.fill.forEach(i=>{if(taken.fill.has(i)||gone.fill.has(i)||town==='5'&&afloat.has(i))return;const h=city.houses[i];draw(b,h.p,h.h,Math.max(1,h.l),h.k,true)})
 standins(scene,draw)
 mats.roof.side=mats.plain.side=T.DoubleSide
 b.finish(scene,{cast:['maja','roof','plain']})
}
// Masts, span wires and the two pairs of contact wires.
// Whether a post beside the street is off every carriageway, side streets included.
export const stands=(path,s,off)=>{const [x,y]=path.at(s,path.edge(s)+off);for(const [a,b] of [[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]])if(paved(x+a,y+b))return false;for(const p of [main,opp])if(p!==path){const q=p.project(x,y);if(q.s>0&&q.s<p.length&&Math.abs(q.off)<p.halfAt(q.s)+.3)return false}return true}
const dry=(x,y)=>[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].every(([a,b])=>!paved(x+a,y+b))
// Where the signal at a stop line stands, as [chainage, offset].
export function post(path,line,side){
 for(const out of [.62,1.3,2.2,3.4,...(side>0?[5,6.5,8,10,12]:[])])for(const d of [1.6,.4,-1,-2.5,-4,-6,-8,3,4.5,-10,-13,-16,...(side>0?[8,12,16,20,25]:[])]){const s=line+d,o=side*((side>0?path.edge(s):path.halfAt(s))+out);if(dry(...path.at(s,o)))return [s,o]}
 return side>0?post(path,line,-1)||[line+1.6,path.edge(line)+.62]:null
}
// Every signal with the place of its mast: on the pavement nearest to the stop line; where there is none on the left, one is enough.
export function masts(){
 const all=[]
 for(const [path,list,tram] of [[main,signals],[opp,oppSignals],...own.map(p=>[...p,true])])for(const l of list)for(const side of tram?[1]:l.rail?[]:[1,-1]){const spot=tram?beside(path,l.s):post(path,l.s,side);if(spot)all.push({path,l,tram,s:spot[0],o:spot[1]})}
 return all
}
export const oppWire=s=>opp.halfAt(s)-.55-1.275-.5
const hang=([x,y],h)=>hanging.push([x,h,-y,hanging.length])
function overhead(scene){
 // What is too small to be told from far off is kept apart, in squares of its own.
 const b=new Batch(),near=new Batch(false,100),r=.011
 const run=(path,from,to,off)=>{for(let s=from;s<to;s+=6)for(const d of [-wire.gap/2,wire.gap/2]){const e=Math.min(to,s+6),[x,y]=path.at(s,off(s)+d),[u,v]=path.at(e,off(e)+d);b.beam([x,wire.height,y],[u,wire.height,v],r,'wire',0xffffff,3)}}
 // What hangs above: the wire this vehicle drives by, or the trolleys' own above a bus.
 const over=[...wire.runs,...sceneryWire.main],oppOver=[...oppWired,...sceneryWire.opp],keep=p=>s=>p.halfAt(s)-.55-1.275-.5,strands=sceneryWire.strands
 for(const [a,z] of over)run(main,a,z,wireOffset);for(const [a,z] of oppOver)run(opp,Math.max(4,a),z,oppWire);for(const p of strands)run(p,0,p.length,keep(p))
 const mast=(path,s,arm)=>{
  const at=frame(path,s,path.edge(s)+.75),[x,y]=at(0,0),[u,v]=at(0,-arm);fixed(x,y)
  b.post(x,y,[[0,.152],[8.4,.095]],'plain',0xb4b5b1);near.post(x,y,[[8.4,.095],[8.43,.07],[8.45,.0]],'plain',0x7d8182);near.post(x,y,[[0,.235],[.10,.232],[.16,.19],[.17,.165]],'plain',0x9b9b96);near.post(x,y,[[1.5,.153],[1.5,.158],[1.56,.158],[1.56,.152]],'plain',0x84898b);near.box(at,-.163,-.135,.55,.95,-.055,.055,'plain',0x9da09d)
  for(const h of [5.92,6.06,7.06])near.post(x,y,[[h,.10],[h,.135],[h+.07,.135],[h+.07,.10]],'plain',0x5f676b)
  b.beam([x,7.1,y],[u,6.15,v],.016,'wire',0xffffff,3);b.beam([x,6.1,y],[u,5.95,v],.034,'metal',0x6a7074,5)
  const arm2=[[0,8.3],[-.12,8.85],[-.5,9.22],[-1.1,9.38],[-1.9,9.42]].map(([r,h])=>{const p=at(0,r);return [p[0],h,p[1]]});for(let i=1;i<arm2.length;i++)b.beam(arm2[i-1],arm2[i],.042,'plain',0xa9adaf,5);b.box(at,-.15,.15,9.34,9.46,-2.5,-1.8,'plain',0x5b6164);hang(at(0,-2.15),9.34)
  for(const d of [-.3,.3]){const [p,q]=at(0,-arm+.25+d);b.beam([p,5.95,q],[p,wire.height,q],.012,'wire',0xffffff,3)}
 }
 // Nor does a post stand in the way of a tram, or in a house.
 const clear=(path,s,off=.75)=>{if(path.cross[Math.round(s)]||!stands(path,s,off))return false;const p=path.at(s,path.edge(s)+off);if([.75,2,4].some(o=>covered(...path.at(s,path.edge(s)+o))))return false;return !railway(...p,1.75)&&!built(...p)}
 for(const [a,z] of over)for(let s=Math.max(8,a-4);s<z;s+=27){let q=s;while(q<s+25&&!clear(main,q))q+=2;if(stops.some(p=>Math.abs(q-p.s+12)<7))q+=14;if(clear(main,q))mast(main,q,main.edge(q)+.75-wireOffset(q)+.25)}
 for(const [a,z] of oppOver)for(let s=Math.max(12,a-4);s<z;s+=27){let q=s;while(q<s+25&&!clear(opp,q))q+=2;if(oppStops.some(p=>Math.abs(q-p.s+12)<7))q+=14;if(clear(opp,q))mast(opp,q,opp.edge(q)+.75-oppWire(q)+.25)}
 for(const p of strands)for(let s=14;s<p.length-6;s+=27)if(clear(p,s))mast(p,s,p.edge(s)+.75-keep(p)(s)+.25)
 // Street lamps on the stretch without wires.
 for(const [path,a,z] of [[main,over],[opp,oppOver]].flatMap(([p,w])=>[...w,[p.length+10]].map(([a],i)=>[p,i?w[i-1][1]+15:10,a-20])))for(let base=a;base<z;base+=32){
  // A post that would stand in a junction moves along to the nearest pavement.
  // Where the rails lie right beside the kerb it stands beyond them.
  let s=null,out=.8;const rusty=path===(outward?main:opp)&&/Paldiski/.test(path.nameAt(base))
  for(const o of rusty?[1.1]:[.8,2.5,3.5,4.5,5.5,6.5,7.5]){s=[0,3,-3,6,-6,9,-9,12,-12].map(d=>base+d).find(s=>s>4&&s<path.length-4&&clear(path,s,o)&&!roofed(...path.at(s))&&!tracked(...path.at(s,path.halfAt(s)+.8)));out=o;if(s!=null||!railway(...path.at(base,path.edge(base)+.8),4))break}
  if(s==null)continue
  if(rusty){
   // The rusty lattice masts that Paldiski maantee kept from its old overhead line.
   const at=frame(path,s,path.edge(s)+1.1),rust=0x7a4a38,H=9.6,leg=(i,y)=>{const w=.30-.19*y/H,[u,v]=at([-1,1,1,-1][i%4]*w,[-1,-1,1,1][i%4]*w);return [u,y,v]}
   fixed(...at(0,0));for(let i=0;i<4;i++){b.beam(leg(i,0),leg(i,H),.035,'metal',rust,4,.022);for(let y=.2,k=0;y<H-.7;y+=.74,k++)near.beam(leg(i+k%2,y),leg(i+1-k%2,y+.74),.013,'metal',rust,3)}
   b.box(at,-.4,.4,0,.32,-.4,.4,'plain',0x8f8d87);for(const d of [-1.5,1.5]){const l=at(0,d);b.beam([...at(0,0).slice(0,1),H,at(0,0)[1]],[l[0],H+.28,l[1]],.026,'metal',0x565b5e,5);b.box(at,-.13,.13,H+.2,H+.32,d*1.1-.3,d*1.1+.3,'plain',0x3f4447);hang(at(0,d*1.3),H+.2)}
   continue
  }
  const at=frame(path,s,path.edge(s)+out),[x,y]=at(0,0),l=at(0,-1.9);fixed(x,y);b.post(x,y,[[0,.088],[1.15,.088],[1.22,.072],[8.4,.052]],'metal',0x8d9498);near.post(x,y,[[0,.15],[.03,.15],[.035,.09]],'metal',0x767d80);near.box(at,-.094,-.06,.5,.9,-.04,.04,'plain',0x7b8387);b.beam([x,8.3,y],[l[0],8.8,l[1]],.035,'metal',0x8d9498,5);b.box(at,-.15,.15,8.72,8.84,-2.5,-1.75,'plain',0xd7dadb);hang(at(0,-2.12),8.72)
 }
 b.finish(scene,{cast:['metal']});near.finish(scene,{cast:['metal'],reach:100})
}
// Whether a mapped house stands on this place.
function built(x,y){
 return city.houses.some(({p})=>{let inside=false;if(Math.abs(p[0]-x)>250||Math.abs(p[1]-y)>250)return false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside;return inside})
}
// Lamps and lines on the streets beside the line, where one can turn off: as far out as the
// city centre is mapped whole, and no nearer than the line's own lamps reach.
function sidestreets(scene){
 const b=new Batch(false,200),Y=.0125,made=[],apart=([x,y],d)=>[main,opp].every(p=>{const q=p.project(x,y);return Math.hypot(q.off)>d||q.s<-4||q.s>p.length+4})
 for(const l of byways){
  if(!l.name||l.back&&l.back.id<l.id||l.length<9)continue
  const mid=l.at(l.length/2);if(![0,.5,1].some(k=>downtown(...l.at(l.length*k)))||!apart(mid,9))continue
  const col=0xffffff,dash=(s,e,o,w=.06)=>{const P=(s,o)=>{const [x,y]=l.at(s,o);return [x,Y,y]};if([s,(s+e)/2,e].some(s=>railway(...l.at(s,o),.8)))return;b.quad(P(s,o-w),P(s,o+w),P(e,o+w),P(e,o-w),'paint',[0,0,.3,(e-s)/4],col)}
  const n=Math.max(l.lanes,l.one?1:2),w=l.wide/n;if(l.wide>6.1)for(let k=1;k<n;k++){const middle=!l.one&&k*2===n;for(let s=8;s<l.length-9;s+=middle&&l.lanes>2?3:9)dash(s,Math.min(l.length-8,s+3),l.wide/2-w*k)}
  for(let s=14;s<l.length-5;s+=31){
   const side=[1,-1].find(d=>{const [x,y]=l.at(s,d*(l.wide/2+.9));return dry(x,y)&&!built(x,y)&&!railway(x,y,1.75)&&apart([x,y],15)&&!made.some(q=>Math.hypot(q[0]-x,q[1]-y)<17)});if(!side)continue
   const at=r=>l.at(s,side*(l.wide/2+.9-r)),[x,y]=at(0),h=at(1.5);made.push([x,y]);fixed(x,y)
   b.post(x,y,[[0,.075],[1.1,.075],[1.16,.06],[7.2,.045]],'metal',0x8d9498,8);b.beam([x,7.1,y],[h[0],7.5,h[1]],.03,'metal',0x8d9498,5)
   b.beam([h[0],7.5,h[1]],[...at(2.1).slice(0,1),7.5,at(2.1)[1]],.085,'plain',0xd7dadb,4);hang(at(1.8),7.45)
  }
 }
 // Behind the houses they are not seen from far.
 b.finish(scene,{cast:['metal'],reach:lite?220:380})
}
// Where the shelters stand: the view from beside the bus rises over them.
export const shelters=[]
const lit=(m,k)=>(m.userData.glow=k,m)
function signs(scene){
 const b=new Batch(),all=[]
 const ad=(h)=>plate(256,384,(c,w,q)=>{c.fillStyle='hsl('+h+' 60% 42%)';c.fillRect(0,0,w,q);c.fillStyle='hsl('+(h+45)+' 80% 70%)';c.beginPath();c.arc(w*.55,q*.4,w*.3,0,7);c.fill();c.fillStyle='#fff';c.fillRect(0,q*.78,w,q*.22)})
 const shelter=(path,s,n,ink)=>{
  const at=frame(path,s,path.halfAt(s)+2.5),w=2.1;shelters.push(at(0,0));for(let x=-w;x<=w+.01;x+=w/3)fixed(...at(x,.72));for(const r of [-.4,.1])fixed(...at(-w,r))
  for(const x of [-w,-w/3,w/3,w])b.beam([at(x,.72)[0],0,at(x,.72)[1]],[at(x,.72)[0],2.42,at(x,.72)[1]],.03,'metal',ink,6)
  b.box(at,-w-.2,w+.2,2.42,2.52,-.75,.9,'plain',ink);b.box(at,-w,w,.3,2.35,.71,.73,'pane');b.box(at,w-.01,w+.01,.3,2.35,-.45,.7,'pane')
  b.box(at,-w-.09,-w+.09,.2,2.3,-.62,.68,'plain',ink)
  for(const d of [1,-1]){const m=new T.Mesh(new T.PlaneGeometry(1.14,1.78),lit(ad(n*67%360+(d>0?0:140)),.95)),[u,v]=at(-w+d*.1,.03);m.position.set(u,1.3,-v);m.rotation.y=path.heading(s)+d*Math.PI/2;all.push(m)}
  b.box(at,-1.5,1.4,.55,.61,.28,.6,'plain',0x8a6a4a);for(const x of [-1.3,1.2])b.box(at,x-.04,x+.04,.14,.55,.3,.56,'metal',ink)
  b.box(at,w+.5,w+.95,.14,.95,.2,.62,'plain',0x2e3336)
 }
 for(const [path,list] of halts||[[main,stops],[opp,oppStops]])list.forEach((st,n)=>{
  // The other way's stops stand there too, unless both ways share that very street.
  if(path===opp){const q=main.project(...opp.at(st.s,opp.halfAt(st.s)));if(st.s>opp.length-12||q.s>0&&q.s<main.length&&Math.abs(q.off)<main.halfAt(q.s)+3&&Math.cos(main.heading(q.s)-opp.heading(st.s))>0)return}
  // Dark glass shelter with a lit poster at one end and the tall stop marker beside it.
  // Where a house comes close to the pavement it stands a little further along, or not at all.
  const spot=[9,11,13,15,7].find(d=>(!railed||roomy(path,st.s-d))&&![-2.3,0,2.3].some(a=>[1.7,3.3].some(o=>railway(...path.at(st.s-d+a,path.halfAt(st.s-d+a)+o),1.75)))&&![-2.6,-1.3,0,1.3,2.6].some(a=>[1.6,2.6,3.7,4.5].some(o=>built(...path.at(st.s-d+a,path.halfAt(st.s-d+a)+o))))),ink=0x24292c
  // Under a roof of its own (kohad.js) people need no other.
  if(spot&&!roofed(...path.at(st.s))&&!covered(...path.at(st.s-spot,path.halfAt(st.s-spot)+2.5)))shelter(path,st.s-spot,n,ink)
  const pole=frame(path,st.s+.4,path.halfAt(st.s)+.75);fixed(...pole(0,0));b.box(pole,-.07,.07,.1,3.0,-.21,.21,'plain',ink)
  const art=plate(128,912,c=>{c.fillStyle='#22282b';c.fillRect(0,0,128,912);c.fillStyle='#fff';c.beginPath();c.arc(64,70,50,0,7);c.fill();c.fillStyle=railed?'#d2342c':'#1b7fce';c.beginPath();c.arc(64,70,42,0,7);c.fill();c.fillStyle='#fff';if(railed){c.lineWidth=4;c.strokeStyle='#fff';c.beginPath();c.moveTo(52,34);c.lineTo(64,42);c.lineTo(76,34);c.stroke()}c.fillRect(42,48,44,38);c.fillStyle=railed?'#d2342c':'#1b7fce';c.fillRect(47,54,34,14);c.fillStyle='#fff';for(const x of [48,74])c.fillRect(x,86,7,7);c.textAlign='center';c.font='bold 58px Arial';c.fillText(number(line.no),64,196);c.save();c.translate(64,470);c.rotate(-Math.PI/2);c.font='bold 50px Arial';c.textBaseline='middle';c.fillText(st.name,0,0,400);c.restore();c.fillStyle='#e9eef0';c.fillRect(16,700,96,140)})
  for(const d of [1,-1]){const m=new T.Mesh(new T.PlaneGeometry(.4,2.85),lit(art,.42)),[u,v]=pole(-.078*d,0);m.position.set(u,1.56,-v);m.rotation.y=path.heading(st.s)-d*Math.PI/2;all.push(m)}
  // Only Hipodroom has its kerb painted.
  if(st.name==='Hipodroom')for(let s=st.s-16;s<st.s+3;s+=2){const P=(t,o,y)=>{const [x,n]=path.at(t,path.halfAt(t)+o);return [x,y,n]};b.quad(P(s,-.004,0),P(s+2,-.004,0),P(s+2,-.004,kerbH+.02),P(s,-.004,kerbH+.02),'plain',[0,0,1,1],0xc99a35);b.quad(P(s,0,kerbH+.02),P(s,.17,kerbH+.02),P(s+2,.17,kerbH+.02),P(s+2,0,kerbH+.02),'plain',[0,0,1,1],0xc99a35)}
 })
 // One place to leave a bicycle, behind the pavement past the first stop that has room for it.
 const OUT=4.7,rack=s=>{
  const at=frame(main,s,main.halfAt(s)+OUT),Y=.13,steel=0x9aa1a5,P=(f,r,y)=>{const [x,z]=at(f,r);return [x,y,z]}
  for(let f=-1.6;f<1.61;f+=.8){b.beam(P(f,-.36,Y),P(f,-.36,Y+.78),.024,'metal',steel,6);b.beam(P(f,.36,Y),P(f,.36,Y+.78),.024,'metal',steel,6);b.beam(P(f,-.36,Y+.78),P(f,.36,Y+.78),.024,'metal',steel,6)}
  const bikes=[[-1.47,0x9b2b25,.09,1],[-.66,0x2a5d8f,-.08,-1],[.94,0x3d6b4b,.1,1]].map(([f,c,lean,way])=>{const [x,z]=at(f,-.02*way),[u,w]=at(f,way),o=new T.Object3D();o.position.set(x,Y-.02,-z);o.rotation.set(0,Math.atan2(u-x,-(w-z)),lean,'YXZ');o.updateMatrix();return parked(c).applyMatrix4(o.matrix)})
  const m=new T.Mesh(mergeGeometries(bikes),new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.3}));m.geometry.computeBoundingSphere();m.castShadow=true;scene.add(m)
  const mark=plate(128,128,c=>{c.fillStyle='#1b64b0';c.fillRect(0,0,128,128);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=7;c.lineJoin='round';for(const x of [34,94]){c.beginPath();c.arc(x,84,21,0,7);c.stroke()}c.beginPath();c.moveTo(34,84);c.lineTo(52,50);c.lineTo(84,50);c.lineTo(94,84);c.moveTo(52,50);c.lineTo(66,84);c.lineTo(84,50);c.moveTo(46,40);c.lineTo(58,40);c.moveTo(80,36);c.lineTo(92,36);c.lineTo(84,50);c.stroke()}),pole=P(-2.15,0,Y)
  b.beam(pole,[pole[0],2.5,pole[2]],.03,'metal',steel,6)
  for(const d of [1,-1]){const g=new T.Mesh(new T.PlaneGeometry(.5,.5),lit(mark,.35)),[x,z]=at(-2.15-.035*d,0);g.position.set(x,2.2,-z);g.rotation.y=main.heading(s)+d*Math.PI/2+Math.PI;all.push(g)}
 }
 const room=!railed&&stops.find(st=>!roofed(...main.at(st.s))&&[-2.6,-1.3,0,1.3,2.6].every(a=>[3.6,4.7,5.8].every(o=>{const [x,y]=main.at(st.s+8+a,main.halfAt(st.s+8+a)+o);return !built(x,y)&&dry(x,y)&&!covered(x,y)})))
 if(room)rack(room.s+8)
 gather(scene,all)
 b.finish(scene,{cast:['plain','metal']})
}
// ---- Traffic lights. One head and one mast are modelled once and shared by all.
// In the model the lamps look along −X, Y is up and Z points to the right.
const lampY=[3.30,2.98,2.66],face=-.335
function tinted(g,hex){const c=new T.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3);g=g.index?g.toNonIndexed():g;const m=g.attributes.position.count,b=new Float32Array(m*3);for(let i=0;i<m;i++)c.toArray(b,i*3);g.setAttribute('color',new T.BufferAttribute(b,3));return g}
const rounded=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
// A flat shape pushed out between two depths along X.
const pressed=(shape,x0,x1,y,bevel=0)=>{const g=new T.ExtrudeGeometry(shape,{depth:x1-x0-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:6});g.translate(0,0,x0+bevel);g.rotateY(Math.PI/2);g.translate(0,y,0);return g}
// The hood over a lamp is longest at the top and open below.
function hood(y,n=26){
 const P=[],I=[]
 for(let i=0;i<=n;i++){const a=-.62+i/n*(Math.PI+1.24),up=Math.max(0,Math.sin(a)),len=.055+.175*up**.7;for(const r of [.119,.1225])for(const [x,f] of [[-.318,1],[-.318-len,1.05]])P.push(x,y+Math.sin(a)*r*f-(x<-.4?.010:0),Math.cos(a)*r*f)}
 for(let i=0;i<n;i++){const k=i*4;for(const [a,b,c,d] of [[0,1,5,4],[2,6,7,3],[1,3,7,5]])I.push(k+a,k+b,k+c,k+a,k+c,k+d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g
}
function head(){
 const l=[],black=0x24292c,put=(g,c)=>l.push(tinted(g,c))
 // The board behind, with its white edge.
 const rim=rounded(.60,1.24,.11);rim.holes.push(rounded(.545,1.185,.085));put(pressed(rounded(.585,1.225,.10),-.200,-.188,lampY[1]),0x090a0b);put(pressed(rim,-.206,-.186,lampY[1]),0xe9ebe8)
 for(const y of lampY){
  put(pressed(rounded(.272,.284,.055),-.320,-.125,y,.012),black)
  put(new T.TorusGeometry(.112,.009,8,36).rotateY(Math.PI/2).translate(-.322,y,0),0x3a4044)
  put(hood(y),0x2b3034)
 }
 // Brackets that hold it to the mast, and a button for people on foot.
 for(const y of [3.36,2.60]){put(new T.BoxGeometry(.13,.045,.055).translate(-.085,y,0),0x2a2f32);put(new T.CylinderGeometry(.074,.074,.05,20).translate(0,y,0),0x2a2f32);for(const z of [-.078,.078])put(new T.CylinderGeometry(.009,.009,.06,8).translate(.0,y,z),0x9aa0a3)}
 put(pressed(rounded(.10,.185,.022),-.125,-.055,1.08,.008),0xe3a90c);put(new T.CylinderGeometry(.027,.030,.014,22).rotateZ(Math.PI/2).translate(-.131,1.055,0),0x15181a);put(new T.CylinderGeometry(.006,.006,.006,10).rotateZ(Math.PI/2).translate(-.128,1.125,0),0xd8281c)
 return mergeGeometries(l)
}
function mast(){
 const l=[],put=(g,c)=>l.push(tinted(g,c)),steel=0x8f979b
 put(new T.CylinderGeometry(.054,.062,3.42,22).translate(0,1.83,0),steel);put(new T.CylinderGeometry(.084,.084,.95,24).translate(0,.59,0),0x858d91);put(new T.CylinderGeometry(.060,.084,.07,24).translate(0,1.10,0),0x858d91)
 put(new T.SphereGeometry(.056,20,8,0,7,0,Math.PI/2).scale(1,.6,1).translate(0,3.54,0),0x23282b)
 put(pressed(rounded(.085,.34,.018),.066,.089,.62,.003),0x737b7f);put(new T.CylinderGeometry(.007,.007,.006,8).rotateZ(Math.PI/2).translate(.091,.74,0),0x2a2e30)
 put(new T.BoxGeometry(.30,.022,.30).translate(0,.125,0),0x767d80);for(const x of [-.115,.115])for(const z of [-.115,.115]){put(new T.CylinderGeometry(.015,.015,.020,6).translate(x,.146,z),0xa9afb1);put(new T.CylinderGeometry(.008,.008,.045,8).translate(x,.158,z),0x8d9396)}
 for(let k=0;k<4;k++)put(new T.BoxGeometry(.055,.075,.009).translate(.105,.172,0).rotateY(k*Math.PI/2+Math.PI/4),0x7d8588)
 put(new T.BoxGeometry(.46,.14,.46).translate(0,.045,0),0x9b9992)
 return mergeGeometries(l)
}
// Lenses: a field of small diodes behind ribbed glass, lit or dark.
function lensArt(hex,lit){
 return canvas(128,128,c=>{
  const k=new T.Color(hex),css=(f,w=0)=>'rgb('+[k.r,k.g,k.b].map(v=>Math.round(255*Math.min(1,(v**.4545)*f+w))).join()+')',g=c.createRadialGradient(58,50,4,64,64,64)
  if(lit){g.addColorStop(0,css(1,.35));g.addColorStop(.45,css(1,.08));g.addColorStop(1,css(.72))}else{g.addColorStop(0,css(.20,.03));g.addColorStop(.7,css(.11,.015));g.addColorStop(1,css(.05))}
  c.fillStyle=g;c.fillRect(0,0,128,128)
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){const X=4+x*10+(y%2)*5,Y=4+y*10;if(Math.hypot(X-64,Y-64)>60)continue;c.beginPath();c.arc(X,Y,3.1,0,7);c.fillStyle=lit?css(1,.42):css(.30,.035);c.fill()}
  if(!lit){const h=c.createLinearGradient(0,8,0,60);h.addColorStop(0,'rgba(215,230,240,.34)');h.addColorStop(1,'rgba(215,230,240,0)');c.fillStyle=h;c.beginPath();c.ellipse(64,32,46,22,0,0,7);c.fill()}
 })
}
// The whole signal as it is seen from further off: a board, a case and a mast.
function plain(){
 const l=[],put=(g,c)=>l.push(tinted(g,c)),y=lampY[1]
 put(pressed(rounded(.60,1.24,.11),-.198,-.186,y),0xe9ebe8);put(pressed(rounded(.545,1.185,.085),-.206,-.196,y),0x090a0b);for(const q of lampY)put(hood(q,10),0x2b3034);put(new T.BoxGeometry(.07,.185,.10).translate(-.09,1.08,0),0xe3a90c);put(new T.BoxGeometry(.13,.93,.27).translate(-.262,y,0),0x24292c)
 put(new T.CylinderGeometry(.054,.062,3.42,8).translate(0,1.83,0),0x8f979b);put(new T.CylinderGeometry(.084,.084,.95,8).translate(0,.59,0),0x858d91);put(new T.BoxGeometry(.46,.14,.46).translate(0,.045,0),0x9b9992)
 for(const h of [3.36,2.60])put(new T.BoxGeometry(.13,.045,.055).translate(-.085,h,0),0x2a2f32)
 return mergeGeometries(l)
}
const APART=120
function lights(scene){
 const glow={red:0xff2a1c,amber:0xffa51e,green:0x1fe67a},keys=Object.keys(glow),posts=[],H=head(),M=mast()
 const basic=o=>new T.MeshBasicMaterial({toneMapped:false,...o}),dim=Object.fromEntries(keys.map(k=>[k,basic({map:lensArt(glow[k],false)})])),on=Object.fromEntries(keys.map(k=>[k,basic({map:lensArt(glow[k],true)})]))
 const lens=new T.CircleGeometry(.108,32);{const p=lens.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.016*(1-(p.getX(i)**2+p.getY(i)**2)/.108**2))}
 const soft=canvas(64,64,c=>{const g=c.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.3,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)})
 const halo=Object.fromEntries(keys.map(k=>[k,basic({map:soft,color:glow[k],transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})])),veil=new T.PlaneGeometry(.62,.62)
 // From further off the three lamps are one piece, in the colours their pictures come to.
 const mean=t=>{const {width:w,height:h}=t.image,d=t.image.getContext('2d').getImageData(0,0,w,h).data,c=new T.Color(),s=new T.Color(0,0,0);let n=0;for(let i=0;i<d.length;i+=64){s.add(c.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,T.SRGBColorSpace));n++}return s.multiplyScalar(1/n)}
 const T4=railed&&basic({map:canvas(64,64,c=>{c.fillStyle='#10181d';c.fillRect(0,0,64,64);c.strokeStyle='#e9eef0';c.lineWidth=4;c.strokeRect(3,3,58,58);c.fillStyle='#fff';c.fillRect(15,15,34,9);c.fillRect(27.5,15,9,36)})})
 const tone=keys.map(k=>[mean(dim[k].map),mean(on[k].map)]),lit=(a,k)=>a===k||a==='redamber'&&k!=='green',P=plain(),bulbs=basic({vertexColors:true}),shown={}
 const paint=(g,a)=>{const c=g.attributes.color,n=c.count/3;keys.forEach((k,j)=>{const t=tone[j][lit(a,k)?1:0],q=lit(a,k)?1:1-.78*night.dark.value;for(let i=0;i<n;i++)c.setXYZ(j*n+i,t.r*q,t.g*q,t.b*q)});c.needsUpdate=true;return g}
 const three=a=>shown[a]??=paint(mergeGeometries(lampY.map(y=>tinted(new T.CircleGeometry(.108,12).rotateY(-Math.PI/2).translate(face,y,0),0xffffff))),a)
 for(const {path,l,tram,s,o} of masts()){
  const at=frame(path,s,o),[x,y]=at(0,0)
  const turn=path.heading(l.s),ball=new T.Sphere(new T.Vector3(x,2,-y),3),add=(g,m,f,up)=>{const q=new T.Mesh(g,m),[u,v]=at(f,0);q.position.set(u,up,-v);q.userData.ball=ball;q.userData.reach=APART;scene.add(q);return q}
  for(const [g,m] of [[H,mats.plain],[M,mats.metal]]){const q=add(g,m,0,0);q.rotation.y=turn;q.castShadow=q.receiveShadow=true}
  const set=keys.map((k,i)=>{const m=add(lens,dim[k],face,lampY[i]);m.rotation.y=turn-Math.PI/2;return [k,m]}),shine=add(veil,halo.red,face-.16,lampY[0]);shine.rotation.y=turn-Math.PI/2;shine.userData.reach=300
  const small=add(P,mats.plain,0,0),row=add(three('red'),bulbs,0,0);for(const q of [small,row]){q.rotation.y=turn;q.userData.from=APART;q.userData.reach=300}small.receiveShadow=true
  // Above the lamps that are only for trams stands a T.
  if(tram){const p=add(new T.PlaneGeometry(.34,.34),T4,-.21,3.86);p.rotation.y=turn-Math.PI/2;const back=add(new T.BoxGeometry(.02,.36,.36),mats.plain,-.19,3.86);back.rotation.y=turn}
  posts.push({l,set,shine,row})
 }
 let was=0
 return time=>{
  if(was!==night.dark.value){was=night.dark.value;for(const k of keys)dim[k].color.setScalar(1-.78*was);for(const a in shown)paint(shown[a],a)}
  for(const {l,set,shine,row} of posts){const a=aspect(l,time);if(set.shown===a)continue;set.shown=a;for(const [k,m] of set)m.material=lit(a,k)?on[k]:dim[k];row.geometry=three(a);const k=a==='redamber'?'red':a;shine.material=halo[k];shine.position.y=lampY[keys.indexOf(k)];standing(shine)}}
}
// Railway bridges over the streets. Where the street runs along on the same bridge its tracks
// (`street`) lie on the ground like the others.
let known
const spans=()=>known??=city.bridges.map(line=>{
 const n=line.length,A=[line[0],line[1]],B=[line[n-2],line[n-1]],l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/l,(B[1]-A[1])/l],mid=[(A[0]+B[0])/2,(A[1]+B[1])/2]
 return {A,B,l,u,mid,street:[main,opp].some(p=>{const q=p.project(...mid),h=p.heading(q.s);return Math.abs(q.off)<p.halfAt(q.s)+14&&Math.abs(Math.cos(h)*u[0]+Math.sin(h)*u[1])>.9})}
})
const within=(rings,x,y)=>{let on=false;for(const p of rings)for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on}
// Whether people or cars go here.
const trodden=(x,y)=>paved(x,y)||city.cells.some(c=>c.i===Math.floor(x/city.cell)&&c.j===Math.floor(y/city.cell)&&[...c.walk,...c.asphalt].some(p=>within(p,x,y)))
// The track that goes on from the end of a bridge, a point for every six metres.
function track([x,y],[ux,uy],far=170){
 const pts=[[x,y]],left=city.rails.filter(r=>r[0]==='rail').map(r=>r[1]);let l=0
 for(let turn=0;turn<6&&l<far;turn++){
  const [ex,ey]=pts[pts.length-1],on=left.map(r=>{const n=r.length;for(const back of [false,true]){const i=back?n-2:0;if(Math.hypot(r[i]-ex,r[i+1]-ey)<1){const k=back?n-4:2;if((r[k]-r[i])*ux+(r[k+1]-r[i+1])*uy>0)return [r,back]}}}).find(Boolean);if(!on)break
  left.splice(left.indexOf(on[0]),1);const p=[];for(let i=0;i<on[0].length;i+=2)p.push([on[0][i],on[0][i+1]]);if(on[1])p.reverse()
  for(const q of p.slice(1)){const e=pts[pts.length-1];l+=Math.hypot(q[0]-e[0],q[1]-e[1]);pts.push(q)}
 }
 const out=[];let at=0,need=0
 for(let i=0;i+1<pts.length;i++){const [a,b]=[pts[i],pts[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(need<=at+d&&need<=far){const k=(need-at)/d;out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);need+=6}at+=d}
 return out
}
function bridges(scene){
 concrete();const b=new Batch(),stone=0x9a978f,W=2.35
 for(const {A,B,l,u,mid,street} of spans()){
  const at=(f,r)=>[A[0]+u[0]*f+u[1]*r,A[1]+u[1]*f-u[0]*r],low=height(...mid)
  if(street)continue
  // A bridge is level, whatever the ground does under it.
  b.rise=low+1
  b.box(at,-1,l+1,5.4,5.75,-W,W,'beton',stone);b.box(at,-1,l+1,5.75,5.95,-W-.2,W+.2,'beton',0xb0ada4);for(const r of [-1.55,0,1.55])b.box(at,-1,l+1,4.75,5.4,r-.28,r+.28,'beton',0x8f8c84)
  for(const r of [-W-.1,W+.1]){for(const y of [6.45,6.95])b.beam([at(-1,r)[0],y,at(-1,r)[1]],[at(l+1,r)[0],y,at(l+1,r)[1]],y>6.5?.035:.02,'metal',0x5d6468,5);for(let f=0;f<=l;f+=2)b.beam([at(f,r)[0],5.9,at(f,r)[1]],[at(f,r)[0],6.95,at(f,r)[1]],.025,'metal',0x5d6468,4)}
  for(const r of [-.76,.76])b.box(at,-1,l+1,5.95,6.1,r-.035,r+.035,'steel',0x9a8f86)
  b.rise=0
  // At each end an abutment, and behind it the embankment going down to the lie of the land.
  // Its sides are grassy slopes, or walls where a street leaves no room for them.
  for(const [E,w] of [[A,[-u[0],-u[1]]],[B,u]]){
   const P=track(E,w),n=P.length;if(n<3)continue
   const rows=P.map(([x,y],i)=>{
    const p=P[Math.max(0,i-1)],q=P[Math.min(n-1,i+1)],d=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/d,ny=-(q[0]-p[0])/d,f=i*6,own=height(x,y),up=Math.max(.12,(low+5.95-Math.max(0,f-6)*.012-own)*Math.min(1,(n-1-i)/6)),top=own+up
    const point=(r,z)=>{const e=x+nx*r,g=y+ny*r;return [e,z==null?-.1:Math.max(.05,z-height(e,g)),g]}
    const toe=[-1,1].map(s=>{let t=up*1.5;while(t>.3&&[.25,.6,1].some(k=>{const [e,,g]=point(s*(2.6+t*k+.4*k));return trodden(e,g)}))t-=.6;return Math.max(.15,t)})
    return {point,top,up,toe}
   })
   for(let i=0;i+1<n;i++){
    const a=rows[i],c=rows[i+1];b.quad(a.point(-2.6,a.top),a.point(2.6,a.top),c.point(2.6,c.top),c.point(-2.6,c.top),'beton',[0,0,1,1],0x77726a)
    for(const o of [-.76,.76])b.quad(a.point(o-.035,a.top+.15),a.point(o+.035,a.top+.15),c.point(o+.035,c.top+.15),c.point(o-.035,c.top+.15),'steel',[0,0,1,1],0x9a8f86)
    ;[-1,1].forEach((s,k)=>{
     const steep=a.toe[k]+c.toe[k]<.6*(a.up+c.up),[x,,y]=a.point(0),cell='grass#'+Math.floor(x/city.cell)+','+Math.floor(y/city.cell),mat=steep?'beton':mats[cell]?cell:'farland',o=a.point(s*2.6,a.top),p=c.point(s*2.6,c.top),q=c.point(s*(2.6+c.toe[k])),r=a.point(s*(2.6+a.toe[k]))
     b.quad(...(s>0?[r,q,p,o]:[o,p,q,r]),mat,[0,0,1,1],steep?stone:0xffffff)
    })
   }
   // The face towards the street, with its corners cut to the slopes.
   const a=rows[0],fore=(r,z)=>{const p=a.point(r,z);return [p[0]-w[0]*1,p[1],p[2]-w[1]*1]}
   b.quad(fore(-2.6),fore(2.6),fore(2.6,a.top),fore(-2.6,a.top),'beton',[0,0,1,1],stone);for(const [s,t] of [[-1,a.toe[0]],[1,a.toe[1]]]){b.quad(fore(s*2.6),fore(s*(2.6+t)),fore(s*2.6,a.top),fore(s*2.6,a.top),'beton',[0,0,1,1],stone);b.quad(fore(s*2.6,a.top),fore(s*(2.6+t)),a.point(s*(2.6+t)),a.point(s*2.6,a.top),'beton',[0,0,1,1],0xb0ada4)}
   b.quad(fore(-2.6,a.top),fore(2.6,a.top),a.point(2.6,a.top),a.point(-2.6,a.top),'beton',[0,0,1,1],0x77726a)
  }
 }
 viaducts(b);if(town==='44')overpass(b);b.finish(scene,{cast:['beton']})
}
// Streets that go over ours (city.viaducts, line 2 at Ülemiste): half the width, then points of the middle with the height of
// the road above the sea and whether the way on from there is open below. The rest stands on walls down to the ground.
function viaducts(b){
 for(const [W,...P] of city.viaducts||[]){
  const base=P[0][2],n=P.length,foot=W<4,DEEP=foot?.8:1.15,road=foot?0x9a978f:0x5b5e61,stone=0xa09d95,edge=0xb4b1a8;b.rise=base+1
  const side=P.map(([x,y],i)=>{const p=P[Math.max(0,i-1)],q=P[Math.min(n-1,i+1)],d=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[1]-p[1])/d,-(q[0]-p[0])/d]})
  const put=(i,k,r,up)=>{const j=Math.min(n-1,i+1),[x,y,z]=P[i],[u,v,w]=P[j],nx=side[i][0]+(side[j][0]-side[i][0])*k,ny=side[i][1]+(side[j][1]-side[i][1])*k;return [x+(u-x)*k+nx*r,z+(w-z)*k+up-base,y+(v-y)*k+ny*r]}
  const floor=p=>[p[0],height(p[0],p[2])-base-.25,p[2]]
  for(let i=0;i+1<n;i++){
   const open=P[i][3],l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),m=Math.max(1,Math.round(l/(open?18:9)))
   for(let j=0;j<m;j++){
    const f=j/m,g=(j+1)/m,q=(r,up)=>[put(i,f,r,up),put(i,g,r,up)],[a,c]=q(-W,0),[d,e]=q(W,0);b.quad(a,d,e,c,'beton',[0,0,1,1],road)
    if(!foot)for(const r of [-.12,W-.45,.45-W]){const [o,p]=q(r,.02),[t,u]=q(r+.12,.02);b.quad(o,t,u,p,'beton',[0,0,1,1],0xd8d8d2)}
    for(const s of [-1,1]){
     // Outer face, the kerb with its inner face, and the rail on top.
     const [o,p]=q(s*W,.55),low=open?q(s*W,-DEEP):q(s*W,0).map(floor),[r,t]=low;b.quad(...(s>0?[r,t,p,o]:[o,p,t,r]),'beton',[0,0,1,1],stone)
     const [x,y]=q(s*(W-.3),.55),[v,w]=q(s*(W-.3),0);b.quad(...(s>0?[x,o,p,y]:[o,x,y,p]),'beton',[0,0,1,1],edge);b.quad(...(s>0?[x,y,w,v]:[v,w,y,x]),'beton',[0,0,1,1],edge)
     const [h,k]=q(s*(W-.15),1.1);b.beam(h,k,.045,'metal',0x6a7074,5);for(let z=0;z<1;z+=1/Math.max(1,Math.round(l/m/3)))b.beam(put(i,f+(g-f)*z,s*(W-.15),.5),put(i,f+(g-f)*z,s*(W-.15),1.1),.035,'metal',0x6a7074,4)
    }
    if(open){const [o,p]=q(-W,-DEEP),[r,t]=q(W,-DEEP);b.quad(o,p,t,r,'beton',[0,0,1,1],0x7d7a73);for(const r of [-W*.55,0,W*.55])for(const s of [-1,1]){const [u,v]=q(r+s*.3,-DEEP),[x,y]=q(r+s*.3,-DEEP-.45);b.quad(...(s>0?[x,y,v,u]:[u,v,y,x]),'beton',[0,0,1,1],0x86837b)}}
   }
   // The walls that close the solid ends below the deck.
   if(open&&!P[i-1]?.[3]||!open&&P[i-1]?.[3]){const s=open?1:-1,a=put(i,0,-W*s,-.05),d=put(i,0,W*s,-.05);b.quad(floor(a),floor(d),d,a,'beton',[0,0,1,1],0x918e86)}
   // Posts stand where nobody drives.
   if(open)for(let f=9,last=-99;f<l-3;f++){
    const at=[-.6,0,.6].map(r=>put(i,f/l,W*r,-DEEP));if(f-last<14||at.some(([x,,y])=>[0,1,2,3,4,5,6,7].some(k=>paved(x+Math.cos(k*.785)*1.1,y+Math.sin(k*.785)*1.1))))continue
    last=f;for(const p of at)b.beam(floor(p),p,.45,'beton',0x9a978f,10)
   }
  }
  b.rise=0
 }
}
// Varraku sild carries line 44 over Laagna tee. Below it the ground of the map stops short of the deck (tools/korgus5.py leaves a strip out),
// so here are the sides of the bridge, dark underneath with the ends in stone, the rail, and the strip of ground up to them. Metres along
// 44v and to its right; the width is from the aerial photo.
function overpass(b){
 const path=outward?main:opp,A=7218,B=7289,N=24,base=height(...path.at(7254,0));b.rise=base+1
 const at=(s,off,up)=>{const [x,y]=path.at(s,off);return [x,up-base,y]},quad=(k,p,q,r,t,ink)=>b.quad(...(k>0?[p,q,r,t]:[q,p,t,r]),'beton',[0,0,1,1],ink)
 for(const [edge,far,k] of [[5.8,17,1],[-9.6,-21,-1]]){
  const P=Array.from({length:N+1},(_,i)=>{const s=A+(B-A)*i/N,ground=height(...path.at(s,far)),top=height(...path.at(s,edge-k*1.8))+.1;return {s,top,ground:Math.min(ground,top-.1),road:paved(...path.at(s,far+k*1.5))}})
  P.forEach((p,i)=>{
   fixed(...path.at(p.s,edge-k*.3))
   b.beam(at(p.s,edge-k*.15,p.top+.3),at(p.s,edge-k*.15,p.top+1.1),.035,'metal',0x6a7074,4);if(i===N)return
   const q=P[i+1],e=edge-k*.3,low=Math.min(p.top-1.15,q.top-1.15),deep=low-Math.max(p.ground,q.ground)
   // The ground goes on under the bridge as level as it reaches it, with its own photo.
   const [x,y]=path.at(p.s,(edge+far)/2),name=(p.road&&q.road?'asphalt':'grass')+'#'+Math.floor(x/city.cell)+','+Math.floor(y/city.cell),strip=[at(p.s,far,p.ground),at(q.s,far,q.ground),at(q.s,edge-k*.6,q.ground),at(p.s,edge-k*.6,p.ground)]
   b.quad(...(k>0?strip:[strip[1],strip[0],strip[3],strip[2]]),name in mats?name:'farland',[0,0,.5,2])
   // The deck's own face, the kerb under the rail, and what is seen below.
   const foot=v=>deep>0?v.top-1.15:v.ground
   quad(k,at(p.s,edge,foot(p)),at(q.s,edge,foot(q)),at(q.s,edge,q.top+.35),at(p.s,edge,p.top+.35),0xa09d95)
   quad(k,at(p.s,edge,p.top+.35),at(q.s,edge,q.top+.35),at(q.s,e,q.top+.35),at(p.s,e,p.top+.35),0xb4b1a8)
   quad(-k,at(p.s,e,p.top-.1),at(q.s,e,q.top-.1),at(q.s,e,q.top+.35),at(p.s,e,p.top+.35),0xb4b1a8)
   b.beam(at(p.s,edge-k*.15,p.top+1.1),at(q.s,edge-k*.15,q.top+1.1),.045,'metal',0x6a7074,5)
   if(deep>0)quad(k,at(p.s,edge-k*.6,p.ground),at(q.s,edge-k*.6,q.ground),at(q.s,edge-k*.6,q.top-1.15),at(p.s,edge-k*.6,p.top-1.15),deep>3.2?0x24272a:0x918e86)
  })
  // The bank at either end, from that ground up to the lie of the land.
  for(const [p,side] of [[P[0],-1],[P[N],1]])for(let j=0;j<8;j++){
   const o=edge+(far-edge)*j/8,u=edge+(far-edge)*(j+1)/8,[x,y]=path.at(p.s,o),name='grass#'+Math.floor(x/city.cell)+','+Math.floor(y/city.cell),up=v=>Math.max(p.ground,height(...path.at(p.s,v))+.12),w=[at(p.s,o,p.ground-.1),at(p.s,u,p.ground-.1),at(p.s,u,up(u)),at(p.s,o,up(o))]
   b.quad(...(side*k<0?[w[1],w[0],w[3],w[2]]:w),name in mats?name:'farland',[0,0,.3,.7])
  }
  // Posts stand beside the carriageways, never on them.
  for(let i=1;i<N;i++)if(!P[i].road&&(P[i-1].road||P[i+1].road)&&P[i].top-P[i].ground>4)b.beam(at(P[i].s,edge-k*.5,P[i].ground),at(P[i].s,edge-k*.5,P[i].top-1.1),.4,'beton',0x9a978f,10)
 }
 b.rise=0
}
// How high the outside camera may be here without ending up inside a bridge.
export function headroom(x,z){
 if(roofed(x,-z))return 4
 const y=-z;let d=Math.min(vault(x,y),deck(x,y))
 for(const [w,...p] of city.viaducts||[])for(let i=0;i+1<p.length;i++){const [a,b]=p[i],u=p[i+1][0]-a,v=p[i+1][1]-b,k=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)));d=Math.min(d,Math.max(0,Math.hypot(a+u*k-x,b+v*k-y)-w+2))}
 for(const {A,u,l,street} of spans()){if(street)continue;const k=Math.max(0,Math.min(l,(x-A[0])*u[0]+(y-A[1])*u[1]));d=Math.min(d,Math.hypot(A[0]+u[0]*k-x,A[1]+u[1]*k-y))}
 return 3.9+Math.max(0,d-4)*.45
}
// Called as the trolley moves: shows what is near, fetches ground photographs ahead
// and lets go of those left behind.
const still=[],loader=new T.TextureLoader()
// Below one, what is not seen from far away anyway goes sooner and the light shapes come nearer (main.js, `ease`).
let share=1
export const thin=k=>{share=k}
// All at once, or a fifteenth of it in each frame: slices overlap a little, so that the near
// and the light shape of a thing, which stand side by side in the list, change places together.
export function surroundings(x,z,part=-1){
 const n=still.length,size=Math.ceil(n/15),from=part<0?0:part*size,to=part<0?n:Math.min(n,from+size+8)
 for(let i=from;i<to;i++){const o=still[i],b=o.userData.ball??=(o.boundingSphere??o.geometry?.boundingSphere)?.clone()??new T.Sphere(o.position.clone(),2);const d=Math.hypot(b.center.x-x,b.center.z-z)-b.radius;const far=o.userData.reach||300;o.visible=d<(far<600?far*share:far)&&!(d<o.userData.from*share);if(o.userData.shade)o.castShadow=d<o.userData.shade;
  // The small pictures of the rear-view cameras leave out what is far away (layer 1).
  if(!o.children.length)o.layers.set(d>(o.userData.fine?30:/^(lehed|okkad|tyvi|kasetoht)/.test(o.material?.name)?(lite?50:75):lite?110:150)?1:0)}
 if(part>0)return
 const wait=[]
 for(const p of photos){
  const S=city.cell,d=Math.hypot(Math.max(p.c.i*S-x,0,x-(p.c.i+1)*S),Math.max(p.c.j*S+z,0,-z-(p.c.j+1)*S))
  if(d<(lite?260:420)&&!p.state&&!p.c.nofoto){p.state=1;const turn=p.turn=(p.turn||0)+1;p.ready=fetched(loader,'street/maa_'+p.c.i+'_'+p.c.j+'.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(p.state&&p.turn===turn)p.photo.value=p.image=t;else t.dispose()}).catch(()=>{if(p.turn===turn)p.state=0})}
  else if(d>(lite?420:760)&&p.state){p.state=0;if(p.image){p.photo.value=p.flat;p.image.dispose();p.image=null}}
  if(p.state&&d<250)wait.push(p.ready)
 }
 return Promise.all(wait)
}
// For what is put on the street after it has been built.
export function settled(scene,o){if(o.geometry&&!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();scene.add(standing(o));still.push(o)}
// The ground photographs the start will wait for, asked for early.
export function nearby(x,z){const S=city.cell;for(const c of city.cells)if(Math.hypot(Math.max(c.i*S-x,0,x-(c.i+1)*S),Math.max(c.j*S+z,0,-z-(c.j+1)*S))<250&&!c.nofoto)warm('street/maa_'+c.i+'_'+c.j+'.webp')}
export function street(scene){
 const before=new Set(scene.children),lamps=all(scene)
 for(const o of [...scene.children])if(!before.has(o)){standing(o);if(o.isGroup&&!o.geometry)for(const c of o.children)still.push(c);else still.push(o)}
 return lamps
}
function all(scene){ground(scene);bridges(scene);worn(scene);markings(scene);cycleways(scene);houses(scene);landmarks(scene);boards(scene);crossingSigns(scene);rooted();trees(scene);cutting(scene);overhead(scene);sidestreets(scene);if(railed){tunnel(scene);tramway(scene)}signs(scene);const l=lights(scene);if(uphill)lamplight(hanging);return l}
