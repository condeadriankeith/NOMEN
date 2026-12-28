"""V11. All modifications in rest space. Drivers and motion are saved with each asset."""
import bpy as b
from pathlib import Path
from mathutils import Vector
from math import exp, sin, cos, pi, tau
import numpy as np
s=b.context.scene
O=b.data.objects
r=next(o for o in s.objects if o.type=='ARMATURE')
action=r.animation_data.action
frame=s.frame_current
# Transfer the corneal reflection to the same surface-relative morph as the iris.
for suffix,j in [('',5),('.001',40)]:
    glint=O['Mesh_8'+suffix]
    iris=O['Mesh_'+str(j)]
    for d in list(glint.animation_data.drivers):
        glint.location[d.array_index]=float(d.driver.expression.split('+max')[0])
        glint.driver_remove('location',d.array_index)
    glint.location.y-=.29
    glint.shape_key_add(name='Rest')
    for i,axis in enumerate([0,2]):
        src=iris.data.shape_keys
        key=glint.shape_key_add(name='Aim '+str(axis))
        key.slider_min=-1
        key.slider_max=1.26
        diff=sum((p.co-q.co for p,q in zip(src.key_blocks[i+1].data,src.key_blocks[0].data)),Vector())/len(src.key_blocks[0].data)
        for p in key.data:
            for ax in range(3):p.co[ax]+=diff[ax]/glint.scale[ax]
        driver=key.driver_add('value').driver
        v=driver.variables.new();v.name='target'
        v.targets[0].id_type='KEY';v.targets[0].id=src
        v.targets[0].data_path=src.key_blocks[i+1].path_from_id('value')
        driver.expression='target'
    for k in range(j,j+3):
        eye=O['Mesh_'+str(k)]
        for d in eye.data.shape_keys.animation_data.drivers:
            d.driver.expression=d.driver.expression.replace('manual+follow','1.32*manual+follow')
        for key in eye.data.shape_keys.key_blocks:
            for p in key.data:
                p.co.z=3.58+(p.co.z-3.58)*1.10
    for k in [j-1,j+3,j+4]:
        for v in O['Mesh_'+str(k)].data.vertices:
            v.co.z=3.58+(v.co.z-3.58)*1.13
# Flesh out the extensor and calf, relaxing into the wrist and knee.
for side,sign in [('R',-1),('L',1)]:
    for v in O['Arm'+side+'.Skin'].data.vertices:
        x,y,z=v.co
        t=(x-25)*sign-200
        flex=exp(-((t-47)/33)**2)
        v.co.y*=1+.155*flex
        v.co.z+=(z-575)*.115*flex+.68*flex
    for v in O['Leg'+side+'.Cloth'].data.vertices:
        x,y,z=v.co
        v.co.y+=1.85*exp(-((z-182)/26)**2)-1.65*exp(-((z-239)/14)**2)
