# Last Ferry. A continuous spine wave carries the head, gill markings, whiskers and split caudal fin.
# x points towards the nose. Store all sections in local coordinates before animating.
import numpy as np
pearl=material('Porcelain',(.28,.71,.96),.23,.69)
lapis=material('Ink wash',(.002,.028,.125),.29,.55)
aqua=material('Glacial fringe',(.014,.46,.87),.32,1.62)
sun=material('Saffron',(1,.117,.004),.16,1.27)
edge=material('Gold leaf',(1,.57,.077),.44,3.62)
night=material('Jet',(.001,.002,.009),.08)
teal=material('Deep current',(.004,.122,.41),.3,1.25)
ice=material('Moon thread',(.3,.94,1),.22,3)
mats=[pearl,lapis,aqua,sun,edge,night,teal,ice]
v=[];fa=[];ids=[]
def grid(m,n,fn,col):
 start=len(v)
 for j in range(m+1):
  for i in range(n+1):
   v.append(fn(j/m,i/n))
   if i and j:
    k=start+j*(n+1)+i
    fa.append((k-n-2,k-n-1,k,k-1));ids.append(col((j-.5)/m,(i-.5)/n))
def shell(t,a):
 th=tau*a
 r=(max(.00001,1-(2*t-1)**2))**.54*(1.32-.91*t+.07*sin(7*t))+.021*t**12
 return .41-t*.81,.107*r*cos(th),.154*r*sin(th)+.021*sin(5*t)
def pattern(t,a):
 h=sin(a*tau);x=t+.017*sin(13*h+2.6*t)+.011*cos(40*t-5*h)
 if (x-.116)**2/.005+(h-.86)**2/.091<1:return 3
 if x<.225:return 0
 if .226<x<.248:return 4
 if h<-.61+.15*sin(t*9):return 0
 if (x-.36)**2/.011+(h-.67)**2/.34<1 or (x-.68)**2/.007+(h-.81)**2/.48<1:return 3
 if (x-.51)**2/.014+(h-.06)**2/.32<1:return 0
 if h<-.18+.29*cos(t*11):return 2
 return 6 if h<.45 else 1
grid(72,44,shell,pattern)
def bead(x,y,z,r,c):
 grid(8,14,lambda t,a:(x+r*cos(t*pi),y+r*sin(pi*t)*cos(a*tau),z+r*sin(pi*t)*sin(a*tau)),lambda t,a:c)
def vein(fn,r,c):
 def strip(t,a):
  x,y,z=fn(t);return (x,y+r*(1-t*.88)*cos(tau*a),z+r*(1-t*.88)*sin(tau*a))
 grid(22,6,strip,lambda t,a:c)
for l in [-1,1]:
 bead(.303,l*.09,.039,.029,4);bead(.309,l*.101,.04,.023,5);bead(.316,l*.12,.049,.006,7)
 # Fine tapering barbels
 vein(lambda t:(.389-.315*t+.047*sin(2*pi*t),l*(.047+.133*t),-.025-.075*sin(4.3*t)-.115*t),.006,4)
 def tail(t,u):
  return (-.39-(.29+.192*u+.035*sin(pi*u))*t,.022*sin(6*t+2*u)*t,l*(.016*u+t*(.038+u*.207+.035*sin(5*t+u)))-.019)
 def fin(t,u):
  return (.18-t*(.19+.13*u),l*(.089+t*(.184-.07*u)),.001-.09*t-.105*t*sin(pi*u)+.058*t*sin(4*t))
 def ribs(t,u):
  if u>.94:return 4
  if u<.06 or t>.96:return 7
  if (u*8)%1<.25:return 2
  return 6 if t<.67 else 2
 grid(26,32,tail,ribs);grid(18,24,fin,ribs)
 for a in [.08,.46,.93]:
  vein(lambda t:tail(t,a),.003,7 if a<.8 else 4)
 vein(lambda t:(-.3-.81*t,l*.031*sin(t*7),l*(.048+.16*sin(t*4.2)*t)-.022),.005,7)
 for j in range(4):
  for k in range(3):
   x,y,z=shell(.32+.097*j+.025*(k%2),.50-(.043*k-.058))
   bead(x,abs(y)*l,z,.006 if j!=2 else .01,4)
grid(32,8,lambda t,a:(.22-.53*t-.12*a*sin(t*pi),.009*sin(11*t)*a,.021+.148*(1-t**2)+.104*a*sin(t*pi)),lambda t,a:4 if a>.84 else 6)
fish=obj('Yun • a brushstroke given fins',v,fa,mats)
for p,k in zip(fish.data.polygons,ids):p.material_index=k
fish.visible_shadow=False
v=np.array(v);x,y,z=v.T
t=np.clip((.4-x)/1.45,0,1)
def wave(f):
 a=tau*(f-193)/24
 phase=8*t-a
 dy=(.008+.23*t**1.64)*np.sin(phase)
 slope=-.92*t**1.64*np.cos(phase)
 dz=.08*t**1.8*np.sin(phase-.88)
 return np.stack([x-y*slope+.071*t**2*np.sin(phase)**2,y+dy,z+dz],axis=1)
