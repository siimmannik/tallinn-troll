// Puts the driver's hands on the steering wheel: each arm is bent so that the wrist
// meets the rim, the hand is turned along it and the fingers close around it.
import * as T from 'three'
const R=.222,v=()=>new T.Vector3(),q=()=>new T.Quaternion()
export function grip(root,wheel,tilt){
 const bone=n=>root.getObjectByName('Bip01_'+n),spine=bone('Spine');if(!spine)return null
 const arms=[['L',-1],['R',1]].map(([s,side])=>({side,upper:bone(s+'_UpperArm'),fore:bone(s+'_Forearm'),hand:bone(s+'_Hand'),thumb:bone(s+'_Finger0'),
  fingers:[1,2,3,4].map(i=>['','1','2'].map(j=>bone(s+'_Finger'+i+j)))}))
 // The animation only rewrites a bone when its value changes, so the plain pose is remembered.
 const kept=[spine,...arms.flatMap(a=>[a.upper,a.fore,a.hand,...a.fingers.flat()])].filter(Boolean).map(b=>({b,base:b.quaternion.clone(),out:b.quaternion.clone()}))
 const S=v(),E=v(),H=v(),W=v(),n=v(),pole=v(),to=v(),from=v(),axis=v(),radial=v(),along=v(),a1=v(),a2=v(),a3=v(),qd=q(),qw=q(),qp=q(),frame=q(),m1=new T.Matrix4(),m2=new T.Matrix4()
 // Turns a bone in world space.
 const turn=(b,d)=>{b.getWorldQuaternion(qw).premultiply(d);b.parent.getWorldQuaternion(qp).invert();b.quaternion.copy(qp.multiply(qw));b.updateMatrixWorld(true)}
 const basis=(m,f,k)=>{a1.copy(f).normalize();a3.crossVectors(a1,k).normalize();a2.crossVectors(a3,a1);return m.makeBasis(a1,a2,a3)}
 return spin=>{
  for(const k of kept){if(!k.b.quaternion.equals(k.out))k.base.copy(k.b.quaternion);k.b.quaternion.copy(k.base)}
  root.updateMatrixWorld(true)
  wheel.parent.getWorldQuaternion(frame);const left=n.set(0,0,1).applyQuaternion(frame).clone();frame.multiply(tilt);axis.set(0,1,0).applyQuaternion(frame)
  turn(spine,qd.setFromAxisAngle(left,.16))
  // The hands go along with the wheel and slide back on a longer turn.
  const follow=.8*Math.tanh(spin/.8);wheel.getWorldPosition(W)
  for(const {side,upper,fore,hand,thumb,fingers} of arms){
   const at=side*1.72+follow;radial.set(Math.cos(at),0,-Math.sin(at)).applyQuaternion(frame)
   along.set(-Math.sin(at),0,-Math.cos(at)).applyQuaternion(frame).multiplyScalar(side)
   const goal=to.copy(W).addScaledVector(radial,R+.030).addScaledVector(axis,.078).clone()
   upper.getWorldPosition(S);fore.getWorldPosition(E);hand.getWorldPosition(H)
   const a=S.distanceTo(E),b=E.distanceTo(H),d=Math.min(a+b-.004,S.distanceTo(goal));n.copy(goal).sub(S).normalize()
   pole.copy(left).multiplyScalar(-side*.55);pole.y-=1;pole.addScaledVector(n,-pole.dot(n)).normalize()
   const c=(a*a+d*d-b*b)/(2*a*d),elbow=S.clone().addScaledVector(n,a*c).addScaledVector(pole,a*Math.sqrt(Math.max(0,1-c*c)))
   turn(upper,qd.setFromUnitVectors(from.copy(E).sub(S).normalize(),to.copy(elbow).sub(S).normalize()))
   fore.getWorldPosition(E);hand.getWorldPosition(H);turn(fore,qd.setFromUnitVectors(from.copy(H).sub(E).normalize(),to.copy(goal).sub(E).normalize()))
   // Knuckles along the rim, fingers pointing away from the driver and closing inwards.
   const [first,last]=[fingers[0][0],fingers[3][0]];hand.getWorldPosition(H);first.getWorldPosition(S);last.getWorldPosition(E)
   const mid=S.clone().add(E).multiplyScalar(.5).sub(H);basis(m1,mid,S.clone().sub(E));basis(m2,to.copy(axis).multiplyScalar(-1).addScaledVector(radial,-.18),along)
   turn(hand,qd.setFromRotationMatrix(m2.multiply(m1.transpose())))
   const bend=to.crossVectors(from.copy(axis).multiplyScalar(-1),S.copy(radial).multiplyScalar(-1)).normalize().clone()
   for(const f of fingers)f.forEach((joint,i)=>joint&&turn(joint,qd.setFromAxisAngle(bend,[.62,.85,.6][i])))
  }
  for(const k of kept)k.out.copy(k.b.quaternion)
 }
}
