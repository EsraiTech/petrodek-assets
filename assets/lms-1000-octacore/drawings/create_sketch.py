"""Vector review sketch from current native CAD dimensions. A3, 1:5."""
from pathlib import Path
import json,math
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A3,landscape
from reportlab.lib import colors
import fitz
r=Path(__file__).resolve().parent;d=json.loads((r/'hold-down-dimensions.json').read_text());pdf=r/'Item-2-Hold-Down-Bar-Dimensions.pdf';c=canvas.Canvas(str(pdf),pagesize=landscape(A3));W,H=420,297
c.setTitle('Petrodek LMS-1000 Octacore — Item 2 Hold Down Bar — Dimensioned Sketch');c.setAuthor('Petrodek Systems')
blue=colors.HexColor('#155e91');black=colors.HexColor('#18282d');gray=colors.HexColor('#6f7c81');fill=colors.HexColor('#edf0f1')
def line(x1,y1,x2,y2,col=black,lw=.18,dash=None):
 c.setStrokeColor(col);c.setLineWidth(lw*mm);c.setDash(dash or []);c.line(x1*mm,y1*mm,x2*mm,y2*mm);c.setDash()
def text(x,y,s,size=2.6,align='center',col=black,bold=False,angle=0):
 c.saveState();c.translate(x*mm,y*mm);c.rotate(angle);c.setFillColor(col);c.setFont('Helvetica-Bold' if bold else 'Helvetica',size*mm);{'center':c.drawCentredString,'left':c.drawString,'right':c.drawRightString}[align](0,0,s);c.restoreState()
def polygon(pts,col=black,shade=fill,lw=.25):
 c.setStrokeColor(col);c.setFillColor(shade);c.setLineWidth(lw*mm);p=c.beginPath();p.moveTo(pts[0][0]*mm,pts[0][1]*mm)
 for x,y in pts[1:]:p.lineTo(x*mm,y*mm)
 p.close();c.drawPath(p,stroke=1,fill=1)
def rect(x,y,w,h):polygon([(x,y),(x+w,y),(x+w,y+h),(x,y+h)])
def circle(x,y,rad,fillwhite=True):
 c.setStrokeColor(black);c.setFillColor(colors.white);c.setLineWidth(.2*mm);c.circle(x*mm,y*mm,rad*mm,stroke=1,fill=int(fillwhite))
def arrow(x,y,dx,dy,col=black):
 L=math.hypot(dx,dy);dx/=L;dy/=L;nx=-dy;ny=dx;pts=[(x,y),(x+dx*1.8+nx*.55,y+dy*1.8+ny*.55),(x+dx*1.8-nx*.55,y+dy*1.8-ny*.55)];polygon(pts,col,col,.1)
def hdim(x1,x2,y,fromY,label,col=black):
 for x in [x1,x2]:line(x,fromY,x,y+(.8 if y>fromY else -.8),gray,.1)
 line(x1,y,x2,y,col,.13);arrow(x1,y,1,0,col);arrow(x2,y,-1,0,col);text((x1+x2)/2,y+1.3,label,2.6,col=col,bold=col==blue)
def vdim(y1,y2,x,fromX,label,col=black):
 for y in [y1,y2]:line(fromX,y,x+(.8 if x>fromX else -.8),y,gray,.1)
 line(x,y1,x,y2,col,.13);arrow(x,y1,0,1,col);arrow(x,y2,0,-1,col);text(x-1.2,(y1+y2)/2,label,2.6,col=col,bold=col==blue,angle=90)
def leader(label,x,y,tx,ty):
 text(x,y,label,2.6,align='left');line(x,y-1.2,tx,ty,gray,.13);arrow(tx,ty,x-tx,y-ty,gray)
def hull(ps):
 ps=sorted(set(ps));cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);lo=[];hi=[]
 for p in ps:
  while len(lo)>1 and cr(lo[-2],lo[-1],p)<=0:lo.pop()
  lo.append(p)
 for p in ps[::-1]:
  while len(hi)>1 and cr(hi[-2],hi[-1],p)<=0:hi.pop()
  hi.append(p)
 return lo[:-1]+hi[:-1]
