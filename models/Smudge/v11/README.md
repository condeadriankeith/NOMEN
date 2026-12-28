# Smudge V11 · Last Ferry

[Watch the Blender entrance](../../../dist/models/last-ferry-v11.mp4) · [Game setup](../../../tools/Smudge.md) · [Skill effects and timing](Ink.md)

![Smudge with the living ink koi](../../../dist/models/quay-v11.jpg)

## Inspect the character

Select **3D Model** for the 12-second stage entrance. Drag to turn the game mesh. The portrait button brings the eyes into view from the open side of the handle. Pinch to retain an arbitrary angle. Tap to paint. Replay goes back to the camera on the bridge. The final four seconds loop from frame 193. The film itself is pre-rendered and cannot respond to a drag.

![Interactive game views with portrait, cast and side view](Studio.jpg)

- **Eyes** use signed iris offsets. The highlights travel with the iris geometry in Blender and in the game export. The close-up shifts attention from the brush to the viewer. The interactive gaze uses the current head orientation and view elevation with a soft limit as Smudge turns away.
- **Outfit** retains both faces and folded rims of the sleeves. The export preserves both arms and the trouser legs at source density. A projected depth grid from the animated thighs corrects the loose waist ties during knee lifts. Fold shading is bound to the mesh. The Blender materials add fine twill, mottled dye and sheen.
- **Brush** uses a pinned falloff along the tuft. Lateral acceleration and gravity in bristle space drive two spring channels per Blender action. The free length receives the largest deflection. Floor proximity reduces bending. The interactive model adds independent damped motion to the brush, coat, ties and thread as the player turns.
- **Hands** retain independent wrist and finger channels. The left hand releases during idle, walking and running. It returns for the two-handed attack.

## Rebuild

Run `python restore.py` at the repository root to assemble and verify both editable V11 Blender files. Use Blender 4.3.2. The generator reads V10 and writes exclusively to v11/build. To regenerate, run the following from the repository root with Blender, Node, Python, NumPy, SciPy, FFmpeg and a POSIX shell available.

```sh
python models/Smudge/v11/rebuild.py --check --movie
blender -b models/Smudge/v11/build/Smudge_Character.blend --python-exit-code 1 -P tools/export-smudge.py
blender -b models/Smudge/v11/build/Smudge_Character.blend --python-exit-code 1 -P models/Smudge/v10/check.py -- --between 1
```

The delivered movie is 1728 × 800 at 24 fps. Check the eye shift at frames 26–42, paint contact at 73, the midair turn around 125 and the returning koi at 167–184.

## Surface checks

The Blender scan tests 28 pairs at 464 frames across Preview, Idle, Walk, Run and Attack. A second scan checks 10 sleeve pairs halfway between frames. Wrist contact and the idle wrap have independent tests. To check the final exported triangles after quantization, pose blending and turn inertia, run both passes below after installing the Node dependencies.

```sh
node test/smudge-surfaces.mjs models/Smudge/v11/build/scan 1
blender -b --python-exit-code 1 -P models/Smudge/v11/surfaces.py -- models/Smudge/v11/build/scan
node test/smudge-surfaces.mjs models/Smudge/v11/build/scan 1 --burst
blender -b --python-exit-code 1 -P models/Smudge/v11/surfaces.py -- models/Smudge/v11/build/scan
```

The first pass covers 200 poses and the second covers 216 with abrupt reversals and skill transitions. Each checks 17 surface pairs. These are finite samples. Tailored seams and gripping contact are intentional. The rig uses pose corrections, constrained secondary motion and a local contact approximation. It does not simulate every yarn or individual brush fibre.
