# Subject height in camera space, azimuth, target, relative elevation. 2.16 landscape.
s.render.resolution_x=1296;s.render.resolution_y=600
cam.data.type='PERSP';cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.lens=49
cam.name='Director • Velis'
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def shoot(f,az,height,x,y,z,rise,roll=0):
 d=height*49/24
 cam.location=(x+d*sin(az),y-d*cos(az),z+rise);aim(cam,(x,y,z))
 cam.rotation_euler.rotate_axis('Z',roll)
 for k in ('rotation_euler','location'):cam.keyframe_insert(data_path=k,frame=f)
for shot in [
(1,-.57,.68,1.53,-.52,.226,.105,-.095),(15,-.31,.71,1.56,-.53,.24,.12,-.049),
(23,-.16,1.24,1.26,-.18,.99,.03,.028),(33,.16,.59,1.151,-.03,1.626,.014,.046),
(43,.23,.55,1.161,-.02,1.637,.01,.018),(48,.25,.51,1.161,-.02,1.59,.01,0),
(61,.58,2.45,1.15,-.1,.92,.37,-.036),(69,.36,2.56,1.12,-.14,.99,.66,-.074),
(81,-.17,2.69,1.16,-.16,1.02,.38,.054),(89,-.32,2.7,1.08,0,1.02,-.09,.047),
(101,-.23,2.38,1,0,1,.15,.014),(111,-.07,2.33,.94,0,.96,.29,-.033),
(121,.27,2.82,.68,0,1.36,-.42,-.073),(131,.58,2.95,.18,.04,1.45,-.51,.066),
(139,.26,2.38,-.27,-.05,.994,.16,.016),(151,.26,2.38,-.27,-.05,.994,.16,.016),
(160,.19,1.45,-.18,-.08,1.31,.05,-.03),(169,.25,.62,-.175,0,1.60,.01,-.032),
(174,.27,.63,-.175,0,1.595,.01,-.028),(185,.159,2.16,-.55,0,1,.39,0),
(193,.115,2.53,-.68,0,.996,.48,0),(289,.115,2.53,-.68,0,.996,.48,0)]:
 shoot(*shot)
