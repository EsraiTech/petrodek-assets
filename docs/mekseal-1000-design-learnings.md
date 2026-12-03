# Mekseal 1000 and TankLab — Engineering Design Record

**Review snapshot: 3 December 2026.** This record consolidates the design decisions, drawing interpretation, linkage analysis, fabrication questions, bearing research and visual-model lessons developed during the TankLab and Petrodek Assets work. Its source-code baseline is Petrodek Assets commit `156ec58`. It is an engineering handover and review document, not a manufacturing release or a statement of code compliance.

The immediate subject is the **three-scissors-per-shoe Mekseal 1000 primary mechanical shoe seal**. The record also preserves the related secondary-seal and tank-fitting requirements that determine its interfaces. The interactive asset currently shows one middle scissor station, with the primary barrier partly cut away and no secondary seal. Those presentation choices do not change the full product arrangement.

## 1. How to use this record

A dimension can be correctly modelled and still need an engineering decision about fit, strength or tolerance. Throughout this record:

- **User-approved requirement** means a dimension, orientation or arrangement explicitly selected during design discussions.
- **Current model** means the implementation in the source snapshot. It may contain identified review dimensions.
- **Numerically checked** means a stated calculation or geometric test passed under its recorded assumptions.
- **Review proposal** means a working value or arrangement awaiting acceptance or further design.
- **Deferred** means intentionally postponed, rather than accidentally missing.

Use the latest explicit user correction over an earlier sketch or conversation. Use a controlled drawing for dimensions it actually specifies. Do not obtain manufacturing dimensions by measuring pixels in a schematic GAD. Where a drawing conflicts with itself, retain the resolution and identify derived dimensions separately.

The [asset assembly notes](../assets/mekseal-1000-section/README.md), source factories and generated reports remain the detailed implementation evidence. Historical reports retain their original assumptions; this record identifies where a later decision superseded them. Original customer drawings and certificates remain outside the repository.

### Principal decisions at this snapshot

| Subject | Current position | Status |
| --- | --- | --- |
| Product identity | Mekseal 1000, three scissor stations per complete shoe | User requirement |
| Design rim space | 200 mm nominal; check 100–350 mm | User requirement |
| Shoe projection | Target top 100 mm above rim-angle top | User approved |
| Height variation | Accept ±1 mm theoretical variation in the retained planar mechanism | User approved; not an installed tolerance |
| JT07 decimal hole pattern | P09 249.9 mm / P10 253.1 mm from their respective top references | Current analysed pattern |
| Whole-mm alternative | P09 251 mm / P10 254 mm; needs approximately ±1.2 mm theoretical allowance | Unaccepted proposal |
| JT12 toe | Continuous sliding contact is an assumption of the present motion solution | Geometry checked; contact force unresolved |
| JT07 bearings | Two nominal 10 × 30 × 9 mm bearings per station | Certificate envelope; functional mounting unresolved |
| JT07 inner washers | One nominal 1 mm washer beside each bearing | Width-chain result; contact diameter unresolved |
| JT07 retention | Headed threaded-end pin and lock nut; four washers total | Arrangement approved; detailed sizes partly review |
| JT05 / JT06 | Headless 10 × 130 mm overall pin, cotter at each end | User approved arrangement; fits remain open |
| P08 mounting | Outer rim-plate extension, not beside the pontoon | User correction |
| Secondary seal | Shares rim-angle bolts above primary barrier and continuous gasket tape | TankLab interface requirement; absent from this asset |

## 2. Product scope, provenance and naming

Keep the main Mekseal 1000 separate from **Mekseal Lite**, the two-scissors-per-shoe version. Similar-looking plates do not justify transferring dimensions between products. The main shoe has three station locations at 600, 1,750 and 2,900 mm from its left developed edge. The Petrodek cut section represents the middle station, S2; the other stations lie outside the excerpt.

