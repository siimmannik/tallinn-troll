# Tatra KT4SU mõõdud: neid loevad nii pinnapiltide (tatra_varvid.py) kui ka mudeli (tatra.py) tegija.
# t = kaugus oma otsast (esiosal ninast, tagaosal sabast): vagun on liigendi suhtes peegelpildis.
# Kindlad arvud: pikkus 18,11, laius 2,20, kõrgus 3,10, pöördvankrite vahe 8,90, rattavahe 1,90. Ülejäänu on mõõdetud fotodelt.
import math
L,HW,TOP,FL=18.11,1.10,3.10,.90;OTS=1.85;LOIK=8.70;PV=4.605;RV=.95;RR=.35
W0,W1=1.66,2.87;NW=2.945;EAVE=2.985;ZA,ZY=.33,1.70;SK,AL=.35,.66
D1,D2=(1.95,3.27),(6.42,7.74);UZ,HU=.37,2.21
AKP=[(3.42,4.77),(4.92,6.27),(7.90,8.46)];AKV=[(1.95,3.29),(3.42,4.77),(4.92,6.27),(6.42,7.75),(7.90,8.46)]
VALGE1,HELE,VALGE2,TUME=(1.47,1.64),(.96,1.47),(.80,.96),(.0,.80)
# Pinnapildi leht 4096 x 2048: neli riba küljest (t 1,85–8,70), nende kõrval nina ja saba lahti laotatult.
K=300;SH=round((ZY-ZA)*K);NX=2100;NS=2.60
def bottom(t):
    # Põlle alumine serv: nina all lahti, pöördvankri kohal trapets.
    def lin(a,b):return AL+(SK-AL)*max(0,min(1,(t-a)/(b-a)))
    if t<.70:return lin(.56,.66)
    if t<PV:return lin(3.62,3.44)
    return lin(5.59,5.77)
def wall(z):return HW-.035*max(0,(z-1.64)/1.3)
# ---- otsa põhiplaan: esikülg, ümar nurk, ahenev külg. Tagastab koha (x,y) kaarepikkuse s järgi (y>=0).
def _plaan():
    P=[(.040*(y/.60)**2,y) for y in [.60*i/20 for i in range(21)]]
    r=.19;a1=math.pi/2-.19
    # nurk: keskpunkt nii, et esikülg läheks sujuvalt üle külje sirgesse
    x0,y0=P[-1]
    for i in range(1,13):a=.133+(a1-.133)*i/12;P.append((x0+r*(math.cos(.133)-math.cos(a)),y0+r*(math.sin(a)-math.sin(.133))))
    x1,y1=P[-1]
    for i in range(1,25):k=i/24;P.append((x1+(OTS-x1)*k,y1+(HW-y1)*k))
    S=[0]
    for a,b in zip(P,P[1:]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    return P,S
_P,_S=_plaan();SL=_S[-1]
def plaan(s):
    q=min(abs(s),SL-1e-9);i=0
    while _S[i+1]<q:i+=1
    k=(q-_S[i])/(_S[i+1]-_S[i]);a,b=_P[i],_P[i+1];return a[0]+(b[0]-a[0])*k,math.copysign(a[1]+(b[1]-a[1])*k,s)
def s_x(x):
    # Kaarepikkus kohani, kus külg on ninast x kaugusel
    a,b=.5,SL
    for _ in range(40):
        m=(a+b)/2
        if plaan(m)[0]<x:a=m
        else:b=m
    return a
def kalle(z):return .27*((z-1.64)/1.25) if z>1.64 else .05*max(0,(1.15-z)/.5)**1.5
def nina(s,z):
    x,y=plaan(s);w=max(0,1-x/1.25);return x+kalle(z)*w,y*(1-(1-wall(z)/HW)*(.4+.6*min(1,x/1.2))),z
SW=.70;NURK=(.81,s_x(1.06));KITSAS=(s_x(1.21),s_x(1.79))      # aknad otsas: esiklaas, nurgaaken, kitsas aken
