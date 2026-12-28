# Position-based dynamics. Solve in world space so even pure root acceleration moves the fabric.
import numpy as np
def apply(T,p):
 return p @ np.array(T.to_3x3()).T + np.array(T.translation)/S
def limit(p,a,b,r):
 d=b-a
 c=a+np.clip(((p-a)*d).sum(-1,keepdims=True)/(d@d+1e-8),0,1)*d
 delta=p-c
 p+=delta*np.maximum(0,r/np.maximum(np.linalg.norm(delta,axis=-1,keepdims=True),.0001)-1)
def length(p,q,L,w):
 delta=p-q
 p-=w*delta*(1-L/np.maximum(np.linalg.norm(delta,axis=-1,keepdims=True),.001))
def norm(a):return np.linalg.norm(a,axis=-1,keepdims=True)
class Fabric:
 def __init__(self):
  self.p=None
  self.l1=norm(rest[1:]-rest[:-1]);self.l2=norm(rest[:,1:]-rest[:,:-1])
 def solve(self,D,world):
  w=np.linspace(0,1,R)[:,None,None]
  top=apply(D['Spine'],rest)
  base=apply(D['Pelvis'],rest)
  target=top*(1-w**.5)+base*w**.5
  def bonept(n):return np.array(D[n]@B[n].head_local)/S
  obstacles=[]
  for l in ['R','L']:
   k=bonept('Knee.'+l)
   obstacles.extend([(bonept('Leg.'+l),k,59),(k,bonept('Foot.'+l),58)])
  handle=apply(D['Brush'],np.array([[132,-165,145],[-78,-165,647]]))
  obstacles.append((*handle,26))
  if self.p is None:
   self.frame=world.copy();self.p=target.copy();self.v=np.zeros_like(target);self.prev=target.copy()
  delta=world@self.frame.inverted()
  self.p+=.94*(apply(delta,self.p)-self.p)
  self.prev=apply(delta,self.prev);self.v=self.v@np.array(delta.to_3x3()).T
  self.frame=world.copy()
  p=self.p
  for sub in range(4):
   goal=self.prev+(target-self.prev)*((sub+1)/4)
   old=p.copy()
   p+=self.v*.90
   p[:,:,2]-=.38
   p+=(goal-p)*(.19-.158*w)
   for it in range(3):
    p[0]=goal[0]
    length(p[1:],p[:-1],self.l1,.62)
    length(p[:,:-1],p[:,1:],self.l2,.29)
    length(p[:,1:],p[:,:-1],self.l2,.29)
    p[1:-1]+=.032*(p[:-2]+p[2:]-2*p[1:-1])
    for a,b,r in obstacles:limit(p[1:],a,b,r)
    p[:,:,2]=np.maximum(p[:,:,2],12)
   self.v=p-old
   self.v*=np.minimum(1,16/np.maximum(norm(self.v),.0001))
  self.prev=target
  return p.copy()
