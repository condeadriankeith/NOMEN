"""Layered curls of pigment and little hot flecks carried by the fish's wake."""
fish=O['Yun • a brushstroke given fins']
def glaze(name,colors):
    m=b.data.materials.new(name);m.use_nodes=True
    nodes=m.node_tree.nodes;nodes.clear();link=m.node_tree.links.new
    fr=nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.29;fr.location=(-590,0)
    ramp=nodes.new('ShaderNodeValToRGB');ramp.location=(-380,0)
    ramp.color_ramp.interpolation='EASE'
    ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
    for i,(pos,c) in enumerate(zip([0,.047,.079,.26,.44],colors)):
        el=ramp.color_ramp.elements.new(pos) if i else ramp.color_ramp.elements[0]
        el.color=(*c,1)
    emit=nodes.new('ShaderNodeEmission');emit.location=(0,0)
    out=nodes.new('ShaderNodeOutputMaterial');out.location=(210,0)
    link(fr.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],emit.inputs[0]);link(emit.outputs[0],out.inputs[0])
    return m
blue=glaze('Wake | peacock',[(.004,.041,.37),(.005,.16,.74),(.008,.8,1.8),(.16,1.38,2.6),(2,5,6)])
gold=glaze('Wake | marigold',[(2,.15,.006),(3,.36,.01),(4,1,.05),(6,3,.22),(7,5,1.4)])
foam=glaze('Wake | porcelain',[(.05,.73,1.49),(.33,2,3),(1,3,4),(2,4,6),(4,6,7)])
def plume(phase):
    verts=[];faces=[];ids=[]
    def tube(n,steps,fn,mat):
        start=len(verts)
        for i in range(n+1):
            for j in range(steps):
                verts.append(fn(i/n,tau*j/steps))
                if i:
                    a=start+i*steps+j;c=start+i*steps+(j+1)%steps
                    faces.append((a-steps,c-steps,c,a));ids.append(mat)
    for k in range(10):
        def flame(t,a):
            u=t*(1.08+.22*sin(13*k)+.07*cos(phase+4*k))
            ang=2.4*k+5.3*u+.61*sin(phase+5*u+.32*k)
            w=(.07+.18*u)*(.91+.28*sin(phase+8*u))
            rad=(.048 if k<3 else .009 if k<6 else .004)*sin(pi*t)**.68*(1-.43*t)*(1+.23*sin(phase*2+18*t+k))
            return (-.18-u,w*cos(ang)+rad*cos(a),w*sin(ang)+.17*u*u+.074*sin(phase+u*7)+rad*sin(a))
        tube(38,9,flame,[0,0,0,1,2,0,1,2,2,1][k])
    for k in range(47):
        def spark(t,a):
            u=(phase/tau+k*.618)%1
            ang=k*4.77+u*3.1
            w=(.19+.29*u)*(.85+.29*sin(k))
            rad=(.009+.006*cos(k*41))*sin(pi*u)
            return (.29-1.75*u+rad*2.2*cos(pi*t),cos(ang)*w+rad*cos(a)*sin(pi*t),sin(ang)*w+.3*u*u+rad*sin(a)*sin(pi*t))
        tube(5,5,spark,1 if k%3 else 2)
    return verts,faces,ids
v,faces,ids=plume(0)
mesh=b.data.meshes.new('Eddies');mesh.from_pydata(v,[],faces);mesh.update()
wake=b.data.objects.new('Wake | eddies',mesh);s.collection.objects.link(wake);wake.parent=fish;wake.visible_shadow=False
for m in [blue,gold,foam]:mesh.materials.append(m)
for p,i in zip(mesh.polygons,ids):p.material_index=i;p.use_smooth=True
wake.shape_key_add(name='Current')
for i in range(1,32):
    key=wake.shape_key_add(name='Flow %02d'%i,from_mix=False)
    key.data.foreach_set('co',np.array(plume(tau*i/32)[0],dtype='f').ravel())
keys=mesh.shape_keys;keys.use_relative=False
for f in range(88,290):
    keys.eval_time=((f-193)%32)*10
    keys.keyframe_insert('eval_time',frame=f)
# Moving light beneath the loaded edge at the point of contact.
light=b.data.lights.new('Wet paint','POINT');light.color=(.028,.38,1);light.shadow_soft_size=.12
dot=b.data.objects.new('Wet paint | reflection',light);s.collection.objects.link(dot)
for f in range(53,102):
    s.frame_set(f)
    dot.location=bone.tail;dot.location.z=max(.077,dot.location.z)
    dot.keyframe_insert('location',frame=f)
    light.energy=float(np.interp(f,[53,65,73,86,91,101],[0,.25,5,2,7,0]))
    light.keyframe_insert('energy',frame=f)
