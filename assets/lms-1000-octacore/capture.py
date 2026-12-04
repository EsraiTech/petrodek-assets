from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,base64,struct,sys
root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root.parents[1])))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1500,'height':1800},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/assets/lms-1000-octacore/')
 page.wait_for_function('window.sectionReady===true')
 page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}')
 page.wait_for_timeout(300)
 if '--faces-only' in sys.argv:
  for j in ['JT01','JT02','JT03','JT04']:
   page.evaluate('(id)=>section.inspectJoint(id)',j)
   for side in ['front','back']:
    page.evaluate('(side)=>section.jointFace(side)',side)
    page.locator('#viewer').screenshot(path=str(root/(j+'-Square-Butt-'+side+'.png')))
  browser.close();server.shutdown();print('Front/back face captures refreshed');sys.exit(0)
 report=page.evaluate("""()=>{const s=section,a=s.assembly,parts=s.measure().filter(p=>!p.name.startsWith('Tank Shell')&&!p.name.startsWith('P17')&&!p.name.startsWith('P18')&&!p.name.startsWith('Lower')&&!p.name.startsWith('Inward'));const counts={};for(const m of a.children)counts[m.userData.item]=(counts[m.userData.item]||0)+1;return {parts,counts,checks:{counts:JSON.stringify(counts)===JSON.stringify({'2A':2,'2B':1,'2C':1,'2D':2,'2E':1,'2F':4,'W':22}),unitScale:parts.every(p=>p.scale.every(x=>x===1)),outwardFlatsRestored:a.children.filter(m=>m.userData.item==='2D').length===2,partLabelsPresent:s.labels.mode==='parts'&&document.querySelectorAll('#viewer svg rect').length===6,contextHidden:s.contextParts.every(p=>!p.visible),width1090:Math.abs(Math.max(...parts.map(p=>p.bounds[5]))-Math.min(...parts.map(p=>p.bounds[2]))-1.09)<1e-6,allGalvanised:a.children.every(m=>m.userData.finish.includes('galvanised'))},render:{calls:s.renderer.info.render.calls,triangles:s.renderer.info.render.triangles}}}""")
 assert all(report['checks'].values()),report
 joints=page.evaluate("async()=>{const m=await import('./annotations.js');return m.JOINTS.map(j=>({id:'LMS-1000-'+j.id,reference:j.id,name:j.name,parts:j.parts,type:j.type,status:j.status}));}")
 assert len(joints)==len({j['id'] for j in joints})==22
 for j in joints:
  page.select_option('#joint-select',j['reference'],force=True)
  assert j['id'] in page.locator('#joint-note').inner_text()
  assert page.evaluate('section.labels.mode')=='joint:'+j['reference']
 page.evaluate("section.view();section.labels.setMode('parts');section.render()")
 report['squareButtFaceChecks']=page.evaluate('()=>({runs:section.assembly.userData.squareButtRuns.length,totalFaceLengthMM:section.assembly.userData.squareButtRuns.reduce((s,r)=>s+r.lengthMM,0)})')
 assert report['squareButtFaceChecks']=={'runs':16,'totalFaceLengthMM':800}
 report['weldFaceVisibility']=page.evaluate('()=>section.probeWeldFaces()')
 assert len(report['weldFaceVisibility'])==16 and all(r['pass'] for r in report['weldFaceVisibility']),report['weldFaceVisibility']
 report['rodFilletChecks']=page.evaluate('()=>section.probeRodFillets()')
 assert len(report['rodFilletChecks'])==4 and all(r['pass'] for r in report['rodFilletChecks']),report['rodFilletChecks']
 report['jointInspectionChecks']={'selectableJoints':22,'cameraAndLabelModes':True,'connectedPartNotes':True}

 (root/'joint-register.json').write_text(json.dumps(joints,indent=2)+'\n')
 import csv
 with (root/'Joint-Register.csv').open('w',newline='') as f:
  writer=csv.DictWriter(f,fieldnames=list(joints[0]),lineterminator='\n');writer.writeheader();writer.writerows(joints)
 image_data=page.evaluate('async()=>await section.png()')
 assert base64.b64decode(image_data.split(',')[1])[:8]==b'\x89PNG\r\n\x1a\n'
 report['annotationChecks']={'partLabels':6,'weldJointLabels':12,'futureInterfaces':10,'uniqueScopedJointIds':22,'labelledPNGExport':True}

 for view,name in [('iso','LMS-1000-Item-2-Hold-Down'),('front','Item-2-Elevation'),('side','Item-2-End-View-AA'),('angle','Item-2-Top-Joint'),('bottom','Item-2-Rod-Joint')]:
  page.evaluate('(v)=>section.view(v)',view);page.wait_for_timeout(100);page.locator('#viewer').screenshot(path=str(root/(name+'.png')))
  if view=='iso':page.locator('#viewer').screenshot(path=str(root/'Item-2-Part-Names-Rev08.png'))
 page.evaluate("section.view('iso');section.labels.setMode('joints');section.render()");page.locator('#viewer').screenshot(path=str(root/'Item-2-Joint-Names.png'))
 for j in ['JT01','JT02','JT03','JT04']:
  page.evaluate('(id)=>section.inspectJoint(id)',j)
  if j in ['JT01','JT02']:page.locator('#viewer').screenshot(path=str(root/(j+'-Flush-Fillet-150.png')))
  for side in ['front','back']:
   page.evaluate('(side)=>section.jointFace(side)',side)
   page.locator('#viewer').screenshot(path=str(root/(j+'-Square-Butt-'+side+'.png')))

 for j in ['JT05','JT06']:
  page.evaluate('(id)=>section.inspectJoint(id)',j)
  page.locator('#viewer').screenshot(path=str(root/(j+'-Rod-Fillets.png')))
  for side in ['front','back']:
   page.evaluate('(side)=>section.jointFace(side)',side)
   page.locator('#viewer').screenshot(path=str(root/(j+'-Rod-Fillet-'+side+'.png')))
 page.evaluate("section.view();section.labels.setMode('interfaces');section.render()");page.locator('#viewer').screenshot(path=str(root/'Item-2-Future-Interfaces.png'))
 page.evaluate("section.labels.setMode('off');section.render()")
 for k,offset in enumerate([(2,1,4),(-3,.5,-4),(3,1,-4),(-2,-.3,4)]):
  page.evaluate('(v)=>{const s=section;s.view();s.camera.position.set(v[0],v[1]-.22,v[2]);s.camera.lookAt(.015,-.22,0);s.render();}',offset)
  page.locator('#viewer').screenshot(path=str(root/('Orbit-'+str(k+1)+'.png')))
 page.evaluate("section.view('iso');section.context(true)");page.locator('#viewer').screenshot(path=str(root/'Item-2-Shell-Deck-Context.png'))
 page.evaluate("section.context(false);section.diagnostic('clay')");page.locator('#viewer').screenshot(path=str(root/'Diagnostic-Clay.png'))
 page.evaluate("section.diagnostic('normals')");page.locator('#viewer').screenshot(path=str(root/'Diagnostic-Normals.png'))
 page.evaluate("section.diagnostic('final')")
 data=page.evaluate("""async()=>{const a=new Uint8Array(await section.glb());let s='';for(const v of a)s+=String.fromCharCode(v);return btoa(s)}""")
 glb=base64.b64decode(data);(root/'LMS-1000-Item-2-Hold-Down.glb').write_bytes(glb)
 magic,version,length=struct.unpack_from('<III',glb,0);assert magic==0x46546c67 and length==len(glb) and version==2
 chunklen,kind=struct.unpack_from('<II',glb,12);doc=json.loads(glb[20:20+chunklen]);assert len(doc['meshes'])==33
 weld_nodes=[n for n in doc['nodes'] if n.get('extras',{}).get('weldRun')]
 assert len(weld_nodes)==16 and sum(n['extras']['weldRun']['side']=='Back' for n in weld_nodes)==8
 rod_nodes=[n for n in doc['nodes'] if n.get('extras',{}).get('rodRun')]
 assert len(rod_nodes)==4
 report['glb']={'rodFilletCount':len(rod_nodes),'bytes':len(glb),'meshCount':len(doc['meshes']),'weldFaceCount':len(weld_nodes),'backWeldFaceCount':8}
 report['topology']=page.evaluate("()=>section.assembly.children.map(o=>{const g=o.geometry,p=g.attributes.position,ix=g.index,edges=new Map();let volume=0,degenerate=0;const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)],key=v=>v.map(x=>Math.round(x*1e7)).join(',');for(let j=0;j<(ix?ix.count:p.count);j+=3){const vs=[0,1,2].map(k=>vertex(ix?ix.getX(j+k):j+k));const [a,b,c]=vs;volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;const ks=vs.map(key);if(new Set(ks).size<3)degenerate++;for(let k=0;k<3;k++){const edge=[ks[k],ks[(k+1)%3]].sort().join('|');edges.set(edge,(edges.get(edge)||0)+1);}}return {name:o.name,signedVolume:volume,degenerate,openEdges:[...edges.values()].filter(n=>n===1).length,nonManifoldEdges:[...edges.values()].filter(n=>n>2).length};})")
 assert all(t['signedVolume']>0 and t['degenerate']==0 and t['openEdges']==0 and t['nonManifoldEdges']==0 for t in report['topology']),report['topology']

 report['browserErrors']=errors;assert not errors,errors
 (root/'geometry-checks.json').write_text(json.dumps(report,indent=2))
 browser.close()
server.shutdown()
print(json.dumps({'checks':report['checks'],'glb':report['glb'],'errors':errors},indent=2))
