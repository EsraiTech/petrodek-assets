# Petrodek LMS-1000 Octacore — Item 2 Hold Down Bar

![Current user-corrected assembly with part names](Item-2-Part-Names-Rev10.png)

[Part Names — Rev10](Item-2-Part-Names-Rev10.png) · [Joint Names](Item-2-Joint-Names.png) · [Joint Register CSV](Joint-Register.csv) · [Interactive Three.js Model](index.html) · [Elevation](Item-2-Elevation.png) · [End View A–A](Item-2-End-View-AA.png) · [Top Joint](Item-2-Top-Joint.png) · [JT01 Weld](JT01-Flush-Fillet-150.png) · [JT02 Weld](JT02-Flush-Fillet-150.png) · [JT01 Butt Welds — Front](JT01-Square-Butt-front.png) · [Back](JT01-Square-Butt-back.png) · [Centre Welds — Front](JT03-Square-Butt-front.png) · [Back](JT03-Square-Butt-back.png) · [Rod Joint](Item-2-Rod-Joint.png) · [JT05 Fillets](JT05-Rod-Fillets.png) · [Front](JT05-Rod-Fillet-front.png) · [Back](JT05-Rod-Fillet-back.png) · [Existing Shell and Deck](Item-2-Shell-Deck-Context.png) · [GLB](LMS-1000-Item-2-Hold-Down.glb) · [Native FreeCAD Assembly](cad/LMS-1000-Item-2-Hold-Down.FCStd)

## Governing design — user correction, 4 December 2026

**The design built here is the governing Octacore item. Explicit user dimensions supersede errors in the AEL GAD.** The drawing remains background reference for unchanged features; its inconsistent dimensions do not override the corrections below.

This page covers Item 2 of Petrodek LMS-1000 Octacore Liquid Mounted Foam Seal. [Items 1 and 3 — Seal Casing and Foam Block](material-parts/) are built separately for dimensional and material review. Wrapping, barriers and installed assembly will follow. The shell, double-deck plates and inward rim angle retain the approved geometry and can be shown as context. The complete 1,090 mm assembly is not cropped to the 825 mm deck excerpt.

All fabricated hardware is **hot dip galvanised after fabrication**, per the user. The grey appearance approximates galvanised metal; coating thickness and a galvanising standard have not been supplied.

## Current component schedule

| Drawing ID | Qty | Description | Stock dimensions, mm |
| --- | --- | --- | --- |
| 2A | 2 | Straight upright bodies; upper slotted returns removed | 50 × 5 section; 621 mm retained body height |
| 2B | 1 | Lower round bar | Ø16 × 1,050 |
| 2C | 1 | Centre flat **between** the two 2A flats | **50 × 5 × 830** |
| 2D | 2 | Outward flange flats, **in the same line** as 2C | **50 × 5 × 80** |
| 2E | 1 | Top mounting flat | 75 × 6 × 1,090 |
| 2F | 4 | Corner gussets | Interpreted from 50 × 5 × 50 stock; detail review |

2D is not a pair of square doublers over the end holes. It consists of outward extensions of the centre line. From one end to the other, that line is:

**2D (80) + 2A width (50) + 2C (830) + 2A width (50) + 2D (80) = 1,090 mm.**

The 2A centre spacing remains 880 mm, giving 830 mm between their inside edges. 2C terminates at those edges. Each 2D starts at an outside upright edge and extends 80 mm outward. The five pieces share the same radial plane, 5 mm thickness and 50 mm vertical width. There are no stacked square plates.

The centre row retains the three Ø12 mm holes in 2C and two holes through the 2A uprights at 220 mm pitch. No hole is invented in either 2D outward extension. 2E has five 12 × 40 mm overall capsule slots at 220 mm pitch. Their long axes are now tangential, running left to right along the flat, rotated 90° from the original model. Only 2E has upper mounting slots; the two 2A slotted returns have been removed. The lower rod remains Ø16 × 1,050 mm. These unchanged details follow the earlier reference/model and remain subject to later user corrections.

## 2A upper-return removal — current revision

The two slotted horizontal return flanges beneath 2E are removed by user instruction. 2A now consists of two straight 50 × 5 mm upright bodies. **Current upright and rod positions are retained:** body top local Y = 0, body bottom reference −621 mm, rod centre −629 mm. 2E and its five left-to-right slots retain their approved geometry and location.

The earlier **691 mm blank length** is retained as a historical source input, not presented as the finished length of the return-free body. The prior ideal formed model used a 75 mm outside return and 5 mm thickness, giving 621 mm body height. Removing its horizontal projection removes the equivalent of 70 mm of strip development. This revision does not silently extend the uprights or lower the rod to create a new 691 mm straight part. Blank planning for a newly fabricated return-free upright must be reconciled with the retained body geometry before fabrication.

