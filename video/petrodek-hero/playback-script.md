# Petrodek Landing Page — Hero Playback Script

Revision 01 · 40 seconds · 30 fps · frames 0001–1200 · 16:9 master

The sequence begins with the tank as a complete engineered system, moves into the rim-space details, and ends with the three roof-leg emission-control products. Use actual TankLab geometry throughout. The proposed master is silent: camera movement and material contrast carry the story. The website headline and call to action remain HTML overlays rather than being burned into the video.

## Playback sequence

### 01 — Tank aerial approach | 00:00–00:06 | F0001–0180

Open high above the floating-roof tank with a nearly vertical drone view. Show the circular shell, complete deck, stairs and gauging platform. The roof is at a fixed 68% example level. Drift toward the gauge-pole side while gently changing to an oblique view. Finish above the shell curb, with the secondary-seal rim occupying the lower-right visual focus and uncluttered space available for the landing-page headline.

Camera: 40 mm lens; smooth descent/arc with a level horizon and no roll. Initial height approximately 54 m; final height approximately 15.4 m in the TankLab world. The 30 m tank establishes scale. Avoid a generic refinery background that competes with the product.

Transition: movement carries into the next shot. Do not cross the shell wall while descending.

### 02 — Mettaflex secondary seal | 00:06–00:11 | F0181–0330

Descend inside the shell toward the rim. Make the secondary seal legible in this order: black rubber wiper at the shell, overlapping compression sheets, then the inverted clamping channels and fasteners at the inward rim angle. The sheet overlaps should remain visible under grazing light. Hold the contact region long enough to read the metal-to-rubber relationship.

Camera: 50 mm lens. Finish at rim height, on the roof side of the seal. Metal retains a steel appearance; the wiper remains black. Preserve the 220 mm fastener pitch and sheet overlap already established in TankLab.

Transition: reveal a small, deliberately sectioned viewing corridor. Cut or wipe between intact and sectioned assets while the foreground sheet edge fills the frame.

### 03 — Through the seal toward the transition box | 00:11–00:15 | F0331–0450

Pass through the authored cutaway corridor, then travel tangentially along the rim and inward toward the gauge well. Reveal the square split transition box around the pole: its base attachments, split seam, bolts and neck. The move should communicate that the box is attached to the moving roof.

Camera: 50 mm, low lateral/inward movement. The camera passes through an opening in the cutaway asset; it does not pass through intact rubber or metal. Keep the shell and deck spatially consistent with the preceding shot. No transparent whole-tank effect.

Transition: arrive at the transition-box neck and let the upward move begin naturally.

### 04 — Gauge pole cover to gauge hatch | 00:15–00:20 | F0451–0600

Start on the lower neck and clearly visible lower cover clamps. Rise along the black flexible gauge-pole cover, reading its folds and supported shape. Show the upper clamps before reaching the fixed gauge hatch and surrounding platform. Finish with the hatch as the visual endpoint.

Camera: 50 mm, controlled vertical climb. Keep the fixed pole/hatch stable. The cover connects the roof-mounted transition box to the fixed upper connection. Do not animate roof travel during this climb: that would obscure the product. A separate later demonstration can show expansion/contraction.

Transition: a steel edge near the hatch fills the frame; match-cut its direction to the mechanical-seal section. This is an editorial transition, not a claim that the hatch contains the seal.

### 05 — Mechanical shoe seal and submerged shunt | 00:20–00:26 | F0601–0780

Present a clean section of the shell and full-depth double deck. Begin on Mekseal 1000: shoe plate contacting the shell, continuous primary fabric, one complete scissor station, brackets and pivot hardware. Let the eye follow the support mechanism downwards. Continue below the deck to the submerged shunt: underside weld pad, freely rotating hanger, curved shell-contact end, weighted tail, twin angle braces, tubular pin, washers/cotter and grounding strap. The strap bolts enter from outside and both ends are seated.

Camera: 55 mm. Spend roughly three seconds on the shoe/scissor assembly and three seconds descending to the shunt. A narrow tangent section retains actual part thicknesses and contact locations; do not replace the hardware with decorative linework.

Use the 150 mm mounting inset and the current shunt pose. Show a quiet liquid plane where the correct flotation datum is known. Do not infer submergence from the 290 mm drawing dimension: that dimension is measured below the deck underside. Verify the actual liquid datum before final rendering.

Transition: match the rim angle and shell position to the next section. This swaps the primary-seal product in the edit; it does not morph steel into foam.

### 06 — Liquid mounted foam seal with secondary seal | 00:26–00:33 | F0781–0990

Show Petrodek LMS-1000 Octacore beneath Mettaflex. Make the compressed octagonal foam, continuous rubber casing, hold-down structure and primary vapour barrier readable. The product liquid intersects the casing at the accepted installation datum. Preserve the 25 mm immersion example where that agreed configuration is used. The secondary seal remains above the primary, mounted on the inward rim angle.

