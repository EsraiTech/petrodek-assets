from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,base64,struct
root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1500,'height':1800},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}')
 page.wait_for_function('window.sectionReady===true')
 page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}')
 page.wait_for_timeout(300)
 report=page.evaluate('''()=>{const s=section,parts=s.measure(),tol=1e-6;const get=n=>parts.find(p=>p.name.startsWith(n)).bounds;const rim=get('P17'),angle=get('Inward'),upper=get('P18'),lower=get('Lower'),shell=get('Tank Shell');const near=(a,b)=>Math.abs(a-b)<tol;return {spec:s.spec,rimBottom:s.rimBottom,parts,checks:{fiveParts:parts.length===5,allPartsExtendedBothSides:parts.every(p=>near(p.bounds[2],-.4125)&&near(p.bounds[5],.4125)),unitScale:parts.every(p=>p.scale.every(x=>x===1)),shellLeft:shell[3]<rim[0],gap280mm:near(rim[0]-shell[3],.28),rim10mm:near(rim[3]-rim[0],.01),rim100AboveDeck:near(rim[4]-upper[4],.1),angle50wide:near(angle[3]-angle[0],.05),angle50high:near(angle[4]-angle[1],.05),angleOnDeckSide:near(angle[0],rim[3]),angleTop125:near(angle[4],.125),lap25:near(rim[4]-angle[1],.025),lowerTop20AboveEdge:near(lower[4]-rim[1],.02),decksExtendInward:upper[3]>rim[3]&&lower[3]>rim[3]},renderer:s.renderer.getContext().getParameter(s.renderer.getContext().RENDERER)}}''')
 assert all(report['checks'].values()),report
 for view,name in [('iso','TankLab-Bare-DDFR-Section'),('front','Section-Front'),('angle','Rim-Angle-Detail'),('bottom','Lower-Deck-Detail')]:
  page.evaluate('(v)=>section.view(v)',view);page.wait_for_timeout(150);page.locator('canvas').screenshot(path=str(root/(name+'.png')))
 page.evaluate("section.view('iso');section.diagnostic('clay')");page.locator('canvas').screenshot(path=str(root/'Diagnostic-Clay.png'))
 page.evaluate("section.diagnostic('normals')");page.locator('canvas').screenshot(path=str(root/'Diagnostic-Normals.png'))
 page.evaluate("section.diagnostic('final')")
 data=page.evaluate('''async()=>{const a=new Uint8Array(await section.glb());let s='';for(const v of a)s+=String.fromCharCode(v);return btoa(s)}''')
 glb=base64.b64decode(data);(root/'TankLab-Bare-DDFR-Section.glb').write_bytes(glb)
 magic,version,length=struct.unpack_from('<III',glb,0);assert magic==0x46546c67 and length==len(glb) and version==2
 chunklen,kind=struct.unpack_from('<II',glb,12);doc=json.loads(glb[20:20+chunklen]);assert len(doc['meshes'])==5
 report['glb']={'bytes':len(glb),'meshCount':len(doc['meshes']),'names':[x.get('name') for x in doc['nodes'] if 'mesh' in x]}
 
 report['topology']=page.evaluate("()=>section.structure.children.map(o=>{const g=o.geometry,p=g.attributes.position,ix=g.index,edges=new Map();let volume=0,degenerate=0;const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)],key=v=>v.map(x=>Math.round(x*1e7)).join(',');for(let j=0;j<(ix?ix.count:p.count);j+=3){const vs=[0,1,2].map(k=>vertex(ix?ix.getX(j+k):j+k));const [a,b,c]=vs;volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;const ks=vs.map(key);if(new Set(ks).size<3)degenerate++;for(let k=0;k<3;k++){const edge=[ks[k],ks[(k+1)%3]].sort().join('|');edges.set(edge,(edges.get(edge)||0)+1);}}return {name:o.name,signedVolume:volume,degenerate,openEdges:[...edges.values()].filter(n=>n===1).length,nonManifoldEdges:[...edges.values()].filter(n=>n>2).length};})")
 assert all(t['signedVolume']>0 and t['degenerate']==0 and t['openEdges']==0 and t['nonManifoldEdges']==0 for t in report['topology']),report['topology']

 report['browserErrors']=errors;assert not errors,errors
 (root/'geometry-checks.json').write_text(json.dumps(report,indent=2))
 browser.close()
server.shutdown()
print(json.dumps({'checks':report['checks'],'glb':report['glb'],'errors':errors},indent=2))
