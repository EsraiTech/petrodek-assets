# Petrodek LMS-1000 Octacore — Item 2 Hold Down Bar

![Current user-corrected assembly with part names](Item-2-Part-Names-Rev04.png)

[Part Names — Rev04](Item-2-Part-Names-Rev04.png) · [Joint Names](Item-2-Joint-Names.png) · [Joint Register CSV](Joint-Register.csv) · [Interactive Three.js Model](index.html) · [Elevation](Item-2-Elevation.png) · [End View A–A](Item-2-End-View-AA.png) · [Top Joint](Item-2-Top-Joint.png) · [JT01 Weld](JT01-Flush-Fillet-150.png) · [JT02 Weld](JT02-Flush-Fillet-150.png) · [Rod Joint](Item-2-Rod-Joint.png) · [Existing Shell and Deck](Item-2-Shell-Deck-Context.png) · [GLB](LMS-1000-Item-2-Hold-Down.glb) · [Native FreeCAD Assembly](cad/LMS-1000-Item-2-Hold-Down.FCStd)

## Governing design — user correction, 4 December 2026

**The design built here is the governing Octacore item. Explicit user dimensions supersede errors in the AEL GAD.** The drawing remains background reference for unchanged features; its inconsistent dimensions do not override the corrections below.

This is the first component of Petrodek LMS-1000 Octacore Liquid Mounted Foam Seal. Only Item 2 is built. Foam, casing, barriers and secondary seal will be added later. The shell, double-deck plates and inward rim angle retain the approved geometry and can be shown as context. The complete 1,090 mm assembly is not cropped to the 825 mm deck excerpt.

All fabricated hardware is **hot dip galvanised after fabrication**, per the user. The grey appearance approximates galvanised metal; coating thickness and a galvanising standard have not been supplied.

## Current component schedule

| Drawing ID | Qty | Description | Stock dimensions, mm |
| --- | --- | --- | --- |
| 2A | 2 | Bent upright flats | **50 × 5 × 691 cut length** |
| 2B | 1 | Lower round bar | Ø16 × 1,050 |
| 2C | 1 | Centre flat **between** the two 2A flats | **50 × 5 × 830** |
| 2D | 2 | Outward flange flats, **in the same line** as 2C | **50 × 5 × 80** |
| 2E | 1 | Top mounting flat | 75 × 6 × 1,090 |
| 2F | 4 | Corner gussets | Interpreted from 50 × 5 × 50 stock; detail review |

2D is not a pair of square doublers over the end holes. It consists of outward extensions of the centre line. From one end to the other, that line is:

**2D (80) + 2A width (50) + 2C (830) + 2A width (50) + 2D (80) = 1,090 mm.**

The 2A centre spacing remains 880 mm, giving 830 mm between their inside edges. 2C terminates at those edges. Each 2D starts at an outside upright edge and extends 80 mm outward. The five pieces share the same radial plane, 5 mm thickness and 50 mm vertical width. There are no stacked square plates.

The centre row retains the three Ø12 mm holes in 2C and two holes through the 2A uprights at 220 mm pitch. No hole is invented in either 2D outward extension. 2E has five 12 × 40 mm overall capsule slots at 220 mm pitch. Their long axes are now tangential, running left to right along the flat, rotated 90° from the original model. The 2A return slots retain their earlier radial orientation. The lower rod remains Ø16 × 1,050 mm. These unchanged details follow the earlier reference/model and remain subject to later user corrections.

## 2A cut length and formed review shape

**691 mm is the confirmed cut length**, not an unresolved drawing error. Each native 2A component carries a `CutLength` property of 691 mm.

The earlier 713 mm formed-height assumption is superseded. The model retains a 75 mm outside top return and 5 mm stock thickness. Until a finite bend radius/deduction is supplied, it uses an ideal sharp-fold, material-area-equivalent profile:

```
vertical extent = 691 − 75 + 5 = 621 mm
profile area = 691 × 5 = 3,455 mm² before holes
```

This reconciles the model with the confirmed blank without stretching the stock. It is an explicit review construction, not a final press-brake bend calculation. Final formed height depends on the bend radius and bend allowance. Those remain to be set; the blank length itself remains 691 mm.

Local Y = 0 is the top of the bent 2A flange / underside of 2E. The flange extends down 5 mm, and 2E extends up 6 mm. The rod touches the upright ends, with centre at local Y = −629 mm and bottom at −637 mm. Including the top flat, the current idealised assembly height is 643 mm. These values derive from the ideal fold and are not independent fabrication dimensions.

The cross-hole row remains at local Y = −430 mm. Its distance to the rod centre is now 199 mm; the old AEL-derived 275 mm value is not imposed. The lower rod and its connection representations move with the shortened upright ends.

## Coordinates, mounting and construction

Native CAD uses mm. Browser/GLB geometry uses metres, converted once. +Y is up, +X points toward the tank centre and +Z is tangential. Part scales stay at unity.

The first 2A upright is at Z = −440 mm and the second at +440 mm. Their inside edges are −415/+415 mm; outside edges are −465/+465 mm. 2C spans −415 to +415 mm. The 2D extensions span −545 to −465 mm and +465 to +545 mm. Their radial extent is X = −5 to 0 mm, matching the upright stock plane.

