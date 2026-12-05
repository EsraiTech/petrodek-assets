# Mekseal 1000 — Outer Rim Section and Rim Angle

[Two-sheet dimensioned PDF](Mekseal-1000-Outer-Rim-Section-Dimensions.pdf) · [Current-render sheet](Mekseal-Rim-Current-Render.png) · [Agreed 1000 mm fit-basis sheet](Mekseal-Rim-1000mm-Fit-Basis.png)

The drawing shows the outer rim plate, inward 50 × 50 × 6 mm angle, upper/lower deck excerpts and tank shell. It includes no seals, Hold Down Bar or hardware. The enlarged angle detail is 1:1; the main section is 1:10 at 100% A3 print.

`extract_rim_dimensions.py` reads numeric parameters from the existing `../section.js`, hashes that source, and reads the agreed example from `../motion-study-basis.json`. It does not modify the model. `rim-dimensions.json` retains both sets of values. `create_rim_sketch.py` creates the vector PDF and renders its pages as PNGs.

The existing render and agreed example have different geometry:

| Dimension / datum | Existing rendered section | Agreed example fit basis |
| --- | --- | --- |
| Rim-plate height | 1159.44 mm | 1000 mm |
| Rim space | 280 mm at the shell sector's reference station | 200 mm nominal; study range 100–350 mm |
| Rim plate top relative to upper deck | +100 mm | +100 mm |
| Rim angle top relative to upper deck | +125 mm | +125 mm |
| Liquid above rim-plate bottom | 200 mm reference | 200 mm reference |
| Liquid below angle top | 984.44 mm | 825 mm |

The 159.44 mm rim-height discrepancy is retained visibly rather than silently changing the current model. The liquid reference originates in the user-agreed example tank; no liquid surface is currently rendered in the source viewer. Applying 200 mm above each sheet's own plate bottom makes the datum explicit. Actual flotation liquid level varies by tank and must be confirmed for final installation fit.

The plate is 10 mm thick. The inward angle projects 25 mm above the plate top and overlaps it by 25 mm. Its existing Ø12 mm hole centre is at X=35 mm and the angle's free edge at X=60 mm: a 25 mm offset. This can be compared directly with the corrected 2E sketch's slot centre, 25 mm from its outer unwelded edge. It is not a new installed mounting design.

The lower-deck top remains 20 mm above the rim-plate bottom. The 8 mm deck and 12 mm shell thicknesses are illustrative existing model values, as recorded in the source. Deck continuation marks do not define an overall deck width. No manufacturing tolerances, WPS or fabrication release are added.
