"""Print-and-scissors toolkit. Run from the project root; writes to web/tex/.
  from collage import *
  base()                                   bump, red/black/cream torn sheets, red backing   (always first)
  cutout('raw/x.png','name',1500)          transparent PNG -> newsprint figure with a snipped white border
  split('raw/group.png',['a','b'],1500)    several people in one transparent PNG -> one file each, left to right
  torn('raw/x.jpg','name')                 photo or newspaper -> torn halftone scrap    box=(x0,y0,x1,y1) in 0..1
  panel('raw/x.jpg','name',oval=False)     straight-cut print, good for standing 'pop-up' cards
  wall('raw/x.jpg','name')                 large full-bleed print (jpg)
  word('LOCKED','l')                       ransom-note letters l0.png l1.png ...
  tear_set('raw/hero.jpg','raw/mask.png')  full/piece/hole/back for engine tear(); the hero stays in colour
  shards('raw/x.jpg','cub',12)             one picture in torn shards + cub.json with their boxes
  sheet('stills/tex.jpg')                  contact sheet of everything, always look at it
"""
import cv2,glob,json,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
T='web/tex/';CREAM=np.array((240,234,220),np.float32);RED=(196,26,24);INK=(26,23,22);PAPER=(238,230,212)
def noise(h,w,cells,seed):
    r=np.random.default_rng(seed);out=np.zeros((h,w),np.float32);a=1;tot=0
    for c in cells:
        g=r.standard_normal((max(3,h//c+3),max(3,w//c+3))).astype(np.float32);out+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);tot+=a;a*=.55
    return out/tot
def halftone(g,p=8,ang=45,ink=(24,21,20),paper=(236,228,210),mix=.45):
    """grey photo + rotated dot screen. mix = how much smooth photo survives (faces need .45 or more)"""
    h,w=g.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);t=np.deg2rad(ang);u=(x*np.cos(t)+y*np.sin(t))*np.pi/p;v=(-x*np.sin(t)+y*np.cos(t))*np.pi/p
    s=(np.cos(u)*np.cos(v)+1)/2;G=cv2.GaussianBlur(g.astype(np.float32)/255,(0,0),p*.3);t=np.clip(np.clip((G-s*.82-.06)*5+.5,0,1)*(1-mix)+(g/255.)*mix,0,1)
    t=np.clip(t+noise(h,w,(3,),3)*.035,0,1)[...,None];return (np.array(ink)*(1-t)+np.array(paper)*t).astype(np.uint8)
def lev(g,lo=1,hi=99,gam=.85):
    a,b=np.percentile(g,(lo,hi));return (np.clip((g.astype(np.float32)-a)/max(1,b-a),0,1)**gam*255).astype(np.uint8)
def aa(x):return np.clip(x/1.6+.5,0,1)[...,None]
def sv(a,al,name):Image.fromarray(np.dstack([np.clip(a,0,255).astype(np.uint8),np.clip(al,0,255).astype(np.uint8)])).save(T+name+'.png')
def grey(src,box=None):
    g=src if isinstance(src,np.ndarray) else np.array(Image.open(src).convert('L'));h,w=g.shape[:2]
    if box:g=g[int(box[1]*h):int(box[3]*h),int(box[0]*w):int(box[2]*w)]
    return g
def fit(g,size):
    s=size/max(g.shape[:2]);return cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
# ---------- figures
def cutout(src,name,height=1500,dot=7,border=11,gam=.95,snip=3.0,holes=True):
    im=src if isinstance(src,Image.Image) else Image.open(src);a=np.array(im.convert('RGBA'));ys,xs=np.where(a[...,3]>100);assert len(ys) and a[...,3].min()<100,f'{name}: needs a transparent background'
    a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];k=height/a.shape[0];a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);pad=36
    g=cv2.copyMakeBorder(cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2GRAY),pad,pad,pad,pad,cv2.BORDER_REPLICATE);A=cv2.copyMakeBorder(a[...,3],pad,pad,pad,pad,cv2.BORDER_CONSTANT);m=(A>110).astype(np.uint8)*255
    lo,hi=np.percentile(g[m>0],(1,98.5));gg=(np.clip((g.astype(np.float32)-lo)/(hi-lo),0,1)**gam*240).astype(np.uint8);o=cv2.dilate(m,cv2.getStructuringElement(2,(2*border-1,)*2))
    cs,hr=cv2.findContours(o,cv2.RETR_CCOMP,1);al=np.zeros_like(m)
    for j,c in enumerate(cs):
        if hr[0][j][3]<0 and cv2.contourArea(c)>900:cv2.fillPoly(al,[cv2.approxPolyDP(c,snip,True)],255,cv2.LINE_AA)
    for j,c in enumerate(cs):
        if hr[0][j][3]>=0 and holes and cv2.contourArea(c)>1500:cv2.fillPoly(al,[cv2.approxPolyDP(c,snip,True)],0,cv2.LINE_AA)
    pm=cv2.GaussianBlur(A,(0,0),.9)[...,None]/255.;sv(halftone(gg,dot,mix=.5)*pm+CREAM*(1-pm),al,name);return al.shape
