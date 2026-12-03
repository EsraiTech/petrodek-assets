# Mekseal 1000 — primary seal cut section

![Primary section](Mekseal-1000-Primary-Section.png)

[Scissor close-up](Scissor-Assembly-Detail.png) · [Front section](Section-Front.png) · [Fabric intact](Primary-Fabric-Intact.png) · [GLB](Mekseal-1000-Primary-Section.glb) · [Interactive viewer](index.html)

## Installed excerpt

This is a section of the **three-scissors-per-shoe Mekseal 1000**, showing **one middle scissor station**, not a new one-scissor product. The main-design P01 shoe geometry is retained. Secondary seals, wipers, compression sheets and secondary gasket tape are absent.

| Part | Displayed section |
| --- | --- |
| P01 Shoe Plate | One cropped shell-conforming main-design plate, original 45° folds and countersunk forms |
| P02 Continuous Primary Barrier | Rear portion shown; front portion removed in default cut-away view |
| P03 Shoe Clamp | Four intersecting clamp sections; legs face the fabric |
| P04 Rim Clamp | Standalone primary clamp on fabric atop the rim-angle flat |
| P07 Shoe Bracket | One |
| P08 Rim Bracket | One, seated on the rim extension |
| P09 Shoe Scissor | One, accepted reversed channel facing retained |
| P10 Rim Scissors | One pair in the same scissor station |
| P14 Double Pusher Bar | One; section cuts truncate portions outside the excerpt |
| P16 Pusher Plate | One adjacent between-station plate, in its original installed position |

JT hardware comes from the existing TankLab factories: JT05/JT06/JT07 are 10 × 130 mm clevis pins with two oversized washers and a cotter pin. Specified bolts retain two washers and a hex nut. Only hardware intersecting the section is included. JT16/JT17 and unspecified connectors remain deferred.

## Coordinate and cutting contract

- Metres, +Y up, +X inward toward the tank centre. Shell on the left, roof decks on the right.
- The original radial frame is rotated 180° about Y and translated. All manufactured part scales remain `(1,1,1)`; no negative scale or resizing.
- All primary parts are clipped to Z = ±412.5 mm, matching the 825 mm section width.
- A 287.5 mm tangential excerpt offset includes both the middle scissor and its adjacent P16. The missing two stations lie outside this excerpt; they are not moved to the centre.
- The front primary fabric is cut at Z = +100 mm. The viewer can restore its full width within the excerpt.
- `clip-solid.js` clips triangle polygons and caps closed intersection loops. Cuts are actual geometry, preserved in the exported GLB, rather than renderer-only clipping planes.
- The inward 50 × 50 × 6 mm angle, 100 mm rim upstand, 25 mm angle lap and lower deck top 20 mm above the rim bottom are retained from the bare asset.

## Source and review limits

`tanklab-provenance.json` records the source commit and original file hashes. `tanklab/` is a versioned snapshot of the existing reviewed part factories. Its only adaptation appends an exported single-bay entry point to `primary-seal.js`; original dimensions, pose calculations and fastener sets remain unchanged. The secondary module is a transitive import of the source factory but is never instantiated in this asset.

The current source has a P08 mounting row at +70 mm, an associated +260 mm mechanism lift, provisional spring deflection, P04 geometry and accessory details. These are retained review placements. No new elevation, immersion, strength or spring-load validation is asserted. Source shoe/barrier curvature follows the 15 m tank while the structural context remains the existing flat local section; the small off-centre curvature difference remains a rendering approximation. Full-tank clamp end closure remains unresolved in TankLab.

## Verification

Run from the repository root:

```sh
python assets/mekseal-1000-section/capture.py
```

Requires Chromium and Python Playwright. The script uses real Three.js r170/WebGL in headless Chromium, checks 17 assembly invariants, captures fixed section/detail views and single-sided clay/normal diagnostics, then exports and reopens the GLB bytes. `assembly-checks.json` contains named-part bounds and results. This is geometry and rendering evidence, not manufacturing certification.
