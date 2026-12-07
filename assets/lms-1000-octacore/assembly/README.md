# Petrodek LMS-1000 Octacore — Wrapped Foam Assembly

[Interactive viewer with Primary Vapour Barrier](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/assembly/primary-vapour-barrier.html#barrier) · [Assembly render](Octacore-First-Assembly.png) · [Foam end section](Foam-End-Section.png) · [Front clamps](Front-Nuts.png) · [Side stack](JT24-Side-Stack.png) · [Native CAD](cad/Octacore-First-Assembly.FCStd) · [GLB](Octacore-First-Assembly.glb)

Static WebGL screenshots linked above predate the Primary Vapour Barrier. The native CAD, interactive viewer and GLB include the new part.

## Current assembly geometry

Item 1, a 1,200 mm blank-width × 3,000 mm long × 2 mm black rubber casing, wraps Item 3, the orange sponge-textured foam core. The foam remains a regular octagon, 305 mm across flats and 3,000 mm long, without compression or rescaling.

The first casing edge remains behind 2C, aligned with its top and held by the 650 × 40 × 3 mm rear bolting flat. The free bottom edge now returns to the **front top edge of 2C**, held by the 650 × 40 × 5 mm front bolting flat. Both casing edges have Ø11 mm punched holes at 220 mm pitch and 25 mm edge-to-centre distance. Both bolting flats retain Ø12 mm holes and equal 105 mm end margins.

The earlier local 6 mm stepped drape near the rod is removed. Continuous tangent panels now follow the loop around the foam and the lower round bar. Rounded geometry at the rod follows the rod envelope; it is not an artificial step or wrinkle. The flat ends sit flush at their shared mounting datums.

The existing three fully threaded M10 × 45 hex bolts, six washers and three hex nuts secure the complete stack. Bolt heads remain on the deck-facing casing/3 mm-flat side. Nuts remain on the shell-facing 5 mm-flat side. No additional fastener set is added.

## Datum and stack table

The approved Hold Down Bar local frame is retained: +X toward the tank centre/deck, +Y upward and +Z tangential. Native units are millimetres; Three.js uses metres. Item 2 retains 33 render meshes and JT01–JT22 identities. Its top mounting, 2C/2D elevation and hole row remain fixed. The lower upright bodies are extended 22 mm and the rod moves down 22 mm, giving the user-selected 305 mm row-to-bottom distance and 665 mm overall height.

| Feature | Local datum |
| --- | --- |
| Both casing top edges / 2C top | Y = −329 mm |
| Common fastening row | Y = −354 mm |
| Three bolt axes | Z = −220, 0, +220 mm |
| 2C | X = −5 to 0 mm |
| First casing edge | X = 0 to +2 mm |
| 3 mm rear bolting flat | X = +2.4 to +5.4 mm |
| Returned casing edge | X = −7 to −5 mm |
| 5 mm front bolting flat | X = −12 to −7 mm |
| Both bolting-flat top / bottom | Y = −334 / −374 mm |
| Both bolting-flat tangential ends | Z = −325 / +325 mm |
| Head-side washer | X = +5.4 to +7.4 mm |
| Nut-side washer | X = −14 to −12 mm |
| Nut | X = −22 to −14 mm |
| Bolt under-head plane / tip | X = +7.4 / −37.6 mm |

From back to front:

**Head → washer → 3 mm flat → Primary Vapour Barrier → first casing edge → 2C → returned casing edge → 5 mm flat → washer → nut.**

The existing hole row puts the top of each 40 mm bolting flat 5 mm below the casing edges and 2C top. The three mounting identities **LMS-1000-JT23–JT25** are retained and their [register](joint-register.json) now includes both casing edges and both flats.

## Wrapping geometry and review assumptions

The casing is one continuous 2 mm review strip. Its installed neutral-axis path is measured independently of the 1,200 mm blank width; its common tangential extrusion remains 3,000 mm. The 50 mm straight mounting lengths retain the punched-hole positions at both ends. The remaining strip forms tangent panels around the foam and a rounded envelope around the existing Ø16 lower bar. No sheet stretching, local wrinkle or foam deformation is used to force the fit.

The current user-selected vertical dimension is **305 mm from the centreline of the 2C holes to the lowest edge of the Ø16 lower rod**. The user explicitly selected option 1: lower the rod/foam 22 mm, increasing overall height to 665 mm. The row stays at Y = −354 mm; 2C top/bottom remain −329/−379 mm; each lower upright body is now 643 mm; rod centre/bottom are −651/−659 mm. The top mounting flat, 2C/2D, their holes, all stock widths/thicknesses and rod diameter/length remain unchanged.

The uncompressed foam remains 305 mm high and 3,000 mm long, at its prior horizontal position X ≈ −160.5235 mm. It moves down exactly 22 mm: centre Y = −506.5 mm, bottom −659 mm and top −354 mm. Its top is now level with the fastening row and 25 mm below the casing/2C top. Foam and bar bottoms retain their existing review alignment.

**Casing fit:** the original blank is still 1,200 × 3,000 × 2 mm. The new installed neutral-axis path is 1,213.6359 mm, equivalent to 13.6359 mm or approximately 1.1363% geometric stretch across the blank width. The model retains the existing 2 mm thickness for visual fit; it does not simulate stress, thickness contraction or other constitutive response. Rubber grade, allowable strain and installed load are not supplied, so the geometry does not validate material suitability. The viewer and native report explicitly distinguish raw blank width from installed path length.

Casing routing uses a 154 mm foam-envelope apothem and 9.5 mm rod-envelope radius for the neutral axis, allowing approximately 0.5 mm clearance after the 1 mm half-thickness. These are review clearances, not a specified interference fit or product compression. Final tank-level location and installed compression remain for subsequent design steps. Both native and rendered geometry are checked for the 283 mm and 305 mm measurements; the end view includes explicit dimension arrows.

The foam end faces remain exposed for inspection at the ends of the 3,000 mm segment; no end closure is invented. No secondary seal or tank shell/deck is added in this assembly view.

## Hardware representation

The M10 review components retain the prior standard dimensions: 1.5 mm coarse pitch; 17 mm across-flats head × 6.4 mm height; 17 mm across-flats hex nut × 8 mm thickness; and washers 10.5 mm ID × 20 mm OD × 2 mm thick. Hardware has the previously approved hot dip galvanised finish; coating thickness is not modelled.

Native CAD represents the threaded shaft by its nominal major cylinder; the render uses a continuous helical thread over the 45 mm shaft. Internal nut threads and runout are simplified. These are review representations, not manufacturing thread definitions. The completed stack leaves **15.6 mm of shaft beyond the nut**, reduced from the earlier first-edge-only arrangement without changing bolt length or washer count.

## Source and verification

`cad/build_assembly.py` loads the approved native Hold Down Bar and builds the wrap, foam, two flats and hardware from common datums. It emits `assembly-solids.js`, `joint-register.json`, native CAD and [native checks](cad/native-checks.json). Checks cover both top-edge positions, blank width and installed path, uncompressed foam dimensions, both flat sizes, punched-hole datums, hardware count/orientation and no new solid clashes.

`verify_datums.py` independently measures the actual emitted Three.js mesh bounds, rather than trusting annotation values. [Dimensional checks](dimensional-checks.json) record 305 mm row-to-bar-bottom, 305 mm foam height, foam top at the row and 25 mm below 2C top.

`capture.py` captures actual Three.js WebGL views: back, front, foam end section, central bolt, side stack and exploded assembly. It checks positive-volume closed manifold new meshes, the preserved 33 Hold Down Bar meshes, three bolts, six washers and three nuts, GLB metadata and mobile controls. [Render checks](geometry-checks.json) accompany the 53-mesh GLB. The same coherent PBR foam maps used by the standalone foam asset are used here.

Assembled modes use the physical contact datums above. Exploded mode moves components only for inspection; exporting in that mode intentionally exports the currently displayed exploded arrangement.

The [native preservation comparison](../cad/lower-extension-comparison.json), generated by `../cad/check_lower_extension.py`, checks the fixed geometry against Git baseline `00fb415`. All 2C/top mounting/hole/fastener geometry is unchanged; the lower uprights extend 22 mm, and the rod, its welds and the unchanged foam translate downward 22 mm. The casing installation path is the explicitly recorded exception to unchanged geometry.

## Visible 22 mm position comparison

The default view now opens the end section. **Show Previous Position In End View** draws the prior 283 mm pose as a dashed-blue annotation, with a 22 mm drop marker. Previous foam bottom −637 mm and casing bottom −639.5 mm compare with current −659 and −661.5 mm. The casing attachment edges remain fixed at 2C; its lower wrapped portion changes position. This comparison does not move the physical parts another 22 mm and is excluded from GLB export. The prior geometry comes from Git baseline `00fb415`.

`refresh_viewer_assets.py` writes content-addressed data and entry modules and updates the HTML import. Run it after rebuilding or editing the canonical viewer source so a browser cannot mix old and current geometry assets. `check_position_reference.mjs` verifies the actual 22 mm coordinate differences, hashed filenames, default view and export separation. This update preserves the already lowered native/physical geometry.

Hosted browser QA for this comparison update was unavailable: the managed preview relay could not open its browser route. Syntax, geometry-coordinate, asset-integrity and UI source checks passed; the full prior physical-model checks remain applicable because its geometry did not change.

`check_viewer_runtime.mjs` also executes the assembled viewer with real Three.js geometry/camera math and mocked DOM/GPU adapters. It verifies default comparison visibility, the working checkbox and view buttons, the 22 mm marker (19.4 pixels at its test viewport), 53 physical export parts and exclusion of the annotation from that export. It is a runtime unit check, not WebGL visual QA. `lowered-22mm.html` is a fresh entry URL with the same current content-addressed modules.

## Primary Vapour Barrier — 0.4 mm dark-grey TPU-coated fabric

The user specified a separate Primary Vapour Barrier and confirmed its lower attachment **behind the Hold Down Bar, under the rear 3 mm flat**. It is not part of the 2 mm rubber Seal Casing. Its lower end is flush with the bottom of 2C at local Y = −379 mm; its upper landing is shown under 2E, terminating flush with the unwelded/free edge at X = 75 mm. The rim angle and its upper hardware remain uninstantiated at this stage, as requested.

The existing fit datum places the 2E slot centre 25 mm from its free edge. Aligning that row with the rim-angle hole row maps local X=50 to tank-section X=35 and local X=75 to the angle free edge X=60. This mapping explains the flush-edge reference; it is not a new complete tank mounting installation.

At 2C the layer order toward the deck-facing bolt heads is: **2C → 2 mm Seal Casing → 0.4 mm Primary Vapour Barrier → 3 mm flat → head-side washer → bolt head**. The same three M10 × 45 bolts and two washers/nut per bolt are retained. The rear flat, head-side washer and bolt move outward 0.4 mm to seat the added layer; front 5 mm flat, front washer/nut, Hold Down Bar, casing and foam geometry remain in their previous positions. Bolt under-head plane is now X=7.4 mm, tip X=−37.6 mm, giving 15.6 mm projection beyond the nut. JT23–JT25 register both fabric/casing layers; JT26 records the future rim-angle upper interface.

The sheet is a closed 0.4 mm solid, nonmetallic dark grey (#555b60), with a subtle coating grain. It follows the common 3,000 mm section length. A 5 mm centreline bend radius is used for presentation, yielding approximately 449.454 mm developed section width; these are layout values rather than a released blank drawing. Fabric holes are Ø11 mm at the existing 220 mm M10 interface pitch: five upper holes and three lower holes. The 11 mm upper/lower punch size is a review assumption matching the earlier fabric clearance; the user specified the material thickness and landing edges, not a new punch schedule.

`cad/primary_vapour_barrier.py` builds the exact thin profile. The full native check includes landing/end datums, thickness, through holes and no new steel/foam/casing/fastener clashes. A negligible 0.004 mm³ contact trim follows the existing casing miter at the lower end, rather than permitting an overlap. The **Vapour Barrier**, **Barrier Only** and visibility controls allow review of the continuous sheet and its relationship to the framework.

`build_glb.py` packages actual Three.js BufferGeometry plus the retained deterministic PBR texture maps into the updated 53-mesh GLB. `check_viewer_runtime.mjs --export-payload` emits the temporary geometry input. No GPU or browser screenshot is claimed by this export path. `barrier-export-checks.json` records positive mesh volume, no near-zero-area sheet triangles, embedded texture count and part count. The managed preview route remains unavailable, so the new barrier has native, mesh and runtime checks but no new hosted WebGL visual capture.

`cad/check_barrier_addition.py` checks every previous native component against Git baseline `7d6e64d`. It confirms that the foam, casing, Hold Down Bar and front stack are unchanged, while only the rear flat and head-side hardware move outward 0.4 mm. The new barrier adds one physical part.

`geometry-checks.json` is retained as historical evidence from the last full WebGL capture before this barrier was added. Current added-part verification is in `cad/native-checks.json`, `cad/barrier-preservation-checks.json`, `viewer-runtime-checks.json` and `barrier-export-checks.json`. The coating-grain UV follows the sheet development continuously through its bend.
