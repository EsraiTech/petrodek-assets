"""LMS-1000 Item 2 review geometry; native mm, emitted mesh metres.
User-corrected Octacore dimensions govern over AEL GAD errors.
"""
import sys,json,math
from pathlib import Path
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector
root=Path(__file__).resolve().parent
parts=[]
def add(id,label,s,role='fabricated MS'):
 s=s.removeSplitter();assert s.isValid() and len(s.Solids)==1,(label,len(s.Solids))
 parts.append((id,label,s,role));return s
def box(x,y,z,dx,dy,dz):return Part.makeBox(dx,dy,dz,V(x,y,z))
def prism(points,vec):return Part.Face(Part.makePolygon([V(*p) for p in points+[points[0]]])).extrude(V(*vec))
def borex(s,y,z):return s.cut(Part.makeCylinder(6,30,V(-15,y,z),V(1,0,0)))
def slot(s,z,tangential=False):
 # 12 x 40 overall capsule, unchanged centre X=45.
 # User rotates 2E only: its long axis is tangential / left-to-right.
 if tangential:
  cut=box(39,-12,z-14,12,35,28)
  for zz in [z-14,z+14]:cut=cut.fuse(Part.makeCylinder(6,35,V(45,-12,zz),V(0,1,0)))
 else:
  cut=box(31,-12,z-6,28,35,12)
  for x in [31,59]:cut=cut.fuse(Part.makeCylinder(6,35,V(x,-12,z),V(0,1,0)))
 return s.cut(cut)
# 691 mm approved blank, 50 x 5 stock. Retain 75 mm top outside return.
# Ideal sharp-fold area-equivalent model: vertical extent 691-75+5=621.
# This is not a released press-brake bend deduction; inside radius remains open.
cutLength=691;returnOutside=75;thickness=5
verticalExtent=cutLength-returnOutside+thickness
rodCentreY=-verticalExtent-8
profile=[(-5,-verticalExtent), (0,-verticalExtent),(0,-5),(70,-5),(70,0),(-5,0)]
assert abs(Part.Face(Part.makePolygon([V(x,y,0) for x,y in profile+[profile[0]]])).Area-691*5)<1e-7
for j,z in enumerate([-440,440],1):
 s=prism([(x,y,z-25) for x,y in profile],(0,0,50))
 s=borex(s,-430,z);s=slot(s,z)
 add('2A',f'2A.{j} — Bent upright / 50 x 5 x 691 cut MS flat',s)
add('2B','2B — Lower round bar / diameter 16 x 1050',Part.makeCylinder(8,1050,V(-2.5,rodCentreY,-525),V(0,0,1)))
# Same radial plane and 50 mm height as upright stock. Butt ends, no overlap.
s=box(-5,-455,-415,5,50,830)
for z in [-220,0,220]:s=borex(s,-430,z)
add('2C','2C — Between-upright flat / 50 x 5 x 830',s)
for j,z0 in enumerate([-545,465],1):
 add('2D',f'2D.{j} — Outward flange flat / 50 x 5 x 80',box(-5,-455,z0,5,50,80))
s=box(-5,0,-545,75,6,1090)
for z in [-440,-220,0,220,440]:s=slot(s,z,tangential=True)
s.translate(V(5,0,0)) # Deckward correction: edge X=0 exposes stock top X=-5..0.
add('2E','2E — Top mounting flat / 75 x 6 x 1090',s)
# Four 50 x 50 triangular flat-stock gussets: tip details are review interpretation.
for j,(z,d) in enumerate([(-465,-1),(-415,1),(415,-1),(465,1)],1):
 top=0 # Both 2F tops and 2A top are flush with 2E underside.
 add('2F',f'2F.{j} — Triangular gusset / 50 x 5 stock',prism([(-5,top,z),(-5,top-50,z),(-5,top,z+50*d)],(5,0,0)))
