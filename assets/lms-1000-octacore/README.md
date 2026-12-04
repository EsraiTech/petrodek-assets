# Petrodek LMS-1000 Octacore — Item 2 Hold Down Bar

![Hold Down Bar with part names](Item-2-Part-Names-Rev02.png)

[Part Names — Rev02](Item-2-Part-Names-Rev02.png) · [Interactive Three.js model](index.html) · [Joint Names](Item-2-Joint-Names.png) · [Joint Register CSV](Joint-Register.csv) · [Future Interfaces](Item-2-Future-Interfaces.png) · [Elevation](Item-2-Elevation.png) · [End View A–A](Item-2-End-View-AA.png) · [Top Joint](Item-2-Top-Joint.png) · [Rod Joint](Item-2-Rod-Joint.png) · [Existing Shell and Deck](Item-2-Shell-Deck-Context.png) · [GLB](LMS-1000-Item-2-Hold-Down.glb) · [Native FreeCAD assembly](cad/LMS-1000-Item-2-Hold-Down.FCStd)

First part-building step for **Petrodek LMS-1000 Octacore Liquid Mounted Foam Seal**. Only Item 2 is built; the foam, casing, barriers and secondary seal will be added in later steps. The existing shell, double-deck and inward angle retain their geometry and can be shown as mounting context. The complete 1,090 mm assembly is not cropped to the 825 mm deck excerpt.

## References and precedence

The user's Octacore product image establishes the product arrangement. The previously supplied AEL GAD, drawing PS/AEL/2597/01 dated 02.11.2019, provides the Hold Down Bar detail and view A–A. Original drawing/customer files are not committed. The drawing is not to scale: dimensions were read from printed callouts, not inferred from pixels.

Latest user instruction: **MS flats and Ø16 mm round bar, with hardware hot dip galvanised after fabrication**. This overrides an earlier stainless-steel appearance convention for Mekseal; Octacore is a separate product. Galvanised grey is a visual approximation, not a specified zinc coating thickness or finish standard.

Item references retain the AEL identities. The two square pieces previously modelled as 2D were removed by explicit user correction on 4 December 2026; 2D is not renumbered or reassigned. Mekseal Pxx and JTxx identifiers are not reused or silently reassigned to this product.

## Component contract

| Item | Quantity in review assembly | Geometry / stock |
| --- | --- | --- |
| 2A | 2 | Bent upright; 50 × 5 mm MS flat, 75 mm overall formed top return |
| 2B | 1 | Ø16 × 1,050 mm MS round bar |
| 2C | 1 | 75 × 6 × 1,090 mm MS cross flat |
| 2D | Removed | Two square pieces at the centre-flat end holes removed by user correction |
| 2E | 1 | 75 × 6 × 1,090 mm top mounting flat |
| 2F | 4 | Triangular corner pieces interpreted from 50 × 5 × 50 mm flat-stock details |

The uprights are at **880 mm centres**. The 1,090 mm flats extend 105 mm beyond each upright centre; the 1,050 mm round bar extends 85 mm. Five mounting stations occur at 220 mm pitch. Top slots are real **12 × 40 mm overall capsules**; transverse holes are Ø12 mm. Upright holes and top slots align with the matching cross/top flat apertures. No bolt hardware has been invented at this stage.

### Datums and assembly interpretation

Native CAD is in mm; browser/GLB geometry is in metres, converted once. +Y is up; +X is toward the tank centre; +Z is tangential.

Local Y = 0 is the top of the bent 2A flange / underside of 2E. The horizontal flange is 5 mm thick below this line. The top flat 2E is 6 mm thick above it. The dimensioned upright reference is **713 mm** down to the bottom of the round bar; the rod centre is at −705 mm. The cross-hole row is at −430 mm, placing it 275 mm above the rod centre. Consequently the complete review model including the additional top flat is 719 mm high, not 713 mm.

The context preview seats the underside of 2A's bent flange on the existing rim angle top at +125 mm above the upper deck. This puts local Y = 0 at +130 mm. This is a review mounting interpretation: final shared bolt stack, seal fabric layers and fit must be resolved as those parts are added. The retained shell/deck context is not resized to reproduce a different tank's flotation datum.

2C is placed against one face of each upright. There are no square 2D pieces on the opposite face. The round bar contacts the lower upright ends. Gussets sit below the top member beside each upright. The 2F outline/orientation and final bend radius remain review details, rather than pixel-derived manufacturing dimensions.

## Weld and finish treatment

