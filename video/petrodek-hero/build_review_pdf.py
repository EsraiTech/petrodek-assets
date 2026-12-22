"""Generate the review PDF from playback-script.md using ReportLab."""
from pathlib import Path
import html,re,sys
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib import colors
source=Path(__file__).with_name('playback-script.md');output=Path(sys.argv[1])
styles=getSampleStyleSheet();styles.add(ParagraphStyle(name='BodyHero',fontName='Helvetica',fontSize=10,leading=14,spaceAfter=7,textColor=colors.HexColor('#253542')))
for key in ['Title','Heading2','Heading3']:styles[key].textColor=colors.HexColor('#1e4054');styles[key].keepWithNext=True
flow=[];last_heading=False
for line in source.read_text().splitlines():
    if not line.strip():
        if not last_heading:flow.append(Spacer(1,4))
        continue
    style='BodyHero'
    for prefix,name in [('### ','Heading3'),('## ','Heading2'),('# ','Title')]:
        if line.startswith(prefix):style=name;line=line[len(prefix):];break
    if line.startswith('- '):line='• '+line[2:]
    line=re.sub(r'\*\*(.*?)\*\*',r'<b>\1</b>',html.escape(line).replace('`',''))
    flow.append(Paragraph(line,styles[style]));last_heading=style!='BodyHero'
def footer(c,d):
    c.setStrokeColor(colors.HexColor('#ccd6dd'));c.line(42,36,553,36);c.setFont('Helvetica',8);c.setFillColor(colors.HexColor('#59717d'));c.drawString(42,24,'PETRODEK SYSTEMS | HERO PLAYBACK SCRIPT | REV 01');c.drawRightString(553,24,str(d.page))
SimpleDocTemplate(str(output),pagesize=(595.276,841.89),leftMargin=42,rightMargin=42,topMargin=40,bottomMargin=48,title='Petrodek Hero Playback Script Rev01',author='Petrodek Systems').build(flow,onFirstPage=footer,onLaterPages=footer)
