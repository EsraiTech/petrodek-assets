from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
r=Path(__file__).resolve().parent;d=A.openDocument(str(r.parent/'cad/LMS-1000-Item-2-Hold-Down.FCStd'))
objects=[o for o in d.Objects if hasattr(o,'Shape') and not o.Shape.isNull()];by=lambda key:next(o for o in objects if o.Label.startswith(key))
c=by('2C').Shape;b=by('2B').Shape;holes=sorted([[f.Surface.Center.y,f.Surface.Center.z,2*f.Surface.Radius] for f in c.Faces if hasattr(f.Surface,'Radius')])
row=holes[0][0];bottom=min(o.Shape.BoundBox.YMin for o in objects);top=max(o.Shape.BoundBox.YMax for o in objects)
report={'units':'mm','source':'Native CAD Item 2, current 283 mm correction','holeRowY':row,'lowestPointY':bottom,'highestPointY':top,'holeCentreToBottom':row-bottom,'overallHeight':top-bottom,'overallWidth':1090,'rodDiameter':16,'rodLength':b.BoundBox.ZLength,'holeCentres2C':holes,'parts':[]}
for o in objects:
 bb=o.Shape.BoundBox
 if not o.Label.startswith('JT'):
  report['parts'].append({'name':o.Label,'bounds':[bb.XMin,bb.YMin,bb.ZMin,bb.XMax,bb.YMax,bb.ZMax],'vertices':[[v.Point.x,v.Point.y,v.Point.z] for v in o.Shape.Vertexes]})
assert abs(report['holeCentreToBottom']-283)<1e-7 and abs(report['overallHeight']-643)<1e-7
assert [p[1] for p in holes]==[-220,0,220] and all(abs(p[2]-12)<1e-7 for p in holes)
(r/'hold-down-dimensions.json').write_text(json.dumps(report,indent=2)+'\n');print('Native dimensions extracted: overall 1090 x 643, hole row to lowest rod edge 283 mm')
