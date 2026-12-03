import {mountPendingReviews} from './pending-reviews.js';
import * as THREE from 'three';
import {OrbitControls} from '../ddfr-rim-section/vendor/OrbitControls.js';
import {createMeksealSection} from './seal-section.js';
import {rimChannelBoltZ} from './rim-clamping-channels.js';
import {GLTFExporter} from '../ddfr-rim-section/vendor/GLTFExporter.js';

// Metres, Y up. This LEFT-side local section reverses TankLab's reference
// radial frame: +X runs toward the tank centre/deck; +Z is tangential.
// Each tangential edge extends by 25% of the original 550 mm span.
// Accepted structural dimensions; no seal geometry is imported.
export const spec=Object.freeze({units:'metres',shellInnerX:-.280,rimShellFaceX:0,rimThickness:.010,rimTop:.100,angleLeg:.050,angleThickness:.006,angleTop:.125,upperDeckTop:0,lowerDeckTop:-(.70+.002*14.72+.31),lowerDeckTopToRimBottom:.020,deckThickness:.008,shellThickness:.012,baseSectionWidth:.55,sideExtensionFraction:.25,sectionWidth:.55*(1+2*.25),deckProjection:.43,illustrative:['deckThickness','shellThickness','sectionWidth','deckProjection','cropped local roof section']});
const rimBottom=spec.lowerDeckTop-spec.lowerDeckTopToRimBottom;
const scene=new THREE.Scene();scene.background=new THREE.Color('#26313c');
const structure=new THREE.Group();structure.name='Mekseal 1000 — Single Station Primary Section';structure.userData={...spec,frame:'+X inward toward tank centre; +Y up; +Z tangential',rimBottom,sealsInstalled:false};scene.add(structure);
const steel=new THREE.MeshStandardMaterial({color:'#9ba5a9',metalness:.68,roughness:.38});
const shellSteel=new THREE.MeshStandardMaterial({color:'#7e8a91',metalness:.64,roughness:.43});
function part(name,geometry,material=steel){const o=new THREE.Mesh(geometry,material);o.name=name;o.castShadow=true;o.receiveShadow=true;structure.add(o);return o;}
function plate(name,x0,x1,y0,y1,material){const o=part(name,new THREE.BoxGeometry(x1-x0,y1-y0,spec.sectionWidth),material);o.position.set((x0+x1)/2,(y0+y1)/2,0);return o;}
// Curved, closed 15 m shell sector, extended to support the full P14 ends.
const shellRadius=15,shellZOffset=.2875,shellMinZ=-.480,shellMaxZ=.950;
const lo=Math.asin((shellZOffset-shellMaxZ)/shellRadius),hi=Math.asin((shellZOffset-shellMinZ)/shellRadius),shellShape=new THREE.Shape();
const arcPoint=(radius,a)=>[14.72-radius*Math.cos(a),shellZOffset-radius*Math.sin(a)];
for(let i=0;i<=96;i++){const pt=arcPoint(shellRadius,lo+(hi-lo)*i/96);i?shellShape.lineTo(...pt):shellShape.moveTo(...pt);}
for(let i=96;i>=0;i--)shellShape.lineTo(...arcPoint(shellRadius+spec.shellThickness,lo+(hi-lo)*i/96));shellShape.closePath();
const shellHeight=.55-(rimBottom-.12),shellGeo=new THREE.ExtrudeGeometry(shellShape,{depth:shellHeight,bevelEnabled:false,steps:1});shellGeo.rotateX(Math.PI/2);shellGeo.translate(0,.55,0);
const tankShell=part('Tank Shell — extended curved 15 m sector',shellGeo,shellSteel);tankShell.userData={radius:15,innerZMin:shellMinZ,innerZMax:shellMaxZ,supportsCompleteP14:true};
plate('P17 — Outer Rim Plate / 10 mm',0,spec.rimThickness,rimBottom,spec.rimTop);
// One extruded L profile, not overlapping boxes: preserves the complete 50 mm
// top flat, with no self-overlap or z-fighting at its inside corner.
const x=spec.rimThickness,t=spec.angleThickness,y=spec.angleTop,L=spec.angleLeg;
const angleGroup=new THREE.Group();angleGroup.name='Inward Rim Angle — 50 × 50 × 6 / paired M10 apertures';structure.add(angleGroup);
const vertical=new THREE.Mesh(new THREE.BoxGeometry(t,L,spec.sectionWidth),steel);vertical.position.set(x+t/2,y-L/2,0);angleGroup.add(vertical);
const flangeShape=new THREE.Shape();flangeShape.moveTo(x+t,-spec.sectionWidth/2);flangeShape.lineTo(x+L,-spec.sectionWidth/2);flangeShape.lineTo(x+L,spec.sectionWidth/2);flangeShape.lineTo(x+t,spec.sectionWidth/2);flangeShape.closePath();
for(const z of rimChannelBoltZ){const hole=new THREE.Path();hole.absarc(.035,z,.006,0,Math.PI*2,true);flangeShape.holes.push(hole);}
const flangeGeo=new THREE.ExtrudeGeometry(flangeShape,{depth:t,bevelEnabled:false,steps:1,curveSegments:24});flangeGeo.rotateX(Math.PI/2);flangeGeo.translate(0,y,0);const flange=new THREE.Mesh(flangeGeo,steel);flange.name='Angle top flat — six aligned 12 mm bolt holes';angleGroup.add(flange);
// Cropped inward ends have actual zigzag cut geometry to denote continuation.
function deck(name,top){const w=spec.sectionWidth/2,shape=new THREE.Shape();shape.moveTo(x,-w);for(const p of [[.43,-w],[.43,-.055],[.407,-.025],[.453,.025],[.43,.055],[.43,w],[x,w]])shape.lineTo(...p);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:spec.deckThickness,bevelEnabled:false,steps:1});geo.rotateX(Math.PI/2);geo.translate(0,top,0);return part(name,geo);}
deck('P18 — Upper Roof Deck / cropped continuation',spec.upperDeckTop);
deck('Lower Roof Deck / top 20 mm above rim bottom',spec.lowerDeckTop);

