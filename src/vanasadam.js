// The Old City Harbour behind Linnahall: two car ferries at the long quay of terminal D, as seen between the houses.
import {near,ferry} from './rannik.js'
export function oldPort(scene){
 if(!near(2545,1440,900))return
 ferry(scene,2500,1451,.634+Math.PI,{seed:51})
 ferry(scene,2752,1637,.622,{L:176,B:27,band:0x7c2f2c,stack:0x7c2f2c,seed:52})
}
