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
// [kind, number]. At the end of the line everyone is asked to get off; The first
// recording of Mustamäe already does, so its plain name is kept apart.
export const heard=(name,last=false)=>{const n=names.indexOf(name);return [name==='Mustamäe'?last?'stop':'here':last?'end':'stop',n]}
