"""Check continuity of the character performance, camera and fish at the idle wrap."""
import bpy
import numpy as np
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
fish=bpy.data.objects['Yun • a brushstroke given fins']
def sample(f):
    scene.frame_set(f)
    obj=fish.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return dict(pose=np.array([p.matrix for p in rig.pose.bones]),
                expression=np.array([rig[k] for k in ['Smile','Jaw','Look X','Look Z','Camera follow']]),
                camera=np.array(scene.camera.matrix_world),
                fish=np.array(obj.matrix_world),
                fins=np.array([v.co[:] for v in obj.data.vertices]))
a=sample(193)
c=sample(289)
for name in a:
    diff=np.abs(a[name]-c[name]).max()
    print(name,diff)
    assert diff<1e-4,name
print('PASS idle boundary')
