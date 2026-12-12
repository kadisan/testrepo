import numpy as np
from PIL import Image, ImageFilter
PAPER=np.array([247,243,234],np.float32)
def fourier(x, k, seed, period=2*np.pi):
    r=np.random.default_rng(seed); y=np.zeros_like(x)
    for f in range(1,k+1): y+=r.normal()/f*np.cos(f*x*2*np.pi/period+r.uniform(0,6.28))
    return y/ (np.abs(y).max()+1e-9)
def blur(a,s): return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s)),np.float32)/255
def make(src,out,crop,a0,span,R=0.80,W=0.11,fade_dir=270,fade_reach=0.22,seed=1,S=1000):
    rng=np.random.default_rng(seed)
    im=Image.open(src).convert('RGB').crop(crop).resize((S,S),Image.LANCZOS)
    a=np.asarray(im,np.float32); bg=np.percentile(a.reshape(-1,3),96,axis=0); a=np.clip(a/bg*PAPER,0,255)
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32); c=S/2
    dx,dy=xx-c,yy-c; r=np.hypot(dx,dy)/c; th=np.arctan2(dy,dx)%(2*np.pi)
    # soft irregular fade, reaching further toward the subject direction
    toward=np.cos(th-np.radians(fade_dir))
    edge=0.83+fade_reach*np.clip(toward,0,1)**1.5+0.06*fourier(th,7,seed)
    grain=blur(rng.random((S,S)).astype(np.float32),2.2)
    t=np.clip((r-(edge-0.30))/0.36+(grain-0.5)*0.5,0,1); vis=1-t*t*(3-2*t)
    img=PAPER+(a-PAPER)*vis[...,None]
    # brush: bristles along the arc
    rel=(th-a0)%(2*np.pi); rel=np.where(rel>np.pi*1.9,rel-2*np.pi,rel)  # allow small negative for cap
    p=rel/span
    Rr=R+0.018*fourier(th,4,seed+3)
    press=1+0.18*fourier(p*2*np.pi,5,seed+5)
    w=W*press*np.clip(1-p,0,1)**0.45*np.where(p<0.05,0.75+0.25*np.sin(np.clip(p/0.05,0,1)*np.pi/2),1)
    cap=0.035
    capf=np.where(p<0,np.sqrt(np.clip(1-(p/cap)**2,0,1)),1.0)
    w=w*capf; w=np.where((p>-cap)&(p<1),w,0)
    u=(r-Rr)/np.maximum(w/2,1e-5)                       # -1..1 across stroke
    K=46; k=np.clip(np.round((u+1)/2*(K-1)),0,K-1).astype(int)
    ctr=k/(K-1)*2-1; db=np.abs(u-ctr)*(K-1)/2            # distance to bristle centre in bristle units
    pend=np.clip(rng.uniform(0.55,1.05,K)-0.35*np.abs(np.linspace(-1,1,K))**2,0.25,1.05)
    dens=np.clip(rng.uniform(0.25,1.0,K)**0.7,0,1)
    alive=np.clip((pend[k]-p)/0.06,0,1)
    along=np.clip(0.8+0.35*np.sin(p*40+k*1.7)*np.sin(p*13+k*0.9),0,1)
    bri=np.exp(-(db/0.62)**2)*dens[k]*alive*along
    inside=(np.abs(u)<=1)&(w>0)
    ink=np.where(inside,bri,0)
    fine=blur(rng.random((S,S)).astype(np.float32),0.9)
    ink*=np.clip(1.25-0.6*p-(fine-0.5)*2.6*np.clip(p+0.1,0.15,1)-(grain-0.5)*1.0,0,1)
    ink=blur(np.clip(ink,0,1),0.7)
    tone=np.array([40,38,34],np.float32); k_=0.88*ink[...,None]
    img=img*(1-k_)+tone*k_
    Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(out,quality=86,method=6)