# Sheet frame.
line(8,8,412,8);line(412,8,412,289);line(412,289,8,289);line(8,289,8,8)
text(14,280,'PETRODEK LMS-1000 OCTACORE',4.2,'left',bold=True);text(14,273,'ITEM 2 — HOLD DOWN BAR ONLY'.replace('—','-'),3.3,'left',bold=True)
text(406,280,'DIMENSIONED REVIEW SKETCH',3.2,'right',col=blue,bold=True);text(406,273,'All Dimensions In mm  |  A3  |  Views 1:5 At 100% Print',2.6,'right')
# Elevation: native Z horizontally and Y vertically, using actual CAD vertices.
F=lambda z,y:(35+(z+545)/5,88+(y+637)/5)
for p in d['parts']:
 if p['name'].startswith('2B'):continue
 pts=hull([F(v[2],v[1]) for v in p['vertices']]);polygon(pts)
# Lower rod side projection.
x,y=F(-525,-637);rect(x,y,1050/5,16/5)
# Actual five transverse holes including upright stations.
for z in [-440,-220,0,220,440]:
 x,y=F(z,d['holeRowY']);circle(x,y,6/5);line(x-2.3,y,x+2.3,y,gray,.1,[1.5,1]);line(x,y-2.3,x,y+2.3,gray,.1,[1.5,1])
# Shared datum and elevation dimensions.
row=F(0,-354)[1];top=F(0,0)[1];bottom=F(0,-637)[1]
line(31,row,269,row,blue,.12,[4,1,1,1]);text(271,row-.8,'2C HOLE CL',2.3,'left',col=blue)
hdim(35,253,259,216.6,'1090 Overall');hdim(F(-440,0)[0],F(440,0)[0],246,216.6,'880 Upright Centres')
# Five centre holes, four equal 220 mm pitches.
for z in [-440,-220,0,220]:hdim(F(z,0)[0],F(z+220,0)[0],128,row,'220')
text(144,121,'5 x Dia 12 Through Holes In Common Row',2.5)
for z0,z1,label in [(-545,-465,'80'),(-465,-415,'50'),(-415,415,'830'),(415,465,'50'),(465,545,'80')]:hdim(F(z0,0)[0],F(z1,0)[0],170,F(0,-329)[1],label)
vdim(bottom,F(0,6)[1],15,35,'643 Overall')
vdim(F(0,-621)[1],F(0,0)[1],26,F(-465,0)[0],'621 Body')
vdim(row,top,267,253,'354')
vdim(bottom,row,267,253,'283  Hole CL To Lowest Rod Edge',blue)
hdim(F(-525,0)[0],F(525,0)[0],79,88,'1050 Rod Length')
text(144,66,'FRONT ELEVATION  (1:5)',3,bold=True)
leader('2A',73,199,*F(-440,-100));leader('2F',98,205,*F(-395,-30));leader('2C',145,158,*F(0,-340));leader('2D',232,158,*F(505,-340));leader('2B',155,101,*F(100,-629));leader('2E',145,224,*F(0,3))
# Plan view of 2E, dimensioned true slots; lower panel separate from elevation.
P=lambda z,x:(35+(z+545)/5,34+x/5)
rect(35,34,218,15)
for z in [-440,-220,0,220,440]:
 x,y=P(z,50);c.setFillColor(colors.white);c.setStrokeColor(black);c.setLineWidth(.18*mm);c.roundRect((x-4)*mm,(y-1.2)*mm,8*mm,2.4*mm,1.2*mm,stroke=1,fill=1);line(x-5,y,x+5,y,gray,.1,[1.5,1])
