"""650 mm three-hole clamp pieces covering every installed lower mounting hole."""
import sys,math,json
from pathlib import Path
sys.path.insert(0,'/usr/lib/freecad/lib')
import FreeCAD as A
import Part
V=A.Vector;r=Path(__file__).resolve().parent.parent
R=14720;N=84;step=2*math.pi/N;row=-363.6;zstations=[-440,-220,0,220,440]
def hole(j):
 frame=j//5;z=zstations[j%5];return frame,z,frame*step+math.atan2(z,R+17.5)
def radius(base,a):return base/math.cos(a-round(a/step)*step)
def breaks(a,b):
 return [a]+[(k+.5)*step for k in range(math.floor(a/step)-1,math.ceil(b/step)+1) if a<(k+.5)*step<b]+[b]
def developed(base,a,b):
 ps=breaks(a,b);return sum(math.hypot(radius(base,v)*math.cos(v)-radius(base,u)*math.cos(u),radius(base,v)*math.sin(v)-radius(base,u)*math.sin(u)) for u,v in zip(ps,ps[1:]))
parts=[];checks=[]
for g in range(5):
 holes=[hole(1+3*g+i) for i in range(3)];centre=holes[1][2]
 for name,near,far,t in [('Rear 3 mm',R+9.6,R+12.6,3),('Front 5 mm',R+22,R+27,5)]:
  mid=(near+far)/2;lo=0;hi=.1
  for _ in range(60):
   h=(lo+hi)/2
   if developed(mid,centre-h,centre+h)<650:lo=h
   else:hi=h
  start=centre-h;end=centre+h;angles=breaks(start,end);wires=[]
  for a in angles:
   pts=[V(radius(rad,a)*math.cos(a),y,radius(rad,a)*math.sin(a)) for rad,y in [(near,row-20),(far,row-20),(far,row+20),(near,row+20)]];wires.append(Part.makePolygon(pts+[pts[0]]))
  shape=Part.makeLoft(wires,True,True)
  before=shape.Volume;holeVolumes=[]
  for frame,z,_ in holes:
   a=frame*step;o=V((R+100)*math.cos(a)-z*math.sin(a),row,(R+100)*math.sin(a)+z*math.cos(a));axis=V(-math.cos(a),0,-math.sin(a));prior=shape.Volume;shape=shape.cut(Part.makeCylinder(6,200,o,axis));removed=prior-shape.Volume;assert removed>100;holeVolumes.append(removed)
  assert shape.isValid() and len(shape.Solids)==1
  assert abs(developed(mid,start,end)-650)<1e-6
  assert shape.Volume<before
  vs,fs=shape.tessellate(.03)
  meta={'row':name,'pieceType':g+1,'stockLengthMM':650,'widthMM':40,'thicknessMM':t,'holesPerPiece':3,'holeDiameterMM':12,'verifiedHoleVolumesMM3':holeVolumes,'holeAxes':[{'frame':i,'tangentZMM':z} for i,z,_ in holes],'startAngle':start,'endAngle':end,'centreAngle':centre,'copies':28,'repeatAngle':3*step,'finish':'Hot dip galvanised','holeLayout':'Match existing installed holes; 220 mm within each hold-down frame, frame-boundary spacing retained'}
  parts.append({'name':f'{name} Clamp / Type {g+1} / 650 x 40 / Three Holes','positions':[q/1000 for p in vs for q in p],'indices':[i for f in fs for i in f],'meta':meta});checks.append(meta|{'validSolid':True,'developedLengthMM':developed(mid,start,end)})
# Pattern repeats after five clamp pieces / three hold-down frames.
report={'rows':2,'piecesPerRow':140,'totalPieces':280,'holesPerPiece':3,'mountingBolts':420,'lowerWashers':840,'lowerNuts':420,'stockLengthMM':650,'widthMM':40,'thicknessesMM':[3,5],'pieceTypes':checks,'mode':'Preserve every existing hole; small end clearances between pieces'}
for rowName,base in [('Rear 3 mm',14731.1),('Front 5 mm',14744.5)]:
 rowParts=[p for p in checks if p['row']==rowName];covered={};ends=[]
 for p in rowParts:
  for i in range(28):
   for h in p['holeAxes']:
    key=((h['frame']+3*i)%84,h['tangentZMM']);covered[key]=covered.get(key,0)+1
   ends.append((p['startAngle']+i*p['repeatAngle'],p['endAngle']+i*p['repeatAngle']))
 assert len(covered)==420 and all(n==1 for n in covered.values())
 ends.sort();gaps=[ends[(i+1)%140][0]+(2*math.pi if i==139 else 0)-b for i,(a,b) in enumerate(ends)]
 assert min(gaps)>0
 report[rowName]={'coveredExistingHoles':420,'everyHoleCoveredExactlyOnce':True,'minimumEndClearanceApproxMM':min(gaps)*base,'maximumEndClearanceApproxMM':max(gaps)*base}
(r/'clamp-row-checks.json').write_text(json.dumps(report,indent=2)+'\n');(r/'clamp-parts.js').write_text('export const CLAMP_PARTS='+json.dumps(parts,separators=(',',':'))+';\n');print(json.dumps({k:v for k,v in report.items() if k!='pieceTypes'}))
