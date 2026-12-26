// Peatusetaskud: node tools/taskud.mjs <suund…>, nt node tools/taskud.mjs 81v 72t. Kus kaardi laius lõpeb peatuses enne
// asfaldi serva, seisis buss kuni 2 m äärekivist ja inimesed ootasid sõiduteel. Laius läheb siin asfaldi servani,
// enne ja pärast peatust sujuvalt. Teist korda käivitades ei muutu midagi.
import {readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const runs=process.argv.slice(2);if(runs.length>1){for(const r of runs)spawnSync(process.execPath,[process.argv[1],r],{stdio:'inherit'});process.exit()}
const run=process.env.LIIN=runs[0],{main,stops,paved,setCity,town}=await import('../src/road.js'),file='public/kaart'+(town==='81'?'':town)+'.json',FAR=3
setCity(JSON.parse(readFileSync('public/linn'+town+'.json','utf8')));let text=readFileSync(file,'utf8');const half=JSON.parse(text).paths[run].half
const spare=s=>{const k=half[s];if(!paved(...main.at(s,k-.3)))return null;let o=k-.3;while(o<k+FAR&&paved(...main.at(s,o+.05)))o+=.05;return o<k+FAR?Math.max(0,o-k):null}
for(const p of stops){
 const a=Math.round(p.s)-12,z=Math.round(p.s)+1,at=[];for(let s=a;s<=z;s++)at.push(spare(s))
 if(at.some(v=>v==null))continue;const most=Math.min(...at);if(most<.5)continue
 for(let s=Math.max(0,a-40);s<Math.min(half.length,z+40);s++){const room=spare(s),d=Math.max(0,a-s,s-z);half[s]=+(half[s]+Math.max(0,Math.min(most-d*.09,room??most))).toFixed(2)}
 console.log(run,p.name,Math.round(p.s),'+'+most.toFixed(2)+' m')
 // Ainult see üks rida arve muutub, muu fail jääb täht-tähelt samaks.
 const i=text.indexOf('"half"',text.indexOf('"'+run+'"')),b=text.indexOf('[',i),e=text.indexOf(']',b);text=text.slice(0,b+1)+half.join(text.slice(b,e).includes(', ')?', ':',')+text.slice(e);writeFileSync(file,text)
}
