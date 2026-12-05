# Mekseal 1000 — primary seal cut section

![Primary section](Mekseal-1000-Primary-Section.png)

[Full P14 Double Pusher Bar](P14-Complete-Double-Pusher.png) · [Scissor close-up](Scissor-Assembly-Detail.png) · [Front section](Section-Front.png) · [Fabric intact](Primary-Fabric-Intact.png) · [GLB](Mekseal-1000-Primary-Section.glb) · [Interactive viewer](index.html)

[Detailed engineering design record](../../docs/mekseal-1000-design-learnings.md) — consolidated decisions, calculations, research, superseded assumptions and open reviews.

## Installed excerpt

This is a section of the **three-scissors-per-shoe Mekseal 1000**, showing **one middle scissor station**, not a new one-scissor product. The main-design P01 shoe geometry is retained. Secondary seals, wipers, compression sheets and secondary gasket tape are absent.

| Part | Displayed section |
| --- | --- |
| P01 Shoe Plate | One cropped shell-conforming main-design plate, original 45° folds and upper countersunk forms; bottom row removed |
| P02 Continuous Primary Barrier | Rear portion shown; front portion removed in default cut-away view |
| P03 Shoe Clamp | Four intersecting clamp sections; legs face the fabric |
| P04 Rim Clamp | Three separate two-bolt rim clamping channels; legs face the fabric |
| P07 Shoe Bracket | One |
| P08 Rim Bracket | One, restored to the outer rim extension: top +100 mm, mounting row +70 mm |
| P09 Shoe Scissor | One, accepted reversed channel facing retained |
| P10 Rim Scissors | One pair in the same scissor station |
| P14 Double Pusher Bar | One complete part, including both arms and end tabs; exempt from section cropping |
| P16 Pusher Plate | One adjacent between-station plate; mounting slots share P08’s +70 mm reference |

JT hardware comes from the existing TankLab factories: JT05 and JT06 now use headless 10 × 130 mm overall pins, each with two oversized washers and two cotters, one washer/cotter outside each bracket end. JT07 now has the user-specified threaded-end retention and washer counts, with provisional dimensions recorded below. Specified bolts retain two washers and a hex nut. Only hardware intersecting the section is included. JT16/JT17 and unspecified connectors remain deferred.

## Coordinate and cutting contract

- Metres, +Y up, +X inward toward the tank centre. Shell on the left, roof decks on the right.
- The original radial frame is rotated 180° about Y and translated. All manufactured part scales remain `(1,1,1)`; no negative scale or resizing.
- Roof context and most primary parts retain the 825 mm section width. The complete P14 is uncut; P01 and the curved shell extend from Z = −480 mm to +950 mm behind both pusher ends.
- A 287.5 mm tangential excerpt offset includes both the middle scissor and its adjacent P16. The missing two stations lie outside this excerpt; they are not moved to the centre.
- The front primary fabric is cut at Z = +100 mm. The viewer can restore its full width within the excerpt.
- `clip-solid.js` clips triangle polygons and caps closed intersection loops. Cuts are actual geometry, preserved in the exported GLB, rather than renderer-only clipping planes.
- The inward 50 × 50 × 6 mm angle, 100 mm rim upstand, 25 mm angle lap and lower deck top 20 mm above the rim bottom are retained from the bare asset.

## Materials

All Mekseal rigid parts, clamps, pins, washers, nuts and bolts use a brushed stainless-steel rendering material (metalness 1, base roughness 0.34), with directional grain and neutral studio reflections. P01 uses a smooth, untextured steel finish with analytic cylindrical web normals, so its surface has no alternating texture/tessellation columns. Other rigid meshes retain the brushed finish. Grain affects colour, roughness and fine bump, without displacing the geometry. The continuous primary seal remains black non-metallic fabric. This is a visual finish change, not a change to the specified manufacturing materials or geometry.

## Current JT07 bearings and shoe position

The supplied **TP 6200.xls**, sheet TP200, certificate **S1180/18**, drawing **PD 7095**, specifies **30 mm OD × 10 mm bore × 9 mm inner/outer ring width**. The certificate symbol reads TP 200. Two annular envelope meshes are installed at JT07, one outside each P09 flange and inside the corresponding P10 member; six per complete three-station shoe. Internal ball/race details were not supplied and are not invented. See `jt07-bearing-spec.json`.

