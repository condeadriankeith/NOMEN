# Canal district. Static solids are batched by depth; color varies with façade orientation.
import random, numpy as np
rng=random.Random(817)
def tint(c,t):return tuple(max(0,x*t) for x in c)
def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def mesh(n,pts,polys,col,emission=1):
 me=b.data.meshes.new(n);me.from_pydata(pts,[],polys);me.update()
 o=b.data.objects.new(n,me);s.collection.objects.link(o)
 ca=me.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
 ca.data.foreach_set('color',np.asarray([(*v,1) for v in col],'f').ravel())
 m=b.data.materials.new(n);m.use_nodes=True;nt=m.node_tree
 att=nt.nodes.new('ShaderNodeVertexColor');att.layer_name='Paint'
 if emission:
  p=nt.nodes.new('ShaderNodeEmission');p.inputs[1].default_value=emission
  nt.links.new(att.outputs[0],p.inputs[0]);nt.links.new(p.outputs[0],nt.nodes.get('Material Output').inputs[0])
 else:
  p=nt.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.56;nt.links.new(att.outputs[0],p.inputs[0])
 m.cycles.emission_sampling='NONE';me.materials.append(m)
 return o
V=[];F=[];C=[]
def quad(a,c,d,e,col):
 k=len(V);V.extend([a,c,d,e]);F.append((k,k+1,k+2,k+3));C.extend([col]*4 if isinstance(col[0],(int,float,np.floating)) else col)
def batch(n,lit=False):
 if not lit and 'haze' not in n:
  for i,(x,y,z) in enumerate(V):
   f=min(1,max(0,(y-6)/14))
   a=.12+.32*f if y>6 else .018
   sun=exp(-((x-1.5)**2*.024+(z-4.4)**2*.067))
   C[i]=mix(tint(C[i],.53+.32*sun),(.19+.85*sun,.29+.49*sun,.425+.16*sun),a+.23*sun)
 o=mesh(n,V,F,C,0 if lit else 1);V.clear();F.clear();C.clear()
 if not lit:o.visible_shadow=False
 return o
def box(x,y,z,w,d,h,c):
 X=x+w*.5;x-=w*.5;Y=y+d*.5;y-=d*.5;Z=z+h
 quad((x,y,z),(X,y,z),(X,y,Z),(x,y,Z),[tint(c,.67),tint(c,.77),c,tint(c,1.03)])
 quad((X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z),tint(c,1.36))
 quad((x,Y,z),(x,y,z),(x,y,Z),(x,Y,Z),tint(c,.47))
 quad((x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z),tint(c,1.45))
def tower(x,y,z,r,rows,count=16):
 for (z1,r1,c),(z2,r2,_) in zip(rows,rows[1:]):
  for i in range(count):
   a=i*tau/count;u=(i+1)*tau/count
   def p(t,k,h):return (x+r*k*cos(t),y+r*k*sin(t),z+r*h)
   co=tint(c,.68+.54*cos(a+.73)+.18*sin(4*a)**2)
   quad(p(a,r1,z1),p(u,r1,z1),p(u,r2,z2),p(a,r2,z2),co)
def circle(x,y,z,r,th,c,N=64):
 for i in range(N):
  a=tau*i/N;u=tau*(i+1)/N
  def p(k,v):return (x+k*cos(v),y,z+k*sin(v))
  quad(p(r,a),p(r,u),p(r-th,u),p(r-th,a),c)
def stroke(a,c,w,col):
 dx=c[0]-a[0];dz=c[2]-a[2];r=w/max(.0001,hypot(dx,dz))
 u=Vector((-dz*r,0,dx*r));a=Vector(a);c=Vector(c);quad(a-u,c-u,c+u,a+u,col)
# Painted cloud banks and a glowing sun across a gridded cyclorama.
def sky(x,z):
 v=max(0,min(1,(z-1)/23))
 co=mix((1.5,1.12,.68),(.048,.22,.56),min(1,v**.55))
 d=hypot((x-3.7)*.78,z-7.5)
 return mix(co,(5.4,2.9,.85),.88*exp(-d/4.8))
