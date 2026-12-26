# Viib liini majad ühisesse hoidlasse: python tools/ruudud.py 5 [veel liine]
# Enne: majad.py, peatused.py ja korgus.py, mis teevad liini oma paki kausta andmed/linnad/majad5 (seda hoidlasse ei panda).
# Hoidla on public/majad: a<n>.webp on leht majapilte ja a<n>.bin selle seinad ja katused, liin<number>.json ütleb, mis lehti liin
# kasutab ja mis tükid neist on tema omad. Iga maja on hoidlas üks kord. Uus liin saab juba olemas oleva maja teistelt liinidelt,
# ainult uued või teravamad pildid lisanduvad. Olemasolevat lehte ega teise liini faili see kunagi ei muuda.
# Leht, millest suur osa on uus, läheb hoidlasse täpselt samade baitidena; ülejäänud uued tükid pakitakse koha ja neid kasutavate liinide kaupa.
# Kui paki (majad.py) muudad ja uuesti viid, jäävad vanad tükid hoidlasse alles: siis võta enne git-iga tagasi eelmise viimise failid.
import gzip,json,math,os,struct,sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import ALAD
STORE=os.path.join(ROOT,'public','majad');OWN=os.path.join(ROOT,'andmed','linnad')
SPAN=400;GOOD=.85;LEAN=.65;REPACK=.1;LOAD=1. # teravus parimast; uuesti pakkimise ja ühe liini laadimise hind lehe baitide suhtes
HIGH=(64,128,256,512,768,1024,1280,1536,1792,2048);AWAY=1e6
# ---- lugemine
def columns(b,n,k):
    a=np.frombuffer(b,'u1',n*k*2).reshape(k,2,n).astype(int);return np.cumsum(a[:,0]+a[:,1]*256,1)%65536
def pour(v):
    d=np.diff(v.astype(int),axis=1,prepend=0)%65536;return np.stack([d&255,d>>8],1).astype('u1').tobytes()
