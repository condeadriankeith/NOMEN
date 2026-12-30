# Temporary Character Model Holding Area

This directory holds the repository's standalone 3D model payloads while character models are temporarily excluded from the live game.

## Contents
- Smudge exported runtime mesh previously at `dist/models/smudge-v11.bin`.
- Smudge Blender source exports from V4, V7, V8, V9, V10 and V11, including Last Ferry and neutral GLB source chunks.
- The split NOMEN Atelier Blender source.

## Restore
Move the archived files back to their original paths, preserving the filenames and part order. For the live Smudge runtime export, restore `Smudge/smudge-v11.bin` to `dist/models/smudge-v11.bin` and restore the game's model-loading reference before shipping.

## Scope and safety
Only standalone 3D model payloads were relocated. Documentation, previews, source scripts and historical archives remain in place. Procedural character rendering code was not changed. This is a reversible repository-level staging change; verify the live game build and runtime fallback before deployment.