vdim(34,49,267,253,'75')
vdim(44,49,259,253,'25',blue)
leader('Outer Unwelded Edge',220,60,245,49)
text(144,54,'2E PLAN  (1:5) - 5 x 12 x 40 Slots, Long Axis Along Flat',2.6,bold=True)
text(144,28,'Slot Pitch 220; End Centres 105; Slot CL 25 From Outer Unwelded Edge',2.5)
# End view, +Z looking toward native XY.
E=lambda x,y:(334+x/5,112+(y+637)/5)
for x0,x1,y0,y1 in [(-5,0,-621,0),(0,75,0,6)]:
 x,y=E(x0,y0);rect(x,y,(x1-x0)/5,(y1-y0)/5)
x,y=E(-2.5,-629);circle(x,y,8/5,False)
# Centre-flat datum is flush within upright stock; show its extent as reference lines.
for yy in [-379,-329]:line(*E(-5,yy),*E(0,yy),gray,.14)
line(326,E(0,-354)[1],353,E(0,-354)[1],blue,.12,[4,1,1,1])
hdim(*[E(x,0)[0] for x in [0,75]],251,E(0,6)[1],'75')
leader('2A: 5 Thick',360,200,*E(-2.5,-200));leader('2E: 6 Thick',360,238,*E(50,3));leader('Dia 16 Round Bar',356,113,*E(-2.5,-629))
text(343,262,'END VIEW  (1:5)',3,bold=True)
# Part-size schedule, no casing or fastening hardware.
x0,y0=284,84;widths=[13,16,83];rh=7
rows=[['Part','Qty','Current Model Size / Section'],['2A','2','50 x 5 Flat; Body Height 621'],['2B','1','Dia 16 Round Bar x 1050'],['2C','1','50 x 5 Flat x 830'],['2D','2','50 x 5 Flat x 80'],['2E','1','75 x 6 Flat x 1090'],['2F','4','50 x 50 Triangular Gusset; t=5']]
for i,rowdata in enumerate(rows):
 yy=y0-i*rh
 if i==0:c.setFillColor(colors.HexColor('#e5ecf1'));c.rect(x0*mm,(yy-rh)*mm,sum(widths)*mm,rh*mm,stroke=0,fill=1)
 xx=x0
 for j,val in enumerate(rowdata):text(xx+1.2,yy-4.6,val,2.3,'left',bold=i==0);line(xx,yy,xx,yy-rh,gray,.12);xx+=widths[j]
 line(xx,yy,xx,yy-rh,gray,.12);line(x0,yy,x0+sum(widths),yy,gray,.12)
line(x0,y0-len(rows)*rh,x0+sum(widths),y0-len(rows)*rh,gray,.12)
text(285,29,'Material: Mild Steel. Hot Dip Galvanised After Fabrication.',2.35,'left')
# Title block and minimal drawing notes.
line(8,23,412,23);text(13,17,'Current Assembled Geometry - For Dimensional Review',2.6,'left',bold=True);text(13,12,'Geometry Source: Native Item 2 CAD, 283 mm Correction. Do Not Scale Drawing.',2.25,'left')
text(406,17,'Item 2 | Hold Down Bar | Sheet 1 of 1 | Rev D02',2.5,'right',bold=True);text(406,12,'5 December 2026 | PETRODEK SYSTEMS PRIVATE LIMITED',2.25,'right')
c.showPage();c.save()
# Generate a sharp, shareable preview from the actual vector PDF.
doc=fitz.open(pdf);page=doc[0];page.get_pixmap(matrix=fitz.Matrix(1.8,1.8),alpha=False).save(r/'Item-2-Hold-Down-Bar-Dimensions.png')
assert len(doc)==1
raw=page.get_text();assert all(v in raw for v in ['283','1090','643','830','354'])
(r/'drawing-checks.json').write_text(json.dumps({'format':'A3 landscape','views':'Elevation, 2E plan, end','scale':'1:5 at 100% print','pages':1,'source':'hold-down-dimensions.json','holeCentreToBottomMM':d['holeCentreToBottom'],'overallMM':[1090,d['overallHeight']],'partsOnly':['2A','2B','2C','2D','2E','2F'],'pdfTextChecks':True},indent=2)+'\n')
print(str(pdf))
