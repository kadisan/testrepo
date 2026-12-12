import numpy as np
from PIL import Image, ImageFilter
PAPER=np.array([247,243,234],np.float32)
def ink_map(crop):
    L=np.asarray(crop.convert('L'),np.float32)
    paper=np.asarray(crop.convert('L').filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(12)),np.float32)
    return np.clip((paper-L)/(paper-35),0,1)
def fit(ink, angs):
    H,W=ink.shape; yy,xx=np.mgrid[0:H,0:W]; best=None
    for cx in range(int(W*.35),int(W*.65),4):
      for cy in range(int(H*.4),int(H*.8),4):
        for ax in range(120,200,4):
          for ry in (0.82,0.88,0.94,1.0):
            ay=ax*ry; th=np.linspace(*angs,200); x=(cx+ax*np.cos(th)).astype(int); y=(cy+ay*np.sin(th)).astype(int)
            ok=(x>=0)&(x<W)&(y>=0)&(y<H)
            if ok.sum()<150: continue
            sc=ink[y[ok],x[ok]].mean()
            if best is None or sc>best[0]: best=(sc,cx,cy,ax,ay)
    return best
def unwrap(ink,cx,cy,ax,ay,angs,band=0.16,NT=1400,NR=120):
    th=np.linspace(angs[0],angs[1],NT); u=np.linspace(-band,band,NR)
    T,U=np.meshgrid(th,u,indexing='ij')
    x=cx+ax*(1+U)*np.cos(T); y=cy+ay*(1+U)*np.sin(T)
    from scipy.ndimage import map_coordinates
    s=map_coordinates(ink,[y,x],order=1,mode='constant')
    # fade the cut ends so nothing looks chopped
    e=np.clip(np.minimum(np.arange(NT),NT-1-np.arange(NT))/60,0,1)[:,None]
    return s*e
def wrap(img,strip,span,rot,R,band=0.16,flip=False,strength=0.92):
    S=img.shape[0]; c=S/2; yy,xx=np.mgrid[0:S,0:S].astype(np.float32)
    r=np.hypot(xx-c,yy-c)/(c*R); th=(np.arctan2(yy-c,xx-c)-rot)%(2*np.pi)
    NT,NR=strip.shape
    ti=th/span*(NT-1); ri=(r-1+band)/(2*band)*(NR-1)
    if flip: ri=(NR-1)-ri
    ok=(ti<=NT-1)&(ri>=0)&(ri<=NR-1)
    from scipy.ndimage import map_coordinates
    v=map_coordinates(strip,[np.clip(ti,0,NT-1),np.clip(ri,0,NR-1)],order=1)*ok
    tone=np.array([44,41,37],np.float32); k=(strength*v)[...,None]
    return img*(1-k)+tone*k
