"""Compare against pre-extension native CAD from Git; verify preserved dimensions."""
from pathlib import Path
import sys,json,subprocess,tempfile
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
r=Path(__file__).resolve().parent;repo=r.parents[2];revision='00fb415';base=r.parent
oldfile=Path(tempfile.gettempdir())/'octacore-hold-before-extension.FCStd';oldfile.write_bytes(subprocess.check_output(['git','show',revision+':assets/lms-1000-octacore/cad/LMS-1000-Item-2-Hold-Down.FCStd'],cwd=repo))
a=A.openDocument(str(oldfile));b=A.openDocument(str(r/'LMS-1000-Item-2-Hold-Down.FCStd'))
old={o.Label:o.Shape for o in a.Objects if hasattr(o,'Shape')};new={o.Label:o.Shape for o in b.Objects if hasattr(o,'Shape')};checks=[]
def same(x,y):return x.cut(y).Volume+y.cut(x).Volume<1e-5
for label,x in old.items():
 y=new[label]
 if label.startswith('2A'):
  assert abs(y.BoundBox.YMin-x.BoundBox.YMin+22)<1e-7 and abs(y.BoundBox.YMax-x.BoundBox.YMax)<1e-7
  holes=lambda s:sorted((f.Surface.Center.y,f.Surface.Center.z,f.Surface.Radius) for f in s.Faces if hasattr(f.Surface,'Radius'))
  assert holes(x)==holes(y)
  checks.append({'part':label,'change':'Lower body extended 22 mm; upper datum and transverse bore unchanged'})
 elif label.startswith('2B') or label.startswith(('JT05','JT06')):
  t=x.copy();t.translate(A.Vector(0,-22,0));assert same(t,y),label;checks.append({'part':label,'change':'Rigid translation Y=-22 mm; all dimensions unchanged'})
 else:
  assert same(x,y),label;checks.append({'part':label,'change':'Geometry unchanged'})
A.closeDocument(a.Name);A.closeDocument(b.Name)
oldassembly=Path(tempfile.gettempdir())/'octacore-assembly-before-extension.FCStd';oldassembly.write_bytes(subprocess.check_output(['git','show',revision+':assets/lms-1000-octacore/assembly/cad/Octacore-First-Assembly.FCStd'],cwd=repo))
a=A.openDocument(str(oldassembly));b=A.openDocument(str(base/'assembly/cad/Octacore-First-Assembly.FCStd'))
getfoam=lambda d:next(o.Shape for o in d.Objects if o.Label.startswith('Item 3'))
f=getfoam(a).copy();f.translate(A.Vector(0,-22,0));assert same(f,getfoam(b));checks.append({'part':'Item 3 Foam Block','change':'Rigid translation Y=-22 mm; 305 mm octagon and 3000 mm length unchanged'})
for label in [o.Label for o in a.Objects if o.Label.startswith(('Bolting Flat','LMS-1000-JT'))]:
 x=next(o.Shape for o in a.Objects if o.Label==label);y=next(o.Shape for o in b.Objects if o.Label==label);assert same(x,y),label
checks.append({'part':'Bolting flats and JT23–JT25 hardware','change':'All native geometry and poses unchanged'})
report={'baselineCommit':revision,'units':'mm','checks':checks,'result':'All preservation comparisons passed','casingException':'Blank still 1200 mm; installed path increases to 1213.6359 mm, with approximately 1.1363% geometric stretch recorded separately'}
(r/'lower-extension-comparison.json').write_text(json.dumps(report,indent=2)+'\n');print('Preservation checks passed: fixed 2C/top mount/holes/stock; lower body +22 mm; rod and foam Y=-22 mm')