def split(src,names,height=1500,**k):
    im=Image.open(src).convert('RGBA');A=cv2.morphologyEx((np.array(im)[...,3]>110).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));n,l,st,_=cv2.connectedComponentsWithStats(A)
    assert n-1>=len(names),f'{src}: found {n-1} separate pieces, wanted {len(names)}';ids=sorted(np.argsort(-st[1:,4])[:len(names)]+1,key=lambda q:st[q,0]);ref=max(st[q,3] for q in ids)
    for q,nm in zip(ids,names):a=np.array(im);a[...,3]=np.where(l==q,a[...,3],0);cutout(Image.fromarray(a),nm,int(height*st[q,3]/ref),**k)
# ---------- sheets
def torn(src,name,size=1100,dot=6,seed=1,box=None,colour=False,gam=.85):
    im=src if colour else lev(fit(grey(src,box),size),gam=gam);h,w=im.shape[:2];rgb=im.astype(np.float32) if colour else halftone(im,dot).astype(np.float32)
    y,x=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y)).astype(np.float32)-22+noise(h,w,(120,40,14),seed)*20;c=np.clip(12+noise(h,w,(80,30),seed+50)*18,2,40)
    f=np.clip(238+noise(h,w,(4,2),seed+9)*14,190,255)[...,None]*np.array((1,.985,.95));sv(rgb*aa(d-c)+f*(1-aa(d-c)),aa(d)[...,0]*255,name)
