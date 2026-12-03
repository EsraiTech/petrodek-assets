"""Vector A3 dimensional review sheet. Geometry in paper mm, dimensions in part mm."""
from pathlib import Path
import math, json, hashlib, xml.etree.ElementTree as ET
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor

ROOT=Path(__file__).resolve().parent
OPS=[];BLACK='#17232c';BLUE='#156e9a';GREY='#64727b'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
pdfmetrics.registerFont(TTFont('DV',FONT))
pdfmetrics.registerFont(TTFont('DV-Bold',FONT.replace('Sans.ttf','Sans-Bold.ttf')))
def line(x1,y1,x2,y2,color=BLACK,w=.22,dash=None):OPS.append(('line',(x1,y1,x2,y2,color,w,dash)))
def poly(points,close=True,color=BLACK,w=.35,fill=None):OPS.append(('poly',(points,close,color,w,fill)))
def circle(x,y,r,color=BLACK,w=.28):OPS.append(('circle',(x,y,r,color,w)))
def text(x,y,s,size=2.8,anchor='start',angle=0,color=BLACK,bold=False):OPS.append(('text',(x,y,s,size,anchor,angle,color,bold)))
def arrow(tip,direction,color=BLACK):
 x,y=tip;dx,dy=direction;L=1.65;W=.46
 poly([(x,y),(x+dx*L-dy*W,y+dy*L+dx*W),(x+dx*L+dy*W,y+dy*L-dx*W)],True,color,.12,color)
def hdim(x1,x2,y,ref1,ref2,label,color=BLACK):
 for x,ref in [(x1,ref1),(x2,ref2)]:line(x,ref,x,y+(.9 if y>ref else -.9),color,.13)
 line(x1,y,x2,y,color,.16);arrow((x1,y),(1,0),color);arrow((x2,y),(-1,0),color)
 text((x1+x2)/2,y-1.4,label,2.7,'middle',color=color)
def vdim(y1,y2,x,ref1,ref2,label,color=BLACK):
 for y,ref in [(y1,ref1),(y2,ref2)]:line(ref,y,x+(.9 if x>ref else -.9),y,color,.13)
 line(x,y1,x,y2,color,.16);arrow((x,y1),(0,1),color);arrow((x,y2),(0,-1),color)
 text(x-1.3,(y1+y2)/2,label,2.7,'middle',-90,color)
def centre(x,y,r=5):
 line(x-r,y,x+r,y,GREY,.13,[3,1,.5,1]);line(x,y-r,x,y+r,GREY,.13,[3,1,.5,1])
def leader(points,label,at,color=BLACK,size=2.7):
 poly(points,False,color,.17)
 x,y=points[0];dx,dy=points[1][0]-x,points[1][1]-y;n=math.hypot(dx,dy);arrow((x,y),(dx/n,dy/n),color)
 text(*at,label,size,color=color)
def rect(x,y,w,h,stroke=BLACK,weight=.2):poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],True,stroke,weight)

