import bpy,math,json,os
from mathutils import Vector
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(os.environ.get('SAMPLES','4'))
s.cycles.max_bounces=1
s.cycles.use_denoising=False
s.render.resolution_x=2880
s.render.resolution_y=2088
s.render.resolution_percentage=int(os.environ.get('SCALE','55'))
s.render.filepath=os.path.abspath(os.environ.get('OUT','../NOMEN_Atelier.png'))
s.view_settings.view_transform='Standard'
s.world=bpy.data.worlds.new('Evening')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.44,.48,.65,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.74
def lit(color,name):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 tree=m.node_tree;bs=tree.nodes.get('Principled BSDF')
 if color:bs.inputs[0].default_value=(*color,1)
 else:
  a=tree.nodes.new('ShaderNodeVertexColor');a.layer_name='Dye'
  tree.links.new(a.outputs[0],bs.inputs[0])
 bs.inputs['Roughness'].default_value=.78
 bs.inputs['Specular IOR Level'].default_value=.17
 return m
material=lit(None,'Hand dyed satin')
floor=lit((.023,.047,.086),'Midnight')
gold=lit((1,.72,.33),'Gold')
data=json.load(open('../statues.json'))
for i,(name,meshes) in enumerate(data):
 coll=bpy.data.collections.new(f'{i+1:02}   {name}')
 s.collection.children.link(coll)
 x=(i%8-3.5)*15;z=(1.5-i//8)*21.1-7.75
 empty=bpy.data.objects.new(name,None);coll.objects.link(empty);empty.location=(x,0,z)
 for key,positions,colors,tri in meshes:
  me=bpy.data.meshes.new(name+' '+key)
  p=np.array(positions,dtype=np.float32).reshape((-1,3))[:,[0,2,1]];p[:,1]*=-1
  me.from_pydata(p.tolist(),[],np.array(tri).reshape((-1,3)).tolist())
  me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
  col=me.color_attributes.new('Dye','FLOAT_COLOR','POINT')
  rgba=np.ones((len(p),4),dtype=np.float32)
  rgba[:,:3]=np.array(colors).reshape((-1,3))
  col.data.foreach_set('color',rgba.ravel())
  me.materials.append(material);me.update()
  ob=bpy.data.objects.new(name+' · '+key,me);coll.objects.link(ob);ob.parent=empty
 font=bpy.data.curves.new(name,'FONT');font.body=f'{i+1:02}    '+name.upper();font.size=.89;font.align_x='CENTER'
 label=bpy.data.objects.new('Plate '+name,font);coll.objects.link(label);label.location=(x,-1,z-1.52);label.rotation_euler[0]=math.pi/2
 font.materials.append(gold)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,7,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(floor)
def sun(name,v,color,power):
 l=bpy.data.lights.new(name,'SUN');l.energy=power;l.color=color;l.angle=.39
 ob=bpy.data.objects.new(name,l);s.collection.objects.link(ob);ob.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler();ob.location=v
sun('Key',(-4,-6,6),(1,.93,.84),2.12)
sun('Edge',(2,2,3),(.66,.86,1),3)
sun('Fill',(5,-4,1),(1,.68,.52),1.16)
bpy.ops.object.camera_add(location=(0,-140,0),rotation=(math.pi/2,0,0));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=120;cam.data.clip_end=300;s.camera=cam
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active
  space.shading.type='SOLID';space.shading.color_type='VERTEX';space.shading.light='STUDIO';space.shading.show_cavity=True;space.overlay.show_overlays=False
  space.region_3d.view_perspective='CAMERA'
  space.region_3d.view_camera_zoom=9
if os.environ.get('SAVE')=='yes':
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('../NOMEN_Atelier.blend'),compress=True)
bpy.ops.render.render(write_still=True)
