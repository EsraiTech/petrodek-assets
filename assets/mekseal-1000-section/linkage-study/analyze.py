"""JT07 synthesis in mm; run with Python, NumPy, SciPy, Matplotlib, openpyxl.

This solves shoe elevation from rigid links and unilateral toe contact. It does
not lock shoe Y. Loads, friction, compliance and 3D clashes are outside the model.
"""
import os
os.environ.setdefault('MPLCONFIGDIR', '/tmp/mekseal-mpl')
import csv
import hashlib
import json
from pathlib import Path
import numpy as np
from scipy.optimize import differential_evolution, minimize_scalar
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

HERE = Path(__file__).resolve().parent
ASSET = HERE.parent
BASIS = json.loads((ASSET / 'motion-study-basis.json').read_text())
# Retained source dimensions. The source hashes below identify the factories.
T = 2.0
TOE_R = 50 / (np.pi / 2)
OUTER_R = TOE_R + T / 2
L = 500 - 15                    # P09 end pivot to straight/toe tangent
K = T / 2 + TOE_R - 15         # toe-circle centre offset from pivot axis
SHOE_INSET = .5 + 1.2192 + 2 + 30  # shell allowance, P01, P07 and flange
C_X = 30.0                     # JT06 outward from rim shell-facing surface
C_Y = 20.0                     # above upper deck
SHOE_TOP = 125 + BASIS['shoeTopAboveRimAngle']
A_TARGET = SHOE_TOP - (175 - 25 + 25 / np.sqrt(2) + 37.5)
DELTA = A_TARGET - C_Y
G = np.linspace(100, 350, 25001)
BORE = 10.5                    # existing review clearance, not approved

def theta(g, contact_offset=0):
    # Reversed P09 facing, as accepted. Toe touches rim's shell-facing plane.
    # min toe x = Ax + K*cos(theta) - L*sin(theta) - OUTER_R.
    return np.arcsin((np.asarray(g)-SHOE_INSET-OUTER_R-contact_offset)
                     / np.hypot(L, K)) + np.arctan2(K, L)

def solve(g, a, b, contact_offset=0):
    """a=JT05->JT07 on P09; b=JT06->JT07 on P10, same hole line.

    Pin X is fixed by the two surfaces and the toe determines P09 angle.
    Circle closure then determines shoe Y, using crossing below JT06.
    """
    g = np.asarray(g)
    th = theta(g, contact_offset)
    ax = g - SHOE_INSET
    xx = ax - a*np.sin(th)
    rad = b*b - (xx-C_X)**2
    if np.min(rad) <= 0:
        return None
    xy = C_Y - np.sqrt(rad)
    ay = xy + a*np.cos(th)
    return dict(gap=g, theta=th, ax=ax, ay=ay, xx=xx, xy=xy,
                drift=ay-A_TARGET, rad=rad)

def objective(p, grid, contact_offset=0):
    s = solve(grid, *p, contact_offset)
    return 1e5 if s is None else float(np.max(np.abs(s['drift'])))

def optimize(contact_offset=0):
    grid = np.linspace(100, 350, 1001)
    # Hole envelopes only; positive edge ligament is NOT a strength criterion.
    bounds = [(20, 500-15-BORE/2), (20, 300-20-BORE/2)]
    candidates = [differential_evolution(objective, bounds,
                   args=(grid, contact_offset), seed=seed, tol=1e-11,
                   polish=True) for seed in [7, 23]]
    result = min(candidates, key=lambda r:r.fun)
    a, b = result.x
    s = solve(G, a, b, contact_offset)
    return dict(p09PivotPitch=float(a), p10PivotPitch=float(b),
                p09FromTop=float(15+a), p10FromTop=float(20+b),
                maxAbsDrift=float(np.max(np.abs(s['drift']))),
                peakToPeakDrift=float(np.ptp(s['drift'])))

OPT = optimize()
# Search a 0.1 mm drawing grid near the continuous optimum. This is nominal
# dimension precision, not an approved fabrication tolerance.
rounded = []
for a in np.arange(np.floor(OPT['p09PivotPitch']*10)/10-1,
                   np.floor(OPT['p09PivotPitch']*10)/10+1.001, .1):
    for b in np.arange(np.floor(OPT['p10PivotPitch']*10)/10-1,
                       np.floor(OPT['p10PivotPitch']*10)/10+1.001, .1):
        rounded.append((objective((a,b), G), a, b))
