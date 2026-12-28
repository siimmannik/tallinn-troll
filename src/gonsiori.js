// Gonsiori tänav below the gallery between Viru keskus and Kaubamaja, as plain numbers: the refuge between the two
// carriageways and, in it, the way down for buses to the terminal. The map of the town has one wide street there.
// Outlines are from OpenStreetMap and the aerial photograph, heights and columns from a photograph. Drawn in viru.js.
// The corners of the gallery: by Kaubamaja in the west and in the east, by Viru keskus in the east and in the west.
export const gallery=[[2061.4,262.8],[2091.6,264.6],[2089,299.1],[2059,296.7]]
// A place below the gallery: `u` from its west face to the east one, `v` from Kaubamaja to Viru keskus, 0 to 1.
export const under=(u,v)=>{const [A,B,C,D]=gallery,m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];return m(m(A,B,u),m(D,C,u),v)}
// The two edges of the way down, from the crossing to where it is lost in the dark, and how deep it is by `t` (0 to 1).
export const mouth=[[2107.9,280.75],[2108,285.35]],LOW=.428,HIGH=.568,FAR=.3
const edge=k=>[mouth[k],under(1,k?HIGH:LOW),under(FAR,k?HIGH:LOW)]
export const south=edge(0),north=edge(1)
export const slope=.092,depth=x=>-Math.max(0,mouth[0][0]-x)*slope
// The refuge: the street's edge all round, then back along both edges of the way down.
const west=[[2060,283.1],[2050,282.4],[2040.6,281.9],[2039.2,281],[2039,279.6],[2039.7,278.1],[2041.4,277.1],[2050,276.3],[2061,276.5]]
const refuge=[...west,[2091,278.1],[2104,279.2],[2107.3,279.7],[2107.9,280.2],...south,...[...north].reverse(),[2107.9,285.9],[2107.3,286.3],[2104,286.2],[2091,285.2]]
const ring=refuge.flat(),hole=refuge.filter(p=>!south.slice(1).includes(p)&&!north.slice(1).includes(p)).flat()
export const pit=[...south,...[...north].reverse()].flat()
const inside=(p,x,y)=>{let on=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on}
// Puts the refuge into the plan of a town whose streets reach here; says whether it did.
export let dug=false
export function dig(city){
 // The outline of Viru keskus has the gallery in it. Till the photographed walls are there a plain house stands on that outline,
 // and it would shut the street: the outline ends at the pavement instead.
 const less=p=>p.filter((_,i)=>{const k=i-i%2;return !(k+1<p.length&&p[k]>2050&&p[k]<2093&&p[k+1]>255&&p[k+1]<290)})
 city.distant=(city.distant||[]).map(p=>inside(p.slice(0,-1),2075,281)?less(p):p);for(const h of city.houses||[])if(inside(h.p,2075,281))h.p=less(h.p)
 const S=city.cell,c=city.cells.find(c=>c.i===Math.floor(2075/S)&&c.j===Math.floor(281/S)),street=l=>l.find(p=>inside(p[0],2075,281)&&!p.slice(1).some(r=>inside(r,2075,281))),a=c&&street(c.asphalt);dug=!!a;if(!a)return
 a.push(hole);c.walk.push([ring]);street(city.kerbs)?.push(ring)
}
// What stops a vehicle: the pit behind its mouth, and the stairs in the refuge. The refuge itself is only a kerb.
const stairs=[2060.7,276.9,2060.2,282.5,2051.3,281.9,2051.6,276.3]
export const stops=()=>dug?[pit,stairs]:[]
