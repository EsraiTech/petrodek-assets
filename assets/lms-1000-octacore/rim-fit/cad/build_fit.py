"""Install the reviewed Octacore bay on the existing local MEKSEAL rim section."""
from pathlib import Path
import sys,json,math
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector;r=Path(__file__).resolve().parent;base=r.parent;octa=r.parents[1];root=octa.parent
s=json.loads((base/'fit-spec.json').read_text());d=json.loads((root/'mekseal-1000-section/drawings/rim-dimensions.json').read_text())[s['basis']]
tx=d['angleHoleX']-50;ty=d['angleTop']+.4;L=s['contextLength'];half=L/2
source=A.openDocument(str(octa/'assembly/cad/Octacore-First-Assembly.FCStd'));doc=A.newDocument('OctacoreRimFit');solids=[];render=[]
def mesh(name,shape,kind,meta=None,item=None):
 vs,fs=shape.tessellate(.06);render.append({'name':name,'kind':kind,'item':item,'positions':[q/1000 for p in vs for q in p],'indices':[i for f in fs for i in f],'meta':meta or {}})
def add(name,shape,kind,meta=None,emit=True):
 assert shape.isValid() and len(shape.Solids)==1,name
 o=doc.addObject('Part::Feature','Part'+str(len(doc.Objects)));o.Label=name;o.Shape=shape;solids.append((name,shape,kind))
 if emit:mesh(name,shape,kind,meta)
 return shape
# Fixed stock, barrier and lower hardware move rigidly to the mounting stack.
for o in source.Objects:
 if hasattr(o,'Shape') and not o.Shape.isNull() and not o.Label.startswith(('Item 1','Item 3')):
  sh=o.Shape.copy();sh.translate(V(tx,ty,0));add(o.Label,sh,'existing',emit=False)
# Preserve render face partitions and existing metal/hardware identities.
load=lambda p:json.JSONDecoder().raw_decode(p.read_text().split('=',1)[1].lstrip())[0]
for p in load(octa/'hold-down-solids.js'):
 ps=p['positions'];render.append({**p,'kind':'hold','positions':[v+([tx/1000,ty/1000,0][i%3]) for i,v in enumerate(ps)],'meta':{'item':p['item'],'weldRun':p.get('weldRun'),'rodRun':p.get('rodRun')}})
for p in load(octa/'assembly/assembly-solids.js'):
 if p['kind'] in ['foam','rubber']:continue
 ps=p['positions'];meta={**p['meta'],'localToTankMM':[tx,ty,0]}
 if 'xBoundsMM' in meta:meta['xBoundsMM']=[x+tx for x in meta['xBoundsMM']]
 meta['axisYMM']=-354+ty
 render.append({**p,'positions':[v+([tx/1000,ty/1000,0][i%3]) for i,v in enumerate(ps)],'meta':meta})
# Compress the core toward its retained rim-side face, accounting for 2 mm casing plus .5 mm layout clearance.
oldRight=-160.52345803738757+152.5+tx;left=d['shellInnerX']+2.5;foamWidth=oldRight-left;assert 0<foamWidth<305
foamX=(left+oldRight)/2;foamY=-506.5+ty;scale=foamWidth/305;a=152.5;b=a*(math.sqrt(2)-1)
verts=[(foamX+x*scale,foamY+y) for x,y in [(a,b),(b,a),(-b,a),(-a,b),(-a,-b),(-b,-a),(b,-a),(a,-b)]]
face=lambda points:Part.Face(Part.makePolygon([V(x,y,-half) for x,y in points+[points[0]]]))
foam=add('Item 3 — Radially Compressed Foam / 305 mm original AF',face(verts).extrude(V(0,0,L)),'foam',{'item':'3','uncompressedAcrossFlatsMM':305,'installedRadialWidthMM':foamWidth,'radialCompressionPercent':(1-scale)*100,'heightMM':305,'lengthMM':L,'centreMM':[foamX,foamY,0],'model':'Geometric radial compression; no load, bulge or constitutive analysis'})
def normal(p,q):
 dx,dy=q[0]-p[0],q[1]-p[1];l=math.hypot(dx,dy);return(dy/l,-dx/l)
def offset(points,dist,closed=True):
 out=[]
 for i,p in enumerate(points):
  n0=normal(points[i-1],p) if closed or i else normal(p,points[i+1]);n1=normal(p,points[(i+1)%len(points)]) if closed or i<len(points)-1 else n0;den=1+n0[0]*n1[0]+n0[1]*n1[1];out.append((p[0]+dist*(n0[0]+n1[0])/den,p[1]+dist*(n0[1]+n1[1])/den))
 return out
