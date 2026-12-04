import * as THREE from 'three';
import {annotationLayer,JOINTS} from './annotations.js?v=07';
import {HOLD_DOWN_SOLIDS,SQUARE_BUTT_RUNS,ROD_WELD_RUNS} from './hold-down-solids.js?v=07';
import {OrbitControls} from '../ddfr-rim-section/vendor/OrbitControls.js';
import {GLTFExporter} from '../ddfr-rim-section/vendor/GLTFExporter.js';

// Metres, Y up. This LEFT-side local section reverses TankLab's reference
// radial frame: +X runs toward the tank centre/deck; +Z is tangential.
// Each tangential edge extends by 25% of the original 550 mm span.
// Accepted structural dimensions; no seal geometry is imported.
export const spec=Object.freeze({units:'metres',shellInnerX:-.280,rimShellFaceX:0,rimThickness:.010,rimTop:.100,angleLeg:.050,angleThickness:.006,angleTop:.125,upperDeckTop:0,lowerDeckTop:-(.70+.002*14.72+.31),lowerDeckTopToRimBottom:.020,deckThickness:.008,shellThickness:.012,baseSectionWidth:.55,sideExtensionFraction:.25,sectionWidth:.55*(1+2*.25),deckProjection:.43,illustrative:['deckThickness','shellThickness','sectionWidth','deckProjection','flat local section; curvature omitted']});
const rimBottom=spec.lowerDeckTop-spec.lowerDeckTopToRimBottom;
const scene=new THREE.Scene();scene.background=new THREE.Color('#385346');
const structure=new THREE.Group();structure.name='TankLab — Bare DDFR Left-Side Section';structure.userData={...spec,frame:'+X inward toward tank centre; +Y up; +Z tangential',rimBottom,sealsInstalled:false};scene.add(structure);
const steel=new THREE.MeshStandardMaterial({color:'#9ba5a9',metalness:.68,roughness:.38});
const shellSteel=new THREE.MeshStandardMaterial({color:'#7e8a91',metalness:.64,roughness:.43});
function part(name,geometry,material=steel){const o=new THREE.Mesh(geometry,material);o.name=name;o.castShadow=true;o.receiveShadow=true;structure.add(o);return o;}
function plate(name,x0,x1,y0,y1,material){const o=part(name,new THREE.BoxGeometry(x1-x0,y1-y0,spec.sectionWidth),material);o.position.set((x0+x1)/2,(y0+y1)/2,0);return o;}
plate('Tank Shell — illustrative 12 mm local flat section',spec.shellInnerX-spec.shellThickness,spec.shellInnerX,rimBottom-.12,.55,shellSteel);
plate('P17 — Outer Rim Plate / 10 mm',0,spec.rimThickness,rimBottom,spec.rimTop);
// One extruded L profile, not overlapping boxes: preserves the complete 50 mm
// top flat, with no self-overlap or z-fighting at its inside corner.
const x=spec.rimThickness,t=spec.angleThickness,y=spec.angleTop,L=spec.angleLeg;
const angleShape=new THREE.Shape();angleShape.moveTo(x,y-L);for(const p of [[x+t,y-L],[x+t,y-t],[x+L,y-t],[x+L,y],[x,y]])angleShape.lineTo(...p);angleShape.closePath();
const angleGeo=new THREE.ExtrudeGeometry(angleShape,{depth:spec.sectionWidth,bevelEnabled:false,steps:1});angleGeo.translate(0,0,-spec.sectionWidth/2);
part('Inward Rim Angle — 50 × 50 × 6 / 25 mm lap',angleGeo);
// Cropped inward ends have actual zigzag cut geometry to denote continuation.
function deck(name,top){const w=spec.sectionWidth/2,shape=new THREE.Shape();shape.moveTo(x,-w);for(const p of [[.43,-w],[.43,-.055],[.407,-.025],[.453,.025],[.43,.055],[.43,w],[x,w]])shape.lineTo(...p);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:spec.deckThickness,bevelEnabled:false,steps:1});geo.rotateX(Math.PI/2);geo.translate(0,top,0);return part(name,geo);}
deck('P18 — Upper Roof Deck / cropped continuation',spec.upperDeckTop);
deck('Lower Roof Deck / top 20 mm above rim bottom',spec.lowerDeckTop);