err, A, B = min(rounded)
S = solve(G, A, B)
cross_angle = np.arctan2(S['ax']-S['xx'], S['ay']-S['xy']) + np.arctan2(S['xx']-C_X, C_Y-S['xy'])
# Away from collinear links; this is a geometric margin, not a force rating.
toggle_margin = np.minimum(np.abs(cross_angle), np.pi-np.abs(cross_angle))
shaft_residual = np.max(np.abs(np.hypot(S['xx']-C_X, S['xy']-C_Y)-B))
toe_residual = np.max(np.abs(S['ax']+K*np.cos(S['theta'])-L*np.sin(S['theta'])-OUTER_R))
assert shaft_residual < 1e-9 and toe_residual < 1e-9
assert np.min(S['rad']) > 0
assert err <= BASIS['studyCriteria']['verticalDriftAcceptanceTolerance']
# Independent sampled toe-profile support check (actual quarter-circle outline).
toe_errors=[]
for g in [100,200,300,350]:
    th = float(theta(g))
    u = np.linspace(0,np.pi/2,20001)
    x = K-OUTER_R*np.cos(u)
    y = -L-OUTER_R*np.sin(u)
    minimum = np.min(g-SHOE_INSET+x*np.cos(th)+y*np.sin(th))
    toe_errors.append(float(abs(minimum)))
assert max(toe_errors) < 1e-6

def table_row(g):
    s=solve(float(g),A,B)
    return [g, float(np.degrees(s['theta'])),float(s['ay']),
            float(SHOE_TOP+s['drift']),float(s['drift']),
            float(s['xx']),float(s['xy'])]

headers=['Rim space mm','P09 angle from vertical deg','JT05 elevation mm',
         'Shoe top above deck mm','Shoe vertical error mm','JT07 radial X mm','JT07 elevation mm']
rows=[table_row(float(g)) for g in np.arange(100,350.001,.1)]
with (HERE/'JT07_Gap_Sweep.csv').open('w',newline='') as f:
    w=csv.writer(f);w.writerow(headers);w.writerows(rows)

REPORT={
 'status':'PASS user-accepted ±1 mm theoretical criterion; contact/load/3D release checks pending',
 'units':'mm',
 'topology':'JT05 shoe pin; JT06 rim pin; JT07 crossing; JT12 P09 toe slides on rim plane',
 'contactStatus':'JT12 mating condition remains provisional in TankLab register; confirm before fabrication',
 'target':{'shoeTopAboveDeck':SHOE_TOP,'shoeTopAboveAngle':100,
           'JT05AboveDeck':A_TARGET,'JT06AboveDeck':C_Y,'gapRange':[100,350]},
 'continuousOptimum':OPT,
 'roundedReviewCandidate':{'p09FromStraightTop':float(15+A),'p09JT05toJT07':float(A),
  'p09CrossingLocalY':float(235-A),'p09CrossingLocalX':15,
  'p10FromTop':float(20+B),'p10JT06toJT07':float(B),'p10CrossingLocalY':float(130-B),
  'boreDiameterReviewOnly':BORE,'maxAbsDrift':float(err),
  'driftMin':float(np.min(S['drift'])),'driftMax':float(np.max(S['drift'])),
  'peakToPeakDrift':float(np.ptp(S['drift']))},
 'checks':{'denseSweepSamples':len(G),'step':.01,'shaftClosureResidual':float(shaft_residual),
  'toePlaneResidual':float(toe_residual),'sampledToeSupportError':max(toe_errors),
  'minCrossingAngleDegrees':float(np.degrees(np.min(toggle_margin))),
  'p09HoleEdgeLigament':15-BORE/2,'p10LowerEndLigament':300-(20+B)-BORE/2},
 'contactAllowanceSensitivity':{'offset4mmOptimum':optimize(4),
   'fixedCandidateAt4mmMaxDrift':objective((A,B),G,4),
   'warning':'4 mm source display clearance is not used as a physical contact plane in the main solution'},
 'limits':['Planar rigid kinematics only; not a spring/contact-force or structural validation',
  'No artificial Y lock; shoe height is solved from circle closure and toe support',
  'User accepted +/-1 mm theoretical variation; no new holes applied to manufactured factories or live viewer',
  'Joint clearance, friction, deflection, wear, full 3D swept clashes and unequal-gap three-station coupling not included',
  'Existing P10 midpoint hole must be omitted on any new candidate part, not left as an unreviewed additional hole'],
 'holeLocationSensitivity':{'pitchErrorsPlusMinus0_5mmWorstAbsDrift':max(objective((A+da,B+db),G) for da in [-.5,.5] for db in [-.5,.5]),
   'note':'Illustrative tolerance sensitivity only; not a prescribed tolerance. Pin clearance and other errors excluded.'},
 'sourceSHA256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in
    [ASSET/'tanklab'/f for f in ['shoe-scissor.js','rim-scissors.js','primary-seal.js','shoe-bracket.js','shoe-plate.js']]}
}
(HERE/'JT07_Analysis.json').write_text(json.dumps(REPORT,indent=2)+'\n')

