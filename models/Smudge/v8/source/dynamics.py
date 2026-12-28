# One-dimensional damped spring in radians with four integration steps per frame.
class Spring:
 def __init__(self,k,c,limit):
  self.x=self.v=0.;self.k=k;self.c=c;self.limit=limit
 def advance(self,target):
  for _ in range(4):
   self.v+=(self.k*(target-self.x)-self.c*self.v)/96
   self.x+=self.v/96
   if abs(self.x)>self.limit:self.x=self.limit*(1 if self.x>0 else -1);self.v=0.
  return self.x
hem=Spring(118,14,.19);pleat=Spring(130,12,.29);silk=Spring(68,7,.7);end=Spring(83,7,.68)
loop=Spring(126,13,.92);fray=Spring(77,8,.83);hairtip=Spring(225,16,.38)
cuffs=[Spring(144,14,.23),Spring(137,14,.23)]
last={};tips=[]
def speed(key,x):
 v=(x-last.get(key,x))*24;last[key]=x;return v
def simulate(f,D,spin,lift,turn,dx,down,tilt,rise,push):
 omega=speed('spin',spin);rot=speed('twist',turn)
 vy=speed('vert',down+lift);vx=speed('side',dx)
 shaft=speed('shaft',tilt);up=speed('brush',rise)
 sway=hem.advance(-.019*omega-.042*rot-.00032*vx)
 opening=pleat.advance(.023*abs(omega)+.00036*vy)
 lag=silk.advance(1.67*sway-.00072*vx+.017*sin(2*pi*(f-241)/32))
 flick=end.advance(.67*lag-.09*silk.v)
 drape=M(V(dx*.64,down*.82,0))@around(V(0,453),Y(sway)@Z(.42*sway)@X(.035+opening*.28))@Matrix.Diagonal((1.1,1.08,1,1))
 D['Hem']=drape
 for side,l in sides:
  p=B['Panel.'+l].head_local
  D['Panel.'+l]=drape@around(p,Z(side*(.09+opening*.65))@Y(.26*sway))
  q=B['Sash.'+l].head_local
  D['Sash.'+l]=D['Spine']@around(q,Z(lag*(.86+side*.14))@X(-.08-.12*abs(flick)-.21*exp(-((f-179)/5)**2)))
  D['Silk.'+l]=D['Sash.'+l]@around(B['Silk.'+l].head_local,Z(flick)@X(.08-opening*.29))
  c=cuffs[side>0].advance(-.026*shaft-.017*omega+.00023*vy*side)
  D['Cuff.'+l]=D['Arm.'+l]@around(B['Cuff.'+l].head_local,Z(c))
 a=loop.advance(-tilt-.23-.053*shaft-.031*omega)
 btm=fray.advance(-.52*(a+tilt)-.08*loop.v-.014*omega)
 D['Loop']=D['Brush']@around(B['Loop'].head_local,Z(a)@X(-.17))
 D['Tassel']=D['Loop']@around(B['Tassel'].head_local,Z(btm)@X(-.14))
 bend=deflection
 D['Bristle']=D['Brush']@around(B['Bristle'].head_local,Z(bend)@X(-.1*bend))
 world=M(V(travel,lift,advance))@M(Vector((0,0,0)),Y(spin))
 for n in D:D[n]=world@D[n]
 fabrics(D,world)
 tips.append(D['Bristle']@V(123,6,165))
