import * as THREE from 'three';
import {HARDWARE_SOLIDS} from './hardware-solids.js';
export const JOINT_HARDWARE=Object.freeze({JT01:{type:'carriage',diameter:.005,length:.030},JT02:{type:'hex',diameter:.010,length:.050},JT03:{type:'carriage',diameter:.010,length:.030},JT04:{type:'carriage',diameter:.010,length:.030},JT05:{type:'clevis',diameter:.010,length:.130},JT06:{type:'clevis',diameter:.010,length:.130},JT07:{type:'clevis',diameter:.010,length:.130},JT08:{type:'hex',diameter:.010,length:.045},JT09:{type:'carriage',diameter:.010,length:.030},JT13:{type:'hex',diameter:.010,length:.045}});
const geometryCache=new Map(),metal=new THREE.MeshStandardMaterial({color:0xaeb7bf,metalness:.8,roughness:.33,side:THREE.DoubleSide});
function solid(key){if(!geometryCache.has(key)){const data=HARDWARE_SOLIDS[key],indexed=new THREE.BufferGeometry();indexed.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));indexed.setIndex(data.indices);const g=indexed.toNonIndexed();indexed.dispose();g.computeVertexNormals();g.computeBoundingBox();geometryCache.set(key,g);}return geometryCache.get(key);}
function cotter(){if(!geometryCache.has('cotter')){const p=[[-.011,-.004,0],[-.005,-.0008,0],[.005,-.0008,0],[.008,-.003,0],[.010,0,0],[.008,.003,0],[.005,.0008,0],[-.005,.0008,0],[-.009,.0035,0]].map(v=>new THREE.Vector3(...v));const curve=new THREE.CatmullRomCurve3(p,false,'centripetal'),tube=new THREE.TubeGeometry(curve,64,.0006,6,false),non=tube.toNonIndexed(),vertices=Array.from(non.attributes.position.array),pos=tube.attributes.position;
 for(const end of [0,64]){const centre=curve.getPointAt(end===0?0:1);for(let j=0;j<6;j++){const a=new THREE.Vector3().fromBufferAttribute(pos,end*7+j),b=new THREE.Vector3().fromBufferAttribute(pos,end*7+j+1);vertices.push(...centre.toArray(),...(end===0?b:a).toArray(),...(end===0?a:b).toArray());}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();tube.dispose();non.dispose();geometryCache.set('cotter',g);}return geometryCache.get('cotter');}
export function createJointHardware(jointId,{grip,station=null,instance=null}={}){
 const c=JOINT_HARDWARE[jointId];if(!c||!(grip>0))throw new Error('Joint hardware requires known ID and positive grip');
 const pin=c.type==='clevis',small=c.diameter===.005,wt=pin?.0025:small?.001:.002,nut=small?.004:.008,key=pin?'clevis10x130':`${c.type}${Math.round(c.diameter*1000)}x${Math.round(c.length*1000)}`;
 if(wt+grip+wt+(pin?.001:nut)>c.length)throw new Error(jointId+' specified length cannot contain review stack');
 const group=new THREE.Group();group.name=`${jointId} — ${pin?'Clevis pin':'Bolt'} set${station?' / S'+station:''}`;
 function part(geometry,role,z,explode){const m=new THREE.Mesh(geometry,metal);m.name=jointId+' — '+role;m.position.z=z;m.userData={jointId,hardwareRole:role,assembledLocalPosition:m.position.toArray(),axialExplode:explode};group.add(m);return m;}
 part(solid(key),pin?'clevis pin':c.type==='carriage'?'carriage bolt':'hex bolt',0,-.026);
 part(solid(pin?'oversize10':small?'washer5':'washer10'),pin?'head-side oversized washer':'head-side standard washer',0,-.012);
 part(solid(pin?'oversize10':small?'washer5':'washer10'),pin?'cotter-side oversized washer':'nut-side standard washer',wt+grip,.012);
 if(pin)part(cotter(),'cotter pin',.126,.026);else part(solid(small?'nut5':'nut10'),'hex nut',wt+grip+wt,.026);
 group.userData={kind:'joint-hardware',jointId,station,instance,...c,grip,headWasherThickness:wt,washerCount:2,cotterCount:pin?1:0,nutCount:pin?0:1,underHeadLength:c.length,reviewDimensions:true,reviewNotes:['Pin/bolt diameters and lengths from user joint register Rev03; all clevis pins 10 × 130 mm','Washer/head/nut/cotter dimensions and thread/neck detail are illustrative','No unspecified bush or spacer has been inserted; pivot clearances remain review values']};return group;
}
export function setJointHardwareExploded(group,open){if(group.userData.kind!=='joint-hardware')return;for(const m of group.children){m.position.fromArray(m.userData.assembledLocalPosition);if(open)m.position.z+=m.userData.axialExplode;}}
