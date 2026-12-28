import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open('rig.py').read())
print('SETUP',len(P))
exec(open('act.py').read())
b.context.preferences.filepaths.save_version=0
rig.animation_data.action=b.data.actions['Idle'];s.frame_end=96;s.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('../rig8/base.blend'),compress=True)
import json
json.dump(dict(tips=[list(i) for i in tips],poses=[[list(v) for v in row] for row in poses]),open('../rig8/tracks.json','w'))
