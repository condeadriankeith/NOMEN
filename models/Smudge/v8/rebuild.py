"""Run after restore.py. Keep output separate from the released files."""
import argparse
from pathlib import Path
import shutil
import subprocess

options = argparse.ArgumentParser()
options.add_argument('--movie', action='store_true')
options.add_argument('--check', action='store_true')
args = options.parse_args()
base = Path(__file__).resolve().parent
work = base / 'build'
for name in ('rig8', 'stage8', 'test8', 'lab8', 'render8'):
    (work / name).mkdir(parents=True, exist_ok=True)
shutil.copytree(base / 'source', work / 'source', dirs_exist_ok=True,
                ignore=shutil.ignore_patterns('*.part*'))

def blender(scene, *commands):
    subprocess.run(['blender', '-b', *scene, '--python-exit-code', '1', *commands],
                   cwd=work, check=True)

rig = [work / 'rig8/base.blend']
blender([], '-P', work / 'source/start.py', '--', 'build')
blender(rig, '-P', work / 'source/stage.py')
if args.check:
    blender(rig, '-P', work / 'source/check.py', '--', '1')
if args.movie:
    blender([work / 'stage8/Smudge_V8.blend'], '--python-expr',
            'import bpy as b;s=b.context.scene;s.cycles.samples=6;'
            's.render.resolution_x=864;s.render.resolution_y=400;'
            's.render.image_settings.compression=8;s.render.use_persistent_data=True',
            '-o', str(work / 'render8/####'), '-a')
    subprocess.run(['sh', base / 'encode.sh', 'render8'], cwd=work, check=True)
