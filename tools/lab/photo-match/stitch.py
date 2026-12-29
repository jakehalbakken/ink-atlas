import json,os,numpy as np,cv2
RD=os.environ.get('RD','ring')
from PIL import Image
m=json.load(open(RD+'/meta.json'));GW,GH,ids=m['GW'],m['GH'],m['ids'];n=len(ids)
I=[np.fromfile(RD+f'/{i}.map',np.uint8).reshape(GH,GW,3).astype(np.float32) for i in ids];Wt=[np.fromfile(RD+f'/{i}.w',np.float32).reshape(GH,GW) for i in ids];TU=[np.fromfile(RD+f'/{i}.tu',np.float32).reshape(GH,GW,2) for i in ids]
gx,gy=np.meshgrid(np.arange(GW),np.arange(GH));wrap=lambda d:(d+GW/2)%GW-GW/2
def fill(im,w): # close the little gaps the forward draw leaves
  k=np.ones((3,3));a=cv2.filter2D((w>0).astype(np.float32),-1,k,borderType=cv2.BORDER_REFLECT);b=cv2.filter2D(im*(w>0)[...,None],-1,k,borderType=cv2.BORDER_REFLECT)/np.maximum(a,1)[...,None]
  o=np.where((w>0)[...,None],im,b);return o,np.where(w>0,w,np.where(a>=3,.3,0))
dark=[]
for k in range(n):
  I[k],Wt[k]=fill(I[k],Wt[k]);g=I[k].mean(2);v=(Wt[k]>0).astype(np.float32);bl=cv2.GaussianBlur(g*v,(0,0),12)/np.maximum(cv2.GaussianBlur(v,(0,0),12),1e-3);r=np.clip(1-g/np.maximum(bl*1.12,1),0,1)*v;dark.append(cv2.GaussianBlur(r,(0,0),1.2))
def err(k,s): # mm away from the true skin, after shift s
  t=TU[k];ok=(t[...,0]>=0)&(Wt[k]>.3)&(t[...,1]>45)&(t[...,1]<215);return wrap(gx+s[0]-t[...,0])[ok],(gy+s[1]-t[...,1])[ok]
E0=[err(k,(0,0)) for k in range(n)]
def rel(a,b): # shift of b that best lines it up with a
  best=(-9,0,0)
  for du in range(-34,35,1):
    B=np.roll(dark[b],du,1);V=np.roll(Wt[b],du,1)
    for dy in range(-22,23,1):
      A=dark[a][25:GH-25];b2=B[25-dy:GH-25-dy];ov=(Wt[a][25:GH-25]>.25)&(V[25-dy:GH-25-dy]>.25);c=ov.sum()
      if c<2500: continue
      x=A[ov];y=b2[ov];x=x-x.mean();y=y-y.mean();d=np.sqrt((x*x).sum()*(y*y).sum());s=(x*y).sum()/d if d>0 else -1
      if s>best[0]:best=(s,du,dy)
  return best
from multiprocessing import Pool
def job(p):return p,rel(*p)
pairs=[(k,(k+1)%n) for k in range(n)]
with Pool(4) as P: R=P.map(job,pairs)
A=[];bx=[];by=[]
for (a,b),(s,dx,dy) in R:
  tx=np.median(E0[a][0])-np.median(E0[b][0]);ty=np.median(E0[a][1])-np.median(E0[b][1]);print(f'{ids[a]} to {ids[b]}: match {s:.2f}, moved {dx},{dy} mm, should be {tx:.0f},{ty:.0f}')
  r=np.zeros(n);r[b]=1;r[a]=-1;w=max(0,s)**2;A.append(r*w);bx.append(dx*w);by.append(dy*w)
r=np.zeros(n);r[0]=1;A.append(r);bx.append(0);by.append(0);S=np.stack([np.linalg.lstsq(np.array(A),np.array(q),rcond=None)[0] for q in (bx,by)],1)
def rep(tag,S):
  e=[err(k,S[k]) for k in range(n)];X=np.concatenate([q[0] for q in e]);Y=np.concatenate([q[1] for q in e]);d=np.hypot(X,Y);d2=np.hypot(X-np.median(X),Y-np.median(Y));print(tag,f'middle {np.median(d):.1f} mm off, 90% within {np.percentile(d,90):.1f} | after one drag of the whole band: middle {np.median(d2):.1f}, 90% within {np.percentile(d2,90):.1f}')
rep('each photo where its own fit puts it:',np.zeros((n,2)));rep('lined up with each other:',S)
def fuse(S):
  o=np.zeros((GH,GW,3));t=np.zeros((GH,GW,1))
  for k in range(n):
    M=np.float32([[1,0,S[k][0]],[0,1,S[k][1]]]);a=np.concatenate([I[k]]*3,1);w=np.concatenate([Wt[k]]*3,1);a=cv2.warpAffine(a,M,(3*GW,GH))[:,GW:2*GW];w=cv2.warpAffine(w,M,(3*GW,GH))[:,GW:2*GW]**4
    o+=a*w[...,None];t+=w[...,None]
  return np.where(t>1e-6,o/np.maximum(t,1e-6),255).astype(np.uint8)
T=np.fromfile(RD+'/truth.map',np.uint8).reshape(GH,GW);tr=np.where(T[...,None]==1,40,np.where(T[...,None]==2,225,255)).astype(np.uint8).repeat(3,2)
s=np.full((GH*3+20,GW,3),255,np.uint8);s[:GH]=fuse(np.zeros((n,2)));s[GH+10:2*GH+10]=fuse(S);s[2*GH+20:]=tr;Image.fromarray(s).resize((GW*4,(GH*3+20)*4)).save(RD+'/stitch.png')
