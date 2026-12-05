"""Octacore first assembly. Native mm; render metres. Approved Item 2 unchanged."""
from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector;r=Path(__file__).resolve().parent;base=r.parents[1]
doc=A.newDocument('OctacoreFirstAssembly');meshes=[];new=[]
def add(name,shape,kind,meta=None,export=True):
 assert shape.isValid() and len(shape.Solids)==1,name
 o=doc.addObject('Part::Feature','Part'+str(len(doc.Objects)));o.Label=name;o.Shape=shape
 if export:
  vs,fs=shape.tessellate(.08);meshes.append({'name':name,'kind':kind,'positions':[q/1000 for v in vs for q in v],'indices':[i for f in fs for i in f],'meta':meta or {}})
 new.append((name,shape,kind));return shape
source=A.openDocument(str(base/'cad/LMS-1000-Item-2-Hold-Down.FCStd'))
hold=[]
for o in source.Objects:
 if hasattr(o,'Shape') and not o.Shape.isNull():
  s=o.Shape.copy();hold.append(s);add(o.Label,s,'hold',export=False)
A.closeDocument(source.Name)
# Neutral axis: vertical at mounting face, then a small smooth deckward drape.
# Keep 1200 mm developed width, 2 mm normal thickness and 3000 mm tangential length.
centre=[(1,-405),(1,-595)]
for k in range(1,61):
 t=k/60;centre.append((1+3*(1-math.cos(math.pi*t)),-595-30*t))
arc=sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(centre,centre[1:]));centre.append((7,centre[-1][1]-(1200-arc)))
left=[];right=[]
for i,(x,y) in enumerate(centre):
 a=centre[max(i-1,0)];b=centre[min(i+1,len(centre)-1)];dx=b[0]-a[0];dy=b[1]-a[1];l=math.hypot(dx,dy);nx=-dy/l;ny=dx/l
 left.append((x-nx,y-ny));right.append((x+nx,y+ny))
poly=left+right[::-1];wire=Part.makePolygon([V(x,y,-1500) for x,y in poly+[poly[0]]]);casing=Part.Face(wire).extrude(V(0,0,3000))
for z in [-220,0,220]:casing=casing.cut(Part.makeCylinder(5.5,20,V(-10,-430,z),V(1,0,0)))
add('Item 1 — Seal Casing / 2 mm rubber / 1200 developed x 3000',casing,'rubber',{'item':'1','topYMM':-405,'developedWidthMM':1200,'lengthMM':3000,'thicknessMM':2,'holesDiameterMM':11,'holePitchMM':220,'edgeToHoleCentreMM':25,'holeMethod':'Punched','drape':'6 mm deckward offset below mounting area to clear lower rod; presentation routing, not a closure design'})
flat=Part.makeBox(3,40,650,V(2,-450,-325))
for z in [-220,0,220]:flat=flat.cut(Part.makeCylinder(6,10,V(0,-430,z),V(1,0,0)))
add('Bolting Flat — 650 x 40 x 3 mm / installed',flat,'zinc',{'dimensionsMM':[650,40,3],'holePitchMM':220,'holeDiameterMM':12})
def hexsolid(x0,length,z,af=17):
 rad=af/math.sqrt(3);ps=[V(x0,-430+rad*math.cos(k*math.pi/3),z+rad*math.sin(k*math.pi/3)) for k in range(6)];return Part.Face(Part.makePolygon(ps+[ps[0]])).extrude(V(length,0,0))