The context preview seats the underside of the bent 2A flange on the rim-angle top, +125 mm above the upper deck. Thus local Y = 0 is at +130 mm in the viewer. The complete bolt/fabric stack is reserved for later assembly. The context is not rescaled to reproduce a different tank flotation level.

### Confirmed JT01/JT02 top connections

Each joint has **one continuous 150 mm run**, covering **2F + 2A + 2F = 50 + 50 + 50 mm**. This is 150 mm at JT01 and another 150 mm at JT02, 300 mm total. Each is a **5 mm flush fillet**, modelled with two 5 mm legs and a flat diagonal face, rather than a convex bead. This geometric representation does not prescribe a grinding process or a qualified welding procedure.

All four 2F top edges are at local Y = 0, in line with the 2A top and the underside of 2E. The 75 mm-wide 2E flat is shifted **5 mm shellward**: its radial span is now X = −10 to +65 mm. The shell-facing vertical stock surface is X = −5 mm, providing the 5 mm projection to the plate edge for the weld. The fillet occupies X = −10 to −5 mm and Y = −5 to 0 mm, directly beneath 2E. It does not protrude above the plate or overlap the parent stock volume.

JT01 spans Z = −515 to −365 mm, across 2F.1–2A.1–2F.2. JT02 spans +365 to +515 mm, across 2F.3–2A.2–2F.4. These replace the earlier short radial seam representations. Gusset top welds in JT07–JT10 are part of JT01/JT02, not additional runs counted a second time. Gusset-to-upright vertical welds still need separate definition.

The 2E slots move with the plate, from X = 45 to X = 40 mm centreline, keeping their size and tangential pitch. The longer radial 2A slots still overlap them at the two end mounting stations; their orientation has not been changed by implication.

Rod-connection fillets and the coplanar centre-line butt-seam indicators remain as earlier review representations. Butt-weld preparation, section, extents and process remain to be defined.

All weld representations use the same galvanised finish. Drilling, forming and welding precede galvanising. No coating growth, vent/drain provision, process qualification or structural strength is inferred from the visual model.

## Interactive joint review

[Open the private Octacore Three.js viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/). Choose JT01–JT22 under **Inspect a Joint** to centre and enlarge a connection and display its connected parts and review status. Drag to rotate, scroll to zoom, and use the view controls or part selector to return to the whole assembly. The Mekseal viewer remains available at the Site root.

## Part labels and joint identities

Part Names, Weld Joints and Future Interfaces are separate annotation modes. Save PNG includes the selected leader arrows and labels. The GLB contains named component/weld meshes, without the 2D annotation overlay.

Joint references are scoped to Octacore: the render abbreviates the IDs, while the [register](joint-register.json) and [editable CSV](Joint-Register.csv) use **LMS-1000-JTxx**. They do not change Mekseal's JTxx identities.

| References | Connection |
| --- | --- |
| JT01 / JT02 | Each complete 2F–2A–2F top edge to 2E: 5 mm flush fillet, 150 mm run per joint |
| JT03 / JT04 | Each 2A inside edge to the adjoining end of 2C; corrected butt interfaces |
| JT05 / JT06 | Each 2A lower end to round bar 2B |
| JT07–JT10 | Four gusset corner groups, each covering gusset-to-upright and gusset-to-top-flat interfaces |
| JT11–JT15 | Five future top mounting stations, increasing Z |
| JT16–JT20 | Five future centre-row seal-attachment stations, increasing Z |
| JT21 / JT22 | Each 2A outside edge to its 2D outward extension |

The future interfaces identify locations for later hardware/fabric; they are not installed bolts. Additional identifiers JT21/JT22 preserve the earlier numbering while recording the newly clarified 2D connections. The JT01/JT02 nominal geometry and run lengths are user-confirmed. Remaining weld details are not approved merely by naming their joints.

## Verification and reproduction

The native script builds **21 individually valid closed solids**: 11 stock pieces and 10 connection representations. Checks verify the 691 mm blank basis, 830 mm centre flat, two 80 mm outward flats, their 50 × 5 mm sections and common plane, 1,090 mm overall width, Ø16 mm rod and real through apertures. Additional native checks confirm slot orientation, the 5 mm plate shift, all gusset tops meeting the plate underside, each weld’s 150 mm length and 5 mm legs, and zero volumetric intersection between those fillets and the parent stock.

Browser/export checks verify counts, unit scale, six labelled part references, 22 scoped joint IDs and labelled PNG generation. The exported GLB is reopened and all 21 emitted meshes are checked for positive volume, no degenerates and no open/non-manifold edges. Five fixed views, four orbit views, clay and normal diagnostics, and a context view are captured in Chromium using Three.js r170 WebGL.

See [native checks](cad/native-checks.json), [browser/export/topology checks](geometry-checks.json) and [specification](spec.json). These verify the stated geometry and presentation, not manufacturing tolerances, weld strength or coating compliance.

```sh
/usr/bin/python3 assets/lms-1000-octacore/cad/build_hold_down.py
python assets/lms-1000-octacore/capture.py
python -m http.server 3000 --bind 0.0.0.0
# Interactive route: /assets/lms-1000-octacore/
```

Original uploaded drawings are not committed. Shared Three.js vendor code and its license are reused from the existing DDFR asset. Rev02 and prior repository history record earlier interpretations and are superseded by **Rev04** and this user-corrected schedule.
