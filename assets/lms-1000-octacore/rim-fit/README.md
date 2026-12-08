# Petrodek LMS-1000 Octacore — Installed Rim Fit

User-confirmed fit basis: existing **280 mm** rendered rim space. This installed variant adds 135 mm to the upper span of the Hold Down Bar and positions its unchanged 2E mount on the existing inward rim angle. The earlier standalone viewer retains the pre-extension part for comparison. It does not change the MEKSEAL section or TankLab app.

## Mounting and hardware

Upper mounting translation from the standalone coordinates: **−15 mm X, +125.4 mm Y, 0 Z**. Below the upper span, 2C/2D, the rod, lower welds, clamping flats, lower fasteners, foam and casing are lowered a further 135 mm. The 2A bodies extend from 643 to 778 mm, and overall Hold Down Bar height increases from 665 to 800 mm. The 2C hole-centre-to-rod-bottom dimension stays exactly 305 mm. Native CAD uses mm; Three.js positions are metres. Y is vertical; X increases from shell toward deck; Z runs tangentially along the 3,000 mm local bay. The shell/deck context is a local tangent section, not a curved full-tank model.

The angle is 50 × 50 × 6 mm with its top at Y = 125 mm. The 0.4 mm primary vapour barrier, now dark brown (#59301d) for visibility, lies on top; 2E sits above it. The upper barrier end is flush with the angle free edge, and its lower end remains clamped behind 2C under the rear 3 mm flat. Existing lower M10 × 45 hardware is retained.

Five **M10 × 60 mm** rim bolts occupy Z = −440, −220, 0, +220, +440 mm, at X = 35 mm. Each has **two washers and one hex nut**. JT26.1–JT26.5 name these stations from left to right. The specification gives under-head bolt length. Grade and thread coverage remain unspecified; cylindrical shanks represent the major envelope in this view.

Head-to-nut mounting order:

1. Hex head beneath the angle.
2. Lower washer, 2 mm thick.
3. Rim-angle flange, 6 mm thick.
4. Primary vapour barrier, 0.4 mm thick.
5. 2E, 6 mm thick.
6. Upper washer, 2 mm thick.
7. Hex nut, 8 mm high.

Head bearing plane Y = 117 mm; shaft tip Y = 177 mm; nut top Y = 141.4 mm. The requested 60 mm bolt therefore projects **35.6 mm beyond the nut**. Standard illustrative M10 head/washer/nut envelopes are used; no unrequested shortening is applied.

## Foam and casing

The original 305 mm across-flats octagon is compressed radially to **251.5 mm**, or **17.541%**, after casing/rod clearances. Its height remains 305 mm and its length remains 3,000 mm. This is a geometric compression representation: compression force, axial/vertical bulging, material properties and contact pressures have not been solved.

The 2 mm casing retains its 1,200 mm developed width. Per the user’s installation correction, the foam and casing are pushed down until the top casing is snug. Solving the taut envelope for the existing 1,200 mm blank gives a **116.4555 mm downward movement**; the former upper gather is removed. Both casing attachment edges remain fixed relative to 2C; this complete lower assembly moves down 135 mm in the extended installed variant. The top 2E mounting and rim bolts stay fixed. The barrier is lengthened 135 mm to retain both clamping interfaces. The foam’s rim-facing flat is moved a further 2.9765 mm toward the shell to clear the full lower-rod diameter, leaving a 0.5 mm layout clearance. The 251.5 mm compressed width accounts for this seating envelope. This is a geometric seating model, not a validated rubber or foam deformation solution. Casing and foam are separate solids; the shell-facing casing surface reaches the shell at X = −280 mm.

## Liquid-mounted elevation

The context retains its 1,159.44 mm outer rim plate. Per the user’s updated tank datum, the liquid is now **300 mm above the rim bottom**, Y = −759.44 mm. Extending only the upper Hold Down Bar span by 135 mm places the foam bottom at Y = −785.0555 mm. Geometric immersion is therefore **25.6155 mm**, compared with the requested 25 mm target. The **0.6155 mm difference is reported**, rather than silently altering the specified 135 mm extension, 305 mm lower dimension, foam height or snug 1,200 mm casing fit. These are layout coordinates, not a validated flotation or compression-force analysis.

No secondary seal is included.

## Reproduction and verification

- `/usr/bin/python3 cad/build_fit.py`: rebuild native FreeCAD solids, render data and fit checks. Requires the existing FreeCAD installation and upstream repository assets.
- `node --experimental-vm-modules check_viewer_runtime.mjs --export-payload`: actual Three.js geometry/camera runtime with mock DOM/GPU; checks the 83 meshes, five 60 mm bolts, head direction, isolation, shell toggle and export exclusions.
- `python3 cad/check_snug_installation.py`: compare with the published snug fit; verify 45 fixed meshes, 35 lowered meshes, two extended uprights, an extended barrier, the unchanged 305 mm lower dimension, and actual immersion.
- `python3 build_glb.py`: package that actual geometry and six retained material maps into `Octacore-Rim-Fit.glb`; inspect barrier manifold topology.
- `python3 refresh_viewer_assets.py`: content-address the viewer modules after source changes.

Native verification: 67 valid solids; all tested solid intersections below the 0.0001 mm³ clash threshold. Geometry/render count is 83 because weld-face partitions remain separate. The annotation-only liquid plane and labels are excluded from the physical GLB. `fit-checks.json`, `viewer-runtime-checks.json` and `export-checks.json` record evidence.

Hosted WebGL visual QA is unavailable due the managed preview relay failure. Runtime and native checks do not substitute for a visual inspection.
