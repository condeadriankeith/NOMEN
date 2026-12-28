import bpy as b,os
from mathutils import Vector
s=b.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
s.render.resolution_x=420;s.render.resolution_y=420;s.render.resolution_percentage=100
s.cycles.samples=5;s.cycles.max_bounces=1;s.render.use_persistent_data=True
b.ops.mesh.primitive_plane_add(size=24,location=(0,0,-.001))
m=b.data.materials.new('slate');m.use_nodes=True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.055,.08,.12,1)
b.context.object.data.materials.append(m)
cam=s.camera;cam.data.lens=52;cam.data.ortho_scale=2.74;cam.data.clip_end=200
s.world.color=(.32,.42,.54)
for o in s.objects:
 if o.type=='LIGHT':o.data.energy*=1.45
for clip,frames in [('Walk',30),('Run',18),('Attack',32),('Idle',96),('Bind • open hands',1)]:
 rig.animation_data.action=b.data.actions[clip]
 cam.location=(3.21,-2.73,1.56) if clip in ['Walk','Run'] else (-.61,-3.96,1.51)
 cam.rotation_euler=(Vector((.035,0,.99))-cam.location).to_track_quat('-Z','Y').to_euler()
 for i in range(1,frames+1):
  s.frame_set(i);s.render.filepath=os.path.abspath('lab8/%s%03d.png'%(clip[:4],i));b.ops.render.render(write_still=True)
