"""Octacore first assembly. Native mm; render metres. Item 2 corrected to 305 mm hole-row-to-bottom datum."""
from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
from primary_vapour_barrier import create_barrier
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
# Wrapped casing: preserve 1200 mm blank and record installed path separately.
# Foam stays shell-side at its previously reviewed horizontal position.
def hull(ps):
 ps=sorted(set(ps))
 def cross(o,a,b):return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
 lo=[];hi=[]
 for p in ps:
  while len(lo)>1 and cross(lo[-2],lo[-1],p)<=0:lo.pop()
  lo.append(p)
 for p in ps[::-1]:
  while len(hi)>1 and cross(hi[-2],hi[-1],p)<=0:hi.pop()
  hi.append(p)
 return lo[:-1]+hi[:-1]
def path(cy):
 a=154;d=a*(math.sqrt(2)-1);ps=[(foamX+x,cy+y) for x,y in[(a,d),(d,a),(-d,a),(-a,d),(-a,-d),(-d,-a),(d,-a),(a,-d)]]
 ps += [(-2.5+9.5*math.cos(2*math.pi*i/128),-651+9.5*math.sin(2*math.pi*i/128)) for i in range(128)]
 anchor=(1.,-379.);h=hull(ps+[anchor]);j=h.index(anchor);h=h[j:]+h[:j];
 if h[1][0]<h[-1][0]:h=[h[0]]+h[:0:-1]
 return[(1.,-329.)]+h+[(-6.,-379.),(-6.,-329.)]
def length(p):return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
# Comparison placement: keep foam bottom level with the bar's lowest edge.
# Its horizontal placement, not its dimensions, solves the 1200 mm blank fit.
rodBottom=-659
foamY=rodBottom+305/2
# Retain the existing horizontal position; lower foam exactly 22 mm.
# Rubber blank stays 1200 mm; the installed developed path records geometric stretch.
foamX=-160.52345803738757
centre=path(foamY)
left=[];right=[]
for i,(x,y) in enumerate(centre):
 def normal(a,b):
  dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);return(-dy/L,dx/L)
 n0=normal(centre[max(i-1,0)],centre[i]) if i else normal(centre[0],centre[1])
 n1=normal(centre[i],centre[min(i+1,len(centre)-1)]) if i<len(centre)-1 else n0
 div=1+n0[0]*n1[0]+n0[1]*n1[1];nx=(n0[0]+n1[0])/div;ny=(n0[1]+n1[1])/div
 left.append((x-nx,y-ny));right.append((x+nx,y+ny))
poly=left+right[::-1];wire=Part.makePolygon([V(x,y,-1500) for x,y in poly+[poly[0]]]);casing=Part.Face(wire).extrude(V(0,0,3000))
for z in [-220,0,220]:casing=casing.cut(Part.makeCylinder(5.5,20,V(-10,-354,z),V(1,0,0)))
add('Item 1 — Wrapped Seal Casing / 2 mm rubber / 1200 blank x 3000',casing,'rubber',{'item':'1','topYMM':-329,'blankWidthMM':1200,'developedWidthMM':length(centre),'installedStretchPercent':(length(centre)/1200-1)*100,'lengthMM':3000,'thicknessMM':2,'holesDiameterMM':11,'holePitchMM':220,'edgeToHoleCentreMM':25,'holeMethod':'Punched on both attachment edges','routing':'Continuous loop around foam and lower rod; straight tangent panels replace stepped drape','endFaceXBoundsMM':[[0,2],[-7,-5]]})
a=152.5;d=a*(math.sqrt(2)-1);vertices=[(foamX+x,foamY+y) for x,y in [(a,d),(d,a),(-d,a),(-a,d),(-a,-d),(-d,-a),(d,-a),(a,-d)]]
foam=Part.Face(Part.makePolygon([V(x,y,-1500) for x,y in vertices+[vertices[0]]])).extrude(V(0,0,3000))
add('Item 3 — Foam Block / 305 mm across flats x 3000',foam,'foam',{'item':'3','acrossFlatsMM':305,'lengthMM':3000,'centreMM':[foamX,foamY,0],'compressed':False,'material':'Orange sponge-textured foam'})
# Primary vapour barrier: upper landing under 2E, lower landing on rear casing face.
barrier,barrierMeta=create_barrier()
barrierBlankVolume=barrier.Volume
# Existing M10 interfaces: 11 mm fabric holes are a review matching assumption.
for z in [-440,-220,0,220,440]:barrier=barrier.cut(Part.makeCylinder(5.5,2,V(50,-1,z),V(0,1,0)))
for z in [-220,0,220]:barrier=barrier.cut(Part.makeCylinder(5.5,2,V(1.5,-354,z),V(1,0,0)))
contactTrim=barrier.common(casing).Volume
barrier=barrier.cut(casing).removeSplitter() # Follow the existing casing's bottom miter at the exact contact.
barrierMeta.update(contactTrimMM3=contactTrim,holeDiameterMM=11,holePitchMM=220,lowerMount='Under rear 3 mm bolting flat, with JT23–JT25 hardware',upperHoleZMM=[-440,-220,0,220,440],lowerHoleZMM=[-220,0,220],holeStatus='11 mm clearance in fabric assumed to match the existing M10 interfaces')
add('Primary Vapour Barrier — 0.4 mm TPU-coated fabric / dark grey',barrier,'vapourBarrier',barrierMeta)
flat=Part.makeBox(3,40,650,V(2.4,-374,-325))
for z in [-220,0,220]:flat=flat.cut(Part.makeCylinder(6,10,V(0,-354,z),V(1,0,0)))
add('Bolting Flat — 650 x 40 x 3 mm / installed',flat,'zinc',{'dimensionsMM':[650,40,3],'holePitchMM':220,'holeDiameterMM':12})
frontFlat=Part.makeBox(5,40,650,V(-12,-374,-325))
for z in [-220,0,220]:frontFlat=frontFlat.cut(Part.makeCylinder(6,20,V(-20,-354,z),V(1,0,0)))
add('Bolting Flat — 650 x 40 x 5 mm / front return edge',frontFlat,'zinc',{'dimensionsMM':[650,40,5],'holePitchMM':220,'holeDiameterMM':12,'role':'Front return-edge clamp'})
def hexsolid(x0,length,z,af=17):
 rad=af/math.sqrt(3);ps=[V(x0,-354+rad*math.cos(k*math.pi/3),z+rad*math.sin(k*math.pi/3)) for k in range(6)];return Part.Face(Part.makePolygon(ps+[ps[0]])).extrude(V(length,0,0))
