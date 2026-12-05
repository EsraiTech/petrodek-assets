"""Measure the emitted Three.js meshes, independently of dimension labels."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json,sys,base64
r=Path(__file__).resolve().parent
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(r.parents[2])));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);page=b.new_page();page.goto(f'http://127.0.0.1:{s.server_port}/assets/lms-1000-octacore/assembly/');page.wait_for_function('window.octacoreAssemblyReady===true')
 d=page.evaluate('''()=>{const a=octacoreAssembly;const bound=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox;},c=bound(a.parts.find(m=>m.name.startsWith('2C'))),rod=bound(a.parts.find(m=>m.name.startsWith('2B'))),f=bound(a.parts.find(m=>m.userData.kind==='foam')),row=(c.min.y+c.max.y)/2;return {units:'mm',holeRowY:row*1000,rodBottomY:rod.min.y*1000,holeCentreToBarBottom:(row-rod.min.y)*1000,foamHeight:(f.max.y-f.min.y)*1000,foamTopY:f.max.y*1000,foamBottomY:f.min.y*1000,topOf2CY:c.max.y*1000,foamTopAboveHoleRow:(f.max.y-row)*1000,foamTopBelow2CTop:(c.max.y-f.max.y)*1000,foamBottomToBarBottom:(f.min.y-rod.min.y)*1000};}''')
 assert abs(d['holeCentreToBarBottom']-283)<.01 and abs(d['foamHeight']-305)<.01,d
 assert abs(d['foamBottomToBarBottom'])<.01 and abs(d['foamTopAboveHoleRow']-22)<.01 and abs(d['foamTopBelow2CTop']-3)<.01,d
 d['checks']='Passed on actual rendered mesh bounds; tolerance 0.01 mm; native CAD datums are exact';(r/'dimensional-checks.json').write_text(json.dumps(d,indent=2)+'\n');print(json.dumps(d));
 if '--capture-section' in sys.argv:
  page.set_viewport_size({'width':1600,'height':1200});page.add_style_tag(content='main{display:block}aside{display:none}#viewer{width:100vw;height:100vh}');page.evaluate("octacoreAssembly.frame('section')");url=page.evaluate('async()=>await octacoreAssembly.png()');(r/'Foam-End-Section.png').write_bytes(base64.b64decode(url.split(',')[1]))
 b.close()
s.shutdown()
