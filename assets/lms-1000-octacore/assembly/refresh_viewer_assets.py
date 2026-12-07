"""Content-address geometry and entry modules so an old browser cache cannot mix revisions."""
from pathlib import Path
import hashlib,re,json
r=Path(__file__).resolve().parent
files={}
for source,stem in [(r.parent/'hold-down-solids.js','hold-down'),(r/'assembly-solids.js','assembly-data'),(r/'previous-position.js','previous-position')]:
 data=source.read_bytes();name=f'{stem}.{hashlib.sha256(data).hexdigest()[:12]}.js';(r/name).write_bytes(data);files[source.name]=name
s=(r/'scene.js').read_text();s=re.sub(r"'\.\./hold-down-solids\.js[^']*'", "'./"+files['hold-down-solids.js']+"'",s);s=re.sub(r"'\./assembly-solids\.js[^']*'", "'./"+files['assembly-solids.js']+"'",s);s=s.replace("'./previous-position.js'","'./"+files['previous-position.js']+"'");name='scene.'+hashlib.sha256(s.encode()).hexdigest()[:12]+'.js';(r/name).write_text(s);files['scene.js']=name
p=r/'index.html';html=p.read_text();html=re.sub(r'src="\./scene[^" ]*\.js(?:\?[^" ]*)?"',f'src="./{name}"',html);p.write_text(html);(r/'lowered-22mm.html').write_text(html);(r/'primary-vapour-barrier.html').write_text(html)
keep=set(files.values())
for p in r.glob('*.js'):
 if re.fullmatch(r'(scene|hold-down|assembly-data|previous-position)\.[0-9a-f]{12}\.js',p.name) and p.name not in keep:p.unlink()
(r/'viewer-build.json').write_text(json.dumps({'label':'Primary Vapour Barrier — 0.4 mm TPU Fabric','modules':files,'physicalGeometryChanged':True,'addedPart':'Primary Vapour Barrier, 0.4 mm TPU-coated fabric'},indent=2)+'\n');print(json.dumps(files))
