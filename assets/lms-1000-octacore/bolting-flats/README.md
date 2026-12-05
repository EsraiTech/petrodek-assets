# Petrodek LMS-1000 Octacore — Bolting Flats

Two separate mild-steel flats, hot dip galvanised after fabrication:

| Part | Length | Width | Thickness |
| --- | --- | --- | --- |
| Bolting Flat, 5 mm | 650 mm | 40 mm | 5 mm |
| Bolting Flat, 3 mm | 650 mm | 40 mm | 3 mm |

Each flat has three Ø12 mm round through holes at 220 mm pitch, centred across the width. Hole centres from one end are 105, 325 and 545 mm; both end margins are 105 mm. Transverse centre distance is 20 mm from either side. Drawing item numbers and installed joints are not assigned.

[Open the interactive viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/bolting-flats/) · [Render](Octacore-Bolting-Flats.png) · [Native CAD](cad/Octacore-Bolting-Flats.FCStd) · [GLB](Octacore-Bolting-Flats.glb)

Hole diameter confirmed by the user on 5 December 2026. Native solid, dimensions, closed manifold mesh, actual opening, GLB metadata and mobile-control checks pass. See `cad/native-checks.json` and `geometry-checks.json`.

`part-spec.json` owns dimensions in millimetres. `cad/build_parts.py` produces exact native solids and exports `part-spec.js`; Three.js converts once to metres. Native and render local axes are +X along length, +Y across width, +Z thickness. Display translations separate the two flats without implying their installed relationship. The entire hardware finish follows the previously approved post-fabrication galvanising instruction; coating thickness is not modelled.

`capture.py` verifies actual Three.js geometry, manifold closure, all six openings by raycasting, GLB metadata and mobile controls. It captures the combined view, plan layout, both isolated flats and thickness detail. Nominal edges remain sharp pending any specified fabrication edge treatment.

The circular openings use 128-segment render profiles with less than 0.002 mm radial chord error. Native CAD holes are exact cylinders. The two parts are shown separately before installation.
