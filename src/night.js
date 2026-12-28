// Dusk and night. Every lit surface reads one small picture, the street seen from above
// with the light that falls on it: lamps, headlights, the glow of the trolley's windows.
// So any number of lamps costs the same as one.
import * as T from 'three'
import {canvas} from './mesh.js'
import {kit,main,across as opp} from './road.js'
const [floor,ceiling,rear,nose,wall,lit]=kit.room
import {raise} from './relief.js'
export const hours=['kell','paev','hamar','oo']
const N=512,reach=230,sheet=canvas(N,N,()=>{},true),c=sheet.image.getContext('2d')
sheet.flipY=false;sheet.wrapS=sheet.wrapT=T.ClampToEdgeWrapping;sheet.generateMipmaps=false;sheet.minFilter=T.LinearFilter
export const night={dark:{value:0},sheet:{value:sheet},area:{value:new T.Vector3(0,0,reach)},cabin:{value:new T.Matrix4().makeTranslation(0,1e6,0)},third:{value:new T.Matrix4().makeTranslation(0,1e6,0)},trailer:{value:new T.Matrix4().makeTranslation(0,1e6,0)},
 // The skin of the tram is also the inside wall of its cab: seen from there no street lamp falls on it.
 within:{value:0}}
// Shop fronts with hardly a window: Stockmann with one great advertisement and its name, the station with its shops, the
// gallery of Viru keskus. At night these are lit as photographed, and no windows are drawn over them. `at` a point of the
// front, `n` the way it faces, `u` out from it and `v` along it in metres, `top` where it ends; `glow` is how much of the
// photograph shines, from `high` (metres up), `w` (u and v) and `bright` (of the photograph, 0 to 1).
const fronts=[
 {at:[2385,-58],n:[.877,-.481],u:[-20,12],v:[-55,40],top:32,glow:'high>(w.y>11.6?10.5:7.9)?.05+.95*smoothstep(.16,.42,bright)+.16*step(diffuseColor.b*1.8,diffuseColor.r):w.y>11.6?.55:.12'},
 {at:[982,760.1],n:[.54,-.842],u:[-3,3],v:[-45,33],top:18,glow:'high<10.6?.5:0.'},
 {at:[2090.3,281.9],n:[.997,.076],u:[-34,2.5],v:[-17.6,17.6],top:15,glow:'high>5.6?.65:.1'}
].filter(f=>[main,opp].some(w=>{for(let i=0;i<w.length;i+=60){const [x,y]=w.at(i);if(Math.hypot(x-f.at[0],y-f.at[1])<900)return true}return false}))
const gl=v=>v.toFixed(3)
// Where street lamps hang: east, height, minus north. Filled in as the street is built.
export const hanging=[]
const varyings='varying vec3 vNight,vNightUp;\n'
// The trolley's own headlights and the glow of its windows are worked out in every picture:
// on the sheet, drawn every third time, they would trail behind and flicker on the nose.
const mine=`vec3 own(vec2 p,float y){
 vec2 q=(cabin*vec4(p.x,y,p.y,1.)).xz;vec3 sum=vec3(0.);float u=(-8.5-q.x)/46.;
 if(u>0.&&u<1.){float v=q.y/9.5/(.10+.62*pow(u,.8));sum=vec3(1.,.957,.878)*.95*min(1.,exp(-v*v*2.6)*min(1.,u*9.)*pow(1.-u,1.15)*1.05);}
${kit.joints?` // A tram is lit all the way back, but its windows do not shine up onto its own roof.
 vec2 r=(trailer*vec4(p.x,y,p.y,1.)).xz,t=(third*vec4(p.x,y,p.y,1.)).xz;float glow=0.;
 for(int i=0;i<6;i++){vec2 d=(i<2?q-vec2(i==0?-5.5:-1.,0.):i<4?r-vec2(i==2?-2.5:2.5,0.):t-vec2(i==4?-2.5:2.5,0.))/4.6;float f=max(0.,1.-dot(d,d));glow+=.2*f*f;}
 sum+=vec3(1.,.878,.698)*glow*smoothstep(2.9,2.3,y);`:` for(int i=0;i<3;i++){vec2 d=(q-vec2(i==0?-5.:i==1?-1.:2.,0.))/4.6;float f=max(0.,1.-dot(d,d));sum+=vec3(1.,.878,.698)*.2*f*f;}`}
 return sum;
}
`
// The paintwork outside never takes light from the saloon: the edge of the lit room would
// cut across the nose and flicker as the body moves.
function light(m,s){
 if(s.night||!s.fragmentShader.includes('#include <opaque_fragment>')||!s.fragmentShader.includes('#include <lights_fragment_begin>'))return
 s.night=true;Object.assign(s.uniforms,{dark:night.dark,nightSheet:night.sheet,nightArea:night.area,cabin:night.cabin,trailer:night.trailer,...(kit.joints?{within:night.within,third:night.third}:{}),nightGlow:{value:m.userData.glow||0}})
 s.vertexShader=varyings+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {mat4 full=modelMatrix;
#ifdef USE_INSTANCING
 full=full*instanceMatrix;
#endif
 vNight=(full*vec4(transformed,1.)).xyz;vNightUp=mat3(full)*objectNormal;}`)
 s.fragmentShader='uniform float dark,nightGlow'+(kit.joints?',within':'')+';uniform sampler2D nightSheet;uniform vec3 nightArea;uniform mat4 cabin,trailer'+(kit.joints?',third':'')+';\n'+mine+varyings+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(dark>0.){
  vec3 q=(cabin*vec4(vNight,1.)).xyz,fall=vec3(0.),r=(trailer*vec4(vNight,1.)).xyz,face=normalize(vNightUp);${kit.joints?'\n  vec3 k=(third*vec4(vNight,1.)).xyz;if(abs(k.z)<1.36&&abs(k.x)<4.72)r=k;':''}
${m.userData.below||/^(paint|dark)$/.test(m.userData.coat||'')?'  ':`  if(abs(q.z)<${kit.joints?'1.36':'1.2'}&&q.y>${floor}&&q.y<${ceiling}&&q.x>${rear}&&q.x<${nose})fall=q.x>${wall}?vec3(${lit})*(.55+.45*smoothstep(.3,2.2,q.y)):vec3(${kit.joints?'.035,.038,.045':'.105,.115,.135'});
  else if(abs(r.z)<${kit.joints?'1.36':'1.2'}&&r.y>.25&&r.y<${kit.joints?kit.pivots?'3.':'2.62':'2.74'}&&r.x>${kit.joints?'-5.02&&r.x<5.02':'-4.5&&r.x<3.28'})fall=vec3(1.05,.99,.88)*(.55+.45*smoothstep(.3,2.2,r.y));
  else`}{vec2 u=(vNight.xz${/^(paint|dark)$/.test(m.userData.coat||'')?'-face.xz*1.2':''}-nightArea.xy)/nightArea.z;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){fall=texture2D(nightSheet,u).rgb+own(u*nightArea.z+nightArea.xy,vNight.y);fall=min(fall,1.);fall*=fall*2.1*mix(.42,1.,clamp(face.y,0.,1.))*smoothstep(12.5,5.5,vNight.y)${m.userData.below===2?'*.3':''};}}
${kit.joints&&/^(paint|dark)$/.test(m.userData.coat||'')?'  fall=mix(fall,vec3(.035,.038,.045),within);\n':''}  outgoingLight+=diffuseColor.rgb*(fall+nightGlow)*dark;${m.userData.windows?`
  // Somebody is at home behind about every fourth window.
  float wall=1.-smoothstep(.3,.6,abs(face.y)),run=vNight.x*face.z-vNight.z*face.x;vec2 g=vec2(run/2.9,(vNight.y-.8)/2.9),cell=floor(g),f=fract(g);
  float home=fract(sin(dot(cell+floor(face.xz*3.),vec2(127.1,311.7)))*43758.5),tint=fract(home*97.3);
  float pane=smoothstep(.20,.25,f.x)*smoothstep(.80,.75,f.x)*smoothstep(.24,.29,f.y)*smoothstep(.82,.77,f.y),deep=1.-smoothstep(.05,.30,dot(diffuseColor.rgb,vec3(.333)));
${fronts.map(({at,n,u,v,top,glow})=>`  {vec2 o=vec2(vNight.x-(${gl(at[0])}),-vNight.z-(${gl(at[1])})),w=vec2(dot(o,vec2(${gl(n[0])},${gl(n[1])})),dot(o,vec2(${gl(-n[1])},${gl(n[0])})));float high=vNight.y;
  if(w.x>${gl(u[0])}&&w.x<${gl(u[1])}&&w.y>${gl(v[0])}&&w.y<${gl(v[1])}&&high<${gl(top)}){pane=0.;float bright=dot(diffuseColor.rgb,vec3(.333));outgoingLight+=diffuseColor.rgb*wall*dark*(${glow});}}
`).join('')}  outgoingLight+=mix(vec3(1.,.66,.30),vec3(.86,.90,1.),step(.82,tint))*pane*wall*step(home,.25*dark)*step(1.,cell.y+step(3.,vNight.y))*(.22+.78*deep)*(.35+.6*tint)*dark;`:''}
 }
 #include <opaque_fragment>`)
}
// Every material gets this on top of whatever shader of its own it has.
Object.defineProperty(T.Material.prototype,'onBeforeCompile',{configurable:true,
 get(){const own=this.shading;return (s,r)=>{own?.call(this,s,r);light(this,s);raise(s)}},
 set(f){this.shading=f}})
