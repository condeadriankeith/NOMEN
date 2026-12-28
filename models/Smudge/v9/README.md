# Smudge · Last Ferry

[Watch the film](Last_Ferry.mp4) · [Idle loop](Idle.mp4) · [Facial close-up](Glance.jpg)

![Smudge and a cobalt koi on the quay at dusk](Last_Ferry.jpg)

On the last crossing of the evening, Smudge gets a little company. He draws a ribbon of pigment across the quay. A koi swims free of the stroke, dives through the light and waits for him to notice it.

## Watch

Open `index.html` locally with the movies and JPEGs beside it. The 12-second film runs at 24 fps. The final four seconds also play as a separate silent loop. The first eight seconds use stereo brush, water, footstep and cloth sounds.

| Frames | Direction |
| --- | --- |
| 1–20 | Stay near the pavement as the loaded tip hangs over the inlay. |
| 21–52 | Cut on a blink. The eyes lift first, one eyebrow follows and the smile comes last. |
| 53–82 | Move low across the stroke. Catch the bristles compressing against the deck. |
| 83–152 | Let the wave fill the open half of the frame. The fish breaks away as Smudge turns to follow it. |
| 153–192 | The koi surfaces again in the curl of the last stroke. Ease into the full-length view. |
| 193–288 | Hold the camera still. The fish beats its tail four times while Smudge glances over and back. |

## Edit

Run `python restore.py` at the repository root after cloning. In this folder open **Smudge_Character.blend** for the character alone or **Last_Ferry.blend** for the performance in Blender 4.3.2. The stage opens on frame 193. Press Shift+Left Arrow for the beginning.

V9 keeps the [V8 rig, controls, body choreography and baked cloth](../v8/README.md). Both files get the fitted collar, wrist wraps, ankle and sandal alignment, revised mouth shapes, brows and material adjustments. The stage adds the head turns and eye cues tied to the fish. The fish is a separate animated mesh with a traveling deformation along its spine, paired fins, forked tail, barbels and moving light. Its brush-painted markings use individual mesh regions. The scene uses modeled lights along the waterfront, depth of field, a blue backlight and a warm key.

## Rebuild

With Blender on PATH, run `python rebuild.py --check` here. The script reads the two restored V8 scenes, writes fresh copies into build and runs the mesh and idle checks. The released scenes remain untouched. To regenerate the review movies run `python rebuild.py --movie` with NumPy, SciPy, a POSIX shell and FFmpeg installed. The movie uses 972 × 450 pixels and a denoising and glow pass. The saved camera renders at 1728 × 800 by default.

[check.py](check.py) tests 16 selected pairs on each of 464 whole frames of Preview, Idle, Walk, Run and Attack. [continuity.py](continuity.py) compares the camera, facial controls, bone transforms and fish geometry at frames 193 and 289. The latter is the excluded endpoint. These checks do not cover every surface, interpolated subframes or new motions. Re-bake the fabric after changing body animation. The koi and camera are authored for Blender. No changes to the gameplay renderer or Unity project are included.
