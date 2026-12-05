"""Build exact native bolting-flat solids in mm and export one canonical spec."""
from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
r=Path(__file__).resolve().parent;s=json.loads((r.parent/'part-spec.json').read_text())
assert isinstance(s['holeDiameter'],(int,float)) and 0<s['holeDiameter']<s['width'],'Hole diameter must be specified'
assert s['holeCentresFromEnd']==[105,325,545]
V=A.Vector;doc=A.newDocument('OctacoreBoltingFlats');checks=[]
for i,t in enumerate(s['thicknesses']):
 shape=Part.makeBox(s['length'],s['width'],t,V(-s['length']/2,-s['width']/2,0))
 for x in s['holeCentresFromEnd']:
  shape=shape.cut(Part.makeCylinder(s['holeDiameter']/2,t,V(x-s['length']/2,0,0)))
 assert shape.isValid() and len(shape.Solids)==1
 expected=s['length']*s['width']*t-3*math.pi*(s['holeDiameter']/2)**2*t
 assert abs(shape.Volume-expected)<1e-5
 assert (shape.BoundBox.XLength,shape.BoundBox.YLength,shape.BoundBox.ZLength)==(650,40,t)
 obj=doc.addObject('Part::Feature','Flat'+str(t));obj.Label=f'Bolting Flat — 650 x 40 x {t} mm';obj.Shape=shape;obj.Placement.Base=V(0,i*100,0)
 checks.append({'thicknessMM':t,'validSingleSolid':True,'boundsMM':[650,40,t],'holeCentresFromEndMM':s['holeCentresFromEnd'],'holeDiameterMM':s['holeDiameter'],'volumeMM3':shape.Volume})
doc.recompute();doc.saveAs(str(r/'Octacore-Bolting-Flats.FCStd'))
(r.parent/'part-spec.js').write_text('export const SPEC='+json.dumps(s,separators=(',',':'))+';\n')
(r/'native-checks.json').write_text(json.dumps({'units':'mm','parts':checks,'pitchMM':220,'endMarginsMM':[105,105],'holeCentreFromSideMM':20},indent=2)+'\n')
print('Both native solids valid; dimensions and hole removal verified')
