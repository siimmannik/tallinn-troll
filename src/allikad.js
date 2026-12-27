// Who made what the game is built of, told briefly and with links. The whole list with every
// file and licence text is public/credits.txt; keep the two in step.
import {language} from './text.js'
const a=(name,to)=>`<a href="${to}" target="_blank" rel="noopener">${name}</a>`
const osm=n=>a(n,'https://www.openstreetmap.org/copyright'),odbl=a('ODbL 1.0','https://opendatacommons.org/licenses/odbl/1-0/'),cc0=a('CC0','https://creativecommons.org/publicdomain/zero/1.0/'),by=a('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')
const lod=[a('LOD2','https://www.arcgis.com/home/item.html?id=d9e6a370492f4f99bd431b8f6e77f612'),a('LOD3','https://www.arcgis.com/home/item.html?id=a62c419c3dfc42f287a1eb5a46fdc791')]
const geo=n=>a(n,'https://geoportaal.maaruum.ee/'),gtfs=n=>a(n,'https://transport.tallinn.ee/data/gtfs.zip')
const skoda=a('Skoda 9tr','https://sketchfab.com/3d-models/skoda-9tr-91832c52b6214966a5c8385b4514d720'),mint=a('Mint','https://mint.gg/free-3d-models'),box=a('Microsoft Rocketbox','https://github.com/microsoft/Microsoft-Rocketbox'),haven=a('Poly Haven','https://polyhaven.com')
const sound=(who,n)=>a(who,'https://freesound.org/s/'+n+'/')
const sounds=[sound('be_a_hero_not_a_patriot',474141),sound('rionka',475867),sound('IENBA',828205),sound('Aleksanterisuuri',674352),sound('OwlStorm',541292),sound('soundandmelodies',850381),sound('AmazingRolo',448366)],bell=sound('chiliwau',772492)
const krattus=a('Tallinn Tram','https://github.com/krattus/tallinn-tram'),three=a('three.js','https://threejs.org/'),fflate=a('fflate','https://github.com/101arrowz/fflate'),barlow=a('Barlow Condensed','https://github.com/jpt/barlow'),inter=a('Inter','https://github.com/rsms/inter'),ofl=a('SIL Open Font License 1.1','https://openfontlicense.org')
const told={
 et:['Allikad ja litsentsid','See on sõltumatu mäng. Andmete omanikud ega vedajad ei ole seda heaks kiitnud. Reklaamid, liiklus ja foorirütmid on välja mõeldud.',[
  ['Linn',`Tänavad, rööpad, majad ja peatused: © ${osm('OpenStreetMapi kaastöölised')}, ${odbl}. Majade kujud ja seinafotod: Tekstuuriga hooned ${lod.join(' ja ')} Tallinn, Tallinna Strateegiakeskus 2025, Maa- ja Ruumiamet. Fotod on mängu jaoks kohandatud. Maapinna kõrgus ja toonid: ${geo('Maa- ja Ruumiamet')}, detsember 2026. Sõiduplaanid: ${gtfs('Tallinna ühistranspordi avaandmed')}, 8. detsember 2026.`],
  ['Sõidukid ja inimesed',`Škoda 9Tr põhineb mudelil ${skoda} (Randonavt), ${by}, mängu jaoks kohandatud. Reisijad peatustes ja osa autosid: ${mint}, ${cc0}. Juht ja istuvad reisijad: ${box}, MIT. Teised trollid, bussid ja trammid on tehtud selle mängu jaoks.`],
  ['Pinnad ja taevas',`${haven}, ${cc0}: Greg Zaal, Jarod Guest, Sergej Majboroda, Dimitrios Savva, Rob Tuytel, Jan Martens ja Charlotte Baglioni.`],
  ['Helid',`Salvestised on Freesoundist, ${cc0}: ${sounds.join(', ')} ja ${bell}. Solarise mootori ja uste heli salvestas mängija. Reisijate hääled ja teadaanded on tehtud ElevenLabsi kõnesünteesiga ja osalt pärit mängust Tallinn Tram.`],
  ['Programm ja kirjad',`Osa tehnikast, trammi sõiduomadused ja helide valik on võetud mängust ${krattus} selle autori krattuse nõusolekul. Mäng kasutab teeke ${three} ja ${fflate}, MIT. Kirjad: ${barlow} ja ${inter}, ${ofl}.`],
  ['Külastuste loendamine','Leht loeb avamisi ja sõite teenusega Abacus. Küpsiseid ega isikuandmeid ei kasutata.']],'Täielik nimekiri'],
 en:['Credits and licences','This is an independent game. The owners of the data and the transport companies have not endorsed it. The advertisements, traffic and signal timings are made up.',[
  ['The city',`Streets, rails, buildings and stops: © ${osm('OpenStreetMap contributors')}, ${odbl}. Building shapes and wall photographs: textured buildings ${lod.join(' and ')} Tallinn, Tallinn Strategic Management Office 2025, Estonian Land and Spatial Development Board. The photographs were adapted for the game. Ground heights and colours: ${geo('Estonian Land and Spatial Development Board')}, December 2026. Timetables: ${gtfs('Tallinn public transport open data')}, 8 December 2026.`],
  ['Vehicles and people',`The Škoda 9Tr is based on the model ${skoda} (Randonavt), ${by}, adapted for the game. Passengers at the stops and some of the cars: ${mint}, ${cc0}. The driver and the seated passengers: ${box}, MIT. The other trolleybuses, buses and trams were made for this game.`],
  ['Surfaces and sky',`${haven}, ${cc0}: Greg Zaal, Jarod Guest, Sergej Majboroda, Dimitrios Savva, Rob Tuytel, Jan Martens and Charlotte Baglioni.`],
  ['Sounds',`The recordings are from Freesound, ${cc0}: ${sounds.join(', ')} and ${bell}. The engine and doors of the Solaris were recorded by a player. The voices of the passengers and the announcements were made with ElevenLabs speech synthesis, and some of them come from the game Tallinn Tram.`],
  ['Program and fonts',`Some of the technology, the way the trams drive and the choice of sounds come from the game ${krattus} by krattus, with the author’s consent. The game uses the libraries ${three} and ${fflate}, MIT. Fonts: ${barlow} and ${inter}, ${ofl}.`],
  ['Counting visits','The page counts openings and drives with the service Abacus. No cookies or personal data are used.']],'Full list (in Estonian)']
}
export function sources(){
 const $=id=>document.getElementById(id),el=$('sources'),shut=()=>{el.hidden=true;$('title').hidden=false}
 $('openSources').onclick=()=>{
  const [title,first,parts,all]=told[language()]||told.et;el.querySelector('h1').textContent=title
  el.querySelector('div').innerHTML=`<p>${first}</p>`+parts.map(([h,p])=>`<h2>${h}</h2><p>${p}</p>`).join('')+`<p>${a(all,'credits.txt')}</p>`
  $('title').hidden=true;el.hidden=false;el.querySelector('div').scrollTop=0
 }
 el.querySelector('.go').onclick=shut
}
