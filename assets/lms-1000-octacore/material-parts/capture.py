from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,base64,struct
root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root.parents[2])));Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1600,'height':1300},device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/assets/lms-1000-octacore/material-parts/');page.wait_for_function('window.materialPartsReady===true')
 page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}')
 report=page.evaluate('''()=>{const s=materialParts,tol=1e-6,near=(a,b)=>Math.abs(a-b)<tol,box=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox;},r=box(s.casing),f=box(s.foam),af=s.vertices.map((v,i)=>{const b=s.vertices[(i+1)%8],dx=b[0]-v[0],dy=b[1]-v[1],l=Math.hypot(dx,dy),n=[dy/l,-dx/l],d=s.vertices.map(p=>p[0]*n[0]+p[1]*n[1]);return Math.max(...d)-Math.min(...d);});const normals=new Set(),n=s.foam.geometry.attributes.normal;for(let i=0;i<n.count;i++)if(Math.abs(n.getZ(i))<.5)normals.add([n.getX(i),n.getY(i)].map(v=>Math.round(v*10000)).join(','));return {spec:s.spec,acrossFlatSpansM:af,checks:{casingWidth1200:near(r.max.x-r.min.x,1.2),casingLength3000:near(r.max.z-r.min.z,3),casingThickness2:near(r.max.y-r.min.y,.002),foamLength3000:near(f.max.z-f.min.z,3),foamEightSideNormals:normals.size===8,foamAcrossFlats305:af.every(v=>near(v,.305)),foamUncompressed:near(f.max.x-f.min.x,.305)&&near(f.max.y-f.min.y,.305),nonMetalMaterials:s.casing.material.metalness===0&&s.foam.material.metalness===0,normalAndRoughnessMaps:!!s.foam.material.normalMap&&!!s.foam.material.roughnessMap,unitScale:[s.casing,s.foam].every(m=>m.scale.toArray().every(v=>v===1))},render:{calls:s.renderer.info.render.calls,triangles:s.renderer.info.render.triangles}};}''')
 assert all(report['checks'].values()),report
 for mode,name in [('pair','LMS-1000-Items-1-and-3'),('casing','Item-1-Seal-Casing'),('edge','Item-1-2mm-Edge'),('foam','Item-3-Octagonal-Foam'),('section','Item-3-305-Across-Flats'),('texture','Item-3-Sponge-Texture')]:
  page.evaluate('(m)=>materialParts.frame(m)',mode);page.locator('#viewer').screenshot(path=str(root/(name+'.png')))
 page.evaluate("materialParts.frame('pair');materialParts.diagnostic('clay')");page.locator('#viewer').screenshot(path=str(root/'Diagnostic-Clay.png'))
 page.evaluate("materialParts.diagnostic('normals')");page.locator('#viewer').screenshot(path=str(root/'Diagnostic-Normals.png'))
 page.evaluate("materialParts.diagnostic('final')")
 for k,o in enumerate([(3,2,-4),(-3,2,-4),(-3,2,4),(3,.1,4)]):
  page.evaluate('(v)=>{const s=materialParts;s.frame();s.camera.position.set(...v);s.camera.lookAt(0,.1,0);s.render();}',o);page.locator('#viewer').screenshot(path=str(root/('Orbit-'+str(k+1)+'.png')))
 page.evaluate("materialParts.frame('pair')")
 data=page.evaluate('''async()=>{const a=new Uint8Array(await materialParts.glb());let s='';for(const v of a)s+=String.fromCharCode(v);return btoa(s)}''');glb=base64.b64decode(data);(root/'LMS-1000-Items-1-and-3.glb').write_bytes(glb)
 magic,version,length=struct.unpack_from('<III',glb,0);assert magic==0x46546c67 and version==2 and length==len(glb);chunklen,_=struct.unpack_from('<II',glb,12);doc=json.loads(glb[20:20+chunklen]);assert len(doc['meshes'])==2 and len(doc['materials'])==2
 assert all('normalTexture' in m and 'baseColorTexture' in m['pbrMetallicRoughness'] and 'metallicRoughnessTexture' in m['pbrMetallicRoughness'] for m in doc['materials'])
 report['glb']={'bytes':len(glb),'meshes':len(doc['meshes']),'materials':len(doc['materials']),'embeddedImages':len(doc.get('images',[])),'pbrMapsPreserved':True}
 # Export the exact generated maps used by the Three.js scene.
 maps=page.evaluate("()=>Object.fromEntries(Object.entries(materialParts.surfaces).flatMap(([type,s])=>Object.entries(s.canvases).map(([name,c])=>[type+'-'+name,c.toDataURL('image/png').split(',')[1]])))")
 (root/'textures').mkdir(exist_ok=True)
 for name,b64 in maps.items():(root/'textures'/(name+'.png')).write_bytes(base64.b64decode(b64))
 report['topology']=page.evaluate("()=>[materialParts.casing,materialParts.foam].map(o=>{const p=o.geometry.attributes.position,edges=new Map();let volume=0,degenerate=0;const v=i=>[p.getX(i),p.getY(i),p.getZ(i)],key=a=>a.map(x=>Math.round(x*1e7)).join(',');for(let j=0;j<p.count;j+=3){const vs=[v(j),v(j+1),v(j+2)],[a,b,c]=vs;volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;const ks=vs.map(key);if(new Set(ks).size<3)degenerate++;for(let k=0;k<3;k++){const e=[ks[k],ks[(k+1)%3]].sort().join('|');edges.set(e,(edges.get(e)||0)+1);}}return {name:o.name,volume,degenerate,openEdges:[...edges.values()].filter(n=>n===1).length,nonManifoldEdges:[...edges.values()].filter(n=>n>2).length};})")
 assert all(t['volume']>0 and t['degenerate']==t['openEdges']==t['nonManifoldEdges']==0 for t in report['topology']),report['topology']
 # Mobile layout / mode controls use the real sidebar, without capture override.
 mobile=browser.new_page(viewport={'width':390,'height':844});mobile.on('pageerror',lambda e:errors.append(str(e)));mobile.goto(f'http://127.0.0.1:{server.server_port}/assets/lms-1000-octacore/material-parts/');mobile.wait_for_function('window.materialPartsReady===true')
 for mode in ['foam','section','casing','edge','pair']:mobile.click('#'+mode);assert mobile.evaluate('materialParts.mode')==mode
 assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 report['mobile']={'width':390,'noHorizontalOverflow':True,'fiveModeButtons':True};mobile.close();report['browserErrors']=errors;assert not errors,errors
 (root/'geometry-checks.json').write_text(json.dumps(report,indent=2)+'\n');browser.close()
server.shutdown();print(json.dumps({'checks':report['checks'],'glb':report['glb'],'mobile':report['mobile'],'errors':errors},indent=2))
