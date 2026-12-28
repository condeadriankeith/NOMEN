import bpy as b,os,sys,json,random
from math import *
from mathutils import Vector
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=b.context.scene;cam=s.camera
rig=next(o for o in s.objects if o.type=='ARMATURE')
rig.animation_data.action=b.data.actions["Preview"];s.frame_end=288
exec(open('camera.py').read())
exec(open('velis.py').read())
for ob in s.objects:
 if ob.type=='LIGHT':
  ob.data.energy*=1.56
  if ob.location.y>0:ob.data.energy=820;ob.data.color=(1,.63,.25)
s.world.color=(.285,.37,.55)
s.view_settings.look='AgX - Medium High Contrast'
s.cycles.max_bounces=1
if os.path.exists('tide.py'):exec(open('tide.py').read())
s.frame_set(193)
for area in b.context.screen.areas:
 if area.type=="VIEW_3D":area.spaces.active.region_3d.view_perspective="CAMERA"
s.cycles.samples=24;s.render.filepath='//renders/velis_'
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('../stage8/Smudge_V8.blend'),compress=True)
s.render.resolution_percentage=58;s.cycles.samples=4
for f in [193,26,38,66,80,99,125,136,144,155,160,165,171,1]:
 s.frame_set(f);s.render.filepath=os.path.abspath('../test8/s%03d.png'%f);b.ops.render.render(write_still=True)
