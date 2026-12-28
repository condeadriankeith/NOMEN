# Smudge V11 in Aster Central

Select Smudge and choose **3D Model**. The full Blender entrance plays in the hero selection scene and then loops the final four seconds. With reduced motion enabled, Replay starts the sequence from a still. Sound follows the game's sound and effects controls.

Drag to turn the character, pinch or scroll to zoom, or tap to cast. These controls switch to the same animated mesh used for the player, allies and opponents in battle. Replay returns to the Blender camera. **2D Art** keeps the illustrated splash.

Run the following from the NOMEN GitHub checkout with Python 3, Blender 4.3.2, Node 22 and the dependencies in package-lock.json. The hosted checkout contains the runtime assets. The editable Blender master is in the main art repository.

```sh
python restore.py
blender -b models/Smudge/v11/Smudge_Character.blend --python-exit-code 1 -P tools/export-smudge.py
node test/entrance.mjs
node test/smudge.mjs
node test/pigment.mjs
node test/controls.mjs
node test/input.mjs
```

To update the stage after changing the generator, run `python models/Smudge/v11/rebuild.py --check --movie`. Export the regenerated character from the build folder with the same exporter. Copy build/Last_Ferry.mp4 and build/quay-v11.jpg to dist/models/last-ferry-v11.mp4 and dist/models/quay-v11.jpg, respectively.

The export uses per-panel simplification, four bone influences per vertex, linear vertex color and quantized 3×4 skin matrices with sparse facial and finger controls. Each renderer receives the same CPU-skinned positions and normals. Separate instances keep private pose and transition buffers. The software renderer also uses the triangle index and color buffers. The old procedural painter is a network-failure fallback.

Idle, walk, run and strike come from the Blender actions. Movement speed selects the stride and adjusts its cadence. Idle timing varies gradually while the hand and handle share a sample time. Broadside and Clean Slate retime the brush stroke against their respective 120 and 550 ms contacts. Skate uses a forward-leaning run. Recall, stun and defeat layer transforms over the pose. The cutscene camera, koi and cinematic lighting stay in the entrance. Movement, damage, targeting, brush zones and collision radii are controlled by the simulation. The base motion is baked. The live actor layers camera gaze, turn response and thigh clearance over the pose. Re-export when the master changes.
