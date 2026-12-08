# Petrodek LMS-1000 Octacore — Full Tank Installation

This asset extends the approved installed section around a **30,000 mm tank I/D**, retaining a **280 mm rim space**, the 800 mm Hold Down Bar, its unchanged 305 mm lower dimension, liquid 300 mm above the rim bottom and **25.6155 mm nominal foam immersion**. No secondary seal is included. The earlier section remains available at `../rim-fit/`.

## Continuous seals and block closure

- Item 1 casing is one closed black-rubber annular envelope.
- The primary vapour barrier is one closed dark-brown TPU annular envelope, colour #59301d.
- Three irregular splice locations are marked on each continuous membrane: casing at 47°, 168° and 287°; barrier at 19°, 133° and 251°. These are location marks, not open gaps or a released lap/weld/adhesive detail. The membrane solids remain continuous through every mark.
- Foam is divided into **31 nominal 3,000 mm stock blocks plus one trimmed closing piece of 441.9611 mm**, as the user explicitly selected. The closing label rounds to 442 mm for display.
- Stock lengths are measured on the installation reference centreline at radius **14,871.75 mm**. Its circumference is **93,441.9611 mm**. The closing piece uses the exact angular remainder; the tank diameter and full stock block lengths are not altered to force an integer block count.
- Every adjacent block shares the same end-plane angle and the same deformed profile. The final block closes onto the first with zero model gap. Joint guides are annotations and appear when the casing is hidden.

## Hardware installation

There are **84 straight tangent Hold Down Bar assemblies**, repeated about the vertical tank axis, with their existing welded pieces, clamping flats, lower M10 × 45 fasteners and five M10 × 60 rim bolts. Instancing preserves the stock geometry of each assembly; the steel members are not stretched into curved bars. This produces **420 rim bolts** and **420 lower clamp bolts**. Heads of the rim bolts remain beneath the angle, with two washers and one nut per bolt.

The 84-station pattern fits the 1,090 mm top flats around the available circumference without requiring a partial Hold Down Bar. Existing 220 mm hole spacing within each assembly is retained; the pattern closure is distributed between assemblies, rather than represented as an uninterrupted exact 220 mm bolt pitch around the tank. Assembly spacing is a layout choice for review, not a newly specified fabrication pitch.

The continuous inward 50 × 50 × 6 rim angle uses a native FreeCAD revolved bay with the five Ø12 vertical bores cut at the actual tangent fastener axes. That bay repeats 84 times. The 10 mm rim plate and double-deck elevations match the section.

## Curved soft-part representation and limits

The native section profiles are read directly from the approved `.FCStd` file. Continuous envelopes sweep those profiles around the tank; the soft radial coordinates conform periodically to the straight tangent frames, while the shell-contact surface remains at the 15 m shell radius. This prevents treating the rigid steel bars as rolled components and represents the additional local compression needed along a straight support beneath a curved seal.

For angle `delta` from the nearest support, the geometric map is:

```
ref = 14.733 m
q = (15 - ref / cos(delta)) / (15 - ref)
rInstalled = 15 - (15 - rSection) * q
```

The minimum radial factor is about 0.9614. The model is a **geometric installation envelope**, not a material constitutive or contact-pressure simulation. The original 2 mm casing, 0.4 mm barrier, 305 mm foam height, 1,200 mm casing width and 3,000 mm stock length remain nominal section/material reference dimensions. The radial map can alter local widths and thicknesses; it does not certify strain, force, minimum in-service thickness, foam volume conservation or a fabrication blank. The continuous membrane punch apertures are not reproduced around the whole ring; covered mounting interfaces retain the approved hardware layout. Do not describe the full-ring model as a complete native CAD fabrication assembly or a verified all-contact clash solution.

The shell's 12 m height, its relative position to the floating roof and the bottom plate are illustrative context. Only the seal/rim/deck datums are inherited from the approved section. The front half of the shell can be hidden for viewing; this is a viewing cut, not a physical tank opening.

## Viewing and exports

Use Rim Overview, Tank Cutaway, Plan View and Installed Bay. Hide the casing to see the foam block butt-joint guides. Visibility controls expose the dark-brown barrier, hold-down bars, hardware and splice locations separately.

`Octacore-Full-Tank-Installation.glb` contains 113 shared geometries and 7,375 physical nodes. The browser exporter retains hardware instancing; the packaged GLB uses shared meshes with ordinary node transforms for wider compatibility. Liquid, splice marks and foam joint guides are annotations and are excluded from physical exports. Six retained material textures are embedded in the packaged GLB.

## Reproduction and checks

1. `/usr/bin/python3 cad/export_profiles.py` — read native section profiles and create the drilled repeating rim-angle bay.
2. `node check_ring.mjs --export-payload` — check stock lengths, exact closure, shell-contact continuity, positive soft-part volumes, repeated hardware, rim-hole edge clearance and datums; emit actual Three.js geometry for packaging.
3. `python3 build_glb.py` — package geometry/textures and check all 34 soft-part meshes for positive volume, degenerates, open edges and non-manifold edges.
4. `node --experimental-vm-modules check_viewer_runtime.mjs` — actual Three.js math with mock DOM/GPU; check initialization, installed-bay clipping, visibility controls and physical-export exclusions.
5. `python3 refresh_viewer_assets.py` — content-address the entry and geometry dependencies to avoid stale browser caches.

`ring-checks.json`, `export-checks.json` and `viewer-runtime-checks.json` retain evidence. Browser/WebGL visual QA remains unavailable because the managed preview route has failed; numerical/runtime checks do not substitute for a visual inspection.

## Casing clamp-row correction

The earlier full-ring view repeated only the centre three bolts and one 650 mm flat per side at each hold-down assembly. That left the two upright holes unfastened and large gaps in clamp coverage. The corrected model uses all **five existing mounting holes per hold-down assembly**, giving **420 M10 × 45 bolts**, **840 washers** and **420 nuts**. Head/nut direction follows the approved section.

Each row has **140 separate 650 × 40 mm flats**, each with three Ø12 holes: **3 mm thick at the rear and 5 mm at the front**. Five native piece types per row repeat 28 times. Their drilled axes match the existing tangent mounting holes, including frame-boundary positions. The native lofts follow the installed tangent support planes; neutral developed length is checked at 650 mm. This represents installation forming of the strip, not a new released bend schedule.

Every existing hole is covered exactly once in each row. Pieces retain small end clearances of about **9.9–13.1 mm**; this preserves the existing holes and the requested 650 mm three-hole stock. The clarification asking whether to retain this clearance or revise the hole pattern was left open; after the stated assumption, the existing-hole layout was retained. Do not describe these pieces as an unbroken metal band with touching ends. No casing or barrier gaps are introduced.

Use **Casing Bolts** for a close view of the nuts and 5 mm flat, or **Bolt Heads** to inspect the 3 mm flat and heads. Obstructing tank context is hidden in these two inspection views without removing it from physical exports. The section/rim-fit asset remains unchanged.

`/usr/bin/python3 cad/build_clamp_rows.py` regenerates the ten drilled native mesh types and `clamp-row-checks.json`; its checks verify 650 mm developed length, valid solids, three holes per piece and exactly-once coverage of all 420 existing holes in both rows.