# Low contrast woven twill, in undeformed material coordinates.
for name in ['ArmL.Cloth','Tide • double-faced coat','LegL.Cloth','Ivory • wrapped jacket','Waist | silk','Ribbon L']:
    m=O[name].active_material
    nodes=m.node_tree.nodes;link=m.node_tree.links.new
    p=nodes.get('Principled BSDF')
    tc=nodes.new('ShaderNodeTexCoord')
    tex=nodes.new('ShaderNodeTexNoise')
    link(tc.outputs['Generated'],tex.inputs[0]);tex.inputs['Scale'].default_value=32
    wave=nodes.new('ShaderNodeTexWave');wave.bands_direction='DIAGONAL'
    wave.inputs['Scale'].default_value=73;wave.inputs['Distortion'].default_value=1.7
    link(tc.outputs['Generated'],wave.inputs[0])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=.00033
    link(wave.outputs[0],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    p.inputs['Sheen Weight'].default_value=.14
    mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
    c=p.inputs['Base Color'];mix.inputs[0].default_value=.32
    if c.is_linked:link(c.links[0].from_socket,mix.inputs[1])
    else:mix.inputs[1].default_value=c.default_value
    link(tex.outputs[0],mix.inputs[2]);link(mix.outputs[0],c)
    for i,n in enumerate([tc,tex,wave,bump,mix]):n.location=(-1050+(i+1)//2*260,-420-(i%2)*360)
# Bend follows acceleration in the tuft's local frame. Pinned root and quadratic free length.
ink=O['Ink • loaded sable']
ink.shape_key_add(name='Rest')
for ax in range(2):
    label='Sable '+str(ax)
    r[label]=0.
    key=ink.shape_key_add(name=label)
    key.slider_min=-1
    for p in key.data:
        t=min(1,max(0,(178-p.co.z)/152))
        p.co[ax]+=24*t*t
    d=key.driver_add('value').driver
    v=d.variables.new();v.name='flex';v.targets[0].id=r;v.targets[0].data_path='["'+label+'"]';d.expression='flex'
bone=r.pose.bones['Bristle']
for name,n in [('Idle',96),('Walk',30),('Run',18),('Attack',32),('Preview',288)]:
    a=b.data.actions[name];r.animation_data.action=a
    pos=[];rot=[]
    for f in range(1,n+1):
        s.frame_set(f)
        pos.append(bone.tail[:])
        rot.append(np.array((bone.matrix@bone.bone.matrix_local.inverted()).to_3x3()))
    # Pre-roll the loop independently. Ease the entrance into its steady state.
    def solve(start):
        p=np.array(pos[start:]);R=np.array(rot[start:])
        acc=np.roll(p,1,0)+np.roll(p,-1,0)-2*p
        if name=='Preview' and not start:acc[0]=acc[-1]=0
        response=[];x=np.zeros(2);v=x.copy()
        for i in list(range(len(p)))*2:
            force=np.clip((R[i].T@(-acc[i]*8+[0,0,-.24]))[:2],-1,1)
            v=.59*v+.37*(force-x);x=np.clip(x+v,-1,1)
            response.append(x*np.clip((p[i,2]-.118)/.14,0,1))
        return response[-len(p):]
    bend=solve(0)
    if name=='Preview':
        loop=solve(192);bend[192:]=loop
        for j in range(1,10):bend[192-j]=loop[-j]*(1-j/10)+bend[192-j]*(j/10)
    for ax in range(2):
        curve=a.fcurves.new('["Sable '+str(ax)+'"]')
        for f,vec in enumerate(bend+[bend[192 if name=='Preview' else 0]],1):
            curve.keyframe_points.insert(f,float(vec[ax])).interpolation='LINEAR'
    # Fast changes of attention with holds between, synchronized to the cuts.
    for axis in ['X','Z']:
        curve=a.fcurves.find('["Look '+axis+'"]')
        if not curve:continue
        cues=[(20,0,0),(26,-.12,.21),(29,-.12,.21),(31,.71,.42),(38,.67,.38),(41,.15,.18),(48,.14,.2),(50,-.28,-.08),(54,0,0),(185,0,0),(188,.24,.28)]
        idle=[(1,.24,.28),(15,.23,.28),(18,.72,.13),(23,.71,.16),(26,.11,.19),(34,0,0),(61,0,0),(68,.24,.28),(97,.24,.28)]
        keys=(cues+[(f+192,x,z) for f,x,z in idle]) if name=='Preview' else idle if name=='Idle' else []
        if keys:
            values=[(f,curve.evaluate(f)+np.interp(f,[k[0] for k in keys],[k[1 if axis=='X' else 2] for k in keys])) for f in range(1,n+2)]
            for f,x in values:curve.keyframe_points.insert(f,float(x)).interpolation='LINEAR'
r.animation_data.action=action
root=Path(__file__).resolve().parent
if 'Yun • a brushstroke given fins' in O:exec((root/'wake.py').read_text())
s.frame_set(frame)
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(root/'build'/Path(b.data.filepath).name),compress=True)
