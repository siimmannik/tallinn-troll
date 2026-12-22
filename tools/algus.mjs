// Which house pictures and ground photographs the start of a run waits for (used by build.js):
// LIIN=81v node tools/algus.mjs → {"walls":[sheet numbers],"cells":["i_j"]}
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {main,stops,refAt,outward,town} from '../src/road.js'
const json=f=>JSON.parse(readFileSync('public/'+f,'utf8')),list=json('majad'+town+'/majad.json'),city=json('linn'+town+'.json'),raw=gunzipSync(readFileSync('public/majad'+town+'/majad.bin')),place=Math.max(78,stops[0].s-78),at=refAt(place),[px,py]=main.at(place),walls=[]
const each=(raw,{counts,at:stretch},first)=>{let o=0;counts.forEach((n,i)=>{
 const b=[1e9,1e9,-1e9,-1e9];for(let k=0;k<n;k++){const x=list.origin[0]+raw.readUInt16LE(o+k*6)*list.step,y=list.origin[1]+raw.readUInt16LE(o+k*6+2)*list.step;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}o+=n*10
 const on=stretch[i]-at,past=at-stretch[i]-list.span,ahead=outward?on:past,behind=outward?past:on,aside=Math.hypot(Math.max(b[0]-px,0,px-b[2]),Math.max(b[1]-py,0,py-b[3]));if((ahead<620&&behind<330||aside<110)&&ahead<160&&behind<40)walls.push(first+i)
})}
each(raw,list,0);if(list.more)each(gunzipSync(readFileSync('public/majad'+town+'/lisa.bin')),list.more,list.counts.length)
const S=city.cell,cells=city.cells.filter(c=>Math.hypot(Math.max(c.i*S-px,0,px-(c.i+1)*S),Math.max(c.j*S-py,0,py-(c.j+1)*S))<250).map(c=>c.i+'_'+c.j);console.log(JSON.stringify({walls,cells}))
