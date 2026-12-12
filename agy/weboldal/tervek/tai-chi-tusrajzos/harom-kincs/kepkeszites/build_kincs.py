"""A három kincs képei: a hat kapu kézzel festett tusíveit tekeri a kincsképek köré (2026-12-12)."""
import sys,numpy as np; sys.path.insert(0,'/home/claude/kincs-src'); from arc import wrap
from enso2 import fourier, blur, PAPER
from PIL import Image
from math import radians as R
def base(src,crop,fade_dir,seed,S=900,reach=0.22):
    rng=np.random.default_rng(seed)
    a=np.asarray(Image.open(src).convert('RGB').crop(crop).resize((S,S),Image.LANCZOS),np.float32)
    bg=np.percentile(a.reshape(-1,3),96,axis=0); a=np.clip(a/bg*PAPER,0,255)
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32); c=S/2
    r=np.hypot(xx-c,yy-c)/c; th=np.arctan2(yy-c,xx-c)%(2*np.pi)
    edge=0.83+reach*np.clip(np.cos(th-np.radians(fade_dir)),0,1)**1.5+0.06*fourier(th,7,seed)
    g=blur(rng.random((S,S)).astype(np.float32),2.2)
    t=np.clip((r-(edge-0.30))/0.36+(g-0.5)*0.5,0,1); vis=1-t*t*(3-2*t)
    return PAPER+(a-PAPER)*vis[...,None]
def strip(k,cut=None):
    s=np.load(f'strip-{k}.npy'); s=np.clip((s-0.13)/0.8,0,1)
    if cut: s=s[:cut]; s=s*np.clip(np.arange(len(s))[::-1]/80,0,1)[:,None]
    return s
jobs=[('eredeti0.webp',(0,0,675,675),135,11,'egeszseg',None,R(230),R(150),'kincs-jing.webp'),
      ('eredeti1.webp',(200,0,1000,800),90,23,'mozgas',None,R(245),R(168),'kincs-qi.webp'),
      ('eredeti2.webp',(410,10,1190,790),315,37,'onismeret',1230,R(150),R(132),'kincs-shen.webp')]
c=Image.new('RGB',(2700,900),(247,243,234))
for i,(src,crop,fd,seed,k,cut,span,rot,out) in enumerate(jobs):
    rgb=np.clip(wrap(base(src,crop,fd,seed),strip(k,cut),span,rot,0.80),0,255)
    S=rgb.shape[0]; e=np.minimum.outer(np.minimum(np.arange(S),S-1-np.arange(S)),np.minimum(np.arange(S),S-1-np.arange(S)))
    al=np.clip(e/(S*(0.20 if k=='onismeret' else 0.07)),0,1); al=al*al*(3-2*al)
    # papír kivétele: tus és szín átlátszó alapon (c = PAPER*(1-a) + ink*a)
    d=np.clip((PAPER-rgb)/PAPER,0,1).max(axis=2)
    a=np.clip((d-0.012)/0.988,0,1)
    if k=='mozgas':   # Qi (Helen, 2026-12-12): erősebb tónus
        a=a**0.78
    if k=='onismeret':   # Shen (Helen, 2026-12-12): a hold pereme lágyabb, ködbe olvadó
        from PIL import ImageFilter as _F
        hold=(rgb.mean(axis=2)>PAPER.mean()+1.5).astype(np.uint8)*255
        hold=np.asarray(Image.fromarray(hold).filter(_F.MedianFilter(9)))
        sav=np.asarray(Image.fromarray(hold).filter(_F.MaxFilter(41)),np.float32)-np.asarray(Image.fromarray(hold).filter(_F.MinFilter(15)),np.float32)
        sav=np.asarray(Image.fromarray(sav.astype(np.uint8)).filter(_F.GaussianBlur(10)),np.float32)/255
        ab=np.asarray(Image.fromarray((a*255).astype(np.uint8)).filter(_F.GaussianBlur(14)),np.float32)/255
        a=a*(1-sav)+ab*sav
    ink=np.clip((rgb-PAPER*(1-a[...,None]))/np.maximum(a,1e-3)[...,None],0,255)
    o=Image.fromarray(np.dstack([ink,a*al*255]).astype(np.uint8),'RGBA')
    o=o.resize((800,800),Image.LANCZOS); o.save(out,quality=80,alpha_quality=(90 if k=='onismeret' else 70),method=6); c.paste(o,(i*900,0),o)
c.resize((1500,500)).save('/home/claude/out12/kincs-proba5.png')
