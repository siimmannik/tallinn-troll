// The Seaplane Harbour beside its hangars: the icebreaker Suur Tõll at the quay, other old ships in the water and on land,
// the marina and the paved yard. Places and lengths are from the aerial photo, looks from photographs; small boats are of no particular make.
import {Shore,near,facing,shade,felled} from './rannik.js'
import {height} from './relief.js'
import {lite} from './lite.js'
// Suur Tõll, 1914: 75 m, black, a house of cream, two buff funnels with black tops, the bridge before them, bow to the east.
function icebreaker(b,x,y,a,z){
 const at=facing(x,y,a),P=(f,h,r=0)=>{const [e,m]=at(f,r);return [e,h,m]},CREAM=0xe9d9ae,BUFF=0xe0bd78,BLACK=0x17191b,WOOD=0x7a4a30,WHITE=0xeceae2,top=z+5.4
 b.hull(at,75,18.4,z,5.6,BLACK,{bow:.42,stern:.3,sheer:.3,rake:.045,foot:.55,footInk:0x8c4032,n:12,deck:0xb4594f,back:.12,fine:1.7})
 // The long house, its boat deck and the skylights on it.
 b.crate(at,-15,11,top-.2,top+2.4,-5.2,5.2,CREAM,'ilu',4.4,2.6);b.crate(at,-16,12.5,top+2.4,top+2.55,-6.6,6.6,0xa85a4e);for(const [f,g,w] of [[-12,-9,1.6],[-2.6,1,2],[3,4.6,1.4]])b.crate(at,f,g,top+2.5,top+3.6,-w,w,CREAM)
 for(const s of [1,-1])for(let f=-15.5;f<12.5;f+=3.1)b.beam(P(f,top,s*6.4),P(f,top+2.4,s*6.4),.07,WHITE,3)
 for(const f of [-6.4,6.6]){const lean=h=>f-h*.045,c=[[2.5,1.95],[13,1.95]];b.beam(P(lean(0),top+c[0][0]),P(lean(10),top+c[1][0]),2,BUFF,16);b.beam(P(lean(10),top+13),P(lean(12.4),top+15.4),2.08,BLACK,16);b.beam(P(lean(12.4),top+15.4),P(lean(12.4),top+15.42),2.08,0x0b0c0d,16,.01);b.beam(P(lean(9.6),top+12.6),P(lean(9.9),top+12.9),2.2,BLACK,16);b.beam(P(lean(0)-2.6,top+2.4),P(lean(9)-2.6,top+12.5),.14,BUFF,5)}
 // The bridge: a cream house, over it wheelhouse and wings of varnished wood.
 b.crate(at,12.2,18.6,top-.1,top+2.7,-4.6,4.6,CREAM,'ilu',3.2,2.7);b.crate(at,11.6,19.2,top+2.7,top+2.85,-8.8,8.8,0xb9a883);b.crate(at,13,18,top+2.85,top+5.3,-3.2,3.2,WOOD);b.crate(at,16.6,18.05,top+3.8,top+4.9,-3.22,3.22,0xc9b79a,'klaas',2.2,1.1);b.crate(at,12.6,18.8,top+5.3,top+5.45,-8.6,8.6,0xb9a883)
 for(const s of [1,-1]){b.crate(at,13.4,18.4,top+5.45,top+6.7,s*8.6-.9,s*8.6+.9,WOOD);b.crate(at,13.4,18.4,top+2.85,top+3.9,s*8.7-.06,s*8.7+.06,WOOD);for(const f of [13.6,18])b.beam(P(f,top,s*8.3),P(f,top+5.3,s*8.3),.09,WHITE,4)}b.crate(at,18.5,18.6,top+5.45,top+6.5,-7.7,7.7,WOOD)
 // Masts with yards and stays.
 for(const [f,h,l,ink] of [[-17,27,9,WHITE],[19.6,22,0,WHITE]]){b.beam(P(f,top),P(f-h*.05,top+h),.3,ink,6,.1);if(l){b.beam(P(f,top+8),P(f-.4,top+14),.32,BLACK,6);b.beam(P(f-.3,top+4),P(f-15,top+5),.16,BUFF,5)}for(const s of [1,-1])for(const g of [-1.6,1.6])b.beam(P(f+g,top,s*6.5),P(f-h*.036,top+h*.72),.035,0x2a2c2d,3);b.beam(P(f-h*.04,top+h*.8,-2.2),P(f-h*.04,top+h*.8,2.2),.07,ink,4)}
 b.beam(P(-18.3,top+26.6),P(18.5,top+21.6),.025,0x2a2c2d,3);b.beam(P(18.5,top+21.6),P(36,top+1.9),.03,0x2a2c2d,3);b.beam(P(-18.3,top+26.6),P(-35,top+1),.03,0x2a2c2d,3)
 // White boats on davits, winches, the rail, and the flag at the stern.
 for(const s of [1,-1]){const q=(d,r=0)=>at(-11.6+d,s*6.1+r);b.hull(q,7.4,2.1,top+3.3,1,WHITE,{bow:.4,stern:.35,sheer:.2,n:8,back:.15,deck:0xcfc9b8});for(const d of [-2.6,2.6]){b.beam(P(-11.6+d,top+2.5,s*5),P(-11.6+d,top+5.6,s*5.3),.08,WHITE,4);b.beam(P(-11.6+d,top+5.6,s*5.3),P(-11.6+d,top+5.7,s*6.5),.08,WHITE,4)}}
 for(const f of [25.5,-24])b.crate(at,f-1,f+1,top+.2,top+1.4,-1.6,1.6,0x3a3f42);for(const [f,r] of [[22.5,2.6],[22.5,-2.6],[-20,2.4],[-20,-2.4]])b.post(...at(f,r),[[top,.28],[top+1.6,.28],[top+1.9,.5],[top+2.2,.35]],CREAM,7)
 for(const s of [1,-1]){const w=f=>f>5?9.1*(1-((f-5)/34)**2.2)-.25:f<-14?1.2+8*Math.max(0,1-((-14-f)/24)**2.2):9.1-.2,h=f=>top+.2+(f>5?1.7*((f-5)/32)**2:0);let was=null;for(let f=-34;f<=34;f+=3.4){const p=[P(f,h(f),s*w(f)),P(f,h(f)+1.05,s*w(f))];b.beam(...p,.04,WHITE,3);if(was){b.beam(was,p[1],.035,WHITE,3)}was=p[1]}}
 b.flag(at,-36,top+.2,4.2,2.6)
}
export function seaplanes(scene){
 if(!near(1050,2150,620))return
 felled((x,y)=>x>900&&x<1102&&y>2166&&y<2236)
 const sea=.75,quay=2.05,b=new Shore(0,61),g=new Shore(0,62);g.rise=0
 icebreaker(b,1060,2238.3,0,sea)
 // An old minesweeper beside the long breakwater, and four ships that have been hauled out.
 const mole=facing(1128.4,2349,1.55);b.cutter(mole,53,sea+.2,0xb3bcbf)
 for(const [x,y,x1,y1,ink,foot] of [[906,2197,939.5,2216.5,0xb9c1c4,0x4a4c4e],[939,2195,970.5,2209.5,0xa9b2b6,0x5b3c36],[994,2189.5,1015.5,2199.2,0xe2e3df,0x7d3a30],[1102.5,2195.5,1115.5,2181,0x9fb2aa,0x7d3a30]]){const L=Math.hypot(x1-x,y1-y),at=facing((x+x1)/2,(y+y1)/2,Math.atan2(y1-y,x1-x)),z=height((x+x1)/2,(y+y1)/2)+.12;b.cutter(at,L,z+.9,ink,{foot:L*.035,footInk:foot});b.trestles(at,L,z,1.3)}
 // The marina: three piers with sailing boats from the breakwater, three shorter ones from the quay.
 const some=l=>lite?l.filter((_,i)=>i%2===0):l,z=sea+.65
 const pier=(y,x0,x1,head,north,south)=>{b.jetty([x1,y],[x0,y],2.2,z,some([...north.map(([x,L,k])=>[x1-x,1,L,k]),...south.map(([x,L,k])=>[x1-x,-1,L,k])]));b.jetty([x0,y-head[0]],[x0,y+head[1]],2.6,z+.02)}
 pier(2367.5,1038,1111,[9,18],[[1043,12],[1050,10,'m'],[1057,11],[1064,9],[1072,13],[1087,10],[1097,8,'m']],[[1057,10],[1071,11],[1076,10],[1080,9],[1085,10],[1090,11],[1098,8]])
 pier(2321.5,1039,1110,[9,15],[[1044,11],[1049,11],[1056,9],[1061,8,'m'],[1064,8],[1068,8],[1072,9],[1083,8],[1094,9],[1098,9]],[[1056,9],[1059,9],[1067,9],[1071,9],[1075,9],[1078,8,'m'],[1086,8],[1090,8],[1094,8],[1101,10]])
 pier(2281,1036.5,1108,[16,14],[[1040,10],[1047,9],[1051,8],[1054,8,'m'],[1058,8],[1069,8],[1073,7,'m'],[1076,8],[1088,7],[1091,7],[1096,8,'m']],[[1050,8],[1054,8],[1065,8],[1069,9],[1073,8,'m'],[1076,8],[1080,8],[1084,8],[1091,8]])
 for(const [x,y0,y1,l] of [[953.5,2245,2283.5,[[959,2273,15],[957,2252,10,'m']]],[981.5,2243,2282,[[976.5,2271,16,'m'],[986,2253,12]]],[1010.5,2242,2279.5,[[1005.6,2271,18]]]]){b.jetty([x,y0],[x,y1],3.4,z+.1);b.jetty([x,2232.5],[x,y0],1.6,z+.45);l.forEach(([u,v,L,k],i)=>{const q=facing(u,v,Math.PI/2+(i%2?.02:Math.PI));k?b.launch(q,L,sea,[0x2a3b58,0xf1f1ec][i%2]):b.yacht(q,L,sea,[0xf2f2ee,0x3a2a22][i%2],0x2b4a6e)})}
 for(const [x,y,L,k] of [[1108,2391,14,'m'],[1107.4,2334,15],[1106,2304,13,'m'],[1033,2374,12],[1034.6,2326,12],[1031.6,2272,13]]){const q=facing(x,y,Math.PI/2);k?b.launch(q,L,sea,0x33506e):b.yacht(q,L,sea,0xf0efe9,0x36566f)}
 b.cutter(facing(946.6,2265.5,-Math.PI/2),34,sea,0xe6e8e6)
 // An old portal crane on the quay, painted yellow, with its jib turned inland.
 {const at=facing(1024,2226,Math.PI/2),q=height(1024,2226)+.1,Y=0xc7a23c,P=(f,h,r=0)=>{const [e,n]=at(f,r);return [e,h,n]};for(const f of [-4.4,4.4])for(const r of [-3.4,3.4])b.beam(P(f,q,r),P(f*.55,q+7,r*.62),.3,Y,4);b.crate(at,-3.4,3.4,q+7,q+7.6,-2.8,2.8,Y);b.post(...at(0),[[q+7.6,1.5],[q+8.6,1.5]],shade(Y,.7),10);b.crate(at,-2.6,3.4,q+8.6,q+12,-1.7,1.7,Y);b.crate(at,-3,-2.5,q+9.6,q+11.4,-1.2,1.2,0xcfd6d6,'klaas',2.4,1.8)
  const A=[-2.4,q+10],B=[-18.5,q+27];for(const r of [-.8,.8]){b.beam(P(A[0],A[1],r),P(B[0],B[1],r*.3),.13,Y,4);b.beam(P(A[0]+1.6,A[1]+2,r),P(B[0]+.6,B[1]+.7,r*.3),.1,Y,4);for(let i=0;i<12;i++){const m=(t,u)=>P(A[0]+(B[0]-A[0])*t+(u?1.6-t:0),A[1]+(B[1]-A[1])*t+(u?2-t*1.3:0),r*(1-t*.7));b.beam(m(i/12,i%2),m((i+1)/12,1-i%2),.05,Y,3)}}b.beam(P(1,q+12),P(1.5,q+17),.16,Y,4);b.beam(P(1.5,q+17),P(B[0]+.6,B[1]+.7),.04,0x2c2f31,3);b.beam(P(B[0],B[1]),P(B[0],q+11),.03,0x2c2f31,3)}
 // The yard: rings of dark and light paving round a middle point, cut off by the quay and the hangar.
 {const c=[1051,2179.5],N=lite?28:44,out=([x,y])=>[Math.min(1101,Math.max(905,x)),Math.min(2211,Math.max(2164.5,y))];for(const [r0,r1,ink] of [[0,12,0x8e8d89],[12,24,0xcfc5b4],[24,36,0x8e8d89],[36,49,0xcfc5b4],[49,58,0x8e8d89],[58,67,0xcfc5b4],[67,76,0x8e8d89],[76,85,0xcfc5b4],[85,94,0x8e8d89],[94,103,0xcfc5b4],[103,112,0x8e8d89],[112,121,0xcfc5b4],[121,130,0x8e8d89],[130,139,0xcfc5b4]])for(let i=0;i<N;i++){const p=(r,k)=>out([c[0]+Math.cos(k/N*6.2832)*r,c[1]+Math.sin(k/N*6.2832)*r]),q=[p(r0,i),p(r1,i),p(r1,i+1),p(r0,i+1)],area=Math.abs(q.reduce((s,a,j)=>s+a[0]*q[(j+1)%4][1]-q[(j+1)%4][0]*a[1],0));if(area>.5)g.face(q.map(([x,y])=>[x,.17,y]),0,ink)}}
 g.sheet([900,.16,2212],[1106,.16,2212],[1106,.16,2229.5],[900,.16,2234],'plaat',0xe6e1d6,9)
 // Bollards, lamps, flags before the hangar and people about.
 for(let x=915;x<1104;x+=17)b.post(x,2230.6-(x<1000?(1000-x)*.03-1:0),[[quay,.22],[quay+.35,.2],[quay+.4,.34],[quay+.55,.3]],0xd8b32e,7);for(let y=2240;y<2390;y+=18)b.post(1107+(y-2240)*.03,y,[[1.7,.22],[2.2,.2],[2.25,.34],[2.4,.3]],0xd8b32e,7)
 for(const [x,y] of [[1014.5,2190],[1077,2187],[1005,2216],[1092,2216],[960,2220]])b.lantern(x,y,height(x,y),16);for(let i=0;i<5;i++){const at=facing(1032+i*4,2167.5,.3);b.beam([1032+i*4,2.4,2167.5],[1032+i*4,11,2167.5],.06,0xe8e8e4,5);if(i===2)b.flag((f,r)=>at(f,r),0,8.4,2.4,2.2);else b.face([[1032+i*4,8.9,2167.5],[1033.9+i*4,8.7,2168.2],[1033.9+i*4,10,2168.2],[1032+i*4,10.6,2167.5]],0,[0x2b5f8f,0xe2b53a,0,0x2b5f8f,0xe2b53a][i])}
 b.jetty([1050,2229.2],[1050,2232.6],1.2,quay+2.6)
 const folk=[[1043,2190,0],[1044.2,2190.6,3],[1062,2222,1.6],[1063,2222.4,1.4],[1061.4,2223.4,1],[1020,2205,2],[1072,2200,-1],[1082,2176,.4],[1083,2176.8,.2],[1008,2222,1.5],[985,2224,1.6],[1036,2171,1.2],[1037.2,2171,1.9],[1038,2172.2,-2],[1096,2226,.8],[1110,2262,1.6],[1110.6,2300,1.5]];for(const [i,[x,y,a]] of (lite?folk.slice(0,8):folk).entries())b.person(x,y,height(x,y)+.17,a,i)
 b.done(scene,900);g.done(scene,600,false)
}
