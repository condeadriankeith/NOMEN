s.frame_start=1;s.frame_end=288;s.render.fps=24;s.render.use_persistent_data=True
# Turn, lean, weight, compression, brush inclination/height/lateral reach,
# gaze, nod, roll, secondary accents, spin, elevation, stride, pressure.
idle=[-.085,.1,-8,-33,.12,20,-8,.27,-.12,.19,0,0,0,0,0]
gather=[-.51,.21,-46,-101,.48,34,-25,-.58,.16,-.17,.96,0,0,0,0]
strike=[.48,-.17,31,-59,-.79,76,10,.42,.08,.13,-1,0,0,0,1]
finish=[.29,-.14,26,-47,-1.032,84,-4,.14,-.19,.24,-.8,0,0,0,0]
keys=[
(1,[.05,.13,0,-56,-.04,17,0,-.31,.24,-.13,.3,0,0,0,0]),
(17,[-.09,.17,-18,-69,.18,3,-23,-.02,.29,-.15,.35,0,0,0,0]),
(29,[-.19,.08,-26,-43,.19,25,-18,.09,-.03,.05,.3,0,0,0,0]),
(39,[.07,.1,-9,-26,.06,15,4,.26,-.15,.24,.1,0,0,0,0]),
(47,[.09,.13,-8,-27,.06,15,5,.28,-.09,.26,.05,0,0,0,0]),
(61,gather),(66,[-.48,.18,-38,-94,.38,45,-21,-.46,.09,-.14,.83,0,0,0,1]),
(73,[.14,-.08,14,-65,-.33,38,-14,.19,.04,0,-.54,0,0,0,1]),
(81,strike),(88,finish),
(99,[.12,.16,16,-28,-.42,73,-26,.55,-.09,.19,.5,0,0,0,0]),
(109,[-.32,.14,-31,-103,.21,18,-16,-.24,.23,.06,.8,0,0,0,0]),
(113,[-.34,.1,-34,-84,.35,51,0,.06,.04,-.12,.93,0,0,0,0]),
(119,[-.19,-.13,-7,-42,.52,83,15,.19,-.18,-.06,.49,.83,173,-83,0]),
(126,[.23,-.19,11,-64,.29,92,31,.38,-.28,-.21,-.32,3.06,259,-267,0]),
(133,[.31,-.04,15,-78,-.89,80,8,.12,-.18,.21,-.98,5.53,192,-429,0]),
(139,[.44,-.22,32,-63,-1.06,53,29,.49,.03,.08,-.99,2*pi,0,-535,0]),
(143,[.34,-.27,40,-131,-.75,4,4,.08,.28,-.19,-.89,2*pi,0,-535,0]),
(150,[.21,-.13,26,-86,-.64,15,3,-.14,.18,-.13,-.31,2*pi,0,-535,0]),
(161,[.07,.11,9,-34,-.23,36,1,.27,-.11,.09,.4,2*pi,0,-535,0]),
(171,[.09,.13,-5,-27,.09,30,9,.32,-.23,.29,.21,2*pi,0,-535,0]),
(182,[-.17,.05,-18,-49,.28,31,-16,.09,-.03,.05,-.38,2*pi,0,-535,0]),
(193,[*idle[:11],2*pi,0,-535,0])]
def sample(t,keys):
 for i,((a,u),(b,v)) in enumerate(zip(keys,keys[1:])):
  if a<=t<=b:
   f=(t-a)/(b-a);out=[]
   def slope(k,j):
    if k<=0 or k>=len(keys)-1:return 0
    A,B,C=keys[k-1:k+2];p=(B[1][j]-A[1][j])/(B[0]-A[0]);q=(C[1][j]-B[1][j])/(C[0]-B[0])
    return 2*p*q/(p+q) if p*q>0 else 0
   for j,(x,y) in enumerate(zip(u,v)):
    out.append(x+(y-x)*smooth(f)+f*(1-f)*(b-a)*((1-f)*slope(i,j)-f*slope(i+1,j)))
   return out
 return keys[-1][1][:]
