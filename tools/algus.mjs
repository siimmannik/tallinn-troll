// Which house sheets and ground photographs the start of a run waits for (used by build.js):
// LIIN=81v node tools/algus.mjs → ["majad/a12.webp","majad/a12.bin",…,"street/maa_i_j.webp"]
import {readFileSync,existsSync} from 'node:fs'
import {main,stops,refAt,town} from '../src/road.js'
import {towns} from '../src/linnad.js'
import {reach} from '../src/lehed.js'
const city=JSON.parse(readFileSync('public/linn'+town+'.json','utf8')),place=Math.max(78,stops[0].s-78),at=refAt(place),[x,y]=main.at(place),S=city.cell
const homes=towns[town].homes.sheets.filter(s=>reach(s[2],at,x,y).close).flatMap(([i])=>['majad/a'+i+'.webp','majad/a'+i+'.bin'])
const cells=city.cells.filter(c=>Math.hypot(Math.max(c.i*S-x,0,x-(c.i+1)*S),Math.max(c.j*S-y,0,y-(c.j+1)*S))<250).map(c=>'street/maa_'+c.i+'_'+c.j+'.webp').filter(f=>existsSync('public/'+f));console.log(JSON.stringify([...homes,...cells]))
