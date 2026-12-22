// The first thing that runs, and small: it finds out which line and vehicle were chosen,
// fetches that line's program and at the same time the models it will need. The menu is
// already on the page by then; whoever presses a button early is taken at their word.
/* global TOWNS, NEEDS */
{
 const read=k=>{try{return localStorage.getItem(k)}catch{}},ok=k=>/^(81|85|84|83|72|24)[vt]$/.test(k||''),hash=location.hash.slice(1),run=ok(hash)?hash:ok(read('troll-liin'))?read('troll-liin'):'81v'
 const town=run[0]==='8'&&'15'.includes(run[1])?'':run.slice(0,2),machine=['12','18','14','9','99'].includes(read('troll-masin'))?read('troll-masin'):'12',files=['game'+town+'.js',...NEEDS.all,'linn'+town+'.json','majad'+town+'/majad.bin.json',machine==='14'?'troll/troll14.glb.json':machine==='9'||machine==='99'?'troll/troll9.glb.json':'troll/troll.glb.json'],whole=(read('troll-osa')||'koik')==='koik'
 if(whole)files.splice(1,0,'algus/'+run+'.json')
 const size=f=>TOWNS[f]||1e5,load=window.LOAD={start:whole?'algus/'+run+'.json':null,early:{},asked:new Set(),total:files.reduce((a,f)=>a+size(f),0)*1.25,got:0,want:null,ready:false,
  // Whatever is fetched before the start counts towards the bar.
  add(n){if(this.ready)return;this.got=Math.min(this.total*.99,this.got+n);this.show()},
  show(){const b=document.getElementById(this.want||'start');if(!this.ready&&b){b.style.setProperty('--done',Math.round(this.got/this.total*100)+'%');b.classList.add('loading')}},
  async take(url,priority='auto'){
   const r=await fetch(url,{priority});if(!r.ok)throw Error('Download '+r.status+' '+url)
   if(!r.body?.getReader){const b=await r.arrayBuffer();this.add(b.byteLength);return new Uint8Array(b)}
   const from=r.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await from.read();if(done)break;parts.push(value);n+=value.length;this.add(value.length)}
   const out=new Uint8Array(n);let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out
  }}
 const s=document.createElement('script');s.src=files[0]+'?v='+TOWNS['v:'+files[0]];s.fetchPriority='high';s.onload=()=>load.add(size(files[0]));document.body.append(s)
 // The program first, for it makes the menu work; the rest as soon as that is through.
 let gone=false;const rest=()=>{if(gone)return;gone=true;for(const f of files.slice(1))if(!load.asked.has(f)){const p=load.early[f]=load.take(f);p.catch(()=>{delete load.early[f]})}for(const f of NEEDS.pictures)new Image().src=f}
 s.addEventListener('load',rest);setTimeout(rest,900)
 for(const id of ['start','demo'])document.getElementById(id).onclick=()=>{load.want=id;for(const k of ['start','demo'])document.getElementById(k).classList.toggle('wanted',k===id);load.show()}
 load.show()
}
