# The gas Solaris from a ride by its rear door: python tools/heli/solaris.py recording.m4a public/sfx/
# Pieces without talk are stretched to steady turns of the crank, joined tooth to tooth and looped.
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfiltfilt
fs=44100;OUT=sys.argv[2]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(fs),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
hp=lambda y,a:sosfiltfilt(butter(2,a,'high',fs=fs,output='sos'),y)
def save(n,y):
    y=np.clip(y,-.97,.97);subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(fs),'-ac','1','-i','-','-map_metadata','-1','-b:a','96k',OUT+n+'.mp3'],input=y.astype('<f4').tobytes());print(n,round(len(y)/fs,2),'peak',round(abs(y).max(),2))
deep=hp(x,36)
def turns(a,b,r0,r1):
    # The turns between a and b: near a straight line, each found where the half orders ring loudest.
    t=np.arange(a-.05,b+.1,.05);N=int(.4*fs);w=np.hanning(N);F=np.fft.rfftfreq(65536,1/fs);o=np.array([2.5,3,3.5,4,4.5,5,6,7.5,9]);g=np.linspace(r0,r1,len(t));k=np.linspace(.95,1.05,81);S=[]
    for u,r in zip(t,g):
        i=int(u*fs)-N//2;A=np.log(abs(np.fft.rfft(x[i:i+N]*w,65536))+1e-4);S.append([np.interp(o*r*q/60,F,A).sum() for q in k])
    S=np.array(S);c=S[0].copy();back=[]
    for s in S[1:]:
        m=np.array([[c[j]-.6*abs(j-i) if abs(j-i)<9 else -1e9 for j in range(81)] for i in range(81)]);back.append(m.argmax(1));c=m.max(1)+s
    p=[int(c.argmax())]
    for b_ in back[::-1]:p.append(int(b_[p[-1]]))
    r=g*k[np.array(p[::-1])];return t,np.convolve(np.pad(r,3,'edge'),np.ones(7)/7,'valid')
def steady(a,b,r0,r1,rpm):
    t,r=turns(a,b,r0,r1);n=np.arange(int(a*fs),int(b*fs));rev=np.cumsum(np.interp(n/fs,t,r)/60/fs);g=np.arange(0,rev[-1],rpm/60/fs);y=np.interp(g,rev,deep[n])
    # As loud at the end as at the start.
    e=np.sqrt(np.convolve(y**2,np.ones(fs//3)/(fs//3),'same')/np.convolve(np.ones(len(y)),np.ones(fs//3)/(fs//3),'same'));print('  ',a,b,'rpm',int(r[0]),int(r[-1]));return y/e*.16
def join(p,rpm,f=.14):
    # The next piece starts where its beat falls in with the one before; so does the end on the start.
    n=int(f*fs);cyc=int(120/rpm*fs);w=np.linspace(0,1,n)
    def on(a,b):
        k=max(range(0,cyc,6),key=lambda k:np.dot(a[-n:],b[k:k+n]));b=b[k:];c=np.dot(a[-n:],b[:n])/np.sqrt((a[-n:]**2).sum()*(b[:n]**2).sum());c=np.clip(c,0,1);v=1/np.sqrt(w**2+(1-w)**2+2*c*w*(1-w));return np.concatenate([a[:-n],(a[-n:]*(1-w)+b[:n]*w)*v,b[n:]]),c
    y=p[0];q=[]
    for b in p[1:]:y,c=on(y,b);q.append(c)
    k=min(range(cyc),key=lambda k:-np.dot(y[len(y)-n-k:len(y)-k],y[:n]));y=y[:len(y)-k];c=np.clip(np.dot(y[-n:],y[:n])/np.sqrt((y[-n:]**2).sum()*(y[:n]**2).sum()),0,1);v=1/np.sqrt(w**2+(1-w)**2+2*c*w*(1-w))
    out=y[:-n].copy();out[:n]=(y[-n:]*(1-w)+y[:n]*w)*v;q.append(c);print('   fits',np.round(q,2));return out
for name,rpm,pieces in (('gaas-1',712,[(75.2,81.4,712,712)]),('gaas-2',1200,[(24.05,25.05,1140,1240),(87.45,88.3,1175,1250),(42.0,43.4,1150,1265)]),('gaas-3',1370,[(43.4,45.35,1255,1400),(88.25,88.9,1250,1320)]),('gaas-4',1740,[(21.7,22.95,1580,1880),(84.75,85.8,1620,1880)])):
    print(name);y=join([steady(*p,rpm) for p in pieces],rpm);y*=.16/np.sqrt((y**2).mean());save(name,np.concatenate([y,y,y[:fs//2]]));print('   loop',len(y)/fs)
def cut(a,b,i=.01,o=.01):
    y=z[int(a*fs):int(b*fs)].copy();p,q=int(i*fs),int(o*fs);y[:p]*=np.sin(np.linspace(0,np.pi/2,p));y[-q:]*=np.cos(np.linspace(0,np.pi/2,q));return y
def lap(a,b,f):n=int(f*fs);return np.concatenate([a[:-n],a[-n:]+b[:n],b[n:]])
# The doors, without the engine under them and with the steady hiss in the middle left out.
z=hp(hp(x,190),190);k=.95
save('uks-gaas-lahti',k*lap(cut(105.0,106.2,.01,.2),cut(107.45,108.62,.2,.12),.2))
save('uks-gaas-kinni',k*lap(cut(13.88,14.75,.01,.12),cut(15.58,18.25,.12,.2),.12))