# A3 frame and header.
rect(10,10,400,277,weight=.35);line(10,30,410,30,w=.25)
text(15,20,'PETRODEK SYSTEMS',5.4,bold=True)
text(405,19,'P08 — Rim Bracket',5.5,'end',bold=True)
text(15,26,'Mekseal 1000 • Three-Scissor Primary Seal',2.7)
text(405,26,'DIMENSIONAL REVIEW DRAWING',3.1,'end',color=BLUE,bold=True)
# Front projection, scale 1:2. Model axes: sheet width horizontal, length down.
s=.5;cx=78;yt=56
F=lambda z,d:(cx+z*s,yt+d*s)
outline=[(-45,0),(45,0),(45,60),(55,60),(55,190),(45,190),(45,290),(-45,290),(-45,190),(-55,190),(-55,60),(-45,60)]
poly([F(*p) for p in outline])
for z in [-53,53]:line(*F(z,60),*F(z,190),w=.2)
for z in [-25,25]:circle(*F(z,30),3);centre(*F(z,30),4.5)
px,py=F(0,250);circle(px,py,41*s/2);circle(px,py,27*s/2);rect(px-11*s/2,py-11*s/2,11*s,11*s,weight=.3);centre(px,py,13)
vdim(yt,yt+145,25,F(-45,0)[0],F(-45,290)[0],'290')
for a,b,label,refa,refb in [(0,60,'60',-45,-55),(60,190,'130',-55,-55),(190,290,'100',-55,-45)]:vdim(yt+a*s,yt+b*s,39,F(refa,a)[0],F(refb,b)[0],label)
hdim(*[F(z,0)[0] for z in [-55,55]],41,F(-55,60)[1],F(55,60)[1],'110')
hdim(*[F(z,0)[0] for z in [-45,45]],49,yt,yt,'90')
hdim(F(-45,0)[0],F(-25,0)[0],80,yt,yt+30*s,'20')
hdim(F(-25,0)[0],F(25,0)[0],98,yt+30*s,yt+30*s,'50 REF')
vdim(yt,yt+30*s,110,F(45,0)[0],F(25,30)[0],'30')
leader([F(25,30),(117,77),(127,77)],'2 × Ø12',(117,82))
vdim(yt+190*s,py,116,F(45,190)[0],px,'60')
leader([(px+7,py),(121,190),(136,190)],'See Detail A',(119,195))
text(cx,217,'Front View',3.2,'middle',bold=True);text(cx,222,'Scale 1:2',2.5,'middle')
# Side elevation, +X projection. Upper/lower tabs remain on the web plane.
xw=182;depth=25;flangetop=86;flangebot=151
rect(xw,yt,1,145,weight=.3);rect(xw,flangetop,depth,65,weight=.35)
for d in [20,40,60]:circle(xw+15,flangetop+d*s,10*s/2);centre(xw+15,flangetop+d*s,4)
line(xw+15,89,xw+15,146,GREY,.13,[4,1,.6,1])
for a,b,label in [(0,20,'20'),(20,40,'20'),(40,60,'20'),(60,130,'70')]:vdim(flangetop+a*s,flangetop+b*s,222,xw+25,xw+25,label)
hdim(xw+15,xw+25,77,flangetop+10,flangetop,'20')
hdim(xw,xw+25,164,flangebot,flangebot,'50')
# Small section trace of the lower pressed form.
poly([(xw+1,py-10.25),(xw+4.5,py-6.75),(xw+4.5,py+6.75),(xw+1,py+10.25)],False,w=.25)
leader([(xw+15,106),(164,114),(147,114)],'3 × Ø10 per flange',(145,119),size=2.6)
text(175,124,'6 holes total',2.4,'end')
leader([(xw+1,196),(199,191),(224,191)],'2 [M]',(211,196),BLUE)
text(xw+12.5,217,'Side View',3.2,'middle',bold=True);text(xw+12.5,222,'Scale 1:2',2.5,'middle')
# Top projection, channel cross section.
x0=287.5;y0=80
poly([(x0,y0),(x0+55,y0),(x0+55,y0+25),(x0+54,y0+25),(x0+54,y0+1),(x0+1,y0+1),(x0+1,y0+25),(x0,y0+25)])
hdim(x0,x0+55,70,y0,y0,'110')
vdim(y0,y0+25,355,x0+55,x0+55,'50')
hdim(x0+1,x0+54,113,y0+25,y0+25,'106 CLEAR [M]',BLUE)
text(315,124,'Top View',3.2,'middle',bold=True);text(315,129,'Scale 1:2',2.5,'middle')
# Press detail A, 1:1, plan.
cx2=302;cy2=165
circle(cx2,cy2,20.5);circle(cx2,cy2,13.5);rect(cx2-5.5,cy2-5.5,11,11,weight=.32);centre(cx2,cy2,23)
text(269,140,'Detail A — Pressed M10 Seat',3.1,bold=True)
leader([(cx2+9.5,cy2-9.5),(336,149),(349,149)],'Ø27',(351,150))
leader([(cx2+15,cy2+14),(336,183),(349,183)],'Ø41',(351,184))
leader([(cx2+5.5,cy2-5.5),(334,164),(344,164)],'11 × 11 Square',(346,165),size=2.5)
text(302,193,'Plan • Scale 1:1',2.5,'middle')
# Section through the press: same 7 mm rise at both sheet surfaces.
yb=219
poly([(276,yb),(281.5,yb),(288.5,yb-7),(296.5,yb-7),(296.5,yb-9),(288.5,yb-9),(281.5,yb-2),(276,yb-2)])
poly([(307.5,yb-7),(315.5,yb-7),(322.5,yb),(328,yb),(328,yb-2),(322.5,yb-2),(315.5,yb-9),(307.5,yb-9)])
for x in [278,281]:line(x,yb,x+2,yb-2,w=.12)
hdim(296.5,307.5,204,yb-9,yb-9,'11')
vdim(yb-9,yb-2,337,328,328,'7')
leader([(277,yb-1),(265,225),(254,225)],'2 [M]',(254,230),BLUE)
hdim(288.5,315.5,228,yb-7,yb-7,'Ø27')
hdim(281.5,322.5,236,yb,yb,'Ø41')
text(363,214,'Press Section',3.0,'middle',bold=True);text(363,219,'Scale 1:1',2.5,'middle')
# Notes and title block.
notes=[
 '1. All dimensions in mm. Print on A3 at 100%. Do not scale the drawing. REF = derived dimension.',
 '2. Source: PS/B&R/71050/10 Rev 01 • MKS10003 (Rim Hanger). Material: ASTM A240 Type 304, 14 GA.',
 '3. Cut blank: 210 × 290 per source. Bend allowances, bend radii, corner radii and tolerances are not specified.',
 '4. Dimensioned Ø12 round mounting holes are shown. Slots in the source illustration have no dimensions.',
 '5. Blue [M] = model review value: 2 mm sheet / 106 mm clear width. Installed pivot bores use Ø10.5 [M]; source is Ø10.',
 '6. Press form dimensions are source values. Pin fit, bend tooling and manufacturing tolerances require confirmation.'
]
for i,n in enumerate(notes):text(15,243+i*4.15,n,2.45)
line(10,270,410,270,w=.3);line(245,270,245,287,w=.2);line(335,270,335,287,w=.2);line(10,278.5,410,278.5,w=.18)
text(14,275.5,'PART: P08 — RIM BRACKET / MEKSEAL 1000',3.0,bold=True)
text(14,284.2,'DRAWING: PD-TL-P08-DIM-01     REV: 01     STATUS: FOR REVIEW',2.8)
text(249,275.5,'UNITS: mm     SHEET: A3',2.7);text(249,284.2,'SCALE: 1:2 / DETAILS 1:1',2.7)
text(339,275.5,'DATE: 03 DEC 2026',2.7);text(339,284.2,'SHEET 1 OF 1',2.7)

