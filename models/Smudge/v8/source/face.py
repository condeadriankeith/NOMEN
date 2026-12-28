# Signed camera steering in the local head frame. No load-time Python handlers.
def control(n,x,lo=0,hi=1):
 rig[n]=float(x);rig.id_properties_ui(n).update(min=lo,max=hi,soft_min=lo,soft_max=hi)
for n,x in [('Smile',.72),('Jaw',.2),('Focus',.16),('Camera follow',1),('Grip',1)]:control(n,x)
for n in ['Look X','Look Z','Brow L','Brow R']:control(n,0,-1,1)
def propertyvar(d,n,var):
 v=d.variables.new();v.name=var;v.targets[0].id=rig;v.targets[0].data_path='["'+n+'"]'
def drv(o,k,n,expr):
 d=o.driver_add(k).driver;propertyvar(d,n,'val');d.expression=expr
def morph(o,name,fn):
 if not o.data.shape_keys:o.shape_key_add(name='Rest')
 key=o.shape_key_add(name=name)
 for p in key.data:p.co=fn(*p.co)
 return key
def geo(i):return O['Mesh_'+str(i)]
# Maintain skin depth as the tooth band and lips close.
profile=[[-34,.1,17,.1],[-33,8,21,7],[-30,13,16,14],[-25,20,10,19],[-19,24,5,24],[-10,28,.5,28],[0,31,-1,29],[11,31,-2,32],[24,29,-3,31],[35,22,-4,24],[41,12,-4,14],[43,.1,-4,.1]]
def depth(x,y):
 i=1
 while i<12 and y>profile[i][0]:i+=1
 a,c=profile[i-1:i+1];l=profile[max(0,i-2)];r=profile[min(len(profile)-1,i+1)]
 t=(y-a[0])/(c[0]-a[0])
 w,u,v=[a[j]+(c[j]-a[j])*smooth(t)+t*(1-t)*(c[0]-a[0])*((1-t)*(c[j]-l[j])/(c[0]-l[0])-t*(r[j]-a[j])/(r[0]-a[0])) for j in (1,2,3)]
 ax=abs(x)
 return u+v*math.sqrt(max(0,1-(x/w)**2))+3.3*exp(-((ax-16)**2/87+(y+5)**2/37))-2.05*exp(-((ax-13)**2/77+(y-4)**2/32))+1.2*exp(-((y+26)**2/21+x*x/90))+4.6*exp(-(x*x/20+y*y/119))+9.1*exp(-(x*x/19+(y+5)**2/15))+3.65*exp(-((ax-4.6)**2/8+(y+5.8)**2/5))+2.2*exp(-((ax-11)**2/87+(y-11)**2/15))+1.4*exp(-(x*x/125+(y+15)**2/19))
def slide(x,y,z,X,Z):return (X,y+depth(x,z)-depth(X,Z),Z)
for i in range(55,65):
 o=geo(i)
 def closed(x,y,z):
  return slide(x,y,z,x*.79,-15.9+.42*(x/16)**2+.17*(z+16-6*(x/16)**2))
 drv(morph(o,'Set mouth',closed),'value','Smile','1-val')
 def speak(x,y,z):
  amount=.22 if i in [57,58,60,61,62,63,64] else max(0,min(1,(-z-12+4*(x/16)**2)/8))
  return slide(x,y,z,x,z-3.5*amount)
 drv(morph(o,'Speak',speak),'value','Jaw','val')
for i in [243,245]:
 drv(morph(geo(i),'Relax',lambda x,y,z:slide(x,y,z,x,z-3)),'value','Smile','1-val')
drv(morph(O['Smudge | sculpt'],'Jaw',lambda x,y,z:(x,y,z-2.6*smooth((-z-16)/13))),'value','Jaw','val')
g=P['Gaze'];g.bone.use_deform=False
c=g.constraints.new('DAMPED_TRACK');c.target=cam;c.track_axis='TRACK_Y'
for sign,ids in [(-1,[5,6,7]),(1,[40,41,42])]:
 for i in ids:
  o=geo(i)
  for axis in (0,2):
   def steer(x,y,z):
    X=x+(3.05 if axis==0 else 0)
    Z=z+(.91 if axis==2 else 0)
    return slide(x,y,z,X,Z)
   key=morph(o,'Aim '+str(axis),steer);key.slider_min=-1;key.slider_max=1.26
   d=key.driver_add('value').driver
   propertyvar(d,'Camera follow','follow');propertyvar(d,'Look X' if axis==0 else 'Look Z','manual')
   v=d.variables.new();v.type='TRANSFORMS';v.name='angle';a=v.targets[0];a.id=rig;a.bone_target='Gaze';a.transform_space='LOCAL_SPACE';a.transform_type='ROT_Z' if axis==0 else 'ROT_X'
   d.expression=('max(-.46,min(1.26,.66+manual+follow*angle*' if axis==0 else 'max(-.56,min(1,manual+follow*angle*')+('1.65' if axis==0 else '1.6')+'))'
for n in ['Mesh_8','Mesh_8.001']:
 o=O[n]
 for axis in (0,2):
  d=o.driver_add('location',axis).driver
  propertyvar(d,'Camera follow','follow');propertyvar(d,'Look X' if axis==0 else 'Look Z','manual')
  v=d.variables.new();v.type='TRANSFORMS';v.name='a';t=v.targets[0];t.id=rig;t.bone_target='Gaze';t.transform_space='LOCAL_SPACE';t.transform_type='ROT_Z' if axis==0 else 'ROT_X'
  d.expression=str(o.location[axis])+('+max(-.46,min(1.26,.66+manual+follow*a*' if axis==0 else '+max(-.56,min(1,manual+follow*a*')+('1.65' if axis==0 else '1.6')+'))*'+('3.05' if axis==0 else '.91')
for num in (13,14,47,48):
 o=geo(num)
 key=morph(o,'Lift',lambda x,y,z:slide(x,y,z,x,z+2.1))
 key.slider_min=-1
 drv(key,'value','Brow R' if num<40 else 'Brow L','val')
 drv(morph(o,'Intent',lambda x,y,z:slide(x,y,z,x,z-3*(1-abs(x)/22))),'value','Focus','val')
for root in [prop,O['Palm L'],O['Palm R']]:
 for o in [root,*root.children_recursive]:
  if o.type=='MESH':
   o.animation_data_clear()
   for path in ('hide_render','hide_viewport'):drv(o,path,'Grip','val<0.5' if root==prop else 'val>=0.5')
