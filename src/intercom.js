// The driver's microphone. Every announcement helps only when it fits the moment: an
// apology for a delay that exists, a warning to hold on before a hard stop, a word about
// why the trolley is standing. Idle chatter gets on people's nerves.
export const announcements=['late','rough','inside','stuck','hold','thanks']
// Seconds each recording takes with its chime, so that an answer never cuts it off.
export const length=[3.8,5,4,6.2,2.2,3.9]
const standing=g=>g.doors!=='closed'&&!g.elsewhere&&!!g.flow
export const late=g=>!!g.stop&&g.time-g.due>(standing(g)?25:20)
export const stuck=g=>g.doors==='closed'&&!g.atStop&&g.still>5
export const shaken=g=>g.time-(g.shook??-99)<16
// Which announcements make sense right now; the panel marks them.
export const fitting=g=>[late(g),shaken(g),standing(g)&&g.board>1&&g.aboard>=18,stuck(g),g.bus.v>4,g.i===g.last&&(g.doors!=='closed'||g.left<400)]
export const speaking=g=>g.time<(g.micUntil??-1)
export function announce(g,id){
 const t=g.time;if(g.phase!=='drive'||speaking(g)||!announcements[id])return false
 const fits=fitting(g)[id],cheer=(key,n)=>{g.told??={};if(g.told[key])return;g.told[key]=true;g.mood=Math.min(100,g.mood+n)},reply=i=>{if(g.aboard)g.answer={i,at:t+length[id]+.2}}
 g.micUntil=t+length[id];g.spoke=(g.spoke||[]).filter(s=>t-s<30);g.spoke.push(t);g.say('announce',{id})
 // Three announcements in half a minute is plenty, unless one is really needed.
 if(g.spoke.length>3&&!fits){g.mood=Math.max(0,g.mood-6);reply(5);return true}
 if(id===0){if(fits){cheer('late'+g.i,10);g.grumble=g.i;reply(0)}else reply(2)}
 if(id===1&&fits){cheer('rough'+g.shook,8);reply(3)}
 if(id===2&&fits){g.flow.hurry=true;cheer('inside'+g.i,4)}
 if(id===3&&fits){cheer('stuck'+g.i,8);reply(1)}
 // People who have been warned hold on to something.
 if(id===4){g.braced=t+15;if(g.random()<.4)reply(6)}
 if(id===5&&fits){cheer('thanks',6);reply(4)}
 return true
}
// The passengers' answer, when the driver has finished.
export function listen(g){if(g.answer&&g.time>=g.answer.at){const {i}=g.answer;g.answer=null;return i}return null}
