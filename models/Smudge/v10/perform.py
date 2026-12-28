"""Rebuild both V10 assets from the corresponding packed V9 scenes in Blender 4.3."""
import bpy as b
from math import sin,cos,tau
from mathutils import Vector,Matrix
from pathlib import Path
s=b.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
S=.00245
def smooth(x):
    t=max(0,min(x,1))
    return t*t*(3-2*t)

# Continuous shell. Each ring specifies station, breadth and facing to the next ring.
# The return along the inside keeps the whole elbow clear even at full flexion.
def sleeve(side,sign):
    name='Arm'+side+'.Cloth'
    for o in list(s.objects):
        if o.name.startswith(name):b.data.objects.remove(o,do_unlink=True)
    rings=[(-23,24,0),(-15,32,0),(0,38,0),(18,42,0),(34,43,0),(47,46,0),
           (54,47,2),(56,47.6,1),(60,48,0),(62,48.6,1),(72,50,2),
           (75,50.5,1),(80,51,1),(82,50,2),(82,48,2),(80,47,1),
           (70,46,1),(54,43,1),(34,39,1),(18,38,1),(0,34,1),(-15,28,1),(-23,21,1)]
    pts=[];faces=[];mats=[];N=56
    for i,(t,r,mat) in enumerate(rings):
        for j in range(N):
            a=j*tau/N
            d=r+2.4*sin(6*a+t*.011)+1.3*cos(3*a-.3)+sin(10*a-.01*t)
            x=t+smooth(t/70)*(3*sin(3*a)+2*cos(a))
            pts.append(Vector((25+sign*(61+x),d*cos(a),575+d*sin(a)))*S)
            u=i*N;v=(i+1)%len(rings)*N;k=(j+1)%N
            faces.append((u+j,u+k,v+k,v+j)[::sign])
            mats.append(mat)
    m=b.data.meshes.new(name)
    m.from_pydata(pts,[],faces)
    for n in (66,79,80):m.materials.append(b.data.materials['Material_'+str(n)])
    for poly,mat in zip(m.polygons,mats):
        poly.material_index=mat
        poly.use_smooth=True
    o=b.data.objects.new(name,m)
    rig.users_collection[0].objects.link(o)
    arm,hem=[o.vertex_groups.new(name=k+'.'+side) for k in ['Arm','Cuff']]
    for i,(t,r,mat) in enumerate(rings):
        ids=list(range(i*N,(i+1)*N))
        w=.44*smooth((t-12)/70)
        arm.add(ids,1-w,'REPLACE')
        hem.add(ids,w,'REPLACE')
    o.modifiers.new('Performance','ARMATURE').object=rig
sleeve('L',1)
sleeve('R',-1)

def driver(key,control):
    rig[control]=0.
    rig.id_properties_ui(control).update(min=0,max=1)
    d=key.driver_add('value').driver
    var=d.variables.new()
    var.name='amount'
    var.type='SINGLE_PROP'
    var.targets[0].id=rig
    var.targets[0].data_path='["'+control+'"]'
    d.expression='amount'

# When the brush rises above his head the bell gathers towards the shoulder.
bell=b.data.objects['ArmR.Cloth']
bell.shape_key_add(name='Rest')
fold=bell.shape_key_add(name='Gather')
for p in fold.data:
    t=-36-p.co.x/S
    p.co.x+=.48*max(0,t)*S
    p.co.y*=.78
    p.co.z=575*S+(p.co.z-575*S)*.78
driver(fold,'Gather')

# Sit the woven guards on the forearm instead of across the hinge of the palm.
for l,sign in [('L',1),('R',-1)]:
    o=b.data.objects['Ferry knots '+l]
    for v in o.data.vertices:
        v.co.x-=sign*(39 if l=='L' else 13)*S
        v.co.y*=1.13 if l=='L' else .92
        v.co.z=575*S+(v.co.z-575*S)*(1.13 if l=='L' else .92)

# Move the ribbon roots under the belt clasp. Preserve the simulated tails.
for side,dx in [('R',17),('L',6)]:
    o=b.data.objects['Ribbon '+side]
    inv=o.matrix_world.inverted()
    for v in o.data.vertices:
        p=o.matrix_world@v.co/S
        pin=1-smooth((462-p.z)/37)
        p+=Vector((dx,26,3))*pin
        v.co=inv@(p*S)

# Blend the end of the forearm into the heel of the hand, outside the shaft.
o=b.data.objects['ArmL.Skin']
inv=o.matrix_world.inverted()
wg=o.vertex_groups.new(name='Wrist.L')
for v in o.data.vertices:
    p=o.matrix_world@v.co/S
    if p.x<350:continue
    w=smooth((p.x-363)/8)
    p.x+=w*(381.5+.16*(p.x-371)-p.x)
    p.z+=4*w
    p.y*=1-.42*smooth((p.x-360)/20)
    p.z=578+(p.z-578)*(1-.42*smooth((p.x-360)/20))
    v.co=inv@(p*S)
    wg.add([v.index],w,'REPLACE')
    o.vertex_groups['Elbow.L'].add([v.index],1-w,'REPLACE')

# Taper the hidden end cap into the support palm at the wrist pivot.
o=b.data.objects['ArmR.Skin']
inv=o.matrix_world.inverted()
for v in o.data.vertices:
    p=o.matrix_world@v.co/S
    if p.x>=-326:continue
    p.x=-326+(p.x+326)*.37
    v.co=inv@(p*S)

