# NOMEN

The editable browser game is in `dist/js/`. Start with one targeted lookup. Use Python from the root, or read [one task map row](docs/agent-map.md).

```sh
python tools/local-graph.py focus "sleeve clipping"
python tools/local-graph.py hero Smudge --ability R
python tools/local-graph.py game explain smudgeActor
```

The first two need no setup. [Graphify](README.md#look-up-code-with-graphify) uses uv. Try `find SYMBOL` for ambiguous names or append `--chars 500` for a smaller answer. Read only the returned lines and relevant tests first. Skip generated graphs, vendor files, archives, mesh literals and the one-line roster by default.

The VFX lab is a separate study. Verify combat in the game. Blender and the browser have separate build steps. Update affected entries in `SHA256SUMS` when committing.
