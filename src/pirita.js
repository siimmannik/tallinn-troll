// What stands along line 34 and is not on any photographed sheet, or has to be seen from further away than
// a sheet is: Tallinn TV tower, the song festival arch, the ruin of the Pirita convent and Russalka.
// Their shapes were measured from the city's open building model; heights are metres above the sea.
import * as T from 'three'
import {town} from './road.js'
import {Batch,mats} from './mesh.js'
import {height} from './relief.js'
import {weathered} from './weather.js'
const here=town==='34'
const line=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return (f,r)=>[x+c*f+s*r,y+s*f-c*r]}
// Mapped houses that these stand in for: a point inside each.
const drawn=[[9501.4,4256.9],[4902,1298],[4970.3,1334.4],[6588,3745]]
export const stands=(p,n,inside)=>here&&drawn.some(q=>inside(p,n,...q))
// Far things: the haze takes them slowly, and what lies beyond the picture's far end is drawn at that end.
const make=(name,p,thin)=>{const m=mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...p}),{name});m.customProgramCacheKey=()=>'kauge'+thin;m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);')
 s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#ifdef USE_FOG
  {float d=fogDensity*fogDensity*${thin}.*vFogDepth;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-d*d));}
#endif`)};weathered(m,'build');m.userData.windows=false;return m}
// The TV tower, 314 m: a round house at its foot, the concrete shaft, the ring with the viewing floor and the striped mast.
function tower(scene){
 const b=new Batch(true),x=9501.4,y=4256.9,z=22.4,up=l=>l.map(([h,r])=>[z+h,r]),post=(l,ink,mat='kaugtorn',n=28)=>b.post(x,y,up(l),mat,ink,n);b.rise=1
 post([[-2,25],[.9,25]],0x8f8b84,'kaugtorn',40);post([[.9,24.6],[6.3,24.6]],0x4b5a63,'kaugtorn',40);for(let i=0;i<40;i++){const a=i*Math.PI/20,c=Math.cos(a)*24.8,s=Math.sin(a)*24.8;b.beam([x+c,z,y+s],[x+c,z+6.4,y+s],.16,'kaugtorn',0xc4bfb4,4)}
 post([[6.3,25.4],[7.3,25.4],[7.3,17.6]],0xc9c5ba,'kaugtorn',40);post([[7.3,17.4],[9.6,17.8]],0x56646c,'kaugtorn',40);post([[9.6,18],[11.4,24.2],[12.4,25.2],[12.7,14.5],[15,7.4]],0xd2cec3,'kaugtorn',40)
 post([[15,7.35],[40,6.85],[76,5.95],[112,5.05],[134,4.5],[138,5.4],[146,8.2],[160,13.2]],0xbfbab0)
 post([[160,13.4],[163.6,14.2]],0x3d5260,'kaugklaas');post([[163.6,14.2],[164.6,17.3],[166.4,17.4],[168,18.3],[168.8,18.3],[168.9,14.6]],0xd9d6cd);post([[168.9,14.4],[172.4,14.4]],0x40545f,'kaugklaas');post([[172.4,14.8],[174,14.6],[174.2,11.7],[176.6,11.7],[177,7.2],[181.6,6.6],[182,4.3],[190,4.2],[192,2.4],[230,2.2],[230,1.65],[232,1.6]],0xc6c2b8)
 for(const h of [184.4,186.4,188.4])post([[h,4.2],[h,8],[h+.5,8],[h+.5,4.2]],0x9da2a3)
 for(let h=196,i=0;h<229;h+=5.5,i++)b.beam([x+Math.cos(i*2.4)*2.3,z+h,y+Math.sin(i*2.4)*2.3],[x+Math.cos(i*2.4)*4.6,z+h,y+Math.sin(i*2.4)*4.6],1.1,'kaugtorn',0xd8dad8,10)
 // The steel mast in red and white, thinner at every step.
 for(let h=232,i=0;h<314;i++){const g=Math.min(314,h+8.2),r=h<280?1.55-(h-232)*.0135:h<300?.62:.42;post([[h,r],[g,h<280?r-.1:r*.86]],i%2?0xe9e8e4:0xc23a2a,'kaugtorn',10);if(i%2===0&&h<282)post([[g-.6,2.5],[g,2.5],[g,.6]],0xa7a9a8,'kaugtorn',10);h=g}
 for(const [h,r] of [[60,6.6],[120,5.1],[178,7.4],[232,2.6],[282,1.4],[313.4,.1]])for(let i=0;i<(h>300?1:4);i++)b.post(x+Math.cos(i*1.571+.6)*r,y+Math.sin(i*1.571+.6)*r,[[z+h,.01],[z+h,.55],[z+h+.9,.55],[z+h+1,.01]],'kaugtuli',0xff2a1a,6)
 // Beyond the far end of the picture the renderer would leave it out.
 const n=scene.children.length;b.finish(scene,{cast:['kaugtorn'],reach:14000});for(const o of scene.children.slice(n))o.frustumCulled=false
}
// The song festival arch: a sail between the high front edge over the singers and the low one behind them.
const front=[[4897.1,1263.3,23.4],[4902,1267.6,29.2],[4907.6,1272.4,34.2],[4914.1,1278.9,39.9],[4918.9,1285.4,42.4],[4923.1,1293,44.1],[4925.3,1300.5,42.8],[4926.9,1311.1,38.2],[4926.8,1320,31.8],[4926,1331.1,22.9]]
const mid=[[4897.1,1263.3,23.4],[4899.1,1268.5,26.7],[4898.4,1274.5,27.8],[4898,1280.7,28.8],[4899.3,1288.1,30],[4902.9,1298.2,31.5],[4909.7,1309.2,31.6],[4917.4,1315.2,31.2],[4924.2,1319.2,31.8],[4926,1331.1,22.9]]
const rear=[[4894.3,1264,23.7],[4890,1271,24.9],[4887.3,1279.5,27],[4886.3,1289,28.5],[4887.7,1299.2,29.4],[4893,1312.4,29.4],[4901.5,1322.6,28.2],[4909.2,1328,26.7],[4917,1331.8,24.4],[4922.6,1332.8,23.6]]
function arch(scene){
 const b=new Batch(true),P=q=>[q[0],q[2],q[1]],low=11.2,quad=(p,q,r,s,ink,mat='kaar')=>b.quad(p,q,r,s,mat,[0,0,1,1],ink);b.rise=1
 for(const [A,B,ink] of [[front,mid,0xc9cfd3],[mid,rear,0xd3d8da]])for(let i=0;i<9;i++)quad(P(A[i]),P(A[i+1]),P(B[i+1]),P(B[i]),i%2?ink:ink-0x050505)
 // Both edges are concrete ribs; behind is a wall of glass between slim posts.
 for(const [E,r,ink] of [[front,1,0xe6e5df],[rear,.55,0xdddcd6]])for(let i=0;i<9;i++)b.beam(P(E[i]),P(E[i+1]),r,'kaar',ink,6)
 for(let i=0;i<9;i++){const p=rear[i],q=rear[i+1];for(let k=0;k<3;k++){const m=t=>[0,1,2].map(j=>p[j]+(q[j]-p[j])*t),a=m(k/3),c=m((k+1)/3);quad([a[0],low,a[1]],[c[0],low,c[1]],[c[0],c[2],c[1]],[a[0],a[2],a[1]],k%2?0x4d5c64:0x57666d,'kaarklaas');b.beam([a[0],low,a[1]],P(a),.16,'kaar',0xd9d8d2,4)}quad([p[0],low,p[1]],[q[0],low,q[1]],[q[0],low+3.6,q[1]],[p[0],low+3.6,p[1]],0xcfcdc5)}
 // The steps the choirs stand on go up from the front edge towards the back wall.
 for(let j=0;j<8;j++)for(let i=0;i<9;i++){const at=(k,t)=>[rear[k][0]*t+(front[k][0]+3)*(1-t),low+t*11,rear[k][1]*t+(front[k][1]-2)*(1-t)];quad(at(i,j/8),at(i+1,j/8),at(i+1,(j+1)/8),at(i,(j+1)/8),j%2?0xb9b6ad:0xc6c3ba)}
 for(const [x,y,h] of [[4895.8,1263.4,23.6],[4925.2,1332.4,23.4]])b.beam([x,low-1,y],[x,h,y],1.5,'kaar',0xe2e1db,6)
 // The tower of the festival fire and the wall that leads to it.
 const at=line(4970.3,1334.4,1.15);b.box(at,-3,3,low-1,48.6,-1.5,1.5,'kaar',0xdedcd4);b.box(at,-3.02,3.02,low+4,46,-.35,.35,'kaar',0x8d9396);b.box(at,-3.6,3.6,48.6,49.2,-2.1,2.1,'kaar',0xcfccc3);b.post(4970.3,1334.4,[[49.2,.9],[50.2,1.9],[50.5,1.9],[50.3,.2]],'kaar',0x7d6a4a,12)
 quad([4927,low-1,1333],[4967.5,low-1,1334.6],[4967.5,low+4.5,1334.6],[4927,low+7,1333],0xe6e4dd)
 b.finish(scene,{cast:['kaar'],reach:1500})
}
// The convent church of 1436: four limestone walls without a roof and the famous west gable.
// Each wall is given by its height along the way and the openings in it: from, width, sill, top.
function ruin(scene){
 const b=new Batch(true),base=2,X0=6546.6,X1=6606.8,Y0=3719.4,Y1=3747.2,ink=[0xb3aa97,0xaca390,0xb9b09c,0xa69e8c];b.rise=1
 const wall=(P,l,thick,top,holes)=>{
  const cut=new Set([0,l]);for(const [a,w] of holes)for(const t of [0,.2,.5,.8,1])cut.add(a+w*t);for(let a=0;a<l;a+=1)if(!holes.some(h=>a>h[0]-.4&&a<h[0]+h[1]+.4))cut.add(a);const S=[...cut].sort((a,b)=>a-b)
  const slab=(a,c,z0,z1,w0,k)=>{const f=[[a,z0],[c,z0],[c,z1],[a,w0]];b.quad(...f.map(q=>P(q[0],0,q[1])),'paekivi',[a/6,z0/6,c/6,z1/6],ink[k%4]);b.quad(...f.map(q=>P(q[0],thick,q[1])),'paekivi',[a/6,z0/6,c/6,z1/6],ink[(k+1)%4]);for(const [q,r] of [[f[2],f[3]],[f[0],f[1]]])b.quad(P(q[0],0,q[1]),P(r[0],0,r[1]),P(r[0],thick,r[1]),P(q[0],thick,q[1]),'paekivi',[0,0,.5,.3],0x9a9281)}
  for(let i=0;i+1<S.length;i++){
   const a=S[i],c=S[i+1],m=(a+c)/2,on=holes.filter(h=>m>h[0]&&m<h[0]+h[1]).sort((p,q)=>p[2]-q[2]);let z=base
   // A pointed top: lower towards both sides.
   for(const [f,w,lo,hi] of on){slab(a,c,z,lo,lo,i);z=hi-Math.min(1.9,w*.8)*Math.abs((m-f)/w*2-1)**1.6}
   slab(a,c,z,top(c),top(a),i)
  }
  for(const [a,w,lo,hi] of holes)for(const s of [a,a+w])b.quad(P(s,0,lo),P(s,thick,lo),P(s,thick,hi-Math.min(1.9,w*.8)),P(s,0,hi-Math.min(1.9,w*.8)),'paekivi',[0,0,.4,1],0x958d7c)
 }
 const l=Y1-Y0,gable=a=>41-Math.abs(a-14)*1.375,rough=(h,k)=>a=>h+.28*Math.sin(a*1.7+k)+.2*Math.sin(a*4.1+k)
 wall((a,t,z)=>[X0+t,z,Y0+a],l,1.6,gable,[[3.5,3,12,19],[12.3,3.2,5.4,10.6],[12.3,3.2,12,20.2],[21.2,3,12,19.6],[13.3,1.3,22,24.6],[13.4,1,27.4,29.6]])
 // Blind niches step up under the slopes of the gable.
 for(const [a,w,z0,z1] of [[6.4,1.5,22.4,26.6],[8.8,1.5,22.4,29.4],[11,1.2,25.6,31.6],[15.8,1.2,25.6,31.6],[17.7,1.5,22.4,29.4],[20.1,1.5,22.4,26.6],[13.1,1.6,31,36]])for(const t of [-.03,1.63]){const q=[[a,z0],[a+w,z0],[a+w,z1-.8],[a+w/2,z1],[a,z1-.8]].map(([u,z])=>[X0+t,z,Y0+u]);b.quad(q[0],q[1],q[2],q[4],'paekivi',[0,0,.3,.8],0x7f7869);b.quad(q[4],q[2],q[3],q[3],'paekivi',[0,0,.3,.2],0x7f7869)}
 wall((a,t,z)=>[X1-t,z,Y0+a],l,2,rough(22.1,1),[[3.5,2.6,9.4,20],[10.5,2,12.4,20],[15.4,2,12.4,20],[21.5,2,12.4,20]])
 const L=X1-X0,side=[13,20,26.7,33.2,40.2,47.4]
 wall((a,t,z)=>[X0+a,z,Y1-t],L,2,rough(21.4,2),[...[0,1,3,4,5].map(i=>[side[i]-.4,2.2,i<2?10:13,19.4]),[27.4,1.6,4,8.4]])
 wall((a,t,z)=>[X0+a,z,Y0+t],L,2,rough(21.4,4),[...side.map(a=>[a,2.2,9.6,20]),[3.8,3.2,4,9.4]])
 for(const [i,x] of [6557,6563.4,6570.1,6577,6584.2,6591.4,6598.2,6605].entries())b.box((f,r)=>[x+f,Y1+r],-.95,.95,base,19.3,0,i<4?1.7:4,'paekivi',ink[i%4])
 for(const [i,x] of [6557.1,6563.9,6570.6,6577.5,6584.6,6591.7].entries())b.box((f,r)=>[x+f,Y0-r],-.8,.8,base,19.5,0,1.7,'paekivi',ink[i%4])
 // Low walls of the convent itself north of the church.
 for(const [x0,y0,x1,y1,h] of [[6569,3750,6572,3800,1.5],[6568,3800,6612,3801.4,1.8],[6596,3750,6597.4,3800,1.6],[6599,3752,6612,3753.2,1.2],[6610,3755,6611.2,3798,1.4],[6568,3792,6600,3793.2,1.3]])b.box((f,r)=>[f,r],x0,x1,base,height((x0+x1)/2,(y0+y1)/2)+h,y0,y1,'paekivi',0xa9a08d)
 b.finish(scene,{cast:['paekivi'],reach:1100})
}
// Russalka, 1902: a granite ship's bow on its round terrace and above it a bronze angel with a raised cross.
function russalka(scene){
 const b=new Batch(true),x=4199.2,y=1156.3,at=line(x,y,1.95),B=0x3f4a42,P=(f,z,r=0)=>{const [e,n]=at(f,r);return [e,z,n]};b.rise=1+height(x,y)
 b.post(x,y,[[-.4,14.6],[.45,14.6],[.45,.1]],'kaar',0xa8a196,40);b.post(x,y,[[.45,5.2],[1.3,5],[1.35,.1]],'kaar',0x8c8780,14)
 // Rough blocks, then the bow.
 for(const [f,r,w,h] of [[-2.4,-1.6,1.5,2.3],[-2.6,1.5,1.4,2],[0,-2.4,1.5,1.9],[.4,2.3,1.6,2.2],[2.6,1.2,1.3,1.7],[2.4,-1.5,1.4,2]])b.post(...at(f,r),[[1.2,w],[1.2+h*.6,w*.85],[1.2+h,w*.5],[1.25+h,.05]],'kaar',0x77736d,7)
 b.box(at,-2.2,1.8,1.3,6.2,-1.35,1.35,'kaar',0x8a857d);for(const s of [-1.35,1.35])b.quad(P(1.8,1.3,s),P(4.6,4.6,0),P(5,6.7,0),P(1.8,6.2,s),'kaar',[0,0,1,1],0x837e76);b.quad(P(1.8,6.2,-1.35),P(5,6.7,0),P(1.8,6.2,1.35),P(1.8,6.2,1.35),'kaar',[0,0,1,1],0x9b968d)
 b.post(...at(0,0),[[6.2,1.25],[6.8,1.2],[7,.9],[9.4,.8],[9.7,1.05],[10.1,1]],'kaar',0x8f8a82,12)
 b.post(...at(0,0),[[10.1,.62],[10.9,.5],[11.6,.36],[12.3,.42],[12.75,.2]],'kaar',B,10);b.post(...at(0,0),[[12.7,.1],[12.85,.2],[13.05,.22],[13.25,.12],[13.3,.01]],'kaar',B,8)
 for(const s of [-1,1]){b.quad(P(-.2,12.5,s*.15),P(-.7,13.2,s*1.05),P(-1,11.4,s*1.25),P(-.35,11.1,s*.25),'kaar',[0,0,1,1],B);b.quad(P(-.2,12.5,s*.15),P(-.5,13.5,s*.7),P(-.7,13.2,s*1.05),P(-.35,11.6,s*.3),'kaar',[0,0,1,1],B)}
 b.beam(P(.1,12.4,.35),P(.75,13.7,.3),.09,'kaar',B,5);b.beam(P(.75,13.2,.3),P(.8,15.3,.3),.06,'kaar',0x6d6a45,5);b.beam(P(.78,14.7,-.25),P(.78,14.7,.85),.06,'kaar',0x6d6a45,5)
 // Granite posts with chains between them stand round the terrace.
 for(let i=0;i<36;i++){const a=i*.17453,e=x+Math.cos(a)*14.2,n=y+Math.sin(a)*14.2;if(i%2)b.post(e,n,[[.4,.2],[1.3,.16],[1.4,.02]],'kaar',0x6f6b66,6)}
 b.finish(scene,{cast:['kaar'],reach:700})
}
export function pirita(scene){
 if(!here)return
 make('kaugtorn',{},60);make('kaugklaas',{},60).userData.glow=.55;make('kaugtuli',{},60).userData.glow=2.2;make('kaar',{},400);make('kaarklaas',{},400).userData.glow=.12;make('paekivi',{},800)
 tower(scene);arch(scene);ruin(scene);russalka(scene)
}
