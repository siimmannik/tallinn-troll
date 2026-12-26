# Majad, mis ühel liinil on puudu, aga samal tänaval sõitval teisel liinil olemas: python tools/naaber.py <liin> <teine liin> <x0> <y0> <x1> <y1>
# tools/majad.py jätab välja maja, millest tee läbi läheb, vahel ka siis, kui teega kattub ainult selle maja üks nurk või ülekäik.
# Seinad ja pildid on ühises hoidlas olemas, siin lisatakse ainult viited. Lõpus on kirjas, mitu lisatud seina või katuse
# nurka jääb sõidutee telje kohale: kui neid on, vaata pilti. Teine kord ei muuda enam midagi. Katse on failis tests.js.
import json,os,sys,gzip,struct,numpy as np
from scipy.spatial import cKDTree
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public');STORE=os.path.join(PUB,'majad')
NO,FROM=sys.argv[1:3];x0,y0,x1,y1=map(float,sys.argv[3:7])
def sheet(i):
    b=gzip.decompress(open(os.path.join(STORE,'a%d.bin'%i),'rb').read());n,a,c,q=struct.unpack('<iiii',b[:16])
    col=lambda o:np.cumsum(np.frombuffer(b,'u1',n,o).astype(np.int64)|np.frombuffer(b,'u1',n,o+n).astype(np.int64)<<8)&65535
    return np.stack([a/1e3+col(16)*q/1e3,c/1e3+col(16+2*n)*q/1e3,col(16+4*n)*q/1e3],1).reshape(-1,3,3)
def shown(runs,n):
    on=np.zeros(n,bool)
    if not runs:on[:]=True;return on
    a=0
    for k in range(0,len(runs),2):a+=runs[k];on[a:a+runs[k+1]]=True;a+=runs[k+1]
    return on
def runs_of(on):
    e=np.nonzero(np.diff(np.r_[False,on,False]))[0];o=[];a=0
    for f,t in zip(e[::2],e[1::2]):o+=[int(f-a),int(t-f)];a=t
    return o
ways=json.load(open(os.path.join(PUB,'kaart%s.json'%NO),encoding='utf8'))['paths']
f=os.path.join(STORE,'liin%s.json'%NO);mine=json.load(open(f));other=json.load(open(os.path.join(STORE,'liin%s.json'%FROM)));own={s[0]:s for s in mine['sheets']}
near=lambda t:(lambda c:(c[:,0]>x0)&(c[:,0]<x1)&(c[:,1]>y0)&(c[:,1]<y1))(t.mean(1));have=[np.full((1,3),1e6)]
for i,r,_ in mine['sheets']:t=sheet(i);have.append(t[shown(r,len(t))&near(t)].mean(1))
way=np.stack([ways[NO+'v']['x'],ways[NO+'v']['y']],1);roads=cKDTree(np.concatenate([np.stack([w['x'],w['y']],1) for w in ways.values()]));have=cKDTree(np.concatenate(have));added=over=0
for i,r,_ in other['sheets']:
    t=sheet(i);new=shown(r,len(t))&near(t)
    if not new.any():continue
    j=np.nonzero(new)[0];j=j[have.query(t[j].mean(1))[0]>.6]
    if not len(j):continue
    if i not in own:own[i]=[i,None,[]];mine['sheets'].append(own[i]);on=np.zeros(len(t),bool)
    else:on=shown(own[i][1],len(t))
    on[j]=True;added+=len(j);own[i][1]=runs_of(on);p=t[j][:,:,:2];q=p.reshape(-1,2)
    d=cKDTree(way).query(p.mean(1))[1];ala=[int(d.min()),int(d.max()),*np.floor(q.min(0)).astype(int).tolist(),*np.ceil(q.max(0)).astype(int).tolist()]
    # Sama teelõigu juures olev tükk kasvab; muidu tuleb uus.
    for e in own[i][2]:
        if e[0]<=ala[1]+150 and e[1]>=ala[0]-150:e[:]=[min(e[0],ala[0]),max(e[1],ala[1]),min(e[2],ala[2]),min(e[3],ala[3]),max(e[4],ala[4]),max(e[5],ala[5])];break
    else:own[i][2].append(ala);own[i][2].sort()
    over+=int((roads.query(q)[0]<3).sum())
mine['sheets'].sort(key=lambda s:s[0])
if added:json.dump(mine,open(f,'w',newline=''),separators=(',',':'))
print('liin',NO,'lisatud kolmnurki',added,'nurki telje kohal',over)
