// The way of tram 2 below the deck of Linnahall: 56 m between two walls of limestone. From south to north lie both tracks,
// a path for walkers, one for cyclists and Rumbi street, as on the map (OSM); two rows of pillars carry the deck.
// The arches in the walls and the laths in them are those of the hall itself. What is painted in the southern ones is made up:
// the sea, the town, and the sailing regatta of 1980 the hall was built for. No letters, no one's own mark.
import * as T from 'three'
import {Batch,mats,canvas,rand} from './mesh.js'
import {hanging,night} from './night.js'
import {height} from './relief.js'
import {post as fixed} from './solid.js'
import {lite} from './lite.js'
// Along the tracks from -WIDE to WIDE; across from the southern wall to the northern one.
const BAY=7,FACE=.5,HALF=2.7,SPRING=2.35,NEAR=35.2,FAR=43.9,RIBS=.17,BEAM=.42
// ---- Pictures. One of stone, concrete, slabs and asphalt; one with the eight paintings.
const Q=lite?256:512
const speck=(c,r,n,a)=>{for(let i=0;i<n;i++){c.fillStyle=`rgba(${r()<.5?'255,255,248':'20,18,14'},${a*(.3+r())})`;c.fillRect(r()*512,r()*512,1+r()*3,1+r()*2)}}
const streaks=(c,r,n,a)=>{for(let i=0;i<n;i++){const x=r()*512,y=r()<.6?0:r()*260,l=80+r()*330,g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,`rgba(58,50,40,${a*r()})`);g.addColorStop(1,'rgba(58,50,40,0)');c.fillStyle=g;c.fillRect(x,y,2+r()*12,l)}}
const stone={
 paas(c,r){c.fillStyle='#857d6c';c.fillRect(0,0,512,512);const tone=['#c9c1ae','#c0b7a3','#d0c8b6','#b8ae99','#d6cebd'];for(let y=0,j=0;y<512;j++){const h=[30,22,38,26,34,20][j%6],q=Math.min(h,512-y);for(let x=-r()*70;x<512;){const w=50+r()*90;c.fillStyle=tone[r()*5|0];c.fillRect(x+1.5,y+1.5,w-3,q-3);c.fillStyle='rgba(255,252,240,.25)';c.fillRect(x+1.5,y+1.5,w-3,2);c.fillStyle='rgba(50,44,34,.22)';c.fillRect(x+1.5,y+q-4,w-3,2.5);x+=w}y+=h}speck(c,r,5200,.10);streaks(c,r,16,.20)},
 betoon(c,r){c.fillStyle='#c8c4b9';c.fillRect(0,0,512,512);for(let i=0;i<8;i++){c.fillStyle=`rgba(${r()<.5?'255,253,245':'60,56,48'},${.04+r()*.07})`;c.fillRect(i*64,0,64,512)}c.fillStyle='rgba(50,46,40,.34)';for(let i=0;i<8;i++)c.fillRect(i*64,0,1.5,512);c.fillStyle='rgba(50,46,40,.5)';c.fillRect(0,0,512,2.5);speck(c,r,5200,.11);streaks(c,r,10,.12)},
 plaat(c,r){c.fillStyle='#7f7b70';c.fillRect(0,0,512,512);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=172+r()*30|0;c.fillStyle=`rgb(${k},${k-3},${k-12})`;c.fillRect(i*64+1.5,j*64+1.5,61,61);c.fillStyle='rgba(255,255,250,.14)';c.fillRect(i*64+1.5,j*64+1.5,61,2)}speck(c,r,5000,.11)},
 tee(c,r){c.fillStyle='#6c6d6e';c.fillRect(0,0,512,512);speck(c,r,15000,.20)}
}
// Paintings: `W` a brush for flat shapes.
const poly=(c,ink,...p)=>{c.fillStyle=ink;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
const disc=(c,ink,x,y,r)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const bands=(c,y0,y1,inks,swing=0,seed=0)=>{const h=(y1-y0)/inks.length;inks.forEach((ink,i)=>{c.fillStyle=ink;c.beginPath();c.moveTo(0,512);for(let x=0;x<=512;x+=16)c.lineTo(x,y0+i*h+Math.sin(x/(52+i*9)+i*1.7+seed)*swing);c.lineTo(512,512);c.fill()})}
const sail=(c,x,y,h,a,b)=>{poly(c,a,x,y,x,y-h,x+h*.46,y);poly(c,b,x-6,y,x-6,y-h*.82,x-h*.36,y);poly(c,'#1f3346',x-h*.38,y+8,x+h*.5,y+8,x+h*.36,y+30,x-h*.26,y+30)}
const gull=(c,x,y,s,ink)=>{c.strokeStyle=ink;c.lineWidth=s*.16;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-s,y-s*.25);c.quadraticCurveTo(x-s*.45,y-s*.62,x,y);c.quadraticCurveTo(x+s*.45,y-s*.62,x+s,y-s*.25);c.stroke()}
const fish=(c,x,y,s,ink,eye='#f6efe0')=>{c.fillStyle=ink;c.beginPath();c.ellipse(x,y,s,s*.42,0,0,7);c.fill();poly(c,ink,x-s*.8,y,x-s*1.5,y-s*.45,x-s*1.5,y+s*.45);disc(c,eye,x+s*.55,y-s*.08,s*.09);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=s*.06;for(const k of [-.3,0,.28]){c.beginPath();c.arc(x+k*s-s*.2,y,s*.3,-1,1);c.stroke()}}
const paintings=[
 // The sun over the bay.
 c=>{bands(c,-20,330,['#17365c','#2c5480','#c65a5a','#ec8a54','#f6b45e'],10);disc(c,'#ffe9b0',270,322,92);bands(c,322,520,['#24618a','#1d4f78','#2f7a9c','#163f63'],9,2);c.fillStyle='#ffdf98';for(let i=0;i<7;i++)c.fillRect(270-70+i*7,345+i*22,140-i*14,8)},
 // The regatta of 1980.
 c=>{bands(c,-20,360,['#9ed2dc','#b9dfe0','#dcebdd','#f3ead0'],14,1);sail(c,120,350,190,'#f7f3e8','#d9523f');sail(c,300,380,260,'#f0b93c','#f7f3e8');sail(c,440,345,160,'#2c6fa0','#f7f3e8');bands(c,378,520,['#2a7a9a','#1e6286','#164c6d'],8)},
 // Towers of the old town, from the sea.
 c=>{bands(c,-20,430,['#2b2350','#4b2f66','#8a3f70','#d0606a','#f0925f'],6);disc(c,'#fdf1cf',392,96,34);const k='#1b1838';poly(c,k,0,512,0,360,60,360,60,330,92,330,92,360,140,360,140,250,150,250,176,60,202,250,212,250,212,350,262,350,262,300,270,300,288,210,306,300,314,300,314,350,350,350,350,280,340,268,340,250,392,250,392,268,382,280,382,350,440,350,440,310,452,288,464,310,464,350,512,350,512,512);c.fillStyle='#f9d27a';for(const [x,y] of [[160,290],[186,290],[173,325],[282,330],[361,300],[361,325],[30,390],[70,410],[118,392],[240,400],[300,412],[410,392],[470,400],[446,420]])c.fillRect(x,y,9,14);bands(c,452,520,['#2a2456','#3a2d66'],5)},
 // A tram among the stars.
 c=>{c.fillStyle='#12294a';c.fillRect(0,0,512,512);const r=rand(9);for(let i=0;i<70;i++)disc(c,r()<.3?'#f6c65c':'#e9eef2',r()*512,r()*330,1.5+r()*4);c.strokeStyle='#e9eef2';c.lineWidth=5;c.beginPath();c.moveTo(0,150);c.lineTo(512,132);c.moveTo(210,232);c.lineTo(250,184);c.lineTo(226,142);c.stroke();c.fillStyle='#f4efe3';c.beginPath();c.roundRect(40,232,432,164,26);c.fill();c.fillStyle='#d8432f';c.fillRect(40,330,432,42);poly(c,'#d8432f',40,372,472,372,460,396,54,396);c.fillStyle='#ffd98a';for(let i=0;i<6;i++){c.beginPath();c.roundRect(58+i*68,254,54,58,6);c.fill()}for(const x of [110,160,350,400])disc(c,'#0c1a30',x,402,20);bands(c,420,520,['#2f6e6a','#1f5454'],6)},
 // A shoal of Baltic herring that turns.
 c=>{bands(c,-20,512,['#0f5c72','#0d4d66','#0b3f59','#09324b'],16);const ink=['#e9c25a','#e6704a','#dfe9e4','#6cc0b8','#f0e6cc'];let k=0;for(let j=0;j<7;j++)for(let i=0;i<5;i++){const t=(i+j*.5)/5;fish(c,60+i*98+(j%2)*46,60+j*66+Math.sin(t*5)*22,30+((i*3+j)%3)*6,ink[k++*3%5])}},
 // Gulls against a mild sky.
 c=>{bands(c,-20,520,['#f3d9b8','#efc3a4','#e19d92','#b98299','#7f6f9c','#4f5f92'],12,4);for(const [x,y,s] of [[150,130,92],[350,90,60],[380,240,110],[190,300,70],[90,220,40],[300,370,54],[440,360,38]]){gull(c,x+4,y+6,s,'rgba(40,40,80,.35)');gull(c,x,y,s,'#fbf7ee')}},
 // Cornflowers and a swallow.
 c=>{c.fillStyle='#f1e8d2';c.fillRect(0,0,512,512);const r=rand(4);for(let i=0;i<11;i++){const x=30+i*46,y=250+((i*83)%150),s=36+((i*7)%4)*6;c.strokeStyle='#4c7a55';c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+18,y+120,x-6+r()*20,512);c.stroke();for(let k=0;k<9;k++){const a=k*.698;poly(c,k%2?'#2c5fb3':'#3f7fd2',x,y,x+Math.cos(a-.26)*s,y+Math.sin(a-.26)*s,x+Math.cos(a)*s*.78,y+Math.sin(a)*s*.78,x+Math.cos(a+.26)*s,y+Math.sin(a+.26)*s)}disc(c,'#233a7a',x,y,s*.24)}
  poly(c,'#1d2b4f',90,120,230,96,300,40,286,108,350,118,430,60,372,132,470,190,352,160,300,176,330,250,250,170,200,140);poly(c,'#d8553f',352,118,384,130,358,146);disc(c,'#1d2b4f',352,130,20)},
 // Music for the hall: a keyboard bent like a wave.
 c=>{bands(c,-20,512,['#7a2f52','#a43c56','#d2604f','#ee9a53','#f6c96c'],18,3);for(let i=0;i<13;i++){const y=x=>250+Math.sin(x/82)*64,a=i*40,b=a+37;poly(c,'#f8f3e6',a,y(a),b,y(b),b,y(b)+150,a,y(a)+150);if(![2,6,9].includes(i%7+(i>6?7:0)))poly(c,'#231a30',a+26,y(a+26)-2,a+52,y(a+52)-2,a+52,y(a+52)+88,a+26,y(a+26)+88)}for(const [x,y,s] of [[110,130,24],[260,86,30],[400,150,22]]){c.fillStyle='#231a30';c.beginPath();c.ellipse(x,y,s,s*.72,-.4,0,7);c.fill();c.fillRect(x+s*.78,y-s*3,s*.2,s*3);poly(c,'#231a30',x+s*.78,y-s*3,x+s*2,y-s*2.2,x+s*1.9,y-s*1.6,x+s*.95,y-s*2.3)}}
]
// The light comes from the lamps, worked out beforehand and kept in the corners; by day also in from both ends.
const middle={value:new T.Vector4()}
const covered=(name,map)=>mats[name]||=Object.assign(new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide}),{name,onBeforeCompile:s=>{
 Object.assign(s.uniforms,{middle,dusk:night.dark});s.vertexShader='varying float vEnd;uniform vec4 middle;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vEnd=middle.w-abs(dot(vec2(position.x,-position.z)-middle.xy,vec2(.9978,.067)));')
 s.fragmentShader='uniform float dusk;varying float vEnd;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float full=max(vColor.r,max(vColor.g,vColor.b));\n outgoingLight=diffuseColor.rgb*mix(.72,1.,dusk)+texture2D(map,vMapUv).rgb*vColor.rgb/max(full,.01)*(.45+.55*full)*(1.-dusk)*(.07+.42*exp(-max(0.,vEnd)/6.5));\n#include <opaque_fragment>')
},customProgramCacheKey:()=>'linnaalune'})
function skins(){
 const sheet=(n,m,list,seed)=>canvas(n*Q,m*Q,c=>list.forEach((f,i)=>{const e=document.createElement('canvas');e.width=e.height=512;f(e.getContext('2d'),rand(seed+i));c.drawImage(e,i%n*Q,(i/n|0)*Q,Q,Q)}))
 covered('alune',sheet(2,2,Object.values(stone),900))
 // Painted on concrete long ago: joints, wear and dirt at the foot show through.
 covered('maaling',sheet(4,2,paintings.map(f=>(c,r)=>{f(c,r);speck(c,r,4200,.13);streaks(c,r,9,.20);c.fillStyle='rgba(30,26,22,.20)';for(const x of [170,341])c.fillRect(x,0,2,512);c.fillRect(0,255,512,2);const g=c.createLinearGradient(0,400,0,512);g.addColorStop(0,'rgba(40,34,28,0)');g.addColorStop(1,'rgba(40,34,28,.5)');c.fillStyle=g;c.fillRect(0,400,512,112)}),950))
 mats.alunevalgus||=Object.assign(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}),{name:'alunevalgus'})
}
const cells=Object.keys(stone),inset=6/512
export function passage(scene,flight,{WIDE,wall,END,LOW}){
 skins();{const [x,y]=flight(0,38);middle.value.set(x,y,0,WIDE)}
 const b=new Batch(true);b.rise=1
 const base=height(...flight(0,39)),room=LOW-base,floor=(a,n)=>height(...flight(a,n))
 // Lamps: three rows under the ceiling, a warm one at the foot of every painting, a turquoise one at every pillar, like the posts up on the deck.
 const bays=[...Array(8)].map((_,i)=>-WIDE+BAY*(i+.5)),pillars=[...Array(7)].map((_,i)=>-WIDE+BAY*(i+1)),L=[]
 for(const a of bays){L.push([a,30.6,LOW-.2,1,.93,.80,9],[a,39.6,LOW-.2,1,.88,.70,11],[a,47.6,LOW-.2,1,.90,.76,8],[a-1.5,wall+1.25,base+.3,1,.78,.48,2.6],[a+1.5,wall+1.25,base+.3,1,.78,.48,2.6],[a,END-1,base+.4,1,.70,.40,2.2])}
 for(const a of pillars)for(const n of [NEAR,FAR])for(const s of [-1,1])L.push([a+s*.75,n,base+.25,.30,.86,.82,.75])
 const lit=(a,n,z,u,v,w)=>{let r=.075,g=.08,k=.095;for(const [x,y,h,R,G,B,q] of L){const p=x-a,s=y-n,t=h-z,d=p*p+s*s+t*t;if(d>240)continue;const f=Math.max(.06,(p*u+s*v+t*w)/Math.sqrt(d+.01)),e=q*f/(d+1.1)*(1-d/240);r+=R*e;g+=G*e;k+=B*e}return [r,g,k].map(x=>1.1*(1-Math.exp(-x*.72)))}
 // Four corners [along, across, height] with the light that falls there on a face looking towards [u,v,w].
 const face=(q,look,mat,uv,ink=0xffffff)=>{b.lay(...q.map(([a,n,z])=>{const [x,y]=flight(a,n);return [x,z,y]}),mat,uv,ink);const c=b.part(mat).c,o=c.length-12;q.forEach(([a,n,z],i)=>lit(a,n,z,...look).forEach((v,k)=>c[o+i*3+k]*=v))}
 const cell=(t,u0,u1,v0,v1)=>{const i=cells.indexOf(t),x=i%2,y=1-(i>>1),f=v=>inset+v*(1-2*inset);return [(x+f(u0))/2,(y+f(v0))/2,(x+f(u1))/2,(y+f(v1))/2]}
 // A flat piece P(s,t), s from s0 to s1 and t from t0 to t1, cut where the picture (M by H metres) begins again and at least every `most` metres.
 const cuts=(p,q,M,most)=>{const o=new Set([p,q]);for(let v=Math.ceil(p/M-1e-6)*M;v<q-1e-6;v+=M)o.add(v);const l=[...o].sort((x,y)=>x-y),r=[l[0]];for(let i=1;i<l.length;i++){const k=Math.ceil((l[i]-l[i-1])/most-1e-6);for(let j=1;j<=k;j++)r.push(l[i-1]+(l[i]-l[i-1])*j/k)}return r}
 const lay=(P,s0,s1,t0,t1,look,t,{M=4,H=M,most=1.75,ink}={})=>{const S=cuts(s0,s1,M,most),V=cuts(t0,t1,H,most);for(let i=0;i+1<S.length;i++)for(let j=0;j+1<V.length;j++){if(S[i+1]-S[i]<1e-4||V[j+1]-V[j]<1e-4)continue;const a=Math.floor(S[i]/M+1e-6),c=Math.floor(V[j]/H+1e-6);face([P(S[i],V[j]),P(S[i+1],V[j]),P(S[i+1],V[j+1]),P(S[i],V[j+1])],look,'alune',cell(t,S[i]/M-a,S[i+1]/M-a,V[j]/H-c,V[j+1]/H-c),ink)}}
 // ---- Both walls: stone with a round arch in every bay.
 const rows=[SPRING,2.9,3.45,4,4.6,5.2,5.8,room].filter((z,i,l)=>z<room||i===l.length-1).map((z,i,l)=>[z,l[i+1]]).slice(0,-1)
 const K=lite?10:16,curve=x=>SPRING+Math.sqrt(Math.max(0,HALF*HALF-x*x))
 for(const [back,s] of [[wall,1],[END,-1]]){
  const front=back+s*FACE,look=[0,s,0],y0=-.4
  bays.forEach((m,k)=>{
   const Z=base+.35,at=(x,z,d=0)=>[m+x,front+s*d,base+z]
   for(const e of [-1,1])lay((a,z)=>[a,front,base+z],Math.min(m+e*HALF,m+e*BAY/2),Math.max(m+e*HALF,m+e*BAY/2),y0,room,look,'paas',{M:4})
   // Cut also where the picture of the stones begins again, every 4 m.
   const X=[...Array(K+1)].map((_,i)=>-HALF*Math.cos(Math.PI*i/K));for(let g=Math.ceil((m-HALF)/4)*4;g<m+HALF;g+=4)if(X.every(x=>Math.abs(m+x-g)>.02))X.push(g-m);X.sort((x,y)=>x-y)
   for(let i=0;i+1<X.length;i++){
    const x0=X[i],x1=X[i+1],h0=curve(x0),h1=curve(x1),u=x=>(m+x)/4-Math.floor((m+x0)/4+1e-6)
    // The stone above, in a lighter ring along the arch.
    const ring=(x,o)=>{const l=Math.hypot(x,curve(x)-SPRING)||1;return [x*(1+o/l),SPRING+(curve(x)-SPRING)*(1+o/l)]},[p0,q0]=ring(x0,.34),[p1,q1]=ring(x1,.34)
    for(const [z,top] of rows){const a0=Math.max(h0,z),a1=Math.max(h1,z),b0=Math.max(h0,top),b1=Math.max(h1,top);if(b0-a0+b1-a1<.01)continue;const n=b.part('alune').uv.length,U=Math.min(1,u(x1)),V=y=>(1+inset+(y-(z<4?0:4))/4*(1-2*inset))/2,X2=q=>(inset+q*(1-2*inset))/2
     face([at(x0,a0),at(x1,a1),at(x1,b1),at(x0,b0)],look,'alune',[0,0,1,1]);const e=b.part('alune').uv;[[u(x0),a0],[U,a1],[U,b1],[u(x0),b0]].forEach(([x,y],q)=>{e[n+q*2]=X2(x);e[n+q*2+1]=V(y)})}
    face([at(x0,h0,.05),at(x1,h1,.05),at(p1,q1,.05),at(p0,q0,.05)],look,'alune',cell('betoon',.02,.12,.1,.3),i%2?0xe8e1d0:0xd5ccb8)
    // Under the arch.
    face([at(x0,h0,.05),at(x1,h1,.05),at(x1,h1,-FACE),at(x0,h0,-FACE)],[-(x0+x1)/2/HALF,0,-.7],'alune',cell('betoon',.3,.6,.1,.4),0xddd5c4)
    if(s>0){const g=k,c=g%4,o=1-(g>>2),f=x=>(x+HALF)/(2*HALF)*.98+.01,N=5,top=SPRING+HALF;for(let j=0;j<N;j++){const z=h=>[h*j/N,h*(j+1)/N],a=z(h0),d=z(h1),V=y=>(o+.01+.98*y/top)/2
      // The painting keeps its shape: each corner gets its own place in the picture.
      face([at(x0,a[0],-FACE+.02),at(x1,d[0],-FACE+.02),at(x1,d[1],-FACE+.02),at(x0,a[1],-FACE+.02)],look,'maaling',[0,0,1,1]);const e=b.part('maaling').uv,n=e.length-8;[[x0,a[0]],[x1,d[0]],[x1,d[1]],[x0,a[1]]].forEach(([x,y],q)=>{e[n+q*2]=(c+f(x))/4;e[n+q*2+1]=V(y)})}}
    else face([at(x0,0,-FACE+.02),at(x1,0,-FACE+.02),at(x1,h1,-FACE+.02),at(x0,h0,-FACE+.02)],look,'alune',cell('betoon',.1,.2,.1,.8),0x5a554c)
   }
   for(const e of [-1,1])for(let j=0;j<2;j++)face([at(e*HALF,j*SPRING/2,.05),at(e*HALF,j*SPRING/2,-FACE),at(e*HALF,(j+1)*SPRING/2,-FACE),at(e*HALF,(j+1)*SPRING/2,.05)],[-e,0,0],'alune',cell('betoon',.2,.5,.2,.6),0xddd5c4)
   // Laths of concrete in the arches of the hall, one above the other.
   if(s<0)for(let z=.55;z<SPRING+HALF-.3;z+=.42){const w=z<SPRING?HALF:Math.sqrt(HALF*HALF-(z-SPRING)**2);for(let j=0;j<3;j++){const p=-w+2*w*j/3,q=-w+2*w*(j+1)/3;face([at(p,z,-.16),at(q,z,-.16),at(q,z+.2,-.3),at(p,z+.2,-.3)],[0,s,.4],'alune',cell('betoon',.05,.9,.1,.2),0xe9e2d2);face([at(p,z,-.16),at(q,z,-.16),at(q,z-.05,-.3),at(p,z-.05,-.3)],[0,s,-.8],'alune',cell('betoon',.05,.9,.1,.2),0x9a9284)}}
  })
  // A plinth of concrete at the foot.
  lay((a,z)=>[a,front+s*.09,base+z],-WIDE,WIDE,-.4,.42,look,'betoon',{ink:0xb9b3a5});lay((a,o)=>[a,front+s*o,base+.42],-WIDE,WIDE,0,.09,[0,0,1],'betoon',{ink:0xd2ccbd})
 }
 // ---- The ceiling: beams from pillar to pillar, ribs between them.
 lay((a,n)=>[a,n,LOW],-WIDE,WIDE,wall,END,[0,0,-1],'betoon',{M:3.5,ink:0xe6e2d8})
 const bar=(a0,a1,n0,n1,d,ink,long)=>{const z=LOW-d;lay((a,n)=>[a,n,z],a0,a1,n0,n1,[0,0,-1],'betoon',{ink});if(long)for(const [n,k] of [[n0,-1],[n1,1]])lay((a,y)=>[a,n,y],a0,a1,z,LOW,[0,k,0],'betoon',{ink});else for(const [a,k] of [[a0,-1],[a1,1]])lay((n,y)=>[a,n,y],n0,n1,z,LOW,[k,0,0],'betoon',{ink})}
 for(const a of [-WIDE+.2,...pillars,WIDE-.2])bar(a-.2,a+.2,wall+FACE,END-FACE,BEAM,0xf0ece2)
 for(const n of [NEAR,FAR])bar(-WIDE,WIDE,n-.24,n+.24,BEAM+.08,0xf0ece2,true)
 if(!lite)for(const m of bays)for(const d of [-2.1,-.7,.7,2.1])bar(m+d-.06,m+d+.06,wall+FACE,END-FACE,RIBS,0xdcd7cb)
 // ---- Pillars that widen towards the beam, on a round foot, with a turquoise band.
 const S=lite?10:16
 for(const a of pillars)for(const n of [NEAR,FAR]){
  const z0=floor(a,n),ring=[[z0-.1,.5],[z0+.22,.5],[z0+.24,.36],[z0+1.0,.36],[z0+1.55,.36],[z0+3,.35],[LOW-1.5,.35],[LOW-.95,.42],[LOW-.5,.62]]
  for(let j=0;j+1<ring.length;j++)for(let i=0;i<S;i++){const [y,r]=ring[j],[h,q]=ring[j+1],c=[i,i+1].map(k=>[Math.cos(k*2*Math.PI/S),Math.sin(k*2*Math.PI/S)]),P=(k,r,z)=>[a+c[k][0]*r,n+c[k][1]*r,z],m=(i+.5)*2*Math.PI/S;face([P(0,r,y),P(1,r,y),P(1,q,h),P(0,q,h)],j===1?[0,0,1]:[Math.cos(m),Math.sin(m),0],'alune',cell('betoon',i/S*.9,(i+1)/S*.9,.1,.5),j===3?0x6fc4ba:j===0||j===1?0xa9a498:0xf2eee4)}
  fixed(...flight(a,n))
 }
 // ---- What lies on the ground beside the tracks: slabs, the path for bicycles with its lines, Rumbi street between kerbs.
 const ground=(n0,n1,dy,t,ink,M=4)=>lay((a,n)=>[a,n,floor(a,n)+dy],-WIDE,WIDE,n0,n1,[0,0,1],t,{M,ink}),step=(n,lo,hi,k)=>lay((a,z)=>[a,n,floor(a,n)+z],-WIDE,WIDE,lo,hi,[0,k,0],'betoon',{ink:0xcfcabd})
 ground(wall+FACE,27.4,.2,'plaat',0xb5afa2,3.2);ground(33.72,39.75,.2,'plaat',0xffffff,3.2);ground(39.75,42.75,.205,'tee',0xd08a78);ground(42.75,45,.2,'plaat',0xd9d3c6,3.2);ground(45,50.7,.13,'tee',0xd2d2d2);ground(50.7,END,.2,'plaat',0xc9c3b5,3.2);step(45,.05,.2,1);step(50.7,.05,.2,-1);step(33.72,.02,.2,-1);step(27.4,.02,.2,1)
 const line=(a0,a1,n0,n1,dy)=>lay((a,n)=>[a,n,floor(a,n)+dy],a0,a1,n0,n1,[0,0,1],'betoon',{ink:0xffffff,most:3.5})
 line(-WIDE,WIDE,39.7,39.8,.22);line(-WIDE,WIDE,42.7,42.8,.22);for(let a=-WIDE+1;a<WIDE-2;a+=7){line(a,a+1.5,41.2,41.3,.22);line(a,a+3,47.8,47.92,.145)}
 // ---- The lamps themselves.
 const glow=(a0,a1,n0,n1,z,ink)=>b.lay(...[[a0,n0],[a1,n0],[a1,n1],[a0,n1]].map(([a,n])=>{const [x,y]=flight(a,n);return [x,z,y]}),'alunevalgus',[0,0,1,1],ink)
 for(const m of bays){for(const n of [30.6,39.6,47.6]){lay((a,k)=>[a,k,LOW-.24],m-1.75,m+1.75,n-.13,n+.13,[0,0,-1],'betoon',{ink:0x5d6265});glow(m-1.6,m+1.6,n-.07,n+.07,LOW-.25,0xfff0d2)}for(const e of [-1.5,1.5])glow(m+e-.4,m+e+.4,wall+FACE+.2,wall+FACE+.27,floor(m,wall+.7)+.235,0xffd694)}
 for(const a of pillars)for(const n of [NEAR,FAR])for(const s of [-1,1])glow(a+s*.75-.09,a+s*.75+.09,n-.09,n+.09,floor(a,n)+.225,0x8ff0e4)
 for(const m of bays.filter((_,i)=>i%2))for(const n of [33]){const [x,y]=flight(m,n);hanging.push([x,LOW-.3-base,-y,0])}
 b.finish(scene,{reach:520})
}
