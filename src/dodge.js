// People on the pavement get out of the way of a trolley that comes at them. Whoever walks or
// rides there keeps their own route (footway.js, cyclists.js, main.js); this only moves them
// aside from it for as long as it takes.
import {size} from './trolley.js'
const clear=size.width/2+.95,quick=4.6
// Returns 1 when somebody had to jump aside, 2 when the trolley reached them all the same.
export function dodging(g,dt,folk){
 const b=g.bus,parts=b.boxes,v=b.v,worst={n:0}
 for(const p of folk){
  const u=p.userData,d=u.dodge??={x:0,y:0,t:0};if(!p.visible){d.x=d.y=d.t=0;continue}
  if(u.calm){d.x=d.y=0;continue}
  // East and north of where they would be, and where they have got to.
  const x0=p.position.x,y0=-p.position.z;if(Math.abs(x0-b.x)>45||Math.abs(y0-b.y)>45){d.x=d.y=d.t=0;continue}
  if(Math.hypot(x0-(d.px??x0),y0-(d.py??y0))>4)d.x=d.y=0;d.px=x0;d.py=y0
  let x=x0+d.x,y=y0+d.y,flee=0,touch=false
  parts.forEach((q,i)=>{
   const c=Math.cos(q.h),s=Math.sin(q.h),dx=x-q.at[0],dy=y-q.at[1],along=(dx*c+dy*s)*b.way,side=dx*s-dy*c,lead=q.half+(i===0||b.way<0?.9+v*1.15:.3)
   if(along<-q.half-.3||along>lead)return
   const bare=Math.abs(side);if(bare<size.width/2+.12&&Math.abs(along)<q.half+.1)touch=true
   if(bare>=(v>.35?size.width/2+.42:size.width/2+.2)&&!(d.t>0&&bare<clear))return
   if(v<.15&&!touch)return
   // To the nearer side, and the same one to the end.
   d.way??=side>=0?1:-1;const m=Math.min(quick*dt,Math.max(0,clear-side*d.way));x+=s*d.way*m;y-=c*d.way*m;flee=1
  })
  if(flee){d.t=1.6;if(v>.8)worst.n=Math.max(worst.n,touch&&v>1.2?2:1)}
  else if((d.t-=dt)<=0){d.way=null;const l=Math.hypot(x-x0,y-y0),k=l?Math.max(0,l-1.3*dt)/l:0;const nx=x0+(x-x0)*k,ny=y0+(y-y0)*k
   // Nobody walks back into it.
   if(!parts.some(q=>{const c=Math.cos(q.h),s=Math.sin(q.h),dx=nx-q.at[0],dy=ny-q.at[1];return Math.abs(dx*c+dy*s)<q.half+1&&Math.abs(dx*s-dy*c)<clear-.2})){x=nx;y=ny}}
  // Reached: pushed aside to just beyond the bodywork, never through it.
  if(touch)for(const q of parts){const c=Math.cos(q.h),s=Math.sin(q.h),dx=x-q.at[0],dy=y-q.at[1],side=dx*s-dy*c;if(Math.abs(dx*c+dy*s)<q.half+.1&&Math.abs(side)<size.width/2+.25){const m=(size.width/2+.25)*(d.way||1)-side;x+=s*m;y-=c*m}}
  d.x=x-x0;d.y=y-y0
  if(d.x||d.y){p.position.x=x;p.position.z=-y;if(flee&&u.pose){p.rotation.y=Math.atan2(d.x,-d.y);u.pose(g.time,g.time*9,1.3,5)}}
 }
 return worst.n
}
