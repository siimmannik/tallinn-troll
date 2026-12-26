// What the groups of the charter rides (tellimused.js) say among themselves; they have no lines in common with the passengers of
// the timetable. `lang` is the language they speak: Estonian groups are heard when the game is in Estonian, foreign ones always.
//  jutt      small talk on the way, raputus: after a jolt, reegel: after speeding or a red light. Each entry is a short exchange
//            of lines said one after another: [number, Estonian, English]. The clip is haaled/et-g_<charter>-<number>.mp3
//  juht      which clips are the words of the leader of the group, by the stop; '!' is the thanks. The words are in tellimustekst.js
import {job} from './road.js'
import {served} from './tellimused.js'
import {texts} from './tellimustekst.js'
import {pause} from './talk.js'
export const groups={
 konverents:{lang:'en',
  jutt:[[[0,'Kümne minutiga lennujaamast linna? Frankfurdis otsiksin ma alles väljapääsu.','Ten minutes from the airport to the city? In Frankfurt I would still be looking for the exit.']],
   [[1,'Kas siin saab tõesti internetis hääletada? Mul on nii palju küsimusi.','Is it true that you can vote on the internet here? I have so many questions.']],
   [[2,'Vabandust, kust siit linnast head espressot saab?','Excuse me, where can I find a good espresso in this town?']],
   [[3,'Mul on nelikümmend kaks slaidi ja aega ainult kümme minutit.','I have forty-two slides and only ten minutes to present them.']],
   [[4,'Mu nimesildil on Klaus. Minu nimi ei ole Klaus.','My name badge says Klaus. My name is not Klaus.']],
   [[5,'Meil on kodus ka meri. Aga meie oma on soe.','At home we also have the sea. But ours is warm.']]],
  raputus:[[[6,'Mamma mia! Mu sülearvuti!','Mamma mia! My laptop!']],[[7,'Palun! Auhinnad on klaasist!','Please! The awards are made of glass!']],[[8,'Issake, tasakesi palun!','Oh my goodness, gently please!']]],
  reegel:[[[9,'Minu meelest oli see reeglite vastu.','I think that was against the rules.']],[[10,'Braavo! Sõidab nagu mu onu Napolis!','Bravo! He drives like my uncle in Naples!']]],
  juht:{'Lennujaam':11,'Keskturg':12,'Estonia':13,'!':14}},
 laev:{lang:'fi',
  jutt:[[[0,'Kas sa passid võtsid ikka kaasa?','Did you remember to bring the passports?'],[1,'Siin pole passi vaja. ID-kaardist piisab.','You need no passport here. An ID card will do.']],
   [[2,'Kaks tundi laeval ja ma võitsin bingos!','Two hours on the ship and I won at bingo!']],
   [[3,'Siin sajab ka. Nagu polekski kodust ära tulnud.','Raining here too. As if we had never left.']],
   [[4,'Homme lähme kõigepealt turule ja alles siis spaasse.','Tomorrow we go to the market first, and only then to the spa.']],
   [[5,'Eesti keel on nagu soome keel, ainult valesti kirjutatud.','Estonian is just like Finnish, only spelt wrong.']],
   [[6,'Kas hotellis on saun? Öelge, et seal on saun.','Does the hotel have a sauna? Please say it has a sauna.']]],
  raputus:[[[7,'Kurat, kohver läks ümber!','Oh hell, there goes the suitcase!']],[[8,'Ettevaatust, siin on inimesed!','Careful now, there are people in here!']],[[9,'Ui! Laevgi kõikus vähem!','Whoa! Even the ship rocked less!']]],
  reegel:[[[10,'Nii ei tohi ju sõita!','You cannot drive like that!']],[[11,'Kuule juht, meil pole ju kiiret!','Listen, driver, we are in no hurry!']]],
  juht:{'Reidi tee':12,'Vabaduse väljak':13,'!':14}},
 kruiis:{lang:'en',
  jutt:[[[0,'Meil on kuus tundi, kallis. Kuus tundi kaheksasaja aasta jaoks.','We have six hours, darling. Six hours for eight hundred years.']],
   [[1,'Kas see on Riia? Mulle öeldi, et see on Riia.','Is this Riga? I was told this would be Riga.'],[2,'Riia oli eile, kallis.','Riga was yesterday, my dear.']],
   [[3,'Oi, vaata neid torne! Nagu muinasjutus!','Oh, look at those towers! It is like a storybook!']],
   [[4,'Ma olen juba kolmsada pilti teinud. Ja see oli alles sadam.','I have already taken three hundred photographs. And that was only the harbour.']],
   [[5,'Laev läheb kell viis. Meiega või meieta.','The ship leaves at five. With us or without us.']]],
  raputus:[[[6,'Oi! Mu jäätis!','Whoa! My ice cream!']],[[7,'Oi! Nüüd on mul pilt omaenda kingast.','Oh! Now I have a photograph of my own shoe.']]],
  reegel:[[[8,'Vaat see oli küll julge!','I say, that was rather bold!']],[[9,'Kullake, kas ta tõesti tegi seda praegu?','Honey, did he really just do that?']]],
  juht:{'Linnahall':10,'Viru':11,'!':12}},
 loomaaed:{lang:'et',
  jutt:[[[0,'Õpetaja, Mattias ei istu oma kohal!','Miss, Mattias is not in his seat!']],
   [[1,'Kas ninasarvik mahuks bussi ära?','Would a rhino fit in this bus?']],
   [[2,'Võileibu sööme alles loomaaias, eks ole?','We eat our sandwiches at the zoo, not before, right?'],[3,'Mina sõin oma võileiva juba ära.','I have already eaten mine.']],
   [[4,'Mulle meeldivad kõige rohkem ahvid. Nad on nagu meie klass.','I like the monkeys best. They are just like our class.']]],
  raputus:[[[5,'Jee! Tee seda veel!','Yay! Do that again!']],[[6,'Kõik hoiavad nüüd kinni! Mõlema käega!','Everybody hold on now! With both hands!']]],
  reegel:[[[7,'Õpetaja, kas nii tohib?','Miss, is that allowed?']],[[8,'Lapsed, nii me ei tee. Juht, teie ka mitte!','Children, we do not do that. Nor do you, driver!']]],
  juht:{'Vabaduse väljak':9,'Hipodroom':10,'Humala':11,'!':12}},
 teletorn:{lang:'et',
  jutt:[[[0,'Ma käisin seal viimati siis, kui torn oli uhiuus.','I was last up there when the tower was brand new.']],
   [[1,'Kas seal üleval tualett ka on?','Is there a toilet up there?']],
   [[2,'Võtsin termosega kohvi kaasa. Kes tahab?','I have brought a flask of coffee. Who wants some?']],
   [[3,'Eelmisel aastal käisime Munamäel. Seal sadas.','Last year we went up Munamägi. It rained.']],
   [[4,'Lugeda ma enam ei näe, aga Soome paistab mulle ära.','I cannot see to read any more, but I can see Finland.']]],
  raputus:[[[5,'Oi, mu põlved! Tasakesi, poeg!','Oh, my knees! Gently, sonny!']],[[6,'Kohv on nüüd Helmi seelikul.','The coffee is now on Helmi’s skirt.']]],
  reegel:[[[7,'Meie ajal nii ei sõidetud!','Nobody drove like that in our day!']]],
  juht:{'Lauluväljak':8,'Rummu':9,'Kloostrimetsa':10,'!':11}},
 laulupidu:{lang:'et',
  jutt:[[[0,'Kes minu noodid ära võttis?','Who took my music?']],
   [[1,'Dirigent ütles, et täna on kõik peast. Ma pean veel õppima.','The conductor says it is all by heart today. I still have to learn it.']],
   [[2,'Rahvariided on ilusad. Aga villane seelik, ja sellise ilmaga!','Folk costume is lovely. But a woollen skirt, in this weather!']],
   [[3,'Teeme hääled lahti! Mi-mi-mi-mi-mi!','Let us warm up! Mi-mi-mi-mi-mi!']],
   [[4,'Bassid on alati õigel ajal kohal. Teised tulevad pärast.','The basses are always on time. The others come later.']]],
  raputus:[[[5,'Bassid kukkusid sopranitele sülle!','The basses have landed in the sopranos’ laps!']],[[6,'See oli vale takt, juht!','You missed the beat there, driver!']]],
  reegel:[[[7,'Juht! Moderato, palun!','Driver! Moderato, please!']]],
  juht:{'Viru':8,'J. Poska':9,'!':10}},
 pulmad:{lang:'et',
  jutt:[[[0,'Kas sõrmused on sinu käes? Ma arvasin, et sinu käes!','Have you got the rings? I thought you had them!']],
   [[1,'Esimese valsi tantsib peigmees minuga. Nii on kokku lepitud.','The first waltz is mine. The groom has promised.']],
   [[2,'Mul on isamehe kõne valmis. Kakskümmend lehekülge.','My best man’s speech is ready. All twenty pages of it.']],
   [[3,'Mina nutsin juba perekonnaseisuametis.','I was already crying at the registry office.']]],
  raputus:[[[4,'Tort! Hoidke torti!','The cake! Hold the cake!']],[[5,'Pruut kukkus vale mehe sülle!','The bride has landed in the wrong man’s lap!']]],
  reegel:[[[6,'Pulmarong võib signaali lasta, aga mitte kihutada!','A wedding may sound its horn, but not race!']]],
  juht:{'Tõnismägi':7,'Hipodroom':8,'Szolnok':9,'!':10}},
 vanatramm:{lang:'et',
  jutt:[[[0,'Kuulete? Need on veomootorid. Nagu muusika.','Do you hear that? The traction motors. Like music.']],
   [[1,'Mul on kodus selle trammi mudel. Üks kaheksakümne seitsmele.','I have a model of this tram at home. One to eighty-seven.']],
   [[2,'Naine küsis, kuhu ma lähen. Ütlesin, et poodi.','The wife asked where I was going. To the shop, I said.']],
   [[3,'Kas keegi kirjutas vaguni numbri üles?','Did anybody write down the car number?']]],
  raputus:[[[4,'Ei no nii küll Tatrat ei pidurdata!','No, no, that is not how one brakes a Tatra!']],[[5,'Vana daam ei talu tõmblemist!','The old lady does not like being jerked about!']]],
  reegel:[[[6,'Klubi reeglites on must valgel: ei mingit kihutamist!','It says so in the club rules: no racing!']]],
  juht:{'Kopli':7,'Krulli':8,'L. Koidula':9,'!':10}},
 rong:{lang:'en',
  jutt:[[[0,'Kõigepealt hilines lennuk, siis kohver. Palun, ärgu rong ka hilinegu.','First the plane was late, then the suitcase was late. Please, not the train as well.']],
   [[1,'Minu kodumaal jääks rong ka hiljaks. See annab lootust.','In my country the train would also be late. That gives me hope.']],
   [[2,'Kui me peatusest jookseme, siis jõuame. Ma jooksen väga kiiresti.','If we run from the stop, we can still make it. I run very fast.']],
   [[3,'Kas keegi teab, mis perroonilt see läheb?','Does anybody know which platform it is?']],
   [[4,'Piletid on minu käes. Olid minu käes. Kus piletid on?','I have the tickets. I had the tickets. Where are the tickets?']]],
  raputus:[[[5,'Mu kohver läheb ilma minuta ära!','My suitcase is leaving without me!']],[[6,'Ettevaatust! Me tahame tervelt kohale jõuda!','Careful! We want to arrive in one piece!']]],
  reegel:[[[7,'Meil on kiire, aga mitte nii kiire!','We are in a hurry, but not in that much of a hurry!']],[[8,'Ma nägin seda. Nii ei tohi.','I saw that. That was not allowed.']]],
  juht:{'Lennujaam':9,'Tornimäe':10,'Tõnismägi':11,'!':12}},
 asendus:{lang:'et',
  jutt:[[[0,'Rong on katki, bussis on kitsas ja väljas on lörts. Ilus hommik.','The train is broken, the bus is packed and there is slush outside. Lovely morning.']],
   [[1,'Kas sa tööle ütlesid, et jääd hiljaks?','Have you told them at work that you will be late?'],[2,'Mu ülemus on ka siin bussis.','My boss is on this bus too.']],
   [[3,'Asendusbuss on vähemalt soe.','At least the replacement bus is warm.']]],
  raputus:[[[4,'Rongis selliseid asju ei juhtu!','This sort of thing never happens on a train!']],[[5,'Ettevaatust, mul on kohv ilma kaaneta!','Careful, my coffee has no lid!']]],
  reegel:[[[6,'Töö ootab, aga mitte nii väga!','Work is waiting, but not that badly!']]],
  juht:{'Pääsküla':7,'Hiiu jaam':8,'!':9}},
 film:{lang:'et',
  jutt:[[[0,'Stseen kolmkümmend seitse, võte üksteist. Ja ma pole veel õhtust söönud.','Scene thirty-seven, take eleven. And I have not had my supper yet.']],
   [[1,'Mu vuntsid tulevad lahti. Kellel liimi on?','My moustache is coming off. Who has the glue?']],
   [[2,'Mul on filmis üks lause. Tahate kuulda? Jah.','I have one line in the film. Want to hear it? Yes.']],
   [[3,'See kaamera on kallim kui minu korter.','That camera costs more than my flat.']]],
  raputus:[[[4,'Kaamera! Hoia kaamerat!','The camera! Hold the camera!']],[[5,'Stopp! Selle koha lõikame välja!','Cut! We are not keeping that bit!']]],
  reegel:[[[6,'See ei ole tagaajamise stseen!','This is not the chase scene!']]],
  juht:{'Linnahall':7,'Lennusadam':8,'!':9}},
 muuseum:{lang:'et',
  jutt:[[[0,'Kunstist ma aru ei saa, aga kohvik on seal hea.','I do not understand art, but the café there is good.']],
   [[1,'Kas see lumi on juba osa näitusest?','Is this snow already part of the exhibition?']],
   [[2,'Eelmine kord jäin ma pingile magama. Inimesed pildistasid.','Last time I fell asleep on a bench. People took pictures.']],
   [[3,'Vaata, kui vaikne on linn, kui lund sajab.','See how quiet the city is when it snows.']]],
  raputus:[[[4,'See oli juba performance!','Now that was performance art!']],[[5,'Libe! Hoidke kinni!','Slippery! Hold on!']]],
  reegel:[[[6,'Kunst ei jookse eest ära!','Art is not going to run away!']]],
  juht:{'Estonia':7,'Laulupeo':8,'!':9}},
 jouluturg:{lang:'et',
  jutt:[[[0,'Ma söön kõigepealt piparkooki. Ja siis veel ühe.','First I shall have some gingerbread. And then some more.']],
   [[1,'Kindaid ei osta me sel aastal rohkem. Neid on kodus kakskümmend paari.','No more mittens this year. We have twenty pairs at home.'],[2,'Sina ütled seda igal aastal.','You say that every year.']],
   [[3,'Kas glögi müüakse ainult täiskasvanutele?','Is the mulled wine for grown-ups only?']],
   [[4,'Päris jõuluvana sõidab muide ka bussiga. Olen näinud.','The real Father Christmas takes the bus too, by the way. I have seen him.']],
   [[5,'Kas ma pean jõuluvanale luuletuse lugema?','Do I have to recite a poem to Father Christmas?']]],
  raputus:[[[6,'Tasa, juht! Piparkoogimaja on süles!','Gently, driver! I have a gingerbread house in my lap!']],[[7,'See oli juba kelgumägi!','That was a toboggan run!']]],
  reegel:[[[8,'Jõuluvana näeb kõike, juht!','Father Christmas sees everything, driver!']]],
  juht:{'Väike-Õismäe':9,'Koidu':10,'!':11}},
 meremuuseum:{lang:'et',
  jutt:[[[0,'Kas allveelaevas on wifi?','Is there wifi on the submarine?']],
   [[1,'Kes minu kõrval istub, see minu krõpse ei saa.','Whoever sits next to me is not getting my crisps.']],
   [[2,'Kes küsib veel ühe korra, millal kohale jõuame, see kirjutab referaadi.','Whoever asks once more when we get there will write an essay.']],
   [[3,'Mina tahan jäämurdja kapteniks saada. Või bussijuhiks.','I want to be the captain of an icebreaker. Or a bus driver.']]],
  raputus:[[[4,'Torm! Kõik mehed tekile!','A storm! All hands on deck!']],[[5,'Istume kõik! Ka tagumine rida!','Everybody sits down! The back row too!']]],
  reegel:[[[6,'Õpetaja, juht saab märkuse!','Miss, the driver gets a black mark!']]],
  juht:{'Vabaduse väljak':7,'Mere puiestee':8,'Kalarand':9,'!':10}},
 varalend:{lang:'et',
  jutt:[[[0,'Ma ei maganud üldse. Ma kartsin sisse magada.','I did not sleep at all. I was afraid of oversleeping.']],
   [[1,'Tenerifel on kakskümmend kaks kraadi. Siin on kaks. Üks number on puudu.','It is twenty-two degrees in Tenerife. Here it is two. There is a number missing.']],
   [[2,'Mul on kohvris ainult kolm kilo musta leiba.','I have only got three kilos of black bread in my case.'],[3,'Tenerifel on ka leib olemas, ema.','They have bread in Tenerife, mother.']],
   [[4,'Selle kella ajal on ärkvel ainult trammijuhid ja kajakad.','Only tram drivers and seagulls are awake at this hour.']]],
  raputus:[[[5,'Mu kohver sõitis ise edasi!','My case has gone on without me!']],[[6,'Turbulents algab täna juba trammis.','The turbulence begins on the tram today.']]],
  reegel:[[[7,'Lennuk meid küll ei oota, aga elusalt tahaks ikka kohale jõuda.','The plane may not wait, but I should like to get there alive.']]],
  juht:{'Balti jaam':8,'Keskturg':9,'Ülemiste jaam':10,'!':11}},
 kontsert:{lang:'et',
  jutt:[[[0,'Ma ei kuule midagi. Mida? Ma ei kuule midagi!','I cannot hear a thing. What? I cannot hear a thing!']],
   [[1,'Trummar viskas pulga rahva sekka. Mina sain laubaga pihta.','The drummer threw a stick into the crowd. I caught it with my forehead.']],
   [[2,'Mina käisin oma lapselapsega. Tema väsis enne ära.','I went with my grandchild. She was the first to get tired.']],
   [[3,'Teeme lisaloo! Kes refrääni oskab?','Let us have an encore! Who knows the chorus?'],[4,'Ära palun rohkem laula!','Please do not sing any more!']]],
  raputus:[[[5,'See oli bassitrumm!','That was the bass drum!']],[[6,'Veel! Veel!','More! More!']]],
  reegel:[[[7,'Juht on rokkar! Aga punane on punane!','The driver is a rocker! But red is red!']]],
  juht:{'Lauluväljak':8,'Viru':9,'!':10}},
 talisuplus:{lang:'et',
  jutt:[[[0,'Arst ütles, et ma olen terve nagu purikas.','The doctor says I am as sound as an icicle.']],
   [[1,'Mina tulin ainult vaatama. Ma tõesti ainult vaatan.','I have only come to watch. I really am only watching.'],[2,'Nii ütlesid kõik esimesel korral.','That is what they all said the first time.']],
   [[3,'Kes varba vette paneb, see on juba klubi liige.','Dip a toe in and you are a member of the club.']],
   [[4,'Emme, miks onu juba ujumispükstes on?','Mummy, why is that man wearing his swimming trunks already?']]],
  raputus:[[[5,'Mu termos! Tee on nüüd saapas!','My flask! The tea is in my boot now!']],[[6,'Külma ma ei karda, aga seda küll!','I am not afraid of the cold, but I am of that!']]],
  reegel:[[[7,'Meil on karastatud närvid, aga siiski!','We have hardened nerves, but really!']]],
  juht:{'Reidi tee':8,'Maarjamägi':9,'!':10}},
 rebased:{lang:'et',
  jutt:[[[0,'Kas loengus peab kohal käima? Küsin sõbra jaoks.','Do you have to go to the lectures? I am asking for a friend.']],
   [[1,'Ma õpin juba kolmandat korda esimesel kursusel. Küsige julgelt.','This is my third first year. Ask me anything.']],
   [[2,'Mul on kolm vihikut ja null pastakat.','I have three notebooks and no pens.']],
   [[3,'Ühiselamus on kõik olemas. Peale vaikuse.','The hall of residence has everything. Except silence.']]],
  raputus:[[[4,'Ai! Mu kohv! Mu ainus hommikusöök!','Ow! My coffee! My only breakfast!']],[[5,'Palun vaikselt, mu pea on veel eilses päevas.','Quietly, please, my head is still in yesterday.']]],
  reegel:[[[6,'Eksamil oleksid sa nüüd läbi kukkunud.','You would have failed the exam with that.']]],
  juht:{'Tondi':7,'Hobujaama':8,'!':9}}
}
// Whether everything of this kind has been said on this ride.
export const spent=(id,kind,used)=>groups[id][kind].every(l=>used.has(l))
// The next exchange: nothing is said again before all the others of its kind, and what has been heard least on earlier rides comes first.
export function choose(id,kind,used,random=Math.random,times=()=>0){
 const all=groups[id][kind];if(spent(id,kind,used)){const last=[...used].filter(l=>all.includes(l)).at(-1);for(const l of all)if(l!==last||all.length<2)used.delete(l)}
 const left=all.filter(l=>!used.has(l)),count=l=>times(['g_'+id,l[0][0]]),least=Math.min(...left.map(count)),list=left.filter(l=>count(l)===least),l=list[Math.floor(random()*list.length)]
 used.add(l);return l
}
// Seconds until the next small talk: at least as long as among ordinary passengers, and on a long ride spread over all of it.
export const quiet=(job,random=Math.random)=>Math.max(pause.least+random()*pause.more,job.stops.at(-1).m*60/groups[job.id].jutt.length*(.75+random()*.3))
// Words of the leader as the other spoken lines are: [number of the clip, Estonian, English].
const spoken=(at,et,en)=>[groups[job.id].juht[at],et,en]
export const farewell=()=>spoken('!',texts[job.id].et[2],texts[job.id].en[2])
// The next thing to say, once each: as the bus drives off from the stop where they got on, or comes to the place it is about.
// With `early` metres: whether something is to be said that soon, so that nobody else starts talking.
function due(g,told,early=0){
 for(const l of texts[job.id].lines){
  if(told.has(l[0]))continue
  const i=g.stops.findIndex((s,k)=>k>=job.halts[0]&&s.name===l[0]);if(i<0)continue
  const d=g.bus.s-g.stops[i].s,on=!!served(job,i);if(d>(on?14:-90)-early&&d<(on?160:60)&&(early||!(on&&g.i<=i)))return l
 }
 return null
}
export function speech(g,told){const l=due(g,told);if(!l)return null;told.add(l[0]);return spoken(...l)}
export const soon=(g,told)=>!!due(g,told,200)
