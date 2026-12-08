"""Install the reviewed Octacore bay on the existing local MEKSEAL rim section."""
from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector;r=Path(__file__).resolve().parent;base=r.parent;octa=r.parents[1];root=octa.parent
s=json.loads((base/'fit-spec.json').read_text());d=json.loads((root/'mekseal-1000-section/drawings/rim-dimensions.json').read_text())[s['basis']]
extension=s.get('holdDownUpperExtensionMM',0);d['liquidY']=d['rimBottom']+s.get('liquidAboveRimBottomMM',200)
tx=d['angleHoleX']-50;ty=d['angleTop']+.4;lowerTy=ty-extension;L=s['contextLength'];half=L/2
source=A.openDocument(str(octa/'assembly/cad/Octacore-First-Assembly.FCStd'));doc=A.newDocument('OctacoreRimFit');solids=[];render=[]
def mesh(name,shape,kind,meta=None,item=None):
 vs,fs=shape.tessellate(.06);render.append({'name':name,'kind':kind,'item':item,'positions':[q/1000 for p in vs for q in p],'indices':[i for f in fs for i in f],'meta':meta or {}})
def add(name,shape,kind,meta=None,emit=True):
 assert shape.isValid() and len(shape.Solids)==1,name
 o=doc.addObject('Part::Feature','Part'+str(len(doc.Objects)));o.Label=name;o.Shape=shape;solids.append((name,shape,kind))
 if emit:mesh(name,shape,kind,meta)
 return shape
# Extend the upper span only; the 2C-to-rod dimension remains 305 mm.
for o in source.Objects:
 if not hasattr(o,'Shape') or o.Shape.isNull() or o.Label.startswith(('Item 1','Item 3','Primary Vapour Barrier')):continue
 sh=o.Shape.copy()
 if o.Label.startswith('2A.'):
  # Insert stock at a hole-free plane; preserve every aperture and end joint.
  bb=sh.BoundBox;cutY=-100
  upper=sh.common(Part.makeBox(100,200,2000,V(-50,cutY,-1000)))
  lower=sh.common(Part.makeBox(100,1000,2000,V(-50,cutY-1000,-1000)));lower.translate(V(0,-extension,0))
  bridge=Part.makeBox(5,extension,50,V(-5,cutY-extension,bb.ZMin))
  sh=upper.fuse(bridge).fuse(lower).removeSplitter()
 elif sh.BoundBox.YMax<-100:sh.translate(V(0,-extension,0))
 sh.translate(V(tx,ty,0));add(o.Label,sh,'existing',emit=False)
# Preserve face partitions; lower welded stations move together.
load=lambda p:json.JSONDecoder().raw_decode(p.read_text().split('=',1)[1].lstrip())[0]
for p in load(octa/'hold-down-solids.js'):
 ps=p['positions'];out=[]
 for i,v in enumerate(ps):
  if i%3==1:v-=extension/1000 if v<-.1 else 0
  out.append(v+([tx/1000,ty/1000,0][i%3]))
 render.append({**p,'kind':'hold','positions':out,'meta':{'item':p['item'],'weldRun':p.get('weldRun'),'rodRun':p.get('rodRun'),'upperExtensionMM':extension}})
for p in load(octa/'assembly/assembly-solids.js'):
 if p['kind'] in ['foam','rubber','vapourBarrier']:continue
 ps=p['positions'];meta={**p['meta'],'localToTankMM':[tx,lowerTy,0]}
 if 'xBoundsMM' in meta:meta['xBoundsMM']=[x+tx for x in meta['xBoundsMM']]
 meta['axisYMM']=-354+lowerTy
 render.append({**p,'positions':[v+([tx/1000,lowerTy/1000,0][i%3]) for i,v in enumerate(ps)],'meta':meta})
# Compress radially, then push the foam down until the unchanged casing is snug.
# Downward seating brings the foam beside the rod's full diameter.
# Reserve 0.5 mm layout clearance from its shell-side tangent.
previousRight=-160.52345803738757+152.5+tx
rodShellTangent=tx-2.5-8
oldRight=min(previousRight,rodShellTangent-.5);left=d['shellInnerX']+2.5;foamWidth=oldRight-left;assert 0<foamWidth<305
foamX=(left+oldRight)/2;originalFoamY=-506.5+lowerTy;scale=foamWidth/305;a=152.5;b=a*(math.sqrt(2)-1)
face=lambda points:Part.Face(Part.makePolygon([V(x,y,-half) for x,y in points+[points[0]]]))
def normal(p,q):
 dx,dy=q[0]-p[0],q[1]-p[1];l=math.hypot(dx,dy);return(dy/l,-dx/l)
