# All effects use stage-space geometry. No camera cards, texture sequences or screen transforms.
from mathutils import Matrix
from pathlib import Path
events=json.loads(Path('../rig8/tracks.json').read_text())
tips=[Vector(p) for p in events['tips']]
rnd=random.Random(318)
def mark(f,n):s.timeline_markers.new(n,frame=f)
for f,n in [(1,'Bristles'),(34,'Recognition'),(54,'Load'),(66,'Wet contact'),(82,'Lift'),(113,'Launch'),(126,'Turn'),(139,'Impact'),(170,'Signature'),(193,'Idle'),(289,'Boundary • exclude')]:mark(f,n)
def make(name,color,power):
 m=b.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1)
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Emission Color'].default_value=(*color,1);bs.inputs['Emission Strength'].default_value=power
 bs.inputs['Roughness'].default_value=.19;bs.inputs['Metallic'].default_value=.22
 m.cycles.emission_sampling='NONE'
 return m
palette=[make('Prussian lacquer',(.004,.012,.169),.55),make('Cobalt',(.007,.068,.83),1.2),make('Azurite',(.005,.41,1),1.6),make('Silver foam',(.46,.94,1),3),make('Sun glint',(1,.48,.06),3.4)]
def filament(name,pts,width,color,start,span,tail=None,flat=1):
 data=b.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=width;data.bevel_resolution=2
 line=data.splines.new('POLY');line.points.add(len(pts)-1)
 for i,(p,q) in enumerate(zip(line.points,pts)):
  p.co=(*q,1);u=i/(len(pts)-1);p.radius=.015+sin(pi*u)**.61*(1+.11*sin(u*32))
 o=b.data.objects.new(name,data);s.collection.objects.link(o);data.materials.append(palette[color]);o.scale.z=flat
 data.bevel_factor_mapping_start=data.bevel_factor_mapping_end='SEGMENTS'
 for prop,delay in [('bevel_factor_end',0),('bevel_factor_start',tail)]:
  if delay is None:continue
  for f,val in [(start+delay,0),(start+span+delay,1)]:
   setattr(data,prop,val);data.keyframe_insert(data_path=prop,frame=f)
 for fc in data.animation_data.action.fcurves:
  for k in fc.keyframe_points:k.interpolation='LINEAR'
 return o
def tube(name,path,first,last,life,rad):
 # Parallel-transported cross section. The trailing mesh expands and collapses with age.
 N=62;M=12;frames=range(first,last+life+1,2)
 def positions(f):
  result=[];u0=max(0,(f-life-first)/(last-first));u1=min(1,max(0,(f-first)/(last-first)))
  n=Vector((0,0,1))
  for j in range(N+1):
   t=j/N;u=u0+(u1-u0)*t;p=path(u)
   tan=(path(u+.0005)-path(u-.0005)).normalized()
   n=(n-tan*tan.dot(n)).normalized();side=tan.cross(n)
   age=(f-first-u*(last-first))/life
   radius=rad*max(0,sin(pi*age))**.75*(max(0,sin(t*pi))**.42)*(.82+.19*cos(28*u+age*4))
   for k in range(M):
    a=k*tau/M+u*3.65
    result.append(p+radius*(n*cos(a)+side*.5*sin(a)))
  return result
 cols=[];polys=[]
 for j in range(N+1):
  for k in range(M):
   a=k*tau/M
   v=(.5+.5*cos(a))**3
   col=mix((.003,.018,.21),(.007,.27,1.08),v)
   if k in [1,11]:col=mix(col,(.28,1.67,2.5),.6+.3*sin(j*.34))
   cols.append(col)
   if j:
    i=j*M+k;l=j*M+(k+1)%M;polys.append((i-M,l-M,l,i))
 o=mesh(name,positions(first),polys,cols,1.13);o.visible_shadow=False
 for poly in o.data.polygons:poly.use_smooth=True
 keys=[]
 for f in frames:
  key=o.shape_key_add(name='Flow %03d'%f,from_mix=False)
  key.data.foreach_set('co',np.array(positions(f),'f').ravel());keys.append(key)
 o.data.shape_keys.use_relative=False
 for k,f in zip(keys,frames):
  k.interpolation='KEY_LINEAR'
  o.data.shape_keys.eval_time=k.frame;o.data.shape_keys.keyframe_insert(data_path='eval_time',frame=f)
 for f,h in [(1,True),(first,False),(last+life,True)]:
  o.hide_render=o.hide_viewport=h
  for prop in ('hide_render','hide_viewport'):o.keyframe_insert(data_path=prop,frame=f)
 pts=[path(i/100) for i in range(101)]
 for i in range(7):
  phase=i*2.4
  ps=[p+Vector((.48*sin(t*.14+phase),cos(t*.11+phase),sin(t*.11+phase)))*rad*sin(pi*t/100)*(.62+.15*i) for t,p in enumerate(pts)]
  filament(name+' • chisel',ps,rad*[.18,.26,.12,.08,.046,.032,.022][i],[0,1,2,1,3,3,4][i],first+i*.34,last-first,life*.74)
def sampled(points,t):
 r=min(len(points)-1.00001,max(0,t*(len(points)-1)));i=int(r)
 return points[i].lerp(points[i+1],r-i)
