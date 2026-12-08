"""Check the 135 mm upper extension against the published snug fit."""
from pathlib import Path
import json,subprocess,math
r=Path(__file__).resolve().parent.parent;baseline='adb6bba'
def unpack(s):return json.JSONDecoder().raw_decode(s.split('=',1)[1].lstrip())[0]
old=unpack(subprocess.check_output(['git','show',baseline+':assets/lms-1000-octacore/rim-fit/installed-parts.js'],text=True));new=unpack((r/'installed-parts.js').read_text());fit=json.loads((r/'cad/fit-checks.json').read_text())
assert len(old)==len(new)==83
prior={p['name']:p for p in old};fixed=lowered=extended=0
for b in new:
 if b['kind']=='vapourBarrier':continue
 a=prior[b['name']]
 if b['kind']=='rubber':
  for axis in range(3):
   for extremum in [min,max]:
    assert abs(extremum(b['positions'][axis::3])-extremum(a['positions'][axis::3])+(0.135 if axis==1 else 0))<1e-7
  lowered+=1;continue
 assert a['indices']==b['indices'],b['name']
 for i,(before,after) in enumerate(zip(a['positions'],b['positions'])):
  if i%3!=1:expected=before
  elif a.get('item')=='2A':expected=before-(.135 if before<.0254-1e-6 else 0)
  elif a['kind'] in ['foam','rubber'] or (a['kind'] not in ['shell','context','rimThread'] and not a['meta'].get('joint','').startswith('LMS-1000-JT26.') and max(a['positions'][1::3])<.0254):expected=before-.135
  else:expected=before
  assert abs(after-expected)<1e-7,(b['name'],i,before,after,expected)
 if b.get('item')=='2A':extended+=1
 elif abs(min(b['positions'][1::3])-min(a['positions'][1::3])+.135)<1e-7:lowered+=1
 else:fixed+=1
foam=next(p for p in new if p['kind']=='foam');casing=next(p for p in new if p['kind']=='rubber');barrier=next(p for p in new if p['kind']=='vapourBarrier')
profile=casing['meta']['neutralProfileMM'];assert abs(sum(math.dist(a,b) for a,b in zip(profile,profile[1:]))-1200)<1e-6
assert all(abs(p[1]+338.6)<1e-7 for p in [profile[0],profile[-1]])
assert fit['holeRowToBarBottomMM']==305 and fit['holdDownOverallHeightMM']==800
assert abs(fit['holeRowYMM']-fit['barBottomYMM']-305)<1e-7
assert fit['liquidAboveRimBottomMM']==300 and abs(fit['foamImmersionMM']-25)<1
assert min(barrier['positions'][1::3])*1000<fit['holeRowYMM']-24
assert casing['meta']['gatherAllowanceMM']==0 and all(fit['checks'].values())
report={'baseline':baseline,'fixedMeshes':fixed,'loweredMeshes':lowered,'extendedUprights':extended,'upperExtensionMM':135,'overallHeightMM':800,'holeRowToBarBottomMM':305,'casingWidthMM':1200,'topSnug':True,'liquidAboveRimBottomMM':300,'foamImmersionMM':fit['foamImmersionMM'],'targetImmersionMM':25,'targetDifferenceMM':fit['foamImmersionMM']-25,'barrierColour':fit['barrierColour'],'nativeClashChecks':'passed','webGLVisualQA':False}
(r/'installation-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
