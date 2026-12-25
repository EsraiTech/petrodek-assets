# Petrodek hero • first motion study

Run from video/petrodek-hero in a disposable working copy. Requires Node, Blender 4.3, Python with NumPy, Pillow and ModernGL (EGL), and FFmpeg with x264. Allow 3 GB for temporary meshes and frames. Point TANKLAB at TankLab's dist directory (source revision 30d1b61).

```sh
mkdir -p frames
node draft/extract.mjs
python draft/filter.py
blender -b -t 2 --python-exit-code 1 --python draft/sections.py
python draft/film.py 01234567
python draft/encode.py
```

Run film.py without arguments for a contact sheet in /tmp/sheet.jpg. Pass individual digits to replace shots. Keep generated bin files, frames and MP4 outside version control.

| Seconds | Shot | Review focus |
|---|---|---|
| 0–6 | 0 | Double deck at 40%, overhead approach |
| 6–11 | 1 | Mettaflex wiper and compression sheets |
| 11–15 | 2 | Dissolve through rim to transition box |
| 15–20 | 3 | Gauge pole cover to hatch |
| 20–23 | 4 | Mekseal 1000 centre scissor station |
| 23–26 | 5 | Shunt and shell contact below deck |
| 26–33 | 6 | Horizontal Octacore and Mettaflex section study |
| 33–40 | 7 | AST-SF-7001, 7006 and 7011, then dissolve to overhead |

Blender imports the two section GLBs after stripping invalid accessor bounds from temporary copies. A separate OpenGL preview renderer uses metre-based Y-up geometry and its own cameras. The edit blends 600 rendered samples to 1,200 silent output frames. Leave text to the page.

This pass simplifies small fittings and shading. The side views extend section edges for context. The tinted Octacore waterline represents product level. The combined seal placement and shunt alignment are for visual review only. Check mounting and clearances before final rendering.

## Draft 02 • secondary seal hardware

Keep seal-detail.bin alongside near.bin. The detail export selects complete instances by world-space bounds before the size filter runs. This retains the M6 wiper sets, JT02 rim sets and downward clamping channels even when their individual faces fall below the tank mesh threshold.

Check both rows at 10 and 26 seconds. The Octacore shot starts on the fasteners and pulls back to the section. It develops the curved sector onto the straight review model, seats the gasket at the 2E top elevation and substitutes the shared rim sets for exposed primary-only hardware. The cutaway is a lighting and framing study. Hole registration and grip length across the combined stack still need engineering review.

## Draft 03 • gauge cover and rim continuity

The review roof setting of 40% lowers the deck by 3.136 m from Draft 02. TankLab recomputes all 64 folds between the box at a cover attachment elevation of 6.768 m and the fixed upper attachment at 12.600 m. Retain gauge.bin in both aerial and close views. The exporter checks all 24 exterior box fasteners before writing. These are the illustrative TankLab parts.

The ascent stays clear of the stairs on the opposite side of the pole. Check the rail crossing at 18–19 seconds and hatch at 19.5 seconds. Preserve the complete rim band in the aerial mesh and avoid a discard window behind the box. For the 3 m section, trim both seal ends at the section planes and extend the shell to 0.76 m above the model datum. The 0.1 mm foam cut-face offset only resolves coincident surfaces in the render.

## Draft 05 • exterior to covered legs

Use a fresh working directory. This edit omits the product cutaways. It starts at ground level, passes over the curb, follows the rim and gauge fittings, then rises along an AST-SF-7001 and moves across several covers. TankLab's default cover is selected throughout. The framing and shadow map are specific to this review model and its 40% roof level.

```sh
# Set d to the absolute path of this draft directory.
mkdir -p test test-v sharp sharp-v
node "$d/extract.mjs" --hero
node "$d/extract.mjs" --yard
python "$d/clearance.py"
python "$d/hero.py" test
python "$d/hero.py" test --portrait
for shots in 0 12345; do
  python "$d/hero.py" "$shots"
  python "$d/hero.py" "$shots" --portrait
done
python "$d/deliver.py" release
python "$d/deliver.py" release --portrait
python "$d/verify.py" release
```

The clearance test uses SciPy and trimesh to check 840 camera centres against the exported scene, including hardware. This checks the rendered samples, not a physical drone route. The overview export uses coarser tessellation around the tank. Run the previous sections without --hero for Draft 03.

| Seconds | Picture |
|---|---|
| 0–9 | Rise from grade and look over the curb |
| 9–13 | Mettaflex and both fastener rows |
| 13–16 | Transition box with 24 exterior fasteners |
| 16–21 | Follow the extended cover to the gauge hatch |
| 21–24 | Rise from a leg sleeve to the top fold |
| 24–28 | Sweep past the other covered legs |
| 28–30 | Hold the poster composition |

Both orientations render 30 distinct camera samples per second with 4× multisample edge antialiasing. Clean cuts avoid double exposures. The final two seconds repeat the held frame. The local player chooses a file by orientation and respects reduced motion. Keep the master files separate from web delivery.


The exterior uses a larger shadow map footprint for the yard. The pipe runs start at the four model nozzle locations. The two operator platforms, valve equipment, concrete sleepers and 52 m square dyke are illustrative. Pipe penetrations are schematic. The arrangement has no hydraulic or containment sizing and is for camera review only. No changes to TankLab are required.

The web encode prioritises edge detail over the old 925 kb/s setting. Keep Draft 04's desktop MP4 in the release directory to generate the optional detail comparison with verify.py. Use the Git revision af52107 to reproduce Draft 04.
