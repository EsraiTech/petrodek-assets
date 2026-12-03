import * as THREE from 'three';
import {createSectionBay,PRIMARY_SEAL} from './tanklab/primary-seal.js';
import {cropZ,clipZ} from './clip-solid.js';
import {createSteelFinish,addSteelUV} from './steel-finish.js';
import {createShoePlateGeometry,shoePlateHoles,SHOE_PLATE_MAIN} from './tanklab/shoe-plate.js';
import {createRimClampingChannels,RIM_CHANNEL} from './rim-clamping-channels.js';
import {solveJT07,JT07_PATTERN} from './linkage-study/jt07-linkage.js';
import {createShoeScissorGeometry,SHOE_SCISSOR} from './tanklab/shoe-scissor.js';
import {createRimScissorsGeometry} from './tanklab/rim-scissors.js';
import {createJT07Bearings,JT07_BEARING} from './jt07-bearings.js';
import {createJT07ThreadedPin,JT07_PIN} from './jt07-threaded-pin.js';
import {JT07_STACK} from './jt07-stack.js';
import {createJT06DoubleCotterPin,createDoubleCotterPivotPin,JT06_PIN} from './jt06-double-cotter-pin.js';
import {SHOE_BRACKET} from './tanklab/shoe-bracket.js';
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
 // Use the accepted decimal pattern. Whole-mm locations remain a proposal.
 const solved=solveJT07((PRIMARY_SEAL.shellRadius-PRIMARY_SEAL.rimRadius)*1000);
 const oldProfile=bay.userData.fabricProfile,levelY=bay.userData.rimSeat.barrierBottom;
 const moduleDrop=PRIMARY_SEAL.shoeTop-solved.shoeTop/1000;
 const shoeRise=oldProfile.at(-2)[1]-moduleDrop-levelY,sagDepth=.075;
 const sourceInterfaces=JSON.parse(JSON.stringify(bay.userData.interfaces));
 const sourcePoint=p=>new THREE.Vector3(PRIMARY_SEAL.rimRadius+p[0]/1000,p[1]/1000,0);
 const A=sourcePoint(solved.shoePivot),C=sourcePoint(solved.rimPivot),X=sourcePoint(solved.crossing),Q=X.clone();
 const th=solved.p09Angle,ex=new THREE.Vector3(Math.cos(th),-Math.sin(th),0),ey=new THREE.Vector3(Math.sin(th),Math.cos(th),0);
 const shoeMatrix=new THREE.Matrix4().makeBasis(ex,ey,new THREE.Vector3(0,0,1));
 shoeMatrix.setPosition(A.clone().addScaledVector(ex,-.015).addScaledVector(ey,-.235));
 const movedParts=new Set(['P01','P03','P07']);
 const movingJoints=new Set(['JT01','JT03','JT04','JT05']);
 const pusherSourceMountY=-.220+PUSHER_PLATE.developedLength/2-PUSHER_PLATE.slotFromMountingEnd;
 const pusherMountY=sourceInterfaces.rimBracketMount.holeY,pusherShift=pusherMountY-pusherSourceMountY;
 const poseRecords=[];
 for(const child of bay.children){const d=child.userData,previousY=child.position.y;
  if(movedParts.has(d.partId)||movingJoints.has(d.jointId))child.position.y-=moduleDrop;
  if(d.partId==='P16'||d.jointId==='JT13')child.position.y+=pusherShift;
  if(d.partId==='P09'&&d.station===2){
   child.children.find(o=>o.isMesh).geometry=createShoeScissorGeometry({holeDiameter:.0105,crossingY:JT07_PATTERN.p09LocalCrossingY/1000});
   shoeMatrix.decompose(child.position,child.quaternion,child.scale);
  }
  if(d.partId==='P10'&&d.station===2){
   child.userData.centreHoleFromTop=JT07_PATTERN.p10FromTop/1000;
   const side=Math.sign(child.position.z),rx=new THREE.Vector3(0,0,side),ry=C.clone().sub(X).normalize();
   const m=new THREE.Matrix4().makeBasis(rx,ry,rx.clone().cross(ry));
   m.setPosition(C.clone().addScaledVector(ry,-.130).add(new THREE.Vector3(0,0,side*JT07_STACK.p10InnerHalfSpan)));
   child.children.find(o=>o.isMesh).geometry=createRimScissorsGeometry({endHoleDiameter:.0105,centreHoleDiameter:.0105,centreHoleFromTop:JT07_PATTERN.p10FromTop/1000});
   m.decompose(child.position,child.quaternion,child.scale);
  }
  if(d.jointId==='JT07'&&d.station===2){child.position.x=X.x;child.position.y=X.y;}
  poseRecords.push({partId:d.partId??null,jointId:d.jointId??null,station:d.station??null,previousY,currentY:child.position.y,deltaY:child.position.y-previousY});
 }
 const oldJT07=bay.children.find(o=>o.userData.jointId==='JT07'&&o.userData.station===2);oldJT07.removeFromParent();
 const threadedJT07=createJT07ThreadedPin();threadedJT07.position.set(X.x,X.y,-JT07_STACK.outerSpan/2-JT07_PIN.headWasherCount*JT07_PIN.washerThickness);bay.add(threadedJT07);
 const oldJT06=bay.children.find(o=>o.userData.jointId==='JT06'&&o.userData.station===2);oldJT06.removeFromParent();
 const rimPin=createJT06DoubleCotterPin();rimPin.position.set(C.x,C.y,-JT06_PIN.length/2);rimPin.userData.detailCategory='mechanism';bay.add(rimPin);
 const oldJT05=bay.children.find(o=>o.userData.jointId==='JT05'&&o.userData.station===2);oldJT05.removeFromParent();
 const shoePin=createDoubleCotterPivotPin({jointId:'JT05',grip:SHOE_BRACKET.bodyWidth});shoePin.position.set(A.x,A.y,-JT06_PIN.length/2);bay.add(shoePin);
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
 interfaces.shoeScissorAngle=solved.p09Angle*180/Math.PI;interfaces.shoeScissorCrossingFromTopHole=JT07_PATTERN.p09FromJT05/1000;interfaces.rimScissorCrossingFromEndHole=JT07_PATTERN.p10FromJT06/1000;interfaces.shoeScissorCentreBore='Fixed JT07 axis: 249.9 mm from P09 straight top; 253.1 mm from P10 top';
 interfaces.shoePivot=A.toArray();interfaces.scissorCrossing=X.toArray();interfaces.rimScissorCrossing=Q.toArray();
 for(const key of ['shoeBracketUpperMount','shoeBracketLowerMount']){interfaces[key].shoeHoleY-=moduleDrop;interfaces[key].bracketHoleY-=moduleDrop;}
 interfaces.rimMountElevation='P08 restored to outer rim extension: mounting row +70 mm, top +100 mm; no stand-off.';
 const jointReview={jointId:'JT07',status:'CLOSED — planar solution, axial seating under review',gap:Q.distanceTo(X),shoeSide:X.toArray(),rimSide:Q.toArray(),rimPivot:C.toArray(),note:'Accepted decimal hole pattern; two certified-envelope bearings added. JT07 has four washers total: one internal bearing washer and one external washer per end, plus lock nut. P10 now seats at the P08 outer faces; two 1 mm internal washers fill the nominal bearing gaps.'};
 const alignment={solved,shoeTop:solved.shoeTop/1000,holePattern:JT07_PATTERN,drawing:'Mekseal Sample Drawing.pdf / schematic section, not to scale; latest user correction adds fabric slack and raises shoe slightly',levelY,moduleDrop,shoeRise,sagDepth,spanLength,fabricDevelopedWidth,shoeClampBoltY:levelY+shoeRise+.020,sourceInterfaces,poseRecords,pusherPlateMount:{holeY:pusherMountY,sourceHoleY:pusherSourceMountY,upFromPrevious:moduleDrop+pusherShift},fabricProfile:fabric,jointReview};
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
  if(d.jointId)jointRecords.push({jointId:d.jointId,station:d.station,headless:d.headless,crossHoleCount:d.crossHoleCount,axialClearanceEach:d.axialClearanceEach,nominalAxialEndplay:d.nominalAxialEndplay,headWasherCount:d.headWasherCount,nutWasherCount:d.nutWasherCount,bearingWasherCount:d.bearingWasherCount,washersPerEnd:d.washersPerEnd,threadStart:d.threadStart,threadLength:d.threadLength,threadPitch:d.threadPitch,threadProtrusion:d.threadProtrusion,washerCount:d.washerCount,cotterCount:d.cotterCount,nutCount:d.nutCount,length:d.length,type:d.type});
  group.add(holder);
 }
 const bearingGroups=createJT07Bearings({crossing:new THREE.Vector3(...X.toArray()).applyMatrix4(frame),material:steelMaterial});
 for(const bearing of bearingGroups)group.add(bearing);
 const paired=createRimClampingChannels(steelMaterial);
 for(const channel of paired.channels)group.add(channel);
 for(const set of paired.hardware){group.add(set);jointRecords.push({...set.userData});}
 counts.P04=paired.channels.length;
 Object.assign(bay.userData.rimSeat,{clampBottom:RIM_CHANNEL.fabricTop,clampThickness:RIM_CHANNEL.depth,clampTop:paired.top,washerBottom:paired.top,nutBottom:paired.top+.002});
 group.userData={jt05DoubleCotterPin:{...JT06_PIN,grip:SHOE_BRACKET.bodyWidth,headless:true,cotterCount:2,washerCount:2,nutCount:0,internalShoeScissorGapEach:(SHOE_BRACKET.bodyWidth-2*SHOE_BRACKET.thickness-SHOE_SCISSOR.channelWidth)/2},jt06DoubleCotterPin:{...JT06_PIN,headless:true,cotterCount:2,washerCount:2,nutCount:0},axialStack:JT07_STACK,jt07ThreadedPin:{...JT07_PIN,washerCount:4,cotterCount:0,lengthStatus:'140 mm review length; not released for fabrication'},jt07Bearings:{...JT07_BEARING,count:2,p09OuterHalfWidth:.045,p10InnerHalfSpan:JT07_STACK.p10InnerHalfSpan,unassignedAxialSpaceEach:0,bearingWasherThickness:JT07_STACK.bearingWasherThickness,physicalFitReleased:false},rimClampingChannels:{...RIM_CHANNEL,count:paired.channels.length,boltCount:paired.hardware.length,hardwareGrip:paired.grip},bottomWebTestPoints,shoeBottomHolesRemoved:true,assemblyStatus:'JT07 coaxial; bearing axial seating under review',product:'Mekseal 1000',designScissorsPerFullShoe:3,displayedScissorStations:1,sourceStation:2,secondarySealInstalled:false,partCounts:counts,jointRecords,sectionWidth:width,sourceZOffset:zOffset,alignment,interfaces,rimSeat:bay.userData.rimSeat,cutaway:'Front primary fabric cropped at Z=100 mm; all parts except complete P14 cropped at ±412.5 mm; section geometry is baked and exported',reviewNotes:['JT07 uses the accepted decimal fixed-hole solution; two 30 × 10 × 9 mm bearings each have an adjacent 1 mm washer in the corrected 110 mm clear span. Four washers total; two per end. Physical seating, shaft fit and loads remain under review.','P04 uses three two-bolt clamping channels; reference 250 × 40 mm web, 10 mm returns, 1.6 mm sheet. Bend radius and 12 mm clearance bores remain review values.','Shell follows the 15 m tank radius and extends with the shoe plate to cover the complete P14 arm footprint. Roof context remains a cropped local section.','P16 is the adjacent between-station pusher, not moved onto the scissor axis.']};
 function setCutaway(open){for(const p of cutParts)p.mesh.geometry=open?p.cut:p.full;group.userData.fabricCutaway=!!open;}
 setCutaway(true);return {group,setCutaway,counts,skipped};
}