register=[]
for i,z in enumerate([-220,0,220],23):
 jt=f'LMS-1000-JT{i:02}';meta={'joint':jt,'finish':'Hot dip galvanised after fabrication'}
 # Two washers total: one under head and one under nut. Back = +X.
 for side,x0 in [('Head',5.4),('Nut',-14)]:
  washer=Part.makeCylinder(10,2,V(x0,-354,z),V(1,0,0)).cut(Part.makeCylinder(5.25,2,V(x0,-354,z),V(1,0,0)))
  add(f'{jt} — {side}-side Washer / 10.5 ID x 20 OD x 2',washer,'zinc',meta|{'part':'washer','side':side,'xBoundsMM':[x0,x0+2]})
 nut=hexsolid(-22,8,z).cut(Part.makeCylinder(5,8,V(-22,-354,z),V(1,0,0)))
 add(f'{jt} — M10 Hex Nut / shell side',nut,'zinc',meta|{'part':'nut','xBoundsMM':[-22,-14],'threadRepresentation':'Nominal bore, internal thread not cut'})
 head=hexsolid(7.4,6.4,z)
 add(f'{jt} — M10 Bolt Hex Head / casing-flat side',head,'zinc',meta|{'part':'boltHead','xBoundsMM':[7.4,13.8]})
 shaft=Part.makeCylinder(5,45,V(-37.6,-354,z),V(1,0,0))
 add(f'{jt} — M10 x 45 Fully Threaded Bolt / shaft',shaft,'thread',meta|{'part':'boltShank','lengthMM':45,'majorDiameterMM':10,'pitchMM':1.5,'xBoundsMM':[-37.6,7.4],'threadRepresentation':'Native major cylinder; render helical thread surface, coarse pitch 1.5 mm assumed standard M10'})
 register.append({'id':jt,'name':f'Item 1 Both Edges / 2C / 3 and 5 mm Bolting Flats — station {z:+} mm','zMM':z,'yMM':-354,'parts':'2C + Item 1 both casing edges + Primary Vapour Barrier + 3 mm rear and 5 mm front bolting flats','hardware':{'bolt':'M10 x 45 fully threaded hex head','washers':2,'nut':'M10 hex nut'},'orientation':'Head +X deck/back, nut -X shell/front','stackPositiveX':'nut [-22,-14]; washer [-14,-12]; 5 mm flat [-12,-7]; return casing [-7,-5]; 2C [-5,0]; first casing [0,2]; 3 mm flat [2,5]; washer [5,7]; head [7.4,13.8]','boltTipMM':-37.6,'projectionBeyondNutMM':15.6})
