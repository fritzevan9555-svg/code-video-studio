import cv2,numpy as np,json
from PIL import Image
src=open('scripts/prep.py').read();exec(src[:src.index('P=dict(')])
cut=dict(H=142,J=196,K=140,L=146,M=142,O=138);meta={}
cream=np.array((240,234,220),np.float32)
for i,(n,c) in enumerate(cut.items()):
    a=np.array(Image.open(f'web/tex/{n}.png').convert('RGBA')).astype(np.float32);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);A=a[...,3]
    r=np.where(A[c+26]>128)[0];l_,r_=r.min()+11,r.max()-11;cx=(l_+r_)/2;hw=(r_-l_)/2
    e=np.where(A[:c].max(0)>128)[0];bw=(e.max()-e.min())/2
    line=c-14*np.clip(np.abs(x-cx)/bw,0,1)**2                      # brim dips in the middle
    hat=a.copy();hat[...,3]=A*np.clip(line-y+.5,0,1);t=c+4;Image.fromarray(hat[:t].astype(np.uint8)).save(f'web/tex/hat{n}.png');meta[n]=t/h
    dome=(((x-cx)/hw)**2+((y-(c+14))/(hw*1.08))**2<1)&(y<c+16);keep=(A>128)&(y>=line)&((np.abs(x-cx)<hw+11)|(y>c+40))
    g=np.clip(38+noise(h,w,(60,14,5),300+i)*26+np.clip((c-hw*.75-y)/hw,0,1)*60,12,120).astype(np.uint8);hr=halftone(g,7,mix=.5).astype(np.float32)
    core=np.where(dome,255,0).astype(np.uint8);rim=cv2.dilate(core,cv2.getStructuringElement(2,(21,21)));rim=cv2.GaussianBlur(rim,(0,0),.9)/255.;co=(cv2.GaussianBlur(core,(0,0),.9)/255.)[...,None]
    o=a.copy();base=np.where(keep[...,None],a[...,:3],cream);inside=np.where(keep&(y>line+3),1,0)
    o[...,:3]=hr*co+base*(1-co);o[...,3]=np.maximum(np.where(keep,A,0),rim*255*(y<c+16));Image.fromarray(o.clip(0,255).astype(np.uint8)).save(f'web/tex/bare{n}.png')
json.dump(meta,open('web/tex/hats.json','w'));print(meta)
s=Image.new('RGB',(2100,700),(90,130,120))
for i,n in enumerate(cut):
    for j,p in enumerate(('hat','bare')):
        im=Image.open(f'web/tex/{p}{n}.png');im=im.crop((0,0,im.width,min(460,im.height)));im.thumbnail((340,440));s.paste(im,(i*350,j*230),im)
s.save('stills/hats.png')