Native 2A metadata records `SourceBlankLength = 691`, `RetainedBodyHeight = 621` and `UpperReturnRemoved = true`. Its actual radial bounds are X = −5 to 0 mm at all heights, with no horizontal projection or top slot. The existing Ø12 centre-row holes remain.

Local Y = 0 remains the underside of 2E. The top flat extends up 6 mm, and the rod bottom remains at −637 mm, giving the same 643 mm assembly height. The cross-hole row remains at −430 mm, 199 mm above the rod centre. These pose references are separate from the earlier blank input.

## Coordinates, mounting and construction

Native CAD uses mm. Browser/GLB geometry uses metres, converted once. +Y is up, +X points toward the tank centre and +Z is tangential. Part scales stay at unity.

The first 2A upright is at Z = −440 mm and the second at +440 mm. Their inside edges are −415/+415 mm; outside edges are −465/+465 mm. 2C spans −415 to +415 mm. The 2D extensions span −545 to −465 mm and +465 to +545 mm. Their radial extent is X = −5 to 0 mm, matching the upright stock plane.

The context preview retains local Y = 0 at +130 mm above the upper deck, following the previously accepted assembly pose. Removal of the returns does not reposition 2E, the upright bodies or the rod. The complete bolt/fabric stack is reserved for later assembly. The context is not rescaled to reproduce a different tank flotation level.

### Confirmed JT01/JT02 top connections

Each joint has **one continuous 150 mm run**, covering **2F + 2A + 2F = 50 + 50 + 50 mm**. This is 150 mm at JT01 and another 150 mm at JT02, 300 mm total. Each is a **5 mm flush fillet**, modelled with two 5 mm legs and a flat diagonal face, rather than a convex bead. This geometric representation does not prescribe a grinding process or a qualified welding procedure.

All four 2F top edges are at local Y = 0, in line with the 2A top and the underside of 2E. **Correction: 2E shifts 5 mm toward the deck, not toward the shell.** Its radial span is now X = 0 to +75 mm, exposing the 5 mm stock-top ledge X = −5 to 0 mm. Each fillet occupies X = −5 to 0 mm and Y = 0 to +5 mm, resting on that ledge and meeting the vertical edge of 2E. Its flat diagonal face does not protrude above the 6 mm-thick top flat. The prior shellward arrangement is superseded.

JT01 spans Z = −515 to −365 mm, across 2F.1–2A.1–2F.2. JT02 spans +365 to +515 mm, across 2F.3–2A.2–2F.4. Each group retains its 150 mm top fillet. These replace the earlier short radial seam representations.

### Confirmed gusset-to-upright square butt welds

At each upright, the two 2F-to-2A vertical seams are **square butt welds on both front and back faces**, each extending **50 mm from top to bottom**:

| Group | Front face | Back face | Total face-run length |
| --- | --- | --- | --- |
| JT01 (JT07 + JT08 vertical seams) | 50 + 50 = 100 mm | 50 + 50 = 100 mm | 200 mm |
| JT02 (JT09 + JT10 vertical seams) | 50 + 50 = 100 mm | 50 + 50 = 100 mm | 200 mm |

These are additional to the 150 mm top fillet at each group. There are eight 50 mm square-butt face runs across the assembly, 400 mm total. This face-run schedule does not assume a root gap, penetration depth, preparation bevel or welding sequence.

Front is the shell-facing stock face X = −5 mm; back is the deck-facing face X = 0. The four top vertical seam planes are Z = −465, −415, +415 and +465 mm, with 50 mm runs from local Y = −50 to 0.

### Centre-flat square butt welds — both locations

The same arrangement is now confirmed at the centre line: **2D–2A and 2A–2C, front and back, at each upright**.

| Location | Connections | Front | Back | Face-run total |
| --- | --- | --- | --- | --- |
| First centre location, JT03 group | JT21 outer + JT03 inner | 50 + 50 mm | 50 + 50 mm | 200 mm |
| Second centre location, JT04 group | JT04 inner + JT22 outer | 50 + 50 mm | 50 + 50 mm | 200 mm |

These seams span local Y = −455 to −405 mm. The existing identifiers are preserved: JT03/JT04 remain the inner connections to 2C, and JT21/JT22 the outer connections to 2D. The face-view controls treat each pair as one centre-location group.

There are now **16 explicit 50 mm face runs** across four locations: eight front and eight rear, totalling **800 mm**. Top 150 mm fillets remain separate and unchanged.

### Explicit flush faces, including rear faces and exports

