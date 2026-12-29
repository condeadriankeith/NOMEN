# NOMEN

A three-lane 5v5 fantasy MOBA prototype set in Orra. Play one hero with four AI allies against five AI opponents.

[Agent quick start](AGENTS.md) · [Task map](docs/agent-map.md) · [Graphify lookups](#look-up-code-with-graphify)

## Run locally

From this directory, start a static server with Python 3.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the game](http://127.0.0.1:8080/). The browser build includes all runtime assets. See [controls and testing](README.txt) for keyboard and touchscreen instructions.

## Restore large assets

Run `python restore.py` once after cloning. It joins numbered parts for the Blender scene, its render and larger build archives and verifies their SHA-256 digests. The web game runs directly without this step.

## Project files

- [Smudge V11 · Last Ferry](models/Smudge/v11/) — [watch the sequence](dist/models/last-ferry-v11.mp4) · [gameplay rig and tests](tools/Smudge.md). Choose Smudge and select **3D Model** for the Blender entrance. Drag to rotate the playable model.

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

## Look up code with Graphify

Start with the smallest query that answers your question. These two commands work offline with Python 3.9+ on a fresh checkout. On Windows you can use `py` instead of `python`.

```sh
python tools/local-graph.py focus "Smudge skill VFX"
python tools/local-graph.py hero "Pip & Gulp" --ability Q
```

`focus` ranks [task map](docs/agent-map.md) rows by keyword and resolves symbols against the current files. `hero` extracts one BOOK entry and locates its gameplay code, stats and effect references. Omit `--ability` for the short list or choose P, A, Q, E or R for the tooltip. Check actual mechanics in the returned source.

### Trace a dependency

Install [uv](https://docs.astral.sh/uv/) for the first index build. The helper runs a pinned Graphify package in isolation. It uses local code parsing, needs no model API key and keeps its output under ignored `graphify-out/`. No Blender restore or npm install is required to use these lookups.

```sh
python tools/local-graph.py game find strokes
python tools/local-graph.py game explain pigment_strokes
python tools/local-graph.py game path createActor deform
python tools/local-graph.py lab explain instrument
python tools/local-graph.py art explain models_smudge_v11_refine_solve
```

| Scope | Contents |
| --- | --- |
| game | Hand-written browser code in dist/js |
| lab | Standalone signature studies in dist/vfx-lab |
| art | Repository scripts, Blender generators, tests and tooling outside dist |

Graphify normally skips dist, so the game and lab get explicit passes. Each graph stays within its scope. Use the task map for connections across scopes. Arrows in an explanation show the recorded edge direction. A path may include containment or imports as well as calls. Check the code before inferring runtime behavior.

- Use `find SYMBOL` without a scope to search all three indexes. Reuse a returned ID for an ambiguous name.
- Replies default to 1,100 characters. Append `--chars 500` for a smaller answer or `--full` for uncapped results and native Graphify explanations. Token counts vary by model.
- A graph query rebuilds missing or changed scopes automatically, including local edits. `status` checks freshness without installing anything. Run `python tools/local-graph.py` to warm all three or `python tools/local-graph.py build --scope game --force` for a clean game rebuild.
- Run `python test/local-graph.py` to check the task map, hero coverage, output limits and cache invalidation. Keep task rows in the existing three-column format. Use a root-relative file path and optional `#symbol` in the middle column.
