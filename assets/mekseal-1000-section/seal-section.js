import * as THREE from 'three';
import {createSectionBay,PRIMARY_SEAL} from './tanklab/primary-seal.js';
import {cropZ,clipZ} from './clip-solid.js';
import {createSteelFinish,addSteelUV} from './steel-finish.js';
import {createShoePlateGeometry,shoePlateHoles,SHOE_PLATE_MAIN} from './tanklab/shoe-plate.js';
import {createRimClampingChannels,RIM_CHANNEL} from './rim-clamping-channels.js';
import {PUSHER_PLATE} from './tanklab/pusher-plate.js';
export function createMeksealSection(){
 const bay=createSectionBay();
 for(const child of [...bay.children])if(child.userData.partId==='P04'||child.userData.jointId==='JT02')child.removeFromParent();
 const shoePart=bay.children.find(c=>c.userData.partId==='P01');
 const shoeGeo=createShoePlateGeometry({variant:'main',installed:true,radius:PRIMARY_SEAL.contactRadius,installedMaxSpan:.150,lapTaper:SHOE_PLATE_MAIN.thickness+.0002,includeBottomHoles:false});
 // Smooth the genuinely cylindrical web analytically. Keep folds and formed
 // countersinks hard: their normals are not nearly radial in the first place.
 const sp=shoeGeo.attributes.position,sn=shoeGeo.attributes.normal;
 for(let i=0;i<sp.count;i++){const radial=new THREE.Vector3(sp.getX(i)+PRIMARY_SEAL.contactRadius,0,sp.getZ(i)).normalize(),normal=new THREE.Vector3().fromBufferAttribute(sn,i),dot=normal.dot(radial);if(Math.abs(dot)>.995){radial.multiplyScalar(Math.sign(dot));sn.setXYZ(i,...radial.toArray());}}
 shoeGeo.userData.smoothCylindricalWeb=true;shoePart.children.find(c=>c.isMesh).geometry=shoeGeo;
 // Keep the lowered shoe/fabric, but restore P08 and its attached P14/bolts
 // to the accepted rim-extension mounting datum. Never stretch an arm to close
 // an unresolved joint: seat P10 on JT06 and report its actual JT07 shortfall.
 const oldProfile=bay.userData.fabricProfile,levelY=bay.userData.rimSeat.barrierBottom;
 const shoeRise=.050,sagDepth=.075;
 const moduleDrop=oldProfile.at(-2)[1]-levelY-shoeRise;
 const sourceInterfaces=JSON.parse(JSON.stringify(bay.userData.interfaces));
 const A=new THREE.Vector3(...sourceInterfaces.shoePivot);A.y-=moduleDrop;
 const C=new THREE.Vector3(...sourceInterfaces.rimPivot);
 const X=new THREE.Vector3(...sourceInterfaces.scissorCrossing);X.y-=moduleDrop;
 const oldC=C.clone();oldC.y-=moduleDrop;
 const oldVector=X.clone().sub(oldC),targetVector=X.clone().sub(C);
 const rotation=Math.atan2(targetVector.y,targetVector.x)-Math.atan2(oldVector.y,oldVector.x);
 const restoreRimArm=new THREE.Matrix4().makeTranslation(...C.toArray()).multiply(new THREE.Matrix4().makeRotationZ(rotation)).multiply(new THREE.Matrix4().makeTranslation(...oldC.clone().negate().toArray()));
 const Q=C.clone().add(targetVector.clone().normalize().multiplyScalar(oldVector.length()));
 const movedParts=new Set(['P01','P03','P07','P09','P10']);
 const movingJoints=new Set(['JT01','JT03','JT04','JT05','JT07']);
 const pusherSourceMountY=-.220+PUSHER_PLATE.developedLength/2-PUSHER_PLATE.slotFromMountingEnd;
 const pusherMountY=sourceInterfaces.rimBracketMount.holeY,pusherShift=pusherMountY-pusherSourceMountY;
 const poseRecords=[];
 for(const child of bay.children){const d=child.userData,previousY=child.position.y;
  if(movedParts.has(d.partId)||movingJoints.has(d.jointId))child.position.y-=moduleDrop;
  if(d.partId==='P16'||d.jointId==='JT13')child.position.y+=pusherShift;
  if(d.partId==='P10'&&d.station===2)child.applyMatrix4(restoreRimArm);
  poseRecords.push({partId:d.partId??null,jointId:d.jointId??null,station:d.station??null,previousY,currentY:child.position.y,deltaY:child.position.y-previousY});
 }
 // Extra developed fabric forms a smooth downward curve between fixed rim
 // attachment and raised shoe attachment; retain the 40 mm clamping return.
 // P04 and JT02 stay on the existing angle flat; no secondary seal is added.
 const rimExit=oldProfile[1][0],shoeRadius=oldProfile.at(-2)[0];
 const sheetY=f=>levelY+shoeRise*f-4*sagDepth*f*(1-f);
 const fabric=[oldProfile[0].slice(),oldProfile[1].slice(),...Array.from({length:64},(_,i)=>{const f=(i+1)/64;return [rimExit+(shoeRadius-rimExit)*f,sheetY(f)];}),[shoeRadius,levelY+shoeRise+.040]];
 let spanLength=0;for(let i=2;i<fabric.length-1;i++)spanLength+=Math.hypot(fabric[i][0]-fabric[i-1][0],fabric[i][1]-fabric[i-1][1]);
 const fabricDevelopedWidth=.050+spanLength+.040;
 const thickness=PRIMARY_SEAL.fabricThickness;
 const fabricReturn=fabric.map(([r,y],i)=>i>=fabric.length-2?[r-thickness,y]:[r,y+thickness]).reverse();
 const pitch=2*Math.PI/PRIMARY_SEAL.shoeCount;
 const fabricGeometry=new THREE.LatheGeometry([...fabric,...fabricReturn,fabric[0]].map(p=>new THREE.Vector2(...p)),96,Math.PI/2-pitch/2,pitch);
 fabricGeometry.normalizeNormals();
 const fabricPart=bay.children.find(c=>c.userData.detailCategory==='fabric');fabricPart.geometry=fabricGeometry;
 const interfaces=JSON.parse(JSON.stringify(sourceInterfaces));
 interfaces.shoePivot=A.toArray();interfaces.scissorCrossing=X.toArray();interfaces.rimScissorCrossing=Q.toArray();
 for(const key of ['shoeBracketUpperMount','shoeBracketLowerMount']){interfaces[key].shoeHoleY-=moduleDrop;interfaces[key].bracketHoleY-=moduleDrop;}
 interfaces.rimMountElevation='P08 restored to outer rim extension: mounting row +70 mm, top +100 mm; no stand-off.';
 const jointReview={jointId:'JT07',status:'OPEN — requires geometry review',gap:Q.distanceTo(X),shoeSide:X.toArray(),rimSide:Q.toArray(),rimPivot:C.toArray(),note:'P10 seated at JT06 with original 130 mm end-to-centre hole distance; P09 and shoe remain lowered. No arm length or bore position changed.'};
 const alignment={drawing:'Mekseal Sample Drawing.pdf / schematic section, not to scale; latest user correction adds fabric slack and raises shoe slightly',levelY,moduleDrop,shoeRise,sagDepth,spanLength,fabricDevelopedWidth,shoeClampBoltY:levelY+shoeRise+.020,sourceInterfaces,poseRecords,pusherPlateMount:{holeY:pusherMountY,sourceHoleY:pusherSourceMountY,upFromPrevious:moduleDrop+pusherShift},fabricProfile:fabric,jointReview};
 bay.updateMatrixWorld(true);
 const formerBottomHolePoints=shoePlateHoles({variant:'main'}).filter(h=>h.role==='lower row').map(h=>{const a=h.x/PRIMARY_SEAL.contactRadius,rr=PRIMARY_SEAL.contactRadius-(SHOE_PLATE_MAIN.thickness+.0002)*(h.x/SHOE_PLATE_MAIN.length+.5);return new THREE.Vector3(rr*Math.cos(a)-PRIMARY_SEAL.contactRadius,h.y,rr*Math.sin(a)).applyMatrix4(shoePart.matrixWorld);});
 const group=new THREE.Group();group.name='Mekseal 1000 — one middle scissor station';
 // A proper rotation, not negative scale. The offset includes the adjacent
 // between-station P16 at original Z≈575 mm within this 825 mm excerpt.
 const zOffset=.2875,frame=new THREE.Matrix4().makeTranslation(PRIMARY_SEAL.rimRadius,0,zOffset).multiply(new THREE.Matrix4().makeRotationY(Math.PI));
 const bottomWebTestPoints=formerBottomHolePoints.map(v=>v.applyMatrix4(frame).toArray()).filter(v=>v[2]>=-.480&&v[2]<=.950);
 const width=.825,cutParts=[],counts={},jointRecords=[],skipped=[];
 const steelMaterial=createSteelFinish();
 const smoothShoeMaterial=new THREE.MeshStandardMaterial({name:'Mekseal — smooth stainless steel',color:'#8b98a6',metalness:1,roughness:.36,envMapIntensity:1,side:THREE.DoubleSide});
 for(const child of bay.children){
  const d=child.userData;if(d.station!=null&&d.station!==2)continue;
  const holder=new THREE.Group();holder.name=child.name;holder.userData={...d,sourceStation:d.station??null,sourcePartId:d.partId??(d.detailCategory==='fabric'?'P02':null),sectionSample:true};if(d.jointId)holder.userData.shaftStart=new THREE.Vector3().setFromMatrixPosition(frame.clone().multiply(child.matrixWorld)).toArray();
  child.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(frame.clone().multiply(o.matrixWorld));if(d.detailCategory==='fabric'){const p=g.attributes.position;for(let i=0;i<p.count;i++){const sz=zOffset-p.getZ(i),r=Math.hypot(PRIMARY_SEAL.rimRadius-p.getX(i),sz),f=Math.max(0,Math.min(1,(r-rimExit)/(shoeRadius-rimExit))),offset=r-Math.sqrt(Math.max(0,r*r-sz*sz));p.setX(i,p.getX(i)-offset*(1-f));}g.computeVertexNormals();}const cropped=d.partId==='P14'?g:cropZ(g,d.partId==='P01'?-.480:-width/2,d.partId==='P01'?.950:width/2);if(d.partId==='P14'){cropped.computeBoundingBox();cropped.userData.completePart=true;cropped.userData.sourceVertexCount=o.geometry.attributes.position.count;}if(!cropped||!cropped.attributes.position.count)return;const material=d.detailCategory==='fabric'?o.material.clone():d.partId==='P01'?smoothShoeMaterial:steelMaterial;material.side=THREE.DoubleSide;material.polygonOffset=false;if(d.detailCategory==='fabric'){material.name='Continuous primary seal — black fabric';material.metalness=0;material.roughness=.9;}
   if(d.detailCategory!=='fabric'&&d.partId!=='P01')addSteelUV(cropped,d.partId);const mesh=new THREE.Mesh(cropped,material);mesh.name=o.name;mesh.userData={...o.userData,partId:d.partId??(d.detailCategory==='fabric'?'P02':null),jointId:d.jointId??o.userData.jointId,station:d.station??null,sourceUnscaled:true};mesh.castShadow=false;mesh.receiveShadow=false;holder.add(mesh);
   if(d.detailCategory==='fabric'){mesh.userData.partId='P02';const cut=clipZ(cropped,.10,true);cutParts.push({mesh,full:cropped,cut});}
  });
  if(!holder.children.length){skipped.push({name:child.name,station:d.station});continue;}
  const id=holder.userData.sourcePartId;if(id)counts[id]=(counts[id]||0)+1;
  if(d.jointId)jointRecords.push({jointId:d.jointId,station:d.station,washerCount:d.washerCount,cotterCount:d.cotterCount,nutCount:d.nutCount,length:d.length,type:d.type});
  group.add(holder);
 }
 const paired=createRimClampingChannels(steelMaterial);
 for(const channel of paired.channels)group.add(channel);
 for(const set of paired.hardware){group.add(set);jointRecords.push({...set.userData});}
 counts.P04=paired.channels.length;
 Object.assign(bay.userData.rimSeat,{clampBottom:RIM_CHANNEL.fabricTop,clampThickness:RIM_CHANNEL.depth,clampTop:paired.top,washerBottom:paired.top,nutBottom:paired.top+.002});
 group.userData={rimClampingChannels:{...RIM_CHANNEL,count:paired.channels.length,boltCount:paired.hardware.length,hardwareGrip:paired.grip},bottomWebTestPoints,shoeBottomHolesRemoved:true,assemblyStatus:'JT07 unresolved',product:'Mekseal 1000',designScissorsPerFullShoe:3,displayedScissorStations:1,sourceStation:2,secondarySealInstalled:false,partCounts:counts,jointRecords,sectionWidth:width,sourceZOffset:zOffset,alignment,interfaces,rimSeat:bay.userData.rimSeat,cutaway:'Front primary fabric cropped at Z=100 mm; all parts except complete P14 cropped at ±412.5 mm; section geometry is baked and exported',reviewNotes:['P08 restored to rim extension while shoe and fabric remain lowered. JT07 is open and explicitly reported; this is an assembly review state, not a connected or verified mechanism.','P04 uses three two-bolt clamping channels; reference 250 × 40 mm web, 10 mm returns, 1.6 mm sheet. Bend radius and 12 mm clearance bores remain review values.','Shell follows the 15 m tank radius and extends with the shoe plate to cover the complete P14 arm footprint. Roof context remains a cropped local section.','P16 is the adjacent between-station pusher, not moved onto the scissor axis.']};
 function setCutaway(open){for(const p of cutParts)p.mesh.geometry=open?p.cut:p.full;group.userData.fabricCutaway=!!open;}
 setCutaway(true);return {group,setCutaway,counts,skipped};
}
