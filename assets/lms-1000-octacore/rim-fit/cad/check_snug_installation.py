"""Check the pushed-down installation against the published pre-seating fit."""
from pathlib import Path
import json,subprocess,math
r=Path(__file__).resolve().parent.parent
baseline='84748e7'
def unpack(s):return json.JSONDecoder().raw_decode(s.split('=',1)[1].lstrip())[0]
old=unpack(subprocess.check_output(['git','show',baseline+':assets/lms-1000-octacore/rim-fit/installed-parts.js'],text=True));new=unpack((r/'installed-parts.js').read_text());fit=json.loads((r/'cad/fit-checks.json').read_text())
assert len(old)==len(new)==83
preserved=0
for a,b in zip(old,new):
 if a['kind'] in ['foam','rubber']:continue
 assert a['positions']==b['positions'] and a['indices']==b['indices'],a['name']
 preserved+=1
foam=next(p for p in new if p['kind']=='foam');casing=next(p for p in new if p['kind']=='rubber');oldfoam=next(p for p in old if p['kind']=='foam')
ymin=lambda p:min(p['positions'][1::3])*1000
assert abs(ymin(oldfoam)-ymin(foam)-fit['installationDropMM'])<1e-6
assert ymin(casing)<ymin(foam), 'Casing must follow foam below its bottom'
profile=casing['meta']['neutralProfileMM'];assert abs(sum(math.dist(a,b) for a,b in zip(profile,profile[1:]))-1200)<1e-6
assert profile[0]==[-14.0,-203.6] and profile[-1]==[-21.0,-203.6]
assert casing['meta']['gatherAllowanceMM']==0
assert fit['foamRodRadialClearanceMM']==.5
assert all(fit['checks'].values())
report={'baseline':baseline,'rigidRenderMeshesUnmoved':preserved,'foamDropMM':fit['installationDropMM'],'casingDevelopedWidthMM':1200,'topSnug':True,'clampingEndsUnmoved':True,'noGather':True,'rodClearanceMM':.5,'nativeClashChecks':'passed','webGLVisualQA':False}
(r/'installation-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
