# Petrodek hero video — playback and Blender camera rig

Start with [playback-script.md](playback-script.md). This is an asset-production task; the TankLab app and both Sites are unchanged.

- `timeline.json`: 40 s / 30 fps / 1200 frames, camera paths and asset contracts.
- `build_blender_timeline.py`: Blender 4.3+ automation; preserves existing objects by creating a separate scene.
- Real GLB geometry is deliberately required. Model missing files as named empties only with explicit `--layout-only`; that option validates the camera/edit rig, not the product render.

```sh
blender -b --python build_blender_timeline.py -- --assets /absolute/path/to/approved-glbs --output /absolute/path/to/new-hero.blend
```

For camera-blocking review without model exports:

```sh
blender -b --python build_blender_timeline.py -- --assets /absolute/path/to/approved-glbs --output /absolute/path/to/new-layout.blend --layout-only
```

The manifest's asset notes define required product variants, datums and unresolved composition work. Reconcile asset origins and review the combined Octacore/Mettaflex installation before final frames. Keep original customer drawings and generated deployment/video archives outside this repository.
