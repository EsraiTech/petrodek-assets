from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,base64,struct,sys
root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root.parent.parent)));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1500,'height':1800},device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/assets/mekseal-1000-section/')
 try:page.wait_for_function('window.sectionReady===true',timeout=120000)
 except Exception:
  print(errors);raise
 page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}');page.wait_for_timeout(200)
 report=page.evaluate('''()=>{const s=section,g=s.primary.group;g.updateMatrixWorld(true);const meshes=[];g.traverse(o=>{if(!o.isMesh)return;const b=o.geometry.boundingBox??(o.geometry.computeBoundingBox(),o.geometry.boundingBox);meshes.push({name:o.name,material:{name:o.material.name,metalness:o.material.metalness,roughness:o.material.roughness,grain:!!o.material.map,uv:!!o.geometry.attributes.uv},partId:o.userData.partId,jointId:o.userData.jointId,bounds:[...b.min.toArray(),...b.max.toArray()],vertices:o.geometry.attributes.position.count,completePart:!!o.geometry.userData.completePart,sourceVertexCount:o.geometry.userData.sourceVertexCount,finite:Array.from(o.geometry.attributes.position.array).every(Number.isFinite),scale:o.scale.toArray()});});const near=(a,b)=>Math.abs(a-b)<1e-6;const anchor=(jt,p)=>{const a=g.children.find(c=>c.userData.jointId===jt&&c.userData.station===2)?.userData.shaftStart;return a&&near(a[0],14.72-p[0])&&near(a[1],p[1]);};return {metadata:g.userData,meshes,checks:{steelExceptFabric:meshes.filter(m=>m.partId!=='P02').every(m=>m.material.metalness===1&&m.material.name==='Mekseal — brushed stainless steel'),fabricNotMetal:meshes.filter(m=>m.partId==='P02').every(m=>m.material.metalness===0),shellCoversFullP14:meshes.filter(m=>m.partId==='P14').every(m=>m.bounds[2]>=s.tankShell.userData.innerZMin&&m.bounds[5]<=s.tankShell.userData.innerZMax),shoeCoversFullP14:meshes.filter(m=>m.partId==='P14').every(m=>{const b=meshes.find(x=>x.partId==='P01').bounds;return m.bounds[2]>=b[2]&&m.bounds[5]<=b[5];}),oneP09:s.primary.counts.P09===1,twoP10:s.primary.counts.P10===2,oneP07:s.primary.counts.P07===1,oneP08:s.primary.counts.P08===1,oneP14:s.primary.counts.P14===1,fullP14:meshes.filter(m=>m.partId==='P14').every(m=>m.completePart&&m.vertices===m.sourceVertexCount&&(m.bounds[2]<-.4125||m.bounds[5]>.4125)),allRigidPartsBrushed:meshes.filter(m=>m.partId!=='P02').every(m=>m.material.grain&&m.material.uv),oneAdjacentP16:s.primary.counts.P16===1,oneShoeSection:s.primary.counts.P01===1,primaryFabricPresent:s.primary.counts.P02===1,primaryRimClampPresent:s.primary.counts.P04===1,noSecondary:g.userData.secondarySealInstalled===false,sectionWidth:meshes.filter(m=>!['P01','P14'].includes(m.partId)).every(m=>m.bounds[2]>=-.412501&&m.bounds[5]<=.412501),geometryFinite:meshes.every(m=>m.finite),unscaled:meshes.every(m=>m.scale.every(x=>x===1)),threeClevisSets:g.userData.jointRecords.filter(j=>j.type==='clevis').length===3,clevis10x130:g.userData.jointRecords.filter(j=>j.type==='clevis').every(j=>near(j.length,.130)&&j.washerCount===2&&j.cotterCount===1),jt05AnchorCorrect:anchor('JT05',g.userData.interfaces.shoePivot),jt06AnchorCorrect:anchor('JT06',g.userData.interfaces.rimPivot),jt07ShoeAnchorCorrect:anchor('JT07',g.userData.interfaces.scissorCrossing),rimMount70:near(g.userData.interfaces.rimBracketMount.holeY,.070)&&near(g.userData.interfaces.rimBracketMount.topY,.100),shoeRaised50:near(g.userData.alignment.shoeRise,.050),fabricCurvesDown:Math.min(...g.userData.alignment.fabricProfile.map(p=>p[1]))<.080,fabricExtraWidth:g.userData.alignment.fabricDevelopedWidth>.400,moduleDrop127:near(g.userData.alignment.moduleDrop,.12732233047033638),rimPivotFixed:g.userData.interfaces.rimPivot.every((v,i)=>near(v,g.userData.alignment.sourceInterfaces.rimPivot[i])),rimScissorHolePitch130:near(Math.hypot(...g.userData.interfaces.rimScissorCrossing.map((v,i)=>v-g.userData.interfaces.rimPivot[i])),.130),openJT07Reported:g.userData.alignment.jointReview.gap>.100&&g.userData.assemblyStatus==='JT07 unresolved',mechanismBelowShoeAttachment:meshes.filter(m=>['P07','P08','P09','P10','P14','P16'].includes(m.partId)).every(m=>m.bounds[4]<g.userData.alignment.shoeClampBoltY),shoeBracketPitch75:near(g.userData.interfaces.shoeBracketUpperMount.shoeHoleY-g.userData.interfaces.shoeBracketLowerMount.shoeHoleY,.075)}};}''')
 print(json.dumps({'checks':report['checks'],'counts':report['metadata']['partCounts'],'errors':errors},indent=2),flush=True)
 assert all(report['checks'].values()),report['checks']
 for view,name in [('iso','Mekseal-1000-Primary-Section'),('front','Section-Front'),('mechanism','Scissor-Assembly-Detail'),('p14','P14-Complete-Double-Pusher')]:
  page.evaluate('(v)=>section.view(v)',view);page.wait_for_timeout(100);page.locator('canvas').screenshot(path=str(root/(name+'.png')))
 page.evaluate("section.view('iso');section.primary.setCutaway(false);section.render()");page.locator('canvas').screenshot(path=str(root/'Primary-Fabric-Intact.png'))
 page.evaluate("section.primary.setCutaway(true);section.view('mechanism');section.diagnostic('clay')");page.locator('canvas').screenshot(path=str(root/'Diagnostic-Clay.png'))
 page.evaluate("section.diagnostic('normals')");page.locator('canvas').screenshot(path=str(root/'Diagnostic-Normals.png'))
 page.evaluate("section.diagnostic('final');section.view('iso')")
 if '--appearance-only' not in sys.argv:
  data=page.evaluate('''async()=>{const a=new Uint8Array(await section.glb());let s='';for(const v of a)s+=String.fromCharCode(v);return btoa(s)}''')
  glb=base64.b64decode(data);(root/'Mekseal-1000-Primary-Section.glb').write_bytes(glb)
  magic,version,length=struct.unpack_from('<III',glb);assert magic==0x46546c67 and version==2 and length==len(glb)
  chunklen,kind=struct.unpack_from('<II',glb,12);doc=json.loads(glb[20:20+chunklen]);report['glb']={'bytes':len(glb),'meshCount':len(doc['meshes']),'nodes':len(doc['nodes'])}
 else: report['glb']=json.loads((root/'assembly-checks.json').read_text())['glb']
 report['browserErrors']=errors;assert not errors,errors;(root/'assembly-checks.json').write_text(json.dumps(report,indent=2));browser.close()
server.shutdown()
