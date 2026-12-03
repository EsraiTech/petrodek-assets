import * as THREE from 'three';
import {addSteelUV} from './steel-finish.js';
// Envelope only, from TP 6200.xls, sheet TP200, certificate S1180/18,
// 03.05.2018, drawing PD 7095. Internal race/ball geometry is not supplied.
export const JT07_BEARING=Object.freeze({outerDiameter:.030,boreDiameter:.010,width:.009,
  certificateSymbol:'TP 200',certificate:'S1180/18',drawing:'PD 7095',
  odLimits:[.029991,.030],boreLimits:[.009992,.010],widthLimits:[.008880,.009]});
export function createJT07Bearings({crossing,material}){
 const c=JT07_BEARING,r=c.outerDiameter/2,b=c.boreDiameter/2,w=c.width/2;
 return [-1,1].map((side,i)=>{
  const g=new THREE.Group();g.name=`JT07 — Bearing ${i===0?'A':'B'} / 30 × 10 × 9 mm`;
  g.userData={jointId:'JT07',hardwareRole:'bearing',bearingInstance:i===0?'A':'B',
   certificateEnvelope:c,sourcePartId:null,station:2,detailCategory:'mechanism',
   mountingStatus:'Seated against P09 flange; adjacent 1 mm washer fills the gap to P10'};
  const geometry=new THREE.LatheGeometry([[b,-w],[r,-w],[r,w],[b,w],[b,-w]].map(p=>new THREE.Vector2(...p)),128);
  geometry.rotateX(Math.PI/2);addSteelUV(geometry,'JT07 bearing');
  const mesh=new THREE.Mesh(geometry,material);mesh.name=g.name;mesh.userData={jointId:'JT07',hardwareRole:'bearing',certificateEnvelope:c};
  mesh.position.copy(crossing);mesh.position.z+=side*(.045+w);g.add(mesh);return g;
 });
}
