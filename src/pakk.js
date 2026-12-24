// A sheet of photographs is shared by lines, and often only a few of its houses are wanted. Then
// just their pieces are cut out of it and laid close together on a smaller picture, point for
// point: the walls look the same, and the graphics card holds nothing that is never seen.
const EDGE=4,GRAIN=4
// `uv`: places in the picture, 0…65535, three corners to a triangle; `w` and `h` the size of the
// picture. Gives {w,h,cuts:[from x, from y, wide, high, to x, to y, …]} and moves `uv` onto the
// new picture, or null when that would save too little.
export function lay(uv,w,h){
 const n=uv.length>>1,edge=Math.max(2,Math.round(EDGE*w/2048));let shown=0
 for(let i=0;i<n;i+=3){const a=i*2;shown+=Math.abs((uv[a+2]-uv[a])*(uv[a+5]-uv[a+1])-(uv[a+4]-uv[a])*(uv[a+3]-uv[a+1]))}
 if(!n||shown/2/65535/65535>.62)return null
 // Triangles that share a corner of the picture belong to one piece.
 let size=16;while(size<n*2)size*=2
 const slot=new Int32Array(size).fill(-1),first=new Int32Array(n),up=new Int32Array(n)
 for(let i=0;i<n;i++){
  const x=uv[i*2],y=uv[i*2+1];let k=(Math.imul(x*65536+y|0,0x9e3779b1)>>>7)&size-1
  while(slot[k]>=0&&(uv[slot[k]*2]!==x||uv[slot[k]*2+1]!==y))k=k+1&size-1
  if(slot[k]<0)slot[k]=i;first[i]=slot[k];up[i]=i
 }
 const top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
 for(let i=0;i<n;i+=3){const a=top(first[i]);up[top(first[i+1])]=a;up[top(first[i+2])]=top(a)}
 const piece=new Int32Array(n).fill(-1),of=new Int32Array(n),box=[];let pieces=0
 for(let i=0;i<n;i++){
  const r=top(first[i]),x=uv[i*2]/65535*w,y=uv[i*2+1]/65535*h;let p=piece[r];if(p<0){p=piece[r]=pieces++;box.push(x,y,x,y)}
  of[i]=p;p*=4;if(x<box[p])box[p]=x;if(y<box[p+1])box[p+1]=y;if(x>box[p+2])box[p+2]=x;if(y>box[p+3])box[p+3]=y
 }
 // Each piece takes its surroundings along, so that nothing strange shows at its edges. Sizes and
 // places are whole fours, and the same plan serves a picture of half the size too.
 const cuts=new Uint16Array(pieces*6),order=[];let widest=0,area=0
 for(let p=0;p<pieces;p++){
  const x=Math.max(0,Math.floor(box[p*4])-edge),y=Math.max(0,Math.floor(box[p*4+1])-edge),a=Math.min(w-x,Math.ceil((Math.ceil(box[p*4+2])+edge-x)/GRAIN)*GRAIN),b=Math.min(h-y,Math.ceil((Math.ceil(box[p*4+3])+edge-y)/GRAIN)*GRAIN)
  cuts.set([x,y,a,b],p*6);order.push(p);widest=Math.max(widest,a);area+=a*b
 }
 if(area>.8*w*h)return null
 order.sort((p,q)=>cuts[q*6+3]-cuts[p*6+3]||cuts[q*6+2]-cuts[p*6+2])
 // In rows, the tall ones first, on the width that wastes least.
 const four=v=>Math.ceil(v/GRAIN)*GRAIN,rows=(W,put)=>{let x=0,y=0,high=0;for(const p of order){const a=four(cuts[p*6+2]),b=four(cuts[p*6+3]);if(x+a>W){y+=high;x=high=0}if(put){cuts[p*6+4]=x;cuts[p*6+5]=y}x+=a;high=Math.max(high,b)}return y+high}
 let best=null;for(let W=w;W>=128&&W>=widest;W/=2){const H=Math.ceil(rows(W)/32)*32;if(H<=Math.max(w,h)&&(!best||W*H<best[0]*best[1]))best=[W,H]}
 if(!best||best[0]*best[1]>.8*w*h)return null
 const [W,H]=best;rows(W,true)
 for(let i=0;i<n;i++){const p=of[i]*6;uv[i*2]=Math.round((uv[i*2]/65535*w-cuts[p]+cuts[p+4])/W*65535);uv[i*2+1]=Math.round((uv[i*2+1]/65535*h-cuts[p+1]+cuts[p+5])/H*65535)}
 return {w:W,h:H,cuts}
}
// Bytes on the graphics card, the smaller and smaller copies for the distance included.
export const weight=(w,h)=>w*h*16/3