wb=Workbook(); ws=wb.active;ws.title='Hole proposal'
for row in [
 ['JT07 fixed-hole proposal','REVIEW ONLY - zero drift not achieved'],
 ['Units','mm'],['P09 JT07 from straight top',15+A],['P09 JT05 to JT07 pitch',A],
 ['P09 transverse hole centre','15 mm from flange free edge, retained'],
 ['P10 JT07 from top',20+B],['P10 JT06 to JT07 pitch',B],
 ['P10 existing centre hole','Replace 150 mm-from-top hole; do not retain without review'],
 ['JT07 pin','10 x 130; 2 oversized washers + cotter'],
 ['Bore diameter',f'{BORE} mm provisional, unchanged review allowance'],
 ['Maximum vertical error',err],['Peak-to-peak vertical travel',float(np.ptp(S['drift']))],
 ['Approved shoe top above rim angle',100],['Target shoe top above upper deck',SHOE_TOP],
 ['Acceptance tolerance','±1 mm theoretical; user accepted'],['JT12 toe interface','Provisional; confirmation required for release'],
 ['Model scope','Planar geometry; not manufacturing/structural release']]:ws.append(row)
sw=wb.create_sheet('Gap sweep');sw.append(headers)
for row in rows:sw.append(row)
for sheet in wb:
    sheet.freeze_panes='A2';sheet.auto_filter.ref=sheet.dimensions
    for cell in sheet[1]:cell.font=Font(bold=True,color='FFFFFF');cell.fill=PatternFill('solid',fgColor='19384A')
    for col in sheet.columns:
        sheet.column_dimensions[col[0].column_letter].width=min(65,max(24,max(len(str(c.value or '')) for c in col)+2))
wb.save(HERE/'JT07_Hole_Proposal.xlsx')