T.Material.prototype.customProgramCacheKey=function(){return String(this.shading||'')}
// ---- Drawing the light.
const blob=(tone,hard)=>{const e=document.createElement('canvas');e.width=e.height=128;const x=e.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(const [t,a] of [[0,1],[.18,.93],[.4,.62],[.65,.28],[.85,.07],[1,0]])g.addColorStop(t,`rgba(${tone},${Math.pow(a,hard)})`);x.fillStyle=g;x.fillRect(0,0,128,128);return e}
const beam=()=>{
 const e=document.createElement('canvas');e.width=256;e.height=128;const x=e.getContext('2d'),d=x.createImageData(256,128)
 for(let j=0;j<128;j++)for(let i=0;i<256;i++){const u=i/255,v=(j-63.5)/63.5,w=.10+.62*u**.8,side=Math.exp(-((v/w)**2)*2.6),a=side*Math.min(1,u*9)*(1-u)**1.15*1.05,k=(j*256+i)*4;d.data[k]=255;d.data[k+1]=244;d.data[k+2]=224;d.data[k+3]=255*Math.min(1,a)}
 x.putImageData(d,0,0);return e
}
let warm,cool,red,cone
// The lit room goes with the trolley in every picture. Any lag makes its edges flicker.
export function follow(bus){
 bus.body.updateWorldMatrix(true,false);night.cabin.value.copy(bus.body.matrixWorld).invert()
 if(bus.last){bus.last.updateWorldMatrix(true,false);night.third.value.copy(bus.last.matrixWorld).invert()}
 if(bus.tail){bus.tail.updateWorldMatrix(true,false);night.trailer.value.copy(bus.tail.matrixWorld).invert()}
}
export function shine(bus,cars,poses){
 const b=bus.body,k=N/reach
 if(!warm){warm=blob('255,224,178',1);cool=blob('236,240,255',1);red=blob('255,40,24',1);cone=beam()}
 const h=b.rotation.y-Math.PI,fx=Math.cos(h),fz=-Math.sin(h),x0=Math.round(b.position.x+fx*45-reach/2),z0=Math.round(b.position.z+fz*45-reach/2);night.area.value.set(x0,z0,reach)
 const at=(x,z)=>[(x-x0)*k,(z-z0)*k],spot=(e,x,z,r,a)=>{const [u,v]=at(x,z),q=r*k;if(u<-q||v<-q||u>N+q||v>N+q)return;c.globalAlpha=a;c.drawImage(e,u-q,v-q,q*2,q*2)}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,N,N);c.globalCompositeOperation='lighter'
 for(const [x,,z,i] of hanging)spot(i%5?warm:cool,x,z,19,.80)
 const throwLight=(x,z,a,l,w,s)=>{const [u,v]=at(x,z);if(u<-90||v<-90||u>N+90||v>N+90)return;c.save();c.translate(u,v);c.rotate(a);c.globalAlpha=s;c.drawImage(cone,0,-w*k/2,l*k,w*k);c.restore()}
 cars.forEach((o,i)=>{
  if(o.away)return;const {at:p,h:a}=poses[i],x=p[0],z=-p[1],ux=Math.cos(a),uz=-Math.sin(a),l=o.length/2
  throwLight(x+ux*(l+.7),z+uz*(l+.7),-a,27,13,.62);spot(red,x-ux*(l+.6),z-uz*(l+.6),2.6,.28+.45*(o.slowing||0))
 })
 c.globalAlpha=1;sheet.needsUpdate=true
}
// The lamps themselves, seen from afar.
export function lanterns(scene){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(hanging.flatMap(([x,y,z])=>[x,y-.12,z]),3));g.setAttribute('color',new T.Float32BufferAttribute(hanging.flatMap(([,,,i])=>i%5?[1,.78,.50]:[.88,.92,1]),3))
 const m=new T.PointsMaterial({size:2.1,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,map:canvas(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.12,'#fffffff0');q.addColorStop(.3,'#ffffff42');q.addColorStop(1,'#ffffff00');x.fillStyle=q;x.fillRect(0,0,64,64)})})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=17;o.visible=false;scene.add(o);return o
}
// How each hour changes what the weather has set.
export const tone={
 paev:{dark:0,sun:1,hemi:1,env:1,exposure:1.02,sky:[0,0]},
 hamar:{dark:.72,sun:.34,hemi:.40,env:.42,exposure:1.08,sky:[1,0],sunColor:0xff9c5e,hemiColor:0x9aa4d8,fog:0x6d6879},
 oo:{dark:1,sun:.075,hemi:.15,env:.16,exposure:1.25,sky:[0,1],sunColor:0xa9bfff,hemiColor:0x5d72b0,fog:0x0d121c}
}