def pulse(x,mid,width):return exp(-((x-mid)/width)**2)
def samplepose(clip,f):
 global feet,sole,press,advance,travel,reach,pitch,adjust
 feet={'R':V(-92,50,67),'L':V(103,50,-52)}
 sole={'R':0,'L':0};reach=0;pitch=.215;adjust=0;advance=0
 mood=.76;jaw=.16;focus=0;blink=0;follow=1;look=0;lookz=0;bl=0;br=0
 if clip=='Preview' and f<193:
  v=sample(f,keys);travel=v[13]+535
  # Plant the lead foot, then step out to brace the low sweep.
  for l,sign in [('R',-1),('L',1)]:
   a=smooth((f-42)/16) if l=='L' else smooth((f-12)/14)
   foot=feet[l]
   feet[l]=foot+V(-sign*39*(1-a),41*sin(pi*a),-sign*69*(1-a))
   jump=smooth((f-113)/9)*smooth((139-f)/8)
   feet[l]+=V(sign*24,jump*0+(106 if l=='L' else 54),(-32 if l=='L' else 90))*jump
   sole[l]=jump*(.69 if l=='L' else .16)
  pitch+=.10*pulse(f,126,11)+.04*pulse(f,73,9)
  focus=max(pulse(f,11,16),pulse(f,63,14),pulse(f,110,9),pulse(f,143,10))
  mood=.1+.84*pulse(f,42,13)+.36*pulse(f,91,13)+.64*pulse(f,126,10)+.88*smooth((f-150)/16)-.22*smooth((f-174)/19)
  jaw=.04+.43*pulse(f,43,6)+.84*pulse(f,81,9)+.39*pulse(f,114,8)+.59*pulse(f,170,7)
  follow=1-.83*focus;look=-.48*pulse(f,60,13)+.57*pulse(f,14,9);lookz=-.57*focus
  bl=.94*pulse(f,37,6)+.61*pulse(f,168,9);br=-.57*pulse(f,37,6)
  blink=max(pulse(f,i,1.2) for i in [20,53,101,141,158,178])
 elif clip in ('Preview','Idle'):
  t=((f-(193 if clip=='Preview' else 1))%96)/96;w=2*pi*t;v=idle[:];travel=0
  v[0]+=.14*sin(w);v[1]+=.066*sin(w);v[2]+=14*sin(w);v[3]+=8*sin(2*w)
  v[4]+=.081*sin(w);v[5]+=11*sin(w)**2
  v[7]-=.49*pulse(t,.5,.12);v[8]+=.31*pulse(t,.5,.135);v[9]+=.11*sin(w)
  if clip=='Preview':v[11]=2*pi
  mood-=.54*pulse(t,.51,.15);follow-=.91*pulse(t,.47,.14);look=.82*pulse(t,.43,.12);lookz=-.72*pulse(t,.49,.15)
  bl=.8*pulse(t,.74,.09);blink=max(pulse(t,i,.013) for i in [.34,.7])
 elif clip=='Attack':
  v=sample(f,[(1,idle),(9,gather),(12,[-.31,.11,-28,-71,.27,33,-22,-.28,.11,-.06,.75,0,0,0,1]),(18,strike),(22,finish),(33,idle)])
  travel=0;focus=pulse(f,14,7);mood=.76-.68*focus;jaw=.6*pulse(f,18,4);follow=.6
 else:
  fast=clip=='Run';period=18 if fast else 30;t=((f-1)%period)/period;w=2*pi*t
  swing=sin(w);v=idle[:];travel=0;stance=.35 if fast else .6
  compression=cos(2*w-pi*2*stance)
  v[0]=(.31 if fast else .21)*swing;v[1]=.07*cos(w);v[2]=13*sin(w)
  v[3]=(-66-21*compression) if fast else (-35-12*compression)
  v[4]=.36+.15*swing;v[5]=60+11*compression;v[6]=-12+13*swing
  v[7]=.08*swing;v[8]=.09 if fast else .03;v[9]=.04*cos(w)
  v[12]=18*max(0,-compression) if fast else 0
  mood=.18 if fast else .42;focus=.84 if fast else .16;follow=.13
  for l,sign in [('R',-1),('L',1)]:
   ph=(t+(.5 if sign==1 else 0))%1
   z=(ph-stance)/(1-stance)
   stride=119 if fast else 100
   fw=stride*(1-2*ph/stance) if ph<stance else stride*(-1+2*smooth(z))
   h=0 if ph<stance else (137 if fast else 54)*sin(pi*z)**2
   if fast:h-=v[12] if ph<stance else min(v[12],h)
   feet[l]=V(10+sign*42,50+h,fw);sole[l]=max(0,h/165)*.69
 if clip in ['Preview','Attack']:
  reach+=18*pulse(f,84 if clip=='Preview' else 20,2.6)
 press=v[14]
 # Keep the support leg within reach at toe-off.
 for l,x in [('R',-14),('L',38)]:
  r=feet[l]/S
  v[3]=min(v[3],r.z+math.sqrt(max(1,385**2-(r.x-x-v[2])**2-r.y**2))-438)
 D=pose(f,*v[:7],1,*v[7:13],blink=blink)
 return D,{'Smile':mood,'Focus':focus,'Jaw':jaw,'Camera follow':follow,'Look X':look,'Look Z':lookz,'Brow L':bl,'Brow R':br,'Grip':1.}
