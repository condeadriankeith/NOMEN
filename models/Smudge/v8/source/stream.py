def springties(D,world):
 # Two streamers, anchored separately to the waist in spine space.
 for side,l in sides:
  p=np.array([38+side*12,-91,462],float);last=apply(D['Spine'],p)
  for i in range(6):
   q=i/5
   restpt=p+[side*q*35,-45*q,-q*(98 if side<0 else 142)]
   target=apply(D['Spine'],restpt)
   n='Tie.'+l+'.'+str(i)
   previous,vel=tieState.get(n,(target,np.zeros(3)))
   v=previous+.46*vel+.62*(target-previous)+[0,0,-1.1]
   if i:
    diff=v-last;v=last+diff*(22 if side<0 else 30)/max(.01,np.linalg.norm(diff))
    a,bp=apply(D['Brush'],np.array([[138,-165,140],[-110,-165,655]]))
    limit(v,a,bp,26.)
    for leg in ['L','R']:
     limit(v,apply(D['Leg.'+leg],np.array(B['Leg.'+leg].head_local)/S),apply(D['Knee.'+leg],np.array(B['Knee.'+leg].head_local)/S),64.)
   else:v=target
   tieState[n]=(v,v-previous)
   D[n]=Matrix.Translation(Vector(v)*S)@world.to_3x3().to_4x4()@Matrix.Translation(-Vector(restpt)*S)
   last=v
def fabrics(D,world):
 p=fabric.solve(D,world)
 for j in range(R):
  for i in range(C):
   n=label(j,i)
   D[n]=Matrix.Translation(Vector(p[j,i])*S)@world.to_3x3().to_4x4()@Matrix.Translation(-Vector(rest[j,i])*S)
 springties(D,world)
