from pathlib import Path
import hashlib,json,re
r=Path(__file__).resolve().parent
h=lambda s:hashlib.sha256(s.encode()).hexdigest()[:12]
for pattern in ['scene.*.js','model.*.js','profiles.*.js','clamp-parts.*.js']:
 for p in r.glob(pattern):p.unlink()
profile=(r/'profiles.js').read_text();pn='profiles.'+h(profile)+'.js';(r/pn).write_text(profile)
clamp=(r/'clamp-parts.js').read_text();cn='clamp-parts.'+h(clamp)+'.js';(r/cn).write_text(clamp)
parent=json.loads((r.parent/'rim-fit/viewer-build.json').read_text())['modules']['installed-parts.js']
model=(r/'model.js').read_text().replace("'../rim-fit/installed-parts.js'",repr('../rim-fit/'+parent)).replace("'./profiles.js'",repr('./'+pn)).replace("'./clamp-parts.js'",repr('./'+cn));mn='model.'+h(model)+'.js';(r/mn).write_text(model)
scene=(r/'scene.js').read_text().replace("'./model.js'",repr('./'+mn));sn='scene.'+h(scene)+'.js';(r/sn).write_text(scene)
p=r/'index.html';p.write_text(re.sub(r'src="./scene(?:\.[a-f0-9]+)?\.js"',f'src="./{sn}"',p.read_text()))
(r/'viewer-build.json').write_text(json.dumps({'modules':{'scene.js':sn,'model.js':mn,'profiles.js':pn,'clamp-parts.js':cn},'installedSectionDependency':'../rim-fit/'+parent},indent=2)+'\n')