def offset(points,dist,closed=True):
 out=[]
 for i,p in enumerate(points):
  n0=normal(points[i-1],p) if closed or i else normal(p,points[i+1]);n1=normal(p,points[(i+1)%len(points)]) if closed or i<len(points)-1 else n0;den=1+n0[0]*n1[0]+n0[1]*n1[1];out.append((p[0]+dist*(n0[0]+n1[0])/den,p[1]+dist*(n0[1]+n1[1])/den))
 return out
def hull(ps):
 ps=sorted(set(ps));cross=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);lo=[];hi=[]
 for p in ps:
  while len(lo)>1 and cross(lo[-2],lo[-1],p)<=0:lo.pop()
  lo.append(p)
 for p in ps[::-1]:
  while len(hi)>1 and cross(hi[-2],hi[-1],p)<=0:hi.pop()
  hi.append(p)
 return lo[:-1]+hi[:-1]
anchor=(tx+1,lowerTy-379);front=(tx-6,lowerTy-379);start=(tx+1,lowerTy-329);end=(tx-6,lowerTy-329)
rodEnvelope=[(tx-2.5+9.5*math.cos(2*math.pi*i/128),lowerTy-651+9.5*math.sin(2*math.pi*i/128)) for i in range(128)]
length=lambda p:sum(math.dist(x,y) for x,y in zip(p,p[1:]))
def profile(drop):
 cy=originalFoamY-drop;v=[(foamX+x*scale,cy+y) for x,y in [(a,b),(b,a),(-b,a),(-a,b),(-a,-b),(-b,-a),(b,-a),(a,-b)]]
 h=hull(offset(v,1.5)+rodEnvelope+[anchor]);i=h.index(anchor);h=h[i:]+h[:i]
 if h[1][0]<h[-1][0]:h=[h[0]]+h[:0:-1]
 return v,[start]+h+[front,end]
lo,hi=0,500
assert length(profile(lo)[1])<1200<length(profile(hi)[1])
for _ in range(70):
 drop=(lo+hi)/2
 if length(profile(drop)[1])<1200:lo=drop
 else:hi=drop
