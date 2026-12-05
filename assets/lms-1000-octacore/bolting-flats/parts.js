import * as THREE from 'three';
import {SPEC} from './part-spec.js';
export {SPEC};
export function createFlats(){
 if(!(SPEC.holeDiameter>0))throw Error('Hole diameter is required');
 const material=new THREE.MeshStandardMaterial({name:'Hot dip galvanised mild steel',color:'#a5afb5',metalness:.82,roughness:.39});
 const parts=SPEC.thicknesses.map(t=>{
  const L=SPEC.length/1000,W=SPEC.width/1000,shape=new THREE.Shape();
  shape.moveTo(-L/2,-W/2);shape.lineTo(L/2,-W/2);shape.lineTo(L/2,W/2);shape.lineTo(-L/2,W/2);shape.closePath();
  for(const c of SPEC.holeCentresFromEnd){const path=new THREE.Path(),cx=(c-SPEC.length/2)/1000,r=SPEC.holeDiameter/2000;for(let k=0;k<128;k++){const a=-2*Math.PI*k/128,x=cx+r*Math.cos(a),y=r*Math.sin(a);if(k===0)path.moveTo(x,y);else path.lineTo(x,y);}path.closePath();shape.holes.push(path);}
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:t/1000,bevelEnabled:false,curveSegments:64,steps:1});
  const mesh=new THREE.Mesh(geometry,material);mesh.name=`Bolting Flat — 650 x 40 x ${t} mm`;mesh.userData={role:'Bolting flat',dimensionsMM:[650,40,t],holeDiameterMM:SPEC.holeDiameter,holeCentresFromEndMM:SPEC.holeCentresFromEnd,material:SPEC.material,units:'mm',installed:false};return mesh;
 });return {parts,spec:SPEC};
}
