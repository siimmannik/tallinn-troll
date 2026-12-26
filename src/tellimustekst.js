// What is said about the charter rides (tellimused.js): name, task, thanks, and what the leader of the group says on the way.
// `lines` are told once each, when the bus drives by the stop of that name.
import {language} from './text.js'
const all={
 konverents:{
  et:['Konverentsi külalised','Rahvusvahelise konverentsi külalised maandusid Tallinnas. Pooled ööbivad Tornimäe hotellis, teised Vabaduse väljaku ääres. Kohvris on sülearvutid ja klaasist auhinnad, sõida sujuvalt.','Aitäh! Auhinnad jäid terveks.'],
  en:['Conference guests','The guests of an international conference have just landed. Half of them stay at the hotel in Tornimäe, the others by Vabaduse väljak. There are laptops and glass awards in their cases, so drive smoothly.','Thank you! The awards are still in one piece.'],
  lines:[['Lennujaam','Tere tulemast Tallinna! Lennujaamast kesklinna on ainult paar kilomeetrit.','Welcome to Tallinn! The city centre is only a few kilometres from the airport.'],['Keskturg','Paremal tulevad kohe kõrghooned nähtavale, seal on ka esimene hotell.','The tall buildings are coming up now, and the first hotel is among them.'],['Estonia','See on Estonia teater ja kontserdisaal, avatud 1913. aastal.','This is the Estonia theatre and concert hall, opened in 1913.']]},
 laev:{
  et:['Laevalt hotelli','Helsingi laev jõudis sadamasse vihmasel õhtul. Vii reisijad kohvritega kahte hotelli. Peatustes seisab inimesi, ära neid märjaks pritsi.','Aitäh! Kuiv ja soe hotell ongi käes.'],
  en:['From the ship to the hotel','The Helsinki ferry has come in on a rainy evening. Take the passengers and their cases to two hotels. There are people waiting at the stops, so do not splash them.','Thank you! A dry, warm hotel at last.'],
  lines:[['Reidi tee','Kõik kohvrid peal? Siis sõidame!','Is every case on board? Then off we go!'],['Vabaduse väljak','Veel natuke, järgmine hotell on kohe Toompea taga.','Nearly there, the next hotel is just behind Toompea.']]},
 kruiis:{
  et:['Kruiisilaeva päev linnas','Kruiisituristidel on Tallinna jaoks üks päev. Võta nad peale Linnahalli juurest, tee Virus pildipaus ja vii grupp Vabaduse väljakule. Peatu äärekivi lähedal, et kõigil oleks mugav astuda.','Aitäh! Siit algab jalutuskäik vanalinnas.'],
  en:['A day off the cruise ship','The cruise passengers have one day for Tallinn. Pick them up by Linnahall, stop at Viru for pictures and take the group to Vabaduse väljak. Stop close to the kerb so that everyone can step down easily.','Thank you! Our walk through the Old Town starts here.'],
  lines:[['Linnahall','Linnahall valmis 1980. aasta olümpiaregatiks.','Linnahall was built for the Olympic regatta of 1980.'],['Viru','Viru hotell avati 1972. aastal. Selle ülemisel korrusel on KGB muuseum.','The Viru hotel opened in 1972. There is a KGB museum on its top floor.']]},
 loomaaed:{
  et:['Klassiga loomaaeda','Kaks klassitäit lapsi sõidab loomaaeda. Õpetajatel on ainult üks palve: ära ületa lubatud kiirust ega sõida punasega.','Aitäh! Nüüd vaatame, kas ilvesed on ärkvel.'],
  en:['A school trip to the zoo','Two classes are off to the zoo. The teachers ask for one thing only: no speeding and no red lights.','Thank you! Now let us see if the lynxes are awake.'],
  lines:[['Vabaduse väljak','Istume kõik! Kes veel seisab?','Everybody sits down! Who is still standing?'],['Hipodroom','Õpetaja, kas me oleme juba kohal?','Miss, are we there yet?'],['Humala','Loomaaed asutati 1939. aastal. Esimene loom oli ilves!','The zoo was founded in 1939. Its first animal was a lynx!']]},
 teletorn:{
  et:['Teletorni vaatama','Pensionäride selts käib igal aastal kusagil kõrgel. Tee Pirital väike paus ja vii nad Teletorni juurde. Peatu kindlasti äärekivi lähedal, sest kõrge aste on vanadele põlvedele raske.','Aitäh! Täna on sealt kindlasti kaugele näha.'],
  en:['Up the TV Tower','The pensioners’ club goes somewhere high every year. Make a short stop at Pirita and take them to the TV Tower. Do stop close to the kerb, for a high step is hard on old knees.','Thank you! We shall see a long way from up there today.'],
  lines:[['Lauluväljak','Siin ma laulsin esimest korda laulupeol!','This is where I sang at my first song festival!'],['Rummu','Piritale ehitati 1980. aasta olümpia purjespordikeskus.','The sailing centre at Pirita was built for the 1980 Olympics.'],['Kloostrimetsa','Teletorn on 314 meetrit kõrge.','The TV Tower is 314 metres high.']]},
 laulupidu:{
  et:['Koor laulupeole','Segakoor peab kontserdiks Lauluväljakul olema. Rahvariided on seljas ja hääled lahti. Hoia lauljate tuju hea, buss on vana Ikarus.','Aitäh! Tule meid ka kuulama!'],
  en:['A choir for the song festival','The choir has a concert at the Song Festival Grounds. They are in national dress and have warmed up their voices. Keep the singers in a good mood. Your bus is an old Ikarus.','Thank you! Come and listen to us!'],
  lines:[['Viru','Sopranid ette, bassid taha!','Sopranos to the front, basses to the back!'],['J. Poska','Laululava valmis 1960. aastal.','The song festival stage was finished in 1960.']]},
 pulmad:{
  et:['Pulmad vanas trollis','Noorpaar tahtis pulmaautoks vana Škoda 9Tr. Võta pulmalised peale Kaarli kiriku juurest, tee Löwenruh’ pargi ääres pildipaus ja vii nad Mustamäele peole. Tagaistmel on kolmekorruseline tort!','Aitäh! Tort jäi püsti. Tule tantsima!'],
  en:['A wedding on an old trolleybus','The couple wanted an old Škoda 9Tr for a wedding car. Pick the guests up by St Charles’s Church, stop for pictures by the Löwenruh park and take them to the party in Mustamäe. There is a three-tier cake on the back seat!','Thank you! The cake is still standing. Come and dance!'],
  lines:[['Tõnismägi','Kibe! Kibe!','A kiss! A kiss!'],['Hipodroom','Tallinna esimene trolliliin avati 1965. aastal ja sõitis hipodroomi juurde.','Tallinn’s first trolleybus line opened in 1965 and ran to the racecourse here.'],['Szolnok','Kas keegi hoiab torti kinni?','Is anybody holding on to the cake?']]},
 vanatramm:{
  et:['Trammisõprade väljasõit','Trammisõprade klubi üüris päevaks sinivalge Tatra. Sõida Koplist Kadriorgu ja tee Balti jaamas pildipaus. Klubi märkab iga raputust.','Aitäh! Kuidas see vana mootor laulab!'],
  en:['The tram club’s day out','The tram club has hired the blue and white Tatra for a day. Drive from Kopli to Kadriorg with a stop for pictures at Balti jaam. The club notices every jolt.','Thank you! How that old motor sings!'],
  lines:[['Kopli','Kuulake, kuidas ta kohalt võtab!','Listen to it pull away!'],['Krulli','Tallinna esimene tramm oli hobutramm, 1888. aastal.','Tallinn’s first tram was drawn by horses, in 1888.'],['L. Koidula','Kadrioru lossi laskis ehitada Peeter I.','Kadriorg Palace was built for Peter the Great.']]},
 rong:{
  et:['Rong ei oota','Lend hilines ja grupp peab veel täna rongiga edasi sõitma. Balti jaamani on terve kesklinn. Jõua õigeks ajaks, aga ära kihuta ega sõida punasega.','Jõudsime! Aitäh, nüüd jooksuga perroonile!'],
  en:['The train will not wait','The flight was late and the group has a train to catch tonight. The whole city centre lies between you and Balti jaam. Get there in time, but do not speed and do not run a red light.','We made it! Thank you, now we run for the platform!'],
  lines:[['Lennujaam','Kas me jõuame? Palun ütle, et jõuame!','Will we make it? Please say we will!'],['Tornimäe','Rong ootab meid täpselt null minutit.','The train will wait for us for exactly no minutes.'],['Tõnismägi','Paremal on Kaarli kirik, aga pildistame järgmine kord!','That is St Charles’s Church, but pictures will have to wait!']]},
 asendus:{
  et:['Rongi asendusbuss','Raudteel on rike ja hommikune rong seisab. Vii reisijad Pääskülast Nõmmele ja võta teel peale ka Hiiu jaama rahvas. Teel on lörts, ära pritsi ootajaid märjaks.','Aitäh, nüüd jõuame ikka tööle.'],
  en:['Instead of the train','The railway has broken down and the morning train is not running. Take the passengers from Pääsküla to Nõmme and pick up those at Hiiu station too. There is slush on the road, so do not splash anyone waiting.','Thank you, we shall get to work after all.'],
  lines:[['Pääsküla','Vähemalt buss tuli!','At least the bus came!'],['Hiiu jaam','Nõmme oli kunagi omaette linn, aastani 1940.','Nõmme used to be a town of its own, until 1940.']]},
 film:{
  et:['Öine filmivõte','Koplis filmitakse stseeni 1980-ndatest ja selleks on vaja Ikarust. Vii võttegrupp tehnikaga kohale. Kaamerad on kallid, sõida ettevaatlikult.','Aitäh! Jää seisma, buss läheb nüüd kaadrisse!'],
  en:['A night shoot','A scene set in the 1980s is being filmed in Kopli, and it needs an Ikarus. Take the crew and their gear there. The cameras are expensive, so drive carefully.','Thank you! Stay where you are, the bus is in the next shot!'],
  lines:[['Linnahall','Režissöör tahab vihma. Vihm on olemas!','The director wants rain. Well, we have rain!'],['Lennusadam','Need vesilennukite angaarid on üle saja aasta vanad.','These seaplane hangars are more than a hundred years old.']]},
 muuseum:{
  et:['Muuseumiöö','Kumu on täna öösel lahti, aga lund tuleb nagu jaanuaris. Vii kunstisõbrad kohale. Pidurda varem kui tavaliselt, tee on libe.','Aitäh! Lumes oli see sõit ise nagu maal.'],
  en:['A night at the museum','Kumu is open tonight, but the snow keeps falling. Take the art lovers there. Brake earlier than usual, for the road is slippery.','Thank you! In this snow the ride was a painting itself.'],
  lines:[['Estonia','Kas keegi teab, kui kaua see lumi kestab?','Does anybody know how long this snow will last?'],['Laulupeo','Kumu avati 2006. aastal.','Kumu opened in 2006.']]},
 jouluturg:{
  et:['Jõuluturule','Pool Õismäed tahab jõuluturule piparkooke ja glögi. Võta rahvas peale Väike-Õismäelt ja Hipodroomi peatusest ning vii nad Vabaduse väljakule, sealt on Raekoja platsini mõni minut jalutada. Lund sajab ja tee on libe, sõida sujuvalt.','Aitäh ja häid jõule! Piparkook ootab sind ka.'],
  en:['To the Christmas market','Half of Õismäe wants gingerbread and mulled wine. Pick the people up at Väike-Õismäe and Hipodroom and take them to Vabaduse väljak, a few minutes’ walk from the Town Hall Square. It is snowing and the road is slippery, so drive smoothly.','Thank you and merry Christmas! There is gingerbread for you too.'],
  lines:[['Väike-Õismäe','Kõik peal? Salme, kas mütsi panid pähe?','Is everybody on? Salme, have you got your hat on?'],['Koidu','Räägitakse, et Raekoja platsil seisis jõulupuu juba 1441. aastal.','They say there was a Christmas tree on the Town Hall Square as early as 1441.']]},
 meremuuseum:{
  et:['Klassireis Lennusadamasse','Kuues klass läheb Lennusadamasse allveelaeva vaatama. Tee Linnahalli juures pildipaus. Õpetaja hindab juhti sama rangelt kui õpilasi: ei mingit kiiruseületamist ega punast tuld.','Aitäh, juht! Sinu hinne on viis.'],
  en:['A school trip to the Seaplane Harbour','Year six is going to see the submarine at the Seaplane Harbour. Stop at Linnahall for pictures. The teacher marks the driver as strictly as the pupils: no speeding and no red lights.','Thank you, driver! You get top marks.'],
  lines:[['Vabaduse väljak','Loeme üle! Nelikümmend neli, kõik on kohal.','Let us count! Forty-four, everybody is here.'],['Mere puiestee','Vasakul on Paks Margareeta. See on vana suurtükitorn ja seal on ka meremuuseum.','On the left is Fat Margaret, an old gun tower. The maritime museum has rooms there too.'],['Kalarand','Allveelaev Lembit ehitati Inglismaal ja lasti vette 1936. aastal.','The submarine Lembit was built in England and launched in 1936.']]},
 varalend:{
  et:['Hommikune lend','Kell on pool viis, linn magab ja lennuk Tenerifele väljub kell kuus. Sõida eritrammiga Balti jaamast läbi sadama lennujaama. Kohvreid on palju ja sajab vihma. Foorid ja kiirus kehtivad ka öösel!','Jõudsime! Nüüd päikese kätte!'],
  en:['The early flight','It is half past four, the city is asleep and the plane to Tenerife leaves at six. Take a special tram from Balti jaam by way of the harbour to the airport. There are many cases and it is raining. Lights and limits hold at night too!','We made it! Now for some sun!'],
  lines:[['Balti jaam','Passid, piletid, päikesekreem. Lähme!','Passports, tickets, sun cream. Off we go!'],['Keskturg','Kas keegi pani kodus triikraua välja?','Did anybody switch off the iron at home?'],['Ülemiste jaam','Tallinna lennujaam kannab Lennart Meri nime.','Tallinn Airport is named after Lennart Meri.']]},
 kontsert:{
  et:['Kontserdilt koju','Rokk-kontsert Lauluväljakul sai läbi ja üheksakümmend väsinud fänni tahab koju. Buss on vana lõõtsaga Ikarus. Kõik laulavad veel, hoia tuju üleval!','Aitäh! Parim lisalugu oli bussisõit!'],
  en:['Home from the concert','The rock concert at the Song Festival Grounds is over and ninety tired fans want to go home. The bus is an old bendy Ikarus. They are all still singing, so keep the mood up!','Thank you! The bus ride was the best encore!'],
  lines:[['Lauluväljak','Kõik peale! Lõõtsa sees on kõige parem koht!','All aboard! The best place is in the joint!'],['Viru','Kes tahab burgerit, see läheb siin maha!','Anybody who wants a burger gets off here!']]},
 talisuplus:{
  et:['Talisuplejad Piritale','Talisuplejate klubi läheb Piritale vette. Termosed ja villased mütsid on kaasas. Teel on lörts: ära pritsi ootajaid märjaks, sest märjaks saavad täna ainult need, kes seda ise tahavad.','Aitäh! Tule meiega, vesi on karastav!'],
  en:['Winter swimmers to Pirita','The winter swimmers’ club is going in at Pirita, with flasks and woolly hats. There is slush on the road: do not splash the people at the stops, for only those who want to get wet today will.','Thank you! Come with us, the water is refreshing!'],
  lines:[['Reidi tee','Vesi on täna kaks kraadi. Peaaegu soe!','The water is two degrees today. Almost warm!'],['Maarjamägi','Uued tulijad: ainult hetkeks sisse ja kohe sooja mütsi alla!','Newcomers: just a quick dip and straight back under a warm hat!']]},
 rebased:{
  et:['Rebaste esimene päev','On septembri esimene nädal ja uued tudengid ehk rebased sõidavad ülikooli avaaktusele. Võta nad peale Tondi ja Kosmose peatusest. Osa neist sai öösel vähe magada, seega ära raputa.','Aitäh! Nüüd oleme ametlikult tudengid!'],
  en:['The freshers’ first day','It is the first week of September and the new students are on their way to the opening ceremony at the university. Pick them up at Tondi and Kosmos. Some of them had little sleep last night, so please do not shake them.','Thank you! Now we are officially students!'],
  lines:[['Tondi','Rebased, siia! Kõik ühte trammi!','Freshers, over here! All into one tram!'],['Hobujaama','Tallinna Ülikool loodi 2005. aastal mitme kõrgkooli liitmisel.','Tallinn University was formed in 2005 out of several schools.']]},
 oobuss:{
  et:['Öine asendusbuss','Kopli rööpaid parandatakse öösel ja tramm ei sõida. Vana Ikarus veab viimased inimesed koju. Sajab vihma ja kõik on väsinud: peatu äärekivi lähedal, et keegi lompi ei astuks.','Aitäh! Head ööd, ja sina mine ka magama!'],
  en:['The night replacement bus','The tram rails to Kopli are being mended at night and no trams run. An old Ikarus takes the last people home. It is raining and everybody is tired: stop close to the kerb so that nobody steps into a puddle.','Thank you! Good night, and you go to bed too!'],
  lines:[['Vabaduse väljak','Kopli rahvas, siia! Tramm täna enam ei tule.','Kopli people, over here! There will be no more trams tonight.'],['Lennusadam','Vanasti sõitis Kopli liinil lausa aurutramm, 1915. aastast.','Once there was even a steam tram on the Kopli line, from 1915.']]}
}
const words={
 et:{jobs:'Tellimusveod',job:'Tellimus',intro:'Vii grupp kohale. Iga tellimuse eest saab kuni kolm tärni.',take:'Võta vastu',others:'Teised tellimused',plain:'Tagasi liinisõidule',there:'Vii kogu grupp kohale',intime:'Jõua kohale hiljemalt kell #',
  rough:'Kuni # järsku raputust',rough1:'Kuni üks järsk raputus',kerb:'Peatu alati kuni # cm kaugusel äärekivist',calm:'Ära ületa lubatud kiirust ega sõida punasega',dry:'Ära pritsi kedagi märjaks',mood:'Reisijate tuju lõpus vähemalt # %',
  now:{rough:'Raputusi',kerb:'Äärekivini kuni',calm:'Rikkumisi',dry:'Märjaks',mood:'Tuju'},done:'Tellimus täidetud',failed:'Tellimus jäi täitmata',lost:'Grupp jäi kohale viimata.',pick:'Võta grupp peale: #',photo:'Pildipaus',people:'inimest',all:'Kõik kolm tärni!',absent:'Vajab netti',free:'Tee valid ise. Kell käib kogu aeg.',bound:'Püsib oma teel, kõrvaltänavatele ei saa.',passed:'Peatus jäi selja taha. Tee ring ja tule tagasi',away:'Kõrvaltänav. Kell käib edasi, vaata kaarti',back:'Oled tagasi suurel teel',turn:'Ristmikul ära keeramiseks sõida aeglaselt ja hoia rooli pööratuna',
  hints:{wait:['Grupp liigub, oota',''],photo:['Grupp pildistab, oota','']},next:'Järgmine tellimus',group:'Grupijuht'},
 en:{jobs:'Charter rides',job:'Charter',intro:'Take the group where it is going. Each charter is worth up to three stars.',take:'Take it',others:'Other charters',plain:'Back to the lines',there:'Deliver the whole group',intime:'Be there by #',
  rough:'No more than # hard jolts',rough1:'No more than one hard jolt',kerb:'Always stop within # cm of the kerb',calm:'No speeding and no red lights',dry:'Splash nobody',mood:'At least # % mood at the end',
  now:{rough:'Jolts',kerb:'Kerb gap up to',calm:'Offences',dry:'Splashed',mood:'Mood'},done:'Charter completed',failed:'Charter not completed',lost:'The group did not get there.',pick:'Pick the group up: #',photo:'Photo stop',people:'people',all:'All three stars!',absent:'Needs a connection',free:'You choose the way. The clock never stops.',bound:'Keeps to its own way and cannot use side streets.',passed:'You have passed the stop. Go round and come back',away:'A side street. The clock runs on, see the map',back:'Back on the main road',turn:'To turn off at a crossing go slowly and hold the wheel over',
  hints:{wait:['The group is moving, wait',''],photo:['The group is taking pictures, wait','']},next:'Next charter',group:'Group leader'}
}
export const w=k=>words[language()][k]
export const about=id=>{const [title,text,thanks]=all[id][language()];return {title,text,thanks}}
export const wishText=({kind,n})=>w(kind==='rough'&&n===1?'rough1':kind).replace('#',n)
export {all as texts}
