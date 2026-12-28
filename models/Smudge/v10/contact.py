"""Measure actual wrist motion in the handle's local space, in metres."""
import bpy
from mathutils import Vector
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
hands=bpy.data.objects['Articulated grips']
assert {g.name for g in hands.vertex_groups}=={'Wrist.L','Wrist.R'}
rest={'R':Vector((-110,-165,650))*.00245,'L':Vector((53,-165,377))*.00245}
brush=rig.pose.bones['Brush']
for name,count in [('Preview',288),('Idle',96),('Walk',30),('Run',18),('Attack',32)]:
    rig.animation_data.action=bpy.data.actions[name]
    distances=[]
    for f in range(1,count+2):
        scene.frame_set(f)
        inv=brush.bone.matrix_local@brush.matrix.inverted()
        def distance(side):
            return (inv@rig.pose.bones['Wrist.'+side].head-rest[side]).length
        assert distance('R')<.0002,(name,f,'support')
        d=distance('L')
        distances.append(d)
        if d>.07:
            assert hands.data.shape_keys.key_blocks['Open fingers'].value>.25,(name,f,'closed hand')
    if name=='Attack':assert max(distances)<.0002
    if name in ('Idle','Preview'):
        assert max(distances)>.3 and distances[0]<.0002 and distances[-1]<.0002
    if name in ('Walk','Run'):assert min(distances)>.1
    print(name,'wrist travel from handle',round(min(distances),4),round(max(distances),4))
print('PASS grip and release')
