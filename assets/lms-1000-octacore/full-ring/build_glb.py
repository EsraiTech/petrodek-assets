"""Package the actual Three.js geometry payload and retained PBR maps into a GLB.
Run check_viewer_runtime.mjs --export-payload first. No GPU or screenshot claim.
"""
from pathlib import Path
import json,struct,base64,math
import numpy as np
r=Path(__file__).resolve().parent;parts=json.loads(Path('/tmp/octacore-ring-export.json').read_text());blob=bytearray();doc={'asset':{'version':'2.0','generator':'Petrodek Assets / exact Three.js geometry payload'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],'buffers':[{}],'images':[],'textures':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}]}
def view(data,target=None):
 while len(blob)%4:blob.append(0)
 out={'buffer':0,'byteOffset':len(blob),'byteLength':len(data)}
 if target:out['target']=target
 blob.extend(data);doc['bufferViews'].append(out);return len(doc['bufferViews'])-1
tex={}
for kind in ['foam','rubber']:
 for channel in ['albedo','normal','roughness']:
  p=r.parent/'material-parts/textures'/f'{kind}-{channel}.png';v=view(p.read_bytes());doc['images'].append({'bufferView':v,'mimeType':'image/png','name':p.stem});doc['textures'].append({'sampler':0,'source':len(doc['images'])-1});tex[(kind,channel)]=len(doc['textures'])-1
materials={};topology=[]
for p in parts:
 kind=p['kind'];m=p['material'];key=(kind if kind in ['foam','rubber','vapourBarrier'] else m['name'],tuple(m['color']),m['metalness'],m['roughness'])
 if key not in materials:
  mat={'name':m['name'] or kind,'pbrMetallicRoughness':{'baseColorFactor':m['color']+[1],'metallicFactor':m['metalness'],'roughnessFactor':m['roughness']}}
  if kind in ['foam','rubber']:
   mat['pbrMetallicRoughness'].update(baseColorTexture={'index':tex[(kind,'albedo')]},metallicRoughnessTexture={'index':tex[(kind,'roughness')]});mat['normalTexture']={'index':tex[(kind,'normal')]}
  if kind=='vapourBarrier':mat['normalTexture']={'index':tex[('rubber','normal')],'scale':.25}
  materials[key]=len(doc['materials']);doc['materials'].append(mat)
 def accessor(a,typ,target,minimum=None,maximum=None):
  data=base64.b64decode(a['data']);comp={'Float32Array':5126,'Uint32Array':5125,'Uint16Array':5123}[a['type']];out={'bufferView':view(data,target),'componentType':comp,'count':a['count'],'type':typ}
  if minimum is not None:out.update(min=minimum,max=maximum)
  doc['accessors'].append(out);return len(doc['accessors'])-1
 attrs={'POSITION':accessor(p['position'],'VEC3',34962,*p['bounds']),'NORMAL':accessor(p['normal'],'VEC3',34962)}
 if p['uv']:attrs['TEXCOORD_0']=accessor(p['uv'],'VEC2',34962)
 primitive={'attributes':attrs,'material':materials[key]}
 if p['index']:primitive['indices']=accessor(p['index'],'SCALAR',34963)
 doc['meshes'].append({'name':p['name'],'primitives':[primitive]})
 for station,matrix in enumerate(p['matrices'],1):
  doc['nodes'].append({'name':p['name']+(' / HD'+str(station).zfill(3) if len(p['matrices'])>1 else ''),'mesh':len(doc['meshes'])-1,'matrix':matrix,'extras':p['meta']});doc['scenes'][0]['nodes'].append(len(doc['nodes'])-1)
 # Topology audit of the newly added thin sheet using actual Float32 mesh positions.
 if kind in ['vapourBarrier','foam','rubber']:
  pos=np.frombuffer(base64.b64decode(p['position']['data']),dtype='<f4').reshape(-1,3);ids=np.arange(len(pos)) if not p['index'] else np.frombuffer(base64.b64decode(p['index']['data']),dtype='<u4' if p['index']['type']=='Uint32Array' else '<u2');tri=pos[ids.reshape(-1,3)].astype(float);volume=np.einsum('ij,ij->i',tri[:,0],np.cross(tri[:,1],tri[:,2])).sum()/6;deg=int((np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)<1e-15).sum());assert volume>0
  edges={}
  for t in np.round(tri*1e8).astype(np.int64):
   keys=[tuple(v) for v in t]
   for i in range(3):
    e=tuple(sorted((keys[i],keys[(i+1)%3])));edges[e]=edges.get(e,0)+1
  opened=sum(n==1 for n in edges.values());nonmanifold=sum(n>2 for n in edges.values());assert opened==nonmanifold==deg==0,(opened,nonmanifold,deg)
  topology.append({'name':p['name'],'signedVolumeM3':float(volume),'nearZeroAreaTriangles':deg,'openEdges':opened,'nonManifoldEdges':nonmanifold,'nominalThicknessMM':{'rubber':2,'vapourBarrier':.4}.get(kind)})
while len(blob)%4:blob.append(0)
doc['buffers'][0]['byteLength']=len(blob);j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4);out=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(blob))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob;(r/'Octacore-Full-Tank-Installation.glb').write_bytes(out)
assert len(doc['nodes'])==6423 and len([n for n in doc['nodes'] if n['extras'].get('kind')=='foam'])==32
report={'sharedMeshCount':len(doc['meshes']),'physicalNodes':len(doc['nodes']),'embeddedTextures':6,'bytes':len(out),'changedSoftPartTopology':topology,'source':'Actual Three.js BufferGeometry; retained deterministic PBR map artifacts','webGLVisualQA':False};(r/'export-checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
