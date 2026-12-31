// The first thing that runs, and small: it finds out which line and vehicle were chosen,
// fetches that line's program and at the same time the models it will need. The menu is
// already on the page by then; whoever presses a button early is taken at their word.
import {machines,pickMachine,numberOf} from './masinad.js'
import {jobOn} from './tellimused.js'
import pressed from '../public/ktx/lehed.json' with {type:'json'}
/* global TOWNS, NEEDS, START */
{
 const read=k=>{try{return localStorage.getItem(k)}catch{}},kept=document.documentElement.dataset.vorguta?.split(' '),here=k=>!kept||kept.includes(numberOf(k)==='85'?'81':numberOf(k)),ok=k=>!!START[k]&&here(k),hash=location.hash.slice(1),run=ok(hash)?hash:ok(read('troll-liin'))?read('troll-liin'):ok('81v')?'81v':Object.keys(START).find(ok)||'81v'
 // Without a connection only the lines that were kept: the program reads its line from the same places (road.js).
 if(kept)try{localStorage.setItem('troll-liin',run);if(hash&&hash!==run)history.replaceState(null,'',location.pathname+location.search)}catch{}
 const no=numberOf(run),town=no==='81'||no==='85'?'':no,files=['game'+town+'.js',...NEEDS.all,'linn'+town+'.json',machines[pickMachine(run)].model.split('?')[0]+'.json'],whole=(read('troll-osa')||'koik')==='koik'&&!jobOn(run)
 // The houses and the ground beside the first stop.
 if(whole)files.splice(1,0,...Object.keys(START[run]).map(f=>{const i=/^majad\/a(\d+)\.webp$/.exec(f)?.[1];return i&&new URLSearchParams(location.search).has('ktx2')&&pressed.includes(+i)?'ktx/a'+i+'.ktx2':f}))
 const size=f=>TOWNS[f]||START[run][f]||(f.startsWith('ktx/')?4e5:1e5),load=window.LOAD={early:{},asked:new Set(),total:files.reduce((a,f)=>a+size(f),0)*1.25,got:0,want:null,ready:false,
  // Whatever is fetched before the start counts towards the bar.
  add(n){if(this.ready)return;this.got=Math.min(this.total*.99,this.got+n);this.show()},
  show(){const b=document.getElementById(this.want||'start');if(!this.ready&&b){b.style.setProperty('--done',Math.round(this.got/this.total*100)+'%');b.classList.add('loading')}},
  // On a phone's network an answer may never come, or stop halfway: what has been silent for so long is asked for anew.
  async take(url,priority='auto'){
   for(const s of [10,20,40]){
    const stop=new AbortController();let timer;const heard=()=>{clearTimeout(timer);timer=setTimeout(()=>stop.abort(),s*1e3)};heard()
    try{return await this.ask(url,priority,stop.signal,heard)}catch(e){if(!stop.signal.aborted||s===40)throw e}finally{clearTimeout(timer)}
   }
  },
  async ask(url,priority,signal,heard){
   const r=await fetch(url,{priority,signal});heard();if(!r.ok)throw Error('Download '+r.status+' '+url)
   if(!r.body?.getReader){const b=await r.arrayBuffer();this.add(b.byteLength);return new Uint8Array(b)}
   const from=r.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await from.read();if(done)break;heard();parts.push(value);n+=value.length;this.add(value.length)}
   const out=new Uint8Array(n);let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out
  }}
 const s=document.createElement('script');s.src=files[0]+'?v='+TOWNS['v:'+files[0]];s.fetchPriority='high';s.onload=()=>load.add(size(files[0]));document.body.append(s)
 // The program first, for it makes the menu work; the rest as soon as that is through.
 let gone=false;const rest=()=>{if(gone)return;gone=true;for(const f of files.slice(1))if(!load.asked.has(f)){const p=load.early[f]=load.take(f,f.startsWith('majad/')?'low':'auto');p.catch(()=>{delete load.early[f]})}for(const f of NEEDS.pictures)new Image().src=f}
 s.addEventListener('load',rest);setTimeout(rest,900)
 for(const id of ['start','demo'])document.getElementById(id).onclick=()=>{load.want=id;for(const k of ['start','demo'])document.getElementById(k).classList.toggle('wanted',k===id);load.show()}
 load.show()
}
