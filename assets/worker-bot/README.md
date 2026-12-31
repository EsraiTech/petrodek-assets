# Petrodek workshop bot

Original Three.js interpretation of the amber and navy construction robot. The spanner, hard hat, workwear, safety eyewear and ear protectors are meshes. The design uses the supplied #e8a020 and #0b1b33 base colours. Material appearance varies with light. The static pose uses Y-up and +Z forward. Scale is illustrative (roughly 1.56 m tall).

Import `createWorker` from `bot.js` in a Three.js project. Add its returned `root` to your scene. The returned head and eye groups are available for posing. The model has no skeletal rig. Use environment lighting for the steel. The viewer adds a screen-space blue contour, also applied to PNG downloads. The GLB contains the blue trim without that effect.

From this directory build the self-contained HTML with Python 3 and the TankLab vendor folder containing Three.js r170, OrbitControls.js, GLTFExporter.js and LICENSE.

```sh
python build.py /workspace/github/tanklab/dist/vendor Petrodek-Worker.html
```

Open the built file in a modern WebGL 2 browser. Drag or pinch to inspect the model. Reset restores the default pose. Save PNG captures the current view with transparency. Save GLB exports the neutral rotation. The viewer needs no remote resources.
