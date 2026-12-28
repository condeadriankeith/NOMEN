# NOMEN

A three-lane 5v5 fantasy MOBA prototype set in Orra. Play one hero with four AI allies against five AI opponents.

## Run locally

From this directory, start a static server with Python 3.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the game](http://127.0.0.1:8080/). The browser build includes all runtime assets. See [controls and testing](README.txt) for keyboard and touchscreen instructions.

## Restore large assets

Run `python restore.py` once after cloning. It joins numbered parts for the Blender scene, its render and larger build archives and verifies their SHA-256 digests. The web game runs directly without this step.

## Project files

- [Smudge V10 · Last Ferry](models/Smudge/v10/) — [watch the sequence](dist/models/last-ferry-v10.mp4) · [gameplay rig and tests](tools/Smudge.md). Choose Smudge and select **3D Model** for the Blender entrance. Drag to rotate the playable model.

- [Smudge V9 · Last Ferry](models/Smudge/v9/) — [watch the film](models/Smudge/v9/Last_Ferry.mp4) · [portrait](models/Smudge/v9/Glance.jpg) · [the painted koi](models/Smudge/v9/Last_Ferry.jpg)
- [Smudge V8](models/Smudge/v8/) — [landscape preview](models/Smudge/v8/Smudge_V8.mp4), [motion reel](models/Smudge/v8/Motion.mp4) and reusable Blender character.
- [VFX field guide](docs/vfx/NOMEN_VFX_Field_Guide.pdf) · [production notes](docs/vfx/Production.md) · [31 champion studies](docs/vfx/Roster.md). With the local server running, open the [3D effects viewer](http://127.0.0.1:8080/vfx-lab/).

- [Smudge V7](models/Smudge/v7/) — revised robe motion, fuller brush and 14-second character preview. [Portrait](models/Smudge/v7/Portrait.jpg) · [Brush detail](models/Smudge/v7/Brush.jpg) · [Movie](models/Smudge/v7/Smudge_v7.mp4)
- [Smudge V4](models/Smudge/v4/) — rigged Blender study, T-pose, portrait and animation preview. Run `python restore.py` to assemble the Blender file.

- [Browser game](dist/) with source modules, art, local fonts and audio.
- [Illustrated roster](art/NOMEN_Roster.jpg) with 31 playable heroes and 32 concept entries. The Fourfold share one selection.
- [Blender scene](models/) and [render](art/) of the 31 playable heroes. The scene contains posed geometry. Animation runs in the browser.
- [Model generation](atelier/), [tests](test/), and [map tools](tools/).
- Champion Preview Production Bible — [illustrated PDF](docs/guides/NOMEN_Champion_Preview_Bible.pdf), [editable Word document](docs/guides/NOMEN_Champion_Preview_Bible.docx), and [Markdown guide](docs/guides/NOMEN_Champion_Preview_Bible.md). Includes a Wild Rift reference study and recommendations for the separate Smudge V5 study. The V4 assets above are unchanged.
- [Worldbuilding v0.3](docs/worldbuilding/) and [illustrated guides](docs/guides/). Older documents may describe superseded lore.
- [Full illustration sheets](art/illustrations/), [visual reviews](art/review/), [reference images](art/references/) and [original music master](audio/).
- [Archive](archive/) with earlier builds, design versions and production scripts. Historical scripts may need paths or dependencies from their original environment.
- [Checksums](SHA256SUMS) for tracked project files.

Reference images are for visual research. Their respective creators retain their rights. No license to reuse third-party assets is granted by this repository.

![NOMEN roster](art/NOMEN_Roster.jpg)
