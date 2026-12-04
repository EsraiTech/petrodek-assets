# Petrodek Assets

[Open the private interactive Three.js viewer](https://petrodek-assets-viewer.umbercape8.chatgpt.site/)

Reusable, dimensioned Three.js visual assets for Petrodek Systems. This repository is separate from the TankLab application and its publishing repository.

## Engineering design record

[Read the detailed Mekseal 1000 and TankLab design learnings](docs/mekseal-1000-design-learnings.md) — approved requirements, part and joint conventions, full-gap linkage analysis, bearing/washer load paths, fabrication questions, related tank interfaces and the pending review register. Review snapshot: 3 December 2026.

## Petrodek LMS-1000 Octacore

[Items 1 and 3 — Seal Casing and Octagonal Foam Block](assets/lms-1000-octacore/material-parts/): 1,200 × 3,000 × 2 mm black rubber sheet and 305 mm across-flats × 3,000 mm orange foam core, with interactive dimensioned inspection views.

[Item 2 — Hold Down Bar assembly](assets/lms-1000-octacore/README.md) · [Render](assets/lms-1000-octacore/LMS-1000-Item-2-Hold-Down.png) · [Interactive model](assets/lms-1000-octacore/index.html)

First component of the liquid-mounted foam seal: fabricated MS flats, Ø16 mm round bar and galvanised weld representations. Includes 2A–2F inspection controls, user-corrected 2C/2D flats and the confirmed 691 mm 2A cut length.

## Mekseal 1000 primary-seal cut section

[Render](assets/mekseal-1000-section/Mekseal-1000-Primary-Section.png) · [Scissor close-up](assets/mekseal-1000-section/Scissor-Assembly-Detail.png) · [Interactive scene](assets/mekseal-1000-section/index.html) · [Assembly notes](assets/mekseal-1000-section/README.md)

One middle scissor station from the three-scissors-per-shoe design, installed on the existing 825 mm double-deck section. Real cropped geometry, primary fabric cut-away control, no secondary seal.

## Bare double-deck roof section

![Three.js roof section](assets/ddfr-rim-section/TankLab-Bare-DDFR-Section.png)

[Interactive scene](assets/ddfr-rim-section/index.html) · [Three.js source](assets/ddfr-rim-section/section.js) · [GLB](assets/ddfr-rim-section/TankLab-Bare-DDFR-Section.glb) · [Geometry report](assets/ddfr-rim-section/geometry-checks.json)

Run a local server from this repository, then open the scene:

```sh
python -m http.server 3000 --bind 0.0.0.0
# http://localhost:3000/assets/ddfr-rim-section/
```

Drag to orbit, scroll to zoom, or use the fixed section, angle and lower-deck views. PNG and GLB downloads are available in the controls.

### Geometry contract

Metres; +Y upward, +X inward toward the tank centre, +Z tangential. The tank shell stands on the left and both deck plates extend right. The rim gap contains no seals or fittings. The local section is flat rather than curved.

| Feature | Value / status |
| --- | --- |
| Outer rim plate | 10 mm thick; top 100 mm above upper deck |
| Inward L angle | 50 × 50 × 6 mm; one continuous extruded profile |
| Angle top | 125 mm above upper deck |
| Angle mounting | Deck-facing side; lower 25 mm lapped against rim plate |
| Rim gap | 280 mm, inherited from TankLab radii 15 m / 14.72 m |
| Upper to lower deck top surface | 1,039.44 mm, retained from current TankLab DDFR |
| Lower-deck position | Top surface 20 mm above outer rim plate bottom edge |
| Deck plate thickness | 8 mm illustrative; leaves 12 mm below lower-deck underside |
| Shell plate thickness | 12 mm illustrative |
| Cropped inward projection / tangential width | Approximately 430 / 825 mm; tangential span extended from 550 mm |
| Zigzag deck ends | Continuation cuts, not a physical closure |

The 20 mm request is explicitly interpreted from the lower deck's **top surface** to the rim bottom. It is not a 20 mm lip beneath the plate underside. This review interpretation is isolated in `spec.lowerDeckTopToRimBottom` for correction if needed.

Every part, including the rim angle, extends 137.5 mm at each tangential side: 25% of the original 550 mm per side, giving 825 mm overall (+50%). Cross-section sizes and the rim gap are retained.

### Evidence

`capture.py` launches real headless Chromium with the existing Three.js r170 WebGL renderer, captures fixed views, checks actual transformed bounds and manifold mesh topology, and saves a GLB. The GLB is reopened as bytes to verify its header, JSON and five mesh identities. It is not a CAD manufacturing or structural certification.

```sh
# Requires Python Playwright and Chromium installed locally.
python assets/ddfr-rim-section/capture.py
```

All 14 dimension/orientation checks passed. Each of the five solids has positive volume, zero open/non-manifold edges and zero degenerate triangles. Browser errors: none. Single-sided clay and normal diagnostics are included. No AI-generated image is used as geometry or texture.

### Provenance

Structural datums come from TankLab `dist/secondary-seal.js` and `dist/tank-model.js`, plus the user's latest lower-deck correction. Vendored Three.js retains its MIT license. The six selected Graphics skills are copied from TankLab with their pinned upstream provenance and MIT notices under `.agents/`. Do not use the rejected generated images as references.

Source drawings, customer PDFs and confidential references are not included. Petrodek-specific source and generated assets have no new open-source license assigned by this repository.
