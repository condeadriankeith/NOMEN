"""Run in Blender 4.3 with the restored Smudge_v7.blend open."""
import bpy
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

scene = bpy.context.scene
rig = next(o for o in scene.objects if o.type == 'ARMATURE')
bones = rig.pose.bones
hair = next(o for o in scene.objects if o.name.startswith('Ink •'))
grip = scene.objects['Articulated grips']
assert (scene.frame_start, scene.frame_end, scene.render.fps) == (1, 336, 24)
scene.frame_set(0)
assert grip.hide_render
assert max(abs(v - (i == j)) for p in bones for i,row in enumerate(p.matrix_basis)
           for j,v in enumerate(row)) < 1e-5
states = {}
scale_error = 0
heights = []
foot = []
for f in range(1, 338):
    scene.frame_set(f)
    assert not grip.hide_render
    if f >= 241:
        states[f] = np.array([p.matrix for p in bones] + [scene.camera.matrix_world])
    for bone in bones:
        if bone.name.startswith(('Arm.', 'Elbow.', 'Leg.', 'Knee.')):
            scale_error = max(scale_error, max(abs(x-1) for x in bone.scale))
    if 179 <= f <= 240:
        foot.append([bones['Foot.' + side].head[:] for side in 'RL'])
    if 75 <= f <= 102:
        obj = hair.evaluated_get(bpy.context.evaluated_depsgraph_get())
        coords = np.empty(len(obj.data.vertices)*3, dtype=np.float32)
        obj.data.vertices.foreach_get('co', coords)
        matrix = np.array(obj.matrix_world)
        heights.append((coords.reshape(-1,3) @ matrix[2,:3]).min()+matrix[2,3])
    if f in (75, 101, 162, 179, 241):
        for name in ('Head','Wrist.L','Wrist.R','Bristle','Foot.L','Foot.R'):
            x,y,z = world_to_camera_view(scene, scene.camera, rig.matrix_world @ bones[name].head)
            assert z > 0 and 0 < x < 1 and 0 < y < 1, (f,name,x,y)
print('Contact range and first lift', min(heights[:-1]), max(heights[:-1]), heights[-1])
print('Scale error', scale_error, 'foot drift', np.ptp(foot, axis=0).max())
print('Endpoint', abs(states[337]-states[241]).max())
print('Boundary steps', [np.linalg.norm(states[i+1]-states[i]) for i in (335,336,241)])
assert scale_error < .0001 and np.ptp(foot,axis=0).max() < .0001
assert max(abs(h-.001) for h in heights[:-1]) < .0002 and heights[-1] > .002
assert np.allclose(states[337],states[241],atol=1e-5)
loop = np.array([states[f] for f in range(241,337)]*10)
steps = np.linalg.norm(np.diff(loop,axis=0).reshape(len(loop)-1,-1),axis=1)
assert np.allclose(steps[95::96], steps[0],rtol=.05) and steps[0] > 0
print('PASS')
