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

for name in ['Smudge_Character.blend','Smudge_V8.blend']:
    source=root.parent/'v8'/name
    if not source.exists():
        raise FileNotFoundError('Run python restore.py at the repository root first.')
    blender(source,'-P',root/'lantern.py')

if args.check:
    blender(work/'Smudge_Character.blend','-P',root/'check.py','--','1')
    blender(work/'Last_Ferry.blend','-P',root/'continuity.py')

if args.movie:
    run([sys.executable,root/'foley.py'],check=True)
    for start,end,samples in [(1,20,9),(21,52,16),(53,288,8)]:
        blender(work/'Last_Ferry.blend','--python-expr',
                'import bpy as b;s=b.context.scene;s.render.resolution_x=972;'
                f's.render.resolution_y=450;s.cycles.samples={samples}',
                '-o',str(frames/'####'),'-s',str(start),'-e',str(end),'-a')
    run(['sh',root/'encode.sh'],cwd=root,check=True)
