"""Last Ferry • a non-destructive direction pass over the Smudge master, Blender 4.3."""
import bpy as b, numpy as np, random, sys
from math import *
from mathutils import Vector
from pathlib import Path
here=Path(__file__).resolve().parent
s=b.context.scene
O=b.data.objects
rig=next(o for o in s.objects if o.type=='ARMATURE')
cam=s.camera
rng=random.Random(145)
def point(o,p):
 o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def material(n,c,metal=0,glow=0):
 m=b.data.materials.new(n);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs[0].default_value=(*c,1);p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=.32
 p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=glow
 m.cycles.emission_sampling='NONE'
 return m
def obj(n,v,f,m):
 me=b.data.meshes.new(n);me.from_pydata(v,[],f);me.update()
 o=b.data.objects.new(n,me);s.collection.objects.link(o)
 for mat in m:me.materials.append(mat)
 for p in me.polygons:p.use_smooth=True
 return o
# Stacked sailcloth wraps bridge the open ends of the wrist and palm at every elbow angle.
# The right sandal was authored 24 sculpt units lateral to the ankle pivot.
for ob in O['Foot R'].children_recursive:
 if ob.type!='MESH':continue
 if ob.data.users>1:ob.data=ob.data.copy()
 delta=ob.matrix_world.to_3x3().inverted()@Vector((.00245*24,0,0))
 for pt in ob.data.vertices:pt.co+=delta
for l in ('R','L'):
 ob=O['Leg'+l+'.Skin']
 foot=ob.vertex_groups.new(name='Foot.'+l)
 for pt in ob.data.vertices:
  z=pt.co.z
  if z<65:
   w=min(1,(65-z)/16)
   ob.vertex_groups['Knee.'+l].add([pt.index],1-w,'REPLACE')
   foot.add([pt.index],w,'REPLACE')
   if z<52:pt.co.z=52+(z-52)*.49
