import * as THREE from 'three';
import {createShoeClampGeometry} from './tanklab/shoe-clamp.js';
import {createJointHardware} from './tanklab/primary-hardware.js';
import {addSteelUV} from './steel-finish.js';
// Reference bolting-channel proportions: 250 long, 60 developed (10/40/10),
// 16 GA represented by 1.6 mm. Hole clearance/bend radius remain review values.
export const RIM_CHANNEL=Object.freeze({length:.250,webWidth:.040,depth:.010,thickness:.0016,boltPitch:.150,holeDiameter:.012,centres:[-.275,0,.275],radialCentre:.035,fabricTop:.126,angleUnderside:.119});
export const rimChannelBoltZ=RIM_CHANNEL.centres.flatMap(z=>[z-RIM_CHANNEL.boltPitch/2,z+RIM_CHANNEL.boltPitch/2]);
export function createRimClampingChannels(material){
 const c=RIM_CHANNEL,channels=[],hardware=[],top=c.fabricTop+c.depth;
 for(const [i,z] of c.centres.entries()){
  const group=new THREE.Group();group.name=`P04 — Two-bolt rim clamping channel ${i+1}`;group.userData={sourcePartId:'P04',partId:'P04',detailCategory:'rim',channelIndex:i+1,boltCount:2,boltCentres:[z-c.boltPitch/2,z+c.boltPitch/2],legsTowardFabric:true,reviewDimensions:true,dimensions:{...c}};
  const geo=createShoeClampGeometry({partId:'P04',partName:'Rim Clamping Channel',length:c.length,webHeight:c.webWidth,returnDepth:c.depth,thickness:c.thickness,slotPitch:c.boltPitch,slotLength:c.holeDiameter,slotWidth:c.holeDiameter});
  const matrix=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,-1,0)).setPosition(c.radialCentre,top,z);geo.applyMatrix4(matrix);addSteelUV(geo,'P04');
  const mesh=new THREE.Mesh(geo,material);mesh.name=group.name;mesh.userData={partId:'P04',pairedChannel:true,boltCount:2};group.add(mesh);channels.push(group);
  for(const [j,boltZ] of group.userData.boltCentres.entries()){
   const set=createJointHardware('JT02',{grip:top-c.angleUnderside,instance:`RC${i+1}-${j+1}`});set.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0));set.position.set(c.radialCentre,c.angleUnderside-.002,boltZ);set.name=`JT02 — Channel ${i+1}, Bolt ${j+1}`;
   set.userData={...set.userData,channelIndex:i+1,sourcePartId:null,shaftStart:set.position.toArray()};set.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();addSteelUV(o.geometry,'JT02');o.material=material;o.userData={...o.userData,partId:null};}});hardware.push(set);
  }
 }
 return {channels,hardware,top,grip:top-c.angleUnderside};
}