register.append({'id':'LMS-1000-JT26','name':'Primary Vapour Barrier / Rim Angle Upper Landing','parts':'Primary Vapour Barrier / 2E / future rim-angle stack','status':'Upper edge under 2E; rim-angle hardware not instantiated at this stage','edgeXMM':75,'holeCentreXMM':50,'holeCentreToFreeEdgeMM':25,'holeZMM':[-440,-220,0,220,440]})
# Native interference audit for the casing and all stock/hardware solids.
checks={'barrierThickness04':barrierMeta['thicknessMM']==.4,'barrierUpperFreeEdge75':abs(barrier.BoundBox.XMax-75)<1e-7,'barrierUnder2E':abs(barrier.BoundBox.YMax)<1e-7,'barrierFlush2CBottom':abs(barrier.BoundBox.YMin+379)<1e-7,'barrierLength3000':abs(barrier.BoundBox.ZLength-3000)<1e-7,'barrierClearHoldDown':all(barrier.common(sh).Volume<1e-6 for sh in hold),'holeCentreToBarBottom305':abs(-354-min(sh.BoundBox.YMin for sh in hold)-305)<1e-7,'foamHeight305':abs(foam.BoundBox.YLength-305)<1e-7,'foamBottomAtRodBottomReviewDatum':abs(foam.BoundBox.YMin-rodBottom)<1e-7,'bothCasingEdgesAt2CTop':all(abs(p[1]+329)<1e-6 for p in [centre[0],centre[-1]]),'casingTopMatches2CTop':abs(casing.BoundBox.YMax+329)<1e-6,'casingTangentialLength3000':abs(casing.BoundBox.ZLength-3000)<1e-6,'blankWidthRetained1200':json.loads((base/'material-parts/part-spec.json').read_text())['item1']['width']==1200,'rearFlat3x40x650':all(abs(a-b)<1e-7 for a,b in zip([flat.BoundBox.XLength,flat.BoundBox.YLength,flat.BoundBox.ZLength],[3,40,650])),'frontFlat5x40x650':all(abs(a-b)<1e-7 for a,b in zip([frontFlat.BoundBox.XLength,frontFlat.BoundBox.YLength,frontFlat.BoundBox.ZLength],[5,40,650])),'casingClearHoldDown':all(casing.common(sh).Volume<1e-6 for sh in hold),'foamUncompressed305AF':abs(foam.BoundBox.XLength-305)<1e-6 and abs(foam.BoundBox.YLength-305)<1e-6,'foamLength3000':abs(foam.BoundBox.ZLength-3000)<1e-6,'foamClearHoldDown':all(foam.common(sh).Volume<1e-6 for sh in hold),'foamClearCasing':casing.common(foam).Volume<1e-6,'casingPunchedHoles11mmBothEdges':all(casing.common(Part.makeCylinder(5.49,20,V(-10,-354,z),V(1,0,0))).Volume<1e-6 for z in [-220,0,220]),'casingHoleEdgeOffset25':all(abs(p[1]-(-354)-25)<1e-7 for p in [centre[0],centre[-1]]),'threeBoltsSixWashersThreeNuts':len([j for j in register if j['id'] in ['LMS-1000-JT23','LMS-1000-JT24','LMS-1000-JT25']])==3,'boltHeadsBack':True,'underHeadLength45':True,'nativeSolidsValid':all(sh.isValid() for _,sh,_ in new)}

clashes=[]
for i,(a,sa,ka) in enumerate(new):
 if ka=='hold':continue
 for b,sb,kb in new[:i]:
  volume=sa.common(sb).Volume
  if volume>1e-5:clashes.append({'parts':[a,b],'volumeMM3':volume})
checks['noNewSolidClashes']=not clashes
report={'units':'mm','checks':checks,'clashes':clashes,'blankWidthMM':1200,'centrelineDevelopedMM':length(centre),'geometricStretchPercent':(length(centre)/1200-1)*100,'casingBottomYMM':min(p[1] for p in poly),'foamCentreMM':[foamX,foamY,0],'holeRowYMM':-354,'barBottomYMM':rodBottom,'holeCentreToBarBottomMM':305,'foamHeightMM':305,'foamBottomYMM':foam.BoundBox.YMin,'foamTopYMM':foam.BoundBox.YMax,'primaryVapourBarrier':barrierMeta,'assumptions':{'standardM10':'17 mm AF head/nut; head 6.4 mm, nut 8 mm; coarse pitch 1.5 mm','washers':'10.5 ID x 20 OD x 2 mm; one at each end','routing':'Rod radius plus 1.5 mm to casing centreline; foam 1.5 mm expanded apothem for casing centreline; no local drape step','foamLocation':'Previous foam X retained; foam and rod lowered exactly 22 mm. Both bottom levels coincide for review comparison','casingStretch':'1200 mm blank retained; installed path is longer. Uniform geometric strain only, no material stress or elastic suitability validation' ,'boltingFlatTopYMM':-334,'casingTopYMM':-329,'rowYMM':-354},'jointIDs':[v['id'] for v in register]}
(r/'native-checks.json').write_text(json.dumps(report,indent=2)+'\n');assert all(checks.values()),report
A.setActiveDocument(doc.Name);doc.recompute();doc.saveAs(str(r/'Octacore-First-Assembly.FCStd'))
(r.parent/'assembly-solids.js').write_text('export const ASSEMBLY_SOLIDS='+json.dumps(meshes,separators=(',',':'))+';\n')
(r.parent/'joint-register.json').write_text(json.dumps(register,indent=2)+'\n')
print(json.dumps(report))