# The dry footprint remains fixed. Its thickness and length come from evaluated bristle contacts.
marks=[]
hair=next(o for o in s.objects if o.name.startswith('Ink •'))
for f in range(66,82):
 s.frame_set(f)
 obj=hair.evaluated_get(b.context.evaluated_depsgraph_get())
 m=obj.data
 pos=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',pos)
 mat=np.array(obj.matrix_world)
 pts=pos.reshape(-1,3)@mat[:3,:3].T+mat[:3,3]
 h=pts[:,2].min();marks.append(pts[pts[:,2]<h+.009].mean(0))
 print('FOOTPRINT',f,h,flush=True)
s.frame_set(1)
for j in range(18):
 y=(j-8.5)*.012
 pts=[(p[0]+.017*sin(j*11+i*.7),p[1]+y+.024*sin(i*.38)+.009*sin(j+.74*i),0) for i,p in enumerate(marks)]
 obj=filament('Wet stroke',pts,.013+rnd.random()*.009,[0,1,2,1,0,1][j%6],66,15,None,.09)
 obj.location.z=.003+j*.00008
# The crest peels off the ground from the final point of contact.
def wave(t):
 p=Vector(marks[-1]);return p+Vector((-2.82*t,.97*t+.43*sin(t*4),.04+1.07*t+sin(t*4.9)*.38))
tube('Broadside • curl',wave,81,101,16,.185)
def turn(t):
 p=sampled(tips[112:140],t)
 return p+Vector((-.42*sin(pi*t),.48*sin(pi*t),.1+.14*sin(t*pi)))
tube('Flight • writing in air',turn,113,139,12,.125)
def spiral(t):
 a=t*5.46-1.76;r=1.05+.83*t
 return Vector((-.55+r*cos(a),r*sin(a),.055+.82*t+.16*sin(t*6)))
tube('Reversal • tidal spiral',spiral,139,157,12,.165)
# Compound ballistics. Impact drops squash against the plane and disappear.
b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1)
template=b.context.object
drops=[]
for mat in palette:
 me=template.data.copy();me.materials.append(mat)
 for p in me.polygons:p.use_smooth=True
 drops.append(me)
b.data.objects.remove(template,do_unlink=True)
def drop(n,c):
 o=b.data.objects.new(n,drops[c]);s.collection.objects.link(o);o.visible_shadow=False;return o
def key(o,f,p,scale):
 o.location=p;o.scale=scale
 for k in ['location','scale']:o.keyframe_insert(data_path=k,frame=f)
for f,path,dt,count in [(66,lambda t:Vector(sampled([Vector(p) for p in marks],t)),15,42),(81,wave,20,56),(113,turn,26,65),(139,spiral,18,58)]:
 for i in range(count):
  t=rnd.random();start=f+dt*t;p=path(t);a=rnd.random()*tau
  v=Vector((cos(a)*.038,sin(a)*.037,.038+rnd.random()*.095))
  speed=rnd.uniform(.38,1.29);v*=speed;g=.015
  lifetime=min(22,(v.z+sqrt(v.z**2+2*g*max(p.z,.001)))/g)
  r=rnd.uniform(.005,.032);o=drop('Pigment • spray',rnd.choice([0,1,1,2,3,4]))
  for j in range(8):
   u=j/7;h=u*lifetime;q=p+v*h-Vector((0,0,.5*g*h*h))
   sz=r*sin(pi*u)**.57
   key(o,start+h,q,(sz,sz,sz*(1.3+abs(2*u-1)*1.5)))
   o.rotation_euler=(v-Vector((0,0,g*h))).to_track_quat('Z','Y').to_euler()
   o.keyframe_insert(data_path='rotation_euler',frame=start+h)
for j in range(26):
 a=j*2.4;r=rnd.uniform(.7,1.5);h=rnd.uniform(.17,.69)
 def splash(t):return Vector((-.62+r*t*cos(a),-.46+r*t*sin(a),.03+4*h*t*(1-t)))
 filament('Crown • spray',[splash(i/32) for i in range(33)],rnd.uniform(.006,.017),[1,2,3][j%3],139+j%4,10,5)
# Quiet living pigment around the settled brush. The phase wraps in 96 frames.
for j in range(12):
 o=drop('Suspended pigment',j%5)
 key(o,178,Vector((.46,-.66,.12)),(.0001,)*3)
 for i in range(-2,27):
  a=i*tau/24+j*2.4;r=.18+.054*sin(3*a+j);w=.006*(1+.67*cos(2*a+j))
  key(o,193+4*i,(.53+r*sin(a),-.66+r*cos(a),.11+.074*sin(a*2+j)),(w,w,w*1.7))
# Final signature loops up on the open side of the landscape frame.
def flourish(t):
 a=t*5.49-1.37
 return Vector((-1.16+(1.15-.36*t)*cos(a),.21+.63*sin(a*1.4),.99+(.90-.29*t)*sin(a)))
tube('Signature • the lost district',flourish,149,166,11,.105)
for frame,pos,color,power in [(80,(-.18,-.96,.43),(.08,.36,1),51),(139,(-.83,-.64,.38),(.065,.41,1),74),(160,(-.68,-.66,1.44),(.08,.64,1),34)]:
 b.ops.object.light_add(type='POINT',location=pos);light=b.context.object
 light.name='Pigment bounce';light.data.color=color;light.data.shadow_soft_size=.54
 for i,v in [(-5,0),(-1,.49),(0,1),(4,.34),(12,0)]:
  light.data.energy=v*power;light.data.keyframe_insert(data_path='energy',frame=frame+i)
