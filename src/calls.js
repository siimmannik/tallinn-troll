// Which recording announces a stop: they are numbered in the order they were made.
const names=['Kaubamaja','Estonia','Vabaduse väljak','Tõnismägi','Hotell Tallinn','Kelmiküla','Ristiku','Lille','Hipodroom','Välja','Marja','Löwenruh','Aiandi','Sääse','A.H. Tammsaare tee','Szolnok','Kaja','Akadeemia tee','Mustamäe','Tehnika','A. Adamsoni','Toompark','Balti jaam',
 'Koidu','Endla','Koskla','Tihase','Tedre','Linnu tee','Siili','Lepistiku','Vambola','Liivaku','Ehitajate tee','Männi','Keskuse','Taksopark','Ülase','Keemia','Raja','Kopli','Sepa','Marati','Sirbi','Maleva','Lõime','Madala','Ehte','Nisu','Kolde puiestee','Ädala','Sõle','Kadaka','Lehola']
// [kind, number]. At the end of the line everyone is asked to get off; The first
// recording of Mustamäe already does, so its plain name is kept apart.
export const heard=(name,last=false)=>{const n=names.indexOf(name);return [name==='Mustamäe'?last?'stop':'here':last?'end':'stop',n]}
