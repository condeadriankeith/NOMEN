"""Bake Smudge V11 for the common WebGL and CPU game renderer. Blender 4.3."""
import bpy as b
from mathutils.kdtree import KDTree
from pathlib import Path
import json, struct, numpy as np
s=b.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
bones=list(rig.pose.bones)
index={p.name:i for i,p in enumerate(bones)}
rig.data.pose_position='REST'
s.frame_set(1)
items=sorted((o for o in s.objects if o.type=='MESH' and not o.hide_render),key=lambda o:o.name)
# Simplify the original panels independently, retaining paint and skin weights.
for o in items:
    n=len(o.data.vertices)
    target=max(14,n*.063)
    if o.data.shape_keys:target=max(140,n*.11)
    if o.name.startswith(('Ferry knots','River collar')):target=n
    if o.name.startswith('Ink •'):target=1650
    if o.name.startswith('Tide •'):target=1040
    if o.name.startswith('Articulated'):target=1320
    if o.name.startswith(('ArmL.Cloth','ArmR.Cloth')):target=690
    if o.name.startswith('Mesh_') and o.name[5:].isdigit() and int(o.name[5:]) in range(309,325):target=54
    if o.active_material.name in ['Material_70','Material_71','Material_72']:target=min(54,target)
    if o.name.startswith(('LegL.', 'LegR.', 'ArmL.', 'ArmR.')):target=n
    if o.name.startswith('Mesh_') and int(o.name[5:].split('.')[0]) in [*range(4,15),*range(39,49),*range(55,65)]:target=min(n,215)
    if o.name.startswith('Smudge | sculpt'):target=5030
    if o.name.startswith('Tide •'):target=3400
    if o.name.startswith('Ink •'):target=3700
    if o.name.startswith('Ivory •'):target=1600
    if o.name.startswith(('Waist |','Ribbon ','Sunset •','Pleated')):target=min(n,480)
    if o.name.startswith(('Gaiter','Crossed collar','Gold cord','Orange braid','Back sling','Silk facing','Sling edge','Leather shoulder','Open collar')):target=min(n,174)
    if o.name.startswith('Articulated'):target=2340
    if n>target:
        weld=o.modifiers.new('Seams','WELD');weld.merge_threshold=.0002
        mod=o.modifiers.new('Runtime','DECIMATE')
        mod.ratio=target/n
g=b.context.evaluated_depsgraph_get()
vertices=[];normals=[];colors=[];ids=[];weights=[];tri=[];morph=[];mv=[];refs=[]
base=0
regions={}
aim=[]
checks={}
def floats(coll,k,n):
    a=np.empty((len(coll),n),'f')
    coll.foreach_get(k,a.ravel())
    return a

