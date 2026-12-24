// The way of tram 4 below the railway and Suur-Sõjamäe street at Ülemiste (city.tunnel, tools/korgus5.py).
// The ground is sunk there to the floor of the tunnel; what lies above, the walls and the portals are built here
// at heights of their own. Rows go from north to south: [y, floor, ground in the west, ground in the east].
import * as T from 'three'
import {main,opp,city} from './road.js'
import {Batch,mats} from './mesh.js'
import {concrete} from './landmarks.js'
import {hanging} from './night.js'
const WEST=4496,EAST=4526,ROOM=2.75,CLEAR=6.15,road=0x5b5e61,wall=0xa9a69d,edge=0xbab7ae
// How far a place is from the lid, for the outside camera (headroom in street.js).
export const vault=(x,y)=>{const t=city.tunnel;return t?Math.hypot(Math.max(WEST-x,0,x-EAST),Math.max(t.south-y,0,y-t.north)):99}
// Whether a place lies under the lid or in the open cutting beside it.
export const sunk=(x,y)=>{const t=city.tunnel;return !!t&&x>WEST&&x<EAST&&y<t.north+3&&y>t.end-2}
// Under the lid nothing gets wet or white: there a material that the weather does not reach.
export const sheltered=(x,y)=>vault(x,y)>0?null:(mats.kuiv||=Object.assign(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{name:'kuiv'})).name
export function tunnel(scene){
 const t=city.tunnel;if(!t)return
 concrete();sheltered(4510,t.north);const b=new Batch(),low=new Batch(),base=t.rows[0][1],at=v=>v-base
 // Where both tracks lie at each row, and so the walls beside them.
 const across=y=>{const x=[main,opp].map(p=>{let best=0,d=1e9;for(let i=0;i<=p.length;i++){const e=Math.abs(p.x[i]-4510)<60?Math.abs(p.y[i]-y):1e9;if(e<d){d=e;best=i}}const wide=ROOM/Math.max(.6,Math.abs(Math.sin(p.heading(best))));return [p.x[best]-wide,p.x[best]+wide]}).flat();return [Math.min(...x),Math.max(...x)]}
 const rows=t.rows.map(([y,floor,w,e])=>{const [l,r]=across(y);return {y,floor,w,e,l,r,over:x=>w+(e-w)*Math.max(0,Math.min(1,(x-WEST)/(EAST-WEST)))}})
 const lid=rows.filter(r=>r.y>=t.south-1),open=rows.filter(r=>r.y<=t.south+3),grass=y=>{const k='grass#'+Math.floor(4510/city.cell)+','+Math.floor(y/city.cell);return mats[k]?k:'farland'}
 // The lid may lie a little above the ground around it, so that the wire has room below.
 const top=(r,x)=>Math.max(r.over(x),r.floor+CLEAR+.4)
 b.rise=base+1
 const each=(list,f)=>{for(let i=0;i+1<list.length;i++)f(list[i],list[i+1])}
 const lay=(x0,x1,up,mat,col,when=()=>true)=>each(lid,(a,c)=>{if(when((a.y+c.y)/2))b.quad([x0,at(top(c,x0))+up,c.y],[x1,at(top(c,x1))+up,c.y],[x1,at(top(a,x1))+up,a.y],[x0,at(top(a,x0))+up,a.y],typeof mat==='function'?mat(a.y):mat,[x0/6,a.y/6,x1/6,c.y/6],col)})
 for(const [x0,x1] of [[WEST-.5,4504],[4504,4515],[4515,EAST+.5]])lay(x0,x1,.03,grass,0xffffff)
 // Suur-Sõjamäe street and the beginning of Keevise street go on over it, and so do the tracks of the railway.
 const strip=(x0,y0,x1,y1,up,col)=>{const f=(x,y)=>{const i=Math.max(0,Math.min(lid.length-2,Math.floor((lid[0].y-y)/4))),a=lid[i],c=lid[i+1],k=(a.y-y)/(a.y-c.y);return at(top(a,x)*(1-k)+top(c,x)*k)+up};const n=Math.max(1,Math.round(Math.abs(y1-y0)/4));for(let i=0;i<n;i++){const p=y0+(y1-y0)*i/n,q=y0+(y1-y0)*(i+1)/n;b.quad([x0,f(x0,q),q],[x1,f(x1,q),q],[x1,f(x1,p),p],[x0,f(x0,p),p],'beton',[0,0,1,1],col)}}
 strip(4502.6,-1111,4508.4,t.south+3,.05,road);strip(WEST-.5,-1106.4,EAST+.5,-1115.6,.07,road);strip(WEST-.5,-1110.9,EAST+.5,-1111.05,.09,0xd8d8d2)
 for(const y of new Set(city.rails.filter(r=>r[0]==='rail').flatMap(([,l])=>[[l[0],l[1]],[l.at(-2),l.at(-1)]]).filter(([x,y])=>Math.abs(x-WEST)<2&&y<t.north&&y>t.south).map(p=>p[1]))){strip(WEST-.5,y+1.7,EAST+.5,y-1.7,.09,0x77726a);for(const o of [-.76,.76])strip(WEST-.5,y+o+.035,EAST+.5,y+o-.035,.22,0x9a8f86)}
 // Inside: walls, ceiling with beams, a floor of ballast.
 const side=(list,high,mat='beton')=>each(list,(a,c)=>{for(const [k,s] of [['l',1],['r',-1]]){const p=[[a[k],at(a.floor)-.4,a.y],[c[k],at(c.floor)-.4,c.y],[c[k],high(c,c[k]),c.y],[a[k],high(a,a[k]),a.y]];b.quad(...(s<0?p:p.reverse()),mat,[0,0,1,1],wall)}})
 side(lid,(r,x)=>at(top(r,x))-.4,'kuiv');side(open,(r,x)=>at(Math.max(r.over(x),r.floor+.25)))
 each(lid,(a,c)=>{b.quad([a.l,at(top(a,a.l))-.4,a.y],[a.r,at(top(a,a.r))-.4,a.y],[c.r,at(top(c,c.r))-.4,c.y],[c.l,at(top(c,c.l))-.4,c.y],'kuiv',[0,0,1,1],0x8b887f)})
 each(rows,(a,c)=>low.quad([c.l,.135,c.y],[c.r,.135,c.y],[a.r,.135,a.y],[a.l,.135,a.y],c.y>=t.south-1?'kuiv':'beton',[0,0,1,1],0x6d6962))
 // Beside the open way up the ground goes on level behind the wall, with a railing on top of it.
 each(open,(a,c)=>{for(const [k,s] of [['l',-1],['r',1]]){const p=r=>[r[k],at(Math.max(r.over(r[k]),r.floor+.25)),r.y],q=(r,d,up=0)=>{const [x,h,y]=p(r);return [x+s*d,h+up,y]},m=[q(a,0),q(a,.35),q(c,.35),q(c,0)],far=[q(a,.35),q(a,8.4),q(c,8.4),q(c,.35)],deep=a.over(a[k])-a.floor
  b.quad(...(s<0?m:m.reverse()),'beton',[0,0,1,1],edge);if(deep>.5)b.quad(...(s<0?far:far.reverse()),grass(a.y),[0,a.y/6,1.4,c.y/6])
  if(deep>.8)for(const h of [.55,1.05])b.beam(q(a,.18,h),q(c,.18,h),h>1?.035:.02,'metal',0x5d6468,5);if(deep>.8)b.beam(q(a,.18),q(a,.18,1.05),.03,'metal',0x5d6468,4)}})
 // Where the lid lies above the ground beside it, its sides show.
 each(lid,(a,c)=>{for(const [x,s] of [[WEST-.5,1],[EAST+.5,-1]]){const q=[[x,at(a.over(x))-.6,a.y],[x,at(top(a,x))+.03,a.y],[x,at(top(c,x))+.03,c.y],[x,at(c.over(x))-.6,c.y]];b.quad(...(s<0?q:q.reverse()),'beton',[0,0,1,1],wall)}})
 // The portals: a face around the opening with a parapet.
 for(const [r,s] of [[lid[0],1],[lid.at(-1),-1]]){
  const y=r.y+s*.05,x0=s>0?4482:r.l-7,x1=s>0?4542:r.r+7,f=x=>at(top(r,x)),face=(a,c,h0,h1)=>{const q=[[c,h0(c),y],[a,h0(a),y],[a,h1(a),y],[c,h1(c),y]];b.quad(...(s>0?q:q.reverse()),'beton',[0,0,1,1],wall)},foot=()=>at(r.floor)-.4,head=x=>f(x)-.4,crest=x=>f(x)+.95
  face(x0,r.l,foot,crest);face(r.r,x1,foot,crest);face(r.l,r.r,head,crest)
  b.quad([x0,crest(x0),y-(s>0?.5:0)],[x1,crest(x1),y-(s>0?.5:0)],[x1,crest(x1),y+(s>0?0:.5)],[x0,crest(x0),y+(s>0?0:.5)],'beton',[0,0,1,1],edge);{const q=[[x0,f(x0)-.1,y-s*.5],[x1,f(x1)-.1,y-s*.5],[x1,crest(x1),y-s*.5],[x0,crest(x0),y-s*.5]];b.quad(...(s>0?q:q.reverse()),'beton',[0,0,1,1],wall)}
 }
 // Lamps under the ceiling, always lit, and what the wire hangs from.
 lid.forEach((r,i)=>{if(i%3!==1)return;const h=Math.min(5.85,top(r,4510)-.45-r.floor),x=(r.l+r.r)/2;if(i%6===4)hanging.push([x+(i%12===4?-1.9:1.9),h-.05,-r.y,1]);b.beam([r.l,at(r.floor)+h+.06,r.y],[r.r,at(r.floor)+h+.06,r.y],.06,'metal',0x5d6468,5)})
 b.rise=0;b.finish(scene,{cast:['beton']});low.finish(scene)
}