The earlier shader-only seam indication is superseded. Each front and rear run is now a separately named **flush weld-face mesh**, with its side, connection, parent location and 50 mm length recorded in the GLB. All 16 faces have a galvanised weld-finish material and survive export.

For presentation, the mesh compiler partitions a narrow 2 mm-wide, 0.1 mm-deep surface skin across each seam into a weld-face region. Those values are **visual partition dimensions only**: they are not a root gap, weld penetration, machining operation or preparation specification. The adjacent render stock is partitioned by the same face region, so there is no coplanar overlay, added bead, raised square plate or change in the assembly's external envelope or total volume. Native CAD stock is kept unpartitioned, with the run schedule in its accompanying validation record.

Use **Welds · Front** and **Welds · Back** after selecting either top or centre group. Ray tests shoot toward every seam from its specified side and require the explicit weld-face mesh to be the first surface hit. This checks rear visibility directly. Both sides are also captured in fixed views, and the exported GLB is checked for all 16 named face regions. The four rod fillet meshes are checked separately.

The 2E slots move with the corrected deckward plate shift, to X = 50 mm centreline, retaining their left-to-right orientation, size and pitch. The former radial slots on the 2A returns are removed.

### JT05/JT06 — centred rod and continuous front/back fillets

At each 2A-to-2B connection there is now **one 50 mm continuous fillet on the front and one 50 mm continuous fillet on the back**. JT05 and JT06 each have 100 mm of run length, 200 mm total across the two rod joints. These are actual curved-root weld solids, replacing the earlier short end markers.

The Ø16 mm rod is centred on the 5 mm flat thickness: its axis is X = −2.5 mm, halfway between faces X = −5 and 0. Its surface reaches X = −10.5 and +5.5 mm, giving **5.5 mm equal projection front and back**. The weld roots follow the rod's 8 mm radius. The existing rod elevation and flat geometry are retained; the weld profile fills the connection without parent-solid interpenetration.

The existing **nominal 5 mm fillet leg** is retained from the earlier reference/model. The flat-side leg is 5 mm and the rod-side leg follows a 5 mm arc from the face/rod intersection reference. The user's new explicit dimension is the 50 mm run on each face. Welding procedure and final production details remain separate.

Each run spans the complete 50 mm width of its upright: JT05 Z = −465 to −415 mm; JT06 Z = +415 to +465 mm. Four separately named fillet meshes, with side and length metadata, are retained in the GLB. Select JT05 or JT06 and use **Welds · Front / Back** to inspect them. Visibility rays test the actual fillet as the first surface hit from each side.

 Square butt types and face-run lengths at top and centre locations are confirmed; preparation, penetration/root fit and welding procedure remain unspecified.

All weld representations use the same galvanised finish. Drilling, forming and welding precede galvanising. No coating growth, vent/drain provision, process qualification or structural strength is inferred from the visual model.

## Interactive joint review

[Open the private Octacore Three.js viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/). Choose JT01–JT22 under **Inspect a Joint** to centre and enlarge a connection and display its connected parts and review status. Drag to rotate, scroll to zoom, and use the view controls or part selector to return to the whole assembly. The Mekseal viewer remains available at the Site root.

## Part labels and joint identities

Part Names, Weld Joints and Future Interfaces are separate annotation modes. Save PNG includes the selected leader arrows and labels. The GLB contains named component/weld meshes, without the 2D annotation overlay.

Joint references are scoped to Octacore: the render abbreviates the IDs, while the [register](joint-register.json) and [editable CSV](Joint-Register.csv) use **LMS-1000-JTxx**. They do not change Mekseal's JTxx identities.

| References | Connection |
| --- | --- |
| JT01 / JT02 | Each complete 2F–2A–2F top edge to 2E: 5 mm flush fillet, 150 mm run per joint |
| JT03 / JT04 | Inner 2A–2C square butt seams; 50 mm front and 50 mm back each; centre-group parents |
| JT05 / JT06 | Each 2A lower end to 2B: 50 mm continuous fillet front + 50 mm back; rod centred through flat thickness |
| JT07–JT10 | Four vertical 2F-to-2A square butt connections; 50 mm front and 50 mm back at each |
| JT11–JT15 | Five future top mounting stations, increasing Z |
| JT16–JT20 | Five future centre-row seal-attachment stations, increasing Z |
| JT21 / JT22 | Outer 2A–2D square butt seams; 50 mm front and 50 mm back each; grouped with JT03/JT04 |

The future interfaces identify locations for later hardware/fabric; they are not installed bolts. Additional identifiers JT21/JT22 preserve the earlier numbering while recording the newly clarified 2D connections. The JT01/JT02 top fillets and JT07–JT10 front/back square butt types and run lengths are user-confirmed. Remaining weld details are not approved merely by naming their joints.