blue=material('Night silk',(.006,.024,.084),.13)
verm=material('Lac binding',(.65,.052,.009),.18)
gold=material('Hammered brass',(.94,.38,.055),.78,.1)
for sign,l in [(-1,'R'),(1,'L')]:
 rows=[(-.103,.022,0),(-.101,.032,2),(-.096,.033,0),(-.084,.032,1),(-.079,.032,0),(-.067,.031,2),(-.064,.031,0),(-.043,.0295,2),(-.04,.03,1),(-.024,.029,0),(-.016,.03,2),(-.012,.029,0),(.003,.028,0),(.013,.024,0),(.021,.012,0),(.022,.0001,0)]
 v=[];fa=[]
 for j,(u,r,k) in enumerate(rows):
  for i in range(48):
   a=i*tau/48
   v.append(((25+sign*352)*.00245+sign*(u+.038+.002*sin(a+j*.38)),r*cos(a),575*.00245+r*sin(a)))
   if j:
    p=j*48+i;q=j*48+(i+1)%48
    fa.append([p-48,q-48,q,p][::sign])
 o=obj('Ferry knots '+l,v,fa,[blue,verm,gold])
 for p in o.data.polygons:p.material_index=rows[p.index//48][2]
 o.vertex_groups.new(name='Elbow.'+l).add(range(len(v)),1,'REPLACE')
 o.modifiers.new('Forearm','ARMATURE').object=rig
# Folded collar, stitched on the bias.
v=[];fa=[]
for j,(h,r,k) in enumerate([(595,31,0),(606,34,0),(608,34.6,2),(609,34.9,0),(614,35,0),(619,34,0),(620,34.7,2),(621,34,0),(630,33.6,0),(631,34,2),(632,33.9,1),(633,33,1),(633,29,1),(612,29,0)]):
 for i in range(96):
  t=tau*i/96;w=2.7*cos(t+j*.28)+1.1*sin(2*t+j*.12)
  v.append(tuple(Vector((22+(r+.6*w)*cos(t),(.94*r+w*.33)*sin(t),h+4*sin(t)+w))* .00245))
  if j:
   p=j*96+i;q=j*96+(i+1)%96;fa.append([p-96,q-96,q,p])
o=obj('River collar',v,fa,[blue,verm,gold])
for p in o.data.polygons:p.material_index=[0,0,2,0,0,0,2,0,0,2,1,1,1,0][p.index//96]
o.vertex_groups.new(name='Neck').add(range(len(v)),1,'REPLACE')
o.modifiers.new('Neck','ARMATURE').object=rig
# Tuck the teeth behind the lip in repose.
for p in O['Mesh_57'].data.shape_keys.key_blocks['Set mouth'].data:p.co.y+=.197
for i in [32,33,34,35,36,37,38,39,40,28,6]:
 p=b.data.materials['Material_'+str(i)].node_tree.nodes.get('Principled BSDF')
 col=p.inputs[0].default_value
 if i>=32:
  col[0]*=.75;col[1]*=.9;col[2]*=.45;p.inputs['Roughness'].default_value=.47
 elif i==28:col[:]=(.67,.51,.36,1)
 else:col[:]=(.38,.129,.026,1)
# Take the same amount off each lip layer, preserving the cheek contact.
for i in range(55,65):
 o=O['Mesh_'+str(i)]
 for k in o.data.shape_keys.key_blocks:
  for p in k.data:
   x,y,z=p.co
   p.co.x*=.89;p.co.y-=.0019*x*x
   p.co.z=-15.7+.83*(z+15.7)+.97*x/16
for i in (60,61,62,63,64):O['Mesh_'+str(i)].hide_render=True
# Stagger the brow and the eye line before letting the smile through.
def bell(f,c,w):return exp(-((f-c)/w)**2)
for action in b.data.actions:
 if action.name not in ['Preview','Idle']:continue
 for fc in action.fcurves:
  for key in fc.keyframe_points:
   f=key.co.x+(192 if action.name=='Idle' else 0)
   v=key.co.y
   if fc.data_path=='["Smile"]':
    if f<193:v=.04+.66*bell(f,46,7)+.16*bell(f,96,9)+.28*bell(f,126,10)+.7*bell(f,174,9)+.42*bell(f,193,10)
    else:v=.42-.33*bell(f,239,11)+.15*bell(f,266,7)
   if fc.data_path=='["Jaw"]':v*=.19 if f<54 or f>154 else .54
   if fc.data_path=='["Brow R"]' and f<52:v-=.25*bell(f,41,6)
   if fc.data_path=='["Look X"]' and f<52:v-=.67*bell(f,26,6)
   key.co.y=v
if 'Preview'!=rig.animation_data.action.name:
 b.ops.wm.save_as_mainfile(filepath=str(here/'build/Smudge_Character.blend'),compress=True)
 raise SystemExit
# Night palette in linear space. Preserve silhouette depth independently of the warm reflections.
for o in s.objects:
 if not o.name.startswith(('Velis','Quay')):continue
 ca=o.data.color_attributes['Paint'];a=np.empty((len(ca.data),4),'f');ca.data.foreach_get('color',a.ravel())
 xyz=np.empty((len(a),3),'f');o.data.vertices.foreach_get('co',xyz.ravel());x,y,z=xyz.T
 c=a[:,:3];red=c[:,0].copy();lum=c.mean(1);u=np.clip((z-1)/16,0,1)
 if 'haze' in o.name:
  sky=y>39;sun=red>8
  cloud=(y>37)&(y<40)
  z[cloud]+=27
  x[sun]-=16.4;z[sun]+=.57
  o.data.vertices.foreach_set('co',xyz.ravel());o.data.update()
  c[:]=lum[:,None]*[.056,.122,.28]+[.008,.017,.053]
  c[sky]=np.array([.27,.125,.216])*(1-u[sky,None])**4+[.012,.027,.105]+[.003,.038,.07]*lum[sky,None]
  c[sun]=[2.8,2.04,1.13]
 elif 'Quay' in o.name:
  c[red<.3]*=[.43,.46,.61]
  p=o.active_material.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value= .39;p.inputs['Metallic'].default_value=.36
 else:
  c[:]=lum[:,None]*([.023,.088,.26] if 'painted' in o.name else [.012,.067,.14])+[.003,.007,.023]
  if 'tide' in o.name:c[:]*=[.25,1.9,2.0]
  lit=red>(1.2 if 'meridian' in o.name else .68)
  c[lit]=red[lit,None]*[1.45,.54,.107]
 ca.data.foreach_set('color',a.ravel())
s.world.color=(.038,.064,.15)
for n,pos,w,size,col in [('Area',(-2.6,-3.1,3.8),378,2.25,(1,.58,.34)),('Area.001',(3,-1.6,2.7),148,2.4,(.27,.56,1)),('Area.002',(.8,2.45,3.2),515,1.8,(.16,.63,1))]:
 o=O[n];o.location=pos;o.data.energy=w;o.data.size=size;o.data.color=col;point(o,(.55,0,1.2))
b.ops.object.light_add(type='AREA',location=(.55,-2.7,1.95))
glow=b.context.object;glow.name='Silk bounce';glow.data.size=1.55;glow.data.color=(1,.73,.55);glow.data.energy=72;point(glow,(.61,0,1.55))
s.view_settings.look='AgX - Medium High Contrast'
s.cycles.sample_clamp_indirect=2
s.cycles.sample_clamp_direct=12
# Real lanterns across the water. Each shade has a pair of blackened end caps.
ember=material('Candle paper',(1,.34,.066),0,5)
pin=material('Firefly',(1,.52,.15),0,11)
def lamps():
 v=[];fa=[];ids=[]
 for j in range(-65,66):
  x=j*.46;y=rng.uniform(4,6.6);z=1.09+.26*sin(x*2.1)+rng.uniform(0,.09)
  r=rng.uniform(.025,.058)
  for k,(h,rad,m) in enumerate([(-1.6,.31,0),(-1.37,.6,0),(-1.29,.61,1),(-.83,.89,1),(.24,1,1),(1.21,.64,1),(1.34,.67,0),(1.51,.35,0)]):
   base=len(v)
   for i in range(10):
    t=i*tau/10;v.append((x+r*rad*cos(t),y+r*rad*sin(t),z+h*r))
    if k:
     p=base+i;q=base+(i+1)%10;fa.append((p-10,q-10,q,p));ids.append(m)
 for i in range(1500):
  x=rng.uniform(-22,22);y=rng.uniform(9,17);z=rng.uniform(-.25,3.5)
  if abs(x+5)<1.65 or z>1.4+1.32*cos(x*.72)+rng.uniform(0,.5):continue
  r=rng.uniform(.004,.034);p=len(v);v.extend([(x-r,y,z),(x,y,z-r),(x+r,y,z),(x,y,z+r)])
  fa.append((p,p+1,p+2,p+3));ids.append(rng.choice([1,2]))
 o=obj('Votive lights',v,fa,[blue,ember,pin])
 for p,k in zip(o.data.polygons,ids):p.material_index=k
lamps()
# Cuts between the pressure insert, expression, low attack and moving establishing shot.
cam.animation_data_clear();cam.data.dof.use_dof=True;cam.data.dof.aperture_blades=7
cam.data.lens=54
def shoot(f,az,h,x,y,z,up,stop,roll=0):
 d=h*54/24;cam.location=(x+d*sin(az),y-d*cos(az),z+up)
 point(cam,(x,y,z));cam.rotation_euler.rotate_axis('Z',roll)
 cam.data.dof.focus_distance=hypot(d,up)
 cam.data.dof.aperture_fstop=stop
 for k in ['rotation_euler','location']:cam.keyframe_insert(data_path=k,frame=f)
 for k in ['focus_distance','aperture_fstop']:cam.data.dof.keyframe_insert(data_path=k,frame=f)
for line in [
 (1,-.54,.51,1.47,-.61,.19,.06,3.8),(20,-.26,.593,1.59,-.61,.235,.075,3.8),
 (21,.045,.58,1.135,-.093,1.545,.023,4.1),(36,.151,.477,1.158,-.09,1.61,.016,3.6),(52,.21,.447,1.154,-.09,1.574,.014,3.5),
 (53,-.61,1.94,1.39,-.32,.961,-.39,2.1,-.04),(65,-.53,1.96,1.36,-.32,.882,-.38,2.1,-.04),
 (75,.255,2.12,1.26,-.35,.97,-.43,2.3,-.026),(82,.48,2.31,1.04,-.32,1,-.48,2.35),
 (83,.482,2.32,1.015,-.16,1.01,-.52,2),(97,.238,2.62,.46,-.11,1.11,-.32,2),
 (110,.065,2.56,.22,0,1.05,-.23,2),(121,.108,2.73,.501,0,1.32,-.51,2.5),(130,.185,2.91,.12,0,1.39,-.52,2.5),
 (140,.246,2.43,-.374,0,.942,-.08,2.15),(147,.239,2.25,-.43,-.04,.926,-.03,2.15),
 (164,.168,2.32,-.626,-.09,1.034,.052,1.8),(181,.071,2.4,-.634,-.103,1.025,.18,1.8),
 (193,.035,2.42,-.638,-.098,1.014,.224,1.8),(289,.035,2.42,-.638,-.098,1.014,.224,1.8)]:shoot(*line)
for ob in [cam,cam.data]:
 for fc in ob.animation_data.action.fcurves:
  for k in fc.keyframe_points:
   if int(k.co.x) in (20,52,82):k.interpolation='CONSTANT'
   k.handle_left_type=k.handle_right_type='AUTO_CLAMPED'
if (here/'river.py').exists():exec((here/'river.py').read_text())
s.frame_set(193);s.render.filepath='//renders/';s.cycles.samples=32
s.render.resolution_x=1728;s.render.resolution_y=800
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(here/'build/Last_Ferry.blend'),compress=True)