plt.rcParams.update({'font.size':10,'axes.spines.top':False,'axes.spines.right':False})
with PdfPages(HERE/'JT07_Linkage_Analysis.pdf') as pdf:
    fig=plt.figure(figsize=(11.69,8.27));fig.suptitle('Mekseal 1000 | JT07 linkage analysis',fontsize=20,x=.07,ha='left')
    ax=fig.add_axes([.08,.46,.86,.37]);ax.plot(G,S['drift'],color='#176788',lw=2)
    ax.axhline(0,color='#333',lw=.7);ax.set(xlabel='Rim space (mm)',ylabel='Shoe vertical error (mm)',xlim=(100,350))
    ax.grid(alpha=.2)
    text=(f'Fixed-hole review candidate: P09 {15+A:.1f} mm from straight top; P10 {20+B:.1f} mm from top.\n'
          f'Pin-to-pin pitches: JT05-JT07 {A:.1f} mm; JT06-JT07 {B:.1f} mm.\n'
          f'Maximum absolute height error {err:.3f} mm; total vertical travel {np.ptp(S["drift"]):.3f} mm.\n'
          f'Continuous optimum still has {OPT["maxAbsDrift"]:.3f} mm maximum error: exact zero drift is infeasible\n'
          'with the retained same-line hole axes, bracket datums and curved-toe contact.\n\n'
          'The shoe Y coordinate is solved, not locked. JT12 contact is provisional. No production holes changed.\n'
          'The user accepted +/-1 mm theoretical variation. Contact, tolerance and load checks remain for release.')
    fig.text(.08,.37,text,va='top',linespacing=1.65)
    pdf.savefig(fig);fig.savefig(HERE/'JT07_Drift.png',dpi=150);plt.close(fig)

    fig,axs=plt.subplots(1,4,figsize=(11.69,8.27),sharey=True)
    fig.suptitle('Solved poses | one middle station | schematic, millimetres',fontsize=16)
    for ax,g in zip(axs,[100,200,300,350]):
        s=solve(g,A,B);th=s['theta'];ay=s['ay'];axp=s['ax']
        ax.axvline(0,color='#79838b');ax.axvline(g,color='#79838b');ax.axhline(0,color='#aaa',lw=.5)
        # P09 pivot to straight end, plus actual quarter-circle outer toe.
        ax.plot([axp,axp-15*np.cos(th)-L*np.sin(th)],
                [ay,ay+15*np.sin(th)-L*np.cos(th)],color='#24617f',lw=3)
        u=np.linspace(0,np.pi/2,100);x=K-OUTER_R*np.cos(u);y=-L-OUTER_R*np.sin(u)
        ax.plot(axp+x*np.cos(th)+y*np.sin(th),ay-x*np.sin(th)+y*np.cos(th),color='#24617f',lw=2)
        vx=(s['xx']-C_X)/B;vy=(s['xy']-C_Y)/B
        ax.plot([C_X,C_X+280*vx],[C_Y,C_Y+280*vy],color='#ac6625',lw=3)
        ax.scatter([axp,C_X,s['xx']],[ay,C_Y,s['xy']],s=35,c=['#24617f','#ac6625','#222'],zorder=5)
        ax.set_title(f'Gap {g} mm\nHeight error {float(s["drift"]):+.3f} mm')
        ax.set_aspect('equal');ax.set_xlim(-20,370);ax.set_ylim(-550,100);ax.set_xlabel('Radial distance')
    axs[0].set_ylabel('Elevation above upper deck')
    fig.text(.08,.08,'Blue: P09 with curled toe on rim plane. Ochre: paired P10 projected as one link. Black dot: JT07.\n'
             'Rim plane X=0; shell X=gap. Shaft axes are out of the page. Not a full 3D collision or load check.',linespacing=1.6)
    pdf.savefig(fig);plt.close(fig)

    fig=plt.figure(figsize=(11.69,8.27));fig.suptitle('JT07 drilling proposal | review only',fontsize=19)
    for i,(name,length,first,cross,width) in enumerate([('P09 Shoe Scissor',500,15,15+A,30),('P10 Rim Scissors',300,20,20+B,40)]):
        ax=fig.add_axes([.08+i*.46,.30,.35,.52]);ax.add_patch(plt.Rectangle((0,0),width,length,fill=False,color='#354653'))
        ax.scatter([width/2]*2,[length-first,length-cross],s=80,facecolors='white',edgecolors='#354653')
        for d,label in [(first,f'End pivot: {first:.1f}'),(cross,f'JT07: {cross:.1f}')]:
            ax.annotate('',xy=(width+18,length),xytext=(width+18,length-d),arrowprops=dict(arrowstyle='<->'))
            ax.text(width+23,length-d/2,label,va='center',fontsize=10)
        ax.set_title(name);ax.set_aspect('equal');ax.set_xlim(-15,190);ax.set_ylim(-30,length+30);ax.axis('off')
    fig.text(.08,.20,f'P09 dimension starts at the STRAIGHT top end, not the toe tip. JT07 lies on the existing end-pivot hole line.\n'
      f'P09: one crossing axis through both 30 mm side flanges. P10: identical hole on both paired members.\n'
      f'Existing P10 150 mm-from-top midpoint hole is superseded in the candidate. Review bore diameter {BORE} mm.\n'
      'Sketches show longitudinal locations only; thickness, bend details and transverse hole form are not release drawings.\n'
      'Check edge strength, pin grip, washer/return clearance, spring loads and full swept envelope before fabrication.',linespacing=1.7)
    pdf.savefig(fig);plt.close(fig)
print(json.dumps({k:REPORT[k] for k in ['continuousOptimum','roundedReviewCandidate','checks']},indent=2))