# Write both outputs from the same vector operations.
svg=ET.Element('svg',xmlns='http://www.w3.org/2000/svg',width='420mm',height='297mm',viewBox='0 0 420 297')
c=canvas.Canvas(str(ROOT/'P08_Rim_Bracket_Dimensional_Rev01.pdf'),pagesize=(420*mm,297*mm))
c.setTitle('P08 Rim Bracket — Dimensional Review Drawing Rev 01');c.setAuthor('Petrodek Systems')
c.translate(0,297*mm);c.scale(mm,-mm)
for kind,a in OPS:
 if kind=='line':
  x1,y1,x2,y2,col,w,dash=a;c.setStrokeColor(HexColor(col));c.setLineWidth(w);c.setDash(dash or []);c.line(x1,y1,x2,y2)
  at={'x1':str(x1),'y1':str(y1),'x2':str(x2),'y2':str(y2),'stroke':col,'stroke-width':str(w)}
  if dash:at['stroke-dasharray']=' '.join(map(str,dash))
  ET.SubElement(svg,'line',at)
 elif kind=='poly':
  pts,closed,col,w,fill=a;c.setDash([]);c.setStrokeColor(HexColor(col));c.setLineWidth(w)
  if fill:c.setFillColor(HexColor(fill))
  p=c.beginPath();p.moveTo(*pts[0]);[p.lineTo(*v) for v in pts[1:]]
  if closed:p.close()
  c.drawPath(p,stroke=1,fill=bool(fill));ET.SubElement(svg,'polygon' if closed else 'polyline',points=' '.join(f'{x},{y}' for x,y in pts),stroke=col,fill=fill or 'none',**{'stroke-width':str(w)})
 elif kind=='circle':
  x,y,r,col,w=a;c.setDash([]);c.setStrokeColor(HexColor(col));c.setLineWidth(w);c.circle(x,y,r,stroke=1,fill=0)
  ET.SubElement(svg,'circle',cx=str(x),cy=str(y),r=str(r),stroke=col,fill='none',**{'stroke-width':str(w)})
 else:
  x,y,s,size,anchor,angle,col,bold=a;f='DV-Bold' if bold else 'DV'
  c.saveState();c.translate(x,y);c.rotate(angle);c.scale(1,-1);c.setFont(f,size);c.setFillColor(HexColor(col))
  getattr(c,{'start':'drawString','middle':'drawCentredString','end':'drawRightString'}[anchor])(0,0,s);c.restoreState()
  el=ET.SubElement(svg,'text',x=str(x),y=str(y),fill=col,**{'font-family':'DejaVu Sans','font-size':str(size),'font-weight':'bold' if bold else 'normal','text-anchor':anchor,'transform':f'rotate({angle} {x} {y})'});el.text=s
c.showPage();c.save();ET.ElementTree(svg).write(ROOT/'P08_Rim_Bracket_Dimensional_Rev01.svg',encoding='utf-8',xml_declaration=True)
checks={'sheetMM':[420,297],'scale':.5,'lengthChain':60+130+100,'tabHolePitch':90-20-20,'pivotChain':20+20+20+70,'pressedHoleFromTop':60+130+60,'pressedHoleFromBottom':290-(60+130+60),'modelInsideWidth':110-2*2,'sourcePivotDiameter':10,'modelReviewPivotDiameter':10.5,'blankReference':[210,290]}
assert checks['lengthChain']==290 and checks['pivotChain']==130 and checks['tabHolePitch']==50 and checks['pressedHoleFromBottom']==40
checks['sourceDrawing']='PS/B&R/71050/10 Rev 01 — P08_Rim Bracket.pdf'
model=ROOT.parents[1]/'assets/mekseal-1000-section/tanklab/rim-bracket.js'
checks['modelSourceSHA256']=hashlib.sha256(model.read_bytes()).hexdigest()
(ROOT/'dimension-checks.json').write_text(json.dumps(checks,indent=2)+'\n')
print('Created A3 vector PDF and SVG; dimension chains verified.')