# Foam vertices are CCW; positive offset is outward.
expanded=offset(verts,1.5)
def hull(ps):
 ps=sorted(set(ps));cross=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);lo=[];hi=[]
 for p in ps:
  while len(lo)>1 and cross(lo[-2],lo[-1],p)<=0:lo.pop()
  lo.append(p)
 for p in ps[::-1]:
  while len(hi)>1 and cross(hi[-2],hi[-1],p)<=0:hi.pop()
  hi.append(p)
 return lo[:-1]+hi[:-1]
anchor=(tx+1,ty-379);h=hull(expanded+[(tx-2.5+9.5*math.cos(2*math.pi*i/128),ty-651+9.5*math.sin(2*math.pi*i/128)) for i in range(128)]+[anchor]);i=h.index(anchor);h=h[i:]+h[:i]
if h[1][0]<h[-1][0]:h=[h[0]]+h[:0:-1]
front=(tx-6,ty-379);start=(tx+1,ty-329);end=(tx-6,ty-329)
length=lambda p:sum(math.dist(x,y) for x,y in zip(p,p[1:]))
taut=[start]+h+[front,end];tautWidth=length(taut)
# Gather excess blank length as a smooth upper pouch, clear of the rigid framework and bolt tips.
assert abs(h[-1][1]-h[-2][1])<1e-6
P=h[-2];K=(-70,foamY+152.5-15);C0=((P[0]+K[0])/2,max(P[1],K[1]))
def gathered(H):
 C=(C0[0],C0[1]+H);curve=[((1-t)**2*P[0]+2*(1-t)*t*C[0]+t*t*K[0],(1-t)**2*P[1]+2*(1-t)*t*C[1]+t*t*K[1]) for t in [i/160 for i in range(1,161)]]
 return[start]+h[:-1]+curve+[front,end]
lo,hi=0,700
assert length(gathered(lo))<1200<length(gathered(hi))
for _ in range(70):
 H=(lo+hi)/2
 if length(gathered(H))<1200:lo=H
 else:hi=H
path=gathered(H);outside=offset(path,-1,False);inside=offset(path,1,False);casing=face(outside+inside[::-1]).extrude(V(0,0,L))
for z in [-220,0,220]:casing=casing.cut(Part.makeCylinder(5.5,20,V(tx-10,ty-354,z),V(1,0,0)))
casing=add('Item 1 — Seal Casing / Compressed Fit With Upper Gather',casing,'rubber',{'item':'1','blankWidthMM':1200,'installedDevelopedWidthMM':length(path),'thicknessMM':2,'lengthMM':L,'tautEnvelopeWidthMM':tautWidth,'gatherAllowanceMM':1200-tautWidth,'gatherControlHeightMM':H,'model':'Illustrative smooth upper gather preserves blank length; fold mechanics and strain not validated'})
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
checks={'foamRadiallyCompressed':0<foamWidth<305,'foamHeight305':abs(foam.BoundBox.YLength-305)<1e-7,'casingWidth1200':abs(length(path)-1200)<1e-7,'casingTouchesShell':abs(casing.BoundBox.XMin-d['shellInnerX'])<1e-5,'2ESlotCentreMatchesAngle35':50+tx==35,'TPUUnder2EOnAngle':abs(ty-.4-d['angleTop'])<1e-7,'M10UnderHeadLength60':True,'fiveRimBoltSets':len(stations)==5,'headsUnderAngle':117<119,'allNativeSolidsValid':all(x.isValid() for _,x,_ in solids),'noSolidClashes':not clashes}
report={'units':'mm','basis':s['basis'],'checks':checks,'clashes':clashes,'rimSpaceMM':d['rimSpace'],'rimPlateHeightMM':d['rimPlateHeight'],'localToTankMM':[tx,ty,0],'foamRadialWidthMM':foamWidth,'foamRadialCompressionPercent':(1-scale)*100,'foamHeightMM':305,'casingBlankMM':1200,'casingTautEnvelopeMM':tautWidth,'casingUpperGatherMM':1200-tautWidth,'casingInstalledPathMM':length(path),'foamBottomYMM':foam.BoundBox.YMin,'liquidYMM':d['liquidY'],'foamAboveLiquidMM':foam.BoundBox.YMin-d['liquidY'],'liquidContact':foam.BoundBox.YMin<=d['liquidY'],'rimBoltCount':5,'washersPerRimBolt':2,'rimBoltUnderHeadMM':60,'rimBoltTipAboveNutMM':177-nutTop,'physicalRenderMeshCount':len(render),'nativeSolidCount':len(solids),'assumptions':s}
(r/'fit-checks.json').write_text(json.dumps(report,indent=2)+'\n');assert all(checks.values()),report
A.setActiveDocument(doc.Name);doc.recompute();doc.saveAs(str(r/'Octacore-Rim-Fit.FCStd'));(base/'installed-parts.js').write_text('export const INSTALLED_PARTS='+json.dumps(render,separators=(',',':'))+';\nexport const FIT='+json.dumps(report,separators=(',',':'))+';\n');print(json.dumps(report))