The current model now applies the accepted decimal JT07 solution at its existing **280 mm** example gap. P09 has its actual crossing bore at **249.9 mm from straight top**; both P10 members have their actual crossing bore at **253.1 mm from top**, replacing the old midpoint hole. P08 and its rim-end pivot remain fixed; shoe elevation is solved, not locked. The rounded whole-mm proposal is not substituted without acceptance of its increased theoretical variation.

The nominal clear span between the paired P10 members is now **110 mm**, matching the **outside width of the single P08 Rim Bracket** they straddle at JT06. P08's internal clear width is separately 106 mm in the 2 mm sheet model. The previous 114 mm P10 inside span came from an unsupported 2 mm stand-off on each P08 outer face; that model allowance is removed.

The corrected JT07 chain is **90 mm P09 + 9 mm bearing + 9 mm bearing + 1 mm washer + 1 mm washer = 110 mm**. There are **four washers total, two per end**: one internal 1 mm washer between each bearing and P10, plus one external washer under the head/nut. Washer OD 20 mm and bore 10.5 mm remain review envelopes; the certified inner-race seating face is not dimensioned. Neither scissor lengths nor the planar JT07 pattern change.

P10 pin-grip span between its outer web faces is **114 mm**, including two 2 mm webs. The outward channel-return tips lie outside that grip envelope. With two provisional 2.5 mm external washers and a 10 mm lock nut, the stack is **129 mm**. The **140 mm review pin** leaves 11 mm projection. The review M10 × 1.5 thread now runs from 115 to 140 mm (25 mm), beyond the bearing seat ending at 113.5 mm and beginning inside the far P10 hole (114.5–116.5 mm). Actual shaft fit, thread/nut dimensions and running clearances remain unconfirmed. JT06 hardware grip follows the reduced 114 mm outer span while retaining its specified pin/washer/cotter set.

JT07 has no cotter. JT05 and JT06 have headless pins with a washer and cotter at each end.

Use **JT07 · Two Bearings and Pin** in the parts menu for an unobstructed stack inspection. `JT07-Two-Bearings.png` records that view. The full assembly remains primary-only. Geometry and GLB checks do not certify loads, bearing reactions, fits or axial retention.

## Previous pose notes (superseded by solved JT07 pose)

### Approved motion-study elevation basis

**JT07 analysis completed:** the user accepted ±1 mm theoretical shoe-height variation. The fixed-hole solution is P09 **249.9 mm from its straight top**, P10 **253.1 mm from its top**, replacing the old crossing locations. A 25,001-position 100–350 mm sweep predicts −0.981 to +0.964 mm error under the stated toe-contact assumption. See [the linkage study](linkage-study/README.md), [dimensional PDF](linkage-study/JT07_Linkage_Analysis.pdf) and [editable workbook](linkage-study/JT07_Hole_Proposal.xlsx). These analytical parameters now drive the current model; the open-joint descriptions below document the preceding pose only.

The user approved **100 mm from the rim-angle top flat to the shoe top**. This supersedes the previous shoe-top review target for the next linkage solution. Parameters are recorded in `motion-study-basis.json`; they now drive the rendered assembly through `linkage-study/jt07-linkage.js`.

For the example tank, measured from the rim-plate bottom: plate top 1000 mm, angle top 1025 mm, liquid 200 mm, shoe top **1125 mm**. A shoe bottom at 100 mm provides 100 mm immersion, giving a **1025 mm finished vertical envelope**, without extra immersion margin. Above-liquid extension is 925 mm. Developed blank height must account for folds separately. With the plate top 100 mm above the upper deck, the approved shoe-top target is **+225 mm relative to the upper deck** (the current render remains approximately +262.678 mm).

The tank-specific lower shoe extension changes with liquid level; scissor mounting datums remain roof-relative. The upper extension criterion must still be checked for each tank: changing the bottom alone cannot correct an insufficient top elevation above liquid. Different lower extensions also require load/contact/stability checks. Secondary seals provide rain protection by user instruction; reserve their envelope without adding a secondary seal to this primary-only asset.

The next study uses 100–350 mm rim space, nominal 200 mm, and one fixed JT07 hole pattern. Zero vertical drift is the design target; an acceptance tolerance has not been specified. Neither the new elevation basis nor current static mesh establishes a connected, constant-height mechanism.

P08 remains fixed on the rim extension: top **+100 mm**, mounting row **+70 mm**, JT06 pivot **+20 mm**. P14 and its bracket-side hardware retain their previous placement.

