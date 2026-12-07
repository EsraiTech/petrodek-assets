from pathlib import Path
import hashlib,json,re,shutil
r=Path(__file__).resolve().parent
h=lambda b:hashlib.sha256(b).hexdigest()[:12]
for pattern in ['scene.*.js','installed-parts.*.js']:
 for p in r.glob(pattern):p.unlink()
data=(r/'installed-parts.js').read_bytes();name='installed-parts.'+h(data)+'.js';(r/name).write_bytes(data)
s=(r/'scene.js').read_text().replace("'./installed-parts.js'",repr('./'+name));entry='scene.'+h(s.encode())+'.js';(r/entry).write_text(s)
p=r/'index.html';p.write_text(re.sub(r'src="./scene(?:\.[a-f0-9]+)?\.js"',f'src="./{entry}"',p.read_text()))
shutil.copy2(r/'cad/fit-checks.json',r/'fit-checks.json')
(r/'viewer-build.json').write_text(json.dumps({'modules':{'scene.js':entry,'installed-parts.js':name}},indent=2)+'\n')
