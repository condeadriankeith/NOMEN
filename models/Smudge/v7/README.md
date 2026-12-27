# Smudge · The Bridge Painter

[Watch First Light](Smudge_v7.mp4) · [Full portrait](Portrait.jpg) · [Brush detail](Brush.jpg)

| Resting pose · 241 | Loaded brush · 1 |
| --- | --- |
| ![Smudge on the bridge](Portrait.jpg) | ![Sable head and enamel collar](Brush.jpg) |

Open `index.html` locally to play the entrance, mute the effects, skip ahead or pause the idle. Keep the JPEGs and both MP4 files beside the page. The full film is 14 seconds at 24 fps. The separate four-second idle is silent.

## Working with the rig

Run `python restore.py` from the repository root to assemble the scene and verify its digest. Open `models/Smudge/v7/Smudge_v7.blend` in Blender 4.3.2. The saved camera shows frame 241. Frame 0 is the open-hand T-pose. The character uses the **Smudge • performance** armature. Use rendered view to see the pigment and enamel shading.

This standalone study follows the [Champion Preview Production Bible](../../../docs/guides/NOMEN_Champion_Preview_Bible.md). It leaves the V4 study and browser game unchanged.

### Brush and motion

The new head has a wide fluted belly, fine swept tip, streaked cream-to-cobalt pigment and a flared enamel socket. The widest nominal section spans 130 model units in depth, up from approximately 62 in the earlier design. The shaft leans away from the legs. Both wrists follow its rigid transform, and the loaded head bends separately. The pressure pass uses the lowest strands to position the brush before the two arm chains solve. The stroke remains on the bridge in world space.

### Garment construction

The shell, matching lining, bound edges and return share the revised cut. The upper center seam is welded. The front opens around the knees, and the adjusted right hip sits inside the waist. The sash tails are shorter and swing away from the coat on impact.

The animation uses baked spring motion and corrective shapes. Damped springs respond to body turn, vertical movement and shaft speed at four substeps per frame. The hem, panels, cuffs, sash ends, tassel and brush have separate responses. The knee correction adds space in deep poses. These controls are tuned for this clip. New motions need a fresh collision check.

| Frames | Review |
| --- | --- |
| 1–49 | Inspect the loaded tip against the deck, then the sideways glance. |
| 50–101 | Follow the gather and low sweep. Deck contact starts at 75. |
| 102–178 | The scrape stops at lift. Check the coat openings and the raised foot through the turn at 162. |
| 179–200 | Inspect the sash through compression, especially frames 177–181. The feet stay planted after landing. |
| 201–240 | Check the grin and return to the portrait camera. |
| 241–336 | Loop these 96 frames. The matching key at 337 is excluded from playback. |

## Verification and rendering

Run from this directory after restoring the scene. The Blender checks use bundled Python and NumPy.

```sh
blender -b Smudge_v7.blend --python-exit-code 1 -P check.py
blender -b Smudge_v7.blend --python-exit-code 1 -P intersections.py
blender -b Smudge_v7.blend -o //renders/#### -a
sh encode.sh renders
```

The first check measures bristle height throughout the stroke, foot drift, limb scale, camera landmarks and idle continuity. The second compares evaluated triangles at each of the 336 playback frames. Its 17 group pairs and four individual self-intersection tests are listed in the script. The tests exclude intentional attachments and grasp contacts. They do not cover every possible pair, between-frame interpolation or custom poses.

The review movie uses 480 × 600 pixels and six Cycles samples with one bounce. The saved scene defaults to 576 × 720 and 32 samples. The two stills use 1080 × 1350 and 40 samples. FFmpeg mixes the supplied Foley.wav into the movie. To regenerate the effects, run `python foley.py` with NumPy and SciPy installed.