The latest user correction raises the shoe **50 mm** from the preceding lowered position. The shoe top is now approximately **+262.678 mm**. The main fabric attaches to the rim at **+125 mm**, spans to the shoe at **+175 mm**, and retains its 40 mm shoe-side clamping return with bolt line at **+195 mm**. The fabric developed section width is approximately **422.7 mm** (including the rim flat and shoe-side return), with a smooth downward curve, with 75 mm sag relative to the line joining the attachments. The 50 mm rise and 75 mm sag are explicit review settings for the requested slightly raised shoe and looser sheet.

**JT07 remains unresolved.** P10 is seated at the fixed JT06 pivot, keeping its original 130 mm end-to-centre bore spacing. Its crossing bore does not meet the shoe-side P09 crossing bore. The orange dashed measurement guide shows the current approximately **108.1 mm** JT07 gap. This is an assembly review state. The exported GLB carries this status; the viewer guide is not a physical part.

## Source and review limits

`tanklab-provenance.json` records the source commit and original file hashes. `tanklab/` is a versioned snapshot of the existing reviewed part factories. Its source adaptation appends an exported single-bay entry point to `primary-seal.js`. The asset adapter then lowers the connected module rigidly to match the level-barrier correction; manufactured geometry, relative pivot positions and fastener sets remain unchanged. The secondary module is a transitive import of the source factory but is never instantiated in this asset.

The reference drawing is used for part identities and the primary-only hanging arrangement. The latest explicit user correction controls P08: it is bolted to the rim extension as before. The drawing is marked not to scale; its appearance is not treated as authority to lower that bracket. P04 channel bend radius, 12 mm clearance holes and accessory details remain review values. No new elevation, immersion, strength or spring-load validation is asserted. The shell now follows the same 15 m tank radius as the shoe. The shell and shoe extend from Z = −480 mm to +950 mm to cover the full P14 footprint; the cropped roof context retains its 825 mm width. P14 pushes against the shoe supported by the tank shell. Existing source contact allowances and provisional spring deflection are retained. Full-tank clamp end closure remains unresolved in TankLab.

## Verification

Run from the repository root:

```sh
python assets/mekseal-1000-section/capture.py
```

Requires Chromium and Python Playwright. The script uses real Three.js r170/WebGL in headless Chromium, checks geometry/material/state invariants, including real crossing/bearing bore raycasts, captures fixed section/detail views and single-sided clay/normal diagnostics, then exports and reopens the GLB bytes. `assembly-checks.json` contains named-part bounds and results. Passing these checks confirms the requested bracket position, solved crossing axes, two certified bearing envelopes and the explicitly unresolved axial seating. It does not certify a connected mechanism or manufacturing readiness.

## Interactive Three.js viewer

The viewer supports perspective orbit, zoom and pan; named-part isolation; full P14 inspection; shell and fabric visibility; review-guide control; and PNG/GLB downloads. Its private Site is published from a separate Sites checkout; the TankLab application is not changed. Neutral studio reflection cards and perspective viewing show the conductor finish on planar as well as curved surfaces.

[Open the private interactive viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/)

Deployment succeeded. The managed preview relay was unavailable, so hosted browser QA was not completed; model geometry and renders were checked in headless Chromium.

## Latest shoe and P16 corrections

- P01 bottom-row bolt holes and pressed forms are removed from the generated geometry, not covered with disks. Upper mounting/fabric holes and the folded edges remain. The source factory now accepts `includeBottomHoles`; this asset passes `false`, while its default remains compatible with the source model.
- P16 mounting slots and JT13 bolts are at +70 mm, matching P08’s mounting row. This raises P16 by 142.322 mm from the prior asset pose. The part’s manufactured geometry, slot spacing and hardware grip are retained.
- P01 has a smooth steel material without colour/roughness/bump maps. Near-radial web normals are smoothed analytically; fold and countersink normals remain distinct.

## Two-bolt rim clamping channels

P04 replaces the continuous rim-angle bolting flat with three independent channels across the cropped section. Each channel spans two upward JT02 M10 × 50 bolts, each with two standard washers and a hex nut. Channel reference proportions are 250 mm long, 40 mm web, 10 mm returns and 1.6 mm sheet, matching the 60 mm developed-width channel reference. Its two holes are 150 mm apart and use 12 mm review clearance. Channel centres are Z = −275, 0, +275 mm; all six bolts remain supported by the 825 mm rim angle.

The channel legs bear on the primary fabric at Y = 126 mm. The web top is at 136 mm; measured hardware grip is 17 mm, retaining the 50 mm bolt length. The rim angle has six matching actual apertures. The fabric seating strip is flattened over the local angle while its free span and shoe attachment retain their existing curve. Tests check both the channel apertures and fabric contact with raycasts. The new layout describes this section only, not full-tank bolt or clamp quantities.

