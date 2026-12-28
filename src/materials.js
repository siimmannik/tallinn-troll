import {lite,shrink} from './lite.js'
import * as T from 'three'
import {mats,canvas,rand} from './mesh.js'
// One storey by one window bay, 3 × 3 m, for each kind of building.
const bays={
 paneel:(c,r)=>{c.fillStyle='#d9d5cb';c.fillRect(0,0,256,256);grain(c,r,900);c.fillStyle='#a39f95';c.fillRect(0,0,256,4);c.fillRect(0,0,2,256);c.fillRect(254,0,2,256);glass(c,r,62,62,132,118,2)},
 tellis:(c,r)=>{bricks(c,r,'#d8d3c6','#b9b3a5');glass(c,r,62,58,132,124,2);c.fillStyle='#c9c4b7';c.fillRect(54,182,148,8)},
 punatellis:(c,r)=>{bricks(c,r,'#b9785c','#8c5642');glass(c,r,70,54,116,132,2);c.fillStyle='#cfc8ba';c.fillRect(62,186,132,8)},
 laud:(c,r)=>{c.fillStyle='#e6e4dd';c.fillRect(0,0,256,256);for(let y=0;y<256;y+=14){c.fillStyle='#0002';c.fillRect(0,y,256,2);c.fillStyle='#fff3';c.fillRect(0,y+2,256,2)}grain(c,r,700);c.fillStyle='#f5f3ec';c.fillRect(72,42,112,150);glass(c,r,82,52,92,130,2,true)},
 krohv:(c,r)=>{c.fillStyle='#e4dfd3';c.fillRect(0,0,256,256);grain(c,r,2600);c.fillStyle='#f3f0e8';c.fillRect(66,50,124,140);glass(c,r,74,58,108,124,2,true)},
 plekk:(c,r)=>{c.fillStyle='#c3c8cb';c.fillRect(0,0,256,256);for(let x=0;x<256;x+=16){c.fillStyle='#0000001c';c.fillRect(x,0,4,256);c.fillStyle='#ffffff40';c.fillRect(x+5,0,3,256)}grain(c,r,500)},
 klaas:(c,r)=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#4c6472');g.addColorStop(1,'#26363f');c.fillStyle=g;c.fillRect(0,0,256,256);c.fillStyle='#9fb5bf33';c.fillRect(0,0,128,170);c.fillStyle='#b9bfc2';for(const x of [0,126,253])c.fillRect(x,0,5,256);c.fillRect(0,0,256,9);c.fillStyle='#6f7a80';c.fillRect(0,206,256,50)},
 kontor:(c,r)=>{c.fillStyle='#cfcac0';c.fillRect(0,0,256,256);grain(c,r,900);glass(c,r,6,70,244,116,4)}
}
function grain(c,r,n){for(let i=0;i<n;i++){c.fillStyle=r()>.5?'#ffffff10':'#0000000e';c.fillRect(r()*256,r()*256,2+r()*9,1+r()*2)}}
function bricks(c,r,a,b){c.fillStyle=b;c.fillRect(0,0,256,256);for(let y=0;y<256;y+=8)for(let x=-12+(y%16?12:0);x<256;x+=24){c.fillStyle=a;c.globalAlpha=.78+r()*.22;c.fillRect(x+1,y+1,22,6)}c.globalAlpha=1}
function glass(c,r,x,y,w,h,n,bars){
 c.fillStyle='#f0efea';c.fillRect(x,y,w,h)
 for(let i=0;i<n;i++){
  const a=x+5+i*(w-5)/n,b=(w-5)/n-5,g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#6f8796');g.addColorStop(.5,'#33434d');g.addColorStop(1,'#1d272d');c.fillStyle=g;c.fillRect(a,y+5,b,h-10)
  c.fillStyle='#e9e3d48c';if(r()>.4)c.fillRect(a,y+5,b*.28,h-10);if(r()>.6)c.fillRect(a,y+5,b,h*.18)
  if(bars){c.fillStyle='#f0efea';c.fillRect(a,y+h*.34,b,4)}
 }
}
export const kinds=Object.keys(bays)
// All the bays lie one upon another in one picture, so that every house is drawn with one material: the kind is told by
// each 128 bays along. Every window has a look of its own from the one bay: turned over, a blind drawn down, at night
// somebody at home behind about every fourth. From 64 storeys up on it is the wall beside the window, without one.
function homely(m,r){
 const N=256,data=new Uint8Array(N*N*4*kinds.length)
 kinds.forEach((k,i)=>{const e=document.createElement('canvas');e.width=e.height=N;const c=e.getContext('2d',{willReadFrequently:true});bays[k](c,r);const d=c.getImageData(0,0,N,N).data;for(let y=0;y<N;y++)data.set(d.subarray(y*N*4,(y+1)*N*4),(i*N+N-1-y)*N*4)})
 const tiles=Object.assign(new T.DataArrayTexture(data,N,N,kinds.length),{colorSpace:T.SRGBColorSpace,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:lite?4:8,needsUpdate:true})
 m.userData.windows=false;m.customProgramCacheKey=()=>'kodu'
 m.onBeforeCompile=s=>{s.uniforms.tiles={value:tiles};s.fragmentShader='uniform highp sampler2DArray tiles;float pick,pane;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  vec2 cell=floor(vMapUv),bit=fract(vMapUv);float kind=floor(vMapUv.x/128.),bare=step(63.5,vMapUv.y);pick=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5);float other=fract(pick*97.3);
  if(bare>.5)bit.x=.035+mod(vMapUv.x,.1875);else if(other<.5)bit.x=1.-bit.x;
  vec4 tile=textureGrad(tiles,vec3(bit,kind),dFdx(vMapUv),dFdy(vMapUv));pane=(1.-smoothstep(.05,.30,dot(tile.rgb,vec3(.333))))*(1.-bare);
  float blind=step(.62,fract(pick*31.7))*smoothstep(.0,.02,bit.y-.78+.42*fract(pick*13.1));
  tile.rgb=mix(tile.rgb,mix(vec3(.42,.39,.32),vec3(.46,.47,.47),other),pane*blind*(kind==${kinds.indexOf('klaas')}.?.16:.75));diffuseColor*=tile;`).replace('#include <opaque_fragment>',`
  if(dark>0.){float tint=fract(pick*57.7);outgoingLight+=mix(vec3(1.,.66,.30),vec3(.86,.90,1.),step(.82,tint))*pane*step(pick,.25*dark)*(.45+.6*tint)*dark;}
  #include <opaque_fragment>`)}
}
// See-through layers of wear laid on the asphalt, in drawing order.
function overlays(r){
 const add=(name,order,map,p={})=>{mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1-order*.2,polygonOffsetUnits:-1-order,...p}),{name});mats[name].userData.order=order}
 const speck=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const k=r()<.5?0:255;c.fillStyle='rgba('+k+','+k+','+k+','+a+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}}
 // A patch: even in the middle, with a ragged bitumen edge.
 const patch=(fill,edge)=>canvas(256,256,(c,w,h)=>{c.fillStyle=fill;c.fillRect(5,5,w-10,h-10);speck(c,w,h,5200,.07);c.strokeStyle=edge;c.lineWidth=5;c.beginPath();for(let i=0;i<=160;i++){const t=i/40,q=t%1,j=()=>(r()-.5)*3,[x,y]=t<1?[q*(w-10)+5,5]:t<2?[w-5,q*(h-10)+5]:t<3?[w-5-q*(w-10),h-5]:[5,h-5-q*(h-10)];i?c.lineTo(x+j(),y+j()):c.moveTo(x,y)}c.stroke()})
 add('wheel',1,canvas(64,4,c=>{const g=c.createLinearGradient(0,0,64,0);for(const [t,a] of [[0,0],[.3,.13],[.5,.18],[.7,.13],[1,0]])g.addColorStop(t,'rgba(16,16,17,'+a+')');c.fillStyle=g;c.fillRect(0,0,64,4)}))
 add('gutter',1,canvas(64,256,c=>{const g=c.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(38,34,28,0)');g.addColorStop(1,'rgba(38,34,28,.72)');c.fillStyle=g;c.fillRect(0,0,64,256);for(let i=0;i<240;i++){c.fillStyle=r()<.6?'#2a251c66':'#8d806466';c.fillRect(34+r()*30,r()*256,1+r()*3,1+r()*3)}}))
 add('patchDark',2,patch('rgba(52,52,55,.42)','rgba(18,18,19,.7)'));add('patchPale',2,patch('rgba(152,149,143,.42)','rgba(30,30,30,.62)'))
 // The white bicycle painted on a cycle track.
 add('bike',4,canvas(128,128,c=>{c.strokeStyle='#f2f2ee';c.lineWidth=7;c.lineCap=c.lineJoin='round';for(const x of [34,94]){c.beginPath();c.arc(x,82,21,0,7);c.stroke()}c.beginPath();c.moveTo(34,82);c.lineTo(52,46);c.lineTo(84,46);c.lineTo(94,82);c.moveTo(52,46);c.lineTo(66,82);c.lineTo(84,46);c.moveTo(66,82);c.lineTo(34,82);c.moveTo(46,38);c.lineTo(58,38);c.moveTo(84,46);c.lineTo(80,32);c.lineTo(90,30);c.stroke()}))
 add('seam',3,canvas(16,512,c=>{let x=8;for(let y=0;y<512;y+=2){x+=(r()-.5)*1.5+(8-x)*.12;if(r()<.9){c.fillStyle='rgba(18,18,19,'+(.5+r()*.42)+')';c.fillRect(x-1.4,y,2+r()*2.4,2.5)}}}))
 for(let k=0;k<4;k++)add('crack'+k,3,canvas(512,512,c=>{
  // Branching lines; the last kind is the net of a tired surface.
  const walk=(x,y,a,n,w)=>{for(let i=0;i<n;i++){const u=x+Math.cos(a)*9,v=y+Math.sin(a)*9;c.strokeStyle='rgba(14,14,15,'+(.55+r()*.35)+')';c.lineWidth=w*(.6+r()*.7);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();x=u;y=v;a+=(r()-.5)*.95;if(x<8||y<8||x>504||y>504)return;if(w>1.6&&r()<.07)walk(x,y,a+(r()<.5?-1:1)*(.7+r()*.6),n*.5,w*.65)}}
  if(k<3){walk(10,256,(r()-.5)*.4,70,k?3.4:4.6);if(k===2)walk(80,90,.7,50,2.6)}
  else for(let i=0;i<26;i++){const a=r()*6.28,q=r()*150;walk(256+Math.cos(a)*q,256+Math.sin(a)*q,r()*6.28,5+r()*9,2.3)}
 }))
 add('cover',4,canvas(256,256,c=>{c.translate(128,128);c.fillStyle='#4b4a48';c.beginPath();c.arc(0,0,124,0,7);c.fill();c.fillStyle='#7a7772';c.beginPath();c.arc(0,0,108,0,7);c.fill();c.fillStyle='#3a3937';c.beginPath();c.arc(0,0,100,0,7);c.fill();c.save();c.beginPath();c.arc(0,0,96,0,7);c.clip();c.fillStyle='#68655f';for(let x=-96;x<96;x+=17)for(let y=-96;y<96;y+=17)c.fillRect(x+((y/17&1)?8:0),y,11,11);c.restore();c.fillStyle='#2c2b2a';c.fillRect(-56,-6,14,12);c.fillRect(42,-6,14,12)}),{alphaTest:.3})
 add('hole',4,canvas(256,256,c=>{c.translate(128,128);const blob=(q,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<=26;i++){const a=i/26*6.283,d=q*(.82+.12*Math.sin(a*3+1)+.1*Math.sin(a*7)+.04*r());c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.fill()};blob(120,'rgba(40,39,38,.5)');blob(104,'#1c1a18');blob(84,'#4a4338');for(let i=0;i<500;i++){const a=r()*6.28,d=Math.sqrt(r())*78,k=60+r()*80|0;c.fillStyle='rgb('+k+','+(k*.94|0)+','+(k*.84|0)+')';c.fillRect(Math.cos(a)*d,Math.sin(a)*d,2+r()*5,2+r()*4)}}))
 add('slab',2,canvas(512,512,c=>{c.fillStyle='rgba(150,150,147,.8)';c.fillRect(0,0,512,512);speck(c,512,512,16000,.06);for(let i=0;i<14;i++){const x=r()*512,y=r()*512,q=20+r()*70,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(40,40,40,.22)');g.addColorStop(1,'rgba(40,40,40,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}c.fillStyle='rgba(28,28,28,.85)';c.fillRect(0,0,512,7)}))
}
export const squares={}
export function flatTone([r,g,b]){const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
export async function materials(renderer){
 const r0=rand(64)
 const load=new T.TextureLoader(),names=['tarmac','grass','bark','grime','clouds','taevas']
 const tex=Object.fromEntries(await Promise.all(names.map(async n=>{const t=await load.loadAsync('street/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?4:8;return [n,await shrink(t,2e6)]})))
 // The photographed sky: all the way round, from the skyline to straight up.
 Object.assign(tex.taevas,{generateMipmaps:false,minFilter:T.LinearFilter,wrapT:T.ClampToEdgeWrapping,needsUpdate:true})
 const L=(name,p)=>mats[name]=Object.assign(new T.MeshLambertMaterial({vertexColors:true,...p}),{name})
 const S=(name,p)=>mats[name]=Object.assign(new T.MeshStandardMaterial({vertexColors:true,...p}),{name})
 L('kerb',{map:canvas(128,64,c=>{const q=rand(6);c.fillStyle='#8f8b83';c.fillRect(0,0,128,64);for(let i=0;i<900;i++){const k=q()<.6?70+q()*50:150+q()*50;c.fillStyle='rgba('+(k|0)+','+(k*.97|0)+','+(k*.9|0)+',.5)';c.fillRect(q()*128,q()*64,1+q()*3,1+q()*2)}c.fillStyle='#3a3833';c.fillRect(0,0,3,64)})});L('bark',{map:tex.bark,color:0xa39485})
 // The aerial photograph gives every surface its real tone; the close-up textures
 // only add grain. Roads take a blurred reading, so that photographed cars vanish.
 const make={asphalt:()=>S('asphalt',{map:tex.tarmac,roughness:.92}),walk:()=>L('walk',{map:tex.tarmac}),grass:()=>L('grass',{map:tex.grass})},body={}
 // One square's asphalt, pavement and lawn, sharing the photograph given later.
 squares.make=(i,j,size,tone,town=0)=>{
  const photo={value:flatTone(tone)},area={value:new T.Vector3(i*size,j*size,size)}
  for(const name of Object.keys(make)){
   const m=make[name]();delete mats[name];m.name=name+'#'+i+','+j;mats[m.name]=m
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{photo,area,town:{value:town},patina:{value:tex.grime}})
    s.vertexShader='uniform vec3 area;varying vec2 vPhoto;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPhoto=(vec2(position.x,-position.z)-area.xy)/area.z;')
    s.fragmentShader='uniform sampler2D photo,patina;uniform float town;varying vec2 vPhoto;\n'+s.fragmentShader.replace('#include <map_fragment>','vec3 grain=texture2D(map,vMapUv).rgb/vec3('+body[name][0]+');\n'+body[name][1])
   }
   m.customProgramCacheKey=()=>'maa-'+name
  }
  return photo
 }
 const grounded=(name,grain,code)=>{body[name]=[grain,code]}
 const mean=t=>{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(t.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data,s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)s[k]+=((d[i+k]/255)**2.2)/64;return s.map(v=>v.toFixed(4)).join()}
 // Rolled stone asphalt: a fine mix of pale and dark grains with no large cracks.
 const roll=rand(77),stone=canvas(1024,1024,c=>{
  c.fillStyle='#7b7c7c';c.fillRect(0,0,1024,1024)
  for(let i=0;i<90;i++){const x=roll()*1024,y=roll()*1024,q=60+roll()*170,g=c.createRadialGradient(x,y,0,x,y,q),d=roll()<.5;g.addColorStop(0,d?'#6060604a':'#9a98944a');g.addColorStop(1,'#80808000');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}
  for(let i=0;i<115000;i++){const t=roll(),k=t<.46?58+roll()*38:t<.9?112+roll()*40:165+roll()*55;c.fillStyle='rgb('+(k+3|0)+','+(k|0)+','+(k-3|0)+')';const s=1+roll()*(t>.9?2.6:2);c.fillRect(roll()*1024,roll()*1024,s,s*(.7+roll()*.5))}
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping;tex.tarmac=stone
 const tar=mean(tex.tarmac),turf=mean(tex.grass)
 grounded('asphalt',tar,`
  vec3 tone=texture2D(photo,vPhoto,3.6).rgb;float grey=dot(tone,vec3(.3,.5,.2));
  vec3 road=mix(vec3(.222,.220,.216),vec3(grey)*vec3(1.01,1.,.985),.5);
  float u=texture2D(patina,vMapUv*.13).r,w=texture2D(patina,vMapUv*.031+.4).g;
  diffuseColor.rgb*=road*mix(vec3(1.),grain,.85)*(.66+.46*u+.28*w)*.82;`)
 grounded('walk',tar,`
  vec3 tone=texture2D(photo,vPhoto,2.2).rgb;float grey=dot(tone,vec3(.3,.5,.2));
  float w=texture2D(patina,vMapUv*.09+.2).g;
  diffuseColor.rgb*=mix(vec3(.36,.352,.335),vec3(grey)*vec3(1.04,1.,.95),.35)*mix(vec3(1.),grain,.4)*(.8+.4*w)*.62;`)
 grounded('grass',turf,`
  vec3 tone=texture2D(photo,vPhoto,.4).rgb;
  float lum=dot(tone,vec3(.3,.55,.15));
  // Grey in the photograph is a paved yard, not a lawn: no tint of green, and no whiter than old asphalt in the sun.
  // Out of town the darkest grey is the shadow of trees on grass; in the centre it is a yard behind houses.
  float yard=(1.-smoothstep(.12,.30,(min(tone.r,tone.g)-tone.b)/max(lum,.02)))*smoothstep(town>.5?.018:.07,town>.5?.06:.16,lum);
  vec3 lawn=mix(tone,lum*vec3(.80,1.10,.42),.62*(1.-smoothstep(.26,.46,lum)));
  lawn=max(mix(vec3(dot(lawn,vec3(.3,.55,.15))),lawn,1.35),vec3(.015))*mix(vec3(1.),grain,.62);
  vec3 paved=mix(.27,min(lum,.42),.5)*vec3(1.03,1.,.95)*mix(1.,grain.g,.22);
  diffuseColor.rgb*=mix(lawn,paved,yard)*.74;`)
 L('paint',{color:0xdcdcd6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 overlays(r0)
 S('metal',{roughness:.5,metalness:.55});for(const k of ['plain','roof'])L(k,{}).userData.windows=false;L('farland',{color:0x66704c});S('steel',{color:0x8c9094,roughness:.32,metalness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});S('water',{color:0x2d4650,roughness:.08,metalness:.1});mats.wire=new T.MeshBasicMaterial({color:0x23272b})
 S('pane',{color:0x9fb6bf,roughness:.1,metalness:.3,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
 mats.shadow=new T.MeshBasicMaterial({map:canvas(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);for(const [t,a] of [[0,.75],[.35,.5],[.65,.17],[1,0]])g.addColorStop(t,'rgba(12,14,22,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false})
 const r=rand(12)
 homely(L('maja',{map:flatTone([255,255,255])}),r)
 return tex
}
export function plate(w,h,draw){return new T.MeshLambertMaterial({map:canvas(w,h,draw),side:T.FrontSide})}
