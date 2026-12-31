# The rim is the longest seam in the tank

These unlettered stills use TankLab’s 30 m double-deck model at a 76% level setting. The top view traces the open annulus. The wide frame leaves space for a headline. The detail isolates the rim angle and the exposed space between roof and shell.

For illustration, primary and secondary seals are hidden along with submerged shunts. Only the two structural rim-angle meshes are retained from the secondary assembly. The dark product surface is a visual reference 200 mm above the rim bottom. No seal or coloured band is drawn in the gap. The 15 m nominal shell radius and 14.72 m outer rim radius come from TankLab. The image depicts a design study, not an operating recommendation.

With Python Playwright and Chromium installed, run from this folder using a local built TankLab distribution (reference revision 30d1b61).

```sh
python render.py /path/to/tanklab/dist /tmp/open-rim 3200
```

For the single-deck overhead and banner only, use the following command. It retains the open rim and camera positions, selects bare pinned legs and hides the gauge pole cover and transition box. The slotted guide pole and underlying gauge well remain. The third double-deck detail stays unchanged.

```sh
python render.py /path/to/tanklab/dist /tmp/open-rim 3200 --sdfr
```

The script loads local modules into a headless Three.js WebGL scene. Camera coordinates use metres with Y up. Rendered PNGs stay outside the repository.

## Upright website banner

Use the same bare-leg single deck for a 5:2 exterior view. The orthographic camera looks down about 8 degrees, with the tank on the right and space for page text on the left. A longer ground plane and soft foundation shading are specific to this camera.

```sh
python render.py /path/to/tanklab/dist /tmp/open-rim 4000 --upright
```

## Aluminium dome banner

Run the following from this directory with the same inputs.

```sh
python render.py /path/to/tanklab/dist /tmp/open-rim 4000 --dome
```

The 5:2 composition retains the 30 m tank, single deck, outer stair and walkway. The fixed roof uses a conceptual 4.5 m rise above a 15.1 m radius support ring at elevation 13.02 m. Six rows form 288 triangular aluminium panels with raised battens, hub covers and 48 perimeter shoes. The original gauging platform, rolling ladder and hinge hardware stay in place. A proposed weather hood covers a trimmed opening in the dome, aligned with the platform's ladder entry. The original platform outer rail remains in front of the doorway when viewed from outside. People approach from either side.

A separate inclined flight rises from the perimeter walk to a guarded turning landing at 13.48 m, followed by a stepped run to the crown. The reference photo guides the silhouette. The entry arrangement and stair dimensions are illustrative. The dome option renders the banner, the entry, the stair and two junction views. Add `--junction-only` to render just those two views.

The approach flight sits outboard of the 16.15 m walkway edge. Its lower shoes bear on an added curved landing at the 11.45 m walkway elevation. A gap in the existing outer rail opens onto that landing. The two rail ends return to the sides of the approach. A wider upper landing turns through 90 degrees to the crown stair. These changes apply to the website illustration only.

This is an exterior illustration. Panel layout, access, support loads, ventilation, gauge penetrations and clearances require project engineering before fabrication.