def sheet_read(f):
    """Ühe lehe kujud: tipud (kolmnurk, nurk, xyz), pildi kohad 0..65535 ja maapinna kõrgus 5 cm sammuga."""
    b=gzip.decompress(open(f,'rb').read());n,x,y,q=struct.unpack('<Iiii',b[:16]);v=columns(b[16:],n,5);h=columns(b[16+n*10:],n//3,1)[0]
    return v.T.reshape(-1,3,5),np.array([x/1000,y/1000,-1.]),q/1000,h
def sheet_write(f,V,o,q,h):
    n=len(V)*3;b=struct.pack('<Iiii',n,round(o[0]*1000),round(o[1]*1000),round(q*1000))+pour(V.reshape(-1,5).T)+pour(h[None]);open(f,'wb').write(gzip.compress(b,9,mtime=0))
def line_read(no,store=STORE):
    """Liini majad nii, nagu mäng neid näeb: tipud meetrites, maapinna kõrgus ja lehe number iga kolmnurga kohta."""
    L=json.load(open(os.path.join(store,'liin%s.json'%no),encoding='utf8'));P=[];H=[];S=[]
    for i,runs,_ in L['sheets']:
        V,o,q,h=sheet_read(os.path.join(store,'a%d.bin'%i));k=shown(runs,len(V));P.append(V[k][:,:,:3]*q+o);H.append(h[k]);S.append(np.full(k.sum(),i))
    return L,np.concatenate(P),np.concatenate(H),np.concatenate(S)
def shown(runs,n):
    k=np.zeros(n,bool);a=0
    if not runs:k[:]=True
    for j,l in enumerate(runs or []):
        if j%2:k[a:a+l]=True
        a+=l
    return k
def runs_of(k):
    if k.all():return 0
    c=np.concatenate([[0],np.nonzero(np.diff(k.astype(int)))[0]+1,[len(k)]]);r=np.diff(c).tolist();r=([0] if k[0] else [])+r
    return r if len(r)%2==0 else r[:-1]
def town_read(no,d):
    """majad.py pakk: sama kuju, lisaks lõigu number (`at`) ja kas tükk on näha."""
    M=json.load(open(os.path.join(d,'majad.json')));o=np.array(M['origin'],float);q=M['step'];raw=gzip.decompress(open(os.path.join(d,'majad.bin'),'rb').read())
    b=np.frombuffer(gzip.decompress(open(os.path.join(d,'korgus.bin'),'rb').read()),'u1').astype(int);n=int(b[0]|b[1]<<8|b[2]<<16);b=b[4:];floor=np.repeat(b[2*n:3*n]|b[3*n:4*n]<<8,b[:n]|b[n:2*n]<<8);out=[];f=0
    def one(k,n,raw,at,h,a,skip):
        V=np.concatenate([np.frombuffer(raw,'<u2',n*3,at).reshape(-1,3,3),np.frombuffer(raw,'<u2',n*2,at+n*6).reshape(-1,3,2)],2).astype(int);s=np.ones(len(V),bool);s[skip]=False;out.append(dict(town=no,file=os.path.join(d,'a%d.webp'%k),V=V,o=o,q=q,h=h,at=a,on=s))
    at=0
    for k,n in enumerate(M['counts']):one(k,n,raw,at,floor[f:f+n//3],M['at'][k],M.get('skip',{}).get(str(k),[]));f+=n//3;at+=n*10
    if 'more' in M:
        m=M['more'];raw=gzip.decompress(open(os.path.join(d,'lisa.bin'),'rb').read());tot=sum(m['counts']);kin=np.frombuffer(raw,'<u4',tot//3,tot*10);at=0
        for j,n in enumerate(m['counts']):one(len(M['counts'])+j,n,raw,at,floor[kin[at//30:(at+n*10)//30]],m['at'][j],[]);at+=n*10
    return M,out
# ---- võrdlemine
def gather(sheets):
    P=np.concatenate([s['V'][:,:,:3]*s['q']+s['o'] for s in sheets]);H=np.concatenate([s['h'] for s in sheets]);own=np.concatenate([np.full(len(s['V']),i) for i,s in enumerate(sheets)])
    UV=np.concatenate([s['V'][:,:,3:]/65535*s['size'] for s in sheets]);on=np.concatenate([s['on'] for s in sheets]);wa=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)/2
    a,b=UV[:,1]-UV[:,0],UV[:,2]-UV[:,0];pa=np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0])/2;return P,H,own,UV,on&(wa>1e-4),pa,np.sqrt(pa/np.maximum(wa,1e-6))
key=lambda P,z:np.concatenate([P[:,:,:2].reshape(-1,6),P[:,1:,2]-P[:,:1,2],z.mean(1)[:,None]*.2],1)
def classes(P,H,live,group):
    """Sama kolmnurk eri liinide pakis saab sama numbri: nurgad kuni 0,3 m, kõrgus kuni 1,5 m lahus."""
    K=key(P,H[:,None]/20+P[:,:,2]);A=[];B=[];g=sorted(set(group.tolist()));T={i:np.nonzero((group==i)&live)[0] for i in g};tree={i:cKDTree(K[T[i]]) for i in g if len(T[i])}
    for n,i in enumerate(g):
        if i not in tree:continue
        p=tree[i].query_pairs(.12,output_type='ndarray');A.append(T[i][p[:,0]]);B.append(T[i][p[:,1]])
        for j in g[n+1:]:
            if j not in tree:continue
            d,k=tree[i].query(K[T[j]],distance_upper_bound=.36);m=np.isfinite(d);A.append(T[i][k[m]]);B.append(T[j][m])
    A=np.concatenate(A);B=np.concatenate(B);return connected_components(coo_matrix((np.ones(len(A)),(A,B)),shape=(len(P),)*2),directed=False)[1]
def level(P,H,C,live,group):
    """Eri liinide pakkides on sama maja vahel eri kõrgusel (kuni 2 m). Maja tükid võivad nüüd tulla mitmest pakist, seega saab iga maja ühe
    kõrguse: hoidlas olemasoleva või selle liini oma, kellel on majast kõige rohkem tükke. Tagastab iga kolmnurga maapinna kõrguse."""
    j=np.nonzero(live)[0];z=H/20+P[:,:,2].mean(1);n=C.max()+1
    X=np.round(P[j][:,:,:2].reshape(-1,2)*20).astype(np.int64);k=(np.repeat(group[j],3).astype(np.int64)<<50)+((X[:,0]+2**20)<<24)+X[:,1]+2**20;_,k=np.unique(k,return_inverse=True);k=k.reshape(-1);m=k.max()+1
    house=connected_components(coo_matrix((np.ones(len(k)),(np.repeat(C[j],3),n+k)),shape=(n+m,)*2),directed=False)[1][C];G=group.max()+1
    count=np.zeros((house.max()+1,G));np.add.at(count,(house[j],group[j]),1);count[:,0]*=1e6;lead=count.argmax(1);zed=np.full(n,np.nan);q=j[group[j]==lead[house[j]]];zed[C[q]]=z[q]
    move=zed[C]-z;order=j[np.lexsort((move[j],group[j],house[j]))];order=order[~np.isnan(move[order])];key_=house[order]*G+group[order];u,a,c=np.unique(key_,return_index=True,return_counts=True);mid=np.zeros((house.max()+1)*G);mid[u]=move[order[a+c//2]]
    move=np.where(np.isnan(move),mid[house*G+group],move);move[~live]=0;print('majade kõrgus ühtlustatud, üle 0,3 m nihkus tükke',int((np.abs(move[j])>.3).sum()));return np.maximum(0,np.round(H+move*20)).astype(int)
def choose(cl,cost,size,aud,n):
    """Mis lehed jäävad nii, nagu nad on, ja millise osa neist kasutada. Leht maksab oma baidid ja veel korra iga liini kohta, kes ta
    laadima peab; uuesti pakitud tükk maksab natuke rohkem, sest hoidla kasvab. Harva osa, mille pärast veel üks liin lehte laadiks, jääb välja."""
    sets,sig=np.unique(aud,return_inverse=True);sig=sig.reshape(-1);tri=[int(a) for a in sets];Q=sorted({a|b for a in tri for b in tri});pop=np.array([bin(a).count('1') for a in tri]);wide=np.array([bin(q).count('1') for q in Q]);sub=np.array([[(a&~q)==0 for a in tri] for q in Q])
    v=(1+REPACK+LOAD*pop[sig])*cost;cov=np.zeros(n,int);keep={};rng=np.random.default_rng(1)
    for _ in range(20):
        ch=0
        for i in rng.permutation(len(cl)):
            if i in keep:cov[keep[i]]-=1
            c=cl[i][cov[cl[i]]==0];g=sub@np.bincount(sig[c],v[c],len(tri))-size[i]*(1+LOAD*wide);q=int(g.argmax())
            if g[q]>0:
                c=c[sub[q][sig[c]]];cov[c]+=1;ch+=i not in keep;keep[i]=c
            elif i in keep:del keep[i];ch+=1
        if not ch:break
    return keep
def rooms(charts):
    """Jagab uuesti pakitavad tükid lehtedeks: lähestikku ja samade liinide omad kokku, nii et ükski liin ei laadi palju üleliigset."""
    S=2048*2048;step=lambda a:next(h for h in HIGH if h*2048>=a/.92) if a<.92*S else 2048*a/.92/S;G={}
    for c in charts:G.setdefault((c['aud'],*np.floor(c['at']/400).astype(int).tolist()),[]).append(c)
    def group(l):
        A=np.array([c['at'] for c in l]);q=0
        for c in l:q|=c['aud']
        return dict(l=l,q=q,box=[*A.min(0),*A.max(0)],a=sum((c['im'].size[0]+4)*(c['im'].size[1]+4) for c in l))
    def price(q,box,a):return bin(q).count('1')*(step(a)*2048+4e5)*(950+max(box[2]-box[0],box[3]-box[1]))
    G=[group(l) for _,l in sorted(G.items())]
    for g in G:g['p']=price(g['q'],g['box'],g['a'])
    def both(a,b):box=[min(a['box'][0],b['box'][0]),min(a['box'][1],b['box'][1]),max(a['box'][2],b['box'][2]),max(a['box'][3],b['box'][3])];return a['p']+b['p']-price(a['q']|b['q'],box,a['a']+b['a'])
    close=lambda a,b:max(a['box'][0]-b['box'][2],b['box'][0]-a['box'][2],a['box'][1]-b['box'][3],b['box'][1]-a['box'][3])<500
    W={(i,j):both(G[i],G[j]) for i in range(len(G)) for j in range(i) if close(G[i],G[j])}
    while W:
        (i,j),w=max(W.items(),key=lambda e:e[1])
        if w<=0:break
        g=group(G[i]['l']+G[j]['l']);g['p']=price(g['q'],g['box'],g['a']);G[i]=G[j]=None;G.append(g);W={k:v for k,v in W.items() if G[k[0]] and G[k[1]]};W.update({(len(G)-1,k):both(g,G[k]) for k in range(len(G)-1) if G[k] and close(g,G[k])})
    todo=[g['l'] for g in G if g];out=[]
    while todo:
        l=todo.pop();g=group(l)
        if g['a']<.92*S or len(l)<2:out.append(l);continue
        k=0 if g['box'][2]-g['box'][0]>g['box'][3]-g['box'][1] else 1;l.sort(key=lambda c:c['at'][k]);w=np.cumsum([c['im'].size[0]*c['im'].size[1] for c in l]);m=int(np.searchsorted(w,w[-1]/2))+1;todo+=[l[:m],l[m:]]
    return out
class Source:
    """Lähtefotod (majad_lae.py). Tükk tehakse uuesti lähtefotost, mitte juba kokku pakitud lehest, nii ei lähe ta teist korda uduseks."""
    def __init__(s,towns):
        from pyproj import Transformer
        SRC=os.path.join(ROOT,'andmed','majad');back=Transformer.from_crs(3301,4326,always_xy=True);seen={};s.im={}
        for no in towns:
            for n in json.load(open(os.path.join(SRC,'lehed2%s.json'%('' if no=='81' else '_'+no)))):seen[n['mesh']['geometry']['resource']]=n
        K=[];s.uv=[];s.reg=[];s.tex=[];s.name=[]
        for r,n in seen.items():
            m=n['mesh'];t=os.path.join(SRC,'t2_%d.jpg'%m['material']['resource']) if 'resource' in m.get('material',{}) else None
            if not t or open(t,'rb').read(2)!=b'\xff\xd8':continue
            g=open(os.path.join(SRC,'g2_%d.bin'%r),'rb').read();V,F=struct.unpack('<II',g[:8]);pos=np.frombuffer(g,'<f4',V*3,8).reshape(-1,3).astype(float)+np.array(n['obb']['center']);uv=np.frombuffer(g,'<f4',V*2,8+V*24).reshape(-1,2).astype(float);reg=np.frombuffer(g,'<u2',V*4,8+V*36).reshape(-1,4)/65535. if m['geometry']['definition']==1 else np.tile([0,0,1,1.],(V,1))
            lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400,pos[:,2]],1).reshape(-1,3,3);K.append(key(P,P[:,:,2]));s.uv.append(uv.reshape(-1,3,2));s.reg.append(reg.reshape(-1,3,4)[:,0]);s.tex.append(np.full(V//3,len(s.name)));s.name.append(t)
        s.K=np.concatenate(K);s.uv=np.concatenate(s.uv);s.reg=np.concatenate(s.reg);s.tex=np.concatenate(s.tex);s.tree=cKDTree(s.K);s.good=s.bad=0
    def cut(s,P,z,W,H,seen,wall):
        """Pilt suuruses W x H; None, kui lähtefoto ei klapi lehel olevaga."""
        d,j=s.tree.query(key(P,z),distance_upper_bound=.6);k=np.isfinite(d)
        if k.sum()<.5*len(k):return None
        t=np.bincount(s.tex[j[k]]).argmax();j=j[k][s.tex[j[k]]==t];u=s.uv[j].copy();r=s.reg[j[0]];u-=np.floor(u.reshape(-1,2).min(0)+1e-4);lo,hi=u.reshape(-1,2).min(0),np.minimum(u.reshape(-1,2).max(0),1.)
        if hi[0]-lo[0]<1e-5 or hi[1]-lo[1]<1e-5:hi=np.maximum(hi,lo+1e-3)
        if t not in s.im:
            if len(s.im)>60:s.im.clear()
            s.im[t]=Image.open(s.name[t]).convert('RGB')
        I=s.im[t];w,h=I.size;x0,x1=[(r[0]+(r[2]-r[0])*v[0])*w for v in(lo,hi)];y0,y1=[(r[1]+(r[3]-r[1])*v[1])*h for v in(lo,hi)]
        a=np.asarray(I.resize((W,H),Image.LANCZOS if W<x1-x0 else Image.BICUBIC,(max(0,x0),max(0,y0),min(w,max(x1,x0+1)),min(h,max(y1,y0+1))))).astype(float)
        if wall:a=a*min(1.7,max(.9,104/max(a.mean(),1)));a=np.where(a>200,200+(a-200)*.45,a)
        return Image.fromarray(np.clip(a,0,255).astype('u1')) if np.sqrt(((a-seen)**2).mean())<max(9,.45*seen.std()) else None
def islands(R):
    """Pildi tükid, mis kokku ei puutu (vahe lehel on vähemalt neli täppi)."""
    n=len(R);o=np.argsort(R[:,0]);A=[];B=[]
    for a in range(n):
        i=o[a];later=o[a+1:a+1+np.searchsorted(R[o[a+1:],0],R[i,2]+1.5)];k=later[(R[later,1]<=R[i,3]+1.5)&(R[later,3]>=R[i,1]-1.5)];A+=[i]*len(k);B+=k.tolist()
    return connected_components(coo_matrix((np.ones(len(A)),(A,B)),shape=(n,n)),directed=False)[1]
def pack(charts,S=2048):
    """Tükid lehele: iga järgmine kõige madalamale kohale, kuhu ta mahub (kõrgemad enne)."""
    charts.sort(key=lambda c:(-c['im'].size[1],-c['im'].size[0]));pages=[]
    for c in charts:
        w,h=[v+4 for v in c['im'].size]
        for p in pages+[None]:
            if p is None:p=dict(top=[(0,0,S)],y=0,charts=[],im=Image.new('RGB',(S,S),(150,148,142)));pages.append(p)
            top=p['top'];spot=None
            for i,(x,_,_) in enumerate(top):
                if x+w>S:break
                y=0;j=i;waste=0
                while j<len(top) and top[j][0]<x+w:y=max(y,top[j][1]);j+=1
                for a,b,l in top[i:j]:waste+=(y-b)*(min(a+l,x+w)-a)
                if y+h<=S and (spot is None or (y+h+waste/w,x)<spot[0]):spot=((y+h+waste/w,x),x,y)
            if spot:break
        _,x,y=spot;new=[]
        for a,b,l in p['top']:
            if a<x:new.append((a,b,min(l,x-a)))
            if a+l>x+w:e=max(a,x+w);new.append((e,b,a+l-e))
        new.append((x,y+h,w));new.sort();top=[]
        for q in new:
            if top and top[-1][1]==q[1]:top[-1]=(top[-1][0],q[1],top[-1][2]+q[2])
            else:top.append(q)
        p['top']=top;p['y']=max(p['y'],y+h);c['x'],c['y']=x+2,y+2;p['im'].paste(c['im'].resize((w,h)),(x,y));p['im'].paste(c['im'],(x+2,y+2));p['charts'].append(c)
    return pages
# Liinil 42 on 1900-1999 ja mis üle jääb, läheb kohtadele 1449-1499 ja 1353-1399. Liinil 40 on numbrid 1600-1699; mis üle jääb, läheb liini 11 järel tühjaks jäänud kohtadele, sest 1700 ja edasi on juba järgmiste liinide omad.
def after(n):
    assert n!=1399,'lehed a1400+ on liini 11 omad'
    return {1699:1413,1999:1449,1499:1353}.get(n,n+1)
def merge(towns,where):
    os.makedirs(STORE,exist_ok=True);have=sorted(int(f[1:-4]) for f in os.listdir(STORE) if f[0]=='a' and f.endswith('.bin'));sheets=[]
    for i in have:V,o,q,h=sheet_read(os.path.join(STORE,'a%d.bin'%i));sheets.append(dict(town='',id=i,file=os.path.join(STORE,'a%d.webp'%i),V=V,o=o,q=q,h=h,at=0,on=np.ones(len(V),bool)))
    first=len(sheets);info={}
    for no in towns:info[no],s=town_read(no,where(no));sheets+=s
    for s in sheets:s['size']=np.array(Image.open(s['file']).size)
    P,H,own,UV,live,pa,dens=gather(sheets);group=np.array([(['']+towns).index(s['town']) for s in sheets])[own];C=classes(P,H,live,group);n=C.max()+1;N=len(sheets);size=np.array([os.path.getsize(s['file']) for s in sheets],float);far=np.array([s['at'] for s in sheets])[own]
    best=np.zeros(n);np.maximum.at(best,C[live],dens[live]);aud=np.zeros(n,int)
    for g in range(1,len(towns)+1):
        for e,m in((0,far<AWAY),(1,far>=AWAY)):aud[np.unique(C[live&(group==g)&m])]|=1<<(2*g+e)
    H0=H;H=level(P,H,C,live,group)
    # Baite pildipunkti kohta oma lehel; tüki hind on selle järgi.
    bpp=size/np.maximum(np.bincount(own[live],pa[live],N),1);o=np.lexsort((-dens*live,C));f=o[np.r_[True,C[o][1:]!=C[o][:-1]]];cost=np.zeros(n);cost[C[f]]=(pa*bpp[own]*live)[f]
    ok=live&(dens>=GOOD*best[C]);home=np.full(n,-1)
    old=ok&(own<first)
    if towns in(['40'],['42'],['44']): # pikk liin riivab paljusid lehti: kui vanast lehest läheks vaja alla LEAN osa, pakitakse need tükid uuesti ja lehte ei laadita
        k=np.nonzero(old&(aud[C]>0))[0];old&=(np.bincount(own[k],pa[k],N)>=LEAN*np.bincount(own[live],pa[live],N))[own]
    k=np.nonzero(old)[0];home[C[k]]=k # mis hoidlas juba on
    if towns in(['T4'],['T2'],['T1'],['T5'],['T6'],['T3']):
        # Liin 4 kohtub paljude varasemate liinidega ja laadiks igaühelt mõne lehe, millest ta ise vajab vähe. Tükk, mis on mitmel lehel, võetakse lehelt,
        # mida niikuinii vaja on; lehed, millest kasutataks kõige väiksem osa, jäävad ära ja nende tükid pakitakse uuesti, kuni laadida jääb MOST baiti.
        MOST=58e6;k=k[aud[C[k]]>0];pair=np.unique(np.stack([C[k],own[k]],1),axis=0);many=np.bincount(pair[:,0],minlength=n);must=np.zeros(N,bool);must[pair[many[pair[:,0]]==1,1]]=True;gain=np.bincount(own[k],pa[k],N)
        rank=must*1e12+gain;o=k[np.argsort(rank[own[k]],kind='stable')];home[C[o]]=o;weigh=size+np.array([os.path.getsize(s['file'][:-5]+'.bin') if i<first else 0 for i,s in enumerate(sheets)])
        h=home[(aud>0)&(home>=0)];use=np.bincount(own[h],pa[h],N);full=np.maximum(np.bincount(own[live],pa[live],N),1);part=use/full;got=np.unique(own[h]);total=weigh[got].sum();print('hoidlast lehti',len(got),'MB',round(total/1e6,1))
        drop=[]
        for i in got[np.argsort(part[got])]:
            if total<=MOST:break
            total-=weigh[i]*(1-part[i]);drop.append(i)
        c=np.unique(C[h[np.isin(own[h],drop)]]);home[c]=-1;print('neist jääb ära',len(drop),'kasutatud osa kuni',round(float(part[drop].max()),2) if drop else 0,'pakitakse uuesti MB',round(float((weigh*part)[drop].sum())/1e6,1))
    need=(aud>0)&(home<0);cl=[np.unique(C[(own==i)&ok]) if i>=first else np.zeros(0,int) for i in range(N)];cl=[c[need[c]] for c in cl];keep=choose(cl,cost,size,aud,n)
    print('kolmnurki',int(live.sum()),'erinevaid',int((aud>0).sum()),'hoidlas olemas',int(((aud>0)&(home>=0)).sum()),'terveid lehti',len(keep),'MB',round(sum(size[i] for i in keep)/1e6,1))
    # Trammiliinide majad käisid hoidlas kaks korda: teisel korral, kui puudunud majad olid alla laaditud, tulid lehed a2500 ja edasi.
    free=max(have)+1 if '44' in towns else max(2500,max(have)+1) if max(have,default=0)>=2400 and towns[0][0]=='T' else 2400 if 'T6' in towns else 2300 if 'T5' in towns else 2200 if 'T1' in towns else 2100 if 'T2' in towns else 1900 if '42' in towns else max(max(have,default=-1)+1,2050 if 'T4' in towns else 2000 if 'T3' in towns else 1600 if '40' in towns else 1700 if '34' in towns else 1800 if '10' in towns else 1500 if '73' in towns else 1400 if '11' in towns else 1100 if '36' in towns else 1300 if '63' in towns else 900 if '16' in towns else 0);fate=np.full(len(P),-1);slot=np.full(len(P),-1);wrote=[]
    for i in range(first):j=np.nonzero(own==i)[0];fate[j]=sheets[i]['id'];slot[j]=np.arange(len(j))
    for i in sorted(keep):
        s=sheets[i];j=np.nonzero((own==i)&ok)[0];j=j[np.isin(C[j],keep[i])];_,u=np.unique(C[j],return_index=True);j=j[np.sort(u)];home[C[j]]=j;at=j-np.nonzero(own==i)[0][0]
        sheet_write(os.path.join(STORE,'a%d.bin'%free),s['V'][at],s['o'],s['q'],H[j]);open(os.path.join(STORE,'a%d.webp'%free),'wb').write(open(s['file'],'rb').read());fate[j]=free;slot[j]=np.arange(len(j));wrote.append(free);free=after(free)
    # Ülejäänud tükid kõige teravamast lehest, ühe maja tükid võimalikult samast.
    need=(aud>0)&(home<0);take=np.full(n,-1);k=np.nonzero(live&need[C]&(dens>=.97*best[C]))[0];amount=np.bincount(own[k],pa[k],N);k=k[np.argsort(amount[own[k]],kind='stable')];take[C[k]]=k;take=take[need];src=Source(towns) if len(take) else None;charts=[]
    for i in np.unique(own[take]):
        a=np.nonzero(own==i)[0];a=a[live[a]];mark=islands(np.concatenate([UV[a].min(1),UV[a].max(1)],1));mine=np.isin(a,take);im=np.asarray(Image.open(sheets[i]['file']).convert('RGB'))
        for m in np.unique(mark[mine]):
            u=a[mark==m];r=UV[u].reshape(-1,2);x,y=np.round(r.min(0)-.5).astype(int);w,h=np.maximum(1,np.round(r.max(0)-r.min(0)).astype(int)+1);seen=im[max(0,y):y+h,max(0,x):x+w];t=u[mine[mark==m]];p=P[t];nz=np.cross(p[0,1]-p[0,0],p[0,2]-p[0,0]);wall=abs(nz[2])<.6*np.linalg.norm(nz)
            got=src.cut(P[u],H0[u][:,None]/20+P[u][:,:,2],w,h,seen.astype(float),wall) if seen.shape[:2]==(h,w) else None;src.good+=got is not None;src.bad+=got is None
            charts.append(dict(t=t,x0=x,y0=y,im=got or Image.fromarray(seen),aud=int(np.bitwise_or.reduce(aud[C[t]])),at=P[u][:,:,:2].reshape(-1,2).mean(0)))
    if charts:print('uuesti pakitavaid tükke',len(charts),'lähtefotost',src.good,'lehelt',src.bad)
    again=0;tiles=rooms(charts) if charts else []
    for l in tiles:
        for p in pack(l):
            G=next(h for h in HIGH if h>=p['y']);f=os.path.join(STORE,'a%d.webp'%free);p['im'].crop((0,0,2048,G)).save(f,quality=62 if sys.argv[1:] in(['73'],['T3'],['40'],['34'],['T4'],['10'],['42'],['T2'],['T1'],['T5'],['T6'],['44']) else 70,method=6);again+=os.path.getsize(f);t=np.concatenate([c['t'] for c in p['charts']])
            uv=np.concatenate([(UV[c['t']]-[c['x0'],c['y0']]+[c['x'],c['y']])/[2048,G] for c in p['charts']]);o=np.append(np.floor(P[t][:,:,:2].reshape(-1,2).min(0))-1,-1.);q=.11;V=np.concatenate([np.round((P[t]-o)/q),np.round(np.clip(uv,0,1)*65535)],2).astype(int);assert V.min()>=0 and V.max()<65536
            sheet_write(f[:-5]+'.bin',V,o,q,H[t]);home[C[t]]=t;fate[t]=free;slot[t]=np.arange(len(t));wrote.append(free);free=after(free)
    print('uued lehed',len(wrote),'neist uuesti pakitud',len(wrote)-len(keep),'MB',round(again/1e6,1),'hoidla MB',round(sum(os.path.getsize(os.path.join(STORE,f)) for f in os.listdir(STORE))/1e6,1))
    count={i:len(sheet_read(os.path.join(STORE,'a%d.bin'%i))[0]) for i in {*have,*wrote}}
    for g,no in enumerate(towns,1):
        L=info[no];j=np.nonzero(live&(group==g))[0];k=home[C[j]];assert (k>=0).all();to=fate[k];way=ALAD.get(no,(0,no))[1];K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%('' if way=='81' else way)),encoding='utf8'))['paths'][way+'v'];a=far[j];s=cKDTree(np.stack([K['x'],K['y']],1)).query(P[j][:,:,:2].mean(1),workers=8)[1];s=np.where(a<AWAY,np.clip(s,a,a+SPAN),a);out=[]
        for i in np.unique(to):
            m=to==i;on=np.zeros(count[i],bool);on[slot[k[m]]]=True;parts=[];r=np.sort(np.unique(s[m]));cut=np.nonzero(np.diff(r)>150)[0]
            for lo,hi in zip(r[np.r_[0,cut+1]],r[np.r_[cut,len(r)-1]]):q=P[j[m&(s>=lo)&(s<=hi)]][:,:,:2].reshape(-1,2);parts.append([int(lo),int(hi),*np.floor(q.min(0)).astype(int).tolist(),*np.ceil(q.max(0)).astype(int).tolist()])
            out.append([int(i),runs_of(on),parts])
        json.dump(dict(span=SPAN,fill=L['fill'],far=L['far'],sheets=out),open(os.path.join(STORE,'liin%s.json'%no),'w'),separators=(',',':'));print('liin',no,'lehti',len(out),'tükke',len(j),'fail',os.path.getsize(os.path.join(STORE,'liin%s.json'%no)))
    return P,H,own,C,home,live,group,fate
if __name__=='__main__':
    merge(sys.argv[1:],lambda no:os.path.join(OWN,'majad'+no))