def q(x,scale):return np.clip(np.rint(x*scale),-32767,32767).astype('<i2')
for o in items:
    ev=o.evaluated_get(g)
    me=ev.data
    me.calc_loop_triangles()
    n=len(me.vertices)
    if not n:continue
    mat=np.array(ev.matrix_world)
    p=floats(me.vertices,'co',3)
    xyz=p@mat[:3,:3].T+mat[:3,3]
    normal=floats(me.vertices,'normal',3)@np.linalg.inv(mat[:3,:3])
    normal/=np.maximum(1e-8,np.linalg.norm(normal,axis=1)[:,None])
    ix=np.empty((len(me.loop_triangles),3),'i')
    me.loop_triangles.foreach_get('vertices',ix.ravel())
    # Thin painted layers need a small depth bias after simplification and quantization.
    layer={'Mesh_5':1,'Mesh_6':2,'Mesh_7':3,'Mesh_40':1,'Mesh_41':2,'Mesh_42':3,
           'Mesh_8':4,'Mesh_8.001':4,'Mesh_57':1}.get(o.name,0)
    if layer:
        xyz[:,1]-=layer*.00048
        normal[:]=(0,-1,0)
    source=np.arange(n)
    if me.color_attributes:
        a=me.color_attributes[0]
        col=floats(a.data,'color',4)[:,:3]
        if a.domain=='CORNER':
            vi=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',vi)
            tmp=np.zeros_like(xyz);tmp[vi]=col;col=tmp
    else:
        pigment=ev.active_material.node_tree.nodes.get('Principled BSDF').inputs[0].default_value
        col=np.tile(pigment[:3],(n,1))
    if len(me.materials)>1:
        palette=np.array([m.node_tree.nodes.get('Principled BSDF').inputs[0].default_value[:3] for m in me.materials])
        # Preserve hard boundaries between the brass trim and the dark fabric.
        material=np.array([t.material_index for t in me.loop_triangles])
        parts,remap=np.unique(np.column_stack([ix.ravel(),material.repeat(3)]),axis=0,return_inverse=True)
        source=parts[:,0]
        ix=remap.reshape((-1,3))
        col=palette[parts[:,1]]
        n=len(source)
    tri.append(ix+base)


    # Broad compression folds and dye pooling survive a small on-screen footprint.
    if o.name.startswith(('ArmL.Cloth','ArmR.Cloth','Ivory •','LegL.Cloth','LegR.Cloth','Tide •','Waist |')):
        x,y,z=xyz[source].T
        fold=.94+.056*np.sin(58*z+16*x+2*np.sin(23*y))+.031*np.sin(122*x-57*y+33*z)
        if o.name.startswith('Leg'):fold*=.92+.17*np.cos(35*z)*np.exp(-((z-.52)/.24)**2)
        col=col*fold[:,None]
    if o.name=='Pleated breeches':
        col[:]=[.031,.018,.033]
        # Round the lower join toward the crotch rather than a flat cylinder.
        xyz[:,2]+=.045*np.maximum(0,1-np.abs(xyz[:,0]-.03)/.115)*np.clip((.97-xyz[:,2])/.12,0,1)
    if o.name in ('Mesh_13','Mesh_47','Mesh_14','Mesh_48','Mesh_9','Mesh_43'):
        normal[:]=(0,-1,0)
    normals.append(normal[source])
    vertices.append(xyz[source])
    colors.append(col)
    names={vg.index:index[vg.name] for vg in o.vertex_groups if vg.name in index}
    for vi in source:
        v=me.vertices[int(vi)]
        pairs=sorted(((w.weight,names[w.group]) for w in v.groups if w.group in names),reverse=True)[:4]
        total=sum(w for w,i in pairs)
        assert total>.0001,o.name
        pairs+=[(0,0)]*(4-len(pairs))
        ids.append([i for w,i in pairs])
        weights.append([w/total for w,i in pairs])
    if o.data.shape_keys:
        keys=o.data.shape_keys.key_blocks
        original=floats(keys[0].data,'co',3)
        evaluated=original.copy()
        deltas=[]
        for key in list(keys)[1:]:
            delta=floats(key.data,'co',3)-original
            evaluated+=key.value*delta
            deltas.append(delta)
        kd=KDTree(len(evaluated))
        for i,v in enumerate(evaluated):kd.insert(v,i)
        kd.balance()
        near=[kd.find(v)[1] for v in p[source]]
        for key,delta in zip(list(keys)[1:],deltas):
            dv=delta[near]@mat[:3,:3].T
            used=np.where(np.linalg.norm(dv,axis=1)>.000003)[0]
            if not len(used):continue
            morph.append(np.column_stack([used+base,np.full(len(used),len(refs))]))
            mv.append(dv[used])
            if key.name.startswith('Aim '):
                aim.append([len(refs),int(key.name[-1]),key.value])
            refs.append((key,key.value))
    for name,kind in [('Ink •','brush'),('Tide •','coat'),('Ribbon ','ties'),('Vermilion silk','thread'),('ArmL.Cloth','sleeves'),('ArmR.Cloth','sleeves')]:
        if o.name.startswith(name):regions.setdefault(kind,[]).append([base,base+n])
    for name in ['ArmL.Cloth','ArmR.Cloth','LegL.Cloth','LegR.Cloth','ArmL.Skin','ArmR.Skin','Ferry knots','Articulated','Lacquered','Ferrule','Smudge | sculpt']:
        if o.name.startswith(name):checks.setdefault(name,[]).append([base,base+n])
    base+=n
assert base<65536 and len(bones)<256,base
for o in items:
    for modifier in list(o.modifiers):
        if modifier.name in ('Runtime','Seams'):o.modifiers.remove(modifier)
rig.data.pose_position='POSE'
clips={};poses=[];signals=[]
rest=np.array([np.array(p.bone.matrix_local.inverted()) for p in bones])
for name,length in [('Idle',96),('Walk',30),('Run',18),('Attack',32)]:
    rig.animation_data.action=b.data.actions[name]
    clips[name]=[len(poses),length]
    for f in range(1,length+1):
        s.frame_set(f)
        poses.append((np.array([np.array(p.matrix) for p in bones])@rest)[:,:3,:])
        signals.append([key.value-neutral for key,neutral in refs])
# Packed blocks. All positions in Blender metres and all colours in linear RGB.
w=np.rint(np.array(weights)*255).astype('i')
w[:,0]+=255-w.sum(axis=1)
meta=dict(version=11,checks=checks,regions=regions,aim=aim,vertices=base,indices=sum(t.size for t in tri),bones=len(bones),morphs=sum(map(len,mv)),signals=len(refs),clips=clips,head=index['Head'],fps=24)
header=json.dumps(meta).encode()
out=Path(__file__).resolve().parents[1]/'dist/models/smudge-v11.bin'
out.parent.mkdir(exist_ok=True,parents=True)
with out.open('wb') as file:
    file.write(struct.pack('<I',len(header)))
    file.write(header)
    for a in [q(np.vstack(vertices),12000),np.rint(np.vstack(normals)*127).astype('i1'),np.rint(np.sqrt(np.clip(np.vstack(colors),0,1))*255).astype('u1'),np.array(ids,'u1'),w.astype('u1'),np.vstack(tri).astype('<u2'),np.vstack(morph).astype('<u2'),q(np.vstack(mv),220000),q(np.array(poses),6000),q(np.array(signals),12000)]:
        if file.tell()%2:file.write(b'\0')
        file.write(a.tobytes())
print(meta,out.stat().st_size,'max transform',np.max(np.abs(poses)))