for i in range(116):
 for j in range(32):
  x=i*1.5-87;z=j*1.25-6
  p=[(x,44,z),(x+1.5,44,z),(x+1.5,44,z+1.25),(x,44,z+1.25)]
  quad(*p,[sky(a,c) for a,_,c in p])
circle(3.7,43,7.5,1.46,1.46,(16,9,3))
for i in range(23):
 x=rng.uniform(-35,35);z=rng.uniform(5,17)
 for k in range(8):
  w=rng.uniform(1,5);h=rng.uniform(.23,1.7);u=x+rng.uniform(-6,6)
  for j in range(16):
   a=j*pi/16;d=a+pi/16
   p=(u+w*cos(a),39-i*.01,z+h*sin(a));q=(u+w*cos(d),39-i*.01,z+h*sin(d))
   col=mix(sky(u,z),(1.8,1.41,1.12),.62)
   quad((p[0],p[1],z-.16),p,q,(q[0],p[1],z-.16),[sky(u,z),col,col,sky(u,z)])
for layer in range(3):
 y=34-4*layer
 for i in range(-170,170):
  def h(k):return 4.5+1.85*sin(k*.091+layer*3)+1.26*cos(k*.31)+.57*cos(k*.82+layer)+.16*cos(k*3)-layer*.78
  shadow=(.25-.056*layer,.4-.075*layer,.56-.08*layer)
  quad((i*.36,y,-2),(i*.36,y,h(i)),((i+1)*.36,y,h(i+1)),((i+1)*.36,y,-2),[(.68,.66,.54),shadow,shadow,(.68,.66,.54)])
batch('Velis • morning haze')
cream=(.82,.58,.33);teal=(.03,.22,.23);slate=(.064,.105,.184);metal=(1.6,.77,.16);window=(.038,.073,.139)
for layer in range(2):
 for i in range(-39,40):
  x=i*.65+rng.random()*.3;y=19-6*layer+rng.uniform(-.7,.7)
  w=rng.uniform(.51,1.27);z=rng.uniform(.56,2.26)+(.6 if layer==0 else 0)+.61*cos(x*1.35)
  fog=(.34,.45,.55) if layer==0 else (.153,.235,.327)
  wall=mix(cream,fog,.49+.31*rng.random());roof=mix(rng.choice([teal,(.61,.18,.067),slate]),fog,.55)
  box(x,y,-1,w,.86,z+1,wall);box(x,y,z,w*1.15,1,.09,roof)
  tower(x,y,z+.08,w,[(0,.77,roof),(.14,.62,roof),(.46,.01,metal)],4)
  for j in range(3):
   for u in [-.26,0,.26]:
    box(x+u*w,y-.44,z-.41-.58*j,.083,.03,.22,metal if rng.random()<.081 else tint(fog,.72))
  if i%6==0:
   tower(x,y,z,.33,[(0,1,wall),(1.74,1,roof),(1.85,1.1,cream),(2,1,teal),(2.92,.57,metal),(3.2,.18,metal),(4.52,.001,metal)])
batch('Velis • painted roofs')
# Arcade with voussoirs, shadowed inset and striped parapets.
def bridge(y,z,span):
 for i in range(-12,13):
  x=i*span-.65;r=span*.423
  for j in range(27):
   a=j*pi/27;u=(j+1)*pi/27
   p=(x+r*cos(a),y,z+r*sin(a));q=(x+r*cos(u),y,z+r*sin(u))
   quad(p,q,(q[0],y,z+r+.25),(p[0],y,z+r+.25),[(.063,.125,.17),(.063,.125,.17),(.37,.304,.217),(.37,.304,.217)])
   quad(p,q,(q[0],y+.67,q[2]),(p[0],y+.67,p[2]),(.025,.054,.088))
   quad((p[0],y-.018,p[2]),(q[0],y-.018,q[2]),(x+(r+.126)*cos(u),y-.018,z+(r+.126)*sin(u)),(x+(r+.126)*cos(a),y-.018,z+(r+.126)*sin(a)),tint(cream,.63+.16*cos(j*4)))
  box(x+span*.5,y+.26,-2,.159*span,.65,2+z+r+.25,slate)
  box(x+span*.5,y+.16,z+r-.25,.218*span,.82,.61,(.38,.29,.19))
  for n in range(10):box(x+span*(n/10-.5),y+.09,z+r+.29,.038,.045,.24,slate)
 for dz,h,c in [(.21,.15,cream),(.36,.036,metal),(.53,.049,cream)]:
  box(0,y+.05,z+r+dz,50,.35,h,c)
