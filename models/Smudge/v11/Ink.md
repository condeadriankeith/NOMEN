# Living ink · Smudge's skill effects

![Broadside, Skate and Clean Slate in two phases each, rendered in WebGL](Skills.jpg)

These are isolated shader checks. The game adds team-specific range indicators, the map and actors.

## Timing and silhouette

| Cue | Motion | Readability constraint |
| --- | --- | --- |
| Basic bolt | A cobalt spine and two orbiting strands follow the projectile | Read the projectile's actual direction, speed and age |
| Wet Feet | Two short trails flick off the sandals as Smudge moves through paint | Fade with the speed bonus and skip hidden or defeated heroes |
| Broadside | Lay down a broad, flattened brush mark with broken edges, running highlights and a splash at contact | Reach the tip by 120 ms. Keep the 6.4-unit radius visible for the four-second zone |
| Skate | Twin wakes chase the rider. Droplets lift and then fall | The line hits at 80 ms and the dash lasts up to 330 ms. The outline uses the 4.2-unit radius |
| Clean Slate | A crest rolls from tip to origin. Yun breaks through the lip, with moving fins, whiskers and a split tail | The zone warns for 500 ms. Damage resolves at 550 ms along the whole stroke, independent of the travelling wave. Use the 7.7-unit radius |

## Implementation

In [pigment.js](../../../dist/js/pigment.js), each strand returns a centre and radius along a curve in world coordinates. A transported frame sweeps an eight-sided cross section. The game uploads one indexed batch with space for 32,768 vertices. The fragment shader blends bands of lapis, cyan, ivory and warm orange using view angle, surface normal and time. Narrow thresholds separate the colours. Droplets taper to zero at birth and expiry. Cast geometry has depth, so nearby actors can occlude it. The HUD draws the zone boundary from the simulation, including rounded ends.

The portrait cast draws into the studio's existing depth buffer. The software battle renderer projects the same paths without the fragment shader. The cinematic uses [wake.py](wake.py) to animate separate helical curls and glints around the existing fish with a Fresnel node feeding colour ramps. A moving light follows the brush on contact. The base fish and dock remain in the V10 scene.

## Checks and sources

Run `node test/pigment.mjs` with the project dependencies installed. The test plays the skill chain, checks the geometry budget, verifies valid indices and finite coordinates and confirms that the draw range clears. Check the final look at game scale on the target device as well.

- [Stylized fire in Blender](https://youtube.com/shorts/1Q-GPOrsz0g) was the requested reference. The player did not deliver frames during review. A viewer comment suggested a Fresnel ramp. This implementation is an independent interpretation.
- [Chu and Tai, An Efficient Brush Model for Physically-Based 3D Painting](https://cse.hkust.edu.hk/VCB/PG02.pdf) informed the separation of bend and surface contact. The game models the tuft as a whole.
- [Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) informed the separation of gameplay range from decorative motion.
