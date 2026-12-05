from pathlib import Path
import json,math
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A3,landscape
from reportlab.lib import colors
import fitz
r=Path(__file__).resolve().parent;data=json.loads((r/'rim-dimensions.json').read_text());pdf=r/'Mekseal-1000-Outer-Rim-Section-Dimensions.pdf';c=canvas.Canvas(str(pdf),pagesize=landscape(A3))
c.setTitle('Mekseal 1000 — Outer Rim Section and Liquid-Level Fit Reference');c.setAuthor('Petrodek Systems')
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

def fmt(v):return f'{v:.2f}'.rstrip('0').rstrip('.')
for number,(key,title) in enumerate([('actualRenderedSection','CURRENT RENDERED RIM SECTION'),('agreedExampleFitBasis','AGREED 1000 mm EXAMPLE / FIT BASIS')],1):
 d=data[key]
 for a,b,e,f in [(8,8,412,8),(412,8,412,289),(412,289,8,289),(8,289,8,8)]:line(a,b,e,f)
 text(14,280,'MEKSEAL 1000 - OUTER RIM / RIM ANGLE',4,'left',bold=True);text(14,273,title,3.2,'left',col=blue,bold=True)
 text(406,280,'FIT REVIEW - STRUCTURE ONLY',3.2,'right',bold=True);text(406,273,'All Dimensions In mm | A3 | Main 1:10 | Angle Detail 1:1',2.5,'right')
 Q=lambda x,y:(120+x/10,200+y/10)
 # Rim-space liquid reference, outside the sealed deck compartment only.
 liquid=colors.HexColor('#e3f3fa');polygon([Q(d['shellInnerX'],d['rimBottom']-100),Q(0,d['rimBottom']-100),Q(0,d['liquidY']),Q(d['shellInnerX'],d['liquidY'])],liquid,liquid,.01)
 # Tank shell, rim plate, roof plates and inward angle.
 a,b=Q(d['shellInnerX']-d['shellThickness'],d['rimBottom']-100);rect(a,b,d['shellThickness']/10,(250-d['rimBottom']+100)/10)
 a,b=Q(0,d['rimBottom']);rect(a,b,d['rimThickness']/10,d['rimPlateHeight']/10)
 for y in [d['upperDeckTop'],d['lowerDeckTop']]:
  a,b=Q(d['rimThickness'],y-d['deckThickness']);rect(a,b,(d['deckProjection']-d['rimThickness'])/10,d['deckThickness']/10)
  # Conventional continuation marks, not a physical roof cut or dimension.
  bx,by=Q(400,y);line(bx-.8,by-1.4,bx+.2,by+.6,black,.25);line(bx+.4,by-1.4,bx+1.4,by+.6,black,.25)
 poly=[(10,75),(16,75),(16,119),(60,119),(60,125),(10,125)];polygon([Q(x,y) for x,y in poly])
 liquidY=Q(0,d['liquidY'])[1];rimBottom=Q(0,d['rimBottom'])[1];rimTop=Q(0,100)[1];angleTop=Q(0,125)[1];deckY=Q(0,0)[1]
 line(*Q(d['shellInnerX'],d['liquidY']),*Q(0,d['liquidY']),blue,.35)
 for xx in range(int(Q(d['shellInnerX'],0)[0])+2,119,4):line(xx,liquidY-1,xx+2,liquidY-1,blue,.1)
 hdim(Q(d['shellInnerX'],0)[0],120,246,225,fmt(d['rimSpace'])+' Rim Space',blue)
 vdim(rimBottom,rimTop,181,121,fmt(d['rimPlateHeight'])+' Rim Plate')
 vdim(liquidY,angleTop,197,126,fmt(d['liquidBelowAngleTop'])+' Angle Top To Liquid',blue)
 vdim(rimBottom,liquidY,69,120,'200',blue)
 vdim(deckY,rimTop,169,163,'100')
 leader('Tank Shell',28,232,*Q(d['shellInnerX']-6,170))
 leader('P17 - 10 mm Outer Rim Plate',25,179,*Q(5,-230))
 leader('Upper Deck - Continuation',130,185,*Q(300,-4))
 leader('Lower Deck - Continuation',133,rimBottom-11,*Q(290,d['lowerDeckTop']-4))
 leader('LIQUID LEVEL (Reference)',20,liquidY+7,*Q(-35,d['liquidY']))
 text(20,liquidY+2,'200 Above Rim-Plate Bottom',2.4,'left',col=blue)
 text(126,255,'RIM / DOUBLE-DECK SECTION  (1:10)',3,bold=True)
 # Enlarged inward-angle detail, with rim-plate top as its local vertical datum.
 D=lambda x,y:(260+x,198+(y-100))
 polygon([D(0,60),D(10,60),D(10,100),D(0,100)])
 polygon([D(x,y) for x,y in poly])
 # A section through the existing 12 mm mounting aperture.
 c.setFillColor(colors.white);c.rect(289*mm,217*mm,12*mm,6*mm,stroke=0,fill=1)
 line(289,217,289,223);line(301,217,301,223);line(295,208,295,233,blue,.12,[4,1,1,1])
 line(254,198,333,198,gray,.12,[3,1])
 hdim(270,320,238,223,'50')
 hdim(295,320,248,223,'25',blue)
 vdim(173,223,339,320,'50')
 vdim(198,223,352,270,'25')
 hdim(260,270,148,158,'10')
 leader('6 Thick',360,204,315,220)
 leader('Dia 12 Existing Bolt Hole',335,230,295,223)
 text(292,258,'INWARD ANGLE 50 x 50 x 6  (1:1)',3,bold=True)
 text(260,139,'25 mm Projection Above Rim Plate; 25 mm Lap Below Its Top.',2.4,'left')
 text(260,133,'Bolt CL 25 mm From Angle Free Edge (X=60).',2.4,'left',col=blue)
 # Vertical levels in the shared deck-relative coordinate frame.
 x0,y0=237,119;rh=7;rows=[('Level / Feature','Y Relative To Upper Deck'),('Rim-Angle Top',125),('Outer Rim-Plate Top',100),('Upper Deck Top',0),('Liquid Level (Reference)',d['liquidY']),('Lower Deck Top',d['lowerDeckTop']),('Rim-Plate Bottom',d['rimBottom'])]
 for i,(a,b) in enumerate(rows):
  yy=y0-i*rh
  if i==0:c.setFillColor(colors.HexColor('#e5ecf1'));c.rect(x0*mm,(yy-rh)*mm,166*mm,rh*mm,stroke=0,fill=1)
  text(x0+2,yy-4.6,a,2.45,'left',bold=i==0);text(401,yy-4.6,str(b) if isinstance(b,str) else fmt(b),2.45,'right',bold=i==0);line(x0,yy,403,yy,gray,.12)
 line(x0,y0-len(rows)*rh,403,y0-len(rows)*rh,gray,.12)
 text(237,62,'Lower-Deck Top Is 20 mm Above Rim-Plate Bottom.',2.5,'left')
 text(237,56,'Roof Deck t=8 And Shell t=12 Are Existing Illustrative Values.',2.35,'left')
 text(237,50,'No Primary Or Secondary Seal, Hold Down Bar Or Hardware Shown.',2.35,'left')
 if number==1:
  text(14,57,'Current Renderer: 1,159.44 mm Rim Plate; 280 mm Rim Space.',2.7,'left',bold=True)
  text(14,51,'The 200 mm Liquid Reference Is Applied From This Plate Bottom.',2.45,'left',col=blue)
  text(14,45,'The Current Scene Does Not Render A Liquid Surface; This Line Is A Design Reference.',2.35,'left')
  text(14,39,'Sheet 2 Records The Agreed 1,000 mm Example Separately. Geometry Is Unchanged.',2.35,'left')
 else:
  text(14,57,'Agreed Example: 1,000 mm Rim Plate; Nominal 200 mm Rim Space.',2.7,'left',bold=True)
  text(14,51,'Liquid Reference: 200 mm Above Rim Bottom; 825 mm Below Angle Top.',2.45,'left',col=blue)
  text(14,45,'Rim-Space Study Range: 100-350 mm. Liquid Level Varies With Each Tank.',2.35,'left')
  text(14,39,'This Sheet Is A Fit Basis, Not A Claim That The Current Render Has A 1,000 mm Plate.',2.35,'left')
 line(8,27,412,27);text(14,19,'PETRODEK SYSTEMS PRIVATE LIMITED',2.8,'left',bold=True)
 text(14,13,'Reference Sketch For Fit Review | Do Not Scale | No Fabrication Tolerances Added',2.3,'left')
 text(406,19,f'MEKSEAL 1000 | Outer Rim Section | Sheet {number} of 2 | Rev R01',2.5,'right',bold=True)
 text(406,13,'5 December 2026 | Sources: section.js / motion-study-basis.json',2.3,'right')
 c.showPage()
c.save();doc=fitz.open(pdf)
for i,page in enumerate(doc):page.get_pixmap(matrix=fitz.Matrix(1.8,1.8),alpha=False).save(r/('Mekseal-Rim-Current-Render.png' if i==0 else 'Mekseal-Rim-1000mm-Fit-Basis.png'))
assert len(doc)==2 and '1159.44' in doc[0].get_text() and '1000' in doc[1].get_text()
(r/'drawing-checks.json').write_text(json.dumps({'pages':2,'units':'mm','currentRimHeight':data['actualRenderedSection']['rimPlateHeight'],'exampleRimHeight':1000,'liquidReferenceAbovePlateBottom':200,'angleGrossLegs':[50,50],'angleThickness':6,'angleTopProjection':25,'angleBoltCentreToFreeEdge':25,'rimPlateThickness':10,'roofProjection':'Continuation only; not a fabrication length','pdfTextChecks':True},indent=2)+'\n')
print(str(pdf))