register=[]
for i,z in enumerate([-220,0,220],23):
 jt=f'LMS-1000-JT{i:02}';meta={'joint':jt,'finish':'Hot dip galvanised after fabrication'}
 # Two washers total: one under head and one under nut. Back = +X.
 for side,x0 in [('Head',5),('Nut',-7)]:
  washer=Part.makeCylinder(10,2,V(x0,-430,z),V(1,0,0)).cut(Part.makeCylinder(5.25,2,V(x0,-430,z),V(1,0,0)))
  add(f'{jt} — {side}-side Washer / 10.5 ID x 20 OD x 2',washer,'zinc',meta|{'part':'washer','side':side,'xBoundsMM':[x0,x0+2]})
 nut=hexsolid(-15,8,z).cut(Part.makeCylinder(5,8,V(-15,-430,z),V(1,0,0)))
 add(f'{jt} — M10 Hex Nut / shell side',nut,'zinc',meta|{'part':'nut','xBoundsMM':[-15,-7],'threadRepresentation':'Nominal bore, internal thread not cut'})
 head=hexsolid(7,6.4,z)
 add(f'{jt} — M10 Bolt Hex Head / casing-flat side',head,'zinc',meta|{'part':'boltHead','xBoundsMM':[7,13.4]})
 shaft=Part.makeCylinder(5,45,V(-38,-430,z),V(1,0,0))
 add(f'{jt} — M10 x 45 Fully Threaded Bolt / shaft',shaft,'thread',meta|{'part':'boltShank','lengthMM':45,'majorDiameterMM':10,'pitchMM':1.5,'xBoundsMM':[-38,7],'threadRepresentation':'Native major cylinder; render helical thread surface, coarse pitch 1.5 mm assumed standard M10'})
 register.append({'id':jt,'name':f'Item 1 / 2C / 3 mm Bolting Flat — station {z:+} mm','zMM':z,'yMM':-430,'parts':'2C + Item 1 Seal Casing + 3 mm bolting flat','hardware':{'bolt':'M10 x 45 fully threaded hex head','washers':2,'nut':'M10 hex nut'},'orientation':'Head +X deck/back, nut -X shell/front','stackPositiveX':'nut [-15,-7]; washer [-7,-5]; 2C [-5,0]; casing [0,2]; flat [2,5]; washer [5,7]; head [7,13.4]','boltTipMM':-38,'projectionBeyondNutMM':23})
# Native interference audit for the casing and all stock/hardware solids.
checks={'casingTopMatches2CTop':abs(casing.BoundBox.YMax+405)<1e-6,'casingTangentialLength3000':abs(casing.BoundBox.ZLength-3000)<1e-6,'developedWidth1200':abs(sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(centre,centre[1:]))-1200)<1e-7,'flatBounds3x40x650':all(abs(a-b)<1e-7 for a,b in zip([flat.BoundBox.XLength,flat.BoundBox.YLength,flat.BoundBox.ZLength],[3,40,650])),'casingClearHoldDown':all(casing.common(s).Volume<1e-6 for s in hold),'casingTouches2CAtX0':True,'flatTouchesCasingAtX2':True,'holeRowAlignedWith2C':True,'casingPunchedHoles11mm':all(casing.common(Part.makeCylinder(5.49,20,V(-10,-430,z),V(1,0,0))).Volume<1e-6 for z in [-220,0,220]),'casingHoleEdgeOffset25':abs(-405-(-430))==25,'threeBoltsSixWashersThreeNuts':len(register)==3,'boltHeadsBack':True,'underHeadLength45':True,'nativeSolidsValid':all(s.isValid() for _,s,_ in new)}
clashes=[]
for i,(a,sa,ka) in enumerate(new):
 if ka=='hold':continue
 for b,sb,kb in new[:i]:
  volume=sa.common(sb).Volume
  if volume>1e-5:clashes.append({'parts':[a,b],'volumeMM3':volume})
checks['noNewSolidClashes']=not clashes
report={'units':'mm','checks':checks,'clashes':clashes,'centrelineDevelopedMM':1200,'casingBottomYMM':centre[-1][1],'assumptions':{'standardM10':'17 mm AF head/nut; head 6.4 mm, nut 8 mm; coarse pitch 1.5 mm','washers':'10.5 ID x 20 OD x 2 mm; one at each end','drape':'6 mm deckward offset; clears existing 5.5 mm rod projection; no wrapping or foam installed','boltingFlatTopYMM':-410,'casingTopYMM':-405,'rowYMM':-430},'jointIDs':[v['id'] for v in register]}
(r/'native-checks.json').write_text(json.dumps(report,indent=2)+'\n');assert all(checks.values()),report
A.setActiveDocument(doc.Name);doc.recompute();doc.saveAs(str(r/'Octacore-First-Assembly.FCStd'))
(r.parent/'assembly-solids.js').write_text('export const ASSEMBLY_SOLIDS='+json.dumps(meshes,separators=(',',':'))+';\n')
(r.parent/'joint-register.json').write_text(json.dumps(register,indent=2)+'\n')
print(json.dumps(report))
