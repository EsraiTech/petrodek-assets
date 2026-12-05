from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,base64,struct
r=Path(__file__).resolve().parent
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(r.parents[2])));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);page=b.new_page(viewport={'width':1600,'height':1100});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{s.server_port}/assets/lms-1000-octacore/bolting-flats/');page.wait_for_function('window.boltingFlatsReady===true');page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}')
 report=page.evaluate('''()=>{const s=boltingFlats;return {spec:s.spec,parts:s.parts.map((m,i)=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,p=m.geometry.attributes.position,edges=new Map();let volume=0,degenerate=0;for(let j=0;j<p.count;j+=3){const v=[0,1,2].map(k=>[p.getX(j+k),p.getY(j+k),p.getZ(j+k)]),a=v[0],bb=v[1],c=v[2],cross=[bb[1]*c[2]-bb[2]*c[1],bb[2]*c[0]-bb[0]*c[2],bb[0]*c[1]-bb[1]*c[0]];volume+=(a[0]*cross[0]+a[1]*cross[1]+a[2]*cross[2])/6;const u=bb.map((x,k)=>x-a[k]),w=c.map((x,k)=>x-a[k]);if(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])<1e-14)degenerate++;const keys=v.map(p=>p.map(x=>Math.round(x*1e8)).join(','));for(let k=0;k<3;k++){const e=[keys[k],keys[(k+1)%3]].sort().join('|');edges.set(e,(edges.get(e)||0)+1);}}return {name:m.name,boundsM:[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z],volumeM3:volume,degenerate,openEdges:[...edges.values()].filter(n=>n===1).length,nonManifoldEdges:[...edges.values()].filter(n=>n>2).length,metadata:m.userData};})};}''')
 for i,m in enumerate(report['parts']):
  assert all(abs(v-e)<1e-6 for v,e in zip(m['boundsM'],[.650,.040,[.005,.003][i]])),m
  assert m['volumeM3']>0 and m['degenerate']==m['openEdges']==m['nonManifoldEdges']==0,m
 # Raycasts through the actual openings must miss; points in stock must hit.
 probe=page.evaluate('''async()=>{const THREE=await import('../../ddfr-rim-section/vendor/three.module.js');const s=boltingFlats;s.frame('front');return s.parts.map(m=>{const holeMiss=s.spec.holeCentresFromEnd.map(c=>{const o=m.localToWorld(new THREE.Vector3((c-325)/1000,0,.1));return new THREE.Raycaster(o,new THREE.Vector3(0,0,-1)).intersectObject(m).length===0;});const o=m.localToWorld(new THREE.Vector3(-.30,0,.1));return {holesAreOpen:holeMiss,stockHit:new THREE.Raycaster(o,new THREE.Vector3(0,0,-1)).intersectObject(m).length>0};});}''')
 assert all(all(v['holesAreOpen']) and v['stockHit'] for v in probe),probe
 report['openingProbes']=probe
 for mode,name in [('pair','Octacore-Bolting-Flats'),('front','Hole-Layout'),('five','Flat-5mm'),('three','Flat-3mm'),('edge','Thickness-Detail')]:
  page.evaluate('(m)=>boltingFlats.frame(m)',mode);data=page.evaluate('async()=>await boltingFlats.png()');(r/(name+'.png')).write_bytes(base64.b64decode(data.split(',')[1]))
 page.evaluate("boltingFlats.frame('pair')");raw=page.evaluate('async()=>Array.from(new Uint8Array(await boltingFlats.glb()))');data=bytes(raw);assert data[:4]==b'glTF';doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]]);assert len(doc['meshes'])==2;assert all(m['extras']['holeDiameterMM']==report['spec']['holeDiameter'] for m in doc['nodes'] if 'mesh' in m);(r/'Octacore-Bolting-Flats.glb').write_bytes(data);report['glb']={'bytes':len(data),'meshes':2,'metadataPreserved':True}
 page.set_viewport_size({'width':390,'height':844});page.add_style_tag(content='main{display:block}aside{display:block}#viewer{width:100%;height:62vh}')
 for id in ['pair','front','five','three','edge']:page.locator('#'+id).click()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');report['mobile']={'width':390,'allFiveModeButtons':True,'noHorizontalOverflow':True};report['browserErrors']=errors;assert not errors
 (r/'geometry-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'geometry':'passed','openings':'all six through holes verified','glb':report['glb'],'mobile':'passed','browserErrors':errors}));b.close()
s.shutdown()
