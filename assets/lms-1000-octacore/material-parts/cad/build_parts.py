"""Items 1 and 3, native mm. Regular octagon specified ACROSS FLATS."""
import sys,json,math
from pathlib import Path
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector
root=Path(__file__).resolve().parent;p=json.loads((root.parent/'part-spec.json').read_text())
a=p['item3']['acrossFlats']/2;d=a*(math.sqrt(2)-1);length=p['item3']['length']
verts=[(a,d),(d,a),(-d,a),(-a,d),(-a,-d),(-d,-a),(d,-a),(a,-d)]
profile=Part.Face(Part.makePolygon([V(x,y,-length/2) for x,y in verts+[verts[0]]]))
foam=profile.extrude(V(0,0,length))
r=p['item1'];rubber=Part.makeBox(r['width'],r['thickness'],r['length'],V(-r['width']/2,0,-r['length']/2))
spans=[]
for i,(x,y) in enumerate(verts):
 xx,yy=verts[(i+1)%8];dx,dy=xx-x,yy-y;n=(dy/math.hypot(dx,dy),-dx/math.hypot(dx,dy));dots=[vx*n[0]+vy*n[1] for vx,vy in verts];spans.append(max(dots)-min(dots))
assert all(abs(s-305)<1e-7 for s in spans)
assert foam.isValid() and rubber.isValid() and len(foam.Solids)==len(rubber.Solids)==1
assert len(foam.Faces)==10 and len(profile.OuterWire.Edges)==8
assert abs(rubber.Volume-1200*2*3000)<1e-5
assert abs(foam.Volume-8*a*a*math.tan(math.pi/8)*length)<1e-4
layout=p['comparisonLayout'];doc=A.newDocument('LMS1000_SealCasing_FoamBlock')
for key,name,shape,pos in [('Item1','Item 1 — Seal Casing / 1200 x 3000 x 2',rubber,V(layout['casingX'],0,0)),('Item3','Item 3 — Regular Octagonal Foam / 305 AF x 3000',foam,V(layout['foamX'],layout['foamY'],0))]:
 o=doc.addObject('Part::Feature',key);o.Label=name;o.Shape=shape;o.Placement.Base=pos;o.addProperty('App::PropertyString','Arrangement').Arrangement='Unassembled comparison layout; not installed seal geometry'
doc.recompute();doc.saveAs(str(root/'LMS-1000-Items-1-and-3.FCStd'))
(root.parent/'part-spec.js').write_text('// Generated from part-spec.json by cad/build_parts.py; dimensions in mm.\nexport const PART_SPEC='+json.dumps(p,separators=(',',':'))+';\n')
report={'units':'mm','checks':{'validSingleSolids':True,'rubberWidth1200':rubber.BoundBox.XLength==1200,'rubberThickness2':rubber.BoundBox.YLength==2,'rubberLength3000':rubber.BoundBox.ZLength==3000,'eightFlatFaces':len(foam.Faces)==10,'allFourAcrossFlatPairs305':all(abs(v-305)<1e-7 for v in spans),'foamLength3000':foam.BoundBox.ZLength==3000},'acrossFlatSpans':spans,'foamAreaMM2':profile.Area,'foamPerimeterMM':profile.OuterWire.Length,'foamAcrossCornersMM':2*math.hypot(a,d),'rubberVolumeMM3':rubber.Volume,'foamVolumeMM3':foam.Volume,'status':p['status']}
assert all(report['checks'].values());(root/'native-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