# Discrete triangular fillets show specified nominal 5 mm leg, same HDG finish.
# Weld geometry is representative, not a WPS or complete weld-length release.
for j,z in enumerate([-440,440],1):
 # One uninterrupted 50 + 50 + 50 mm run along the 2F-2A-2F top edge.
 # Flat triangular face is the requested flush profile, not a convex weld bead.
 run=prism([(0,0,z-75),(-5,0,z-75),(0,5,z-75)],(0,0,150))
 add('W',f'JT0{j} — 5 mm flush fillet / 150 mm continuous 2F-2A-2F',run,'User-defined 5 mm flush fillet; 150 mm per joint')
 # Lower weld strips terminate at the rod tangent; no guessed annular collar.
 for k,zz in enumerate([z-25,z+25],1):
  d=-1 if k==1 else 1
  add('W',f'W2A-2B.{j}.{k} — 5 mm fillet / rod connection',prism([(-5,-verticalExtent,zz),(0,-verticalExtent,zz),(-2.5,-verticalExtent-5,zz)],(0,0,5*d)),'5 mm weld representation')
# Coplanar butt-joint seam indicators; section/extent not a released weld detail.
for id,z in [('JT03',-415),('JT04',415),('JT21',-465),('JT22',465)]:
 add('W',f'{id} — Centre-line butt seam / review',box(-5.6,-455,z-1,.6,50,2),'Butt-weld seam representation; detail pending')
# Direct native-solid probes establish through openings, not painted marks.
for id,label,s,role in parts:
 if id in ['2A','2C']:
  zs=[-220,0,220] if id=='2C' else ([-440] if '.1' in label else [440])
  for z in zs:
   probe=Part.makeCylinder(.1,30,V(-15,-430,z),V(1,0,0))
   assert s.common(probe).Volume<1e-8,(label,'cross aperture')
 if id in ['2A','2E']:
  zs=[-440,-220,0,220,440] if id=='2E' else ([-440] if '.1' in label else [440])
  for z in zs:
   probe=Part.makeCylinder(.1,35,V(50 if id=='2E' else 45,-12,z),V(0,1,0))
   assert s.common(probe).Volume<1e-8,(label,'slot aperture')
for id,label,s,_ in parts:
 if id=='2E':
  for z in [-440,-220,0,220,440]:
   assert s.common(Part.makeCylinder(.1,35,V(50,-12,z+18),V(0,1,0))).Volume<1e-8
   assert s.isInside(V(68,3,z),1e-7,False)
# Joint-specific checks: true leg sizes, run length and clearance from base stock.
base=[(id,label,s) for id,label,s,_ in parts if id!='W']
for id,label,s,_ in parts:
 if id=='W' and (label.startswith('JT01 ') or label.startswith('JT02 ')):
  assert abs(s.BoundBox.ZLength-150)<1e-7
  assert abs(s.BoundBox.XLength-5)<1e-7 and abs(s.BoundBox.YLength-5)<1e-7
  assert abs(s.Volume-.5*5*5*150)<1e-7
  for bid,blabel,bshape in base:assert s.common(bshape).Volume<1e-7,(label,blabel,'weld/base overlap')
# Four square butt interfaces, each 50 mm high and welded on BOTH faces.
# Preserve original stock solids; flush weld face zones are material treatments,
# not invented root gaps or penetration volumes in the fabrication geometry.
buttRuns=[]
for n,(z,ai,fi,parent) in enumerate([(-465,1,1,'JT01'),(-415,1,2,'JT01'),(415,2,3,'JT02'),(465,2,4,'JT02')],7):
 a=next(s for id,label,s,_ in parts if id=='2A' and f'.{ai} ' in label)
 f=next(s for id,label,s,_ in parts if id=='2F' and f'.{fi} ' in label)
 contact=next(face for face in f.Faces if abs(face.BoundBox.ZLength)<1e-7 and abs(face.CenterOfMass.z-z)<1e-7)
 assert abs(contact.Area-50*5)<1e-7
 assert all(a.distToShape(Part.Vertex(v.Point))[0]<1e-7 for v in contact.Vertexes)
 for side,x in [('Front',-5),('Back',0)]:
  buttRuns.append({'joint':'JT'+str(n).zfill(2),'parent':parent,'side':side,'type':'Square butt weld','lengthMM':50,'positionMM':[x,-25,z],'yBoundsMM':[-50,0],'zMM':z})