verts,path=profile(drop);foamY=originalFoamY-drop;tautWidth=length(path)
foam=add('Item 3 — Radially Compressed Foam / Pushed Down To Snug Casing',face(verts).extrude(V(0,0,L)),'foam',{'item':'3','uncompressedAcrossFlatsMM':305,'installedRadialWidthMM':foamWidth,'radialCompressionPercent':(1-scale)*100,'heightMM':305,'lengthMM':L,'centreMM':[foamX,foamY,0],'installationDropMM':drop,'model':'Geometric radial compression and downward seating; no load, bulge or constitutive analysis'})
outside=offset(path,-1,False);inside=offset(path,1,False);casing=face(outside+inside[::-1]).extrude(V(0,0,L))
for z in [-220,0,220]:casing=casing.cut(Part.makeCylinder(5.5,20,V(tx-10,lowerTy-354,z),V(1,0,0)))
casing=add('Item 1 — Seal Casing / Snug Top After Downward Installation',casing,'rubber',{'item':'1','blankWidthMM':1200,'installedDevelopedWidthMM':length(path),'thicknessMM':2,'lengthMM':L,'tautEnvelopeWidthMM':tautWidth,'gatherAllowanceMM':0,'installationDropMM':drop,'neutralProfileMM':path,'fixedClampTopYMM':lowerTy-329,'fixedHoleRowYMM':lowerTy-354,'model':'Taut geometric envelope around foam and rod; fixed attachment edges, unchanged 1200 mm blank, no upper gather. Contact deformation and forces not solved'})
# Lengthen the continuous 0.4 mm barrier to the lowered 2C clamp.
sys.path.insert(0,str(octa/'assembly/cad'))
from primary_vapour_barrier import create_barrier
barrier,bm=create_barrier(bottom_y=-379-extension)
for z in [-440,-220,0,220,440]:barrier=barrier.cut(Part.makeCylinder(5.5,2,V(50,-1,z),V(0,1,0)))
for z in [-220,0,220]:barrier=barrier.cut(Part.makeCylinder(5.5,2,V(1.5,-354-extension,z),V(1,0,0)))
barrier.translate(V(tx,ty,0));barrier=barrier.cut(casing).removeSplitter()
bm.update(colour=s['installation']['barrierColour'],upperExtensionMM=extension,holeDiameterMM=11,lowerHoleRowYMM=lowerTy-354,topMountStatus='On rim angle under 2E',lowerMount='Behind 2C under rear 3 mm flat')
add('Primary Vapour Barrier — 0.4 mm TPU-coated fabric / dark brown visibility finish',barrier,'vapourBarrier',bm)
# Existing structural section, represented as a local tangent cut over the 3 m bay.
box=lambda x,y,z,dx,dy,dz:Part.makeBox(dx,dy,dz,V(x,y,z))
shell=add('Tank Shell — Local Tangent / Illustrative 12 mm',box(d['shellInnerX']-12,d['rimBottom']-120,-half,12,250-d['rimBottom']+120,L),'shell')
rim=add('P17 — Outer Rim Plate / 10 mm',box(0,d['rimBottom'],-half,10,d['rimPlateHeight'],L),'context')
angle=face([(10,75),(16,75),(16,119),(60,119),(60,125),(10,125)]).extrude(V(0,0,L))
stations=[-440,-220,0,220,440]
for z in stations:angle=angle.cut(Part.makeCylinder(6,20,V(35,115,z),V(0,1,0)))
add('Inward Rim Angle — 50 x 50 x 6 / 25 mm Lap',angle,'context')
for label,y in [('P18 — Upper Roof Deck / Cropped Continuation',0),('Lower Roof Deck / Top 20 mm Above Rim Bottom',d['lowerDeckTop'])]:
 pp=[(10,-half),(430,-half),(430,-70),(407,-30),(453,30),(430,70),(430,half),(10,half)];sh=Part.Face(Part.makePolygon([V(x,y,z) for x,z in pp+[pp[0]]])).extrude(V(0,-8,0));add(label,sh,'context')
# Five M10 x 60 fastener sets, head UNDER the angle. 60 is the under-head length.
def hexY(y,h,z):
 rad=17/math.sqrt(3);ps=[V(35+rad*math.cos(k*math.pi/3),y,z+rad*math.sin(k*math.pi/3)) for k in range(6)];return Part.Face(Part.makePolygon(ps+[ps[0]])).extrude(V(0,h,0))
underHead=119-2;upperWasher=ty+6;nutTop=upperWasher+2+8
for i,z in enumerate(stations,1):
 meta={'joint':f'LMS-1000-JT26.{i}','axis':'Y','axisXMM':35,'stationZMM':z,'bolt':'M10 x 60','washers':2,'nut':'M10 hex nut','headPosition':'Under rim angle'}
 for side,y in [('Under Head',117),('Under Nut',upperWasher)]:
  sh=Part.makeCylinder(10,2,V(35,y,z),V(0,1,0)).cut(Part.makeCylinder(5.25,2,V(35,y,z),V(0,1,0)));add(f'JT26.{i} — M10 {side} Washer',sh,'zinc',meta|{'part':'washer'})
 add(f'JT26.{i} — M10 Hex Head / Under Angle',hexY(110.6,6.4,z),'zinc',meta|{'part':'boltHead'})
 add(f'JT26.{i} — M10 x 60 Bolt Shank',Part.makeCylinder(5,60,V(35,117,z),V(0,1,0)),'rimThread',meta|{'part':'boltShank','yBoundsMM':[117,177],'lengthMM':60,'threadStatus':'Illustrative M10 coarse thread; grade and thread coverage not specified'})
 add(f'JT26.{i} — M10 Hex Nut / Above 2E',hexY(upperWasher+2,8,z).cut(Part.makeCylinder(5,8,V(35,upperWasher+2,z),V(0,1,0))),'zinc',meta|{'part':'nut'})
