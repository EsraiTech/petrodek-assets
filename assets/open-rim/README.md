# The rim is the longest seam in the tank

These unlettered stills use TankLab’s 30 m double-deck model at a 76% level setting. The top view traces the open annulus. The wide frame leaves space for a headline. The detail isolates the rim angle and the exposed space between roof and shell.

For illustration, primary and secondary seals are hidden along with submerged shunts. Only the two structural rim-angle meshes are retained from the secondary assembly. The dark product surface is a visual reference 200 mm above the rim bottom. No seal or coloured band is drawn in the gap. The 15 m nominal shell radius and 14.72 m outer rim radius come from TankLab. The image depicts a design study, not an operating recommendation.

With Python Playwright and Chromium installed, run from this folder using a local built TankLab distribution (reference revision 30d1b61).

```sh
python render.py /path/to/tanklab/dist /tmp/open-rim 3200
```

The script loads local modules into a headless Three.js WebGL scene. Camera coordinates use metres with Y up. Rendered PNGs stay outside the repository.
