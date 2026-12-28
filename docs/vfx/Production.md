# NOMEN · Procedural effects
## What this version delivers
Smudge V8 has an animated Blender entrance on a physical stage, a separate character file and a set of reusable actions. The Effects Atelier at /vfx-lab/ is a separate Three.js viewer for 31 signature studies. It renders geometry from code. The gameplay renderer, balance data and hit detection remain unchanged. The studies illustrate movement, volume and timing. Each complete gameplay kit still needs integration, playtesting and profiling.

## One readable event
Build from the point of contact out. At game distance, the first read should answer who cast, where it goes, when it strikes and where to dodge. At portrait distance, add material response and character acting. In both views keep the source and the leading edge separated from the afterimage. Use a stable outline that survives a grayscale pass. Riot’s guidance on hierarchy, silhouette and accuracy informs these review criteria [1, 2].

1. Wind-up gathers energy at a visible socket. A warning describes the impending footprint. For a cancellable cast the warning must disappear on cancellation.
2. Release samples the real socket transform. An attached emitter follows its owner. A ballistic drop captures world position and velocity once. A persistent footprint belongs to the stage.
3. Travel shows motion direction with taper, changing section and leading edge. Put the highest contrast at gameplay contact. Keep the return dimmer unless it carries a separate threat.
4. Recover by removing volume before color. Stop impact sounds and lights. On interruption, retire all transient objects for that cast and release the pool slot.

## Geometry and motion
The Blender crest in tide.py uses 63 sections with 12 vertices per section. It samples a moving interval along a world-space path, transports a perpendicular axis along the tangent, then rolls and flattens each section. The resulting 744 side quads carry longitudinal color variation. Seven smaller curves split off the crest. An absolute shape-key sequence samples the changing volume every two frames. The browser study in forms.js uses a smaller 35 by 6 buffer per strand. Both use a moving local cross section [3, 4].

- Compute distance from the emitter in world units. Sample by arc length for a stable texture speed on paths with uneven spacing. For the authored stage the profile follows normalized shot time. Endpoints with a zero tangent must hold the last valid orientation in a live port.
- Given unit tangent T and previous normal N, normalize N minus T times dot(N,T). Compute B from the cross product of T and the new normal. Apply independent widths along N and B. A rough edge should break into secondary strands, never holes in the danger outline.
- Ballistic drops start at the crest. Their center is P0 + V0 t + 0.5 g t². End at the first floor intersection or age limit. V8 uses Blender units per frame with gravity magnitude 0.015. The bridge assumes a horizontal deck. For slopes feed a surface query and normal at impact.
- Keep an opaque pigmented body and restrict glow to thin crests and glints. Use a broad diffuse response on dry pigment. Wet pigment receives a narrow highlight. Test mobile overdraw before adding transparent sheets [5].

## Smudge · Velis
The V8 study uses 864 × 400 delivery at 24 fps. Its 2.16 aspect follows the width of the 640 × 296 study rather than cropping to portrait. In the hold, frame 193, the head joint projects to x 0.621 and y 0.741 measured from the bottom. The left side is available for controls. The Blender director uses a 49 mm lens with a 24 mm vertical sensor. For Unity, start near 27.5 degrees vertical field of view and project the character bounds again. Drive a target between the sternum and eyes, keep the brush free from camera feedback and validate the offsets in Cinemachine Position Composer [6]. This is a handoff specification. No Unity scene was built.

- Frames 1–47. Follow loaded bristles to the face. Catch the glance before the smile. Keep the orange cords and blue paint distinct from the skyline.
- Frames 48–81. Load into the outer foot, then sweep. Sixteen contact samples at 66–81 create a stationary pigment strip. The first burst follows those samples. Friction ends at lift.
- Frames 81–117. The Broadside crest extends from the last footprint. The body is deep blue. Pale ridges turn around its cross section. Droplets take independent ballistic paths.
- Frames 113–151. Drive the flight trail from the animated brush path. The trailing interval contracts after the turn. Frame 139 triggers the landing response and the start of the reversal. A bright rim crosses the foreground below the face.
- Frames 149–177. The final flourish writes in the open side of the frame and leaves as the camera returns to the expression. A local blue bounce light responds to the stroke. The painted trace is scenic in this sequence and carries no game damage.
- Frames 193–288. The same 96 frames serve the silent hold and skip destination. Twelve small suspended drops loop with the pose. Exclude key 289. In a live player, initialize the same pose, camera, dry paint and idle state on both skip and normal completion.

