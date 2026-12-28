// How the weather looks: wet reflections, puddles, snow on every surface, falling
// rain and snow, drops on the windscreen, wipers and spray. What it does to driving
// is in conditions.js and trolley.js.
import {lite} from './lite.js'
import {night,tone,follow,shine,lanterns} from './night.js'
import * as T from 'three'
import {conditions} from './conditions.js'
import {vault} from './tunnel.js'
import {clamp,street as main,across as opp,beside as stops,paved,kit,buss,long,railed} from './road.js'
import {wetted,flatNames} from './trammirada.js'
import {puddles,oppPuddles} from './surface.js'
import {tracked} from './tekk.js'
import {mats,canvas,rand,Batch} from './mesh.js'
import {roofed,dryInside,underRoof} from './viru.js'
// One set of values shared by every surface shader.
export const air={wet:{value:0},snow:{value:0},slush:{value:0},rain:{value:0},clock:{value:0},mirror:{value:null},cloudy:{value:null},project:{value:new T.Matrix4()}}
// Wet ground: left out of the picture it mirrors. Ground that comes later adds itself.
export const ground=[]
// Irregular, seamless noise: drifts, slush heaps and damp patches all come from it.
function cloudy(){
 const n=256,r=rand(101),out=new Float32Array(n*n);let top=0
 for(let cells=4,amp=1;cells<=64;cells*=2,amp*=.58){
  const g=Float32Array.from({length:cells*cells},()=>r());top+=amp
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*cells,v=y/n*cells,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,a=f*f*(3-2*f),b=h*h*(3-2*h),q=(p,s)=>g[(j+s)%cells*cells+(i+p)%cells];out[y*n+x]+=amp*((q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b)}
 }
 const data=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){data.fill(Math.round(255*out[i]/top),i*4,i*4+3);data[i*4+3]=255}
 const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
}
const size=new T.Vector2(),fogged=new T.Color()
const reflectVertex=s=>{
 s.vertexShader='uniform mat4 project;varying vec4 vMirror;varying vec3 vPlace,vUpward;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 place=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n place=instanceMatrix*place;\n#endif\n place=modelMatrix*place;vPlace=place.xyz;vMirror=project*place;\n vec3 upward=objectNormal;\n#ifdef USE_INSTANCING\n upward=mat3(instanceMatrix)*upward;\n#endif\n vUpward=normalize(mat3(modelMatrix)*upward);')
}
const common='uniform sampler2D cloudy;uniform float wet,snow,slush,rain,clock;varying vec4 vMirror;varying vec3 vPlace,vUpward;\n'
const ripple=`
 vec2 rings(vec2 p){
  vec2 n=vec2(0.);
  for(int k=0;k<3;k++){
   vec2 q=p*(2.1+float(k)*1.3)+float(k)*7.7,c=floor(q),f=fract(q)-.5;float h=fract(sin(dot(c,vec2(127.1,311.7))+float(k))*43758.5),t=fract(clock*(1.1+h*.5)+h),d=length(f-vec2(h-.5,fract(h*57.)-.5)*.5);
   n+=normalize(f+.001)*sin((d-t*.48)*46.)*exp(-abs(d-t*.48)*22.)*(1.-t);
  }
  return n;
 }
`
const mirrorCode=`
 vec3 seen(vec2 bend){vec2 u=vMirror.xy/vMirror.w+bend;return texture2D(mirror,clamp(u,vec2(.002),vec2(.998))).rgb;}
`
// Adds weather to a material that may already have a shader of its own.
export function weathered(m,kind){
 if(kind==='build'&&m.name!=='vitriin')m.userData.windows??=true
 const own=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m)
 m.onBeforeCompile=(s,r)=>{
  own?.call(m,s,r);Object.assign(s.uniforms,air);reflectVertex(s)
  let head=common,late='',early=''
  const noise='float patchy=smoothstep(.22,.78,texture2D(cloudy,vPlace.xz*.037).r);float fine=smoothstep(.2,.8,texture2D(cloudy,vPlace.zx*.31+.37).r);\n'
  if(kind==='road'||kind==='walk'){
   head+='uniform sampler2D mirror;\n'+mirrorCode
   const trod=kind==='walk'
   early=noise+`
    vec3 bare=diffuseColor.rgb;
    bare*=1.-.42*wet*(.75+.25*patchy);
    vec3 white=mix(vec3(.60,.63,.68),vec3(.80,.83,.88),fine*.6+patchy*.4)*${trod?'.92':'.86'};
    float cover=snow*(1.-slush)*${trod?'(.62+.34*patchy)':'(.70+.26*patchy)'}*(.86+.14*fine);
    float lumps=texture2D(cloudy,vPlace.xz*1.13).r;float heap=smoothstep(.30,.72,patchy*.35+fine*.33+lumps*.32);
    vec3 mush=mix(vec3(.15,.142,.13),vec3(.50,.495,.48),heap);
    bare=mix(bare,mush,slush*${trod?'.72':'.86'}*(.45+.55*heap));
    diffuseColor.rgb=mix(bare,white,clamp(cover,0.,.96));`
   late=noise+`
    float graze=pow(1.-clamp(dot(normalize(cameraPosition-vPlace),vec3(0.,1.,0.)),0.,1.),3.2);
    float film=wet*(1.-snow*.75)*(1.-slush*.35*patchy)*(.13+.80*graze)*(.45+.55*patchy)*${trod?'.55':'1.'};
    // Stones break the reflection up and stretch it towards the viewer.
    vec2 q=vPlace.xz*7.;vec2 rough=vec2(sin(q.x*1.7+sin(q.y*2.3)*1.4),sin(q.y*1.9+sin(q.x*2.1)*1.6))*.5;
    vec3 shine=(seen(rough*vec2(.004,.016))+seen(rough.yx*vec2(.006,.03)+vec2(0.,.02))+seen(rough*vec2(.008,.02)-vec2(0.,.02)))/3.;
    outgoingLight=mix(outgoingLight,shine,clamp(film,0.,.8));`
  }else if(kind==='puddle'){
   head+='uniform sampler2D mirror;\n'+mirrorCode+ripple
   late=`
    float graze=pow(1.-clamp(dot(normalize(cameraPosition-vPlace),vec3(0.,1.,0.)),0.,1.),2.2);
    vec2 n=rings(vPlace.xz)*rain*.035+vec2(sin(vPlace.x*5.+clock*1.7),sin(vPlace.z*6.+clock*1.3))*.0018;
    vec3 floorTone=mix(vec3(.035,.037,.038),vec3(.10,.092,.08),slush);
    outgoingLight=mix(floorTone*(1.+snow),seen(n*vec2(1.,1.6)),clamp(.30+.66*graze,0.,.95)*(1.-slush*.3));
    diffuseColor.a*=wet*(1.-snow*.35);`
  }else if(kind==='ground'){
   early=noise+`
    vec3 white=mix(vec3(.66,.69,.75),vec3(.86,.89,.94),fine*.45+patchy*.55);
    float cover=mix(snow,.86,slush)*(.84+.16*patchy);
    diffuseColor.rgb*=1.-.25*wet;
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.30,.29,.25),slush*.5),slush);
    diffuseColor.rgb=mix(diffuseColor.rgb,white,clamp(cover*smoothstep(slush*.62,slush*.62+.3,patchy*.6+fine*.4+.35*(1.-slush)),0.,.97));`
  }else if(kind==='build'){
   early=noise+`
    float top=smoothstep(.45,.8,abs(vUpward.y));
    diffuseColor.rgb*=1.-.14*wet;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.89),top*snow*(1.-slush*.45)*(.8+.2*patchy));`
  }else if(kind==='decal'){
   early='diffuseColor.a*=1.-snow*(1.-slush*.75)*.86;'
  }else if(kind==='paint'){
   early=noise+'vec3 white=vec3(.74,.77,.82);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.12*wet),white,snow*(1.-slush)*.93);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.33,.33),slush*(.35+.4*fine));'
  }else if(kind==='track'){
   // Wheel tracks: faint wear in summer, bare wet strips through the snow.
   early='float keep=diffuseColor.a;float edge=smoothstep(.0,.16,keep);vec3 strip=mix(vec3(.085,.087,.092),vec3(.062,.060,.056),slush);float melt=max(snow*(1.-slush),slush*.92);diffuseColor.rgb=mix(diffuseColor.rgb,strip,melt);float ragged=smoothstep(.25,.75,texture2D(cloudy,vPlace.xz*.19).r);diffuseColor.a=mix(keep,smoothstep(.0,.17,keep-.03*ragged)*(.58+.28*ragged),melt);'
  }else if(kind==='needles'){
   // Conifers keep their needles and carry the snow.
   early=noise+'diffuseColor.rgb*=1.-.22*wet;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.81,.86),snow*(1.-slush*.6)*(.10+.62*smoothstep(.42,.80,fine*.62+patchy*.18+vUpward.y*.22)));'
  }else if(kind==='leaves'){
   head+='uniform sampler2D twigs;\n';s.uniforms.twigs={value:twigs()}
  }
  if(['road','walk','ground','paint','decal','track','puddle'].includes(kind)){early=underRoof(early);late=underRoof(late)}
  // In dry weather none of this shows, and the lookups are saved.
  const calm=(code,when)=>code&&'if('+when+'>0.){'+code+'}';if(kind!=='puddle'){early=calm(early,'wet+snow+slush');late=calm(late,'wet')}
  s.fragmentShader=head+s.fragmentShader
  if(kind==='leaves')s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
    // Trees are bare in winter: twigs stand in for the leaves.
    if(snow>.1){vec4 w=texture2D(twigs,vMapUv);diffuseColor=vec4(mix(w.rgb*.30,vec3(.72,.75,.80),(1.-slush)*smoothstep(.35,.95,w.g)*.85),w.a);}
    else diffuseColor.rgb*=1.-.2*wet;
    #include <alphatest_fragment>`)
  else if(early)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{'+early+'}')
  if(late)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{'+late+'}\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>(key?key():'')+'|ilm-'+kind
 m.needsUpdate=true
}
let twig
function twigs(){
 return twig??=canvas(256,256,c=>{
  const r=rand(19);c.lineCap='round'
  const grow=(x,y,a,l,w)=>{if(l<7)return;const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l,k=110+r()*120|0;c.strokeStyle='rgb('+k+','+k+','+k+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();for(let i=0;i<3;i++)grow(u,v,a+(r()-.5)*1.5,l*(.62+r()*.2),Math.max(1.3,w*.66))}
  for(let i=0;i<5;i++)grow(128+(r()-.5)*70,250-r()*60,-1.57+(r()-.5)*2,44,4.5)
  for(let i=0;i<3;i++)grow(r()*256,128+(r()-.5)*120,r()*6.28,30,3)
 })
}
function pools(scene){
 const r=rand(52),b=new Batch()
 mats.puddle=Object.assign(new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-6,map:canvas(512,512,c=>{
  // Four outlines with soft shallow edges.
  for(let k=0;k<4;k++)for(let q=0;q<9;q++){
   const cx=128+k%2*256,cy=128+(k>>1)*256;c.fillStyle='rgba(255,255,255,'+(q<8?.16:.5)+')';c.beginPath()
   for(let i=0;i<=40;i++){const a=i/40*6.2832,d=(118-q*4.2)*(.80+.11*Math.sin(a*2+k*1.7)+.07*Math.sin(a*5+k*2.9)+.03*Math.sin(a*11+k));c.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
   c.fill()
  }
 })}),{name:'puddle'});weathered(mats.puddle,'puddle')
 for(const [path,list] of [[main,puddles],[opp,oppPuddles]])for(const p of list){
  const P=(s,o)=>{const [x,y]=path.at(s,o);return [x,.0135,y]},k=r()*4|0,u=k%2*.5,v=.5-(k>>1)*.5,n=Math.max(1,Math.round(p.l/3))
  for(let i=0;i<n;i++){const a=p.s-p.l/2+p.l*i/n,e=a+p.l/n;b.quad(P(a,p.off-p.w/2),P(a,p.off+p.w/2),P(e,p.off+p.w/2),P(e,p.off-p.w/2),'puddle',[u,v+.5*i/n,u+.5,v+.5*(i+1)/n])}
 }
 const g=b.finish(new T.Group());for(const m of g.children)m.renderOrder=6;scene.add(g);return g
}
// Snow cleared off the carriageway lies along the kerbs, except at stops and crossings, and never on the rails.
function banks(scene){
 const lump=new T.IcosahedronGeometry(1,2),p=lump.attributes.position
 for(let i=0;i<p.count;i++){const y=p.getY(i),w=1+.17*Math.sin(p.getX(i)*5.1+p.getZ(i)*3.7)+.1*Math.sin(p.getZ(i)*9.3);p.setXYZ(i,p.getX(i)*w,Math.max(-.1,y)*w,p.getZ(i)*w)}
 {const q=new T.Vector3(),nrm=lump.attributes.normal;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);q.y=q.y*1.3+.25;q.normalize();nrm.setXYZ(i,q.x,q.y,q.z)}}
 const mat=new T.MeshLambertMaterial({color:0xe9eef5}),mesh=new T.InstancedMesh(lump,mat,560),o=new T.Object3D(),rnd=k=>{const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)},tone=new T.Color()
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh)
 let at=null,kind=null
 return (s,weather)=>{
  mesh.visible=weather.snow>0;const slot=Math.floor(s/8)
  if(!mesh.visible||slot===at&&kind===weather)return
  at=slot;kind=weather;let n=0
  const q=opp.project(...main.at(s,-main.halfAt(s))).s
  for(const [path,centre,ahead] of [[main,s,1],[opp,q,-1]])for(let i=0;i<70;i++)for(const side of [1,-1]){
   const k=Math.floor(centre/1.9)+(i-14)*ahead,key=k*2+(side>0?1:0)+(path===opp?9e4:0),t=k*1.9+rnd(key)*1.2
   let z=.34+rnd(key+.7)*.5
   if(t<4||t>path.length-6||path.cross[Math.round(t)]||path===main&&side>0&&stops.some(p=>t>p.s-24&&t<p.s+5)||path.crossings.some(c=>Math.abs(c-t)<3.5))z=0
   if(weather.slush)z*=.6
   const [x,y]=path.at(t,side*((side>0?path.edge(t):path.halfAt(t))+.5+rnd(key+.3)*.3));if(z&&(paved(x,y)||roofed(x,y)||tracked(x,y,2.6)))z=0
   o.position.set(x,.05,-y);o.rotation.y=path.heading(t)+rnd(key+.5)*.6;o.scale.set((1.2+rnd(key+.9)*.8)*z,.52*z,.62*z);o.updateMatrix();mesh.setMatrixAt(n,o.matrix)
   const g=weather.slush?.40+rnd(key+.2)*.2:.82+rnd(key+.2)*.18;mesh.setColorAt(n++,tone.setRGB(g,g*.99,g*(weather.slush?.95:1.02)))
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
 }
}
// Rain streaks and flakes live in a box that follows the camera and wraps around.
function falling(scene){
 const make=(n,rain)=>{
  const g=new T.BufferGeometry(),seed=new Float32Array(n*(rain?2:1)*4),r=rand(rain?3:4)
  for(let i=0;i<n;i++){const a=[r(),r(),r()];if(rain){seed.set([...a,0],i*8);seed.set([...a,1],i*8+4)}else seed.set([...a,r()],i*4)}
  g.setAttribute('seed',new T.BufferAttribute(seed,4));g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*(rain?2:1)*3),3))
  const u={clock:air.clock,eye:{value:new T.Vector3()},near:{value:0},drift:{value:new T.Vector3()},tall:{value:500},mushy:air.slush}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
   vertexShader:`attribute vec4 seed;uniform vec3 eye,drift;uniform float clock,near,tall,mushy;varying float fade;
    void main(){
     vec3 box=vec3(34.,16.,34.);float fall=${rain?'(11.+seed.x*4.)':'mix(1.5+seed.w*1.1,5.2,mushy)'};
     vec3 p=seed.xyz*box;p.y-=clock*fall;p.xz+=drift.xz*clock${rain?'':'+vec2(sin(clock*1.1+seed.w*40.),cos(clock*.9+seed.w*31.))*.5'};
     p=mod(p-eye+box*.5,box)-box*.5+eye;
     ${rain?'p.y+=seed.w*(.34+seed.y*.22);p.xz-=drift.xz*seed.w*.03;':''}
     vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;fade=step(near,d)*(1.-smoothstep(9.,19.,d))*step(0.,p.y);${dryInside}
     gl_Position=projectionMatrix*v;${rain?'':'gl_PointSize=min(13.,tall*(.028+.03*seed.w)*(1.+mushy*.5)/max(.4,d));'}
    }`,
   fragmentShader:rain?'varying float fade;void main(){gl_FragColor=vec4(.80,.86,.92,fade*.30);}':'varying float fade;uniform float mushy;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(mix(.97,.80,mushy)),fade*(1.-smoothstep(.2,.5,d))*.92);}'})
  const o=rain?new T.LineSegments(g,m):new T.Points(g,m);o.frustumCulled=false;o.renderOrder=20;o.visible=false;scene.add(o);return o
 }
 return {rain:make(3600,true),snow:make(5200,false)}
}
// Spray and slush thrown up by wheels, for the trolley and the cars alike.
function spray(scene){
 const n=1100,pos=new Float32Array(n*3),life=new Float32Array(n),vel=new Float32Array(n*3),g=new T.BufferGeometry();let next=0
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('life',new T.BufferAttribute(life,1))
 const u={tall:{value:500},brown:air.slush},m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
  vertexShader:'attribute float life;uniform float tall;varying float a;void main(){vec4 v=viewMatrix*vec4(position.x,position.y+raised(position.xz),position.z,1.);a=clamp(life,0.,1.);gl_Position=projectionMatrix*v;gl_PointSize=life>0.?min(60.,tall*(.13+.5*(1.-a))/max(.5,-v.z)):0.;}',
  fragmentShader:'varying float a;uniform float brown;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.90,.93,.96),vec3(.42,.40,.37),brown),(1.-smoothstep(.08,.5,d))*a*mix(.55,.62,brown));}'})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=19;scene.add(o)
 return {u,o,add(x,y,z,vx,vy,vz,l=1){const i=next;next=(next+1)%n;pos.set([x,y,z],i*3);vel.set([vx,vy,vz],i*3);life[i]=l},
  step(dt){for(let i=0;i<n;i++)if(life[i]>0){life[i]-=dt*1.5;vel[i*3+1]-=7.5*dt;for(let k=0;k<3;k++)pos[i*3+k]+=vel[i*3+k]*dt;if(pos[i*3+1]<.02)life[i]=0}g.attributes.position.needsUpdate=g.attributes.life.needsUpdate=true}}
}
// Head and tail lamps that show from afar in bad weather, and in the wet road.
function lamps(scene,count){
 const pos=new Float32Array(count*12),col=new Float32Array(count*12),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3))
 const o=new T.Points(g,new T.PointsMaterial({size:.95,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:canvas(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.18,'#ffffffb0');q.addColorStop(.5,'#ffffff22');q.addColorStop(1,'#ffffff00');c.fillStyle=q;c.fillRect(0,0,64,64)})}))
 o.frustumCulled=false;o.renderOrder=18;scene.add(o)
 return (list,poses,cam,on)=>{
  o.visible=on;if(!on)return
  list.forEach((c,i)=>{
   if(c.away){col.fill(0,i*12,i*12+12);return}
   const {at,h}=poses[i],fx=Math.cos(h),fz=-Math.sin(h),facing=((cam.position.x-at[0])*fx+(cam.position.z+at[1])*fz)>0
   for(let k=0;k<4;k++){const front=k<2,d=front?2.22:-2.25,r=k%2?.68:-.68,j=(i*4+k)*3,v=front===facing?front?1:.55:0;pos[j]=at[0]+fx*d-fz*r;pos[j+1]=front?.66:.82;pos[j+2]=-at[1]+fz*d+fx*r;col[j]=v;col[j+1]=front?v*.95:0;col[j+2]=front?v*.82:0}
  })
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true
 }
}
// Where the wheels throw up water.
const throws=buss||railed?[...kit.axles,...long?[kit.axles[1]+kit.hitch.shift]:[]]:long?[2.75,8.7,15.35]:[2.75,8.7]
// Drops and slush on the windscreen, wiped by two blades that really pass over them.
function windscreen(bus,renderer){
 const W=768,H=480,pane=canvas(W,H,()=>{},true),c=pane.image.getContext('2d'),mat=new T.MeshBasicMaterial({map:pane,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}),{half:y1,low:z0,high:z1,foot,deep}=kit.glass,y0=-y1
 const g=new T.BufferGeometry(),v=[],uv=[],idx=[],N=16
 for(let i=0;i<=N;i++)for(const [z,t] of [[z0,0],[z1,1]]){const y=y0+(y1-y0)*i/N;v.push(deep(y,z),z,-y);uv.push(i/N,t)}
 for(let i=0;i<N;i++)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 const glass=new T.Mesh(g,mat);glass.renderOrder=31;bus.model.add(glass)
 // Unwiped water bends the light: what is behind it is read back from the picture
 // drawn so far and shown out of focus. `veil` says how thick the film is where.
 const vw=256,vh=160,film=canvas(vw,vh,()=>{},true),f=film.image.getContext('2d'),buffer=new T.Vector2()
 const blur=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{seen:{value:null},film:{value:film},cloudy:air.cloudy,clock:air.clock,snow:air.snow,slush:air.slush,dark:night.dark,size:{value:buffer}},
  vertexShader:'varying vec2 vPane;void main(){vPane=uv;vec4 at=modelMatrix*vec4(position,1.);at.y+=raised(at.xz);gl_Position=projectionMatrix*viewMatrix*at;}',
  fragmentShader:`uniform sampler2D seen,film,cloudy;uniform float clock,snow,slush,dark;uniform vec2 size;varying vec2 vPane;
   void main(){
    float m=texture2D(film,vPane).a;if(m<.015)discard;
    // Rivulets creep down the glass.
    float run=texture2D(cloudy,vec2(vPane.x*2.6,vPane.y*.9+clock*.035)).r,drop=texture2D(cloudy,vPane*vec2(7.,5.)+vec2(0.,clock*.02)).r;
    vec2 bend=vec2(run-.5,drop-.5)*m*vec2(.085,.06),at=gl_FragCoord.xy/size+bend;float lod=1.2+4.4*m;vec2 px=exp2(lod)*.8/size;
    vec3 c=texture2D(seen,at,lod).rgb*.36+(texture2D(seen,at+px*vec2(1.,.4),lod).rgb+texture2D(seen,at+px*vec2(-.4,1.),lod).rgb+texture2D(seen,at-px*vec2(1.,.4),lod).rgb+texture2D(seen,at+px*vec2(.4,-1.),lod).rgb)*.16;
    float rime=smoothstep(.2,.85,m*.8+drop*.45);
    c=mix(c*(1.+.10*m),vec3(.83,.87,.92)*(1.-.8*dark),snow*(1.-slush)*rime*.86*m);c=mix(c,vec3(.47,.46,.44)*(1.-.8*dark),slush*rime*.66*m);
    gl_FragColor=vec4(c,smoothstep(.015,.2,m));
   }`})
 const lens=new T.Mesh(g,blur);lens.renderOrder=30;lens.visible=false;bus.model.add(lens)
 let copy=null
 lens.onBeforeRender=r=>{
  if(r.getRenderTarget())return
  r.getDrawingBufferSize(buffer);if(!copy||copy.image.width!==buffer.x||copy.image.height!==buffer.y){copy?.dispose();copy=new T.FramebufferTexture(buffer.x,buffer.y);copy.generateMipmaps=true;copy.minFilter=T.LinearMipmapLinearFilter;copy.magFilter=T.LinearFilter;blur.uniforms.seen.value=copy}
  r.copyFramebufferToTexture(copy)
  // The softer sizes of the picture are what the film shows.
  const gl=r.getContext(),id=r.properties.get(copy).__webglTexture;r.state.bindTexture(gl.TEXTURE_2D,id);gl.generateMipmap(gl.TEXTURE_2D);r.state.unbindTexture()
 }
 let wet=0,owed=0,rest=0,thaw=0
 const black=new T.MeshLambertMaterial({color:0x121315}),arms=kit.glass.arms.map(([y,L,to=1])=>{
  const hub=new T.Group();hub.position.set(deep(y,foot)-kit.glass.hub,foot,-y)
  const arm=new T.Mesh(new T.BoxGeometry(.018,.62,.022),black),blade=new T.Mesh(new T.BoxGeometry(.022,.82,.03),black);arm.position.y=.31;blade.position.set(.012,.66,.02);hub.add(arm,blade);hub.scale.y=L/1.07;bus.model.add(hub);return {hub,y,L,to}
 })
 const UP=new T.Vector3(0,1,0),lean=new T.Vector3()
 // The upright kind: at rest arm and blade lie along the foot of the glass, on the way up the blade stands up and crosses the glass like that.
 const pan=kit.glass.pan,held=(i,q)=>{const [y,,to=1]=kit.glass.arms[i],[A,B]=pan,k=clamp((q-.85)/.55,0,1),w=k*k*(3-2*k),n=q*(.16+.84*w),cy=y-to*Math.sin(q)*A,cz=foot+.02+i*.05*w+Math.cos(q)*A;return {mid:[cy,cz],ends:[-1,1].map(e=>[cy-to*e*Math.sin(n)*B,cz+e*Math.cos(n)*B])}}
 if(pan)for(const h of arms){h.hub.clear();h.hub.scale.y=1;h.hub.add(h.arm=new T.Mesh(new T.BoxGeometry(.020,1,.024),black));h.blade=new T.Mesh(new T.BoxGeometry(.022,2*pan[1],.028),black);bus.model.add(h.blade)}
 const strip=(i,a,b)=>{for(const [c,W,H] of [[pane.image.getContext('2d'),768,480],[f,vw,vh]]){
  const at=([y,z])=>[(y-y0)/(y1-y0)*W,(1-(z-z0)/(z1-z0))*H],n=Math.max(1,Math.ceil(Math.abs(b-a)/.12));c.globalCompositeOperation='destination-out';c.fillStyle=c.strokeStyle='#000';c.lineWidth=W*.012
  for(let j=0;j<n;j++){const p=held(i,a+(b-a)*j/n).ends.map(at),q=held(i,a+(b-a)*(j+1)/n).ends.map(at);c.beginPath();c.moveTo(...p[0]);c.lineTo(...p[1]);c.lineTo(...q[1]);c.lineTo(...q[0]);c.closePath();c.fill();c.stroke()}
  c.globalCompositeOperation='source-over'}}
 const still=bus.model.getObjectByName('Kojamehed');if(still)still.visible=false
 let phase=0,last=0,drops=0
 const X=y=>(y-y0)/(y1-y0)*W,Z=z=>(1-(z-z0)/(z1-z0))*H,r=Math.random
 const clear=()=>{c.clearRect(0,0,W,H);f.clearRect(0,0,vw,vh);film.needsUpdate=true;wet=0}
 const sector=(y,L,a,b,to=1)=>{
  // Angles are from straight up, towards the driver's side.
  for(const [c,W,H] of [[pane.image.getContext('2d'),768,480],[f,vw,vh]]){
  const X=y=>(y-y0)/(y1-y0)*W,Z=z=>(1-(z-z0)/(z1-z0))*H,s=W/(y1-y0),t=H/(z1-z0);c.save();c.translate(X(y),Z(foot));c.scale(s,t);c.beginPath();for(let i=0;i<=6;i++){const q=a+(b-a)*i/6;c.lineTo(-to*Math.sin(q)*(L+.02),-Math.cos(q)*(L+.02))}for(let i=6;i>=0;i--){const q=a+(b-a)*i/6;c.lineTo(-to*Math.sin(q)*.24,-Math.cos(q)*.24)}c.closePath();c.restore();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill();c.globalCompositeOperation='source-over'}
 }
 return {clear,veil:()=>wet,dim(d){mat.color.setScalar(1-.72*d)},step(g,dt,on,weather,splat){
  glass.visible=on&&(weather.wet>0||weather.snow>0)
  const park=1.49,far=pan?-.84:-.28,before=phase
  // Slow wipers rest between strokes, fast ones never stop. Switched off, they finish the stroke.
  if(rest>0)rest-=dt
  else if(g.wiper||phase>0){phase+=dt*(g.wiper===2?6.2:4.2);if(phase>=6.2832){phase=0;rest=g.wiper===2?0:g.wiper?1.5:0}}
  const ang=p=>park+(far-park)*(.5-.5*Math.cos(p)),a=ang(before),b=ang(phase)
  // At rest both blades lie to the driver's side, inside the width of the glass, and
  // they lean with its curve.
  if(pan)arms.forEach(({hub,arm,blade,y},i)=>{
   const {mid,ends:[p,q]}=held(i,b),x=([y,z])=>deep(y,z)-kit.glass.hub*.55,my=mid[0]-y,mz=mid[1]-foot,mx=x(mid)-hub.position.x
   hub.quaternion.setFromUnitVectors(UP,lean.set(mx,mz,-my).normalize());arm.scale.y=Math.hypot(mx,my,mz);arm.position.y=arm.scale.y/2
   blade.position.set((x(p)+x(q))/2,(p[1]+q[1])/2,-(p[0]+q[0])/2);blade.quaternion.setFromUnitVectors(UP,lean.set(x(q)-x(p),q[1]-p[1],p[0]-q[0]).normalize())
  })
  else for(const {hub,y,L,to} of arms){const dy=Math.sin(b)*L*to,up=Math.cos(b)*L;hub.quaternion.setFromUnitVectors(UP,lean.set((deep(y-dy,foot+up)-deep(y,foot))*(.65+.35*Math.cos(b)),up,dy).normalize())}
  if(!glass.visible){lens.visible=false;return}
  // The film thickens faster at speed. Without wipers it hides the road in some fifteen seconds.
  // Under a roof nothing new falls on it.
  const under=roofed(g.bus.x,g.bus.y)||vault(g.bus.x,g.bus.y)<=0
  if(on&&dt>0&&!under){
   owed+=dt*(.045+g.bus.v*.0042)*(weather.slush?1.35:weather.snow?1.1:1);wet=g.wiper?Math.max(0,wet-dt*.8):Math.min(1,wet+dt*.07)
   if(owed>.025){f.globalAlpha=Math.min(.2,owed);f.fillStyle='#fff';f.fillRect(0,0,vw,vh);f.globalAlpha=1;owed=0;film.needsUpdate=true}
  }
  lens.visible=glass.visible
  if(a!==b)film.needsUpdate=true
  if(a!==b&&pan)arms.forEach((_,i)=>strip(i,a,b))
  else if(a!==b)for(const {y,L,to} of arms)sector(y,L,Math.min(a,b)-.03,Math.max(a,b)+.03,to)
  const heavy=weather.slush?1:0,flake=weather.snow&&!heavy,rate=(flake?46:heavy?60:95)*(.45+g.bus.v/13);if(!under)drops+=rate*dt
  while(drops>1){
   drops--;const x=r()*W,y=r()*H
   if(flake){c.fillStyle='rgba(238,243,250,.8)';c.beginPath();c.arc(x,y,3+r()*6,0,7);c.fill()}
   else if(heavy){const k=168+r()*56|0,q=1.5+r()*r()*8;c.fillStyle='rgba('+k+','+k+','+(k+4)+','+(.35+r()*.4)+')';c.beginPath();c.ellipse(x,y,q,q*1.5,0,0,7);c.fill();if(r()<.2){c.fillStyle='rgba('+k+','+k+','+k+',.22)';c.fillRect(x-q*.4,y,q*.8,12+r()*46)}}
   else{const q=1+r()*2.2,k=c.createRadialGradient(x-q*.3,y-q*.4,0,x,y,q);k.addColorStop(0,'rgba(240,246,252,.5)');k.addColorStop(.55,'rgba(150,165,178,.22)');k.addColorStop(1,'rgba(30,38,46,.36)');c.fillStyle=k;c.beginPath();c.ellipse(x,y,q*.8,q,0,0,7);c.fill();if(r()<.12){c.fillStyle='rgba(205,216,226,.16)';c.fillRect(x-1,y-r()*70,2.4,70)}}
  }
  // With the wipers on, the heater and the wind keep what they do not reach from closing up.
  if(g.wiper&&(thaw+=dt)>.4){thaw=0;for(const [c,W,H] of [[pane.image.getContext('2d'),768,480],[f,vw,vh]]){c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.13)';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}film.needsUpdate=true}
  // Dirty water from a car ahead.
  if(splat>0&&r()<splat*dt*26)for(let i=0;i<9;i++){const x=r()*W,y=H*(.2+r()*.8);c.fillStyle=heavy?'rgba(96,88,76,.6)':'rgba(186,196,204,.3)';c.beginPath();c.ellipse(x,y,1+r()*4,1.5+r()*7,0,0,7);c.fill()}
  last+=dt;if(last>.04){last=0;pane.needsUpdate=true}
 }}
}
export function weatherSystem(scene,renderer,bus,sky,sun,hemi,carCount){
 const lamplight=lanterns(scene)
 air.cloudy.value=cloudy()
 for(const [k,n] of [...Object.keys(mats).filter(n=>n.includes('#')).map(n=>[{asphalt:'road',walk:'walk',grass:'ground'}[n.split('#')[0]],n]),['ground','farland'],['ground','kerb'],['build','roof'],['build','plain'],...Object.keys(mats).filter(n=>/^(lehed|okkad)_/.test(n)).map(n=>[n[0]==='l'?'leaves':'needles',n]),['track','wheel'],['paint','paint'],...['gutter','patchDark','patchPale','seam','crack0','crack1','crack2','crack3','cover','hole','slab'].map(n=>['decal',n]),['build','maja'],...wetted])if(mats[n])weathered(mats[n],k)
 const water=pools(scene),bank=banks(scene),fall=falling(scene),mist=spray(scene),glow=lamps(scene,carCount),pane=windscreen(bus,renderer)
 // A low-resolution picture of the world upside down, for everything wet.
 const target=new T.WebGLRenderTarget(512,288,{type:T.HalfFloatType}),under=new T.PerspectiveCamera(),aim=new T.Vector3(),flat=ground;flat.length=0;air.mirror.value=target.texture
 under.layers.enable(2)
 scene.traverse(o=>{if(o.isMesh&&(o.material.userData?.flat||['asphalt','walk','grass','kerb','paint','wheel','gutter','patchDark','patchPale','seam','crack0','crack1','crack2','crack3','cover','hole','slab','steel','farland','water',...flatNames].includes(o.material.name?.split('#')[0])))flat.push(o)});flat.push(...water.children)
 // Rain, snow and spray are only as bright as the hour.
 for(const m of [fall.rain.material,fall.snow.material,mist.o.material]){m.uniforms.dark=night.dark;m.fragmentShader='uniform float dark;\n'+m.fragmentShader.replace(/}\s*$/,'gl_FragColor.rgb*=1.-.74*dark;}')}
 let kind=null,hour=null,frame=0
 function reflect(cam,inside){
  const e=cam.matrixWorld.elements;under.fov=cam.fov;under.aspect=cam.aspect;under.near=.3;under.far=1650;under.updateProjectionMatrix()
  under.position.set(cam.position.x,-cam.position.y,cam.position.z);aim.set(-e[8],e[9],-e[10]).add(under.position);if(night.dark.value>.5)under.layers.disable(1);else under.layers.enable(1);under.up.set(e[4],-e[5],e[6]);under.lookAt(aim);under.updateMatrixWorld();under.matrixWorldInverse.copy(under.matrixWorld).invert()
  air.project.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(under.projectionMatrix).multiply(under.matrixWorldInverse)
  const hidden=[...flat,fall.rain,fall.snow].filter(o=>o.visible);for(const o of hidden)o.visible=false
  const b=bus.body.visible,skyAt=sky.position.y;if(inside)bus.body.visible=false
  sky.position.copy(under.position);renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,under);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true
  sky.position.copy(cam.position);bus.body.visible=b;for(const o of hidden)o.visible=true
 }
 const v=new T.Vector3()
 return {
  target,veil:pane.veil,
  splash(side,force,g){
   const n=26+force*80|0,b=bus.body
   for(let i=0;i<n;i++){bus.world(2.75+(Math.random()-.5)*.9,side*1.15,.08,v);const a=b.rotation.y,out=side*(1.4+Math.random()*4.6*force),f=g.v*.55+Math.random()*2,up=1.4+Math.random()*3.8*force
    // Right of travel is (sin h, cos h) in scene x and z.
    const h=a-Math.PI;mist.add(v.x,v.y,v.z,Math.sin(h)*out+Math.cos(h)*f,up,Math.cos(h)*out-Math.sin(h)*f,1)}
  },
  // The sheet of water a wheel throws over the pavement, leaning the way the trolley moves.
  wave(force,g){
   const h=bus.body.rotation.y-Math.PI,rx=Math.sin(h),rz=Math.cos(h),fx=Math.cos(h),fz=-Math.sin(h)
   for(let i=0;i<300;i++){
    const k=i/300,u=Math.random();bus.world(2.1+k*3.4,1.22+Math.random()*.25,.06+Math.random()*.12,v)
    const out=(2.2+u*5.2)*(.55+.45*force),up=(1.9+Math.random()*3.1)*(.5+.5*force)*(1.1-u*.35),f=g.v*(.18+.3*Math.random())
    mist.add(v.x,v.y,v.z,rx*out+fx*f,up,rz*out+fz*f,1.15+Math.random()*.5)
   }
  },
  step(g,dt,cam,mode,poses,mirrorTurn,when='paev'){
   const w=conditions[g.kind];frame++;air.clock.value+=dt
   if(kind!==g.kind||hour!==when){
    kind=g.kind;hour=when;air.wet.value=w.wet;air.snow.value=w.snow;air.slush.value=w.slush;air.rain.value=kind==='vihm'?1:kind==='lorts'?.5:0
    const grey=kind==='kuiv'?0:1;sky.material.uniforms.grey.value=kind==='kuiv'?0:kind==='lumi'?.86:1
    sun.intensity=grey?(kind==='lumi'?1.15:.5):3.1;hemi.intensity=grey?(kind==='lumi'?2.5:kind==='vihm'?1.7:1.9):1.75
    hemi.groundColor.set(w.snow>.5?0xdfe6ee:0x9c9a86);hemi.color.set(grey?0xd5dde6:0xdbeaff)
    scene.fog.color.set(kind==='kuiv'?0xc6d3dc:kind==='lumi'?0xcfd6dd:kind==='vihm'?0xa3adb5:0xa9afb3);scene.fog.density=kind==='kuiv'?.0017:kind==='lumi'?.0062:kind==='vihm'?.0036:.0052
    scene.environmentIntensity=grey?.4:.55;
    const z=tone[when];night.dark.value=z.dark;sun.color.set(z.sunColor||0xfff0d8);sun.intensity*=z.sun;hemi.intensity*=z.hemi*(w.snow>.5&&z.dark?1.5:1);scene.environmentIntensity*=z.env;renderer.toneMappingExposure=z.exposure;sky.material.uniforms.hour.value.set(...z.sky)
    if(z.hemiColor){hemi.color.set(z.hemiColor);hemi.groundColor.multiplyScalar(.6);scene.fog.color.lerp(fogged.set(z.fog),w.snow>.5&&when==='oo'?.88:.94)}lamplight.visible=z.dark>0;pane.dim(z.dark)
    water.visible=w.wet>.5;pane.clear()
   }
   bank((g.bus.shade||g.bus).s,w)
   const inside=mode===0,saloon=mode===3;renderer.getDrawingBufferSize(size)
   // In a tunnel nothing falls; the outside camera is above its lid.
   const open=mode===1||vault(cam.position.x,-cam.position.z)>0
   for(const [o,on] of [[fall.rain,g.kind==='vihm'||g.kind==='lorts'],[fall.snow,w.snow>0]]){o.visible=on&&open;const u=o.material.uniforms;u.eye.value.copy(cam.position);u.near.value=inside?2.1:saloon?10.2:.4;u.tall.value=size.y;u.drift.value.set(1.1,0,.5)}
   // Wheels of the trolley and of nearby cars throw up what lies on the road.
   const b=g.bus,on=b.shade||b;let splat=0
   if(w.wet>.5&&dt>0){
    if(b.v>3)for(const back of throws)for(const side of [1,-1])if(Math.random()<b.v*dt*3.2){bus.world(back+.4,side*1.05,.12,v);mist.add(v.x,v.y,v.z,(Math.random()-.5)*1.4,.7+Math.random()*1.1,(Math.random()-.5)*1.4,.7)}
    g.traffic.cars.forEach((c,i)=>{if(c.away||c.v<3)return;const {at,h}=poses[i],dx=at[0]-cam.position.x,dz=-at[1]-cam.position.z;if(dx*dx+dz*dz>4900)return;if(Math.random()<c.v*dt*3.4){const side=Math.random()<.5?1:-1,fx=Math.cos(h),fz=-Math.sin(h);mist.add(at[0]-fx*1.9-fz*side*.7,.12,-at[1]-fz*1.9+fx*side*.7,fx*c.v*.35+(Math.random()-.5),.8+Math.random()*1.2,fz*c.v*.35+(Math.random()-.5),.8)}
     if(c.path===main&&Math.abs(c.s-c.length-on.s-7)<9&&Math.abs(c.path.lane(c.s,0)-3.25*c.k-on.off)<4)splat=Math.max(splat,c.v/12)})
   }
   mist.u.tall.value=size.y;mist.step(dt);glow(g.traffic.cars,poses,cam,g.kind!=='kuiv'||night.dark.value>0)
   if(night.dark.value)follow(bus)
   if(night.dark.value&&frame%3===1){const run=g.traffic.trams.list.filter(t=>!t.away);shine(bus,[...g.traffic.cars,...run],[...poses,...run.map(t=>g.traffic.pose(t))])}
   pane.step(g,dt,inside,w,splat)
   // In the cab this takes the one frame in three that the rear-view cameras leave free.
   if(w.wet>.5&&(inside?mirrorTurn===2:frame%(lite?3:2)===0)){const t=Math.min(560,size.x>>1);if(target.width!==t){target.setSize(t,Math.round(t*size.y/size.x))}reflect(cam,inside||saloon)}
  }
 }
}
