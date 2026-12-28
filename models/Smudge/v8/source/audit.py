import bpy as b,numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
s=b.context.scene;rig=next(o for o in s.objects if o.type=='ARMATURE')
hair=next(o for o in s.objects if o.name.startswith('Ink •'))
def pts(o):
 x=o.evaluated_get(b.context.evaluated_depsgraph_get());mat=np.array(x.matrix_world);v=np.empty(len(x.data.vertices)*3,'f');x.data.vertices.foreach_get('co',v)
 return v.reshape(-1,3)@mat[:3,:3].T+mat[:3,3]
for clip,n in [('Preview',288),('Walk',30),('Run',18),('Idle',96),('Attack',32)]:
 rig.animation_data.action=b.data.actions[clip]
 height=[];nearest=[];scale=[];face=[];q=[]
 for f in range(1,n+2):
  s.frame_set(f)
  p=pts(hair);height.append(p[:,2].min())
  q.append(np.array([m.matrix for m in rig.pose.bones]))
  scale.extend(abs(v-1) for m in rig.pose.bones if m.name.startswith(('Leg','Arm','Knee','Elbow')) for v in m.scale)
  face.append(list(world_to_camera_view(s,s.camera,rig.matrix_world@rig.pose.bones['Head'].head)))
  if clip=='Preview' and f in (1,38,88,109,155,171,193,241):
   print(f,tuple(np.round(face[-1],4)),round(rig['Smile'],3),round(b.data.objects['Mesh_5'].data.shape_keys.key_blocks[1].value,3),flush=True)
 print(clip,'bristle minimum',min(height),'scale error',max(scale),'endpoint',np.max(np.abs(q[-1]-q[192 if clip=='Preview' else 0])),'delta',np.max(np.abs(np.diff(q,axis=0))),flush=True)
