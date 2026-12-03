# JT07 linkage synthesis

## Whole-millimetre fabrication proposal

The user's request for rounded nominal dimensions prompted an exhaustive integer-pitch search. The best whole-mm pair within the same hole envelopes is **P09 251 mm from its straight top / P10 254 mm from its top**, with pin-to-crossing pitches **236 / 234 mm**. The theoretical vertical error is **−1.131 to +1.137 mm**. This does **not** meet the previously accepted ±1 mm criterion; a ±1.2 mm theoretical criterion would cover this nominal solution, but that relaxation has not been approved. The decimal pattern below remains the accepted theoretical solution. Neither pattern establishes fabrication tolerances.

See [whole-mm comparison PDF](JT07_Whole_mm_Comparison.pdf), [workbook](JT07_Whole_mm_Comparison.xlsx), numerical JSON and `rounding-study.py`. All 123,816 integer pairs within the study envelopes were screened at 1,001 positions; coarse lower bounds excluded other pairs before the best candidate was checked at 25,001 positions. Simply rounding to 250 / 253 mm produces a slightly worse maximum error of 1.149 mm. No production model or acceptance limit was changed.

The user accepted **±1 mm theoretical shoe-height variation** on 3 December 2026. The following fixed-hole pattern meets that criterion in the planar model over **100–350 mm rim space**, with the shoe top targeting **100 mm above the rim-angle top**. It does not include fabrication error, pin clearance, wear or deflection.

| Part | JT07 centre from top | End pivot to JT07 | Retained transverse centre |
| --- | --- | --- | --- |
| P09 Shoe Scissor | **249.9 mm from straight top** | **234.9 mm from JT05** | Same line as end pivot, 15 mm from flange free edge; through both flanges |
| P10 Rim Scissors, both members | **253.1 mm from top** | **233.1 mm from JT06** | Web centreline |

P09's 15 mm and P10's 20 mm end-hole offsets remain unchanged. P10's former 150 mm-from-top crossing hole is **replaced**, not supplemented. The original analysis-era hardware note is superseded: JT07 now uses two certificate-sized bearings, a headed threaded-end pin with a lock nut, and four washers total (one internal and one external per side). The current review pin is 140 mm under-head; detailed sizing and bearing-ring load paths remain unresolved. See the [consolidated design record](../../../docs/mekseal-1000-design-learnings.md) and [current assembly notes](../README.md). Historical numerical reports retain their original hardware snapshot; the planar hole solution itself is unchanged. Ø10.5 mm bores remain an existing review allowance; clearance and fit are not yet specified for production. P09 and P10 manufactured lengths remain unchanged.

## Results and limits

- 25,001 gap positions at 0.01 mm increments: vertical error **−0.981 to +0.964 mm**, peak-to-peak 1.944 mm. Shoe elevation is solved from the linkage rather than locked in an animation.
- A numerical minimax search with unrounded dimensions gives 249.9205 / 253.1024 mm from the respective tops, with ±0.9674 mm error. The 0.1 mm nominal drawing grid above stays within the accepted criterion; that precision is not an approved machining tolerance.
- Both pivot distances close through the sweep to floating-point precision. The P09 quarter-circle support calculation was independently checked against sampled toe-profile points. The minimum projected crossing angle is about 8.88° at the narrow-gap end; force amplification and friction require a separate load assessment.
- This solution assumes **JT12 is a sliding contact between the reversed P09 outer toe and the shell-facing rim-plate plane**. The joint register currently marks that interface provisional. The original factory's 4 mm graphical clearance must not be treated as contact. Applying this same pattern with a 4 mm stand-off changes the theoretical error to about 3.88 mm. Confirm the actual contact surface before fabrication.
- An illustrative ±0.5 mm independent error in each pin-to-crossing pitch increases worst theoretical error to about 1.94 mm, excluding all other errors. The accepted ±1 mm theoretical result is not a finished-assembly tolerance guarantee.
- Spring forces, contact reactions, shoe weight/buoyancy, friction, full 3D swept clearances and unequal local gaps at the three stations remain to be checked. Contact geometry alone does not establish that compressive contact is maintained under load.

The asset adapter now uses the accepted decimal pattern and reusable solver at the existing 280 mm example gap, with actual crossing bores and two certificate-sized bearings. This integration closes the geometric axes; it does not establish physical fit, load performance or axial seating. The lower shoe extension remains tank-specific.

## Coordinate and equation contract

All analysis values are **mm**, +X from rim toward shell, +Y up, rim shell-facing plane X=0, upper deck Y=0. The asset viewer uses metres and +X inward, so invert radial X and convert once at its integration boundary. The source's 0.5 mm shell rendering allowance and current P01/P07 offsets are retained explicitly; a production model must resolve these allowances consistently.

Let A=JT05, C=JT06, X=JT07 and θ be P09's angle from vertical. A_x = gap − 33.7192, C=(30,20). With the accepted reversed channel facing, P09's toe-circle centre relative to A is (K,−L), with L=485, K=17.830989 and outer toe radius r=32.830989. Toe contact gives:

```
L sin θ − K cos θ = gap − 33.7192 − r
X_x = A_x − a sin θ
X_y = C_y − sqrt(b² − (X_x − C_x)²)
A_y = X_y + a cos θ
```

Here a=234.9 and b=233.1 are fixed manufactured pitches. The square-root branch keeps the crossing below C. The target A_y is 19.822330 mm, derived from the existing P01 folds/mounts and P07 offset; target shoe top is 225 mm above the deck. No extra lower P10-to-shoe contact or unapproved guide is assumed.

For exactly fixed shoe height, write δ=A_y−C_y and c=r−C_x. The required squared P10 pitch is:

```
b² = [(L−a) sin θ − K cos θ + c]² + [δ−a cos θ]²
```

It cannot stay constant for an interval of θ with the retained same-line hole axes: its sin(2θ) coefficient requires a=L because K is nonzero; that leaves a nonzero cos(2θ) coefficient. Thus exact zero drift cannot be obtained by relocating only these longitudinal holes. The user-approved ±1 mm theoretical allowance avoids changing the guiding geometry.

## Files and reproduction

- `JT07_Linkage_Analysis.pdf`: drift curve, solved poses and dimensional hole-location sketches.
- `JT07_Hole_Proposal.xlsx`: editable dimensions and 0.1 mm gap sweep.
- `JT07_Analysis.json`: numerical results, source hashes, assumptions and checks.
- `JT07_Gap_Sweep.csv`: 2,501 reported positions; verification uses a denser 25,001-position grid.
- `jt07-linkage.js`: pure millimetre solver and shared candidate dimensions for Three.js integration.
- `analyze.py`: regeneration using NumPy, SciPy, Matplotlib and openpyxl.

Run `python assets/mekseal-1000-section/linkage-study/analyze.py` from the repository root. Source reference: user-supplied Mekseal Sample Drawing.pdf and retained part factories. The GAD is schematic/not to scale; no dimensions were inferred by measuring its pixels.
