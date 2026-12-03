import * as THREE from 'three';
import {createSectionBay,PRIMARY_SEAL} from './tanklab/primary-seal.js';
import {cropZ,clipZ} from './clip-solid.js';
export function createMeksealSection(){
 const bay=createSectionBay();bay.updateMatrixWorld(true);
 const group=new THREE.Group();group.name='Mekseal 1000 — one middle scissor station';
 // A proper rotation, not negative scale. The offset includes the adjacent
 // between-station P16 at original Z≈575 mm within this 825 mm excerpt.
 const zOffset=.2875,frame=new THREE.Matrix4().makeTranslation(PRIMARY_SEAL.rimRadius,0,zOffset).multiply(new THREE.Matrix4().makeRotationY(Math.PI));
 const width=.825,cutParts=[],counts={},jointRecords=[],skipped=[];
 for(const child of bay.children){
  const d=child.userData;if(d.station!=null&&d.station!==2)continue;
  const holder=new THREE.Group();holder.name=child.name;holder.userData={...d,sourceStation:d.station??null,sourcePartId:d.partId??(d.detailCategory==='fabric'?'P02':null),sectionSample:true};
  child.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(frame.clone().multiply(o.matrixWorld));const cropped=cropZ(g,-width/2,width/2);if(!cropped||!cropped.attributes.position.count)return;const material=o.material.clone();material.side=THREE.DoubleSide;material.polygonOffset=false;
   const mesh=new THREE.Mesh(cropped,material);mesh.name=o.name;mesh.userData={...o.userData,partId:d.partId??(d.detailCategory==='fabric'?'P02':null),jointId:d.jointId??o.userData.jointId,station:d.station??null,sourceUnscaled:true};mesh.castShadow=false;mesh.receiveShadow=false;holder.add(mesh);
   if(d.detailCategory==='fabric'){mesh.userData.partId='P02';const cut=clipZ(cropped,.10,true);cutParts.push({mesh,full:cropped,cut});}
  });
  if(!holder.children.length){skipped.push({name:child.name,station:d.station});continue;}
  const id=holder.userData.sourcePartId;if(id)counts[id]=(counts[id]||0)+1;
  if(d.jointId)jointRecords.push({jointId:d.jointId,station:d.station,washerCount:d.washerCount,cotterCount:d.cotterCount,nutCount:d.nutCount,length:d.length,type:d.type});
  group.add(holder);
 }
 group.userData={product:'Mekseal 1000',designScissorsPerFullShoe:3,displayedScissorStations:1,sourceStation:2,secondarySealInstalled:false,partCounts:counts,jointRecords,sectionWidth:width,sourceZOffset:zOffset,interfaces:bay.userData.interfaces,rimSeat:bay.userData.rimSeat,cutaway:'Front primary fabric cropped at Z=100 mm; all solids cropped at ±412.5 mm; section geometry is baked and exported',reviewNotes:['TankLab installed poses and spring deflections retained; not a strength or seal-performance calculation.','P04 standalone 30 × 3 mm clamp remains illustrative.','Current shell/roof section is flat; seal keeps the source 15 m installed curvature, giving a small local section approximation.','P16 is the adjacent between-station pusher, not moved onto the scissor axis.']};
 function setCutaway(open){for(const p of cutParts)p.mesh.geometry=open?p.cut:p.full;group.userData.fabricCutaway=!!open;}
 setCutaway(true);return {group,setCutaway,counts,skipped};
}
