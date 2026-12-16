import subprocess,numpy as np,sys
from scipy.signal import stft,butter,sosfiltfilt
fs=44100;D=sys.argv[1]+'/'
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+f,'-ac','1','-ar',str(fs),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
out=[]
for f in('474142.mp3','474141.mp3'):
    x=load(f);hop=1024;F,t,Z=stft(x,fs,nperseg=8192,noverlap=8192-hop,boundary=None);P=np.log(np.abs(Z)+1e-7);b=(F>110)&(F<690);Q=P[b];fb=F[b]
    # Tonaalsus: tipp võrreldes ümbrusega
    k=9;pad=np.pad(Q,((k,k),(0,0)),'edge');med=np.stack([pad[i:i+len(Q)] for i in range(2*k+1)]).mean(0);S=np.clip(Q-med,0,2.2)
    cost=np.zeros_like(S);back=np.zeros(S.shape,int);cost[:,0]=S[:,0];r=2
    for j in range(1,S.shape[1]):
        c=np.stack([np.roll(cost[:,j-1],d)-.12*abs(d) for d in range(-r,r+1)]);back[:,j]=c.argmax(0)-r;cost[:,j]=c.max(0)+S[:,j]
    p=[int(cost[:,-1].argmax())]
    for j in range(S.shape[1]-1,0,-1):p.append(int(np.clip(p[-1]-back[p[-1],j],0,len(fb)-1)))
    f0=fb[np.array(p[::-1])];f0=np.convolve(np.pad(f0,10,'edge'),np.ones(21)/21,'valid')
    # Jutt ja kolinad: energia kiire kõikumine 600-3500 Hz ribas
    v=P[(F>600)&(F<3500)].mean(0);sp=P[(F>300)&(F<1400)];flux=np.abs(np.diff(sp,axis=1,prepend=sp[:,:1])).mean(0);n=int(3.6*fs/hop)
    for j in range(0,len(t)-n,6):
        w=slice(j,j+n);ton=np.mean([S[min(len(fb)-1,int((f0[q]-fb[0])/(fb[1]-fb[0]))),q] for q in range(j,j+n,8)]);out.append((f,t[j],f0[w].mean(),f0[w].std()/f0[w].mean(),v[w].std(),np.percentile(flux[w],92),ton))
    np.save(D+f[:-4]+'_f0.npy',np.stack([t,f0]))
for lo,hi in((150,230),(230,310),(310,390),(390,470),(470,540),(540,620)):
    c=[o for o in out if lo<=o[2]<hi and o[3]<.10 and o[6]>.6];c.sort(key=lambda o:o[4]*2+o[5]+o[3]*2);print(lo,hi);[print('   ',o[0],round(o[1],1),'f0',round(o[2]),'kõik',round(o[3],3),'vol',round(o[4],2),'flux',round(o[5],2),'toon',round(o[6],2)) for o in c[:5]]
