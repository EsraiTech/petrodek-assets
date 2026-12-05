# Petrodek LMS-1000 Octacore — First Assembly

[Interactive viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/assets/lms-1000-octacore/assembly/) · [Back/head-side render](Octacore-First-Assembly.png) · [Front/nut-side render](Front-Nuts.png) · [Side stack](JT24-Side-Stack.png) · [Native CAD](cad/Octacore-First-Assembly.FCStd) · [GLB](Octacore-First-Assembly.glb)

## Approved assembly step

Item 1, the 2 mm rubber Seal Casing, is installed behind Item 2 Hold Down Bar. Its top edge is level with the top edge of 2C. The casing has three Ø11 mm punched holes at 220 mm pitch, 25 mm from the top edge to the hole centres. One 650 × 40 × 3 mm bolting flat is placed over the casing and secured through the existing three holes in 2C. Three fully threaded M10 × 45 hex bolts each carry two washers and one hex nut. The user confirmed that the bolt heads are on the casing/flat, deck-facing back side. Nuts are on the shell-facing front side.

The approved 33-mesh Item 2 geometry, including its weld faces, is imported unchanged from `../hold-down-solids.js`. This assembly uses the same local frame: +X toward the tank centre/deck, +Y up and +Z tangential. Units are millimetres in native CAD and metres in Three.js. No secondary seal, foam block, 5 mm bolting flat or further casing closure is installed in this stage.

## Shared mounting datums

All values below use the Item 2 local frame before any tank-level placement:

| Datum | Value |
| --- | --- |
| 2C top / casing top | Y = −405 mm |
| Existing hole row | Y = −430 mm, 25 mm below casing top |
| Three bolt axes | Z = −220, 0, +220 mm |
| 2C stock | X = −5 to 0 mm |
| Casing at attachment | X = 0 to +2 mm |
| 3 mm bolting flat | X = +2 to +5 mm |
| Flat top / bottom | Y = −410 / −450 mm |
| Flat tangential ends | Z = −325 / +325 mm |
| Punched casing holes | Ø11 mm, 220 mm pitch, centres 25 mm below top edge |
| Bolting-flat holes | Ø12 mm, concentric with casing and existing 2C holes |

The hole pitch is 220 mm. Bolting-flat end margins remain 105 mm. Centring the 40 mm flat on the existing row puts its top 5 mm below the casing and 2C top; this is the result of the shared hole datum, not a change to the flat.

## Fastening stack and joint identities

[Joint register](joint-register.json) adds **LMS-1000-JT23**, **JT24** and **JT25** at the negative, central and positive tangential stations. Existing JT01–JT22 identities are preserved. Each new joint uses the same fastening set.

From the deck/back side toward the shell/front side:

**Hex head → washer → 3 mm flat → 2 mm casing → 5 mm 2C → washer → hex nut.**

Two washers total are installed per bolt, one under the head and one under the nut. Standard review dimensions are used: M10 coarse pitch 1.5 mm, hex head 17 mm across flats × 6.4 mm high, nut 17 mm across flats × 8 mm high, and washers 10.5 mm ID × 20 mm OD × 2 mm thick. These standard component selections are recorded as review assumptions rather than additional user-specified dimensions. Hardware has the previously approved post-fabrication hot dip galvanised finish; coating thickness is not modelled.

The 45 mm bolt dimension is measured under the head, X = −38 to +7 mm. The head-side washer spans X = 5–7 mm; nut-side washer spans −7 to −5 mm and nut −15 to −7 mm. This leaves **23 mm projection beyond the nut**. The specified bolt is retained without shortening or adding washers.

Native CAD represents the threaded shank at its nominal 10 mm major diameter and the nut at its nominal thread envelope. The render uses a continuous helical external thread surface with 1.5 mm pitch over the 45 mm shank. Internal nut threads and helical runout are simplified. These are assembly review components, not manufacturing thread definitions.

## Casing routing at this stage

The original 1,200 × 3,000 × 2 mm sheet dimensions are retained as developed width, tangential length and normal thickness. It hangs from the attachment row before any foam wrap is defined. The lower Ø16 bar projects 5.5 mm behind the 2A/2C attachment plane. A slight 6 mm deckward drape below the attachment lets the flexible sheet clear that bar, rather than intersect it. The neutral axis remains 1,200 mm long; the smooth transition slightly reduces the vertical projection to 1,199.273 mm. The casing top remains exactly Y = −405 mm. This routing is a presentation clearance assumption, not an approved final wrapping or seam arrangement.

## Validation and reproduction

`cad/build_assembly.py` loads the approved native Hold Down Bar and creates the casing, flat and hardware in millimetres. It exports the new triangulated parts to `assembly-solids.js`, the three joint records and [native checks](cad/native-checks.json). Checks cover valid single solids, top-edge alignment, developed sheet length, flat dimensions, shared hole datums, hardware count/orientation and no new solid clashes. The original Hold Down Bar is not rebuilt or edited.

`capture.py` runs actual Chromium/WebGL Three.js captures for back, front, central bolt, side-stack and exploded views. It verifies positive closed manifold new meshes, hardware counts, preserved 33 Hold Down Bar meshes, GLB export and metadata, and mobile controls. Evidence is retained in [geometry-checks.json](geometry-checks.json). The exploded view offsets parts only for inspection; assembled views and downloaded default GLB use the contact datums above. Exporting from an exploded view intentionally exports the currently displayed exploded arrangement.
