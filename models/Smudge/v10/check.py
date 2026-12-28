import bpy as b,sys
import numpy as np
from mathutils.bvhtree import BVHTree
s=b.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
def group(*names):
 return {c for o in s.objects if o.name.startswith(names) for c in [o,*o.children_recursive] if c.type=='MESH'}
groups={'coat':group('Tide •'),'legs':group('LegL.Cloth','LegR.Cloth'),'brush':group('Ink •','Ferrule','Lacquered'),'sash':group('Ribbon '),'feet':group('Foot R','Foot L'),'arms':group('ArmL.Cloth','ArmR.Cloth'),'grips':group('Articulated grips'),'fringe':group('Lanyard','Vermilion silk')}
groups['wraps']=group('Ferry knots')
groups['head']=group('Smudge | sculpt','Indigo | crown')
pairs='coat-legs coat-brush coat-sash coat-feet brush-legs brush-sash brush-feet sash-legs grips-sash grips-coat fringe-arms fringe-coat wraps-coat wraps-sash brush-head'.split()
groups.update(left=group("ArmL.Cloth"),right=group("ArmR.Cloth"),skinL=group("ArmL.Skin"),skinR=group("ArmR.Skin"))
pairs+="left-skinL right-skinR left-skinR right-skinL left-right arms-wraps arms-grips arms-head arms-sash arms-brush skinL-brush skinR-brush wraps-brush".split()
def geom(o):
 g=o.evaluated_get(graph);m=g.data
 p=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',p)
 mat=np.array(g.matrix_world)
 p=p.reshape(-1,3)@mat[:3,:3].T+mat[:3,3]
 if o.name not in topo:
  m.calc_loop_triangles()
  faces=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',faces)
  topo[o.name]=faces.reshape(-1,3)
 return p,topo[o.name]
topo={}
def tree(items):
 vertices=[];indices=[];offset=0
 for o in items:
  p,t=geom(o);vertices.append(p);indices.append(t+offset);offset+=len(p)
 return BVHTree.FromPolygons(np.concatenate(vertices).tolist(),np.concatenate(indices).tolist(),all_triangles=True)
# Optional extra pass between baked poses, concentrating on the moving hems.
between='--between' in sys.argv
if between:
 pairs=[x for x in pairs if x.startswith(('left-','right-','arms-'))]
 groups={k:v for k,v in groups.items() if any(k in pair.split('-') for pair in pairs)}
failures=[]
assert all(groups.values()), "Empty test group"
for clip,n in [('Preview',288),('Idle',96),('Attack',32),('Walk',30),('Run',18)]:
 rig.animation_data.action=b.data.actions[clip]
 for f in range(1,n+1,int(sys.argv[-1])):
  s.frame_set(f,subframe=.5 if between else 0.);graph=b.context.evaluated_depsgraph_get()
  trees={k:tree(v) for k,v in groups.items()}
  issues=[]
  for pair in pairs:
   a,c=pair.split('-');hits=trees[a].overlap(trees[c])
   if hits:issues.append(pair+'='+str(len(hits)))
  print(clip,f+.5 if between else f,*issues,flush=True)
  if issues:failures.append((clip,f,issues))
if failures:raise AssertionError(failures)
print("PASS",len(pairs),"pair checks per sampled frame")