[Inspect the rim channels](Rim-Clamping-Channels.png).

## Bearing function assessment

`bearing-function-review.json` records the dimensional certificate facts, the approximately 66.5° relative arm travel predicted by the planar model and the outstanding functional mounting questions. The present mesh does not define which scissor member locates each bearing ring or a positive outer-ring seat/rolling track. Nominal closure with 1 mm washers is not proof of a working bearing joint. The internal washer OD is not approved from the certificate. Bearing type, ring seats, seal clearance, shaft fit and axial clamping must be resolved before release; no alternative bearing is installed.

## JT06 double-ended retention

Per the latest user instruction, JT06 is a **headless 10 × 130 mm overall pin**, with **one oversized washer and one cotter pin at each end**. There is no pin head, nut or axial tightening at JT06. JT07 is unaffected; JT05 now also uses the headless double-cotter arrangement described below. The selected P08 hole pair and scissor pivot axes are retained.

The nominal web grip is 114 mm and the two review washers are 2.5 mm each, giving a 119 mm stack centred on the pin. Review cross holes are Ø3.2 mm at 4 and 126 mm from the pin end. Model cotter wire envelopes leave approximately 0.9 mm clearance per side, or 1.8 mm total nominal axial play. These are illustrative geometric values, not specified manufacturing tolerance or proven endplay under load. Final pin fit, cross-hole ligament/strength, cotter specification and moving clearances remain to be checked. Cotters retain against axial withdrawal; they do not clamp the scissors against P08.

`cad/build_jt06_pin.py` generates a true two-hole native solid, a STEP exchange and the browser mesh. `cad/jt06-pin-validation.json` records validity, real through-hole probes and STEP reopen checks. Use **JT06 · Double Cotter Pin** in the viewer; `JT06-Double-Cotters.png` shows the isolated assembly.

## JT05 headless shoe-pivot retention

The user also specifies a headless pin and cotters outside both sides of P07 at JT05. The shared native **10 × 130 mm overall** pin is reused without changing its diameter, two real cross-holes or scissor pivot axes. JT05 has **one oversized washer and one cotter outside each bracket side**, two washers and two cotters total. There is no pin head, nut or axial tightening. JT06/JT07 retain their existing arrangements.

P07 outer width is **110 mm**, so the two provisional 2.5 mm external washers give a 115 mm stack. The existing review holes at 4/126 mm and cotter wire envelope leave about **2.9 mm nominal clearance each side** (5.8 mm total). These are review dimensions, not specified operating endplay or a strength validation. Final cross-hole location, cotter size, shaft fit and endplay need confirmation.

The pin-body source is `cad/build_jt06_pin.py` / `jt06-pin-solid.js`: JT05 and JT06 now share the same native pin geometry but have independent grips, labels and washer positions. `createDoubleCotterPivotPin` in `jt06-double-cotter-pin.js` constructs each stack. P07's model internal clear width is 106 mm; P09's outer width is 90 mm, leaving **8 mm internal lateral space per side**. This pre-existing centring clearance is preserved without adding unspecified internal spacers.

Select **JT05 · Shoe Pivot Double Cotter Pin** for isolated inspection. Geometry checks include true transverse pin apertures, washers outside P07, positive retainer clearance and preserved JT05 pivot alignment; the GLB retains both cotters.

## Pending design reviews in the viewer

`pending-reviews.js` is the visible review register: 14 active items in four groups, plus JT16/JT17 separately labelled as deferred by user request. The sidebar jump link opens this section and each active item can open an existing part or assembly view. The register distinguishes confirmed geometry from unresolved fits, bearing function, manufacturing values and physical validation; the historical 108 mm open JT07 pose is not treated as a current issue.

Keep this list aligned with the current specifications and remove or revise an item when it is resolved. It is a design-review list, not a fabrication approval or a user-editable task tracker. Local UI checks cover item counts, group expansion, inspection controls, independent sidebar scroll and mobile overflow; no model geometry is changed by this UI update.

## Rim-section fit drawing

[Outer rim / inward angle / liquid-level sketch](drawings/Mekseal-1000-Outer-Rim-Section-Dimensions.pdf) records the existing rendered dimensions and the agreed 1000 mm example on separate sheets. The 159.44 mm plate-height discrepancy remains explicit. Both sheets use a 200 mm liquid reference above their own plate bottom; this is a design reference, not a currently rendered fluid surface.