## Verification and reproduction

The native script builds **17 native closed solids**: 11 stock pieces and six top/rod fillet representations; the render compiler emits **33 closed meshes**, including 16 explicit flush weld-face regions. Checks verify the earlier blank reference, removal of the upper returns, retained 621 mm body height, 830 mm centre flat, two 80 mm outward flats, their 50 × 5 mm sections and common plane, 1,090 mm overall width, Ø16 mm rod and real through apertures. Additional native checks confirm slot orientation, the corrected 5 mm deckward plate shift, all gusset tops meeting the plate underside, each top fillet’s 150 mm length and 5 mm legs, zero volumetric intersection between those fillets and the parent stock, and 16 square-butt face-run records at eight mating edge faces, each 50 × 5 mm. The visual partition is checked for unchanged total volume.

Browser/export checks verify counts, unit scale, six labelled part references, 22 scoped joint IDs and labelled PNG generation. The exported GLB is reopened and all 33 emitted meshes are checked for positive volume, no degenerates and no open/non-manifold edges. Five fixed views, four orbit views, clay and normal diagnostics, and a context view are captured in Chromium using Three.js r170 WebGL.

See [native checks](cad/native-checks.json), [browser/export/topology checks](geometry-checks.json) and [specification](spec.json). These verify the stated geometry and presentation, not manufacturing tolerances, weld strength or coating compliance.

```sh
/usr/bin/python3 assets/lms-1000-octacore/cad/build_hold_down.py
python assets/lms-1000-octacore/capture.py
python -m http.server 3000 --bind 0.0.0.0
# Interactive route: /assets/lms-1000-octacore/
```

Original uploaded drawings are not committed. Shared Three.js vendor code and its license are reused from the existing DDFR asset. Rev02 and prior repository history record earlier interpretations and are superseded by **Rev10** and this user-corrected schedule.

## Bolting flats

[Separate bolting-flat inspection asset](bolting-flats/): two 650 × 40 mm flats, 5 mm and 3 mm thick, with three Ø12 mm holes each at 220 mm pitch and equal 105 mm end margins.

## First assembly

[Wrapped foam assembly](assembly/) with the 305 mm across-flats foam inside the 1,200 mm developed casing. Both casing edges meet the top of 2C, clamped by the rear 3 mm and front 5 mm flats on the existing three M10 × 45 bolts, two washers and a nut per bolt. Heads remain on the rear casing/flat side. Mounting joints JT23–JT25 retain their identities; the end-section view shows the wrap and lower rod.

## Confirmed 283 mm vertical datum

The 2C hole centreline is now 283 mm above the lowest edge of the lower Ø16 rod. The earlier geometry measured 207 mm. Keeping the upright and rod lengths, 2C/2D, their welds and aligned 2A holes move up 76 mm. Local row Y = −354 mm, centre-flat top/bottom = −329/−379 mm, and rod bottom = −637 mm. The standalone and assembled Hold Down Bar share this correction. The wrapped assembly retains the uncompressed 305 mm foam and has a dimensioned end view.

## Hold Down Bar dimensioned sketch

[Download the A3 dimensioned sketch](drawings/Item-2-Hold-Down-Bar-Dimensions.pdf) · [PNG preview](drawings/Item-2-Hold-Down-Bar-Dimensions.png). Front elevation, 2E plan and end view at 1:5, with current native CAD dimensions and 2A–2F sizes. Shows the corrected 283 mm centreline-to-lowest-edge dimension. Only Item 2 is drawn.

## Current 305 mm lower-extension revision — 7 December 2026

The user selected option 1 after reviewing the dimension chain. Keep the top mounting flat, 2C/2D elevation and all hole patterns fixed. Extend each lower 2A body by 22 mm (current retained body 643 mm) and move the rod and its JT05/JT06 fillets down 22 mm. Hole row Y remains −354 mm, rod centre is −651 mm and lowest rod edge −659 mm. The row-to-bottom distance is now 305 mm; overall height is 665 mm. Prior 283 mm notes above are revision history. The wrapped assembly lowers the unchanged 305 mm foam by 22 mm and records its casing installation strain separately from the 1200 mm blank width.

## Primary Vapour Barrier

[Primary Vapour Barrier inspection view](assembly/primary-vapour-barrier.html#barrier): dark-grey 0.4 mm TPU-coated fabric with its upper end under 2E and lower end flush with 2C bottom, clamped behind the Hold Down Bar under the rear 3 mm flat. The user confirmed that rear mounting arrangement.
