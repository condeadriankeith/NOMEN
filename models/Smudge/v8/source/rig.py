exec(open('model.py',encoding='utf-8').read())
from mathutils import Quaternion,Matrix
from math import sin,cos,pi,exp
S=.00245
def V(x,y,z=0):return Vector((x,-z,y))*S
def Q(axis,a):return Quaternion(Vector(axis),a)
def X(a):return Q((1,0,0),a)
def Y(a):return Q((0,0,1),a)
def Z(a):return Q((0,-1,0),a)
def M(p,q=Quaternion()):return Matrix.Translation(p)@q.to_matrix().to_4x4()
def around(p,q):return M(p,q)@M(-p)
exec(open("tailor.py").read())
def toggle(o,vis,frame):
 for ob in [o,*o.children_recursive]:
  if ob.type!='MESH':continue
  ob.hide_render=ob.hide_viewport=not vis
  for k in ('hide_render','hide_viewport'):ob.keyframe_insert(data_path=k,frame=frame)
sides=[(-1,'R'),(1,'L')]
exec(open('tailoring.py').read())
exec(open('cloth.py').read())
exec(open('stream.py').read())
b.ops.object.armature_add(enter_editmode=True)
rig=b.context.object;rig.name='Smudge • performance';rig.data.display_type='OCTAHEDRAL'
E=rig.data.edit_bones;E.remove(E[0])
def bone(n,a,d,p=None):
 e=E.new(n);e.head=a;e.tail=d
 if p:e.parent=E[p]
bone('Root',V(0,0),V(0,75))
hip=V(0,438);back=V(22,503);throat=V(21,633);face=V(21,689);pivot=V(0,462,165)
bone('Pelvis',hip,back,'Root');bone('Spine',back,throat,'Pelvis');bone('Neck',throat,face,'Spine');bone('Head',face,V(21,744),'Neck')
bone('Hem',V(0,410),V(0,250),'Pelvis');bone('Brush',pivot,V(-131,786,165),'Root')
pend=O['Lanyard'].parent;fringe=next(c for c in pend.children if c.type=='EMPTY')
parts={'Portrait':'Head','Mantle':'Spine','Throat':'Neck',prop.name:'Brush',pend.name:'Loop',fringe.name:'Tassel','Indigo | crown':'Curls'}
for n,o,par in [('Loop',pend,'Brush'),('Tassel',fringe,'Loop'),('Curls',O['Indigo | crown'],'Head')]:
 a=o.matrix_world.translation;bone(n,a,a+V(0,-49 if n!='Curls' else 49),par)
sides=[(-1,'R'),(1,'L')]
for side,l in sides:
 a=V(25+side*61,575);k=a+V(side*139,0);w=k+V(side*152,0)
 bone('Arm.'+l,a,k,'Spine');bone('Elbow.'+l,k,w,'Arm.'+l);bone('Wrist.'+l,w,w+V(32*side,0),'Elbow.'+l)
 a=V(-14 if side<0 else 38,438);k=a+V(0,-197);w=k+V(0,-191)
 bone('Leg.'+l,a,k,'Pelvis');bone('Knee.'+l,k,w,'Leg.'+l);bone('Foot.'+l,w,w+V(0,0,51),'Knee.'+l)
 parts['Foot '+l]='Foot.'+l;parts['Palm '+l]='Wrist.'+l
 for n,y in [('Gold drop ',40),('Eyelid ',9),('Brow ',9)]:
  o=O[n+str(side)];a=o.matrix_world.translation.copy()
  if y==9:a+=V(side*13,3 if n[0]=='E' else 13,23)
  name=n.strip()+'.'+l;bone(name,a,a+V(0,-y),'Head');parts[o.name]=name
 bone('Panel.'+l,V(75*side,431),V(133*side,245),'Hem')
 bone('Sash.'+l,V(49,465,85),V(49+16*side,398,122),'Spine')
 bone('Silk.'+l,V(49+16*side,398,122),V(49+34*side,324,161),'Sash.'+l)
 bone('Cuff.'+l,V(25+side*89,575),V(25+side*178,575),'Arm.'+l)