## Simulation and rig
The coat uses 17 columns and seven rows of simulated points, mapped to a denser mesh by four-weight interpolation. The top follows the spine while the lower material lags. Each animation frame uses four substeps, three distance and collision iterations per substep, and projection against moving leg and handle capsules. A second solve handles the belt ribbons. The solver stores results in the action. This position correction scheme is informed by the position-based dynamics paper [7]. It is a custom implementation, with no claim to a full cloth or fluid simulation. Adjust collisions in cloth.py and stream.py. Rebuild after changing motion. A new action will not automatically simulate by scrubbing Blender.

The face combines corrective mouth shapes, jaw, individual brows, eye aperture and head-relative camera tracking. The gaze bone targets the camera. Camera follow blends the automatic steering with Look X and Look Z. Retarget the Gaze constraint if the camera object changes. Shape key drivers and Blender constraints require baking or recreation in an engine.

## Runtime contract
Send cast ID, champion, ability, phase, seed, event time, owner transform, attachment name, authoritative points, surface normal and optional target ID. Snapshot locked targets at release. Sample moving ones only during their tracking window. Never infer damage from a particle intersection. The game owns the start, cancel, impact and expire events. Keep a generation counter on recycled emitters and ignore callbacks whose cast ID has been retired.

For the roster viewer run python -m http.server 8080 --directory dist from the repository root. Open http://localhost:8080/vfx-lab/. Drag to orbit, switch to overhead, pause or scrub. Each two-second loop is a material and silhouette study. The game descriptions in game-data.js and codex.js govern actual timings. The viewer does not change the current combat renderer.

## Quality tiers and acceptance
These are proposed budgets for a live implementation, not measurements of an engine build. Profile the weakest supported device and a dense team fight. At 60 fps the full frame has 16.67 ms. Begin with 2 ms total GPU time for effects. At 30 fps begin with 3.5 ms. Record the device, resolution, median and 95th percentile costs, object churn and worst simultaneous cast count before signing off.

- High. One shaped core, up to six companion paths and 48 visible droplets per ordinary cast. Spend extra samples on the nearest hero. Reserve local lighting for a major contact.
- Medium. Keep the core, two edge paths and 16 droplets. Replace dynamic lights with a material response. Cull distant subpixel particles and disable refraction.
- Low. Retain the gameplay boundary, travel direction, impact and return cue. Cut ornamental paths and use a short opaque mesh. Remove full-screen flashes and secondary camera movement for reduced motion.
- Verify a monochrome screenshot and an overhead view at each tier. Check mirrored teams, overlapping casts, obstacle stops, moving emitters, time scaling, cancellation halfway through release and immediate recast. Confirm old footprints expire and that empty lanes are actually safe.

## Research notes
These references inform the techniques and review criteria. The visual designs, timing specifications and budgets above are project decisions.

1. Riot Games, Clarity in League. Silhouettes, gameplay accuracy and importance. https://www.leagueoflegends.com/en-au/news/dev/clarity-in-league/
2. Riot Games, Art Education, Visual Effects. Visual language and how effects support actions. https://www.riotgames.com/en/artedu/visual-effects
3. Albert Chern, Discrete Differential Geometry, discrete space curves. Moving frames and tangent transport. https://cseweb.ucsd.edu/~alchern/teaching/DDG.pdf
4. Blender Manual, Shape Keys. Relative facial deformation and absolute shape sequences. https://docs.blender.org/manual/en/5.0/animation/shape_keys/introduction.html
5. Epic Games, Using Transparency in Materials. Transparency and overdraw. https://dev.epicgames.com/documentation/en-us/unreal-engine/using-transparency-in-unreal-engine-materials
6. Unity, Cinemachine 3.1 Position Composer. Screen composition and tracking. https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html
7. Müller, Heidelberger, Hennix and Ratcliff, Position Based Dynamics, 2006. Constraint projection and collision handling. https://matthias-research.github.io/pages/publications/posBasedDyn.pdf
8. Mark Finch, GPU Gems chapter 1. Layered wave functions for surface motion. https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models
9. NOMEN Champion Preview Production Bible, composition and staging plates, docs/guides/NOMEN_Champion_Preview_Bible.pdf. The Blender sequence uses original character and stage assets.
