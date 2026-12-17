// The steering wheel on a touch screen: held with a finger and turned round its middle.
// Let go, and it runs back to straight.
const most=150,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function helm(root,grabbed){
 const face=root.querySelector('svg');let finger=null,last=0,angle=0,shown=null
 const at=e=>{const r=root.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return Math.hypot(x,y)<r.width*.1?null:Math.atan2(y,x)*180/Math.PI}
 // A phone now and then forgets to say that a finger has gone. So a new finger always takes
 // over from the one before, and when none is left on the wheel it is let go.
 root.addEventListener('pointerdown',e=>{e.preventDefault();finger=e.pointerId;last=at(e);root.classList.add('on');try{root.setPointerCapture(finger)}catch{}grabbed()})
 const gone=()=>{finger=null;root.classList.remove('on')}
 for(const n of ['touchend','touchcancel'])root.addEventListener(n,e=>{if(!e.targetTouches.length)gone()})
 root.addEventListener('pointermove',e=>{
  if(e.pointerId!==finger)return
  // Only the way round counts, so the finger may wander off the rim; near the hub it says nothing.
  const a=at(e);if(a!==null&&last!==null)angle=clamp(angle+((a-last+540)%360+360)%360-180,-most,most);last=a
 })
 const drop=e=>{if(e.pointerId===finger)gone()}
 for(const n of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(n,drop)
 for(const n of ['pointerup','pointercancel'])addEventListener(n,drop)
 return {
  get held(){return finger!==null},
  // −1 (left) to 1 (right). Fine near the middle, stronger towards the end.
  get turn(){const a=Math.max(0,Math.abs(angle)-4)/(most-4);return Math.sign(angle)*a**1.4},
  // `follow` is where the wheel stands when somebody else is steering.
  step(dt,follow=0){if(finger===null)angle+=(clamp(follow,-most,most)-angle)*(1-Math.exp(-dt*9));const r=Math.round(angle*2)/2;if(r!==shown){shown=r;face.style.transform='rotate('+r+'deg)'}},
  reset(){gone();angle=0}
 }
}
