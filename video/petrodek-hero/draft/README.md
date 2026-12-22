# Petrodek hero • first motion study

Run from video/petrodek-hero in a disposable working copy. Requires Node, Blender 4.3, Python with NumPy, Pillow and ModernGL (EGL), and FFmpeg with x264. Allow 2 GB for temporary meshes and frames. Point TANKLAB at TankLab's dist directory (source revision 30d1b61).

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
| 0–6 | 0 | Double deck at 68%, overhead approach |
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