Camera: 55 mm, horizontal tracking along the rim, approximately 2.2 m of tangential travel. Maintain a constant section depth and level horizon so the mounting relationship stays easy to understand. Expose the orange foam only at the cut face; leave intact casing black. Use the accepted dark-brown barrier for distinction.

Important production dependency: the main app currently treats Octacore as a primary-only installation and disables its secondary control. This video requires a separately reviewed combined Octacore/Mettaflex asset. Check the shared mounting stack, bolt lengths, overlaps and clearances; do not simply superimpose two complete rim-bolt sets.

Transition: use a black casing edge as a foreground wipe into the roof-leg product scene.

### 07 — Roof-leg emission controls | 00:33–00:40 | F0991–1200

End on three correctly proportioned installed roof-leg samples, arranged left to right:

1. AST-SF-7001 — TPU-coated fabric roof-leg cover, 0.4 mm. The folded top remains a surface with thickness rather than disappearing into a line.
2. AST-SF-7006 — NBR/PVC cap. Include the two AST-SF-7016 plugs in the open upper leg holes.
3. AST-SF-7011 — NBR/PVC split boot. Show all three steel clamps joining the male/female halves and the two upper-hole plugs.

Use one shared lighting setup and a restrained horizontal camera drift. Keep all three visible rather than cutting too quickly between them. Optional product IDs may appear below each fitting in a separately composited caption layer. Hold the last 24 frames on the complete trio with space for “PETRODEK SYSTEMS”.

Loop: a 12-frame editorial cross-dissolve can return the trio/identity to the opening aerial. Avoid a reverse high-speed flight through the earlier products. The 40-second master has a clean end; the looped website edit is a separate deliverable.

## Blender production method

Use Blender 4.3+ with actual GLB exports from TankLab and Petrodek Assets. One Blender unit is one metre. The camera specification is Y-up Three.js space and the builder maps it once to Blender Z-up as (X, −Z, Y). Blender's glTF importer performs its own mesh-axis conversion; do not rotate imported meshes a second time.

The supplied `timeline.json` defines seven shots, exact frame ranges, four control points for position/target, fixed per-shot lenses, asset bindings and stage origins. `build_blender_timeline.py` creates a new scene, cameras, markers, lights, visibility cuts and PNG output settings. It does not delete existing scene objects or start a render. It refuses missing asset files unless `--layout-only` is explicitly selected. Layout-only output contains named empties, not substitute product geometry, and must not be mistaken for a finished film.

Separate stages provide room for sectional and product compositions: tank at the world origin; mechanical, foam and leg stages at Blender X=100, 200 and 300 m. Camera paths are initial blocking. Frame the imported models and perform collision/clearance checks before approving the shot. Keep actual part scale unchanged; adjust the cameras and documented asset origins.

### Frame workflow

- First approve representative stills at frames 0001, 0180, 0300, 0410, 0525, 0590, 0660, 0750, 0885, 1010 and 1176. These are review frames, not generated reference images.
- Render small 960 × 540 previews of every frame before the final master. Check each cut at its preceding/following frame.
- Render final frames as a resumable numbered PNG sequence; use EXR instead if compositing requires it. Use AgX, restrained motion blur after a readability check, and enough samples to keep thin metal and black folds stable.
- Assemble the approved frames into a 1080p website WebM and H.264 MP4 fallback. Keep audio absent. Create a poster from an approved aerial frame.
- Provide a mobile-specific crop/edit. The roof-leg trio will need a tighter sequence or vertical arrangement; a blind centre crop will lose products.

### Quality gates before publication

Preserve the inward rim angle, 40 mm compression-sheet overlap, downward channel legs, visible gauge-cover clamps, actual scissor hardware and the outside-fastened shunt strap. Remove software UI, selection outlines, labels not intended for the film, bypass conductors and rim-fire prototypes. Do not add emissions, lightning or fire-performance claims. Check shoe/shell contact, underside shunt placement, casing/liquid intersection and the combined foam/secondary mounting before final frames.

Keep the top-left headline safe area consistent with the actual landing-page layout; confirm at desktop and mobile breakpoints. The implementation should honour reduced-motion preferences by showing the poster. Use muted autoplay and playsinline for the normal hero, with the video paused when offscreen.

## Current completion status

The playback script, frame manifest and Blender rig builder are prepared. A layout-only `.blend` validates the seven-camera timeline. No production frames or final video are claimed. Full-tank/cutaway and combined foam/secondary GLB bindings must be supplied and reviewed before final rendering. Blender Bridge returned an account subscription/access block; the local cloud Blender can execute the rig builder independently.