bone('Bristle',V(124,168,165),V(184,30,165),'Brush')
bone('Gaze',face,face+V(0,0,33),'Head')
for j in range(R):
 for i in range(C):
  p=Vector(rest[j,i])*S;bone(label(j,i),p,p+V(0,-12),'Root')
for side,l in sides:
 for i in range(6):
  p=V(38+side*(12+7*i),462-i*24,91+i*9)
  bone('Tie.'+l+'.'+str(i),p,p+V(0,-10),'Root')
b.ops.object.mode_set(mode='OBJECT')
B=rig.data.bones;P=rig.pose.bones
def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
def bind(o):
 if o.data.users>1:o.data=o.data.copy()
 n=o.name;g=None;f=None
 if o in weights:
  for i,ww in enumerate(weights[o]):
   for name,w in ww:
    if w>.0001:(o.vertex_groups.get(name) or o.vertex_groups.new(name=name)).add([i],w,'REPLACE')
  m=o.modifiers.new('Fabric cage','ARMATURE');m.object=rig
  m=o.modifiers.new('Bound edge','SOLIDIFY');m.thickness=1.7;m.offset=-.55
  return
 if o in parts8:g=[parts8[o]]
 elif n.startswith('Ink •'):
  g=['Brush','Bristle'];f=lambda p:smooth((169-p.z)/114)
 elif n.startswith('Sash '):
  l='R' if '-1' in n else 'L'
  g=['Sash.'+l,'Silk.'+l];f=lambda p:smooth((435-p.z)/75)
 elif n[:3] in ['Arm','Leg']:
  pref=n[:3];l=n[3];isarm=pref=='Arm'
  g=[pref+'.'+l,('Elbow.' if isarm else 'Knee.')+l]
  sign=1 if l=='L' else -1
  if isarm and 'Cloth' in n and max(abs(v.co.x-25) for v in o.data.vertices)<196:
   g[1]='Cuff.'+l;f=lambda p:smooth(((p.x-25)*sign-82)/78)
  elif isarm:f=lambda p:smooth(((p.x-25)*sign-61-139)/(65 if 'Skin' in n else 110)+.5)
  else:f=lambda p:smooth((241-p.z)/85+.5)
 elif n.startswith(('Pigment |','Sewn return','Indigo lining','Overlap |')):
  g=['Spine','Hem','Panel.R','Panel.L'];f=lambda p:smooth((449-p.z)/148)
 else:
  a=o
  while a and a.name not in parts:a=a.parent
  if not a:print('unbound',n);return
  g=[parts[a.name]]
 groups=[o.vertex_groups.new(name=name) for name in g]
 if not f:groups[0].add(list(range(len(o.data.vertices))),1,'REPLACE')
 else:
  for v in o.data.vertices:
   w=f(v.co);groups[0].add([v.index],1-w,'REPLACE')
   if len(g)==4:
    q=smooth(abs(v.co.x-10)/125);groups[2 if v.co.x<10 else 3].add([v.index],w*q,'REPLACE');w*=1-q
   groups[1].add([v.index],w,'REPLACE')
 m=o.modifiers.new('Performance','ARMATURE');m.object=rig;m.use_deform_preserve_volume=True
for ob in list(s.objects):
 if ob.type=='MESH':bind(ob)
