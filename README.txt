ELSEFALL  •  ASTER CENTRAL
Web prototype 02  /  One player and nine simulated heroes

Extract the archive. Run this command from the extracted directory with Python 3
python -m http.server 8080 --bind 127.0.0.1 --directory dist
Open http://127.0.0.1:8080 in your browser. Stop with Ctrl+C.
On Windows you can substitute py for python. Opening index.html directly can block modules.
All game assets are local. The game does not need a network connection after download.

Choose Hero enters the preview. Drag the 3D model to turn it and tap to perform a cast.
The circular arrow replays the entrance. An additional idle gesture plays after about six seconds.
Use 2D Art for the original illustration. Ten heroes have full splash art and the remaining
heroes use their earlier ultimate artwork. Story & abilities includes the design illustrations.
Enter Battle starts your match. Escort a wave through a lane and break the opposing Anchor.

On a touchscreen, landscape gives the widest view. Use the stick, hold attack, tap a skill
for predictive aim or drag and release to aim. Drag to X to cancel.
Use WASD or click to move. Hold Space to attack. Tap Q E R for assisted casts.
Hold the key and point for manual aim. Right-click cancels. Click enemies to focus,
click the ground to clear. V cycles target priority. B recalls, C shops, Tab shows
scores, F accepts a ride and Escape pauses. The Field guide covers objectives.

The dist folder contains source JS, assets and local Three.js runtime. The custom
software renderer uses the same geometry as WebGL with baked map scenery.
Blender rebuilding instructions are in atelier/README.md. The editable .blend
is supplied separately. Animation is procedural at runtime. For local development
run npm ci, then node test/controls.mjs and node test/input.mjs. For test/visual.mjs,
audit.mjs and map baking install @napi-rs/canvas and sharp as development tools.

NOMEN edition
The 31 playable heroes have turntable previews. Use Show portrait to inspect details.
The 32 additions are illustrations in Heroes > 32 designs. Use Prev and Next to browse.
Choose a spotlight portrait on Home to remember a featured hero on this device.
