"""Sound bus. In the project write scripts/mix.py:
  from sound import *
  M=Mix(50.0, vo='audio/vo/vo.wav', vo_at=.3)
  M.cue('rip', 'rip1.mp3', 5.38, -8, pan=-.1)
  M.music('audio/music/track.mp3', film_from=5.32, film_to=32.4, src=.012, level=-13.5)
  M.write()                -> audio/film_raw.wav + printed level report (loud, quiet and late cues)
"""
import numpy as np,subprocess,wave,os
from scipy.ndimage import uniform_filter1d
SR=48000;LIB=os.environ.get('SFX_DIR','audio/sfx/');db=lambda x:20*np.log10(max(1e-6,float(x)))
def read(f,af='anull',dur=None):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f]+(['-t',str(dur)] if dur else [])+['-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
class Mix:
    def __init__(s,length,vo=None,vo_at=0.):
        s.n=int(length*SR);s.fx=np.zeros((s.n,2),np.float32);s.mu=np.zeros((s.n,2),np.float32);s.v=np.zeros(s.n,np.float32);s.c=[]
        if vo:a=read(vo).mean(1)[:s.n-int(vo_at*SR)];i=int(vo_at*SR);s.v[i:i+len(a)]=a;s.v*=.62/np.abs(s.v).max()
        s.env=np.sqrt(np.convolve(s.v**2,np.ones(4800)/4800,'same'));s.talk=s.env>.02
    def cue(s,name,f,t,level=-12,pan=0,speed=1,dur=None,fi=0,fo=.05,check=True):
        """starts the file at its real onset, so the hit lands on t"""
        a=read(f if os.path.exists(f) else LIB+f,f'aresample={SR},asetrate={int(SR*speed)},aresample={SR}',dur);e=np.abs(a).max(1);i=int(np.argmax(e>e.max()*.35));a=a[max(0,i-480):]/max(1e-6,e.max());n=len(a)
        k=min(int(fo*SR),n);a[n-k:]*=np.linspace(1,0,k)[:,None];k=min(int(fi*SR),n)
        if k:a[:k]*=np.linspace(0,1,k)[:,None]
        a*=10**(level/20)*np.array([min(1,1-pan),min(1,1+pan)]);i=int(t*SR);j=min(s.n,i+n);s.fx[i:j]+=a[:max(0,j-i)]
        if check:s.c.append((name,t))
    def music(s,f,film_from,film_to,src=0.,level=-13.5,fi=.01,fo=.07):
        """src = second of the track that plays at film_from. A dead stop = short fo. Ducks 6.5 dB more under the voice."""
        m=read(f,'highpass=f=70');i,j,k=int(film_from*SR),min(s.n,int(film_to*SR)),int(src*SR);c=m[k:k+j-i];c=np.pad(c,((0,j-i-len(c)),(0,0)));n=max(1,int(fi*SR));c[:n]*=np.linspace(0,1,n)[:,None]**1.5;n=max(1,int(fo*SR));c[-n:]*=np.linspace(1,0,n)[:,None];s.mu[i:j]+=c*10**(level/20)
    def write(s,out='audio/film_raw.wav'):
        d=np.clip(s.env/.05,0,1);fx=s.fx*(1-.35*d)[:,None];d=uniform_filter1d(np.maximum(d,uniform_filter1d(d,SR//2)),SR//4);mu=s.mu*(10**(-6.5*d/20))[:,None];tot=fx+mu+s.v[:,None];r=lambda x:db(np.sqrt((x**2).mean())) if len(x) else -120
        w=wave.open(out,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(tot,-1,1)*32767).astype(np.int16).tobytes());w.close();m=fx.mean(1)
        print(f'voice {r(s.v[s.talk]):.1f} | effects under it {r(m[s.talk]):.1f} | music under it {r(mu.mean(1)[s.talk]):.1f} | peak {db(np.abs(tot).max()):.1f} dB | {len(s.c)} cues')
        for n,t in s.c:
            i=int(t*SR);a=np.abs(m[i:i+4800]).max() if i<s.n else 0
            if a<10**(-32/20):print('  too quiet or late:',n,t,round(db(a),1))
def beats(f):
    """tempo + first beat of a track, so cuts can land on beats"""
    from scipy.signal import stft
    a=read(f).mean(1)[::2];_,_,Z=stft(a,SR//2,nperseg=1024,noverlap=768);o=np.maximum(0,np.diff(np.log1p(200*np.abs(Z)),axis=1)).sum(0);fr=SR/2/256;o=np.maximum(0,o-np.convolve(o,np.ones(43)/43,'same'));b=[]
    for bpm in np.arange(60,180,.25):p=60/bpm*fr;ph=np.arange(0,p);idx=np.arange(int(len(o)/p)-1)*p;sc=[o[(q+idx).astype(int)].mean() for q in ph];b.append((max(sc),bpm,ph[int(np.argmax(sc))]/fr))
    s=sorted(b,reverse=True)[0];print(f'{s[1]} bpm, first beat {s[2]:.3f}s, beat {60/s[1]:.3f}s, length {len(a)/SR*2:.1f}s');return s
