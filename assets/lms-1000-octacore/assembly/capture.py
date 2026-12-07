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
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);page=b.new_page(viewport={'width':1600,'height':1200});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{s.server_port}/assets/lms-1000-octacore/assembly/');page.wait_for_function('window.octacoreAssemblyReady===true');page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}')
 report=page.evaluate('''()=>{const s=octacoreAssembly,rows=s.parts.filter(m=>m.userData.kind!=='hold').map(m=>{const g=m.geometry,p=g.attributes.position,ids=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),edge=new Map();let volume=0,degenerate=0;for(let i=0;i<ids.length;i+=3){const v=[0,1,2].map(k=>{const j=ids[i+k];return[p.getX(j),p.getY(j),p.getZ(j)];}),a=v[0],b=v[1],c=v[2];volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;const u=b.map((q,k)=>q-a[k]),w=c.map((q,k)=>q-a[k]);if(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])<1e-15)degenerate++;const keys=v.map(p=>p.map(q=>Math.round(q*1e8)).join(','));for(let j=0;j<3;j++){const k=[keys[j],keys[(j+1)%3]].sort().join('|');edge.set(k,(edge.get(k)||0)+1);}}return{name:m.name,volumeM3:volume,degenerate,openEdges:[...edge.values()].filter(n=>n===1).length,nonManifoldEdges:[...edge.values()].filter(n=>n>2).length,kind:m.userData.kind,metadata:m.userData};});return {rows,holdMeshes:s.parts.filter(m=>m.userData.kind==='hold').length,bolts:rows.filter(m=>m.metadata.part==='boltShank').length,heads:rows.filter(m=>m.metadata.part==='boltHead').length,washers:rows.filter(m=>m.metadata.part==='washer').length,nuts:rows.filter(m=>m.metadata.part==='nut').length};}''')
 for m in report['rows']:assert m['volumeM3']>0 and m['degenerate']==m['openEdges']==m['nonManifoldEdges']==0,m
 casing=next(m for m in report['rows'] if m['kind']=='rubber');assert casing['metadata']['holesDiameterMM']==11 and casing['metadata']['edgeToHoleCentreMM']==25 and casing['metadata']['holePitchMM']==220
 datum=page.evaluate('()=>octacoreAssembly.datum');assert abs(datum['holeRowY']-datum['barBottomY']-.305)<1e-8 and abs(datum['foamHeight']-.305)<1e-8;report['dimensionalDatumsM']=datum
 foam=next(m for m in report['rows'] if m['kind']=='foam');assert foam['metadata']['acrossFlatsMM']==305 and foam['metadata']['lengthMM']==3000 and not foam['metadata']['compressed']
 assert report['holdMeshes']==33 and report['bolts']==report['heads']==report['nuts']==3 and report['washers']==6,report
 for mode,name in [('barrier','Primary-Vapour-Barrier'),('barrier-only','Primary-Vapour-Barrier-Isolated'),('back','Octacore-First-Assembly'),('front','Front-Nuts'),('section','Foam-End-Section'),('joint','JT24-Bolt-Detail'),('stack','JT24-Side-Stack'),('exploded','Exploded-Stack')]:
  page.evaluate('(m)=>octacoreAssembly.frame(m)',mode);url=page.evaluate('async()=>await octacoreAssembly.png()');(r/(name+'.png')).write_bytes(base64.b64decode(url.split(',')[1]))
 page.evaluate("octacoreAssembly.frame('back')");raw=base64.b64decode(page.evaluate('async()=>{const a=new Uint8Array(await octacoreAssembly.glb());let s="";for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(s);}'));assert raw[:4]==b'glTF';d=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]]);assert len(d['meshes'])==53,len(d['meshes']);assert len([n for n in d['nodes'] if n.get('extras',{}).get('part')=='washer'])==6;(r/'Octacore-First-Assembly.glb').write_bytes(raw);report['glb']={'meshes':len(d['meshes']),'bytes':len(raw),'washerMetadataCount':6}
 page.set_viewport_size({'width':390,'height':844});page.add_style_tag(content='main{display:block}aside{display:block}#viewer{width:100%;height:62vh}');
 for id in ['back','front','section','joint','stack','exploded','barrier','barrier-only']:page.locator('#'+id).click()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');report['mobile']={'eightButtons':True,'noOverflow':True};report['errors']=errors;assert not errors
 (r/'geometry-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='rows'}));b.close()
s.shutdown()
