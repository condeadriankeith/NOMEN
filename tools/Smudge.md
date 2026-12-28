# Smudge V9 in Aster Central

Both the interactive viewer and the match instantiate the same animated mesh. Choose Smudge and use **Film** for the original 12-second Last Ferry render. The film is requested only when opened. The illustrated splash remains available as 2D Art.

Run the following from the NOMEN GitHub checkout with Python 3, Blender 4.3.2, Node 22 and the dependencies in package-lock.json. The hosted checkout contains the runtime assets. The editable Blender master is in the main art repository.

```sh
python restore.py
blender -b models/Smudge/v9/Smudge_Character.blend --python-exit-code 1 -P tools/export-smudge.py
cp models/Smudge/v9/Last_Ferry.mp4 dist/models/last-ferry.mp4
node test/smudge.mjs
node test/controls.mjs
node test/input.mjs
```

The export uses per-panel simplification, four bone influences per vertex, linear vertex color and quantized 3×4 skin matrices with sparse facial correctives. Each renderer receives the same CPU-skinned positions and normals. Separate instances keep private pose and transition buffers. The software renderer also uses the triangle index and color buffers. The old procedural painter is a network-failure fallback.

Idle, walk, run and strike come from the Blender actions. Movement speed selects the stride. Broadside and Clean Slate retime the brush stroke against their respective 120 and 550 ms contacts. Skate uses a forward-leaning run. Recall, stun and defeat layer transforms over the pose. The cutscene camera, koi and cinematic lighting stay in the film. Movement, damage, targeting, brush zones and collision radii are controlled by the simulation. Cloth and facial motion are baked into the samples. Re-export when the master changes.
