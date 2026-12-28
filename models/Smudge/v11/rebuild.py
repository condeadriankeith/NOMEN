"""Non-destructive Blender 4.3.2 build. First run restore.py at the root."""
from pathlib import Path
from subprocess import run
import argparse
import sys

parser=argparse.ArgumentParser()
parser.add_argument('--movie',action='store_true')
parser.add_argument('--check',action='store_true')
args=parser.parse_args()
root=Path(__file__).resolve().parent
work=root/'build'
frames=work/'frames'
frames.mkdir(exist_ok=True,parents=True)

def blender(scene,*ops):
    run(['blender','-b',scene,'--python-exit-code','1',*ops],cwd=root,check=True)

for name in ['Smudge_Character.blend','Last_Ferry.blend']:
    source=root.parent/'v10'/name
    if not source.exists():
        raise FileNotFoundError('Run python restore.py at the repository root first.')
    blender(source,'-P',root/'refine.py')

if args.check:
    blender(work/'Smudge_Character.blend','-P',root.parent/'v10'/'check.py','--','1')
    blender(work/'Smudge_Character.blend','-P',root.parent/'v10'/'contact.py')
    blender(work/'Last_Ferry.blend','-P',root.parent/'v9'/'continuity.py')

if args.movie:
    run([sys.executable,root.parent/'v9'/'foley.py'],check=True)
    from shutil import copyfile
    copyfile(root.parent/'v9'/'build'/'Ferry.wav',work/'Ferry.wav')
    for start,end,samples in [(1,20,8),(21,52,14),(53,288,8)]:
        blender(work/'Last_Ferry.blend','--python-expr',
                'import bpy as b;s=b.context.scene;s.render.use_persistent_data=True;'
                f's.render.image_settings.compression=15;s.cycles.samples={samples}',
                '-o',str(frames/'####'),'-s',str(start),'-e',str(end),'-a')
    run(['sh',root/'encode.sh'],cwd=root,check=True)
