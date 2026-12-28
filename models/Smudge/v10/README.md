# Smudge V10 · Last Ferry

[Watch the 12-second Blender sequence](../../../dist/models/last-ferry-v10.mp4) · [Game integration](../../../tools/Smudge.md)

![Smudge opens his hand as Yun comes back over the bridge](../../../dist/models/quay-v10.jpg)

## Performance

The brush stays in Smudge's right hand. After the turn he loosens his left fingers, lifts the elbow, turns the palm out and catches the handle again. Watch the return of the koi around seven seconds. The last four seconds form the idle loop. Walk and Run carry the brush with one hand. Attack uses both hands for the stroke.

Run `python restore.py` at the repository root. Open **Smudge_Character.blend** for the actor or **Last_Ferry.blend** for the camera, lighting, quay and fish. In the stage, jump to frame 1 for the entrance, 171 for the open palm or 193 for the start of the loop. The duplicate key at 289 is excluded from playback.

## Rig and cloth

Both hands use their own wrist bones. The right wrist tracks the upper grip. The left arm uses shoulder, elbow and wrist rotations with separate curves for **Open fingers** and **Open thumb**. Keep **Grip** enabled for this mesh. The legacy bind action uses the alternate hand geometry.

The sleeves are hollow meshes with an inner lining and a continuous folded edge. Cuff weights transfer part of the secondary motion to the hem. The right sleeve gathers at the two overhead passes using the **Gather** control. The forearm ends taper under the hands, the woven guards sit back from the shaft and the waist ribbons meet the clasp. These are rigged deformations with authored corrections. A new pose may need its own correction.

## Reproduce and verify

With the prior assets restored, use Blender 4.3.2 and Python 3 from this directory.

```sh
python rebuild.py --check
blender -b build/Smudge_Character.blend --python-exit-code 1 -P check.py -- --between 1
python rebuild.py --movie
```

The generator reads V9 and writes into build. Movie generation also needs NumPy, SciPy, a POSIX shell and FFmpeg with libx264. The camera renders 1728 × 800 at 24 fps. The encode applies spatial and temporal noise reduction and a soft highlight glow. The stereo effects end at eight seconds.

- **check.py** compares evaluated triangles for 28 pairs on 464 whole frames across five actions, including each sleeve against both arms, the other sleeve, head, grips, waist ribbons, guards and brush. The optional --between pass samples the 10 sleeve pairs half a frame later.
- **contact.py** checks the wrist positions relative to the handle, finger opening and grip recovery.
- **V9 continuity.py** checks the stage across the idle boundary.

The checks exclude intentional seams and palm contact. They do not test every triangle pair or every possible blend between game states.