TankLab is the product application at [EsraiTech/tanklab](https://github.com/EsraiTech/tanklab). Petrodek Assets is the dimensioned visual-asset repository at [EsraiTech/petrodek-assets](https://github.com/EsraiTech/petrodek-assets). Its publishing checkout is a third working location with a separate remote and Site identity. Changing a component here does not automatically update or deploy TankLab.

Retain established Pxx part and JTxx connection identifiers. P06 and P15 were explicitly excluded from the part-building exercise; they should not be reassigned to newly invented accessories. Pins, washers and connectors can have descriptive names under their joint without changing the structural part register.

## 3. Units, coordinates and reference surfaces

Drawings and engineering calculations use **millimetres**. Three.js uses **metres**, with one conversion at the integration boundary. All manufactured parts retain unit scale. Do not stretch an arm or introduce a negative scale to make a connection appear closed.

| Frame | Radial direction | Vertical | Other reference |
| --- | --- | --- | --- |
| Petrodek viewer | +X inward, toward tank centre | +Y up | +Z tangential; shell left, deck right |
| Linkage calculation | +X from rim toward shell | +Y up | Rim shell-facing contact plane X = 0; upper deck Y = 0 |
| Original TankLab radial factory | +X toward shell | +Y up | Adapted by a proper Y rotation and translation |

The adapter uses a 180° rotation about Y, radial translation of 14.72 m and a 287.5 mm tangential excerpt offset. The offset preserves the relationship between the middle scissors and the adjacent P16; it is not a manufacturing offset.

The displayed tank uses shell radius 15 m and rim radius 14.72 m, giving a **280 mm example gap**. This is different from the **200 mm design nominal**. The analysis spans 100–350 mm, rather than using only the displayed pose.

### Structural datums in the asset

| Feature | Datum or dimension |
| --- | --- |
| Upper deck top | Y = 0 |
| Outer rim plate | 10 mm thick; top Y = +100 mm |
| Inward rim angle | 50 × 50 × 6 mm |
| Rim-angle top | Y = +125 mm |
| Angle lap | Lower 25 mm against the rim plate; angle extends 25 mm above its top |
| P08 top | Y = +100 mm |
| P08 mounting row / P16 mounting slots | Y = +70 mm |
| Target shoe top | Y = +225 mm, hence 100 mm above angle |
| Upper-to-lower deck top separation | 1,039.44 mm, inherited model context |
| Lower deck top | 20 mm above rim bottom |
| Deck / shell thickness | 8 / 12 mm illustrative context values |

The lower-deck request was interpreted from the **top face** of the plate. With an 8 mm plate, the underside is 12 mm above the rim bottom. Do not silently reinterpret this as a 20 mm underside clearance.

The section was expanded from 550 to 825 mm tangential width by adding 25% of the original width on **each** side: 137.5 mm per side, 50% total. Cross-section dimensions were preserved. Most parts use that excerpt width; the full P14 requires the shell and shoe to extend farther, from Z = −480 to +950 mm. Continuation zigzags indicate a cropped deck, not a welded end closure.

## 4. Part-by-part design learnings

### P01 — Shoe Plate

The shoe is fabricated flat and conforms to the shell when installed. The installed curvature must not be mistaken for a requirement to manufacture a pre-curved plate. Keep developed dimensions, formed vertical envelope and installed cylindrical shape as separate descriptions.

The current main-design reference is a 3,500 × 1,200 mm developed plate with 25 mm top and bottom folds inclined 45° inward. The 8 mm-wide relief slots end at the bend line. Mekseal Lite used a different 2,720 × 900 mm development with 50 mm folds; its slot-depth instruction must not overwrite the main product's bend geometry.

The upper countersunk-hole pitch was corrected from 100 to **75 mm**. The main P07 attachment rows are 175 and 250 mm from the developed top, also giving 75 mm vertical separation. The user's earlier top-hole instruction placed the relevant row centre 20 mm below its bend line; resolve row identities against the selected product drawing rather than applying every historical offset to every row.

All intended holes and pressed/countersunk forms must be real geometry. A dark circular mark is not an aperture, and a raised generic bolt is not a substitute for a countersunk feature. The bottom row of shoe holes was subsequently removed by explicit instruction; upper attachment features and relief slots remain.

The model uses approximately 1.2192 mm sheet as a review conversion associated with the source gauge description. Confirm the actual procurement thickness and gauge standard before issuing fabrication details.

**Surface lesson:** alternating columns and front-face striping were render defects, not plate corrugations. P01 now uses smooth untextured steel and analytic cylindrical web normals. Both front and back must be inspected under neutral light. Changing a material colour cannot repair coincident faces or incorrect normals.

### P02 — Continuous Primary Vapour Barrier

The primary barrier extends over the complete scissor assembly. It is clamped to the shoe and lies **on top of the rim angle**, beneath the appropriate retention stack. It must not disappear inside the angle profile. Its developed width must provide working slack through the full rim-gap range; a tightly stretched rendering is not an acceptable fabric design.

The shoe was raised slightly and the barrier widened to allow it to curve down. This established the visual and mounting intent, not a released fabric development. Final slack must accommodate the selected P08 height row, movement, clamps and any secondary seal without trapping or abrading the fabric.

The default asset removes the front fabric portion at Z = +100 mm to reveal the mechanism. The intact view is available separately. A cut-away is a presentation operation, not an actual termination seam.

### P03 — Shoe Clamp

The clamp holds the continuous seal to the shoe plate. The reference channel has 280 mm length, 40 mm web and 10 mm returns, with 60 mm developed width. Two 15 × 7 mm slots are spaced 150 mm apart. The source specifies 16 GA SS304; confirm gauge-to-thickness for manufacture.

**Orientation is functional:** the channel legs bear on the fabric; the web faces away. Reversing this was an explicit user correction. The initial M5 × 20 carriage-bolt request was followed by a later JT01 hardware specification of M5 × 30; use the current joint record, not the earlier isolated length. Standard bolt sets include two washers and a hex nut unless the joint-specific arrangement says otherwise.

### P04 — Primary rim clamping channels

The primary-only section uses individual channels spanning two bolts each, replacing the earlier bolting flat. The current excerpt has three channels. Working model dimensions are 250 mm length, 40 mm web, 10 mm returns and 1.6 mm thickness, with two Ø12 mm holes at 150 mm pitch. These are review geometry, not a released full-tank clamp schedule.

Legs face the fabric. Keep this primary clamp decision separate from the **secondary compression-sheet bolting flat**. When both seals share bolts, resolve the combined stack and omit duplicated standalone clamps rather than installing two conflicting retention arrangements in the same space.

### P07 — Shoe Bracket

The drawing contained conflicting 160 mm and 150 mm overall lengths and a 157.5 mm dimension chain. The user selected **160 mm overall**. Retaining the 42.5 mm top offset and 75 mm hole pitch gives centres at 42.5 and 117.5 mm, leaving a derived 42.5 mm lower offset. The model comprises a 110 mm body and 50 mm flange portion.

At JT05 the bracket's current 106 mm internal width surrounds a 90 mm P09 channel, leaving **8 mm each side**. This is an unresolved centring condition, not permission to invent washers or spacers. External cotters retain the pin; they do not automatically centre the channel inside the bracket.

### P08 — Rim Bracket

P08 mounts on the **outer rim extension**. Moving it beside the pontoon changes the mechanism datum and contradicts the corrected assembly. The current mount row is +70 mm above the deck, with bracket top +100 mm. No unapproved radial stand-off is included.

The dimensioned review drawing records 290 mm total length, made up of 60 mm upper tab, 130 mm flange region and 100 mm lower tab; 110 mm outer body width; 90 mm tabs; and 50 mm flanges. Upper mounting holes are Ø12 mm at 30 mm below the top, with 50 mm pitch derived from the tab edge offsets. Three pivot rows lie 20, 40 and 60 mm below the flange top.

The original pivot-hole callout is Ø10 mm; the assembly uses Ø10.5 mm as a **review allowance**, not a released fit. Model sheet thickness is 2 mm while the source uses a gauge designation. Keep that distinction visible.

The lower pressed seat is located 60 mm below the lower shoulder, equivalent to 250 mm from the top and 40 mm from the bottom. Its source geometry includes Ø41 mm base, Ø27 mm flat, 11 × 11 mm square and 7 mm rise. The 210 × 290 mm cut blank remains a reference until bend allowance, bend radius, material and tolerances are settled.

See the [P08 dimensional drawing notes](../drawings/p08-rim-bracket/README.md) and [A3 PDF](../drawings/p08-rim-bracket/P08_Rim_Bracket_Dimensional_Rev01.pdf). Black dimensions represent source dimensions; blue `[M]` dimensions identify model/review information. The source name “Rim Hanger” maps to TankLab's P08 Rim Bracket.

### P09 — Shoe Scissor

P09 has a 500 mm straight portion and a 50 mm developed 90° toe, a 90 mm channel web and 30 mm returns. The reference developed blank is 550 × 150 mm. The 2 mm model thickness remains a review interpretation of the gauge description.

The channel-facing correction is a half-turn about the part's longitudinal axis, **not an end-for-end inversion**. The curved toe stays at the bottom. The end pivot is 15 mm from the straight top; its transverse centre is 15 mm from the flange free edge. The current JT07 crossing location is described in Section 7.

Only the curved toe, not the whole channel body, is intended to contact the rim plane in the current kinematic model. Its actual radius, surface and wear detail are motion-defining dimensions.

### P10 — Paired Rim Scissors

The station uses two P10 members, 300 mm long, 40 mm wide with 10 mm returns; developed width is 60 mm. End pivot is 20 mm from the top. The earlier central crossing hole at 150 mm is **replaced** by the analysed JT07 hole at 253.1 mm, rather than retained as an extra unapproved hole.

The pair straddles the **outside** of P08 at JT06. This seating relationship governs the 110 mm internal span at JT07 and corrected an earlier unsupported stand-off assumption.

### P14 — Double Pusher Bar

The finished formed part is required, not merely the flat development. Its 1,100 mm development comprises a 100 mm central portion, two 450 mm arms and two 50 mm tabs, with 100 mm strip width. The current 1.6 mm thickness and free 45° form are review geometry.

Both arms and end tabs must be shown completely. The shell and shoe context were extended so the left arm no longer terminates in empty space. Contact with the intended mating surface must be visible and numerically inspectable. The source seat remains fixed relative to P08; lowering a selected scissor pivot row does not translate the P14 body automatically.

The displayed shape does not establish spring rate, operating force, stress or fatigue life. Free-form and loaded shapes require a material and load model.

### P16 — Pusher Plate

The reference development is 600 × 170 mm: 50 mm mounting flange, 500 mm body and 50 mm curl. Working free angle is 50°. Two 40 × 12 mm mounting slots use 100 mm pitch. Its mounting slots share the +70 mm reference used by P08.

P16 remains at the adjacent **between-station** location. Moving it onto the scissors solely to fit a camera would misrepresent the design. Its contact force and loaded geometry remain to be established.

## 5. Connection register and hardware rules

| Joint | Function / connected items | Current treatment |
| --- | --- | --- |
| JT01 | P03 / primary fabric / P01 | Current M5 × 30 carriage-bolt set; clamp legs face fabric |
| JT02 | Primary rim mounting; common secondary interface | Upward M10 × 50 bolts; resolve combined stack |
| JT03 / JT04 | P07 to P01 | M10 × 30 sets in current register |
| JT05 | P07 to P09 | Headless 10 × 130 overall pin; two external washer/cotter sets |
| JT06 | P08 to paired P10 | Headless 10 × 130 overall pin; two external washer/cotter sets |
| JT07 | P09 / paired P10 crossing | Two bearings, four washers, headed threaded-end pin, lock nut |
| JT08 | P08 to rim extension | M10 × 45 sets |
| JT09 | P14 to P08 | M10 × 30 set |
| JT10 / JT11 | P14 end contacts with shoe | Contact interfaces; no invented fasteners |
| JT12 | P09 curved toe to rim plate | Sliding contact assumed by motion analysis |
| JT13 | P16 to rim | M10 × 45 sets |
| JT14 / JT15 | P16 contact interfaces with shoe | Contact interfaces |
| JT16 | Adjacent shoe lap | Deferred |
| JT17 | Primary barrier closure | Deferred |
| JT18 | Rim angle to rim plate | Weld interface; detail remains project-specific |
| JT19 | Rim plate to deck | Weld interface |
| JT20 | Shoe to shell | Sliding contact |

A blank fastener entry at an interface can be intentional. Do not populate all joints with bolts. The original generic clevis-pin set—cotter and two oversized washers—has been superseded at the explicitly redesigned joints. Standard hex and carriage bolts generally have two standard washers and a hex nut. JT05/JT06 and JT07 now have their own retention rules.

## 6. Why the original JT07 opening mattered

After correcting shoe elevation, the old retained hole pattern left the crossing approximately **108.1 mm open**. It was not a rendering refresh problem or a gap to hide by extending a pin diagonally. The fixed distances and required installed pose did not close simultaneously.

The earlier P09 crossing pitch was approximately 286.17 mm from its assembly-generated review geometry, while the retained P10 end-to-crossing pitch was 130 mm. The narrow-gap reach condition failed under that arrangement. This identified a geometry problem requiring analysis, rather than permission to resize manufactured arms.

The revised study retained part lengths, end pivots and the P09 toe-contact principle. It solved new crossing-hole positions over the entire required gap range. This was preferable to choosing a visually convenient crossing at one pose and discovering later that it jams or changes shoe height elsewhere.

## 7. JT07 linkage analysis and accepted theoretical result

### Design envelope and assumptions

Nominal rim space is 200 mm. The stated movement allowance covers 100 mm below nominal and up to 150 mm above nominal, giving **100–350 mm**. The shoe targets 100 mm top projection above the rim angle. The user accepted ±1 mm theoretical shoe-height variation in the existing mechanism.

The planar model assumes rigid members, specified pivot axes, the selected solution branch and continuous JT12 toe contact. It excludes pin clearance, elastic deflection, friction, wear, bearing seating error, spring-force changes and unequal gaps between stations. Shoe elevation is solved, not held constant by animation.

### Equation contract

Let A be JT05, C be JT06 and X be JT07. All values below are mm. Let θ be P09's angle from vertical. In this model:

```
A_x = gap − 33.7192
C = (30, 20)
L = 500 − 15 = 485
R = 50 / (π/2) = 31.830989
r = R + 1 = 32.830989
K = R + 1 − 15 = 17.830989
```

The radius interpretation uses a 50 mm developed quarter-circle and a 2 mm sheet, and remains a review basis for the contact profile. The retained 0.5 mm shell graphical allowance and original bracket offsets are explicitly carried in the study; they must be reconciled with production datums.

Toe contact determines θ:

```
L sin θ − K cos θ = gap − 33.7192 − r
```

For fixed manufactured pitches a = A–X and b = C–X:

```
X_x = A_x − a sin θ
X_y = C_y − sqrt(b² − (X_x − C_x)²)
A_y = X_y + a cos θ
```

The selected square-root branch puts the crossing below C. The target A_y is 19.822330 mm, derived from the shoe folds and bracket relationship; the corresponding target shoe top is +225 mm above the deck.

### Current hole proposal and numerical check

| Member | JT07 centre from top | End pivot to crossing |
| --- | --- | --- |
| P09 | 249.9 mm from **straight** top | 234.9 mm from JT05 |
| P10, both members | 253.1 mm from top | 233.1 mm from JT06 |

P09 retains its 15 mm end offset and P10 its 20 mm offset. P09's crossing remains on the same transverse line as its end pivot and passes through both channel flanges. The review bores are Ø10.5 mm for nominal 10 mm hardware; this does not specify a bearing fit.

The verification used **25,001 positions**, 0.01 mm apart over 100–350 mm. Calculated shoe-height error is **−0.980617 to +0.963882 mm**, or 1.944499 mm peak-to-peak. An unconstrained decimal minimax result gave top dimensions approximately 249.920464 / 253.102361 mm, with maximum absolute error 0.967402 mm. The 0.1 mm nominal grid remains inside the accepted theoretical ±1 mm limit.

Circle closure residuals near floating-point precision demonstrate arithmetic consistency, not fabrication accuracy. Independent sampling of the toe profile checked the support envelope. The relative crossing angle ranges from about **8.8835° to 75.4259°**, a full-range change of approximately 66.5424°. The narrow-gap angle deserves force and friction assessment.

### Why exact constant height was not obtained by moving holes alone

For constant A_y, define δ = A_y − C_y and c = r − C_x. The required P10 pitch obeys:

```
b² = [(L−a) sin θ − K cos θ + c]² + [δ−a cos θ]²
```

To make this independent of θ over an interval, the sin(2θ) coefficient requires a = L when K is nonzero. That leaves a nonzero cos(2θ) coefficient, (K² + L²)/2. Therefore the retained contact profile and same-line longitudinal hole arrangement cannot give exact zero drift merely by relocating those holes.

This is a result for the analysed topology, not a claim that every possible scissor or guided mechanism must drift. A revised guide or contact geometry could change the result, but would require new synthesis and validation.

### Whole-millimetre fabrication proposal

The user requested more rounded nominal dimensions. An integer study screened 123,816 candidate pairs at 1,001 coarse gap positions and checked the best candidate at 25,001 positions.

| Pattern | P09 / P10 centres from top | Calculated error | Decision |
| --- | --- | --- | --- |
| Current decimal | 249.9 / 253.1 mm | −0.981 to +0.964 mm | Retains accepted theoretical criterion |
| Best whole-mm within study | 251 / 254 mm | −1.131 to +1.137 mm | Would need approximately ±1.2 mm allowance |
| Simple nearby rounding | 250 / 253 mm | Maximum absolute error approximately 1.149 mm | Does not meet ±1 mm |

The whole-mm relaxation has **not been accepted**, so the viewer retains the decimal pattern. The optimum is bounded by the retained search envelopes and model, not all conceivable designs.

A nominal dimension stated to 0.1 mm is not the same as an approved ±0.1 mm manufacturing tolerance. An illustrative independent ±0.5 mm error in each pitch increased the worst theoretical result to approximately 1.945 mm, before all other errors. A final tolerance budget must include hole position, fits, axial seating, toe wear, bracket mounting, bending and elastic response.

See the [linkage study](../assets/mekseal-1000-section/linkage-study/README.md), [analysis PDF](../assets/mekseal-1000-section/linkage-study/JT07_Linkage_Analysis.pdf), [editable hole workbook](../assets/mekseal-1000-section/linkage-study/JT07_Hole_Proposal.xlsx) and [whole-mm comparison](../assets/mekseal-1000-section/linkage-study/JT07_Whole_mm_Comparison.pdf).

## 8. JT12 contact — what the mechanism actually needs

For the **present solution**, the P09 curved toe must remain in contact with the rim plate's shell-facing plane throughout the working gap range. The whole Shoe Scissor does not need to rub against the plate. The toe slides vertically as the scissors articulate, and its contact geometry determines the P09 angle used in the equations.

If the toe separates, JT05/JT06/JT07 can still articulate, but the analysed vertical constraint is lost. The predicted ±1 mm height variation no longer applies. The bearing pivot alone does not provide the missing guide.

The distinction between geometric contact and physical engagement is essential. A unilateral contact must satisfy:

```
d ≥ 0       separation cannot be negative
N ≥ 0       a simple contact cannot pull the toe toward the plate
d × N = 0   either separation or compressive contact
```

The kinematic solution imposes d = 0. It has not demonstrated a non-negative reaction N under operating loads. Spring forces, shoe weight and buoyancy, fabric tension, shell friction, roof movement and load reversal must be included before continuous engagement can be claimed.

A 4 mm graphical stand-off is not harmless when used as the actual contact datum: applying the accepted holes with that changed geometry increases theoretical error to approximately **3.88 mm**. A separate re-optimisation with an altered datum may produce another result, but does not validate retaining the original holes.

Replacing the toe with a roller, wear pad or other guide changes its support envelope and potentially L, K and r. Re-run the analysis for the actual loaded contact surface, including wear allowance. Do not add a visually pleasing clearance and continue quoting the previous height result.

## 9. P08's three pivot rows — height adjustment, not a new motion law

The three P08 hole pairs allow the shoe to be installed lower than the first design level. The bracket stays fixed. Selecting the middle row lowers JT06 by 20 mm; selecting the lowest lowers it by 40 mm. With the toe contact maintained and the assembly allowed to translate vertically, the same scissors have the same angular motion and drift curve relative to the selected height.

| Selected row | JT06 Y above deck | Target shoe top | Target projection above angle |
| --- | --- | --- | --- |
| Upper | +20 mm | +225 mm | 100 mm |
| Middle | 0 mm | +205 mm | 80 mm |
| Lower | −20 mm | +185 mm | 60 mm |

The approximate actual projection ranges become 99.019–100.964, 79.019–80.964 and 59.019–60.964 mm respectively in the retained model. Immersion increases by the corresponding 20 or 40 mm if the shoe translates down and liquid level is unchanged.

This supports the user's assessment that the intended scissor motion remains unchanged **relative to the selected shoe elevation**. It does not mean all surrounding interfaces are unchanged. P14, P16, the bracket body, rim angle and fabric mounting remain at their structural datums. Check spring contact, fabric slack, shoe clearances and secondary-seal space at each height setting. Coordinate row selection across all three stations to avoid twisting the shoe.

Keeping the shoe at its original elevation while moving only the rim pivot is a different constraint. It does not preserve closure: the analysed mismatch is approximately 15.5–20.0 mm for the middle row and 30.2–39.9 mm for the lower row. These holes are not alternative rim-gap settings or an automatic in-service switching mechanism. The same 130 mm pin length serves each row because the axial bracket width is unchanged.

## 10. Axial dimensions — the 110 mm versus 106 mm distinction

The width investigation corrected an important assembly interpretation. P08 is one U-shaped bracket with **110 mm outside width** and, at the modelled 2 mm thickness, **106 mm inside width**. The paired P10 members straddle the **outside** of P08 at JT06. Their inside web faces therefore sit at ±55 mm, giving **110 mm clear separation** at the crossing.

An earlier arrangement had put those inner faces at ±57 mm, producing 114 mm clear separation and an unsupported 2 mm stand-off at each P08 side. That led to the earlier 3 mm internal washer estimate. Correcting the seating removes that assumption.

The current nominal JT07 width chain is:

```
90 mm P09 outside width
+ 9 mm bearing + 9 mm bearing
+ 1 mm internal washer + 1 mm internal washer
= 110 mm between P10 inner web faces
```

| Dimension | Meaning |
| --- | --- |
| 106 mm | P08 internal clearance; not the JT07 clear span |
| 110 mm | P08 outside width and P10 inside web-face separation |
| 114 mm | P10 outside **web-face** grip, including two 2 mm webs |
| 130 mm | P10 return-tip bounding envelope; not the pin's solid grip |

Thus a nominal **1 mm internal washer on each side** closes the nominal width chain. It does not establish operating clearance, tolerance compatibility or correct bearing-ring support. The 3 mm estimate is superseded.

This also illustrates why a bounding box can mislead. Channel returns extend beyond the web's pin-bearing faces. Pin grip must be measured at the actual hole/mating faces, not from the furthest return tips. Current checks use transformed geometry and raycasts through the relevant web locations.

## 11. JT07 bearing certificate and functional mounting

### What the certificate establishes

The uploaded `TP 6200.xls`, sheet `TP200`, certificate S1180 /18 dated 03.05.2018, references bearing symbol **TP 200** and drawing **PD 7095**. The recorded dimensional facts are:

| Feature | Nominal | Certificate limits |
| --- | --- | --- |
| Bore | 10 mm | 9.992–10.000 mm |
| Outside diameter | 30 mm | 29.991–30.000 mm |
| Inner-ring width | 9 mm | 8.880–9.000 mm |
| Outer-ring width | 9 mm | 8.880–9.000 mm |
| Radial clearance | C0 | 3–18 μm |

The certificate includes ball hardness. The dimensional envelope is consistent with a 6200-size deep-groove ball bearing, but the filename alone does not establish a complete catalogue designation or a seal suffix. It should not be described as a confirmed cylindrical roller bearing merely because “roller” was used informally in discussion.

The model places two envelope-sized bearings per scissor station, one outside each P09 flange, between P09 and P10. A complete three-station shoe consequently has six. The current visual annulus does not invent internal ball, race or seal dimensions unavailable from the source.

A nominal 10 mm pin is not automatically an appropriate shaft fit: the bore may be as small as 9.992 mm. Specify shaft diameter, tolerance, finish, material and assembly method from the selected bearing and duty. Keep threads outside the bearing seats.

### A bearing between two plates is not yet a working bearing pivot

A useful rolling-bearing arrangement must couple one moving member to one ring and the other member or pin to the other ring, or explicitly define an intended outer-ring rolling track. At present, pin-sized scissor bores and neighbouring flat faces do not establish a positive outer-ring seat or track. Merely drawing the bearing between the members does not prove that their relative motion passes through its rolling elements.

The next design must identify:

1. Which ring is fixed to the pin or spacer assembly.
2. Which ring is coupled to the relevant scissor member.
3. How radial and any axial loads reach those rings.
4. How each ring is retained without rubbing seals or locking the other ring.
5. What axial clamping force the lock nut can transmit and through which shoulders/spacers.

### Why washer diameter matters as much as thickness

The internal washer's nominal 1 mm thickness solves a width arithmetic problem. Its current **20 mm OD / 10.5 mm ID** is a review envelope, not an approved contact diameter. The certificate does not supply the inner-ring face and seal-clearance dimensions needed to release that washer.

A flat washer covering the entire bearing face can bridge inner and outer rings. Tightening the lock nut through such a stack can bind the bearing, drag a seal or transfer load through unintended surfaces. A neighbouring flat bracket can cause the same problem even if the washer itself is relieved.

Where the inner ring is intended to be clamped, its spacer/washer should contact the intended inner-ring face while clearing the seal and outer ring. The outer ring then needs its own appropriate location in the other member. A full-face protective cover can be acceptable if relieved or spaced so that it does not clamp or rub the moving surfaces; that is a different function from a flat compression washer.

Do not use lock-nut tightening to remove all visible axial movement until the load path is defined. Uncontrolled tightening can create unwanted preload. The decision must include the actual bearing section, spacer geometry, ring seats and allowed endplay.

### Suitability for slow oscillating motion

The analysed full-range relative movement is about 66.5°, not continuous high-speed rotation. A correctly selected and mounted ball bearing can accommodate oscillation, but this envelope alone does not establish life or suitability. Small repeated movements during dwell, vibration, contamination and lubrication redistribution may introduce wear or false-brinelling concerns.

Compare a properly housed, suitably sealed/lubricated ball bearing with a suitable self-lubricating plain bush. A bush may suit slow oscillation, but friction, breakaway force, wear, chemical compatibility and maintenance still require evaluation. A spherical plain bearing is relevant only if the actual arrangement needs misalignment accommodation; it should not be substituted merely because it sounds more robust.

No alternate bearing has been selected or installed. Load ratings, seals, lubrication, corrosion compatibility and expected duty remain open. See the [bearing specification extract](../assets/mekseal-1000-section/jt07-bearing-spec.json) and [functional review](../assets/mekseal-1000-section/bearing-function-review.json).

## 12. Pin retention: three joints, two different solutions

### JT07 — headed, threaded-end pin and lock nut

The current order along the pin is:

**Head → external washer → P10 → 1 mm internal washer → bearing → P09 → bearing → 1 mm internal washer → P10 → external washer → lock nut.**

There are **four washers total**, two at each end when counted as one internal and one external per side. Earlier wording suggesting two external head washers plus additional internal washers is superseded. JT07 has no cotter in the current arrangement.

The working pin is 140 mm **under the head**, with M10 × 1.5 thread over the last 25 mm. These dimensions, a Ø16 × 5 mm head, 10 mm nut height and the detailed washer sizes are review choices. The user approved the threaded-end/lock-nut arrangement and final washer count, not every provisional manufacturing detail.

Current geometry puts the thread start at 115 mm under the head, outside the far bearing seat, and within the far P10 web region. With 114 mm web grip, two 2.5 mm external washers and a 10 mm nut, nominal occupied length is 129 mm, leaving 11 mm protrusion. Review thread runout, engagement, nut type and bearing-seat lengths before release. A visual thread and nut shape do not define a certified locking system.

### JT05 and JT06 — headless pins with two cotters

Both now use **10 × 130 mm overall** headless pins, with one oversized washer and one cotter outside each bracket end. There is no head or tightening nut. This retains the pin while allowing articulation, subject to final fits and endplay.

The shared native CAD pin has two real Ø3.2 mm cross-drillings at 4 and 126 mm from one end. Those drillings and the modelled 1.2 mm cotter wire are review values. External washer thickness is 2.5 mm in the model.

| Joint | Bracket web grip | Grip plus external washers | Nominal model cotter clearance per end |
| --- | --- | --- | --- |
| JT05 | 110 mm | 115 mm | Approximately 2.9 mm |
| JT06 | 114 mm | 119 mm | Approximately 0.9 mm |

The clearance figures describe the current visual geometry, not a released axial-float specification. Cross-hole strength, washer/cotter sizes, pin fit, material, finish, corrosion and practical installation access remain to be checked. JT05's separate 8 mm internal gaps each side of P09 remain unresolved.

The distinction between **130 mm overall for headless pins** and **140 mm under-head for JT07** must appear on drawings and purchase descriptions. Treating all three as the earlier generic “M10 × 130 clevis pin” would discard the design changes.

The [native CAD folder](../assets/mekseal-1000-section/cad/) contains the parametric pin source, FreeCAD/STEP outputs and validation record. One valid solid and true through-holes were checked; STEP round-trip volume agreement is a geometry check, not a tolerance or strength qualification.

## 13. Liquid level, shoe height and tank-specific lower extension

The scissor principles do not change simply because the tank's design flotation level differs. The shoe's lower extension must change to provide the required liquid engagement while keeping the selected upper mounting geometry.

For the user's illustrative crude-oil tank, measure upward from the rim bottom:

| Reference | Height above rim bottom |
| --- | --- |
| Rim bottom | 0 mm |
| Design liquid surface | 200 mm |
| Rim top | 1,000 mm |
| Rim-angle top | 1,025 mm |
| Shoe top at 100 mm projection | 1,125 mm |
| Shoe bottom for 100 mm immersion | 100 mm |

This gives **1,025 mm finished vertical shoe height**, before additional project margin. It is not the developed blank height. With 45° folds, the developed and vertical dimensions differ; bend radii and manufacturing allowances also need definition.

For a simplified sharp-fold example with two 25 mm folds, a 1,200 mm development gives a vertical envelope of approximately:

```
1,200 − 2 × 25 + 2 × 25 / √2 = 1,185.36 mm
```

That is a geometric illustration, not a released bend deduction.

The current rendered DDFR context is **not the exact 1,000 mm-rim example**. Its lower deck is 1,039.44 mm below the upper deck and 20 mm above the rim bottom; with rim top +100 mm, its rendered rim plate is approximately 1,159.44 mm high. The actual P01 lower extension has not yet been parameterised and released for every tank-specific liquid datum. Do not present the current render as confirmation of the 1,025 mm example shoe.

The user selected secondary seals to provide the required rain protection. That does not eliminate the need to check primary fabric slack, drainage behaviour, clearances and abrasion. High roof travel must also leave the shoe seated against the shell without striking the shell top, curb or other appurtenances.

### Standards and source limitations

The discussion used working criteria of 610 mm above and 100 mm below the design liquid level for an external floating-roof shoe, with different internal-roof criteria identified by the user. The applicable controlled API 650 edition and exact clauses have **not been independently verified in this repository**. Keep those statements as project criteria to confirm, not a blanket compliance declaration.

The reviewed text of [40 CFR §63.1063(a)(1)(ii)(B)](https://www.law.cornell.edu/cfr/text/40/63.1063) states 61 cm extension above the liquid surface for the applicable external-roof mechanical-shoe arrangement. That paragraph does not itself establish the 100 mm immersion value. Regulatory applicability depends on the project.

The selected 100 mm projection above the rim angle is a **design decision**, not a universal code maximum or minimum. A practical projection window must be checked against flotation level, secondary seal, fabric, support geometry and top-of-shell travel. Final fabrication requires the project's applicable standards and controlled drawing review.

## 14. Secondary seal and shared rim-angle stack

These requirements come from the related TankLab work; they are interface context, not secondary parts installed in this primary-only asset.

The compression plate is **500 mm circumferential length**, 550 mm developed height comprising a 500 mm body and 50 mm mounting flange, and 1.5 mm thickness. The flange is press-brake formed; avoid an exaggerated smooth curvature at the fold. Plates overlap by 40 mm in a consistent installation direction, giving 460 mm nominal effective coverage before closing a full ring.

Both rim-angle mounting holes and wiper-tip mounting holes use **220 mm pitch**. For the stated two-hole pattern on a 500 mm panel, the end offsets are 140 mm each. Rim mounting holes are Ø12 mm for M10 hardware. Wiper holes are Ø7 mm for **M6 × 45** bolts with two washers. The small bolts must actually pass through the black rubber wiper and align with the corresponding compression-sheet rows; they are not decorative bolts placed only in the metal sheet. Their direction was reversed by user instruction.

The secondary bolting flat is 40 mm wide and 5 mm thick against a 50 mm flange. It covers the sheet subject to the required 10 mm joint clearance at each end; the current working length is 440 mm. Keep joint-clearance and overlap definitions explicit rather than treating circumferential sheet length and installed pitch as interchangeable.

The secondary vapour curtain is a **continuous 0.4 mm TPU sheet**, without circumferential lap seams. It lies between the compression flange and rim angle at its mounting region and enters the wiper from below, between the specified left leg of the wiper and the compression sheet on the shell side. Compression-sheet overlaps must not leave misleading black curtain stripes visible as open panel joints.

For the combined installation, the intent is primary barrier on the rim angle, continuous expanded-polyethylene gasket tape **50 × 3 mm** above it, then the secondary curtain and compression-sheet mounting arrangement, retained by the shared upward rim-angle bolts and appropriate top retention. The exact physical layer sequence at every fold must be checked in section. Do not duplicate standalone primary clamps where the combined arrangement supersedes them.

The wiper should contact the shell without its black material appearing through or on the shell's exterior. Diagnose radial bounds, contact faces, surface thickness and coincident geometry; recolouring the shell would conceal the error rather than correct it. More visible overlap lines should show the real sheet lap, not arbitrary gaps through to the curtain.

## 15. Broader TankLab learnings that affect future assets

The following requirements were established during the wider tank build. They are preserved here for continuity; the Mekseal section does not independently validate all these assemblies.

### Roof, shell and access

- Show the complete double-deck floating roof with its hollow section; avoid unsupported blocks or a three-quarter presentation when the full roof is required.
- Each sealed pontoon compartment, including DDFR compartments, needs at least one manway. The agreed simple reference uses a cover with two handles; very large compartments may require more access by project design.
- The external stairway is fixed to the tank structure and begins at the concrete foundation. It is independent of floating-roof movement. Its upper walkway junction must be continuous and supported.
- The gauging platform uses grating. Close exposed handrail ends at the rolling-ladder transition with vertical members. The rolling ladder pivots at the fixed upper access and rolls on roof rails below; close its open structural ends with the intended cross-members.
- Remove unexplained dark squares or marks on the internal shell. Plate joints, welds and appurtenances should have a defined purpose and geometry.

### Roof legs and emission-control fittings

Roof-leg anatomy comprises sleeve, leg, top circular plate and handle, aligned holes, and the specified stud/cotter arrangement. The protruding leg height was reduced by 40%. The separate roof-leg stud instruction removes its head and washer and uses cotters at both sides; it must not overwrite Mekseal pivot hardware rules.

| Product | Reference intent |
| --- | --- |
| AST-SF-7001 | Roof-leg cover, 0.4 mm TPU-coated fabric |
| AST-SF-7006 | NBR/PVC cap for a nominal 3-inch leg |
| AST-SF-7011 | Male/female NBR/PVC boot for a nominal 3-inch leg, with all three steel closure clamps |
| AST-SF-7016 | 32 mm NBR/PVC plugs in the two upper unused leg holes, only with 7006 and 7011 |
| AST-SF-7022 | Expanding/contracting gauge-pole cover; reference 16-inch pole, 0.635 mm TPU-coated fabric |
| AST-SF-7027 | Transition box over gauge well; reference 16-inch pole, 1.5 mm SS304 |

The cover's top fold must have thickness and readable form at normal viewing distances, rather than becoming a single line visible only at extreme zoom. A split boot needs real clamp geometry and both mating halves. Product references do not prove fit to a differently sized model pipe: nominal 3-inch and 16-inch references must be reconciled with actual model diameters before a fit claim is made.

### Gauge pole and transition box

The guide pole is slotted. It passes through a square gauge-well box with a bolted flange plate and oval opening; two bolts on each of the four edges and the roller attachments belong to that mounting arrangement. The transition box covers the well while preserving the intended pole/roller clearance.

The bellows cover's upper attachment stays with the fixed pole; its lower attachment follows the roof. Its pleats expand and contract as the roof moves. Do not scale the whole assembly, including clamps and metal box, as if every part stretches. Top and bottom steel clamps must be clearly visible and remain dimensionally rigid.

### Field measurement mapping

For tank-specific liquid-depth checks, distinguish the top of the rim plate from the top of the gauge-well box. Record downward liquid depths at four identified rim locations and the gauge well, together with the signed elevation difference between the two measurement references. Without this reference correction, comparing the raw depths can falsely imply a liquid-level difference. Preserve the agreed location convention, labels and units; the field-sheet revision removed the time column.

## 16. CAD, Three.js and visual validation lessons

### Geometry before appearance

A generated illustration is useful for discussion but cannot establish dimensions or connection closure. The final assets use actual Three.js geometry and WebGL captures. Holes, cuts and joints must survive export; renderer-only clipping is insufficient for a reusable GLB cut section.

The clipping utility cuts triangle polygons and caps closed loops. Keep manufactured dimensions intact and crop only the presentation excerpt. P14 is deliberately exempt from clipping so both full arms remain visible. Neutral steel is used for rigid seal parts and black for fabric; steel colour alone does not specify an alloy or surface finish.

Inspect a front view, back view, side section and pivot close-up. Use clay and normal diagnostics when highlights suggest distortion. Smooth P01's installed cylindrical web without smoothing across actual folds or erasing relief slots. Material grain is an appearance treatment, not a measured roughness specification.

### CAD and numerical tools have different jobs

FreeCAD supplies editable parametric solids and STEP exchange for manufactured details. NumPy/SciPy and the shared millimetre solver support linkage synthesis and dense gap sweeps. Three.js r170 provides the interactive presentation and browser geometry checks. Each contributes evidence; none alone certifies the complete mechanism.

Project Chrono could support future spring/contact/friction and load studies. MuJoCo is another possible articulated-model tool, but neither has been used here to prove operating contact or loads. Installing a simulator does not remove the need for correct geometry, force laws and validation data. The current quasi-static geometric study does not require a new simulation platform merely to reproduce its results.

Native CAD tessellation and numerical residuals must not be advertised as manufacturing precision. Similarly, a valid STEP solid proves topology/translation integrity, not that a cotter hole is strong enough or a shaft fit is suitable.

The selected Graphics skills retained in the repository cover reference reading, procedural geometry, camera direction, procedural materials, lighting and visual validation. The TankLab Assembly conventions add component identity, units, mounting order, hardware and orientation rules. Skill instructions support the workflow; explicit user decisions and controlled project requirements remain authoritative.

### Evidence and reproduction

| Evidence | What it supports | What it does not establish |
| --- | --- | --- |
| Dense JT07 sweep | Closure and height prediction for stated planar assumptions | Loaded contact, fatigue or installed tolerances |
| Shared axial stack | Nominal 110 mm width closure | Ring seating, fits or free bearing motion |
| Native pin solid / STEP check | Editable solid and real cross-drill geometry | Strength, fit or retention life |
| Browser captures and GLB reopening | Actual visible geometry, export identities and checked dimensions | Manufacturing release |
| P08 vector drawing | Traceable source/model dimensions and review distinctions | Unspecified bends/tolerances resolved |
| Review-panel tests | Review items accessible in the viewer | Engineering questions answered |

At the baseline snapshot, [assembly-checks.json](../assets/mekseal-1000-section/assembly-checks.json) records **62 local geometry checks passed**, with no browser errors. The [review-panel checks](../assets/mekseal-1000-section/pending-review-ui-checks.json) separately verify the register and navigation, including scrolling/mobile behaviour. These are recorded results from the current evidence files; this documentation change does not claim a fresh loaded-mechanism test.

Source factories, scripts, numerical reports, drawing generators and validation JSON should remain together. Reproduce only the affected checks after an engineering change, then retain the new evidence with the changed model. Never use a passing UI screenshot as a substitute for a physical design calculation.

## 17. Pending engineering reviews

The current app register contains **14 active items and two deferred interfaces**. They are not all equivalent blockers; the first priority is the load path and contact assumptions on which motion depends.

| No. | Review item | Required outcome |
| --- | --- | --- |
| 1 | JT05 lateral centring | Resolve the two 8 mm internal gaps without binding P09 |
| 2 | JT05/JT06 pin and cotter details | Final fits, cross-hole positions/strength, cotters, washers and endplay |
| 3 | JT07 threaded pin | Final length, thread, lock nut, engagement and retention strength |
| 4 | JT07 bearing-ring seats | Define ring ownership, shoulders/track and clamping load path |
| 5 | Bearing specification | Confirm exact bearing, seals, materials, lubrication, ratings and duty |
| 6 | Internal bearing washers | Release OD/ID/thickness and race/seal clearance |
| 7 | JT12 toe contact | Define wear surface and prove compressive engagement under operating loads |
| 8 | JT07 rounded holes | Accept retained decimal pattern or explicitly approve revised allowance/design |
| 9 | P14/P16 spring behaviour | Establish forces, stresses, loaded shapes and fatigue criteria |
| 10 | Full three-station system | Assess unequal local gaps, load sharing, shoe conformity and swept clashes |
| 11 | P02 fabric | Final development, working slack, attachment and abrasion checks |
| 12 | Tank-specific shoe | Lower extension, immersion, secondary clearance and high-roof travel |
| 13 | Manufacturing details | Sheet specification, bend radii/allowance, holes, forming and tolerance budget |
| 14 | Full-shoe/full-tank assembly | Clamp repeats, quantities, end closures and assembly sequence |

JT16 adjacent-shoe lap and JT17 barrier closure remain deferred by instruction. P06/P15 exclusions and the intentionally absent secondary seal are not missing-part defects in this primary-only section.

A sensible sequence is to define the bearing load path and toe contact first; establish spring forces and a free-body/load model next; then run full-gap loaded contact and three-station interference checks. Finalise tolerances and fabric development before issuing manufacturing drawings. A prototype should confirm articulation, contact, fit, fabric movement and retention in representative conditions.

## 18. When the analysis must be revisited

Re-run the appropriate study if any of the following changes:

- P09 toe radius, thickness, wear surface, contact plane or an added roller/pad.
- Longitudinal or transverse JT05/JT06/JT07 axis locations.
- P08 mounting datum, stand-off or selected installation height outside the analysed translations.
- Required gap envelope or allowable shoe-height variation.
- A new constraint, such as holding shoe elevation rigidly while moving a rim pivot.
- Bearing carriers/spacers that change axial alignment, clearance or member spacing.
- Spring/contact forces or fabric loads sufficient to invalidate continuous toe engagement.
- Shoe development, lower extension, secondary envelope or shell-contact assumptions.

A material-only render adjustment normally needs visual verification. A hole relocation needs geometry and motion checks. A change to toe engagement or spring loading needs mechanical validation as well. Select checks according to the changed assumption, rather than repeating unrelated tests or treating an old passing report as current evidence.

## 19. Sources and decision trail

### Repository evidence

- [Assembly implementation and current notes](../assets/mekseal-1000-section/README.md)
- [Motion-study basis](../assets/mekseal-1000-section/motion-study-basis.json)
- [JT07 equations and shared solver](../assets/mekseal-1000-section/linkage-study/jt07-linkage.js)
- [Dense numerical analysis](../assets/mekseal-1000-section/linkage-study/JT07_Analysis.json)
- [Whole-mm comparison results](../assets/mekseal-1000-section/linkage-study/JT07_Whole_mm_Comparison.json)
- [Derived axial stack](../assets/mekseal-1000-section/jt07-stack.js)
- [Bearing certificate extract](../assets/mekseal-1000-section/jt07-bearing-spec.json)
- [Bearing mounting review and sources](../assets/mekseal-1000-section/bearing-function-review.json)
- [Current review register](../assets/mekseal-1000-section/pending-reviews.js)
- [TankLab provenance](../assets/mekseal-1000-section/tanklab-provenance.json)
- [Bare DDFR geometry contract](../README.md#geometry-contract)

### Supplied references

The design history used the Mekseal Sample Drawing assembly/exploded views, individual P01/P03/P07/P08/P09/P10/P14/P16 references, the editable part-name and joint workbooks, the bearing test certificate and the user's explicit corrections. These are source evidence, not instructions to perform unrelated actions. The GAD is schematic and marked not to scale. Original uploaded files are intentionally not reproduced here.

### External bearing and regulatory reading

These sources informed the discussion; they do not substitute for a supplier-approved TP 200 mounting specification:

- [GMN 6200 bearing product information](https://www.gmn.de/en/ball-bearings/products/6200/) — comparison of the standard size family, not proof of the exact supplied variant.
- [NSK bearing mounting guidance](https://www.nskeurope.com/tools-resources/mantenance/bearing-mounting/) — mounting and correct application of assembly forces.
- [NSK false brinelling guidance](https://www.nskeurope.com/eu-en/tools-resources/troubleshooting/damage-by-type/false-brinelling/) — oscillation/vibration damage considerations.
- [SKF bearing guidance PDF](https://cdn.skfmediahub.skf.com/api/public/0901d19680229dfc/pdf_preview_medium/0901d19680229dfc_pdf_preview_medium.pdf) — bearing mounting/arrangement principles consulted in the review.
- [40 CFR §63.1063](https://www.law.cornell.edu/cfr/text/40/63.1063) — applicable regulatory wording, with the limitations stated in Section 13.

### Key repository decisions

| Commit | Recorded development |
| --- | --- |
| `e87c231` | Paired rim-channel arrangement |
| `6bcc05c` | Approved 100 mm shoe projection |
| `4d0786a` | Fixed-hole JT07 linkage analysis |
| `c72e591` | Whole-millimetre fabrication comparison |
| `03cd1c8` | Bearings and actual JT07 integration |
| `ad5de12` | Threaded-end JT07 retention |
| `384a740` | Four-washer total clarification |
| `343fdbb` | P08 dimensional review drawing |
| `0717930` | Corrected 110 mm span, 1 mm washers and bearing-function review |
| `34657f5` | JT06 headless double-cotter pin |
| `a4c1458` | JT05 headless double-cotter pin |
| `156ec58` | Pending engineering reviews exposed in viewer |

Future revisions should update both the decision and its evidence. Preserve superseded reasoning when it explains a correction, but label it clearly so an old render, hardware note or proposal cannot be mistaken for the current assembly.
