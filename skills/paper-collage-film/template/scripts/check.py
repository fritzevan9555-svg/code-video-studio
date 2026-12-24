"""python scripts/check.py frames_dir [fps] ["t1 t2 ..."]   blinks, dark frames, gaps in numbering; optional contact sheet of those times -> frames_dir/sheet.png
python scripts/check.py stills_dir                         contact sheet of stills"""
import cv2,glob,sys,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
d=sys.argv[1];key=lambda f:float(os.path.basename(f)[1:-4])
def sheet(ims,labels,c):
    h,w=ims[0].shape[:2];s=np.zeros((h*-(-len(ims)//c),w*c,3),np.uint8)
    for k,(im,l) in enumerate(zip(ims,labels)):cv2.putText(im,l,(5,16),0,.5,(0,255,255),1);s[k//c*h:k//c*h+h,k%c*w:k%c*w+w]=im
    cv2.imwrite(d+'/sheet.png',s);print('sheet',d+'/sheet.png')
small=lambda f,w:(lambda i:cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA))(cv2.imread(f))
st=sorted(glob.glob(d+'/t*.jpg'),key=key)
if st:sheet([small(f,480) for f in st],[f'{key(f):.2f}' for f in st],4);sys.exit()
fps=float(sys.argv[2]) if len(sys.argv)>2 else 30;fs=sorted(glob.glob(d+'/f*.jpg'),key=key);n=[int(key(f)) for f in fs]
with ThreadPoolExecutor(8) as p:a=np.stack(list(p.map(lambda f:small(f,240),fs))).astype(np.int16)
d1=np.abs(a[1:]-a[:-1]).mean((1,2,3));d2=np.abs(a[2:]-a[:-2]).mean((1,2,3));T=lambda i:round(n[i]/fps,2)
print('frames',len(fs),'| missing',sorted(set(range(n[0],n[-1]+1))-set(n))[:20]);print('blinks',[T(i+1) for i in range(len(d2)) if d1[i]>9 and d1[i+1]>9 and d2[i]<.45*min(d1[i],d1[i+1])]);print('dark',[T(i) for i in np.where(a.mean((1,2,3))<14)[0]])
if len(sys.argv)>3:
    ts=[float(x) for x in sys.argv[3].replace(',',' ').split()];sheet([small(fs[min(len(fs)-1,max(0,round(t*fps)-n[0]))],320) for t in ts],[f'{t:.2f}' for t in ts],6)
