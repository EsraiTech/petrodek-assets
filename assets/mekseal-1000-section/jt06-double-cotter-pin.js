import * as THREE from 'three';
import {createJointHardware} from './tanklab/primary-hardware.js';
import {JT06_PIN_SOLID} from './jt06-pin-solid.js';
import {JT07_STACK} from './jt07-stack.js';

export const JT06_PIN=Object.freeze({diameter:.010,length:.130,lengthReference:'overall',
 crossHoleDiameter:.0032,crossHoleCentres:[.004,.126],washerThickness:.0025,
 cotterWireDiameterReview:.0012,grip:JT07_STACK.outerWebFaceSpan,reviewDimensions:true});
export function createJT06DoubleCotterPin(){return createDoubleCotterPivotPin({jointId:'JT06',grip:JT06_PIN.grip});}
export function createDoubleCotterPivotPin({jointId,grip}){
 if(!['JT05','JT06'].includes(jointId)||!(grip>0))throw new Error('Double-cotter pin requires a known pivot and grip');
 const c={...JT06_PIN,grip},g=new THREE.Group(),template=createJointHardware(jointId,{grip:c.grip,station:2});
 const material=template.children[0].material;
 g.name=jointId+' — Headless pivot pin / cotter pins both ends';
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(JT06_PIN_SOLID.positions,3));geo.setIndex(JT06_PIN_SOLID.indices);
 const pinGeo=geo.toNonIndexed();geo.dispose();pinGeo.computeVertexNormals();
 const part=(geometry,name,role,z)=>{const o=new THREE.Mesh(geometry,material);o.name=jointId+' — '+name;o.position.z=z;o.userData={jointId,hardwareRole:role};g.add(o);return o;};
 part(pinGeo,'headless pin with two real cross holes','headless pivot pin',0);
 const washer=template.children.find(o=>o.userData.hardwareRole==='head-side oversized washer').geometry;
 const cotter=template.children.find(o=>o.userData.hardwareRole==='cotter pin').geometry;
 const washerStarts=[(c.length-c.grip)/2-c.washerThickness,(c.length+c.grip)/2];
 for(let i=0;i<2;i++){
  part(washer.clone(),`end ${i+1} oversized washer`,'end washer',washerStarts[i]);
  const split=part(cotter.clone(),`end ${i+1} cotter pin`,'cotter pin',c.crossHoleCentres[i]);
  if(i===0)split.rotation.z=Math.PI;
 }
 const axialClearanceEach=washerStarts[0]-(c.crossHoleCentres[0]+c.cotterWireDiameterReview/2);
 if(axialClearanceEach<=0)throw new Error('JT06 cotter envelope interferes with washer stack');
 g.userData={kind:'joint-hardware',jointId,station:2,detailCategory:'mechanism',
  type:'double-cotter',headless:true,diameter:c.diameter,length:c.length,lengthReference:'overall',
  grip:c.grip,washerCount:2,cotterCount:2,nutCount:0,crossHoleCount:2,
  crossHoleCentres:c.crossHoleCentres,crossHoleDiameter:c.crossHoleDiameter,
  washerStarts,axialClearanceEach,nominalAxialEndplay:2*axialClearanceEach,
  retention:'Cotter + washer at each end; no head, nut or axial tightening',reviewDimensions:true,
  reviewNotes:['JT05 and JT06 use headless pins with a washer and cotter at each end, per user instructions. JT07 retains threaded-end lock-nut retention.',
   '10 × 130 mm retained nominal pin size; headless pin length is overall.',
   'Cross-hole diameter/positions, washer/cotter envelopes, shaft fit and operating endplay remain review values.',
   'Cotters retain the stack axially without applying nut preload. Nominal geometric clearance does not certify freedom under load.']};
 return g;
}
