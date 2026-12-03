import * as THREE from 'three';
import {OrbitControls} from '../ddfr-rim-section/vendor/OrbitControls.js';
import {createMeksealSection} from './seal-section.js';
import {GLTFExporter} from '../ddfr-rim-section/vendor/GLTFExporter.js';

// Metres, Y up. This LEFT-side local section reverses TankLab's reference
// radial frame: +X runs toward the tank centre/deck; +Z is tangential.
// Each tangential edge extends by 25% of the original 550 mm span.
// Accepted structural dimensions; no seal geometry is imported.
export const spec=Object.freeze({units:'metres',shellInnerX:-.280,rimShellFaceX:0,rimThickness:.010,rimTop:.100,angleLeg:.050,angleThickness:.006,angleTop:.125,upperDeckTop:0,lowerDeckTop:-(.70+.002*14.72+.31),lowerDeckTopToRimBottom:.020,deckThickness:.008,shellThickness:.012,baseSectionWidth:.55,sideExtensionFraction:.25,sectionWidth:.55*(1+2*.25),deckProjection:.43,illustrative:['deckThickness','shellThickness','sectionWidth','deckProjection','flat local section; curvature omitted']});
const rimBottom=spec.lowerDeckTop-spec.lowerDeckTopToRimBottom;
const scene=new THREE.Scene();scene.background=new THREE.Color('#385346');
const structure=new THREE.Group();structure.name='Mekseal 1000 — Single Station Primary Section';structure.userData={...spec,frame:'+X inward toward tank centre; +Y up; +Z tangential',rimBottom,sealsInstalled:false};scene.add(structure);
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

const primary=createMeksealSection();structure.add(primary.group);
// Measurement guide is a viewer annotation, not exported manufacturing geometry.
const jr=primary.group.userData.alignment.jointReview;
const toAsset=p=>new THREE.Vector3(14.72-p[0],p[1],.2875-p[2]);
const guideGeometry=new THREE.BufferGeometry().setFromPoints([toAsset(jr.shoeSide),toAsset(jr.rimSide)]);
const guide=new THREE.Line(guideGeometry,new THREE.LineDashedMaterial({color:0xffb454,dashSize:.012,gapSize:.008,depthTest:false}));guide.computeLineDistances();guide.renderOrder=10;scene.add(guide);
structure.userData.sealsInstalled=true;structure.userData.primaryProduct='Mekseal 1000';
const hemi=new THREE.HemisphereLight('#d7e8f2','#354435',1.1);scene.add(hemi);
const key=new THREE.DirectionalLight('#fff5e6',3.2);key.position.set(2.3,3.5,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});key.shadow.normalBias=.0004;key.shadow.bias=-.00002;scene.add(key);
// Broad studio cards in a reflection-only environment. No mesh/geometry noise.
const studio=new THREE.Scene();studio.background=new THREE.Color('#9ea6af');
for(const [px,py,pz,sx,sy,intensity] of [[-2,2,3,3,4,3.2],[3,1,1,2,3,1.8],[0,3,-2,3,2,2]]){const card=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(intensity)}));card.position.set(px,py,pz);card.lookAt(0,0,0);studio.add(card);}
for(const [px,py,pz,w,h] of [[.2,-.4,3.5,2.2,4],[-.4,-.5,-3,1.6,4]]){const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(1.35)}));card.position.set(px,py,pz);card.lookAt(0,-.3,0);studio.add(card);}
const host=document.getElementById('viewer');const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(studio,.05);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,30);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minZoom=.4;controls.maxZoom=18;
let verticalSpan=2.02;
function resize(){const {width,height}=host.getBoundingClientRect(),aspect=width/height;camera.left=-verticalSpan*aspect/2;camera.right=verticalSpan*aspect/2;camera.top=verticalSpan/2;camera.bottom=-verticalSpan/2;camera.updateProjectionMatrix();renderer.setSize(width,height);}
function view(mode='iso'){for(const o of structure.children)o.visible=mode!=='p14'||o===primary.group;for(const o of primary.group.children)o.visible=mode!=='p14'||o.userData.sourcePartId==='P14'||o.userData.jointId==='JT09';guide.visible=mode!=='p14';camera.zoom=1;verticalSpan=2.02;let target=new THREE.Vector3(.065,-.31,0);if(mode==='p14'){const part=primary.group.children.find(o=>o.userData.sourcePartId==='P14'),bounds=new THREE.Box3().setFromObject(part);target=bounds.getCenter(new THREE.Vector3());verticalSpan=1.35;camera.position.copy(target).add(new THREE.Vector3(3,1.5,1.1));}else if(mode==='front')camera.position.copy(target).add(new THREE.Vector3(0,0,5));else if(mode==='mechanism'){verticalSpan=1.52;target.set(-.135,-.19,.2875);camera.position.copy(target).add(new THREE.Vector3(.25,.25,5));}else if(mode==='angle'){verticalSpan=.27;target.set(.017,.055,.19);camera.position.copy(target).add(new THREE.Vector3(.7,.45,3));}else if(mode==='bottom'){verticalSpan=.24;target.set(.04,spec.lowerDeckTop-.005,.20);camera.position.copy(target).add(new THREE.Vector3(.45,.25,3));}else camera.position.copy(target).add(new THREE.Vector3(.55,.75,5));controls.target.copy(target);camera.lookAt(target);controls.update();resize();render();}
function render(){renderer.render(scene,camera);}new ResizeObserver(()=>{resize();render();}).observe(host);controls.addEventListener('change',render);for(const id of ['iso','front','angle','bottom','mechanism','p14'])document.getElementById(id).onclick=()=>view(id);
function download(data,name){const a=document.createElement('a');a.href=typeof data==='string'?data:URL.createObjectURL(data);a.download=name;a.click();if(typeof data!=='string')setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
document.getElementById('save').onclick=()=>{render();download(renderer.domElement.toDataURL('image/png'),'Mekseal-1000-Single-Station-Section.png');};
async function glb(){return await new GLTFExporter().parseAsync(structure,{binary:true});}document.getElementById('glb').onclick=async()=>download(new Blob([await glb()],{type:'model/gltf-binary'}),'Mekseal-1000-Single-Station-Section.glb');
const diagnosticMaterials=new WeakMap();
window.section={primary,spec,rimBottom,scene,structure,renderer,camera,view,render,glb,diagnostic(mode){structure.traverse(o=>{if(!o.isMesh)return;if(!diagnosticMaterials.has(o))diagnosticMaterials.set(o,o.material);o.material=mode==='clay'?new THREE.MeshStandardMaterial({color:'#a9a9a9',roughness:.8,metalness:0,side:THREE.FrontSide}):mode==='normals'?new THREE.MeshNormalMaterial({side:THREE.FrontSide}):diagnosticMaterials.get(o);});render();},measure(){structure.updateMatrixWorld(true);return structure.children.map(o=>({name:o.name,bounds:new THREE.Box3().setFromObject(o).min.toArray().concat(new THREE.Box3().setFromObject(o).max.toArray()),scale:o.scale.toArray(),triangles:o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3}));}};
document.getElementById('cutaway').onchange=e=>{primary.setCutaway(e.target.checked);render();};view();window.sectionReady=true;
