# Tallinna juht

**Mängi: https://tallinn.cofoundergame.com/**

![Tallinna juht](public/avaleht.webp)

Trolliliinid 81, 83 (Kaubamaja – Mustamäe), 85 (Balti jaam – Mustamäe), 84 (Balti jaam – Keskuse) ja 72 (Kopli – Mustamäe) mõlemas suunas, bussiliinid ja trammiliinid 1 (Kopli – Kadriorg), 2 (Kopli – Lennujaam), 3 (Tondi – Kadriorg), 4 (Tondi – Lennujaam), 5 (Kopli – Vana-Lõuna) ja 6 (Kopli – Suur-Paala). Majad ja maapinna fotod
laaditakse sõidu ajal jupikaupa. Troll on Škoda 32Tr,
mida saab roolida. Kesklinnas ja Paldiski maanteel sõidab see aku pealt, Mustamäe teel kontaktliiniga.

- `npm test` kontrollib sõidumudelit ja laseb automaatjuhil liini läbi sõita.
- `npm run build` paneb mängu kausta `dist/client`.
- `python tools/kaart.py` koostab failid `public/kaart.json` ja `public/linn.json` failidest `andmed/osm.json` ja `osm2.json`
  (päringud `andmed/q.txt`, `q2.txt`, Overpass API; vajab shapely't ja matplotlibi).
- `python tools/majad_lae.py 135`, `tools/majad.py` ja `tools/maapind.py` (selles järjekorras pärast
  `kaart.py`) lisavad Maa- ja Ruumiameti majad, maapinna toonid, puud ja poesildid. `majad.py` teeb liini oma paki kausta
  `andmed/linnad/majad<liin>` (seda hoidlasse ei panda), ühisesse hoidlasse viib selle `tools/ruudud.py`.
- `python tools/korgus.py 24` (pärast `majad.py 24`) teeb kõigi liinide ümbruse kõrguskaardi (`public/korgus.bin`)
  ja uue liini majade kõrgused (samas pakis). Mäng ise on tasane; mäe annab `src/relief.js` alles joonistamisel.
- `python tools/majad_lae.py 0 tornid` ja `tools/tornid.py` teevad kesklinna kõrghooned ja Narva maantee põhjakülje (`public/tornid`),
  mis paistavad liinidele 81, 83 ja 85 kaugele (`src/skyline.js`).
- `python tools/majad_lae.py 0 toompea` ja siis `python tools/toompea.py` teevad Toompea ja vanalinna tausta (`public/toompea/`, mängus `src/toompea.js`).
- `python tools/jatkud.py <liin>` (pärast `kaart.py`, enne `tanavad.py`, `parkimine.py` ja `node tools/puud.mjs`) viib läbi lõigatud kõrvaltänavad järgmise ristmikuni ja teeb tänavaäärsed parkimistaskud sõidutee osaks. Käivita värske `kaart.py` tulemuse peal üks kord.
- Kõrvaltänav, mis on liinist kaugemal kui 135 m (ala failis `tools/kesk.py`, praegu Hariduse tänav): `majad_lae.py 0 hariduse`, `majad.py hariduse`, `korgus.py hariduse`, `ruudud.py hariduse`, `korval.py hariduse 24 83 81`, kustuta `public/majad/liinhariduse.json` ja käivita `node tools/puud.mjs`. Päris majad laaditakse alles siis, kui buss on lähedal.
- `python tools/lossiplats.py`, `python tools/korgus.py maapind`, `python tools/tanavad.py 81 84 83 24`, `node tools/puud.mjs` ja `python tools/fassaadid.py`
  (selles järjekorras, pärast `toompea.py`) teevad Toompea tänavad, Lossi platsi ja majade tänavaseinad (`public/lossiplats/`, mängus `src/plats.js`,
  `src/lossiplats.js`, `src/kaunistus.js`) ning viivad puud kõigil liinidel sõiduteelt ära; `node tools/puud.mjs kontroll` ainult kontrollib.
- `python tools/puuliigid.py` (pärast `maapind.py`) lisab puudele kaardi järgi liigi. Puud ise on failis `src/trees.js`,
  vitriinid ja uksed failis `src/fronts.js`.
- `python tools/peatused.py` (pärast `puuliigid.py`) hoiab peatused ja sõidutee majadest ning puudest vabad;
  `node tools/nurgad.mjs` (pärast `liiklus.py` ja `peatused.py`) hoiab pööravad autod asfaldil.
- `python tools/varvid.py` ja `blender --background --python tools/troll3d.py -- troll3d`
  teevad trolli mudeli (juhikabiin on failis `tools/kabiin.py`); kopeeri `troll3d/troll.glb` kausta `public/troll`.
- `python tools/varvid14.py` ja `blender --background --python tools/troll14.py -- troll3d` teevad vana Škoda 14Tr mudeli
  (`tools/kabiin14.py` on selle kabiin); kopeeri `troll3d/troll14.glb` kausta `public/troll`. Kerepinna läige ja mustus: `src/paint.js`.
- `python tools/solaris_varvid.py` ja `blender --background --python tools/solaris.py -- troll3d` teevad gaasibussi Solaris Urbino 12 CNG mudeli
  (salong `tools/solaris_salong.py`, kabiin `tools/solaris_kabiin.py`; `--pildid kaust` teeb kontrollpildid); kopeeri `troll3d/solaris.glb` kausta `public/troll`.
- `python tools/ikarus_varvid.py` ja `blender --background --python tools/ikarus.py -- troll3d` teevad Ikaruse 260 ja 280 ühise mudeli
  (salong `tools/ikarus_salong.py`, kabiin `tools/ikarus_kabiin.py`); kopeeri `troll3d/ikarus.glb` kausta `public/troll`.
- `python tools/tatra_varvid.py` ja `blender --background --python tools/tatra.py -- troll3d` teevad trammi Tatra KT4 mudeli
  (mõõdud `tools/tatra_kuju.py`, salong `tools/tatra_salong.py`, kabiin `tools/tatra_kabiin.py`, nurkade varjud `tools/tatra_varjud.py`);
  kopeeri `troll3d/tatra.glb` kausta `public/troll`. Mudeliskriptid salvestavad .blend-faili `tools/nimeta.py` kaudu, mis võtab sealt arvuti kaustateed välja.
- `blender --background --python tools/puksiir.py -- public/street/puksiir.glb` teeb puksiirauto. Abi kutsumine ja vedamine on failis `src/tow.js`,
  joonistamine failis `src/wrecker.js`.
- `python tools/soiduplaan.py gtfs.zip` teeb Tallinna avaandmetest (https://transport.tallinn.ee/data/gtfs.zip)
  faili `public/soiduplaan.json`; kui sõiduplaan muutub, käivita see uuesti.
- `blender --background --python tools/autod.py -- public/street/autod.glb` teeb kaubabussi, universaali ja luukpära;
  `-- public/street/politsei.glb --ainult Avant` teeb politseiauto (Audi 100 Avanti mõõtude järgi). Politsei: `src/police.js`, `src/patrol.js`.
- `tools/inimesed/istujad.py` ja `pakkimine.py` teevad Rocketboxi inimestest istuvad reisijad (`public/cast/istujad.*`).
- `tools/heli/` lõikab sõiduhelid vabadest salvestistest (allikad failis `public/credits.txt`).

Autod on failides `src/cars.js` ja `src/fleet.js`, jalakäijad ja ülekäigureegel failides `src/footway.js` ja `src/walkers.js`. Ratturid liikluses on failis `src/riders.js`, nende välimus ja kõnniteel sõitvad lapsed failis `src/cyclists.js`; rajad ja rattateed tulevad failist `public/rattad.json`.

Reisijad lähevad peale ja maha kolmest uksest (`src/shift.js`), nende jutud valib `src/talk.js`. Helifailid on
kaustas `public/haaled`: `et-next-N` ja `et-stop-N` on peatuse number N teadaanded, ülejäänud `src/voices.json` repliigid.

Juhi mikrofon (klahv K, teated ja nende mõju) on failis `src/intercom.js`; salvestised `et-driver-N` ja `et-reply-N`.

Sõidud on kirjas failis `src/road.js` (81v, 85v Mustamäele, 81t, 85t tagasi jne).
Liinidel 81 ja 85 on ühine kaart, teistel igaühel oma (`public/kaart84.json`, `linn84.json`). `LIIN=85t node liinid.mjs 5` sõidab ühe liini
ise läbi. Peatuseteadaannete numbrid on failis `src/calls.js`.

### Majad on kõigil liinidel ühised

`public/majad/a<n>.webp` ja `a<n>.bin` on üks majade leht: pilt ja kujud koos maapinna kõrgusega. Iga maja on hoidlas üks kord.
`public/majad/liin<liin>.json` ütleb, milliseid lehti liin vajab, milline osa lehest on tema oma ja mis teelõigul seda vaja on
(`src/lehed.js` otsustab, millal leht tuleb ja läheb). Maapinna fotod `public/street/maa_i_j.webp` on 400 m ruutudes, samuti kõigil ühised.
Olemasolevat lehte ei muudeta kunagi: uus liin lisab ainult lehed majadega, mida hoidlas veel ei ole, ja teiste liinide failid jäävad samaks.
Varjus seinad on Maa-ameti fotol sinakasrohelised (sinna paistis ainult sinine taevas); `crisp()` failis `src/city.js` võtab selle tooni pimedamatelt
seintelt joonistamisel maha, katused ja heledad kohad jäävad. Kaarli kiriku seinad, mille ees olid pildistamise ajal tellingud või teine katus, saavad
pildi samalt lehelt puhtalt seinalt: `python tools/kirik.py` teeb faili `src/parandus.js`.

Kui liin vajab lehest ainult mõnda maja, lõikab `src/pakk.js` need laadimisel välja ja paneb graafikakaardile väiksema pildi, sama teravalt.
Majapiltide kogumahul on ülempiir (`ROOM` failis `src/lehed.js`, telefonil väiksem kui arvutil): kui see saab täis, lähevad enne ära möödasõidetud
lehed ja kaugemad majad tulevad poole väiksema pildiga, kuni sõiduk nende juurde jõuab. Ükski maja ei jää välja.
`TELEFON=1 node tools/malu.mjs` arvutab iga liini suurima mahu ja annab vea, kui telefonil läheb üle 300 MB (`LIIN=T2v` ainult ühe); käivita see pärast uue liini lisamist.

Katse: kui aadressis on `?ktx2`, võtab mäng majapildid kaustast `public/ktx` (KTX2, `src/ktx.js`), kus on praegu ainult sõidu 24v lehed. Ilma selleta ei muutu midagi.

### Uue liini lisamine

```
python tools/osm_lae.py estonia-latest.osm.pbf 5     # tänavad, majad, peatused
python tools/kaart.py 5
python tools/juhtmed.py
python tools/liiklus.py 5
python tools/tanavad.py 5
python tools/majad_lae.py 135 5                      # majade lähtefotod kausta andmed/majad
python tools/majad.py 5                              # liini oma pakk andmed/linnad/majad5
python tools/maapind.py 5                            # maapinna fotod ainult uutele ruutudele
python tools/puuliigid.py 5
python tools/parkimine.py 5
python tools/rattateed.py 5
python -X utf8 tools/rattarajad.py eesti.osm.pbf 5
python tools/peatused.py 5
node tools/nurgad.mjs 5
python tools/korgus.py 5
python tools/ruudud.py 5                             # viib paki ühisesse hoidlasse public/majad
python tools/toompea_linn.py 5                       # ainult siis, kui liin Toompead või kesklinna näeb
python tools/tornid_linn.py 5
node build.js
```

Enne ehitamist kirjuta liin failidesse `src/linnad.js` (neli importi ja üks rida), `src/road.js` (`lines`) ja `src/masinad.js` (millised sõidukid).
Ülejäänu, ka lehe ehitus, leiab liini failist `public/kaart5.json`.

Bussiliin 24 (Estonia – Kadaka, sõidud 24v ja 24t) sõidab ilma juhtmeta: `wire` on tühi ja trollide juhtmed tänava kohal on eraldi (`scenery`
ja `strands`, `tools/juhtmed.py`; mängus `sceneryWire`). `python tools/kuju.py gtfs.zip 24` võrdleb telge ja peatusi ametliku sõiduplaaniga.
Pärast `ruudud.py 24` uuendavad `toompea_linn.py 24` ja `tornid_linn.py 24` Toompea ja kõrghoonete pakis linna 24 nimekirja; pildid jäävad samaks.

Bussiliin 5 (Männiku – Viru – Metsakooli tee, sõidud 5v ja 5t) kasutab sama järjekorda, aga `korgus.py 5` asemel on `python tools/korgus5.py`: kõrgused on
eraldi failis `public/korgus5.bin`, et teiste liinide avafail ei kasvaks (vanade liinide lähedal on need täpselt samad). Pärast `tornid_linn.py 5` käib veel
`node tools/puud.mjs`. `OSA=jarve LIIN=5v MASIN=s18 ILM=lumi node liinid.mjs 3` sõidab lumega ühe neljandiku. Kose pöörde ja sõiduridade lõpu erireeglid on
failides `src/cars.js`, `src/walkers.js` ja `src/shift.js` (`town==='5'`).

Bussiliin 2 (Balti jaam – Mõigu, sõidud 2v ja 2t) käib samamoodi nagu liin 5, aga kõrgused teeb `python tools/korgus5.py 2` faili `public/korgus2.bin`
(peenem samm, sest Tartu maantee tõuseb Sossimäel 7,4%). Tagasipöörded Balti jaamas ja Mõigus paneb liini otstele külge `kaart.py`. Ülemiste liiklussõlme
viaduktid on failis `public/kaart2.json` (`viaducts`: poollaius ja punktid kõrgusega) ning neid joonistab `src/street.js` (`viaducts`). Pikkade trammide rööpad
Tartu maanteel jätab alles `tools/liiklus.py`.

Bussiliin 16 (Väike-Õismäe parkla – Estonia – Tallinn-Väike, sõidud 16v ja 16t) käib nagu liin 5: kõrgused teeb `python tools/korgus5.py 16` faili
`public/korgus16.bin` (varasemate liinide lähedal samad kõrgused, mis neil). Uued majade pildilehed algavad numbrist a900 (`tools/ruudud.py`).
Bussiparkla plats on failis `tools/kaart.py`, seal puhkavad bussid failis `tools/parkimine.py` (`resting`).
Bussiliin 36 (Viru – Väike-Õismäe, sõidud 36v ja 36t) käib samuti nagu liin 5; kõrgused teeb `python tools/korgus5.py 36` faili `public/korgus36.bin` (liinide 5, 16 ja vanade liinide
lähedal täpselt nende väärtused, seega `korgus16.bin` peab juba olemas olema). Mõlemas otsas jätkub tänav peatuse taga: need teed lisab `tools/osm_lae.py`. Kitsaste kurvide
reeglid, mis kehtivad liinidel 2 ja 36, on koodis muutuja `narrow` taga (`src/road.js`).

Bussiliin 63 (Maneeži – Priisle, sõidud 63v ja 63t) käib nagu liin 16: kõrgused teeb `python tools/korgus5.py 63` faili `public/korgus63.bin`,
uued majade pildilehed algavad numbrist a1300 ja peatuste teadaanded numbrist 200 (`src/calls.js`). Pärast viimast peatust sõidab buss Priislel edasi
Kärberi tänavat ja tuleb kvartali tagant esimesse peatusse; ringi paneb kokku `tools/osm_lae.py`.

Bussiliin 11 (Kaubamaja – Kadaka, sõidud 11v ja 11t) on kiirliin, mis sõidab ainult tööpäeviti. Kõrgused on ühises failis `public/korgus.bin` (majade jaoks
`python tools/korgus.py 11`), uued majade pildilehed algavad numbrist a1400 ja uusi teadaandeid ei ole. Päeval, mil liin ei sõida, valib `serviceDay`
(`src/timetable.js`) järgmise päeva, mil sõiduplaan on olemas, ja menüü ütleb seda (`restDay` failis `src/text.js`).

Bussiliin 73 (Vana-Lõuna – Kopli liinid, sõidud 73v ja 73t) käib nagu liin 63: kõrgused teeb `python tools/korgus5.py 73` faili `public/korgus73.bin`,
uued majade pildilehed algavad numbrist a1500 ja peatuste teadaanded numbrist 230 (`src/calls.js`). 73t algab samast peatusest, kuhu 73v jõuab, ja teeb
ringi ümber Sepa tänava saare; Kitsekülas läheb Pärnu maantee viadukt üle tee (`viaducts` failis `tools/kaart.py`). Meri on siin sama mis liinil 5.

Trammiliin 3 (Tondi – Kadriorg) on koodis `T3`, et teda ei aetaks segi bussiliiniga 3: sõidud T3v ja T3t, failid `kaartT3.json`, `linnT3.json` jne. Inimestele
näitab numbrit `shown` (`src/masinad.js`). Tee on siin rööbastee: `main` ja `opp` on kaks rööpapaari (T3v, T3t), autode sõiduteed on eraldi teljed T3a ja T3b
(`street` ja `across` failis `src/road.js`; teistel liinidel on need samad mis `main` ja `opp`). Andmed teeb sama käskude jada mis bussiliinil, kõrgused `python tools/korgus5.py T3`;
rööpad paneb vajaliku vahega paika `tools/roopad.py`. Rööpaäärsed tänavalambid, mida sõidutee lambid ei asenda, lisab kaardile `tools/lambid.py`. Majade uued lehed algavad numbrist a2000, teadaanded numbrist 330.
Trammi osad: `src/tramm.js` (sõit rööbastel, haare, liiv), `src/roobas.js` (foorid ja lõikumised teega), `src/trammijuht.js` (automaatjuht), `src/vastutrammid.js`,
`src/trammimudel.js`, `src/trammitee.js` (platvormid, kontaktliin, mastid), `src/trammiheli.js` ja `src/trammitekst.js`. Mudeli `public/troll/urbos.glb` teeb `tools/tramm_glb.py`.
Trammid, mis sõidavad bussiliini tänaval autode seas (praegu liin 36), on failis `src/tanavatramm.js`: kes keda ootab, peatused ilma ooteplatvormita,
sõiduplaani järgi tulek. Andmed (`along` failis `public/liiklus36.json`) teeb `python tools/liiklus.py 36 trammid`; reegel töötab igal liinil, millel need on.
Katsed on failis `tests_tramm.js` (`LIIN=T3v node tests.js`).
Bussiliin 10 (Väike-Õismäe – Nõmme – Vana-Pääsküla, sõidud 10v ja 10t) käib nagu liin 73: kõrgused teeb `python tools/korgus5.py 10` faili `public/korgus10.bin`
(liini 36 lähedal selle kõrgused), uued majade pildilehed algavad numbrist a1800 ja peatuste teadaanded numbrist 290 (`src/calls.js`).
Nõmme aiad ja hekid teeb pärast maju `python tools/aiad.py 10` (`linn10.json` väli `aiad`; OSM-is on neid vähe, ülejäänud on välja mõeldud: puit-, võrk- ja
postaed või hekk villakruntide tänavapoolsel serval) ja joonistab `src/aiad.js`. Männid annab kevadise ortofoto tume võra (`maapind.py` → `andmed/osm_okas10.json` → `puuliigid.py`).
Raudtee, ülesõidukoha Pääsküla juures ja rongi teeb `src/railway.js`; ülesõidukoht on `road.js`-is foor (`rail:true`), mida autod ja sõitja peavad järgima nagu punast tuld.
Rongi graafik ei ole päris: tõkkepuu sulgub iga 263 s järel üheks minutiks. Peatuste nihked telje suhtes (`more` failis `tools/kaart.py`) on ortofoto järgi;
10t peatus Sireli on GTFS-is mujal kui OSM-is ja kehtib GTFS.

Bussiliin 40 (Priisle – Estonia – Pelguranna, sõidud 40v ja 40t) käib nagu liin 73: kõrgused teeb `python tools/korgus5.py 40` faili `public/korgus40.bin`
(varasemate liinide lähedal nende kõrgused), uued majade pildilehed on a1600–a1699 ja a1413–a1448 ning peatuste teadaanded numbrist 250 (`src/calls.js`). 40t algab
samast Supelranna peatusest, kuhu 40v jõuab; Priislel jätkub mõlemas suunas Kärberi tänav.

Bussiliin 34 (Viru keskus – Pirita – Teletorn – Muuga aedlinn, sõidud 34v ja 34t) käib nagu liin 73: kõrgused teeb `python tools/korgus5.py 34` faili
`public/korgus34.bin`, uued majade pildilehed algavad numbrist a1700 ja peatuste teadaanded numbrist 270 (`src/calls.js`). 34v algab Viru keskuse all
platvormilt 5: terminali saal on failis `src/viru.js`, seal lõigatakse ka maja pildist välja see osa, mille alt buss läbi sõidab. Muugal teeb buss ringi ja 34t
algab samast Õunapuu puiestee peatusest, kuhu 34v jõuab. Teletorn, laulukaar, Pirita kloostri varemed ja Russalka on joonistatud failis `src/pirita.js`; mõõdud
on Maa- ja Ruumiameti avatud hoonemudelist (teletorn ja klooster LOD3). Kloostrimetsas paneb `maapind.py` puud tihedamalt ja `puuliigid.py` männid. Maardu ja
Viimsi maju pildistatud mudelis ei ole: need on OpenStreetMapi järgi.

Trammiliin 4 (Tondi – Lennujaam, sõidud T4v ja T4t) käib nagu liin 3. Kõrgused teeb `python tools/korgus5.py T4` faili `public/korgusT4.bin`; sama käsk vajutab Ülemistel maapinna
tunneli põrandani, paneb järsud seinad 4 m ruudustikku ja kirjutab tunneli read faili `linnT4.json` (`tunnel`). Tunneli lae, seinad ja selle peal kulgeva Suur-Sõjamäe tänava joonistab
`src/tunnel.js`. Kui `kaart.py T4` uuesti käib, tuleb ka `korgus5.py T4` uuesti teha. Uued majade lehed algavad numbrist a2050, teadaanded numbrist 341.
Maja- ja maapinnafotosid ei laaditud selle liini jaoks juurde: `KOHALIK=<kaustad>` ütleb käskudele `majad_lae.py` ja `maapind.py`, kust kohalikke koopiaid võtta, ja mida seal ei ole, jääb OSM-i
põhjal tehtud majaks või ilma fotota maapinnaks.

Trammiliin 2 (Kopli – Lennujaam, sõidud T2v ja T2t) käib nagu liin 4: `python tools/korgus5.py T2` teeb faili `public/korgusT2.bin` ja tunneli read, uued majade lehed algavad numbrist
a2100, teadaanded numbrist 350, puuduvad fotod jäävad `KOHALIK` abil välja. Tänavalõigud, mille OSM-i lõik kaugemale ulatub kui väljavõte (Tööstuse, Vabriku, Kungla, Ahtri, Mere puiestee),
ja Hobujaama tänav rööbaste vahel on failis `tools/kaart.py` punktidena antud. Linnahalli trepp, mille alt tramm, rattatee ja Rumbi tänav läbi lähevad, on failis `src/viru.js`
(`passage`); selle mõõdud on kaardi ja kõrguste järgi hinnatud. Paavli ristmikul ei pööra autod üle rööbaste vasakule (`tools/liiklus.py`) ja ristuvatel tänavatel
peatuvad autod enne mõlemat rööbasteed (`src/road.js`, `src/vastutrammid.js`).

Trammiliin 1 (Kopli – Kadriorg, sõidud T1v ja T1t) on Suure Rannaväravani samadel rööbastel ja tänavatel kui liin 2 (`KOPLI` failis `tools/kaart.py`) ning Hobujaamast
Kadriorgu samadel kui liin 3; oma on ainult Mere puiestee peatustega Kanuti ja Mere puiestee. Kõrgused tulevad liini 2 ruudustikust `public/korgusT2.bin`, nii et `korgus5.py T1` paneb
paika ainult majad. Uued majade lehed algavad numbrist a2200, teadaanded numbrist 380. Liinidel 2 ja 1 ei ilmu vastutulev tramm ega auto teineteise peale (`busy` failis `src/vastutrammid.js`).
Narva maanteel lõikab vastutuleva trammi tee kahe sõidurea vahele: liinil 1 hoiab teine rida seal kuni pool meetrit paremale (`leaveRoom` failis `src/roobas.js`) ja auto ei sõida trammi kõrval,
kui see äärest keskele läheb (`swerve` failis `src/vastutrammid.js`).

Trammiliin 5 (Kopli – Vana-Lõuna, sõidud T5v ja T5t) on Mere puiesteeni samadel rööbastel kui liin 1 ja Virust Vineerini samadel kui liin 3 (vastassuunas, `SAME` failis `tools/kaart.py`);
oma on ainult pööre üle Viru väljaku ning tee Vineerist depoo juurde Vana-Lõunale, kus lõpus on pöörderingiga ots. Kõrgused tulevad liini 2 ruudustikust, uued majade lehed algavad numbrist
a2300, teadaanne on number 381. Liinide 2 ja 1 reeglid vastutulevate trammide ja autode kohta kehtivad ka siin.

Trammiliin 6 (Kopli – Suur-Paala, sõidud T6v ja T6t) on Mere puiesteeni samadel rööbastel kui liin 1 ja Hobujaamast Majaka põiguni samadel kui liin 4; oma on rööbastee Peterburi tee ääres
Suur-Paala pöörderinguni. Kaardil käib liin 6 veel Tondilt, sellepärast paneb `tools/osm_lae.py` teekonna kokku liinide 6 ja 1 relatsioonidest. Majaka tänava ja Peterburi tee vahel sõidavad päriselt
ainult bussid, osalt rööbastel: autodel on seal mängus oma rada, mis linna poole läheb Pae tänava juures üle rööbaste. Kõrgused tulevad liini 2 ruudustikust, uued majade lehed algavad numbrist
a2400, teadaanded on numbrid 382–384. Koplist sõitvate trammiliinide ühised reeglid on koodis nime `kopli` all (`src/road.js`).

Trammiliinide 1–6 majad käisid hoidlas kaks korda: esimesel korral oli osa fotomaju alla laadimata ja nende asemel lihtsad majad. Kui puudunud lehed on käes (`majad_lae.py 135 T1`), käivita uuesti
`majad.py`, `maapind.py T1 uued` (täidab ainult fotota ruudud; senised puud ja sildid jäävad), `peatused.py`, `korgus5.py`, `ruudud.py`, `toompea_linn.py`, `tornid_linn.py` ja `puud.mjs`. Uued lehed said numbrid alates a2500.

Balti jaama turg ja Tõnismäe nurk (Toompuiestee 3, Endla 2, Vabamu, Toompea 8/2) on joonistatud failis `src/majad.js`: põhiplaanid on OpenStreetMapist,
korruste ja räästa kõrgused piltide järgi hinnatud. Kõik need majad kasutavad üht pilti ja materjali (`eri`).
Samamoodi on failis `src/sadam.js` sadama uued majad (Tallink Spa & Conference, Porto Franco, Golden Gate) ja Ülemiste tornid Lõõtsa 8 ja 8a. Tallink Spa
õuepoolsete otste ja Porto Franco läänepoolse osa välimus ei ole teada, need on lihtsad. Seal on ka nimekiri maa-alustest garaažidest, mida kaart peab
majadeks (Vilde tee 77a jt): neid ei joonistata.
Kõik ülejäänud pildistamata majad joonistab `src/tavamajad.js`: laad tuleb OpenStreetMapi andmetest (kasutus, korrused, põhiplaan) ja maja asukohast, nii et
sama maja on igal liinil sama; rõdude, uste ja väravate paigutus on välja mõeldud. Seinapildid on üksteise peal ühes materjalis (`maja`, `src/materials.js`),
mille varjutaja peegeldab aknaid, tõmbab rulood ette ja süütab öösel umbes iga neljanda akna.

Bussiliin 42 (Priisle – Estonia – Väike-Õismäe, sõidud 42v ja 42t) on tehtud samamoodi (`python tools/korgus5.py 42`), uued majade pildilehed on a1900–a1999
ja peatuste teadaanded numbrist 310. Laagna tee sõidab paekivisse raiutud süvendis: selle kohal on failis `public/korgus42.bin` täpsem 4 m ruudustik (muidu ainult
Toompeal), ja üle süvendi viivad sillad on failis `tools/kaart.py` (`viaducts`), kohad kaardilt ja laiused ortofotolt.

Bussiliin 44 (Viru keskus – Reidi tee – Vana-Kuuli – P. Pinna, sõidud 44v ja 44t) on tehtud samamoodi (`python tools/korgus5.py 44`), uued majade pildilehed algavad
numbrist a2791 ja peatuste teadaanded numbrist 385. Marsruut on selline nagu sõiduplaanis, mis kehtib alates 1. augustist 2026. 44v algab Viru keskuse all samal teljel mis 34v, aga
platvormilt 2 (`src/viru.js`); 44t lõpeb Hobujaamas nagu 34t. P. Pinna peatusi on 44t alguses kaks järjest: üks Paul Pinna tänava saare ääres, teine Punasel tänaval.
Mõlemad suunad sõidavad mööda Neemiku tänavat Paekalda ringini ja tagasi: need 750 m on kummagi suuna teel samad ja autod lähevad seal ühelt teljelt teisele
(`weave` ja `crowded` failis `src/cars.js`). Varraku sild läheb üle Laagna tee: maapinna jätab silla kõrval lahti
`tools/korgus5.py`, silla küljed ja maariba selle all joonistab `overpass` failis `src/street.js`.

Uue liini lõpus vaata üle ka puuduvad majad: `tools/majad.py` jätab välja maja, millest tee läbi või mille alt tee läbi läheb. Viru keskuse terminali
(34 ja 44) teeb korda `python tools/viru.py <kaust andmed/korgus> <liin>`, muud kohad `python tools/naaber.py <liin> <teine liin> <x0> <y0> <x1> <y1>`:
liinil 42 Viru keskus koos ülekäiguga Gonsiori tänava kohal (alt avab selle `src/viru.js`), liinil 40 Pronksi nurgamaja ja liinil 72 tornihoone Koplis.
Neid kohti kontrollib `tests.js`.

Pooleli liini saab panna nimekirja `unfinished` (`src/masinad.js`): siis tuleb ta menüüsse ainult nii, et `POOLELI=1 node build.js`.

Saavutused: nimekiri ja reegel on failis `src/saavutused.js` (puhas funktsioon `judge`, sõit ja senine seis sisse, uus seis ja uued saavutused välja), loendamine sõidu
ajal, teade ja sõidupäeviku teine leht failis `src/auhinnad.js`. Seis on brauseris võtme `troll-saavutused` all; kui seda veel ei ole, arvestatakse vana sõidupäevikut. Liinid ja sõidukid
tulevad tabelitest `lines` ja `machines`, uus liin läheb arvesse ise ja kes on saavutuse juba saanud, jätab selle alles. Saavutuse id-d ei muutu. Rakendus mängu ümber (Steam, Google Play)
kuulab lehe sündmust `saavutus`: `addEventListener('saavutus',e=>e.detail.id)`; varem saadud tulevad lehe avamisel uuesti (`old`). Kontroll: `node tests_saavutused.js`.

Allikad ja litsentsid: `public/credits.txt`.

Laadimine: `src/boot.js` käivitub esimesena, valib liini ja trolli ning küsib nende failid korraga; menüü tekst on juba lehel.
Iga linn saab oma programmi (`game.js`, `game84.js` …), esimese peatuse majad ja maapinna loetleb ehitamisel `tools/algus.mjs`,
istuvad reisijad ja teised bussid tulevad pärast starti. Avapilt on `public/avaleht.webp`.

Kõik sõidukid on ühes tabelis failis `src/masinad.js`: jõuallikas, mõõdud, uksed, liigend, kaamerad ja see, millistel liinidel
sõiduk sõidab (trollid trolliliinidel, bussid bussiliinidel). Gaasibussi mootor ja automaatkast ning Ikaruse diisel, sidur ja viis käiku on failis `src/kast.js`, heli
failis `src/bussiheli.js`; iga pöörete kihi saab seal asendada oma salvestisega. Vana tramm Tatra KT4 (`kt4`) seisab
kahe poolena kummagi pöördvankri peal (`pivots`, `stand` failis `src/tramm.js`), selle vaade on failis `src/tatra.js`, kontaktorid ja mootorid
failis `src/tatramootor.js`, heli failis `src/tatraheli.js`. Oma arvutis saab sõiduki valida ka aadressis
(`?masin=s18#81v`), testides muutujaga `MASIN=s18 node tests.js`.

Vana 14Tr sarvi liigutab juht väljas nööridest (`src/ropes.js`). Rataste kõrgus kõnniteel ja murul tuleb failist `src/ride.js`.

Mängupult (Xbox, PlayStation, Steam Deck) on failis `src/pult.js`, sõnad failis `src/pultitekst.js`. Nupud teevad sama, mis klahvid (`act` failis `src/main.js`), ja päästikud lähevad samasse
kohta kus klaviatuur ja puutepedaalid (`controls`). Menüüs liigutab pult lehe tavalist fookust: uus paneel klassiga `panel` ja tavalised nupud töötavad ise, tagasi viib
`.shut` või `.go`. Silt, millel on klahv, tuleb teha käsuga `pult.key('E')`, siis näitab see puldiga õiget nuppu; teates piisab sulgudes tähest, näiteks (E).
Pult, mille `mapping` ei ole `standard`, jääb tähelepanuta. Ilma pärispuldita saab katsetada nii, et `navigator.getGamepads` annab võltspuldi ja lehele saadetakse sündmus `gamepadconnected`.

Liinilt kõrvale: akuga trolliga saab ristmikul ära keerata ja hiljem tagasi tulla. Tänavavõrk on failis `public/tanavad*.json`
(`python tools/tanavad.py`), tänava leidmine failis `src/byways.js`, lahkumine ja naasmine failis `src/trolley.js` (`wander`, `roam`),
sõiduplaani ootamine failis `src/shift.js` (`stray`, `rejoin`). Kesklinna ala piir on failis `tools/kesk.py`, andmed `andmed/osm_kesk*.json`.
Majad ja puud, mille vastu troll peatub: `src/solid.js`.

Tellimusveod: nimekiri, kellaajad ja soovid on failis `src/tellimused.js`, tekstid failis `src/tellimustekst.js`, leht failis `src/tellimusleht.js`. Tellimus on lõik mõnest olemasolevast
sõidust, millel teenindatakse ainult grupi peatusi; valitud tellimus on brauseri selle külastuse mälus (`troll-tellimus`). Uue tellimuse kellaajad sea nii, et testi juht jõuab 1–2 minutit varem.
Bussiga (ja akuga trolliga) valib juht tee ise: kell käib ka kõrvaltänaval, mööda sõidetud peatus ootab 10 minutit (`loose` ja `patience` failis `src/shift.js`), väike kaart on failis `src/minikaart.js`.
Kontroll: `node tests_tellimused.js` sõidab kõik läbi, `node tests_tellimused.js laev` ainult ühe.

Öösel süttivad aknad kõigil fotodega seintel ühe mustri järgi. Maja, mille seinal on akende asemel reklaam või nimi, lisa nimekirja `fronts` failis `src/night.js`: seal paistab öösel foto ise.

## Ühine südalinn

Kõigil liinidel, mis südalinna sõidavad, on seal kõik tänavad, hoovid, parklad ja pildistatud majad, ka need, millest liin ise mööda ei sõida.
Liini enda ümbrus (130 m) jääb selliseks, nagu see liini failides on; ülejäänu lisab `tools/kesklinn.py`:

```
python tools/osm_keskus.py estonia-latest.osm.pbf andmed/osm_keskus.json   # paar minutit
python tools/kesklinn.py kokku                                             # kõik liinid kokku: andmed/kesklinn.pkl
python tools/kesklinn.py 24 36                                             # kirjutab linn, tanavad ja majad/liin
python tools/toompea_linn.py 24 36 && python tools/tornid_linn.py 24 36
```

Liinide failid enne seda tööriista on kaustas `andmed/enne` (sama kaustapuu nagu `public`; gitist: `git show ad72311:public/linn24.json`). Sealt neid ka loetakse,
nii et tööriista võib uuesti käivitada. Kui teed mõne liini failid uuesti, pane need enne sinna. Majad, mida ühelgi liinil pildiga ei olnud, on alas `keskus`
(`majad_lae.py 0 keskus`, `majad.py keskus`, `korgus.py keskus`, `ruudud.py keskus`); fail `public/majad/liinkeskus.json` peab alles jääma.
Uus Maailm (Suur-Ameerika tänavast Tehnika tänavani) on samamoodi eraldi alas `uusmaailm`, Kalamaja (raudteest mereni) alas `kalamaja`, Vanasadam (Linnahallist Reidi teeni ja Narva maanteeni) alas `sadam` ja Juhkentali (Liivalaiast ja Tartu maanteest Tehnika tänavani, läänes Pärnu maanteeni) alas `juhkentali`. Iga ala läheb kaasa liinidele, mis sellest mööda sõidavad (`centre` failis `tools/kesklinn.py`).

Nende majade pildid laaditakse alles siis, kui sõiduk on lähedal. Seni seisab maja kohal lihtne maja (`standins` failis `src/street.js`) või vanalinnas
Toompea pildi maja (`conceal` failis `src/toompea.js`, numbrid failis `public/toompea/kodud.bin`).

## Majaseinad puhtaks

Lennufotodel katavad puud osa majaseintest. `tools/seinad` võtab need maha (vajab Pythoni pakette numpy, scipy, opencv ja scikit-learn):

```
python tools/seinad/koik.py <kaust1> 12 900,901        # puud maha; ilma numbriteta kõik lehed
python tools/seinad/paike.py                           # kust päike fotodel paistis
python tools/seinad/hele.py <kaust1> <kaust2> 12       # varjus seinad heledamaks, sund.json-i seinad uueks
```

Seejärel kopeeri `<kaust2>/a*.webp` kausta `public/majad`. Käivita seda ainult uutel lehtedel: vanad on juba korras.
`tools/seinad/koht.py` koostab faili `sund.json` (käsitsi valitud seinad), `tools/lisaseinad.py` lisab liinile seinad, mis selle nimekirjast puuduvad,
ja `tools/alumine.py` pani Narva maantee kontorimajale alumise korruse (tehtud, teist korda mitte käivitada).

Seinad, millel puud sellest hoolimata alles jäid, on käsitsi üle vaadatud ja kirjas failis `tools/seinad/kindel.json`: `python tools/seinad/koik.py <kaust> 6 kindel` parandab ainult need.
Mida seal seina kohta kirjutada, on kirjas failis `tee.py` (`sheet`). Pelgurannas ja selle ümbruses on see tehtud; uute seinte jaoks tee eraldi nimekiri ja lisa selle faili nimi käsu lõppu.
`tools/seinad/linn.json` on samasugune nimekiri ülejäänud linna kohta (versioon 5.48.0). Ka see on tehtud, teist korda ära käivita.

`tools/seinad/mustamae.json` on Mustamäe paneelmajade nimekiri (versioon 5.49.0, tehtud, teist korda ära käivita). Seal on uus võte `korrus` (`tools/seinad/korrus.py`):
mis ühel korrusel puu taga on, võetakse sama maja puhtalt korruselt otse ülalt või alt või sama maja teisest trepikojast.
`tools/seinad/linnaosad.json` on samasugune nimekiri Kristiine, Haabersti, Lasnamäe lääneosa, Kopli ja Pelguranna kohta (versioon 5.50.0, tehtud, teist korda ära käivita).
`tools/seinad/linnaosad2.json` on samasugune nimekiri Lasnamäe idaosa, Pirita, Ülemiste ja mujal linnas seisvate suurte majade kohta (versioon 5.51.0, tehtud, teist korda ära käivita).
