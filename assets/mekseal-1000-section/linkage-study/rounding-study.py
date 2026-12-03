"""Whole-mm JT07 nominal-hole study; does not prescribe fabrication tolerances."""
import os
os.environ.setdefault('MPLCONFIGDIR','/tmp/mekseal-mpl')
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from openpyxl import Workbook
P=Path(__file__).resolve().parent
R=50/(np.pi/2);K=R-14
DELTA=225-(175-25+25/np.sqrt(2)+37.5)-20

def drift(g,a,b):
    t=np.arcsin((g-33.7192-R-1)/np.hypot(485,K))+np.arctan2(K,485)
    rad=b*b-(g-63.7192-a*np.sin(t))**2
    return a*np.cos(t)-np.sqrt(np.maximum(rad,0))-DELTA,rad

# Exhaustive integer-pitch screening over non-overlapping-hole envelopes.
# Every coarse-grid error is a lower bound on full-range maximum error.
coarse=np.linspace(100,350,1001);bs=np.arange(11,275)[:,None];screen=[]
for a in range(11,480):
    d,rad=drift(coarse,a,bs)
    errs=np.max(abs(d),axis=1);errs[np.min(rad,axis=1)<=0]=np.inf
    for j,e in enumerate(errs):
        if np.isfinite(e):screen.append((float(e),a,int(bs[j,0])))
screen.sort();dense=np.linspace(100,350,25001)
upper,a,b=screen[0];d,_=drift(dense,a,b);upper=float(max(abs(d)))
# Only these can beat the current fully checked candidate.
contenders=[x for x in screen if x[0]<=upper+1e-9]
checked=[]
for _,a,b in contenders:
    d,rad=drift(dense,a,b)
    assert min(rad)>0
    checked.append((float(max(abs(d))),a,b))
best=min(checked)
rows=[]
for label,a,b in [('Previous decimal proposal',234.9,233.1),('Nearest whole mm',235,233),('Best whole mm',best[1],best[2])]:
    d,_=drift(dense,a,b)
    rows.append({'option':label,'P09FromStraightTop':float(15+a),'P10FromTop':float(20+b),
     'JT05toJT07':float(a),'JT06toJT07':float(b),'minHeightError':float(min(d)),
     'maxHeightError':float(max(d)),'maxAbsHeightError':float(max(abs(d))),
     'meetsAccepted1mmTheoreticalCriterion':bool(max(abs(d))<=1)})
assert best[1:]==(236,234)
result={'units':'mm','status':'Whole-mm proposal; no relaxation of accepted ±1 mm criterion approved',
 'gapRange':[100,350],'screenedIntegerPairs':469*264,'coarseSamples':1001,'denseSamples':25001,
 'candidatesNeedingDenseComparison':len(contenders),'options':rows,
 'nominalVersusTolerance':'Nominal whole-mm dimensions do not establish achievable fabrication tolerance.',
 'existingAssumptions':'Same planar toe-contact, bracket and shoe datums as JT07_Analysis.json; forces, clearance and deflection excluded.'}
(P/'JT07_Whole_mm_Comparison.json').write_text(json.dumps(result,indent=2)+'\n')
wb=Workbook();ws=wb.active;ws.title='Whole mm comparison';ws.append(list(rows[0]))
for r in rows:ws.append(list(r.values()))
ws.freeze_panes='A2';ws.auto_filter.ref=ws.dimensions
for col in ws.columns:ws.column_dimensions[col[0].column_letter].width=32
ws.append([]);ws.append(['Status',result['status']]);ws.append(['Tolerance',result['nominalVersusTolerance']])
wb.save(P/'JT07_Whole_mm_Comparison.xlsx')
fig,ax=plt.subplots(figsize=(11.69,8.27));fig.subplots_adjust(top=.82,bottom=.35,left=.10,right=.95)
for label,a,b in [('Previous decimal',234.9,233.1),('Whole-mm proposal',236,234)]:
    d,_=drift(dense,a,b);ax.plot(dense,d,label=label,lw=2)
ax.axhline(1,color='#a44',ls='--',lw=.8);ax.axhline(-1,color='#a44',ls='--',lw=.8)
ax.set(xlabel='Rim space (mm)',ylabel='Theoretical shoe height error (mm)',xlim=(100,350));ax.grid(alpha=.2);ax.legend()
fig.suptitle('Mekseal 1000 | Whole-millimetre JT07 hole locations',fontsize=18,y=.94)
r=rows[-1]
fig.text(.10,.25,'PROPOSED: P09 251 mm from straight top; P10 254 mm from top.\n'
 'Pin-to-crossing pitches: P09 236 mm; P10 234 mm. End-pivot holes remain 15 / 20 mm from top.\n'
 f'Predicted height error: {r["minHeightError"]:+.3f} to {r["maxHeightError"]:+.3f} mm across 100–350 mm rim space.\n'
 'This exceeds the accepted +/-1 mm theoretical criterion; +/-1.2 mm would cover the nominal calculation.\n'
 'No acceptance-limit change or production-hole change has been made.\n'
 'Nominal dimension rounding is separate from fabrication tolerance. Clearance, load and deflection remain excluded.',
 va='top',linespacing=1.7,fontsize=11)
fig.savefig(P/'JT07_Whole_mm_Comparison.pdf');plt.close(fig)
print(json.dumps(result,indent=2))
