from pathlib import Path
import sys,subprocess,tempfile,json
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
r=Path(__file__).resolve().parent;repo=r.parents[3];revision='7d6e64d';oldfile=Path(tempfile.gettempdir())/'octacore-before-barrier.FCStd';oldfile.write_bytes(subprocess.check_output(['git','show',revision+':assets/lms-1000-octacore/assembly/cad/Octacore-First-Assembly.FCStd'],cwd=repo))
a=A.openDocument(str(oldfile));b=A.openDocument(str(r/'Octacore-First-Assembly.FCStd'));lookup=lambda d:{o.Label:o.Shape for o in d.Objects if hasattr(o,'Shape')};old=lookup(a);new=lookup(b);rows=[]
for name,s in old.items():
 t=new[name];shift=name.startswith('Bolting Flat — 650 x 40 x 3') or any(q in name for q in ['Head-side Washer','Bolt Hex Head','Fully Threaded Bolt / shaft'])
 x=s.copy()
 if shift:x.translate(A.Vector(.4,0,0))
 assert x.cut(t).Volume+t.cut(x).Volume<1e-5,name
 rows.append({'part':name,'deltaXMM':.4 if shift else 0,'geometryUnchangedApartFromRigidShift':True})
assert len(new)==len(old)+1
report={'baselineCommit':revision,'result':'All comparison checks passed','newPart':'Primary Vapour Barrier / 0.4 mm','originalParts':rows,'fastenerCountUnchanged':True}
(r/'barrier-preservation-checks.json').write_text(json.dumps(report,indent=2)+'\n');print('Barrier preservation checks passed: existing foam/casing/steel unchanged; rear flat and head-side hardware +0.4 mm only')