assert len(buttRuns)==8
meshes=[];doc=A.newDocument('LMS1000_Item2_HoldDown')
for i,(id,label,s,role) in enumerate(parts):
 v,f=s.tessellate(.08)
 meshes.append({'item':id,'name':label,'role':role,'positions':[round(q/1000,9) for pt in v for q in pt],'indices':[i for face in f for i in face]})
 o=doc.addObject('Part::Feature','Item_'+str(i));o.Label=label;o.Shape=s
 if id=='2A':o.addProperty('App::PropertyLength','CutLength').CutLength=691
 o.addProperty('App::PropertyString','Finish').Finish='Hot dip galvanised after fabrication'
 o.addProperty('App::PropertyString','ReleaseStatus').ReleaseStatus='User-corrected design; 691 mm blank approved; bend deduction and weld details pending'
doc.recompute();doc.saveAs(str(root/'LMS-1000-Item-2-Hold-Down.FCStd'))
(root.parent/'hold-down-solids.js').write_text('// Generated by cad/build_hold_down.py. Metres; actual through apertures.\nexport const HOLD_DOWN_SOLIDS='+json.dumps(meshes,separators=(',',':'))+';\nexport const SQUARE_BUTT_RUNS='+json.dumps(buttRuns,separators=(',',':'))+';\n')
checks={'all2FGussetsFlushWith2EUnderside':all(abs(s.BoundBox.YMax)<1e-7 for id,label,s,_ in parts if id=='2F'),'2EDeckwardShift5':all(abs(s.BoundBox.XMin)<1e-7 and abs(s.BoundBox.XMax-75)<1e-7 for id,_,s,_ in parts if id=='2E'),'squareButtInterfaces50mm':True,'squareButtRunFaces':len(buttRuns)==8,'buttFaceLengthEachGroup200mm':all(sum(r['lengthMM'] for r in buttRuns if r['parent']==j)==200 for j in ['JT01','JT02']),'JT01JT02Each150mmFlushFillet5':True,'weldsClearBaseSolids':True,'approved2ACutLength691':cutLength==691,'idealFoldSectionArea':True,'2C830BetweenUprights':all(abs(s.BoundBox.ZMin+415)<1e-6 and abs(s.BoundBox.ZMax-415)<1e-6 and abs(s.BoundBox.ZLength-830)<1e-6 and abs(s.BoundBox.YLength-50)<1e-6 and abs(s.BoundBox.XLength-5)<1e-6 for id,_,s,_ in parts if id=='2C'),'2D80OutwardInPlane':all(abs(s.BoundBox.ZLength-80)<1e-6 and abs(s.BoundBox.YLength-50)<1e-6 and abs(s.BoundBox.XMin+5)<1e-6 and abs(s.BoundBox.XMax)<1e-6 for id,_,s,_ in parts if id=='2D'),'2ESlotsTangentialLeftRight':True,'nativeCrossHoleAndSlotProbes':True,'allNativeSolidsValid':all(s.isValid() for _,_,s,_ in parts),'overallWidth1090':abs(max(s.BoundBox.ZMax for _,_,s,_ in parts)-min(s.BoundBox.ZMin for _,_,s,_ in parts)-1090)<1e-7,'rodDiameter16':any(hasattr(f.Surface,'Radius') and abs(f.Surface.Radius-8)<1e-7 for f in parts[2][2].Faces),'nativeSingleSolidPerComponent':all(len(s.Solids)==1 for _,_,s,_ in parts)}
assert all(checks.values())
report={'units':'mm','status':'Review; not fabrication release','finish':'All hardware hot dip galvanised after fabrication, per user instruction','checks':checks,'squareButtRuns':buttRuns,'solidCount':len(parts),'parts':[{'item':id,'name':label,'volumeMM3':s.Volume,'boundsMM':[s.BoundBox.XMin,s.BoundBox.YMin,s.BoundBox.ZMin,s.BoundBox.XMax,s.BoundBox.YMax,s.BoundBox.ZMax]} for id,label,s,role in parts], 'openItems':['2A cut length is confirmed as 691 mm; final bend radius/deduction to confirm','JT01/JT02 fillet and front/back square butt lengths confirmed; remaining welding procedure and penetration/root fit details to confirm','HDG coating thickness, vent/drain provisions and fabrication tolerances not specified','No bolts or seal components added at this part-building stage']}
(root/'native-checks.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'solids':len(parts),'checks':checks}))
