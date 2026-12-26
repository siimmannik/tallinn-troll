// What makes a painted side look like metal and not paper: the street slides past in the
// gloss, dirt gathers behind the wheels and along the sills, and every sheet is a little
// uneven. Works in the model's own metres: x back from the nose, y up.
import * as T from 'three'
import {air} from './weather.js'
import {night} from './night.js'
import {axles} from './road.js'
// From inside the saloon the glass hardly mirrors anything.
export const indoors={value:0},grime={value:.5}
const at=new T.Vector2(...axles)
const kinds={
 paint:{gloss:1,base:.075,dirt:1},dark:{gloss:1,base:.12,dirt:.7},glass:{gloss:1,base:.15,dirt:.35},rubber:{gloss:.2,base:.04,dirt:1}
}
export const kindOf=n=>/^(Valge|Sinine|Kulg_|Alus|Uks_varv)/.test(n)?'paint':/^Must_laik/.test(n)?'dark':/^Klaas/.test(n)?'glass':/^(Kumm|Velg|Vahe)/.test(n)?'rubber':null
// Wheels and outside trim (1) and what is under the floor (2) stand in the street, not in the lit saloon above them (night.js).
const below=n=>/^(Pohi|Raud|Tolmune|Rooste)/.test(n)?2:/^(Velg|Kroom|Teras_liist|Kumm($|_rehv|_muster))/.test(n)?1:0
export function coat(m,kind=kindOf(m.name)){
 const k=kinds[kind];if(m.userData.coat)return m
 const b=m.userData.below=below(m.name);if(!k){if(b)m.customProgramCacheKey=()=>'all-'+b;return m}
 m.userData.coat=kind;const glass=kind==='glass';if(m.envMapIntensity!=null)m.envMapIntensity=glass?.25:kind==='rubber'?1:.45
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{cloudy:air.cloudy,indoors,grime,axleAt:{value:at},wetBody:air.wet,snowBody:air.snow,slushBody:air.slush})
  s.vertexShader='varying vec3 vBody,vAt,vOut,vSelf;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vBody=position;vAt=(modelMatrix*vec4(transformed,1.)).xyz;vOut=mat3(modelMatrix)*objectNormal;vSelf=objectNormal;')
  s.fragmentShader=`uniform sampler2D cloudy;uniform float indoors,grime,wetBody,snowBody,slushBody;uniform vec2 axleAt;varying vec3 vBody,vAt,vOut,vSelf;float muck=0.;
 // The street as a side of the trolley sees it: fronts of uneven height, trees and sky.
 vec3 street(vec3 from,vec3 r,float day){
  float side=max(length(r.xz),.04);vec3 p=from+r*(13./side);
  float a=texture2D(cloudy,p.xz*.0135).r,b=texture2D(cloudy,p.zx*.041+.3).r,c=texture2D(cloudy,p.xz*.11+.7).r;
  float top=3.+26.*smoothstep(.30,.72,a);vec2 g=fract(vec2((p.x+p.z)*.22,p.y*.33));
  vec3 sky=mix(vec3(.80,.86,.92),vec3(.34,.52,.78),clamp(r.y*1.3,0.,1.));sky=mix(sky,vec3(.66,.70,.74),max(wetBody,snowBody)*.85)*(1.+.12*(c-.5));
  vec3 wall=mix(vec3(.26,.235,.21),vec3(.60,.56,.50),b)*(1.-.45*step(.3,g.x)*step(g.x,.72)*step(.32,g.y)*step(g.y,.78));
  wall=mix(wall,vec3(.10,.145,.065)*(1.+c),smoothstep(.50,.60,b)*step(p.y,9.));
  vec3 seen=mix(wall,sky,smoothstep(top-1.2,top+1.2,p.y));seen=mix(vec3(.17,.17,.165),seen,smoothstep(-.9,.5,p.y));
  return seen*day;
 }
`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
 {
  float flank=1.-smoothstep(.45,.85,abs(vSelf.y)),up=smoothstep(.55,.9,vSelf.y);
  float n=texture2D(cloudy,vec2(vBody.x+vBody.z*1.3,vBody.y)*.31).r,f=texture2D(cloudy,vec2(vBody.x-vBody.z,vBody.y*1.2)*1.9+.2).r,run=texture2D(cloudy,vec2((vBody.x+vBody.z)*1.15,vBody.y*.07+.5)).r;
  float low=smoothstep(1.35,.30,vBody.y),wheel=0.;
  for(int i=0;i<2;i++){float d=vBody.x-(i==0?axleAt.x:axleAt.y);wheel+=smoothstep(1.9,.5,d)*step(0.,d)+.35*smoothstep(.9,.5,-d)*step(d,0.);}
  float tail=smoothstep(.75,.98,vSelf.x);
  muck=flank*(low*(.16+.75*smoothstep(.32,.75,n)*(.6+.4*f))+wheel*low*(.30+.35*f)+tail*(.10+.45*smoothstep(1.9,.3,vBody.y)*n)+.22*smoothstep(.52,.74,run)*smoothstep(2.1,2.9,vBody.y)+.10*smoothstep(.55,.75,run))+up*(.18+.42*smoothstep(.35,.7,n)*(.5+.5*f));
  ${kind==='rubber'?'muck=.18+.35*smoothstep(.3,.75,f);flank=0.;':''}
  muck=clamp(muck*grime*${k.dirt.toFixed(2)}*(1.+.55*wetBody+.5*slushBody),0.,.82);
  vec3 road=mix(mix(vec3(.175,.158,.135),vec3(.085,.078,.068),wetBody*.7),vec3(.42,.42,.43),snowBody*.45);
  ${glass?'diffuseColor.a=max(diffuseColor.a,muck*.75*(1.-indoors*.5));':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,road*(.75+.5*f),muck)*(1.-.30*flank*smoothstep(.62,.28,vBody.y));
 }`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.92,muck);')
  .replace('#include <opaque_fragment>',`
 {
  vec3 see=normalize(vAt-cameraPosition),out1=normalize(vOut);if(dot(out1,see)>0.)out1=-out1;
  // Sheets are never quite flat, so what they mirror wavers.
  float w1=texture2D(cloudy,vec2(vBody.x+vBody.z,vBody.y)*.53).r-.5,w2=texture2D(cloudy,vec2(vBody.y,vBody.x-vBody.z)*.47+.4).r-.5;
  out1=normalize(out1+vec3(w1,w2*1.4,-w1)*${glass?'.022':'.045'}+(inverseTransformDirection(normal,viewMatrix)*faceDirection-out1)*${kind==='paint'?'.35*step(0.,dot(inverseTransformDirection(normal,viewMatrix),-see))':'0.'});
  float face=abs(dot(out1,see)),F=(${k.base}+${(1-k.base).toFixed(3)}*pow(1.-face,5.))*${k.gloss.toFixed(2)}*(1.-.8*muck)*(1.-.82*indoors);
  vec3 mirrored=street(vAt,reflect(see,out1),mix(1.,.035,dark));
  ${glass?'float a2=diffuseColor.a+(1.-diffuseColor.a)*F;outgoingLight=(outgoingLight*diffuseColor.a+mirrored*F)/max(a2,.001);diffuseColor.a=a2;':'outgoingLight=outgoingLight*(1.-F*.6)+mirrored*F;'}
 }
 #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'kere-'+kind+(b||'');m.needsUpdate=true;return m
}
