"""Shape language for Elsefall 3D • run from project root with Blender 4.3."""
import bpy,bmesh,json,math
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
assets={}
def save(key,verts,faces,refine=1):
    me=bpy.data.meshes.new(key)
    me.from_pydata(verts,[],faces)
    ob=bpy.data.objects.new(key,me);bpy.context.scene.collection.objects.link(ob)
    bm=bmesh.new()
    bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free()
    if refine:
        m=ob.modifiers.new('Contour','SUBSURF');m.levels=refine
    final=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    final.calc_loop_triangles()
    p=[round(x,4) for v in final.vertices for x in v.co]
    n=[round(x,4) for v in final.vertices for x in v.normal]
    f=[idx for tri in final.loop_triangles for idx in tri.vertices]
    assets[key]=[p,n,f]
def lathe(key,profile,N=10,edit=lambda x,y,z,t:(x,y,z),refine=1):
    verts=[]
    for y,rx,rz,dz,dx in profile:
        for i in range(N):
            t=i*2*pi/N
            verts.append(edit(dx+rx*sin(t),y,dz+rz*cos(t),t))
    faces=[]
    for start in range(0,len(verts)-N,N):
        for i in range(N):
            a=start+i;b=start+(i+1)%N
            faces.append((a,b,b+N,a+N))
    faces+=[list(range(N))[::-1],list(range(len(verts)-N,len(verts)))]
    save(key,verts,faces,refine)
def contour(x,y,z,t):
    if z<=0:return x,y,z
    cheek=.105*math.exp(-((abs(x)-.64)**2+(y+.27)**2)*7)
    temple=.043*math.exp(-((abs(x)-.45)**2+(y-.05)**2)*10)
    return x,y,z+(cheek-temple)*cos(t)
lathe('head',[(-1.32,.18,.32,.53,0),(-1.23,.4,.61,.36,0),(-.92,.76,.88,.16,0),(-.47,1.08,1.01,.08,0),(-.26,1.21,1.08,.03,0),(.04,1.23,1.11,0,0),(.38,1.25,1.17,-.01,0),(.91,1.15,1.1,-.14,0),(1.31,.79,.89,-.21,0),(1.51,.25,.41,-.24,0)],18,contour)
lathe('nose',[(-.36,.048,.035,1.076,0),(-.29,.156,.124,1.12,0),(-.22,.128,.162,1.1,0),(.12,.087,.072,1.055,0),(.29,.14,.041,1.06,0)],8)
lathe('coat',[(-.24,1.28,1.03,-.07,0),(.19,1.34,1.06,0,0),(.72,1.07,.92,0,0),(1.36,.86,.79,0,0),(1.94,.99,.88,0,0),(2.66,1.34,1.11,.04,0),(3.14,1.52,1.15,0,0),(3.48,1.63,.98,0,0),(3.68,.78,.75,0,0),(3.77,.44,.5,0,0)],12)
lathe('leg',[(-4,.28,.31,-.03,.36),(-3.51,.324,.37,-.03,.34),(-2.77,.44,.47,-.014,.29),(-2.25,.341,.41,.14,.21),(-2.08,.346,.46,.14,.21),(-1.84,.4,.481,.11,.18),(-1.17,.53,.54,.08,.11),(-.44,.65,.62,.03,.04),(.12,.65,.63,0,0),(.34,.46,.58,0,0)],9)
lathe('boot',[(-4.45,.54,.957,.34,.36),(-4.35,.57,1.02,.35,.36),(-4.1,.569,.93,.34,.36),(-3.98,.525,.68,.2,.36),(-3.84,.44,.45,0,.36),(-3.52,.443,.48,-.03,.34),(-3.37,.508,.47,0,.34)],10)
lathe('sole',[(-4.56,.55,.97,.35,.36),(-4.49,.589,1.033,.35,.36),(-4.37,.591,1.03,.35,.36),(-4.33,.58,1.011,.35,.36)],10)
lathe('sleeve',[(-1.85,.542,.53,.21,.72),(-1.71,.66,.64,.21,.7),(-1.44,.64,.63,.15,.63),(-.82,.571,.64,.07,.4),(-.48,.676,.642,0,.26),(-.03,.699,.69,0,.08),(.27,.56,.57,0,0),(.4,.259,.31,0,0)],9)
lathe('fist',[(-2.94,.13,.14,1.21,.69),(-2.83,.345,.302,1.23,.69),(-2.52,.371,.421,1.18,.73),(-2.31,.34,.38,1.07,.72),(-2.21,.181,.25,1.03,.72)],8)
lathe('lock',[(-1,.007,.007,.32,.32),(-.66,.64,.64,.36,.13),(-.3,1.,1.,.21,0),(.3,1.,1.,-.13,0),(.76,.61,.67,-.24,0),(1,.14,.14,-.3,0)],8)
lathe('lapel',[(-1,.025,.02,0,0),(-.34,.47,.11,0,.12),(.21,1,.2,0,.2),(.63,1.09,.23,-.12,.29),(1,.87,.2,-.32,.36)],7)
lathe('sepal',[(-1,.06,.06,0,0),(-.58,.73,.33,.14,0),(.04,1,.54,0,0),(.68,.47,.2,-.32,.18),(1,.01,.01,-.49,.32)],8)
lathe('fang',[(-1,.98,.99,0,0),(-.33,1,1,.14,0),(.44,.68,.63,.38,.11),(.82,.31,.26,.82,.13),(1,.01,.01,1.31,.16)],8)
with open('dist/js/maquettes.js','w') as fp:fp.write('// Sculpted in Blender. Local vertex positions, normals and triangle indices.\nexport default '+json.dumps(assets,separators=(',',':'))+'\n')
