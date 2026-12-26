// The charter rides on the page: the list to choose from, the card of the one that was taken, what the leader of the
// group says on the way, and the stars at the end. The rides themselves are in tellimused.js, the words in tellimustekst.js.
import {job,lines as runs,map,railed,wired} from './road.js'
import {jobs,take,wish,stars,people,served} from './tellimused.js'
import {w,about,lines,line,wishText} from './tellimustekst.js'
import {machines,numberOf} from './masinad.js'
import {hhmm} from './timetable.js'
import {earned} from './auhinnad.js'
import {t} from './text.js'
const $=id=>document.getElementById(id),el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const row=n=>{const e=el('span','','stars');e.setAttribute('role','img');e.setAttribute('aria-label',n+'/3');for(let i=0;i<3;i++)e.append(el('i','','star'+(i<n?' on':'')));return e}
const by=j=>hhmm(j.at+j.stops.at(-1).m),goals=j=>[w('there'),w('intime').replace('#',by(j)),wishText(j.wish)]
const tasks=j=>{const ol=el('ol','','goals');for(const g of goals(j)){const li=el('li');li.append(el('i','','star on'),el('span',g));ol.append(li)}return ol}
const far=j=>{const l=map.stops[j.run],at=n=>l.find(s=>s[0]===n)?.[1]||0;return (at(j.stops.at(-1).n)-at(j.stops[0].n))/1000}
const facts=j=>[t(machines[j.machine].name),people(j)+' '+w('people'),far(j).toFixed(1).replace('.',t('comma'))+' km',t(j.sky)+(j.light==='paev'?'':', '+t(j.light).toLowerCase())].join(' · ')
// Rails, or a wire without a battery, leave no choice of streets.
const how=j=>w(machines[j.machine].kind==='tramm'||machines[j.machine].power==='wire'?'bound':'free')
const way=j=>j.stops.map(h=>h.n).join(' → ')
// `go` loads the page at another address, `absent` tells which lines are not at hand without a connection.
let host,open=null
function draw(){
 const have=earned(),sum=jobs.reduce((n,j)=>n+(have[j.id]||0),0)
 $('openJobs').querySelector('b').textContent=w('jobs');$('openJobs').querySelector('span span').textContent=sum+'/'+jobs.length*3;$('jobs').querySelector('h1').textContent=w('jobs');$('jobs').querySelector('p').textContent=w('intro')
 $('jobs').querySelector('ol').replaceChildren(...jobs.filter(j=>runs[j.run]).map(j=>{
  const {title,text}=about(j.id),li=el('li'),b=el('button'),d=el('div'),away=host.absent(numberOf(j.run));d.append(el('strong',title),el('small',away?w('absent'):way(j)));b.append(d,row(have[j.id]||0));b.setAttribute('aria-expanded',open===j.id);b.disabled=away
  b.onclick=()=>{open=open===j.id?null:j.id;draw();$('jobs').querySelector('[aria-expanded=true]')?.parentNode.scrollIntoView({block:'nearest'})};li.append(b)
  if(open===j.id&&!away){const more=el('div','','more'),ok=el('button',w('take'),'go');ok.onclick=()=>choose(j);more.append(el('p',text),tasks(j),el('small',how(j)),el('small',facts(j)),ok);li.append(more)}
  return li
 }))
 if(!job)return
 const {title,text}=about(job.id);$('job').replaceChildren(el('small',w('job')+' · '+hhmm(job.at)),el('h2',title),el('p',way(job),'way'),el('p',text),tasks(job),el('small',how(job)),el('small',facts(job)))
 $('others').textContent=w('others');$('plain').textContent=w('plain')
}
function choose(j){if(job?.id===j.id)return shut();if(!take(j.id))return;try{sessionStorage.setItem('troll-valitud','1')}catch{}for(const b of $('jobs').querySelectorAll('.go'))b.disabled=true;$('jobs').querySelector('.more .go').textContent=t('loading');setTimeout(()=>host.go('#'+j.run),30)}
export function show(){open=null;draw();$('title').hidden=true;$('jobs').hidden=false;$('jobs').scrollTop=0}
const shut=()=>{$('jobs').hidden=true;$('title').hidden=false}
export function start(h){
 host=h;document.body.classList.toggle('job',!!job);document.body.classList.toggle('loose',!!job&&!railed&&!wired);$('job').hidden=!job;$('jobfoot').hidden=!job;draw()
 $('openJobs').onclick=$('others').onclick=show;$('jobs').querySelector('.shut').onclick=shut
 $('plain').onclick=()=>{take(null);let was;try{was=localStorage.getItem('troll-liin')}catch{}$('plain').textContent=t('changing');setTimeout(()=>host.go('#'+(runs[was]?was:job.run)),30)}
}
export const redraw=draw
// What the wish has come to so far, for the corner of the screen and the list of stops.
export function state(g){const {now,of,ok}=wish(g),{kind}=g.job.wish;return {ok,text:w('now')[kind]+' '+now+(kind==='mood'?' %':kind==='kerb'?'/'+of+' cm':of?'/'+of:'')}}
export const aims=g=>{const s=state(g);return [...goals(g.job).slice(1),s.text]}
export const words=w,named=id=>about(id).title
export const thanks=()=>about(job.id).thanks
export const first=()=>w('pick').replace('#',job.stops[0].n)
// The next thing to say, once each: as the bus drives off from the stop where they got on, or comes to the place it is about.
export function speech(g,told){
 for(const l of lines(job.id)){
  if(told.has(l[0]))continue
  const i=g.stops.findIndex((s,k)=>k>=job.halts[0]&&s.name===l[0]);if(i<0)continue
  const d=g.bus.s-g.stops[i].s,on=!!served(job,i);if(d>(on?14:-90)&&d<(on?160:60)&&!(on&&g.i<=i)){told.add(l[0]);return line(l)}
 }
 return null
}
// The end: the title, a line of text and the three stars with what each was for.
export function result(g){
 const s=stars(g),list=el('span','','goals');goals(g.job).forEach((text,i)=>{const e=el('span','',s.all[i]?'':'missed');e.append(el('i','','star'+(s.all[i]?' on':'')),el('span',text));list.append(e)})
 return {n:s.n,title:w(s.all[0]?'done':'failed'),text:s.all[0]?thanks():w('lost'),list}
}