def flat(col,h,w,seed,amp=9):return np.dstack([np.full((h,w),v,np.float32) for v in col])+noise(h,w,(300,5,2),seed)[...,None]*amp
def panel(src,name,height=1500,box=None,oval=False,dot=7,gam=.95):
    g=grey(src,box);k=height/g.shape[0];g=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA)
    if k>1.5:g=cv2.GaussianBlur(g,(0,0),k*.8)
    rgb=halftone(lev(g,gam=gam),dot,mix=.6);h,w=g.shape;p=34;m=np.zeros((h+2*p,w+2*p),np.uint8);o=np.tile(CREAM,(h+2*p,w+2*p,1))
    if oval:
        i=np.zeros((h,w),np.uint8);cv2.ellipse(i,(w//2,h//2),(w//2-6,h//2-6),0,0,360,255,-1,cv2.LINE_AA);i=i[...,None]/255.;o[p:-p,p:-p]=rgb*i+CREAM*(1-i);cv2.ellipse(m,(w//2+p,h//2+p),(w//2+p-6,h//2+p-6),0,0,360,255,-1,cv2.LINE_AA)
    else:
        o[p:-p,p:-p]=rgb;r=np.random.default_rng(len(name)+h).integers(3,24,8);H,W=m.shape;cv2.fillPoly(m,[np.array([(r[0],r[1]),(W-r[2],r[3]),(W-r[4],H-r[5]),(r[6],H-r[7])])],255,cv2.LINE_AA)
    sv(o,m,name)
def wall(src,name,size=3200,dot=11,box=None,gam=.8):
    g=fit(grey(src,box),size);Image.fromarray(halftone(lev(cv2.GaussianBlur(g,(0,0),2.5),gam=gam),dot,mix=.4)).save(T+name+'.jpg',quality=92)
def base():
    os.makedirs(T,exist_ok=True);torn(flat((200,30,26),500,1000,30),'red',seed=31,colour=True);torn(flat((30,27,26),700,1000,33,8),'black',seed=34,colour=True);torn(flat((232,224,206),600,1000,36,8),'cream',seed=37,colour=True)
    Image.fromarray(flat(RED,1400,1400,35,13).clip(0,255).astype(np.uint8)).save(T+'redbg.jpg',quality=93);b=noise(1024,1024,(60,12,4,2),40);Image.fromarray(((b-b.min())/np.ptp(b)*255).astype(np.uint8)).save(T+'bump.png')
# ---------- letters
def fonts():
    U=os.path.expanduser('~/AppData/Local/Microsoft/Windows/Fonts/');W='C:/Windows/Fonts/';M='/System/Library/Fonts/Supplemental/';L='/usr/share/fonts/truetype/dejavu/'
    def pick(*c):
        alt={'pala':['Palatino.ttc','Times New Roman Bold.ttf'],'timesbd':['Times New Roman Bold.ttf'],'ariblk':['Arial Black.ttf'],'arialbd':['Arial Bold.ttf'],'impact':['Impact.ttf'],'georgiab':['Georgia Bold.ttf']}
        serif=any(k in f for f in c for k in('pala','georgia'));c=list(c)+[M+n for f in c for n in alt.get(os.path.basename(f)[:-4],[])]+[L+('DejaVuSerif-Bold.ttf' if serif else 'DejaVuSans-Bold.ttf')]
        return next(f for f in c if os.path.exists(f))
    return [pick(U+'AppleGaramond-Bold.ttf',W+'pala.ttf',W+'timesbd.ttf'),pick(U+'BasementGrotesque-Black_v1.202.otf',W+'ariblk.ttf',W+'arialbd.ttf'),pick(U+'BebasNeue-Regular.ttf',W+'impact.ttf',W+'arialbd.ttf'),pick(W+'georgiab.ttf',W+'timesbd.ttf')]
def word(text,pre,size=480,seed=0):
    F=fonts();sty=[(F[0],PAPER,INK),(F[1],INK,PAPER),(F[2],RED,PAPER),(F[3],PAPER,INK),(F[2],INK,PAPER),(F[1],PAPER,RED)]
    for i,ch in enumerate(text.replace(' ','')):
        fo,bg,fg=sty[(i+len(text)+seed)%6];f=ImageFont.truetype(fo,size);x0,y0,x1,y1=f.getbbox(ch);m=int(size*.13);im=Image.new('RGB',(x1-x0+2*m,y1-y0+2*m),bg);ImageDraw.Draw(im).text((m-x0,m-y0),ch,font=f,fill=fg)
        a=np.array(im).astype(np.float32);h,w=a.shape[:2];s=200+i+seed+ord(pre[0]);a+=noise(h,w,(30,4,2),s)[...,None]*11;r=np.random.default_rng(s);j=lambda:int(r.integers(2,int(m*.75)))
        al=np.zeros((h,w),np.uint8);cv2.fillPoly(al,[np.array([(j(),j()),(w-j(),j()),(w-j(),h-j()),(j(),h-j())])],255,cv2.LINE_AA);sv(a,al,f'{pre}{i}')
# ---------- the hero that gets ripped out
def tear_set(src,mask,pre='',height=2288,margin=26,smooth=91,boost=1.18,floor=True):
    """mask: white = hero (rembg output is fine). floor=True lets the tear cut the hero off near the bottom edge. Prints the sheet's width for the engine at 3.2 tall."""
    im=Image.open(src).convert('RGB');mk=Image.open(mask);mk=(mk.split()[-1] if mk.mode=='RGBA' else mk.convert('L')).resize(im.size);k=height/im.height;S=(int(im.width*k),height);mona=np.array(im.resize(S,Image.LANCZOS));mk=np.array(mk.resize(S,Image.LANCZOS))
    b=(mk>127).astype(np.uint8);_,l,st,_=cv2.connectedComponentsWithStats(b);b=(l==1+np.argmax(st[1:,4])).astype(np.uint8);b=cv2.morphologyEx(b,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(smooth,smooth)));h,w=b.shape
    g=lev(cv2.cvtColor(mona,cv2.COLOR_RGB2GRAY),gam=.75);bw=halftone(g,8).astype(np.float32);c=np.clip((mona/255.)**.8*1.14,0,1);L=c.mean(2,keepdims=True);c=np.clip(L+(c-L)*boost,0,1)*255
    e=cv2.GaussianBlur((mk/255.*cv2.dilate(b,np.ones((9,9)))).astype(np.float32),(0,0),1.5)[...,None];full=bw*(1-e)+c*e;y,x=np.mgrid[0:h,0:w]
    d=cv2.distanceTransform(1-b,2,5)-cv2.distanceTransform(b,2,5)-margin
    if floor:d=np.maximum(d,y-(h-110))
    d=np.maximum(np.maximum(np.maximum(d,x-(w-60)),60-x),60-y)+noise(h,w,(150,60,22),11)*34+noise(h,w,(9,4),12)*5
    w1=np.clip(16+noise(h,w,(110,40),13)*26,3,60)+noise(h,w,(7,3),14)*4;w2=np.clip(18+noise(h,w,(120,45),15)*26,3,60)+noise(h,w,(7,3),16)*4;fib=np.clip(236+noise(h,w,(5,2),17)*16,190,255)[...,None]*np.array((1,.985,.95))
    pa=aa(w1-d)[...,0]*255;sv(full*aa(-d)+fib*(1-aa(-d)),pa,pre+'piece');sv(bw*aa(d)+fib*(1-aa(d)),aa(d+w2)[...,0]*255,pre+'hole');sv(full,np.full((h,w),255),pre+'full')
    sv(np.clip(226+noise(h,w,(4,2),18)*8-(255-cv2.GaussianBlur(g,(0,0),6).astype(np.float32))*.08,0,255)[...,None]*np.array((1,.965,.89)),pa,pre+'back');print(f'tear sheet {pre or "(no prefix)"}: engine width {3.2*w/h:.3f} for height 3.2')
def shards(src,pre,n=12,height=1600,dot=6,seed=5):
    g=lev(fit(grey(src),height),gam=.9);h,w=g.shape;rgb=halftone(g,dot,mix=.6).astype(np.float32);r=np.random.default_rng(seed);cols=3;rows=-(-n//cols);y,x=np.mgrid[0:h,0:w].astype(np.float32);nn=noise(h,w,(60,16,5),90)*22;meta=[]
    pts=[((i+.5+r.uniform(-.3,.3))*w/cols,(j+.5+r.uniform(-.3,.3))*h/rows) for j in range(rows) for i in range(cols)][:n];D=np.stack([np.hypot(x-a+nn,y-b+nn*.6) for a,b in pts])
    for q in range(n):
        d=np.minimum((np.min(np.delete(D,q,0),0)-D[q])/2+9,np.minimum(np.minimum(x,w-x),np.minimum(y,h-y))-10+nn*.4);al=aa(d)[...,0]*255;f=aa(d-np.clip(9+noise(h,w,(70,20),100+q)*12,2,24));im=rgb*f+CREAM*(1-f);ys,xs=np.where(al>8);b=[int(v) for v in(xs.min(),ys.min(),xs.max()+1,ys.max()+1)]
        sv(im[b[1]:b[3],b[0]:b[2]],al[b[1]:b[3],b[0]:b[2]],f'{pre}{q}');meta.append(b)
    json.dump({'w':w,'h':h,'boxes':meta},open(T+pre+'.json','w'))
def sheet(out='stills/tex.jpg',only=None):
    os.makedirs(os.path.dirname(out),exist_ok=True);fs=[f for f in sorted(glob.glob(T+'*.png')) if not only or os.path.basename(f)[:-4] in only];s=Image.new('RGB',(2400,370*-(-len(fs)//8)),(90,130,120));d=ImageDraw.Draw(s)
    for i,f in enumerate(fs):im=Image.open(f).convert('RGBA');im.thumbnail((290,345));s.paste(im,(i%8*300,i//8*370),im);d.text((i%8*300+4,i//8*370+350),os.path.basename(f),fill=(255,255,0))
    s.save(out)
