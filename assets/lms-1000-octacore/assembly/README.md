# Petrodek LMS-1000 Octacore — Wrapped Foam Assembly

[Interactive viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/assembly/) · [Assembly render](Octacore-First-Assembly.png) · [Foam end section](Foam-End-Section.png) · [Front clamps](Front-Nuts.png) · [Side stack](JT24-Side-Stack.png) · [Native CAD](cad/Octacore-First-Assembly.FCStd) · [GLB](Octacore-First-Assembly.glb)

## Current approved assembly

Item 1, a 1,200 mm developed-width × 3,000 mm long × 2 mm black rubber casing, wraps Item 3, the orange sponge-textured foam core. The foam remains a regular octagon, 305 mm across flats and 3,000 mm long, without compression or rescaling.

The first casing edge remains behind 2C, aligned with its top and held by the 650 × 40 × 3 mm rear bolting flat. The free bottom edge now returns to the **front top edge of 2C**, held by the 650 × 40 × 5 mm front bolting flat. Both casing edges have Ø11 mm punched holes at 220 mm pitch and 25 mm edge-to-centre distance. Both bolting flats retain Ø12 mm holes and equal 105 mm end margins.

The earlier local 6 mm stepped drape near the rod is removed. Continuous tangent panels now follow the loop around the foam and the lower round bar. Rounded geometry at the rod follows the rod envelope; it is not an artificial step or wrinkle. The flat ends sit flush at their shared mounting datums.

The existing three fully threaded M10 × 45 hex bolts, six washers and three hex nuts secure the complete stack. Bolt heads remain on the deck-facing casing/3 mm-flat side. Nuts remain on the shell-facing 5 mm-flat side. No additional fastener set is added.

## Datum and stack table

The approved Hold Down Bar local frame is retained: +X toward the tank centre/deck, +Y upward and +Z tangential. Native units are millimetres; Three.js uses metres. Item 2 is imported unchanged with all 33 render meshes and existing JT01–JT22 identities.

| Feature | Local datum |
| --- | --- |
| Both casing top edges / 2C top | Y = −405 mm |
| Common fastening row | Y = −430 mm |
| Three bolt axes | Z = −220, 0, +220 mm |
| 2C | X = −5 to 0 mm |
| First casing edge | X = 0 to +2 mm |
| 3 mm rear bolting flat | X = +2 to +5 mm |
| Returned casing edge | X = −7 to −5 mm |
| 5 mm front bolting flat | X = −12 to −7 mm |
| Both bolting-flat top / bottom | Y = −410 / −450 mm |
| Both bolting-flat tangential ends | Z = −325 / +325 mm |
| Head-side washer | X = +5 to +7 mm |
| Nut-side washer | X = −14 to −12 mm |
| Nut | X = −22 to −14 mm |
| Bolt under-head plane / tip | X = +7 / −38 mm |

From back to front:

**Head → washer → 3 mm flat → first casing edge → 2C → returned casing edge → 5 mm flat → washer → nut.**

The existing hole row puts the top of each 40 mm bolting flat 5 mm below the casing edges and 2C top. The three mounting identities **LMS-1000-JT23–JT25** are retained and their [register](joint-register.json) now includes both casing edges and both flats.

## Wrapping geometry and review assumptions

The casing is one continuous 2 mm solid strip. Its neutral-axis developed path is solved to 1,200 mm; its common tangential extrusion remains 3,000 mm. The 50 mm straight mounting lengths retain the punched-hole positions at both ends. The remaining strip forms tangent panels around the foam and a rounded envelope around the existing Ø16 lower bar. No sheet stretching, local wrinkle or foam deformation is used to force the fit.

For this review layout the foam centre is 165 mm shellward of the attachment plane. This gives 2 mm clearance between its right flat and the rod's left envelope. Its vertical centre is solved from the 1,200 mm developed casing length, approximately Y = −627.1 mm; it is not a newly approved fabrication dimension. Casing routing uses a 154 mm foam-envelope apothem and 9.5 mm rod-envelope radius for the neutral axis, allowing approximately 0.5 mm clearance after the 1 mm half-thickness. These small visual fit allowances are recorded rather than treated as specified interference or compression. Final tank-level location and installed product compression remain for subsequent design steps.

The foam end faces remain exposed for inspection at the ends of the 3,000 mm segment; no end closure is invented. No secondary seal or tank shell/deck is added in this assembly view.

## Hardware representation

The M10 review components retain the prior standard dimensions: 1.5 mm coarse pitch; 17 mm across-flats head × 6.4 mm height; 17 mm across-flats hex nut × 8 mm thickness; and washers 10.5 mm ID × 20 mm OD × 2 mm thick. Hardware has the previously approved hot dip galvanised finish; coating thickness is not modelled.

Native CAD represents the threaded shaft by its nominal major cylinder; the render uses a continuous helical thread over the 45 mm shaft. Internal nut threads and runout are simplified. These are review representations, not manufacturing thread definitions. The completed stack leaves **16 mm of shaft beyond the nut**, reduced from the earlier first-edge-only arrangement without changing bolt length or washer count.

## Source and verification

`cad/build_assembly.py` loads the approved native Hold Down Bar and builds the wrap, foam, two flats and hardware from common datums. It emits `assembly-solids.js`, `joint-register.json`, native CAD and [native checks](cad/native-checks.json). Checks cover both top-edge positions, full developed width, uncompressed foam dimensions, both flat sizes, punched-hole datums, hardware count/orientation and no new solid clashes.

`capture.py` captures actual Three.js WebGL views: back, front, foam end section, central bolt, side stack and exploded assembly. It checks positive-volume closed manifold new meshes, the preserved 33 Hold Down Bar meshes, three bolts, six washers and three nuts, GLB metadata and mobile controls. [Render checks](geometry-checks.json) accompany the 52-mesh GLB. The same coherent PBR foam maps used by the standalone foam asset are used here.

Assembled modes use the physical contact datums above. Exploded mode moves components only for inspection; exporting in that mode intentionally exports the currently displayed exploded arrangement.