The source shows **5 mm fillet weld callouts**, including the top connection and lower rod connection. Twelve closed triangular fillet representations mark the top, cross-flat and rod connection regions in the same galvanised finish. They illustrate connection intent and nominal leg size; they do not establish a complete weld schedule, throat, weld length, continuity, consumables or WPS. Gusset weld extents need confirmation. Contact and overlap local to these joined components are intentional.

Fabrication, drilling and welding precede hot dip galvanising per the user's instruction. Coating thickness, hole allowance, vent/drain requirements where applicable, and inspection criteria remain unspecified. The model does not simulate zinc growth or certify coating performance.

## Drawing discrepancy requiring resolution

The assembly view gives **430 + 283 = 713 mm** from the bent-flange reference to the rod bottom. View A–A gives **275 mm from cross-hole row to rod centre**, consistent with the rod's 8 mm radius and the 283 mm lower reference.

However, the AEL BOM lists **2A as 50 × 5 × 691 mm**. That cut length does not reconcile with the dimensioned formed shape and its top return. This first review model follows the dimensioned formed assembly, not the conflicting 691 mm cut length. **No 2A manufacturing blank or bend deduction is released.** Resolve its length and bending details before fabrication.

Other review details: 2F cuts/position, complete weld extents, actual inside bend radius, coating allowance, tolerances, and the future hardware/fabric stack. Do not fabricate directly from this review model.

## Validation and reproduction

- Native FreeCAD script builds 21 individually valid closed solids: nine fabricated stock pieces and 12 representative weld solids.
- Direct small-cylinder probes confirm the Ø12 holes and top slots are actual through apertures.
- Browser checks verify component counts, unit scale, complete 1,090 mm width and finish metadata.
- The capture script checks each emitted mesh for positive volume, no degenerate triangles, no open edges and no non-manifold edges.
- Five fixed views, four orbit views, clay and normal diagnostics, and the shell/deck context are captured using Three.js r170 / Chromium WebGL. No generative image supplies geometry or texture.
- GLB is reopened to verify its header and 21 mesh identities; it contains the standalone Hold Down Bar, with the context hidden at export.

See [native checks](cad/native-checks.json) and [browser/export/topology checks](geometry-checks.json). These establish review geometry, not weld strength, coating compliance or manufacturing suitability.

```sh
# Native CAD: distro Python with FreeCAD installed
/usr/bin/python3 assets/lms-1000-octacore/cad/build_hold_down.py
# Three.js captures: Python Playwright and Chromium
python assets/lms-1000-octacore/capture.py
# Interactive local review from repository root
python -m http.server 3000 --bind 0.0.0.0
# /assets/lms-1000-octacore/
```

Shared Three.js vendor code and its license are reused from the existing DDFR asset. The reference-reading, geometry, camera, material, lighting and validation skills guide the build. Fixed-view checks cover this static part review; loaded behaviour and a complete Octacore seal assembly are outside this first step.

## Part and joint labels — 4 December 2026

The default render now names 2A, 2B, 2C, 2E and 2F using the drawing references and stock sizes. Arrow leaders are rendered in the browser and included in Save PNG. Part Names, Weld Joints and Future Interfaces are separate selectable annotation modes; Hide Labels restores an unobstructed view. Labels follow the camera, while the GLB retains only named manufactured/weld meshes.

[Joint register](joint-register.json) and [editable CSV](Joint-Register.csv) contain 20 product-scoped IDs. The images shorten these to JT01–JT20; their full IDs are **LMS-1000-JT01** through **LMS-1000-JT20**, so they cannot be confused with Mekseal joints. Component suffixes .1/.2 identify the uprights at local Z −440/+440 mm. The four gussets are numbered from negative to positive Z.

| Reference | Connection |
| --- | --- |
| JT01 / JT02 | Each 2A upright to top flat 2E |
| JT03 / JT04 | Each 2A upright to centre flat 2C |
| JT05 / JT06 | Each 2A upright to round bar 2B |
| JT07–JT10 | Four gusset corner connections; each includes gusset-to-upright and gusset-to-top-flat interfaces |
| JT11–JT15 | Five future top mounting stations, increasing local Z |
| JT16–JT20 | Five future centre-flat seal-attachment stations, increasing local Z |

The last ten are interfaces reserved for later hardware/fabric, not newly installed bolts. Joint naming does not approve a weld schedule or hardware selection. Gusset corner IDs deliberately group their two weld interfaces; these can receive sub-identifiers when the detailed weld schedule is developed.
