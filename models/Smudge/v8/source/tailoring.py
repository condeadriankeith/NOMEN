# Local tailoring units are converted once at the rig boundary.
import bmesh
def surface(name,verts,faces,col,rough=.68,metal=0):
 mesh=b.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces);mesh.update()
 c=mesh.color_attributes.new(name='Dye',type='FLOAT_COLOR',domain='POINT')
 c.data.foreach_set('color',np.array([(*v,1) for v in col],dtype='f').ravel())
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Dye'
 bs=m.node_tree.nodes.get('Principled BSDF')
 m.node_tree.links.new(n.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 mesh.materials.append(m)
 for p in mesh.polygons:p.use_smooth=True
 o=b.data.objects.new(name,mesh);s.collection.objects.link(o);o.scale=(S,)*3
 return o
for o in list(s.objects):
 if o.name.startswith(('Sewn return','Indigo lining','Sash ','Overlap |')):
  b.data.objects.remove(o,do_unlink=True)
 elif o.name.startswith('Pigment |'):
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.delete(bm,geom=[p for p in bm.verts if p.co.z<441],context='VERTS')
  bm.to_mesh(o.data);bm.free();o.name='Ivory • wrapped jacket'
 elif o.name.startswith('Leg') and 'Cloth' in o.name:
  for v in o.data.vertices:
   x,y,z=v.co;cx=-14 if x<0 else 38
   w=1+.48*exp(-((z-293)/68)**2)+.4*exp(-((z-199)/46)**2)
   v.co.x=cx+(x-cx)*w;v.co.y*=w
 elif o.name.startswith('Arm') and 'Cloth' in o.name:
  for v in o.data.vertices:
   x,y,z=v.co
   t=abs(x-25)-61
   if t<124:
    v.co.y*=.975;v.co.z=575+(z-575)*.95
# Correct the original model's small head, slim neck and narrow shoulders.
O['Portrait'].scale*=1.135
for v in O['Throat'].data.vertices:
 v.co.x=21+(v.co.x-21)*1.16;v.co.y*=1.2
b.context.view_layer.update()
indigo=(.014,.018,.067);copper=(.84,.28,.045);gold=(1,.595,.14);sun=(1,.86,.51)
def bands(name,rows):
 verts=[];colors=[];faces=[]
 for j,(cx,cy,z,rx,ry,color) in enumerate(rows):
  for i in range(64):
   a=i*pi/32;u=1+.019*sin(7*a+z*.017)
   verts.append((cx+rx*sin(a)*u,cy-ry*cos(a)*u,z))
   colors.append(color)
   if j:
    k=j*64+i;l=j*64+(i+1)%64
    faces.append((k-64,l-64,l,k))
 return surface(name,verts,faces,colors)
parts8={}
for side,l in sides:
 x=-14 if side<0 else 38
 for j,z in enumerate([118,126,135,145,159]):
  r=[19,20,22,23,25][j]
  parts8[bands('Gaiter '+l+str(j),[(x,0,z+a,r+d,r+d,c) for a,d,c in [(-6,-3,indigo),(-4,0,indigo),(2,0,indigo),(3,1,gold if j in (0,4) else copper),(4,-1,indigo)]])]='Knee.'+l
parts8[bands('Pleated breeches',[(12,0,346,48,42,indigo),(12,0,368,63,52,indigo),(14,0,409,77,63,indigo),(19,0,450,69,55,indigo),(21,0,463,58,50,indigo)])]='Pelvis'
parts8[bands('Sunset • obi',[(22,0,431,87,74,indigo),(22,0,435,88,75,gold),(23,0,438,88,75,copper),(23,0,446,88,75,(.89,.112,.016)),(23,0,450,88,74,gold),(23,0,453,84,71,indigo)])]='Spine'
# Two-tone split overcoat. High-resolution fabric follows a lighter simulation grid.
C,R=17,7
def panel(u,t):
 a=.20+(2*pi-.40)*u+(1.02*(1-2*u)+.092*sin(5*u))*t**.63
 r=t**.87
 fold=(9*cos(12*a+1.3*t)+3*cos(24*a-.5*t))*t
 x=20-9*t+(78+83*r+fold)*sin(a)
 y=-(65+58*r+fold)*cos(a)+18*t
 z=449-(243-55*cos(a)+22*sin(a)-8*cos(6*a))*t
 return np.array([x,y,z])
rest=np.array([[panel(i/(C-1),j/(R-1)) for i in range(C)] for j in range(R)])
def label(j,i):return 'Drape.%02d.%02d'%(j,i)
weights={}
def clothmesh():
 verts=[];faces=[];colors=[];wt=[]
 W,H=192,54
 for j in range(H+1):
  t=j/H
  for i in range(W+1):
   u=i/W;v=panel(u,t);verts.append(v)
   a=u*2*pi
   border=.885+.046*sin(8*a)+.022*cos(19*a)+.018*sin(77*a)+.009*cos(120*a)-.15*exp(-((u-.12)/.059)**2)
   color=(.935,.785,.597)
   if t>border:color=(.025,.065,.48) if t<border+.069 else (.018,.032,.18)
   if j==H-1:color=gold
   if i in (0,1,W-1,W):color=indigo
   if i in (2,W-2):color=gold
   colors.append(np.array(color)*(.95+.05*cos(24*a+1.3*t)))
   if i and j:
    k=j*(W+1)+i;faces.append((k-W-2,k-1,k,k-W-1))
   x=u*(C-1);y=t*(R-1);p=min(C-2,int(x));q=min(R-2,int(y))
   wt.append([(label(q+h,p+w),abs(1-w-x+p)*abs(1-h-y+q)) for h in range(2) for w in range(2)])
 o=surface('Tide • double-faced coat',verts,faces,colors);weights[o]=wt
clothmesh()
for side,l in sides:
 verts=[];faces=[];colors=[];wt=[]
 for j in range(25):
  t=j/24
  for i in range(7):
   d=i-3
   verts.append((38+side*(12+t*35)+d*3,-91-45*t-4*cos(d*.51),462-t*(98 if side<0 else 142)+d*t**5))
   colors.append(gold if j in (21,23) or i==0 else (.88,.10,.012) if side>0 else (.5,.044,.008))
   k=j*7+i
   if i and j:faces.append((k-8,k-1,k,k-7))
   a=min(4,j//5);frac=(j-a*5)/5
   wt.append([('Tie.'+l+'.'+str(a),1-frac),('Tie.'+l+'.'+str(a+1),frac)])
 weights[surface('Ribbon '+l,verts,faces,colors)]=wt
