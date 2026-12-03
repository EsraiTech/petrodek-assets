# Petrodek Assets

This is the dedicated visual-asset repository, separate from the TankLab app.

- Keep user-approved geometry and dimensions ahead of aesthetic changes.
- Read the relevant `.agents/skills/threejs-*` skill for reference reading, geometry, camera, materials, lighting and visual validation.
- Units are metres in Three.js; drawings and user dimensions are in millimetres. Convert once.
- Preserve Pxx identities from TankLab; name every structural part, connection and mounting datum explicitly.
- Keep assumptions in each asset README/spec. Do not invent or silently certify dimensions.
- For `assets/ddfr-rim-section`, use its spec and README as the current geometry contract. The lower-deck 20 mm measurement currently references the top surface.
- Use actual Three.js WebGL captures and numerical geometry checks; never treat a generated image as a dimensioned model.
- Keep source and capture scripts with renders and export evidence. Preserve third-party licenses.
- Do not commit original uploaded customer drawings, credentials, rejected renders or deployment archives.
- Do not modify or deploy the TankLab app as part of an asset-only change.

- For `assets/mekseal-1000-section`, retain the main three-scissor product identity while displaying one middle station. Read its README and TankLab provenance before modifying source snapshots. Never add a secondary seal to this primary-only asset without a user request.

- The private interactive asset viewer is recorded in `viewer-deployment.json`. Reuse that Site ID for viewer updates; it has a separate source checkout and publishing remote. Preserve owner-only access. Never replace either Git remote with the other or deploy the asset viewer to the TankLab Site.
