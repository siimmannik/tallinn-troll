import subprocess,numpy as np,sys,os
from scipy.signal import butter,sosfiltfilt
fs=44100;D=sys.argv[1]+'/';OUT=sys.argv[2]+'/'
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+f,'-ac','1','-ar',str(fs),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
bp=lambda x,a,b,o=4:sosfiltfilt(butter(o,[a,b],'band',fs=fs,output='sos'),x);bs=lambda x,a,b,o=3:sosfiltfilt(butter(o,[a,b],'bandstop',fs=fs,output='sos'),x);hp=lambda x,a:sosfiltfilt(butter(2,a,'high',fs=fs,output='sos'),x)
def save(n,x,rms=None,rate='80k'):
    if rms:x=x/np.sqrt((x**2).mean())*rms
    x=np.clip(x,-.97,.97);subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(fs),'-ac','1','-i','-','-b:a',rate,OUT+n+'.mp3'],input=x.astype('<f4').tobytes());print(n,round(len(x)/fs,2),'s tipp',round(abs(x).max(),2))
def loop(x,fade):
    n=int(fade*fs);w=np.sqrt(np.linspace(0,1,n));y=x[:-n].copy();y[:n]=x[:n]*w+x[-n:]*w[::-1];return y
src={f:load(f) for f in('474141.mp3','474142.mp3')}
for name,f,a,l,f0 in(('s1','474141.mp3',47.4,3.7,260),('s2','474141.mp3',54.9,4.6,308),('s3','474142.mp3',53.2,4.0,425),('s4','474142.mp3',64.6,4.4,512),('s5','474141.mp3',78.9,4.2,566)):
    t,tr=np.load(D+f[:-4]+'_f0.npy');x=src[f];n=int(l*fs)
    # Ühtlustab kõrguse: ajatelg venib nii, et mootori toon jääks paigale
    s=a*fs;pos=np.empty(n);step=f0/np.interp((a+np.arange(n)/fs*1.0),t,tr);pos=s+np.concatenate([[0],np.cumsum(step)[:-1]]);y=np.interp(pos,np.arange(len(x)),x)
    y=bs(bs(hp(y,38),1640,2560),2500,3150);y=loop(y,.7);per=len(y);save('solid-'+name,np.concatenate([y,y,y[:int(.5*fs)]]),.16);print('   periood',per/fs,'f0',f0)
y=loop(bs(bs(hp(src['474141.mp3'][int(153.6*fs):int(159.2*fs)],35),2800,3100,5),5700,6100),.9);save('seisak',np.concatenate([y,y,y[:fs//2]]),.10);print('   periood',len(y)/fs)
x=src['474141.mp3'];save('uksesignaal',bp(x[int(34.7*fs):int(39.7*fs)],2500,3300)*1.0,.13)
for n,a,b in(('uks-1',38.0,41.2),('uks-2',132.6,135.4),('uks-3',30.6,34.2)):
    y=bs(x[int(a*fs):int(b*fs)],2780,2960);k=int(.04*fs);y[:k]*=np.linspace(0,1,k);y[-6*k:]*=np.linspace(1,0,6*k);save(n,y/abs(y).max()*.9)
y=load('475867.mp3');y=loop(hp(y,60),2.2);save('linn',np.concatenate([y,y[:fs]]),.10,'72k');print('   periood',len(y)/fs)
y=load('828205.mp3');save('auto',y/abs(y).max()*.9);y=load('674352.mp3');print('nupp',len(y)/fs);save('nupp',y/abs(y).max()*.8)
# ---- lühikesed helid täpse ajastusega
def cut(x,a,b,i=.01,o=.08):
    y=x[int(a*fs):int(b*fs)].copy();p,q=int(i*fs),int(o*fs);y[:p]*=np.linspace(0,1,p);y[-q:]*=np.linspace(1,0,q)**1.5;return y
x=src['474141.mp3'];b=cut(bp(x[int(34.7*fs):int(39.7*fs)],2600,3200),.20,.70,.01,.06);b/=abs(b).max();save('uksesignaal',np.concatenate([np.concatenate([b,np.zeros(int(.18*fs))]) for _ in range(3)])*.6)
u=bs(x[int(38*fs):int(41.2*fs)],2780,2960);y=cut(u,.40,1.85,.02,.3);save('uks-lahti',y/abs(y).max()*.85)
u=bs(x[int(132.6*fs):int(135.4*fs)],2780,2960);y=cut(u,.68,1.55,.02,.3);save('uks-kinni',y/abs(y).max()*.85)
z=load('828205.mp3')
for n,a,b,i,o in(('auto-1',8.55,12.7,1.0,1.6),('auto-2',6.35,8.75,.7,.9)):y=cut(hp(z,70),a,b,i,o);save(n,y/abs(y).max()*.85)
y=cut(hp(load('674352.mp3'),650),4.44,5.12,.004,.2);save('nupp',y/abs(y).max()*.7)