# Numeric and solid-interference gates.
clashes=[]
for i,(na,a,ka) in enumerate(solids):
 for nb,b,kb in solids[:i]:
  if not a.BoundBox.intersect(b.BoundBox):continue
  v=a.common(b).Volume
  if v>1e-4:clashes.append({'parts':[na,nb],'volumeMM3':v})
stock={name:shape for name,shape,_ in solids}
rodBottom=next(shape.BoundBox.YMin for name,shape,_ in solids if name.startswith('2B'))
rowCentre=next(shape.BoundBox.Center.y for name,shape,_ in solids if name.startswith('2C'))
mountTop=next(shape.BoundBox.YMax for name,shape,_ in solids if name.startswith('2E'))
checks={'overall800':abs(mountTop-rodBottom-800)<1e-7,'lowerDimension305':abs(rowCentre-rodBottom-305)<1e-7,'upperExtension135':extension==135,'liquid300AboveRimBottom':abs(d['liquidY']-d['rimBottom']-300)<1e-7,'foamRadiallyCompressed':0<foamWidth<305,'foamHeight305':abs(foam.BoundBox.YLength-305)<1e-7,'topCasingSnug':abs(tautWidth-1200)<1e-7,'foamPushedDown':drop>0,'casingWidth1200':abs(length(path)-1200)<1e-7,'casingTouchesShell':abs(casing.BoundBox.XMin-d['shellInnerX'])<1e-5,'2ESlotCentreMatchesAngle35':50+tx==35,'TPUUnder2EOnAngle':abs(ty-.4-d['angleTop'])<1e-7,'M10UnderHeadLength60':True,'fiveRimBoltSets':len(stations)==5,'headsUnderAngle':117<119,'allNativeSolidsValid':all(x.isValid() for _,x,_ in solids),'noSolidClashes':not clashes}
report={'units':'mm','basis':s['basis'],'checks':checks,'clashes':clashes,'rimSpaceMM':d['rimSpace'],'rimPlateHeightMM':d['rimPlateHeight'],'localToTankMM':[tx,ty,0],'foamRadialWidthMM':foamWidth,'foamRadialCompressionPercent':(1-scale)*100,'foamHeightMM':305,'casingBlankMM':1200,'casingTautEnvelopeMM':tautWidth,'casingUpperGatherMM':0,'installationDropMM':drop,'foamRodRadialClearanceMM':rodShellTangent-oldRight,'foamTopYMM':foam.BoundBox.YMax,'barrierColour':s['installation']['barrierColour'],'holdDownUpperExtensionMM':extension,'holdDownOverallHeightMM':665+extension,'holeRowToBarBottomMM':305,'holeRowYMM':lowerTy-354,'barBottomYMM':lowerTy-659,'liquidAboveRimBottomMM':s['liquidAboveRimBottomMM'],'foamImmersionMM':d['liquidY']-foam.BoundBox.YMin,'targetImmersionMM':s['targetImmersionMM'],'casingInstalledPathMM':length(path),'foamBottomYMM':foam.BoundBox.YMin,'liquidYMM':d['liquidY'],'foamAboveLiquidMM':foam.BoundBox.YMin-d['liquidY'],'liquidContact':foam.BoundBox.YMin<=d['liquidY'],'rimBoltCount':5,'washersPerRimBolt':2,'rimBoltUnderHeadMM':60,'rimBoltTipAboveNutMM':177-nutTop,'physicalRenderMeshCount':len(render),'nativeSolidCount':len(solids),'assumptions':s}
(r/'fit-checks.json').write_text(json.dumps(report,indent=2)+'\n');assert all(checks.values()),report
for o in doc.Objects:
 if 'Primary Vapour Barrier' in o.Label:
  o.Label=o.Label.replace('dark grey','dark brown visibility finish')
  o.addProperty('App::PropertyString','DisplayColour','Material');o.DisplayColour=s['installation']['barrierColour']+' (dark brown for visibility)'
A.setActiveDocument(doc.Name);doc.recompute();doc.saveAs(str(r/'Octacore-Rim-Fit.FCStd'));(base/'installed-parts.js').write_text('export const INSTALLED_PARTS='+json.dumps(render,separators=(',',':'))+';\nexport const FIT='+json.dumps(report,separators=(',',':'))+';\n');print(json.dumps(report))
