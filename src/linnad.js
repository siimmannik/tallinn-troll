// Everything that is a line's own, in one place: its street (kaart), the traffic beside it
// (liiklus), the streets around (tanavad) and the list of house sheets it needs (majad/liin).
// Lines 81 and 85 share theirs. A new line gets its four files here and its two runs in
// road.js; build.js puts only the chosen line's files into its program.
import map81 from '../public/kaart.json' with {type:'json'}
import map84 from '../public/kaart84.json' with {type:'json'}
import map83 from '../public/kaart83.json' with {type:'json'}
import map72 from '../public/kaart72.json' with {type:'json'}
import map24 from '../public/kaart24.json' with {type:'json'}
import map5 from '../public/kaart5.json' with {type:'json'}
import map2 from '../public/kaart2.json' with {type:'json'}
import map16 from '../public/kaart16.json' with {type:'json'}
import map36 from '../public/kaart36.json' with {type:'json'}
import map63 from '../public/kaart63.json' with {type:'json'}
import flow81 from '../public/liiklus.json' with {type:'json'}
import flow84 from '../public/liiklus84.json' with {type:'json'}
import flow83 from '../public/liiklus83.json' with {type:'json'}
import flow72 from '../public/liiklus72.json' with {type:'json'}
import flow24 from '../public/liiklus24.json' with {type:'json'}
import flow5 from '../public/liiklus5.json' with {type:'json'}
import flow2 from '../public/liiklus2.json' with {type:'json'}
import flow16 from '../public/liiklus16.json' with {type:'json'}
import flow36 from '../public/liiklus36.json' with {type:'json'}
import flow63 from '../public/liiklus63.json' with {type:'json'}
import net81 from '../public/tanavad.json' with {type:'json'}
import net84 from '../public/tanavad84.json' with {type:'json'}
import net83 from '../public/tanavad83.json' with {type:'json'}
import net72 from '../public/tanavad72.json' with {type:'json'}
import net24 from '../public/tanavad24.json' with {type:'json'}
import net5 from '../public/tanavad5.json' with {type:'json'}
import net2 from '../public/tanavad2.json' with {type:'json'}
import net16 from '../public/tanavad16.json' with {type:'json'}
import net36 from '../public/tanavad36.json' with {type:'json'}
import net63 from '../public/tanavad63.json' with {type:'json'}
import homes81 from '../public/majad/liin81.json' with {type:'json'}
import homes84 from '../public/majad/liin84.json' with {type:'json'}
import homes83 from '../public/majad/liin83.json' with {type:'json'}
import homes72 from '../public/majad/liin72.json' with {type:'json'}
import homes24 from '../public/majad/liin24.json' with {type:'json'}
import homes5 from '../public/majad/liin5.json' with {type:'json'}
import homes2 from '../public/majad/liin2.json' with {type:'json'}
import homes16 from '../public/majad/liin16.json' with {type:'json'}
import homes36 from '../public/majad/liin36.json' with {type:'json'}
import homes63 from '../public/majad/liin63.json' with {type:'json'}
import map11 from '../public/kaart11.json' with {type:'json'}
import map73 from '../public/kaart73.json' with {type:'json'}
import flow11 from '../public/liiklus11.json' with {type:'json'}
import flow73 from '../public/liiklus73.json' with {type:'json'}
import net11 from '../public/tanavad11.json' with {type:'json'}
import net73 from '../public/tanavad73.json' with {type:'json'}
import homes11 from '../public/majad/liin11.json' with {type:'json'}
import homes73 from '../public/majad/liin73.json' with {type:'json'}
import map34 from '../public/kaart34.json' with {type:'json'}
import flow34 from '../public/liiklus34.json' with {type:'json'}
import net34 from '../public/tanavad34.json' with {type:'json'}
import homes34 from '../public/majad/liin34.json' with {type:'json'}
// Tram lines: T and the number.
import mapT3 from '../public/kaartT3.json' with {type:'json'}
import flowT3 from '../public/liiklusT3.json' with {type:'json'}
import netT3 from '../public/tanavadT3.json' with {type:'json'}
import homesT3 from '../public/majad/liinT3.json' with {type:'json'}
import map40 from '../public/kaart40.json' with {type:'json'}
import flow40 from '../public/liiklus40.json' with {type:'json'}
import net40 from '../public/tanavad40.json' with {type:'json'}
import homes40 from '../public/majad/liin40.json' with {type:'json'}
import mapT4 from '../public/kaartT4.json' with {type:'json'}
import flowT4 from '../public/liiklusT4.json' with {type:'json'}
import netT4 from '../public/tanavadT4.json' with {type:'json'}
import homesT4 from '../public/majad/liinT4.json' with {type:'json'}
import map10 from '../public/kaart10.json' with {type:'json'}
import flow10 from '../public/liiklus10.json' with {type:'json'}
import net10 from '../public/tanavad10.json' with {type:'json'}
import homes10 from '../public/majad/liin10.json' with {type:'json'}
// '' is the town of 81 and 85.
export const towns={'':{map:map81,flow:flow81,net:net81,homes:homes81},84:{map:map84,flow:flow84,net:net84,homes:homes84},83:{map:map83,flow:flow83,net:net83,homes:homes83},72:{map:map72,flow:flow72,net:net72,homes:homes72},24:{map:map24,flow:flow24,net:net24,homes:homes24},5:{map:map5,flow:flow5,net:net5,homes:homes5},2:{map:map2,flow:flow2,net:net2,homes:homes2},16:{map:map16,flow:flow16,net:net16,homes:homes16},36:{map:map36,flow:flow36,net:net36,homes:homes36},63:{map:map63,flow:flow63,net:net63,homes:homes63},11:{map:map11,flow:flow11,net:net11,homes:homes11},73:{map:map73,flow:flow73,net:net73,homes:homes73},T3:{map:mapT3,flow:flowT3,net:netT3,homes:homesT3},40:{map:map40,flow:flow40,net:net40,homes:homes40},34:{map:map34,flow:flow34,net:net34,homes:homes34},T4:{map:mapT4,flow:flowT4,net:netT4,homes:homesT4},10:{map:map10,flow:flow10,net:net10,homes:homes10}}
