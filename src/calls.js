// Which recording announces a stop: they are numbered in the order they were made.
const names=['Kaubamaja','Estonia','Vabaduse väljak','Tõnismägi','Hotell Tallinn','Kelmiküla','Ristiku','Lille','Hipodroom','Välja','Marja','Löwenruh','Aiandi','Sääse','A.H. Tammsaare tee','Szolnok','Kaja','Akadeemia tee','Mustamäe','Tehnika','A. Adamsoni','Toompark','Balti jaam']
// [kind, number]. At the end of the line everyone is asked to get off; Mustamäe has only that one.
export const heard=(name,last=false)=>{const n=names.indexOf(name);return [last&&name!=='Mustamäe'?'end':'stop',n]}
