# Smudge V8 · The Bridge Painter

[Watch the entrance](Smudge_V8.mp4) · [Compare idle, walk, run and attack](Motion.mp4) · [Inspect the idle loop](Idle.mp4)

![Smudge with his loaded brush on the bridge](Portrait.jpg)

| The glance | Broadside | Landing |
| --- | --- | --- |
| ![Expression](Grin.jpg) | ![Paint crest](Broadside.jpg) | ![Turn](Landing.jpg) |

Open `index.html` locally to play, pause, skip to the idle, mute or replay. The 12-second film includes eight seconds of acting and a four-second hold. The skip destination uses the same 96 frames. The motion reel uses fixed views so you can inspect the body without the moving camera.

## Start with the character

From the repository root run `python restore.py` to join and verify the large assets. Open **Smudge_Character.blend** in Blender 4.3.2 for the working rig or **Smudge_V8.blend** for the staged shot. Both live in this folder. The stage opens on the hold. Jump to frame 1 to play from the beginning.

The character preserves the original neutral sculpt as a starting point. V8 adds facial deformation, articulated grips, a fitted coat with a separate lower panel and belt ribbons, a loaded brush with flexible bristles, and a shared skeleton. Toggle overlays with Shift+Alt+Z to inspect bones. With the armature selected, switch actions in the Dope Sheet’s Action Editor and set the playback range below. Duplicate an action before editing it.

| Action | Frames at 24 fps | Use |
| --- | --- | --- |
| Bind • open hands | 1 | Neutral inspection |
| Idle | 1–96 | Relaxed hold |
| Walk | 1–30 | In-place stride |
| Run | 1–18 | In-place faster stride |
| Attack | 1–32 | Brush strike and recovery |
| Preview | 1–288 | Performance timed to the bridge scene |

The closing key of each cycle is excluded from playback. Select the armature’s Object Properties → Custom Properties for Smile, Jaw, Focus, Brow L, Brow R and Grip. Key changes on the duplicate action so playback preserves them. Use Camera follow at 1 for tracking or at 0 for manual Look X and Look Z. Move the camera object to test tracking. Orbiting a viewport leaves the camera still. Retarget the Gaze constraint if replacing the camera.

## Clothing and contact

V7 used springs and pose corrections tuned to one performance. Those corrections could leave the hem out of step with a moving knee. V8 solves a pinned cloth grid against animated leg and handle capsules. Fabric bones store the resulting motion. The ribbons solve separately. Brush pressure adjusts the handle before the hands solve, with independent bristle bend and cord follow-through.

**Changes to the body motion require a new cloth bake.** Scrubbing plays saved keys. For a new cycle, edit samplepose and the bake calls in [act.py](source/act.py), extend the action list in [check.py](source/check.py) and rebuild. Review the new loop and its transitions in the intended camera. The character file is an editable Blender master. Engine export, runtime constraints and animation blending need separate testing.

## Reproduce and inspect

With Blender on PATH, run these commands from this folder after restoring the assets.

```sh
python rebuild.py --check
node ../../../dist/vfx-lab/verify.mjs
```

Generated scenes go to `build/rig8/base.blend` and `build/stage8/Smudge_V8.blend`. Use `python rebuild.py --movie` with a POSIX shell and FFmpeg for the 864 × 400 review encode in build. The included Foley recording can be regenerated from the source folder with Python, NumPy and SciPy.

The mesh test compares 13 selected group pairs on the evaluated meshes at each of 464 playback frames. It covers the coat, trouser legs, brush, sash, shoes, grips, sleeves and fringe in the combinations listed in check.py. It excludes intentional attachments, other mesh pairs, subframes and transitions. To test the released rig directly run `blender -b Smudge_Character.blend --python-exit-code 1 -P source/check.py -- 1`.

## Direction

The [production bible](../../../docs/guides/NOMEN_Champion_Preview_Bible.md) guides the wide composition. At frame 193 the head is 62% across the shot. The bridge, clock tower and mountains form separate depth layers. The stroke stays on the deck as the camera moves. The crest, droplets and airborne stroke have their own timing and volume.

See the [illustrated VFX guide](../../../docs/vfx/NOMEN_VFX_Field_Guide.pdf), [shot timings and Cinemachine handoff](../../../docs/vfx/Production.md) and [roster specifications](../../../docs/vfx/Roster.md). The Three.js studies run separately from gameplay.
