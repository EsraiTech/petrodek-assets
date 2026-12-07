# Item 2 — Hold Down Bar Dimensioned Sketch

[PDF](Item-2-Hold-Down-Bar-Dimensions.pdf) · [PNG](Item-2-Hold-Down-Bar-Dimensions.png)

A3 landscape, one sheet, views at 1:5 when printed at 100%. Dimensions are in millimetres. The sheet contains the Hold Down Bar only: front elevation, 2E plan, end view and a 2A–2F size schedule. Casing, foam and bolting hardware are omitted.

`extract_dimensions.py` reads the current native CAD, confirms the actual 305 mm hole-row-to-lowest-rod-edge dimension and 665 mm overall height, and records native vertices and dimensions in `hold-down-dimensions.json`. `create_sketch.py` builds the vector PDF from those model bounds and approved stock/slot data; its elevation silhouettes use the native part vertices. The sketch omits weld profiles and hidden internal edges for clarity. The PNG is rendered from the actual PDF, rather than an independently generated image.

Key dimensions: 1090 mm overall width, 665 mm overall height, 880 mm upright centres, 643 mm retained upright body height, 354 mm top-flat underside to transverse hole row, 305 mm from that row to the lowest rod edge, 1050 mm rod length and Ø16 mm rod diameter. The Ø12 mm transverse holes and the five 12 × 40 mm top slots retain 220 mm pitch. Top-slot end margins are 105 mm and their centres lie 25 mm from the outer unwelded X=75 edge (equivalently 50 mm from X=0). The former 691 mm blank input is historical and is not substituted for the current retained body dimension.

This is a sketch of the current assembled model for dimensional review. It does not add manufacturing tolerances, galvanising thickness, a welding procedure or a fabrication release.

Reproduce with the configured FreeCAD Python environment for `extract_dimensions.py`, followed by regular Python with ReportLab and PyMuPDF for `create_sketch.py`.

[Related MEKSEAL rim-section and liquid-level fit sketch](../../mekseal-1000-section/drawings/Mekseal-1000-Outer-Rim-Section-Dimensions.pdf). The D02 revision dimensions 2E slots explicitly 25 mm from the unwelded edge. This is equivalent to their existing 50 mm coordinate from X=0 on the 75 mm flat; no slot geometry was moved.

D03 records the user-selected lower extension: 2C and the top mount remain fixed, the lower upright bodies extend 22 mm, and the rod moves down 22 mm. Overall height becomes 665 mm. The prior D02 25 mm slot-centre offset from the unwelded edge is retained.
