import numpy as np
# Shape the matching lining, facing and painted shell in the same pattern space.
for o in list(s.objects):
 if o.name.startswith('LegR.'):
  for v in o.data.vertices:v.co.x+=24
 if o.name.startswith(('Pigment |','Overlap |','Indigo lining','Sewn return')):
  for v in o.data.vertices:
   x,y,z=v.co
   w=max(0,min(1,(451-z)/154));w=w*w*(3-2*w)
   front=max(0,min(1,(-y-15)/80))
   v.co.x+=w*(x*.08+front*29*(1 if x>8 else -1))
   v.co.y+=w*front*12
   if x<0:
    v.co.x-=min(1,-x/26)*min(1,max(0,(458-z)/67))*min(1,max(0,(z-215)/83))*21
 if o.name.startswith('Sash '):
  for v in o.data.vertices:
   t=max(0,(465-v.co.z)/150)
   v.co.y-=9-26*t;v.co.z+=t*19
# Rebuild the loaded head and socket in the same local frame as the imported hair.
old=next(o for o in s.objects if o.name.startswith('Ink •'))
def finish(name,verts,faces,colors,metal=0):
 mesh=b.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces);mesh.update()
 c=mesh.color_attributes.new(name='Glaze',type='FLOAT_COLOR',domain='POINT')
 c.data.foreach_set('color',np.array(colors,dtype='f').ravel())
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Glaze'
 bs=m.node_tree.nodes.get('Principled BSDF')
 m.node_tree.links.new(n.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.36 if metal else .49
 bs.inputs['Metallic'].default_value=metal
 mesh.materials.append(m)
 for p in mesh.polygons:p.use_smooth=True
 o=b.data.objects.new(name,mesh);s.collection.objects.link(o)
 o.parent=old.parent;o.matrix_world=old.matrix_world.copy()
 return o
def loft(name,rows,count,metal=False):
 verts=[];faces=[];cols=[]
 for j,(x,z,r,depth,rot,col) in enumerate(rows):
  for i in range(count):
   a=i*2*pi/count
   rib=1 if metal else 1+.048*sin(15*a+j*.053)+.026*sin(31*a+j*.04)+.014*sin(77*a)
   u=r*cos(a)*rib
   verts.append((x+u*cos(rot),-165-depth*sin(a)*rib,z+u*sin(rot)))
   if not metal:
    t=j/(len(rows)-1)
    dye=t+.038*sin(11*a)+.021*sin(43*a)+.035*sin(5*a)
    palette=[(.045,[.063,.023,.021]),(.21,[.64,.36,.16]),(.34,[1,.85,.57]),(.45,[.95,.8,.52]),(.49,[.06,.24,.64]),(.55,[.012,.066,.58]),(.78,[.008,.018,.184]),(.98,[.008,.012,.06])]
    col=[np.interp(dye,*zip(*[(k,v[q]) for k,v in palette])) for q in range(3)]
    col=[v*(.81+.13*cos(15*a+j*.053)+.13*sin(107*a)+.09*sin(71*a)) for v in col]
   cols.append((*col,1))
   if j:
    k=j*count+i;l=j*count+(i+1)%count
    faces.append((k-count,l-count,l,k))
 finish(name,verts,faces,cols,metal)
# Enameled flared ferrule with raised double rings.
gold=(.99,.49,.095);navy=(.012,.026,.105);red=(.82,.098,.012)
rows=[]
for length,r,c in [(575,9,navy),(578,14,gold),(583,15,gold),(586,14,navy),(590,15,red),(607,18,red),(610,20,gold),(614,20,gold),(617,19,navy),(631,23,navy),(634,25,gold),(637,25,gold),(640,25,navy),(659,33,navy),(661,35,gold),(668,36,gold),(670,33,navy),(671,1,navy)]:
 rows.append((-131+length*sin(.39),786-length*cos(.39),r,r,.39,c))
loft('Ferrule • lapis and gold',rows,96,True)
# Smooth spline from the binding to a swept, fine point.
keys=np.array([(116,185,25,25,.39),(129,158,38,41,.42),(149,127,52,56,.44),(168,96,61,65,.37),(180,67,57,62,.23),(182,43,44,50,.0),(169,22,27,32,-.38),(139,9,10,14,-1.05),(81,2,.24,.35,-1.52)])
rows=[]
for i in range(97):
 k=min(i//12,7);t=i/12-k
 a,c,d,e=keys[max(k-1,0)],keys[k],keys[k+1],keys[min(k+2,8)]
 rows.append((*list(c+.5*t*((d-a)+t*((2*a-5*c+4*d-e)+t*(3*c-a-3*d+e)))),None))
loft('Ink • loaded sable',rows,256)
b.data.objects.remove(old,do_unlink=True)
b.context.view_layer.update()
# Weld the coincident center seam above the opening, including matching lining.
import bmesh
for piece in ('Pigment | pleated coat','Indigo lining'):
 cloth=b.data.objects[piece]
 bm=bmesh.new();bm.from_mesh(cloth.data)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0003)
 bm.to_mesh(cloth.data);bm.free()
