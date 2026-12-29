# NOMEN task map

Read one row. Paths are relative to the project root. A suffix such as `#cast` identifies a symbol. The local `focus` command resolves these against the checkout and returns line numbers. Run Node checks after `npm ci`. For a visual check, serve `dist/` as described in the [README](../README.md#run-locally).

| Topic and search terms | Where to start | Check |
| --- | --- | --- |
| Lobby menu selection gallery UI profile CSS | dist/js/app.js#choose dist/index.html dist/lobby.css dist/style.css | Choose a hero, switch views and resize the window |
| Entrance video movie playback replay idle loop 3D toggle | dist/js/app.js#view dist/js/entrance.js#entrance tools/Smudge.md | node test/entrance.mjs |
| Character preview portrait camera rotation zoom drag gaze eyes tracking | dist/js/viewer.js#inspect dist/js/viewer.js#performanceStage dist/js/smudge.js#followThrough dist/js/portrait-render.js#previewRender | Drag, zoom, tap and replay in 3D Model |
| Smudge sleeves clipping outfit collision legs arms wrists sash hands fingers | dist/js/smudge.js#followThrough models/Smudge/v11/surfaces.py models/Smudge/v10/perform.py#sleeve models/Smudge/v11/README.md | Follow the two surface checks in the V11 README |
| Smudge brush bristles physics inertia cloth hair | dist/js/smudge.js#followThrough models/Smudge/v11/refine.py#solve tools/export-smudge.py | node test/smudge.mjs |
| Smudge animation rig skinning mesh movement walking running walk run bones | dist/js/smudge.js#smudgeActor dist/js/smudge.js#deform tools/export-smudge.py tools/Smudge.md | node test/smudge.mjs |
| Blender Smudge render rebuild export Last Ferry film master | models/Smudge/v11/rebuild.py models/Smudge/v11/refine.py models/Smudge/v11/wake.py tools/Smudge.md | Follow the V11 build and export instructions |
| Character models roster costumes posing fallback atelier texture texturing shading | dist/js/actors.js#createActor dist/js/costumes.js#embellish dist/js/battleActor.js#battleActor atelier/README.md | Inspect a hero in selection and in battle |
| Smudge skill VFX ink pigment koi effects Broadside Skate Clean Slate | dist/js/pigment.js#strokes dist/js/pigment.js#inkMesh dist/js/game-skills.js#cast models/Smudge/v11/Ink.md | node test/pigment.mjs |
| VFX lab study shapes signatures emitter reference effects | dist/vfx-lab/forms.js#instrument dist/vfx-lab/direction.js docs/vfx/Roster.md docs/vfx/Production.md | node dist/vfx-lab/verify.mjs |
| Combat visuals effects VFX telegraphs projectiles overlays | dist/js/effects.js#effects dist/js/signatures.js#combat dist/js/render.js#renderer dist/js/flat.js#createFlat | Compare WebGL and software battle views |
| Gameplay skills abilities casts damage balance cooldowns attacks | dist/js/game-data.js dist/js/game-skills.js#cast dist/js/game-ensemble.js#ensemble dist/js/game.js#hit | node test/controls.mjs |
| Input keyboard touch mobile controls targeting aim prediction | dist/js/play.js#play dist/js/game-aim.js#smartAim dist/js/game.js#player | node test/input.mjs |
| Simulation match AI bots teams lanes waves towers objectives | dist/js/game.js#step dist/js/game.js#bot dist/js/game-nav.js#navigation | node test/controls.mjs |
| HUD shop inventory gold items scoreboard | dist/js/play.js#play dist/js/game-data.js dist/js/game.js#buy dist/match.css | Buy an item and check the HUD |
| Map terrain navigation pathfinding scenery battlefield | dist/js/game-nav.js#terrain dist/js/stage.js#createStage dist/js/flat.js#createFlat tools/bakeTerrain.mjs | Compare walkable lanes against both renderers |
| Rendering performance WebGL lighting shadows canvas software raster | dist/js/render.js#renderer dist/js/flat.js#createFlat dist/js/raster.js#raster dist/js/portrait-render.js#previewRender | node test/input.mjs |
| Audio music SFX volume sound preferences settings | dist/js/sound.js#apply dist/js/sound.js#sound dist/js/entrance.js | node test/entrance.mjs |
| Champion preview bible composition framing cinematography Wild Rift | docs/guides/NOMEN_Champion_Preview_Bible.md models/Smudge/v11/README.md | Compare the entrance and idle framing |
| Lore canon worldbuilding Orra Aster history decisions | docs/worldbuilding/11_Consultation_IV_Decisions.md docs/worldbuilding/10_Aster_Incident.md docs/worldbuilding/04_Canon_Registry.md | Check approval status and later decisions before using older notes |
| Setup local server dependencies testing installation | README.md README.txt package.json restore.py | Serve dist directly. Restore multipart assets for art work |