bridge(7.5,-.58,2.78)
def belfry(x,y,z,r):
 tower(x,y,z,r,[(-4,1,slate),(0,1,cream),(.22,1.1,slate),(.34,.87,cream),(2.6,.87,metal),(2.68,1.05,teal),(2.82,.96,cream),(3.12,.83,teal),(3.47,.78,teal),(3.84,.53,metal),(4.13,.14,metal),(5.13,.01,metal)],24)
 for j in range(14):
  a=j*tau/14
  box(x+.86*r*sin(a),y+.86*r*cos(a),z+.4*r,.11*r,.11*r,2.19*r,metal)
  stroke((x+.83*r*sin(a),y+.83*r*cos(a),z+3.12*r),(x+.1*r*sin(a),y+.1*r*cos(a),z+4.16*r),.008,metal)
 cz=z+r*1.64
 for rad,co,k in [(1.01,slate,1),(.91,metal,2),(.82,window,3),(.76,(2.85,1.84,.63),4)]:circle(x,y-r*(1+k*.02),cz,r*rad,r*rad,co)
 for j in range(12):
  a=tau*j/12
  stroke((x+.72*r*cos(a),y-1.1*r,cz+.72*r*sin(a)),(x+.57*r*cos(a),y-1.1*r,cz+.57*r*sin(a)),.016*r,slate)
 for a,L in [(.87,.62),(2.51,.4)]:
  stroke((x,y-1.12*r,cz),(x+L*r*cos(a),y-1.12*r,cz+L*r*sin(a)),r*.037,slate)
belfry(-4.66,8.53,.87,.48)
for i in range(45):
 x=rng.uniform(-13,13);y=rng.uniform(8.6,10.8);r=rng.uniform(.12,.26)
 if abs(x+4.66)<.74:continue
 tower(x,y,.75,r,[(0,.28,slate),(2,1,(.027,.135,.127)),(4,.85,(.036,.194,.182)),(8,.01,teal)],7)
batch('Velis • the meridian clock')
for i in range(-90,90):
 x=i*.23
 for j in range(43):
  y=1.63+j*.21;v=.04*sin(i*.44+j*.93)+.025*cos(j*1.13-i*.2)
  co=mix((.013,.077,.145),(.068,.39,.425),.12+.58*j/43+v*2)
  def water(a,c):return (a,c,-.36+.028*sin(5*c+2*a)+.017*cos(7*a-c))
  quad(water(x,y),water(x+.23,y),water(x+.23,y+.21),water(x,y+.21),co)
  if rng.random()<.13:
   u=water(x,y);w=rng.uniform(.04,.26)
   quad((x,y,u[2]+.025),(x+w,y,u[2]+.03),(x+w,y+.02,u[2]+.03),(x,y+.02,u[2]+.025),tint((1.4,.97,.45) if abs(x+3)<1 else (.41,.74,.88),rng.random()))
batch('Velis • tide')
# Bridge foreground and inlaid marble.
for j in range(-11,5):
 for i in range(-6,7):
  x=i*1.32+(j%2)*.66
  box(x,j*.391,-.19,1.316,.389,.189,tint((.088,.079,.081),rng.uniform(.79,1.23)))
for x in (0,1.31):
 for r in (.916,.94):
  for j in range(168):
   a=tau*j/168;c=tau*(j+1)/168
   def at(t,r):return (x+r*sin(t),r*cos(t),.0006)
   quad(at(a,r),at(c,r),at(c,r+.006),at(a,r+.006),(.9,.39,.067))
box(0,1.826,-.04,16,.13,.12,(.49,.32,.18))
batch('Quay • basalt and brass',True)
