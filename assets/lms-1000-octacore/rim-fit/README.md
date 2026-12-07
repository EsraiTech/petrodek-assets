# Petrodek LMS-1000 Octacore — Installed Rim Fit

User-confirmed fit basis: existing **280 mm** rendered rim space. This separate installation asset retains the standalone part model and positions its 2E mount on the existing inward rim angle. It does not change the MEKSEAL section or TankLab app.

## Mounting and hardware

Rigid assembly translation from the standalone coordinates: **−15 mm X, +125.4 mm Y, 0 Z**. Native CAD uses mm; Three.js positions are metres. Y is vertical; X increases from shell toward deck; Z runs tangentially along the 3,000 mm local bay. The shell/deck context is a local tangent section, not a curved full-tank model.

The angle is 50 × 50 × 6 mm with its top at Y = 125 mm. The 0.4 mm primary vapour barrier lies on top; 2E sits above it. The upper barrier end is flush with the angle free edge, and its lower end remains clamped behind 2C under the rear 3 mm flat. Existing lower M10 × 45 hardware is retained.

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

The original 305 mm across-flats octagon is compressed radially to **254.4765 mm**, or **16.565%**, after casing/rod clearances. Its height remains 305 mm and its length remains 3,000 mm. This is a geometric compression representation: compression force, axial/vertical bulging, material properties and contact pressures have not been solved.

The 2 mm casing retains its 1,200 mm developed width. The taut installed envelope is 1,122.9173 mm; the remaining **77.0827 mm** appears as a smooth upper gather clear of the frame and lower fasteners. This is an illustrative fold arrangement, not a validated rubber deformation solution. Casing and foam are separate solids; the shell-facing casing surface reaches the shell at X = −280 mm.

## Elevation still requiring resolution

The recorded context has a 1,159.44 mm outer rim plate and liquid 200 mm above its bottom. Liquid Y = −859.44 mm. Mounting 2E on the angle places the foam bottom at Y = −533.6 mm, **325.84 mm above this liquid reference**. This model establishes mechanical/radial fit; it does **not** yet demonstrate liquid-mounted operation. A revised tank-specific flotation datum or approved hanger geometry is required to establish immersion. Do not silently move the assembly off its mounting flange to hide this discrepancy.

No secondary seal is included.

## Reproduction and verification

- `/usr/bin/python3 cad/build_fit.py`: rebuild native FreeCAD solids, render data and fit checks. Requires the existing FreeCAD installation and upstream repository assets.
- `node --experimental-vm-modules check_viewer_runtime.mjs --export-payload`: actual Three.js geometry/camera runtime with mock DOM/GPU; checks the 83 meshes, five 60 mm bolts, head direction, isolation, shell toggle and export exclusions.
- `python3 build_glb.py`: package that actual geometry and six retained material maps into `Octacore-Rim-Fit.glb`; inspect barrier manifold topology.
- `python3 refresh_viewer_assets.py`: content-address the viewer modules after source changes.

Native verification: 67 valid solids; all tested solid intersections below the 0.0001 mm³ clash threshold. Geometry/render count is 83 because weld-face partitions remain separate. The annotation-only liquid plane and labels are excluded from the physical GLB. `fit-checks.json`, `viewer-runtime-checks.json` and `export-checks.json` record evidence.

Hosted WebGL visual QA is unavailable due the managed preview relay failure. Runtime and native checks do not substitute for a visual inspection.