const contextParts=[...structure.children];
const assembly=new THREE.Group();assembly.name='Petrodek LMS-1000 Octacore — Item 2 Hold Down Bar';structure.add(assembly);
const zinc=new THREE.MeshStandardMaterial({color:'#a5afb5',metalness:.82,roughness:.39});
const weldFaceFinish=new THREE.MeshStandardMaterial({name:'Galvanised flush square butt weld face',color:'#82949e',metalness:.82,roughness:.56});
assembly.userData.squareButtRuns=SQUARE_BUTT_RUNS;assembly.userData.rodFilletRuns=ROD_WELD_RUNS;assembly.userData.topWelds={legMM:5,runEachMM:150,plateShiftDeckwardMM:5};
for(const p of HOLD_DOWN_SOLIDS){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.positions,3));g.setIndex(p.indices);const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();const m=new THREE.Mesh(flat,(p.weldRun||p.rodRun)?weldFaceFinish:zinc);m.name=p.name;m.userData={item:p.item,role:p.role,weldRun:p.weldRun,rodRun:p.rodRun,finish:'MS / hot dip galvanised after fabrication'};m.castShadow=true;m.receiveShadow=true;assembly.add(m);}
// Preview seat: 2A flange underside rests on the approved angle top.
assembly.position.y=spec.angleTop+.005;
for(const p of contextParts)p.visible=false;
function context(show){for(const p of contextParts)p.visible=show;view(show?'context':'iso');}
function item(id='all'){for(const p of assembly.children)p.visible=id==='all'||p.userData.item===id;render();}
document.getElementById('context').onchange=e=>context(e.target.checked);
document.getElementById('item').onchange=e=>item(e.target.value);
const hemi=new THREE.HemisphereLight('#d7e8f2','#354435',1.1);scene.add(hemi);
const key=new THREE.DirectionalLight('#fff5e6',3.2);key.position.set(-3,3.5,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});key.shadow.normalBias=.0004;key.shadow.bias=-.00002;scene.add(key);
// Broad studio cards in a reflection-only environment. No mesh/geometry noise.
const studio=new THREE.Scene();studio.background=new THREE.Color('#738480');
for(const [px,py,pz,sx,sy,intensity] of [[-2,2,3,3,4,3.2],[3,1,1,2,3,1.8],[0,3,-2,3,2,2]]){const card=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(intensity)}));card.position.set(px,py,pz);card.lookAt(0,0,0);studio.add(card);}
const host=document.getElementById('viewer');const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(studio,.05);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,30);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minZoom=.4;controls.maxZoom=18;
const labels=annotationLayer({THREE,host,camera});
for(const id of ['parts','joints','interfaces','off'])document.getElementById('label-'+id).onclick=()=>{labels.setMode(id);render();};
const jointSelect=document.getElementById('joint-select');
for(const j of JOINTS){const o=document.createElement('option');o.value=j.id;o.textContent=j.id+' · '+j.name;jointSelect.appendChild(o);}
function inspectJoint(id){const j=JOINTS.find(j=>j.id===id);if(!j){view();labels.setMode('parts');render();return;}item('all');context(false);labels.setMode('joint:'+id);verticalSpan=.24;camera.zoom=1;const target=new THREE.Vector3(...j.point);camera.position.copy(target).add(new THREE.Vector3(-2,.65,3));controls.target.copy(target);camera.lookAt(target);controls.update();resize();render();jointSelect.value=id;document.getElementById('joint-note').textContent='LMS-1000-'+j.id+' · '+j.parts+' — '+j.type+'. '+j.status;}
jointSelect.onchange=e=>inspectJoint(e.target.value);
function jointFace(side){const selected=JOINTS.find(j=>j.id===jointSelect.value),parent=selected?.parent||(['JT02','JT03','JT04','JT05','JT06'].includes(selected?.id)?selected.id:'JT01');inspectJoint(parent);const centre=['JT03','JT04'].includes(parent),rod=['JT05','JT06'].includes(parent),z=['JT01','JT03','JT05'].includes(parent)?-.44:.44,target=new THREE.Vector3(-.0025,rod?assembly.position.y+ROD_WELD_RUNS.find(r=>r.joint===parent).positionMM[1]/1000:centre?-.30:.105,z);verticalSpan=rod?.13:.23;camera.position.copy(target).add(new THREE.Vector3(side==='front'?-5:5,0,0));controls.target.copy(target);camera.lookAt(target);controls.update();labels.setMode((rod?'rod-':'butt-')+side+':'+parent);renderer.shadowMap.enabled=false;resize();render();}
function probeRodFillets(){scene.updateMatrixWorld(true);return ROD_WELD_RUNS.map(r=>{const front=r.side==='Front',ray=new THREE.Raycaster(new THREE.Vector3(front?-1:1,assembly.position.y+r.positionMM[1]/1000,r.positionMM[2]/1000),new THREE.Vector3(front?1:-1,0,0));const hit=ray.intersectObjects(assembly.children,false)[0];return {joint:r.joint,side:r.side,firstHit:hit?.object.name,pass:hit?.object.userData.rodRun?.joint===r.joint&&hit?.object.userData.rodRun?.side===r.side};});}
function probeWeldFaces(){scene.updateMatrixWorld(true);return SQUARE_BUTT_RUNS.map(r=>{const front=r.side==='Front',ray=new THREE.Raycaster(new THREE.Vector3(front?-1:1,assembly.position.y+r.positionMM[1]/1000,r.zMM/1000),new THREE.Vector3(front?1:-1,0,0));const hit=ray.intersectObjects(assembly.children,false)[0];return {joint:r.joint,parent:r.parent,side:r.side,firstHit:hit?.object.name,pass:hit?.object.userData.weldRun?.joint===r.joint&&hit?.object.userData.weldRun?.parent===r.parent&&hit?.object.userData.weldRun?.side===r.side};});}
for(const side of ['front','back'])document.getElementById('joint-'+side).onclick=()=>jointFace(side);
let verticalSpan=2.02;
function resize(){const {width,height}=host.getBoundingClientRect(),aspect=width/height;camera.left=-verticalSpan*aspect/2;camera.right=verticalSpan*aspect/2;camera.top=verticalSpan/2;camera.bottom=-verticalSpan/2;camera.updateProjectionMatrix();renderer.setSize(width,height);}
function view(mode='iso'){renderer.shadowMap.enabled=true;camera.zoom=1;verticalSpan=1.62;let target=new THREE.Vector3(.015,-.22,0);if(mode==='context'){verticalSpan=1.95;target.set(.015,-.30,0);}if(mode==='front'){verticalSpan=1.85;camera.position.copy(target).add(new THREE.Vector3(-5,0,0));}else if(mode==='angle'){verticalSpan=.29;target.set(.028,.094,-.435);camera.position.copy(target).add(new THREE.Vector3(-1,.8,2));}else if(mode==='bottom'){verticalSpan=.25;target.set(-.002,-.498,.435);camera.position.copy(target).add(new THREE.Vector3(-1,.35,2));}else if(mode==='side')camera.position.copy(target).add(new THREE.Vector3(0,0,5));else camera.position.copy(target).add(new THREE.Vector3(-2.7,1.25,4));controls.target.copy(target);camera.lookAt(target);controls.update();resize();render();}
function render(){renderer.render(scene,camera);labels.update();}new ResizeObserver(()=>{resize();render();}).observe(host);controls.addEventListener('change',render);for(const id of ['iso','front','side','angle','bottom'])document.getElementById(id).onclick=()=>view(id);
function download(data,name){const a=document.createElement('a');a.href=typeof data==='string'?data:URL.createObjectURL(data);a.download=name;a.click();if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
async function png(){render();const c=document.createElement('canvas'),src=renderer.domElement;c.width=src.width;c.height=src.height;const ctx=c.getContext('2d');ctx.drawImage(src,0,0);const xml=new XMLSerializer().serializeToString(labels.svg),url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}));const im=new Image();im.src=url;await im.decode();ctx.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/png');}
document.getElementById('save').onclick=async()=>download(await png(),'LMS-1000-Item-2-Hold-Down.png');
async function glb(){return await new GLTFExporter().parseAsync(structure,{binary:true});}document.getElementById('glb').onclick=async()=>download(new Blob([await glb()],{type:'model/gltf-binary'}),'LMS-1000-Item-2-Hold-Down.glb');
window.section={probeRodFillets,probeWeldFaces,jointFace,inspectJoint,labels,png,assembly,contextParts,context,item,spec,rimBottom,scene,structure,renderer,camera,view,render,glb,diagnostic(mode){structure.traverse(o=>{if(!o.isMesh)return;o.userData.originalMaterial??=o.material;o.material=mode==='clay'?new THREE.MeshStandardMaterial({color:'#a9a9a9',roughness:.8,metalness:0,side:THREE.FrontSide}):mode==='normals'?new THREE.MeshNormalMaterial({side:THREE.FrontSide}):o.userData.originalMaterial;});render();},measure(){structure.updateMatrixWorld(true);return [...contextParts,...assembly.children].map(o=>({name:o.name,bounds:new THREE.Box3().setFromObject(o).min.toArray().concat(new THREE.Box3().setFromObject(o).max.toArray()),scale:o.scale.toArray(),triangles:o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3}));}};
view();window.sectionReady=true;