exec(open("dynamics.py").read())
import numpy as np
exec(open('face.py').read())
hair=next(o for o in s.objects if o.name.startswith('Ink •'))
points=np.array([hair.matrix_world@v.co for v in hair.data.vertices if v.co.z<119])
contacts={}
def pose(f,turn,lean,dx,down,tilt,rise,push,step,headturn,nod,bank,lag,spin=0,lift=0,blink=0):
 D={'Root':Matrix.Identity(4)}
 D['Pelvis']=M(V(dx,down))@around(hip,Y(turn*.4))
 D['Spine']=M(V(dx,down))@around(back,Y(turn)@Z(lean)@X(-.025+down*-.001))
 D['Neck']=D['Spine']@around(throat,Y(headturn-turn)@Z(bank-lean)@X(nod))
 D['Head']=D['Neck']
 D['Curls']=D['Head']@around(face,Z(.055*lag))
 D['Hem']=M(V(dx*.56,down*.6,51))@around(V(0,413),Y(.09*lag)@Z(.08*lag)@X(.23))@Matrix.Diagonal((1.12,1.07,1,1))
 push+=adjust
 brush=M(V(push,rise,reach))@around(pivot,X(-pitch)@Z(tilt))
 global deflection
 deflection=hairtip.advance(-.044*speed('handle',tilt)-.019*speed('yaw',spin)-.00026*speed('elevation',rise))
 # Solve the lowest loaded strands against the plane before solving either arm.
 transform=brush@around(B['Bristle'].head_local,Z(deflection)@X(-.1*deflection))
 heights=(points*np.array(transform[2][:3])).sum(axis=1)+transform[2][3]
 low=heights.min()
 pressure=press
 correction=max(.001-low,pressure*(.001-low))
 rise+=correction/S
 brush=M(V(0,correction/S))@brush
 if press==1:
  mark=transform@Vector(points[heights<low+.008].mean(axis=0))
  mark.z=.003
  contacts[f]=mark
  print("CONTACT",f,mark,round(low+correction,4))
 # Shorten the forward reach at full extension without scaling a limb.
 for side,l in sides:
  A=D['Spine']@B['Arm.'+l].head_local
  G=brush@(V(-110,650,165) if side<0 else V(53,377,165))
  diff=G-A
  if diff.length>290*S:
   dy=math.sqrt(max(0,(290*S)**2-diff.x**2-diff.z**2))
   brush=M(Vector((0,max(0,-diff.y-dy),0)))@brush
 D['Brush']=brush
 D['Loop']=brush@around(B['Loop'].head_local,Z(-tilt*.7-.22+.26*lag)@X(-.14))
 D['Tassel']=D['Loop']@around(B['Tassel'].head_local,Z(-.18+.39*lag))
 for side,l in sides:
  for n,q in [('Gold drop',Z(-bank+.36*lag)@X(-nod)),('Brow',Z(.065*lag*side)),('Eyelid',Quaternion())]:
   name=n+'.'+l;a=B[name].head_local
   D[name]=D['Head']@around(a,q)
   if n=='Eyelid':D[name]@=M(a)@Matrix.Diagonal((1,1,1-.94*blink,1))@M(-a)
  for arm in (True,False):
   j,k,h=[a+'.'+l for a in (['Arm','Elbow','Wrist'] if arm else ['Leg','Knee','Foot'])]
   a,c,w=[B[i].head_local for i in [j,k,h]]
   base=D['Spine' if arm else 'Pelvis']@a
   target=brush@(V(-110,650,165) if side<0 else V(53,377,165)) if arm else V(-76 if side<0 else 66+step*38,50+(0 if side<0 else 25*sin(pi*step)),55 if side<0 else -52+step*20)
   if not arm:target=feet[l]
   pole=V(.85*side,-1,-.52) if arm else V(side*.045,0,1)
   u=(target-base).normalized();dist=(target-base).length
   L=(c-a).length;K=(w-c).length
   if dist>L+K+.001:print('stretch',f,j,round((dist-L-K)/S,1))
   along=(L*L-K*K+dist*dist)/(2*dist)
   mid=base+along*u+(pole-u*pole.dot(u)).normalized()*max(0,L*L-along**2)**.5
   def link(A,C,I,J):
    return M(I,(C-A).rotation_difference(J-I))@Matrix.Scale((J-I).length/(C-A).length,4,(C-A).normalized())@M(-A)
   D[j]=link(a,c,base,mid);D[k]=link(c,w,mid,target)
   D[h]=M(target,Y(-.44 if side<0 else .38)@X(sole[l]) if not arm else X(-pitch)@Z(tilt))@M(-w)
 simulate(f,D,spin,lift,turn,dx,down,tilt,rise,push)
 D['Gaze']=D['Head']
 return D
