# P08 Rim Bracket dimensional drawing

`P08_Rim_Bracket_Dimensional_Rev01.pdf` is a one-page A3 vector review drawing with front, side and top views at 1:2 and pressed-seat plan/section details at 1:1. The SVG contains the same vector operations and remains editable. Print on A3 at 100%; dimensions govern.

Source: user-supplied `P08_Rim Bracket.pdf`, PS/B&R/71050/10 Rev 01, component MKS10003 (drawing name Rim Hanger). It was read visually because the uploaded PDF has no extractable dimension text. No dimensions were obtained by measuring pixels. The original uploaded drawing is not committed.

Source dimensions are black. Blue `[M]` marks current-model review values, including 2 mm sheet and 106 mm internal width. The source specifies 14 GA and Ø10 pivot holes; the assembly currently uses Ø10.5 review bores, identified in the notes. The dimensioned round Ø12 mounting holes are retained rather than copying undimensioned slots from the source illustration. Cut blank 210 × 290 is a source reference; bend deductions and tooling allowances have not been calculated.

Dimension chains checked: 60 + 130 + 100 = 290; pivot chain 20 + 20 + 20 + 70 = 130; mounting pitch 90 − 20 − 20 = 50. The pressed-seat centre is 250 mm from the top / 40 mm from the bottom. Source press details: Ø41 base, Ø27 flat, 11 × 11 square and 7 mm rise.

Regenerate with `python drawings/p08-rim-bracket/build_p08.py` from the repository root. Requires ReportLab and DejaVu Sans fonts. Geometry and labels are generated once and written to both PDF and SVG. The PDF page size, dimension text and rendered layout were checked. `dimension-checks.json` records key dimensions and the current model source hash. No app or model geometry is changed by this drawing.
