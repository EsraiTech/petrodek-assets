# Petrodek LMS-1000 Octacore — Items 1 and 3

[Interactive inspection viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/material-parts/) · [Overview render](LMS-1000-Items-1-and-3.png) · [GLB model](LMS-1000-Items-1-and-3.glb) · [Native CAD](cad/LMS-1000-Items-1-and-3.FCStd)

User dimensions, 4 December 2026, govern these individual parts:

| Item | Part | Dimensions | Appearance |
| --- | --- | --- | --- |
| 1 | Seal Casing | 1,200 mm width × 3,000 mm length × 2 mm thickness | Black rubber |
| 3 | Foam Block | Regular octagonal section, 305 mm across flats × 3,000 mm length | Orange sponge-like foam |

The casing is a flat solid sheet and the foam is uncompressed. They are shown separately before wrapping or installation. No attachment holes, joints, seam allowances or compression have been inferred. Item 2 remains available in the [Hold Down Bar viewer](../).

## Geometry and units

`part-spec.json` is the dimensional source. The native builder exports `part-spec.js` for Three.js. Native CAD and specifications use millimetres; Three.js converts once to metres. +Y is up, +Z is the 3,000 mm length and X is width. Comparison translations only separate the parts for inspection.

The regular octagon has eight equal side faces and two end caps. Its apothem is 152.5 mm. All eight measured support widths are 305 mm; its derived corner-to-corner diameter is 330.129621 mm. Across-flats and across-corners dimensions are distinct. The rubber sheet has closed, measurable 2 mm edges.

## Materials and inspection

Both materials are nonmetallic. Seeded procedural albedo, normal and roughness maps share a common height field. Foam pores provide an orange sponge-like appearance; the casing has subtle black rubber grain. Texture tiles are 100 mm. Appearance relief does not displace the geometry or alter the specified envelope. Foam density, cell structure, rubber grade and hardness are not specified by this model.

The viewer provides combined and isolated views, a dimensioned octagonal section, a foam texture close-up and a 2 mm rubber edge close-up. Dimension labels are included in downloaded PNGs. GLB exports preserve both named parts and their embedded PBR maps. The actual runtime maps are retained in `textures/`.

## Verification and reproducibility

`cad/build_parts.py` produces the native CAD solids and `cad/native-checks.json`. Run with the repository's FreeCAD Python environment. `capture.py` serves the repository and captures the actual Three.js WebGL views with Chromium/Playwright; run `python capture.py` from this directory in the configured environment.

[Geometry checks](geometry-checks.json) confirm the sheet dimensions, eight 305 mm across-flat spans, 3,000 mm lengths, positive solid volumes, closed manifold meshes, no degenerate faces, two exported GLB meshes, six embedded texture images and preserved PBR maps. Mobile controls were exercised at 390 × 844 with no horizontal overflow or browser errors. Clay, normal and four orbit captures are retained alongside the presentation images.

These checks validate the individual review models. The wrapped casing, its closure and its installation on the hold-down assembly remain to be designed.