fish.shape_key_add(name='Undulation')
for i in range(1,13):
 key=fish.shape_key_add(name='Tail beat %02d'%i,from_mix=False)
 key.data.foreach_set('co',wave(193+i*2).astype('f').ravel())
ks=fish.data.shape_keys;ks.use_relative=False
ks.key_blocks[0].data.foreach_set('co',wave(193).astype('f').ravel())
# Repeat with the same phase at the exact key boundary.
fc=ks.animation_data_create();fc.action=b.data.actions.new("Swimming");fc=fc.action.fcurves.new("eval_time")
for f in range(73,290):
 k=fc.keyframe_points.insert(f,((f-193)%24)*5);k.interpolation='LINEAR'
def swim(f,x,y,z,yaw,pitch,bank,scale):
 fish.location=(x,y,z);fish.rotation_euler=(bank,-pitch,yaw);fish.scale=(scale,)*3
 for name in ('location','rotation_euler','scale'):fish.keyframe_insert(data_path=name,frame=f)
# Two arcs. Dive back into the pigment, surface on the landing, then hover in the open side.
for args in [(89,.14,-.34,.72,pi,.4,.09,0),(97,-.91,-.03,1.16,pi,.53,-.12,.73),
 (104,-1.52,.28,1.68,2.58,.17,-.25,.96),(110,-1.82,.75,1.73,1.5,-.34,.44,.81),
 (121,-.85,1.38,1.14,.23,-.32,.14,.6),(130,.16,1.61,.49,-.11,-.55,-.18,.32),
 (136,.7,1.21,.12,-.9,-.4,0,0),(152,-.46,.51,.26,-3.1,.45,0,0),
 (159,-1.43,.65,1.03,-3.53,.77,.31,.57),(166,-1.8,.68,1.44,-4.38,.43,.12,.9),
 (174,-1.65,.72,1.7,-5.91,-.16,-.27,.91),(184,-1.31,.53,1.36,-6.75,-.37,-.12,.84)]:
 swim(*args)
for i in range(25):
 a=tau*i/24
 swim(193+i*4,-1.25+.16*sin(a),.26+.24*cos(a),1.145-.13*sin(a),-tau-.28*cos(a),-.17*cos(a)+.06,.13*sin(2*a),.78)
# The guiding lantern follows the fish instead of lighting the entire scene.
b.ops.object.light_add(type='POINT')
o=b.context.object;o.name='Reflected tide';o.parent=fish;o.location=(.26,0,-.1)
o.data.shadow_soft_size=.31;o.data.color=(.105,.64,1)
for f,w in [(89,0),(98,17),(110,6),(136,0),(152,0),(167,21),(193,11)]:o.data.energy=w;o.data.keyframe_insert(data_path='energy',frame=f)
# Eyes lead the head into each glance, then release it back to the camera.
from mathutils import Quaternion
action=rig.animation_data.action
head=rig.pose.bones['Head']
path=head.path_from_id('rotation_quaternion')
for fc in list(action.fcurves):
 if fc.data_path==path:action.fcurves.remove(fc)
for f in range(1,290):
 def beat(t):
  if t<81:return 0
  return .94*bell(t,99,9)+.71*bell(t,169,10)+.46*bell(t,240,12)
 w=beat(f) if f>82 else 0
 head.rotation_quaternion=Quaternion((0,1,0),-w)@Quaternion((1,0,0),.22*w)
 head.keyframe_insert(data_path='rotation_quaternion',frame=f,group='Head')
for fc in action.fcurves:
 if fc.data_path not in ['["Camera follow"]','["Look X"]']:continue
 for k in fc.keyframe_points:
  f=k.co.x
  if f<=82:continue
  w=min(1,1.5*beat(f+2))
  k.co.y=k.co.y*(1-w)+(-.97 if 'Look' in fc.data_path else 0)*w
# Lower the clock's glow as the living pigment arrives so it reads in front of the dial.
clock=O['Velis • the meridian clock'].active_material
node=next(n for n in clock.node_tree.nodes if n.type=='EMISSION')
for f,w in [(82,1),(95,.26),(176,.26),(193,.62)]:
 node.inputs[1].default_value=w;node.inputs[1].keyframe_insert(data_path='default_value',frame=f)
# Copy the exact evaluated values to the non-rendered boundary of the hold.
for fc in action.fcurves:
 if fc.data_path in (path,'["Look X"]','["Camera follow"]'):
  value=fc.evaluate(193)
  fc.keyframe_points.insert(289,value,options={'REPLACE'})
  fc.update()