const primary=createMeksealSection();structure.add(primary.group);
// Measurement guide is a viewer annotation, not exported manufacturing geometry.
const jr=primary.group.userData.alignment.jointReview;
const toAsset=p=>new THREE.Vector3(14.72-p[0],p[1],.2875-p[2]);
const guideGeometry=new THREE.BufferGeometry().setFromPoints([toAsset(jr.shoeSide),toAsset(jr.rimSide)]);
const guide=new THREE.Line(guideGeometry,new THREE.LineDashedMaterial({color:0xffb454,dashSize:.012,gapSize:.008,depthTest:false}));guide.computeLineDistances();guide.renderOrder=10;scene.add(guide);
structure.userData.sealsInstalled=true;structure.userData.primaryProduct='Mekseal 1000';
const hemi=new THREE.HemisphereLight('#e1e8ef','#30343b',.55);scene.add(hemi);
const key=new THREE.DirectionalLight('#fff5e6',2.5);key.position.set(2.3,3.5,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});key.shadow.normalBias=.0004;key.shadow.bias=-.00002;scene.add(key);
// Broad studio cards in a reflection-only environment. No mesh/geometry noise.
const studio=new THREE.Scene();studio.background=new THREE.Color('#c7cdd2');
function softbox(x,y,z,w,h,gain){const c=document.createElement('canvas');c.width=256;c.height=64;const cx=c.getContext('2d'),gradient=cx.createLinearGradient(0,0,256,0);gradient.addColorStop(0,'#252d37');gradient.addColorStop(.25,'#8e9cad');gradient.addColorStop(.52,'#ffffff');gradient.addColorStop(.70,'#c5cdd6');gradient.addColorStop(1,'#303a47');cx.fillStyle=gradient;cx.fillRect(0,0,256,64);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,color:new THREE.Color().setScalar(gain)}));card.position.set(x,y,z);card.lookAt(0,-.3,0);studio.add(card);}
softbox(-1.8,-.8,4,4,5,1.5);softbox(1,-2,-4,5,5,1.6);softbox(1.1,1,3.5,2.8,5,2);softbox(-3,.5,-1,3,5,1.6);softbox(2,2.5,-3,2,4,1.4);
const host=document.getElementById('viewer');const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(studio,.05);scene.environment=env.texture;scene.environmentIntensity=.85;pmrem.dispose();
const camera=new THREE.PerspectiveCamera(36,1,.01,30);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=.08;controls.maxDistance=12;controls.minZoom=.4;controls.maxZoom=18;
let verticalSpan=2.30;
function resize(){const {width,height}=host.getBoundingClientRect();camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height);}
function view(mode='iso'){for(const o of structure.children)o.visible=mode!=='p14'||o===primary.group;for(const o of primary.group.children)o.visible=mode!=='p14'||o.userData.sourcePartId==='P14'||o.userData.jointId==='JT09';guide.visible=mode!=='p14'&&document.getElementById('toggle-guide').checked;tankShell.visible=mode!=='p14'&&document.getElementById('toggle-shell').checked;document.getElementById('part-select').value=mode==='p14'?'P14':'all';document.getElementById('selection-title').textContent=mode==='p14'?'P14 · Complete Double Pusher Bar':'Mekseal 1000 · Primary Seal';camera.zoom=1;verticalSpan=2.30;let target=new THREE.Vector3(-.015,-.31,.20);if(mode==='p14'){const part=primary.group.children.find(o=>o.userData.sourcePartId==='P14'),bounds=new THREE.Box3().setFromObject(part);target=bounds.getCenter(new THREE.Vector3());verticalSpan=1.35;camera.position.copy(target).add(new THREE.Vector3(3,1.5,1.1));}else if(mode==='front')camera.position.copy(target).add(new THREE.Vector3(0,0,5));else if(mode==='mechanism'){verticalSpan=1.52;target.set(-.135,-.19,.2875);camera.position.copy(target).add(new THREE.Vector3(.25,.25,5));}else if(mode==='angle'){verticalSpan=.27;target.set(.017,.055,.19);camera.position.copy(target).add(new THREE.Vector3(.7,.45,3));}else if(mode==='bottom'){verticalSpan=.24;target.set(.04,spec.lowerDeckTop-.005,.20);camera.position.copy(target).add(new THREE.Vector3(.45,.25,3));}else camera.position.copy(target).add(new THREE.Vector3(.85,.8,5));const direction=camera.position.clone().sub(target).normalize();const distance=verticalSpan/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));camera.position.copy(target).addScaledVector(direction,distance);controls.target.copy(target);camera.lookAt(target);controls.update();resize();render();}
function render(){renderer.render(scene,camera);}new ResizeObserver(()=>{resize();render();}).observe(host);controls.addEventListener('change',render);for(const id of ['iso','front','angle','bottom','mechanism','p14'])document.getElementById(id).onclick=()=>view(id);
function download(data,name){const a=document.createElement('a');a.href=typeof data==='string'?data:URL.createObjectURL(data);a.download=name;a.click();if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
document.getElementById('save').onclick=()=>{render();download(renderer.domElement.toDataURL('image/png'),'Mekseal-1000-Single-Station-Section.png');};
async function glb(){return await new GLTFExporter().parseAsync(structure,{binary:true});}document.getElementById('glb').onclick=async()=>download(new Blob([await glb()],{type:'model/gltf-binary'}),'Mekseal-1000-Single-Station-Section.glb');
const diagnosticMaterials=new WeakMap();
window.THREE=THREE;
window.section={primary,tankShell,controls,spec,rimBottom,scene,structure,renderer,camera,view,render,glb,diagnostic(mode){structure.traverse(o=>{if(!o.isMesh)return;if(!diagnosticMaterials.has(o))diagnosticMaterials.set(o,o.material);o.material=mode==='clay'?new THREE.MeshStandardMaterial({color:'#a9a9a9',roughness:.8,metalness:0,side:THREE.FrontSide}):mode==='normals'?new THREE.MeshNormalMaterial({side:THREE.FrontSide}):diagnosticMaterials.get(o);});render();},measure(){structure.updateMatrixWorld(true);return structure.children.map(o=>({name:o.name,bounds:new THREE.Box3().setFromObject(o).min.toArray().concat(new THREE.Box3().setFromObject(o).max.toArray()),scale:o.scale.toArray(),triangles:o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3}));}};
document.getElementById('part-select').onchange=e=>{const id=e.target.value;if(id==='all'){view();return;}if(id==='P14'){view('p14');return;}view();e.target.value=id;for(const o of structure.children)o.visible=o===primary.group;for(const o of primary.group.children)o.visible=o.userData.sourcePartId===id||(id==='P04'&&o.userData.jointId==='JT02')||(['JT05','JT06','JT07'].includes(id)&&o.userData.jointId===id);guide.visible=false;const box=new THREE.Box3();for(const o of primary.group.children.filter(o=>o.userData.sourcePartId===id||(['JT05','JT06','JT07'].includes(id)&&o.userData.jointId===id)))box.union(new THREE.Box3().setFromObject(o));const target=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),span=Math.max(size.y,size.x,size.z,.12)*1.5;const dir=new THREE.Vector3(2.2,1,5).normalize();camera.position.copy(target).addScaledVector(dir,span/(2*Math.tan(THREE.MathUtils.degToRad(18))));controls.target.copy(target);controls.update();document.getElementById('selection-title').textContent=e.target.selectedOptions[0].textContent;render();};
document.getElementById('toggle-shell').onchange=e=>{tankShell.visible=e.target.checked;render();};
document.getElementById('toggle-guide').onchange=e=>{guide.visible=e.target.checked;render();};
document.getElementById('cutaway').onchange=e=>{primary.setCutaway(e.target.checked);render();};view();renderer.domElement.setAttribute('aria-label','Interactive Mekseal 1000 Three.js model');document.getElementById('loading').style.display='none';mountPendingReviews(target=>{if(['iso','mechanism','angle','front','p14'].includes(target)){view(target);return;}const select=document.getElementById('part-select');select.value=target;select.dispatchEvent(new Event('change',{bubbles:true}));});window.sectionReady=true;