def bake(clip,n):
 global fabric,tieState,last,tips,contacts
 exec(open('dynamics.py').read(),globals());fabric=Fabric();tieState={};tracks={};frames=[]
 def record(path,f,vals):
  for i,v in enumerate(vals):tracks.setdefault((path,i),[]).extend((f,v))
 lastq={}
 if clip!='Preview':
  for f in range(max(1,n-32),n):samplepose(clip,f)
  tips.clear()
 for f in range(1,n+1):
  D,properties=samplepose(clip,f)
  frames.append((D['Head']@face,D['Brush']@pivot,D['Root'].translation.copy()))
  for k,v in properties.items():record('["'+k+'"]',f,[v])
  for p in P:
   if p.name=='Gaze':continue
   b0=p.bone.matrix_local
   loc=b0.inverted()@(D[p.parent.name].inverted() if p.parent else Matrix.Identity(4))@D[p.name]@b0
   t,q,scale=loc.decompose()
   if p.name in lastq and q.dot(lastq[p.name])<0:q.negate()
   lastq[p.name]=q
   path='pose.bones["'+p.name+'"].'
   record(path+'location',f,t)
   if not p.name.startswith(('Drape.','Tie.')):
    record(path+'rotation_quaternion',f,q);record(path+'scale',f,scale)
 action=b.data.actions.new(clip);action.use_fake_user=True
 for (path,i),values in tracks.items():
  data=np.array(values).reshape((-1,2))
  if clip!='Preview' or n==289:
   boundary=192 if clip=='Preview' else 0
   if True:
    for k in range(1,5):
     data[-k,1]+=(data[boundary,1]-values[-1])*smooth((5-k)/4)
  if np.ptp(data[:,1])<1e-7:data=data[:1]
  fc=action.fcurves.new(path,index=i,action_group=path.split('"')[1] if path.startswith('pose.') else 'Expression')
  fc.keyframe_points.add(len(data));fc.keyframe_points.foreach_set('co',data.astype('f').ravel())
  for k in fc.keyframe_points:k.interpolation='LINEAR'
  fc.update()
 print('BAKED',clip,len(tracks),flush=True)
 return action,frames
rig.animation_data_create()
for name,n in [('Walk',31),('Run',19),('Attack',33),('Idle',97)]:
 bake(name,n)
A,poses=bake('Preview',289)
rig.animation_data.action=A
# Neutral action independent of the stage or external scripts.
bindAction=b.data.actions.new('Bind • open hands');bindAction.use_fake_user=True
for fc in A.fcurves:
 p=fc.data_path;i=fc.array_index
 if p.startswith('pose.'):val=float(p.endswith('scale') or p.endswith('rotation_quaternion') and i==0)
 else:val=0
 bindAction.fcurves.new(p,index=i,action_group=fc.group.name).keyframe_points.insert(1,val)
for name in ['Fabric • simulated','Face','Brush','Body']:
 rig.data.collections.new(name)
for bone0 in rig.data.bones:
 groupname='Fabric • simulated' if bone0.name.startswith(('Drape','Tie.')) else 'Face' if bone0.name.startswith(('Brow','Eyelid','Gaze','Curls','Gold drop')) else 'Brush' if bone0.name in ('Loop','Bristle','Brush','Tassel') else 'Body'
 rig.data.collections[groupname].assign(bone0)
for obj in b.context.selected_objects:obj.select_set(False)
rig.select_set(True);b.context.view_layer.objects.active=rig
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.overlay.show_overlays=False;v.region_3d.view_distance=3.4;v.region_3d.view_location=(0,0,1)
  v.region_3d.view_rotation=(.7071,.7071,0,0);v.shading.color_type='MATERIAL'
