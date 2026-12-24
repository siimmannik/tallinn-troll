// Which sheets of photographed houses a line needs, and when. The sheets are shared by all
// lines (public/majad, tools/ruudud.py); a line's own list says where along its way each one
// is seen: parts of [from, to, west, south, east, north]. Places from OFF on are not on the
// line: those houses come when the trolley itself is near.
import {lite} from './lite.js'
import {outward} from './road.js'
export const OFF=1e6
// Ahead, behind and aside of the nearest part, in metres, as they decide what is done.
export function reach(parts,at,x,y){
 const o={want:false,close:false,hold:false,full:false,away:1e9}
 for(const [a,b,x0,y0,x1,y1] of parts){
  const far=a>=OFF,ahead=outward?a-at:at-b,behind=outward?at-b:a-at,aside=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1))
  o.away=Math.min(o.away,aside)
  if(far?aside<(lite?100:165):ahead<(lite?430:620)&&behind<(lite?170:330)||aside<(lite?80:110))o.want=true
  if(!far&&ahead<160&&behind<40)o.close=true
  // Not let go of until well past, nor while it stands close by.
  if(!far&&ahead<=(lite?460:900)&&behind<=(lite?210:520)||aside<=(lite?130:240))o.hold=true
  // The small mirrors leave out what is further off than this.
  if(far?aside<=60:ahead<=120&&behind<=190)o.full=true
 }
 o.close&&=o.want;return o
}
// What the pictures of the houses may take on the graphics card. Where a line needs sheets that were
// made for many others (tram 2 in the centre: 160 at once), first those kept in case of a way back
// are let go, then the pictures of houses further off than CLOSE come at half the size, and are
// changed for sharp ones on the way there. No house is ever left out.
export const ROOM=lite?235e6:13e8,CLOSE=60,SOON=110
// `sheets` have `bytes` (0 when not standing), `kept` (not wanted any more) and `away`. Lets go of kept ones with
// `drop`, the furthest first, until `bytes` more fit in; says whether they do.
export function fits(sheets,bytes,drop){
 let used=bytes;for(const s of sheets)used+=s.bytes
 if(used>ROOM)for(const s of sheets.filter(s=>s.bytes&&s.kept).sort((a,b)=>b.away-a.away)){used-=s.bytes;drop(s);if(used<=ROOM)break}
 return used<=ROOM
}
