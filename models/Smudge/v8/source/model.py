import bpy as b, math,sys
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
ver=sys.argv[-1]
b.ops.import_scene.gltf(filepath='neutral.glb')
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.resolution_x=600;s.render.resolution_y=750;s.render.resolution_percentage=100
s.world=b.data.worlds.new("Porcelain");s.world.color=(.72,.77,.88)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
for o in list(s.objects):
 if o.animation_data:
  for t in o.animation_data.nla_tracks:
   if t.name=='Paint sweep':o.animation_data.action=t.strips[0].action
   t.mute=True
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for p,w,col,size in [((-2,-3,4),220,(1,.82,.65),2),((3,-1,2),90,(.6,.78,1),2),((1,2,3),340,(1,.77,.46),1.5)]:
 b.ops.object.light_add(type='AREA',location=p);l=b.context.object;l.data.energy=w;l.data.color=col;l.data.size=size;aim(l,(0,0,1))
b.ops.object.camera_add(location=(0,-5,1.25));cam=b.context.object;s.camera=cam;cam.data.type='ORTHO'
def render(i,f,x,z,h):
 s.frame_set(f);cam.location=(x,-5,h+.12);aim(cam,(0,0,h));cam.data.ortho_scale=z;s.render.filepath='../output/'+i+'.png';b.ops.render.render(write_still=True)
O=b.data.objects
prop=next(o for o in s.objects if o.name.startswith('Bridge brush'))
for ob in [prop,*prop.children_recursive]:ob.hide_render=True
for ob in s.objects:
 if ob.type=='EMPTY' or ob.name.startswith(('Arm','Leg')):print(ob.name,ob.parent.name if ob.parent else '-',ob.matrix_world.translation[:])
if ver=='test':
 render('nface',1,0,.426,1.72)
 render('nbody',1,0,2.75,.98)
 render('nside',1,6,.46,1.72)
