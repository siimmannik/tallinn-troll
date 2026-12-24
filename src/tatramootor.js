// What drives the Tatra: contactors cut the starting resistors out one after the other, then weaken the fields.
// The first four follow each other at once, the rest wait for the speed. Every notch gives a small jerk that dies
// down as the motors gather speed; above some 30 km/h the power is spent and the pull falls with it. Notches and speeds are an estimate, the power (4 × 40 kW) is not.
import {kit} from './road.js'
const STEP=.62,FIRST=4,FULL=16,WEAK=[8.4,10.4,12.6],SOFT=[0,.42,.68,.88]
// m/s² that the motors would pull with, for so much of the handle.
export function contactors(b,gas,dt){
 b.clicks??=0;b.notch??=0;b.wait=Math.max(0,(b.wait||0)-dt)
 const want=gas>.02?Math.min(FULL,FIRST+Math.floor(b.v/STEP))+(gas>.5?WEAK.filter(v=>b.v>v).length:0):0
 if(want<b.notch){b.notch=want;b.clicks++}else if(want>b.notch&&!b.wait||want&&!b.notch){b.notch++;b.wait=.17;b.clicks++}
 if(!b.notch)return 0
 const worn=b.notch<FULL?Math.min(1,Math.max(0,b.v/STEP-b.notch+FIRST)):.5
 return Math.min(kit.launch*gas**1.3*(SOFT[b.notch]??1)*(1-.2*worn),kit.launch*(8.6/Math.max(b.v,.1))**1.15*Math.min(1,gas*1.5))
}
// Amperes in the motors: they brake as generators into the resistors, nothing goes back to the wire.
export const amperes=(b,pull,stop)=>pull>0?pull/kit.launch*(170+23*Math.min(b.v,8.6)):Math.min(1.3,stop)*190*Math.min(1,b.v/1.6)
