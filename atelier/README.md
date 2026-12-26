# NOMEN • 3D atelier

The browser build already contains all geometry it needs. To rebuild the sculpt library and the full roster sheet, run these commands from the project directory containing dist/ and atelier/. The tools used were Blender 4.3.2, Node.js and Three.js 0.171.0.

    npm ci
    blender -b -P atelier/sculpt.py
    SAVE=yes SCALE=100 SAMPLES=12 bash atelier/render.sh

The sculpt script exports subdivision meshes to dist/js/maquettes.js. The game assembles them and the hero-specific accessories at runtime in dist/js/actors.js. The gallery export converts the same meshes in their resting poses into Blender collections. Vertex colors use a shared material with the Dye attribute. The collection for each hero includes separate meshes for the body, head, limbs, and relevant props. Each collection has a parent empty that rotates the entire hero. Animation lives in the game code. This Blender scene is a static collection of posed models.

The gallery writes NOMEN_Atelier.blend, NOMEN_Atelier.png, an intermediate statues.json, and gallery.log in the parent directory. To review a second angle without saving a new Blender file, run e.g. ANGLE=2.59 OUT=../Review.png bash atelier/render.sh. ANGLE is in radians.
