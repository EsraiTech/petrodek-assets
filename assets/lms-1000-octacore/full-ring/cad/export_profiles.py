"""Read approved native profiles; create a drilled repeating rim-angle bay."""
from pathlib import Path
import json,sys,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
r=Path(__file__).resolve().parent.parent;doc=A.openDocument(str(r.parent/'rim-fit/cad/Octacore-Rim-Fit.FCStd'));profiles={}
for kind,prefix in [('rubber','Item 1'),('foam','Item 3'),('vapourBarrier','Primary Vapour Barrier')]:
 o=next(o for o in doc.Objects if o.Label.startswith(prefix));f=next(f for f in o.Shape.Faces if f.BoundBox.ZLength<1e-7 and abs(f.BoundBox.ZMax-1500)<1e-6);pts=[]
 edges=f.OuterWire.OrderedEdges
 for k,e in enumerate(edges):
  pp=e.discretize(Deflection=.02)
  if not k:
   nxt=edges[1].Vertexes
   if min((pp[0]-v.Point).Length for v in nxt)<min((pp[-1]-v.Point).Length for v in nxt):pp=pp[::-1]
  if pts and (pp[-1]-pts[-1]).Length<(pp[0]-pts[-1]).Length:pp=pp[::-1]
  pts.extend(pp if not pts else pp[1:])
 if (pts[-1]-pts[0]).Length<1e-7:pts.pop()
 profiles[kind]=[[p.x/1000,p.y/1000] for p in pts]
R=14720;n=84;angle=360/n
poly=[(10,75),(16,75),(16,119),(60,119),(60,125),(10,125)]
w=Part.makePolygon([A.Vector(R-x,y,0) for x,y in poly+[poly[0]]]);f=Part.Face(w);f.rotate(A.Vector(),A.Vector(0,1,0),-angle/2);sh=f.revolve(A.Vector(),A.Vector(0,1,0),angle)
for z in [-440,-220,0,220,440]:sh=sh.cut(Part.makeCylinder(6,20,A.Vector(R-35,115,z),A.Vector(0,1,0)))
assert sh.isValid() and len(sh.Solids)==1
vs,fs=sh.tessellate(.08);d={'profiles':profiles,'angleBay':{'positions':[v/1000 for p in vs for v in p],'indices':[i for t in fs for i in t]},'supportCount':n,'shellRadiusM':15,'rimDatumRadiusM':14.72}
(r/'profiles.json').write_text(json.dumps(d,separators=(',',':'))+'\n');(r/'profiles.js').write_text('export const PROFILES='+json.dumps(d,separators=(',',':'))+';\n');print({k:len(v) for k,v in profiles.items()})