hands=b.data.objects['Articulated grips']
assert len(hands.data.vertices)==7664
M=hands.matrix_world
local=M.inverted().to_3x3()
# Rebase both palms into their wrist spaces. The existing right wrist
# tracks the handle and stays in contact while its partner is released.
for l,offset,start in [('R',(-217,165,-75),0),('L',(324,165,198),3832)]:
    ids=list(range(start,start+3832))
    hands.vertex_groups['Brush'].remove(ids)
    hands.vertex_groups.new(name='Wrist.'+l).add(ids,1,'REPLACE')
    for i in ids:
        hands.data.vertices[i].co+=local@(Vector(offset)*S)
hands.vertex_groups.remove(hands.vertex_groups['Brush'])
hands.shape_key_add(name='Grasp')
# Uncurl each finger progressively from the first knuckle. The opposing
# thumb clears the back of the handle before the wrist starts to travel.
def fingers(name,thumb):
    key=hands.shape_key_add(name=name)
    for j,start in enumerate([4412,4992,5660,6328,6996]):
        if (j==0)!=thumb:continue
        for k in range(580 if thumb else 668):
            t=min(1,(k//20)/26)
            w=smooth(t)
            delta=Vector((-3*w,23*w,10*w)) if thumb else Vector((-9*w,-23*w,-4*w+(2.5-j)*3*w))
            key.data[start+k].co+=local@(delta*S)
    driver(key,name)
fingers('Open fingers',False)
fingers('Open thumb',True)

def gesture(clip,f):
    # Idle is shared with the loop after frame 192. During locomotion
    # the free hand swings back in counterpoint to the leading foot.
    u=0;lift=0;roll=0;fingers=thumb=0
    if clip in ('Walk','Run'):
        phase=tau*(f-1)/(18 if clip=='Run' else 30)
        u=.68+.11*sin(phase)
        lift=-.40+.34*cos(phase-.46)
        roll=.2+.14*cos(phase)
        fingers=.59+.11*sin(phase+.7)
        thumb=.8
    elif clip=='Idle' or clip=='Preview' and f>=147:
        landing=clip=='Preview' and f<193
        a=(f-147)/45 if landing else (f-(193 if clip=='Preview' else 1))/96
        def window(start,up,down,end):
            return smooth((a-start)/(up-start))*smooth((end-a)/(end-down))
        fingers=window(.035,.15,.87,.98)*(1-.24*window(.42,.56,.61,.76))
        thumb=window(.065,.18,.85,.95)
        u=window(.14,.44,.60,.89)
        lift=window(.25,.54,.68,.86)*(.87 if landing else .58)
        roll=window(.23,.51,.62,.83)
        if not landing:u*=.84
    return u,lift,roll,fingers,thumb

T=Matrix.Translation
def rot(axis,angle):return Matrix.Rotation(angle,4,axis)
def animate(clip,n):
    action=b.data.actions[clip]
    rig.animation_data.action=action
    tracks={};previous={}
    def record(path,f,values):
        for i,v in enumerate(values):tracks.setdefault((path,i),[]).extend((f,v))
    for f in range(1,n+2):
        u,lift,roll,fingers,thumb=gesture(clip,f)
        gather=smooth((f-124)/7)*smooth((145-f)/7) if clip=='Preview' else 0
        if clip=='Preview':gather+=.46*smooth((f-86)/6)*smooth((102-f)/7)
        for name,val in [('Gather',gather),('Open fingers',fingers),('Open thumb',thumb)]:
            record('["'+name+'"]',f,[val])
        if clip=='Attack' or clip=='Preview' and f<147:continue
        s.frame_set(f)
        arm,elbow,wrist=[rig.pose.bones[k+'.L'] for k in ('Arm','Elbow','Wrist')]
        a,e,w=[p.head.copy() for p in (arm,elbow,wrist)]
        swing=T(a)@rot('Y',-.37*u)@T(-a)
        turn=swing@T(e)@rot('Z',1.04*u)@rot('X',-.86*lift)@T(-e)
        hand=T(turn@w)@rot('Z',.94*u)@rot('Y',1.04*roll)@rot('Z',.7*u)@rot('X',-.56*lift)@T(-w)
        parent=arm.parent.matrix@arm.parent.bone.matrix_local.inverted()
        for p,move in [(arm,swing),(elbow,turn),(wrist,hand)]:
            rest=p.bone.matrix_local
            world=move@p.matrix
            loc,q,scale=(rest.inverted()@parent.inverted()@world).decompose()
            ref=previous.get(p.name,p.rotation_quaternion)
            if q.dot(ref)<0:q.negate()
            previous[p.name]=q
            for attr,v in [('location',loc),('rotation_quaternion',q),('scale',scale)]:
                record(p.path_from_id(attr),f,v)
            parent=world@rest.inverted()
    for (path,i),data in tracks.items():
        curve=action.fcurves.find(path,index=i)
        if curve:
            # Retain the original action up to the landing.
            keep=[x for k in curve.keyframe_points if k.co.x<data[0] for x in k.co]
            data=keep+data
            action.fcurves.remove(curve)
        curve=action.fcurves.new(path,index=i,action_group=path.split('"')[1])
        curve.keyframe_points.add(len(data)//2)
        curve.keyframe_points.foreach_set('co',data)
        for k in curve.keyframe_points:k.interpolation='LINEAR'
        curve.update()

action=rig.animation_data.action
frame=s.frame_current
for clip,n in [('Idle',96),('Walk',30),('Run',18),('Attack',32),('Preview',288)]:
    animate(clip,n)
rig.animation_data.action=action
s.frame_set(frame)
out=Path(__file__).resolve().parent/'build'/Path(b.data.filepath).name
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
