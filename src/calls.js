// Which recording announces a stop: they are numbered in the order they were made.
const names=['Kaubamaja','Estonia','Vabaduse väljak','Tõnismägi','Hotell Tallinn','Kelmiküla','Ristiku','Lille','Hipodroom','Välja','Marja','Löwenruh','Aiandi','Sääse','A.H. Tammsaare tee','Szolnok','Kaja','Akadeemia tee','Mustamäe','Tehnika','A. Adamsoni','Toompark','Balti jaam',
 'Koidu','Endla','Koskla','Tihase','Tedre','Linnu tee','Siili','Lepistiku','Vambola','Liivaku','Ehitajate tee','Männi','Keskuse','Taksopark','Ülase','Keemia','Raja','Kopli','Sepa','Marati','Sirbi','Maleva','Lõime','Madala','Ehte','Nisu','Kolde puiestee','Ädala','Sõle','Kadaka','Lehola',
 // Line 5 (teadaanded.md).
 'Männiku','Kauge','Pihlaka','P. Kerese','Karusmarja','Värava','Liiva','Risti','Järve','Hallivanamehe','Kalev','Tallinn-Väike','Vineeri','Kosmos','Viru','Pronksi','L. Koidula','J. Poska','Reidi tee','Lauluväljak','Lillepaviljon','Maarjamägi','Mälestusvälja','Saare','Tamme','Urva','Sarapuu','Haljas tee','Lükati tee','Kose','Nurmiku tee','Metsakooli tee','Puhkekodu tee','Helmiku tee','Kelluka tee','Kose tee','Lillepi park','Lillepi','F. R. Kreutzwaldi','Hobujaama','Virve','Leesika',
 // Line 2.
 'Tornimäe','Keskturg','Bussijaam','Sossimägi','Lindakivi','Pühamägi','Kanali tee','Kaabli','Mõigu','Lennujaam',
 // Line 16.
 'Auru','Luite','Viadukti','Veskiposti','Varre','Õilme','Veerenni','Liivalaia','Hotell Olümpia','Laki','Joostimägi','Kadaka Selver','Autobussikoondis','Meistri','Karikakra','Sinilille','Meelespea','Rukkilille','Väike-Õismäe','Väike-Õismäe parkla','Mooni','Keskhaigla','Veduri',
 // Line 36.
 'Järveotsa tee','Järveotsa kool','Pöörise','E. Vilde tee','Tehnikaülikool','Nõmme','Roheline','Rahumäe','Kirde','Kurni']
// Line 63 starts at 200, the numbers before it are kept for line 36.
for(const [i,n] of ['Maneeži','Oru','Oruvärava','Lasnamägi','Paevälja','Meeliku','Loopealse','Katleri','Jussi','Tondi mägi','Reidumägi','Ussimäe tee','Priisle'].entries())names[200+i]=n
// Line 73.
for(const [i,n] of ['Kitseküla','Mere puiestee','Linnahall','Kalarand','Lennusadam','Noblessneri','Miinisadam','Erika','Karjamaa','Tööstuse','Neeme','Kopli liinid','Võllamägi'].entries())names[230+i]=n
// Tram line T3; its other stops have been called before.
for(const [i,n] of ['Kadriorg','Tondi','Tallinna Ülikool'].entries())names[330+i]=n
// Line 40.
for(const [i,n] of ['Reinu','K. Kärberi','Mustakivi','Tähesaju tee','Lendtähe','Virbi','Loitsu','Vana-Kuuli','Raua','Paberi','Pelgulinn','Härjapea','Maisi','Kari','Randla','Pelguranna','Supelranna','Vihuri','Puhangu','Kiviku'].entries())names[250+i]=n
// Line 34.
for(const [i,n] of ['Viru keskus','Rummukõrtsi','Rummu','Pirita','Kalmuse tee','Metsakalmistu','Kloostrimetsa','Teletorn','Pärnamäe tee','Laiaküla','Ristaia','Käära','Muuga aedlinn','Kirsipuu puiestee','Hiireherne tee','Õunapuu puiestee','Kabelikivi','Kardheina tee','Pirnipuu puiestee'].entries())names[270+i]=n
// Tram line T4.
for(const [i,n] of ['Majaka','Sikupilli','Majaka põik','Ülemiste jaam','Ülemiste linnak'].entries())names[341+i]=n
// Tram line T2.
for(const [i,n] of ['Sitsi','Angerja','Krulli','Volta','Salme','Telliskivi','Põhja puiestee','Suur Rannavärav','Vanasadam','Laeva','A. Laikmaa'].entries())names[350+i]=n
// Tram line T1.
names[380]='Kanuti'
// Tram line T5.
names[381]='Vana-Lõuna'
// Tram line T6.
for(const [i,n] of ['Pae','Väike-Paala','Suur-Paala'].entries())names[382+i]=n
// Line 10.
for(const [i,n] of ['Kullerkupu','Nurmenuku','Võsu','Hiiu jaam','Pidu','Vääna','Tähetorni','Kadaka puiestee','Kalda','Hommiku','Õitse','Sireli','Pääsküla','Rohula','Pärnu maantee','Vana-Pääsküla','Teelise'].entries())names[290+i]=n
// Line 42.
for(const [i,n] of ['Kullerkupu','Nurmenuku','Haabersti','Zoo','Looga','Mustjõe','Humala','Pirni','Kivisilla','Ringhäälingu','Laulupeo','Vesivärava','Kumu','Paesilla','Kotka kauplus','Laagna','Taevakivi','Sabatähe','Mehaanikakool','Päevalille'].entries())names[310+i]=n
// Line 44. P. Pinna is read out in full: Paul Pinna.
for(const [i,n] of ['Paekalda','Varraku','Pikri','P. Pinna','Lasnamäe turg'].entries())names[385+i]=n
// [kind, number]. At the end of the line everyone is asked to get off; The first
// recording of Mustamäe already does, so its plain name is kept apart.
export const heard=(name,last=false)=>{const n=names.indexOf(name);return [name==='Mustamäe'?last?'stop':'here':last?'end':'stop',n]}
