import * as THREE from 'three';
import {createShoePlate,SHOE_PLATE_MAIN as SHOE} from './shoe-plate.js';
import {createShoeBracket,SHOE_BRACKET} from './shoe-bracket.js';
import {createRimBracket,RIM_BRACKET} from './rim-bracket.js';
import {createShoeScissor,SHOE_SCISSOR} from './shoe-scissor.js';
import {createRimScissors,RIM_SCISSORS} from './rim-scissors.js';
import {createDoublePusherBar,DOUBLE_PUSHER_BAR} from './double-pusher-bar.js';
import {createPusherPlate,PUSHER_PLATE} from './pusher-plate.js';
import {createShoeClamp,SHOE_CLAMP} from './shoe-clamp.js';
import {createSecondarySeal} from './secondary-seal.js';
import {createJointHardware,setJointHardwareExploded,JOINT_HARDWARE} from './primary-hardware.js';

// Assembly coordinates are metres: +X toward shell, +Y up, +Z along shell.
// Use the same part factories as standalone inspection. No part is scaled to fit.
const contact=15-.0005;
const shoeCount=Math.ceil(2*Math.PI*contact/(SHOE.length-SHOE.endOverlap));
const shoePitch=2*Math.PI/shoeCount;
// P08 top is flush with the 100 mm rim extension. Its mounting row is 30 mm
// below that edge. Lift the connected shoe/scissor module by the same amount
// as the bracket so all existing pivots and unscaled part lengths are preserved.
const rimExtensionHeight=.100;
const rimMountHoleY=rimExtensionHeight-RIM_BRACKET.mountingHoleFromTop;
const rimBracketCentreY=rimMountHoleY-(RIM_BRACKET.length/2-RIM_BRACKET.mountingHoleFromTop);
const referenceRimBracketCentreY=-.240-(RIM_BRACKET.length/2-RIM_BRACKET.upperTabLength-RIM_BRACKET.pivotHoleFromFlangeTop[0]);
const connectedModuleLift=rimBracketCentreY-referenceRimBracketCentreY;
const shoeTop=.13+connectedModuleLift;
const shoeCentreY=shoeTop-(SHOE.developedHeight/2-SHOE.edgeBend+SHOE.edgeBend/Math.sqrt(2));
export const PRIMARY_SEAL=Object.freeze({productName:'Mekseal 1000',rimRadius:14.72,shellRadius:15,contactRadius:contact,rimExtensionHeight,rimMountHoleY,connectedModuleLift,shoeTop,shoeBottom:shoeCentreY-(SHOE.developedHeight/2-SHOE.edgeBend+SHOE.edgeBend/Math.sqrt(2)),shoeThickness:SHOE.thickness,shoeCount,shoeOverlap:SHOE.length-contact*shoePitch,nominalShoeOverlap:SHOE.endOverlap,scissorsPerShoe:3,fabricThickness:.001,renderClearance:.0005,shoeCentreY});
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const pose=(x,y,z,ex=V(1,0,0),ey=V(0,1,0),ez=V(0,0,1))=>new THREE.Matrix4().makeBasis(ex,ey,ez).setPosition(x,y,z);
const turn=a=>new THREE.Matrix4().makeRotationY(-a);
function stripReview(part){const remove=[];part.traverse(o=>{if(o.userData.reviewOnly)remove.push(o);});remove.forEach(o=>{o.geometry?.dispose();o.material?.dispose();o.removeFromParent();});return part;}
function cleanNormals(geometry){geometry.normalizeNormals();const n=geometry.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,0,1,0);return geometry;}
function range(geometry,matrix){let min=Infinity,max=-Infinity;const p=geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix);min=Math.min(min,v.x);max=Math.max(max,Math.hypot(v.x,v.z));}return {minX:min,maxRadius:max};}
function bisect(lo,hi,fn){for(let i=0;i<28;i++){const mid=(lo+hi)/2;if(fn(mid))lo=mid;else hi=mid;}return (lo+hi)/2;}
function assemblyParts(){
 const c=PRIMARY_SEAL;
 const plate=stripReview(createShoePlate({variant:'main',installed:true,radius:contact,installedMaxSpan:.150,lapTaper:SHOE.thickness+.0002}));
 const shoeBracket=stripReview(createShoeBracket()),rimBracket=stripReview(createRimBracket({pivotHoleDiameter:.0105}));
 let shoeScissor=stripReview(createShoeScissor());const rimScissors=stripReview(createRimScissors({endHoleDiameter:.0105,centreHoleDiameter:.0105,diametersConfirmed:false}));
 const shoeMountY=shoeCentreY+SHOE.developedHeight/2-SHOE.topLargeHoleRows[0];
 const shoeBracketY=shoeMountY-(SHOE_BRACKET.length/2-SHOE_BRACKET.pressedHoleFromTop[0]);
 const shoeBracketX=contact-SHOE.thickness-SHOE_BRACKET.thickness;
 const A=V(shoeBracketX-(SHOE_BRACKET.flangeDepth-SHOE_BRACKET.pivotHoleFromFreeEdge),shoeBracketY);
 const localShoePivot=V(SHOE_SCISSOR.flangeDepth-SHOE_SCISSOR.holeFromFlangeEdge,SHOE_SCISSOR.straightLength/2-SHOE_SCISSOR.holeFromTop);
 function shoePose(angle,reverseChannel=true){const facing=reverseChannel?-1:1,ex=V(-facing*Math.cos(angle),facing*Math.sin(angle)),ey=V(Math.sin(angle),Math.cos(angle)),ez=V(0,0,-facing),m=pose(0,0,0,ex,ey,ez);m.setPosition(A.clone().sub(localShoePivot.clone().applyMatrix4(m)));return m;}
 // Rest the curved shoe-scissor toe just outside the rim plate; preserve its length.
 const armAngle=bisect(.01,Math.PI/3,a=>range(shoeScissor.children[0].geometry,shoePose(a,false)).minX>c.rimRadius+.004);
 // Half-turn about the longitudinal pivot line reverses only the channel facing.
 // Keep the established arm angle and both hole axes; do not turn the part end-for-end.
 const shoeMatrix=shoePose(armAngle,true);
 // User correction: bolt P08 onto the outer rim extension above the upper deck.
 const rimBracketY=rimBracketCentreY,rimBracketX=c.rimRadius;
 const C=V(rimBracketX+RIM_BRACKET.flangeDepth-RIM_BRACKET.pivotHoleFromFreeEdge,rimBracketY+RIM_BRACKET.length/2-RIM_BRACKET.upperTabLength-RIM_BRACKET.pivotHoleFromFlangeTop[0]);
 const d=V(-Math.sin(armAngle),-Math.cos(armAngle)),w=A.clone().sub(C),L=RIM_SCISSORS.centreHoleFromTop-RIM_SCISSORS.endHoleFromTop;
 const wd=w.dot(d),disc=wd*wd-(w.lengthSq()-L*L);
 if(disc<0)throw new Error('Mekseal 1000 review pivots cannot align with the revised scissors');
 const along=-wd+Math.sqrt(disc),crossing=A.clone().addScaledVector(d,along),rimDirection=C.clone().sub(crossing).normalize();
 shoeScissor.traverse(o=>{o.geometry?.dispose();});shoeScissor=stripReview(createShoeScissor({holeDiameter:.0105,crossingY:localShoePivot.y-along}));
 const scissorMatrices=[-1,1].map(side=>{const ex=V(0,0,side),ey=rimDirection.clone(),ez=ex.clone().cross(ey);return pose(C.x-ey.x*(RIM_SCISSORS.length/2-RIM_SCISSORS.endHoleFromTop),C.y-ey.y*(RIM_SCISSORS.length/2-RIM_SCISSORS.endHoleFromTop),side*.057,ex,ey,ez);});
 const pusherBarX=rimBracketX+RIM_BRACKET.countersink.depth+RIM_BRACKET.thickness+.002;
 const pusherY=rimBracketY+RIM_BRACKET.length/2-RIM_BRACKET.upperTabLength-RIM_BRACKET.flangeLength-RIM_BRACKET.pressedHoleFromBottomShoulder;
 // Springs are shown under provisional installation deflection. Their free-state
 // 45°/50° forms remain the default standalone parts; this is not a stress model.
 const barAngle=bisect(1,DOUBLE_PUSHER_BAR.armAngle,degrees=>{const a=degrees*Math.PI/180;return Math.hypot(pusherBarX+DOUBLE_PUSHER_BAR.armLength*Math.sin(a)+DOUBLE_PUSHER_BAR.thickness/2,DOUBLE_PUSHER_BAR.centreLength/2+DOUBLE_PUSHER_BAR.armLength*Math.cos(a)+DOUBLE_PUSHER_BAR.endTabLength)<contact-2*SHOE.thickness-.001;});
 const pusherBar=stripReview(createDoublePusherBar({installedArmAngle:barAngle}));
 const barMatrix=pose(pusherBarX,pusherY,0,V(0,0,1),V(1,0,0),V(0,1,0));
 const pusherMatrix=pose(c.rimRadius+PUSHER_PLATE.thickness/2,-.220,0,V(-1,0,0),V(0,1,0),V(0,0,-1));
 const pusherAngle=bisect(1,50,degrees=>{const test=stripReview(createPusherPlate({installedBodyAngle:degrees})),ok=range(test.children[0].geometry,pusherMatrix).maxRadius<contact-2*SHOE.thickness-.001;test.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return ok;});
 const pusherPlate=stripReview(createPusherPlate({installedBodyAngle:pusherAngle}));
 const interfaces={shoeBracketUpperMount:{shoeHoleY:shoeMountY,bracketHoleY:shoeMountY},shoeBracketLowerMount:{shoeHoleY:shoeMountY-(SHOE.topLargeHoleRows[1]-SHOE.topLargeHoleRows[0]),bracketHoleY:shoeMountY-(SHOE_BRACKET.pressedHoleFromTop[1]-SHOE_BRACKET.pressedHoleFromTop[0]),offset:Math.abs((SHOE.topLargeHoleRows[1]-SHOE.topLargeHoleRows[0])-(SHOE_BRACKET.pressedHoleFromTop[1]-SHOE_BRACKET.pressedHoleFromTop[0])),status:'P01 and P07 mounting axes aligned at 75 mm pitch; JT03 / JT04 M10 x 30 carriage bolts fitted'},shoePivot:A.toArray(),rimPivot:C.toArray(),scissorCrossing:crossing.toArray(),shoeScissorAngle:armAngle*180/Math.PI,shoeScissorChannelFacing:'Reversed 180 degrees about longitudinal pivot line; top / bottom retained',shoeScissorCrossingFromTopHole:along,shoeScissorCentreBore:'Assembly crossing bore added on actual JT07 axis; 10.5 mm review clearance for 10 mm pin',rimMountElevation:'Outer rim extension; JT08 row 70 mm above upper roof, 30 mm below rim top (review offset)',rimBracketMount:{surface:'Outer rim extension',topY:rimExtensionHeight,holeY:rimMountHoleY,edgeOffset:RIM_BRACKET.mountingHoleFromTop,backFaceRadius:rimBracketX,standOff:0,connectedModuleLift},p14InstalledAngle:barAngle,p16InstalledAngle:pusherAngle,springDeflection:'Illustrative only; free-state lengths and sheet widths preserved',accessories:'User Rev03 bolts and 10 x 130 clevis pins installed; two washers per fastener, hex nuts / cotter pins. Unspecified bushes / spacers deferred',pivotClearanceDiameter:.0105,hardware:JOINT_HARDWARE};
 return {plate,shoeBracket,rimBracket,shoeScissor,rimScissors,pusherBar,pusherPlate,A,C,crossing,shoeBracketX,shoeBracketY,rimBracketX,rimBracketY,pusherBarX,pusherY,shoeMatrix,scissorMatrices,barMatrix,pusherMatrix,shoeBracketMatrix:pose(shoeBracketX,shoeBracketY,0,V(-1,0,0),V(0,1,0),V(0,0,-1)),rimBracketMatrix:pose(rimBracketX,rimBracketY,0),interfaces};
}
function createBay(parts){
 const c=PRIMARY_SEAL,bay=new THREE.Group();bay.name='Mekseal 1000 — three-scissor shoe bay';
 function place(source,matrix,id,category,station=null){const part=source.clone(true);part.applyMatrix4(matrix);part.userData={...source.userData,partId:id,detailCategory:category,station,assemblyPlacement:'Review; unscaled part geometry'};bay.add(part);return part;}
 place(parts.plate,pose(contact,shoeCentreY,0),'P01','shoe');
 const stations=SHOE.scissorStations.map(s=>(s-SHOE.length/2)/contact);
 const jointRecords=[];
 function hardware(jt,start,axis,grip,base,category,station,instance){const g=createJointHardware(jt,{grip,station,instance});g.quaternion.setFromUnitVectors(V(0,0,1),axis.clone().normalize());g.position.copy(start);g.applyMatrix4(base);g.userData={...g.userData,detailCategory:category};bay.add(g);jointRecords.push({jointId:jt,station,instance,grip,...JOINT_HARDWARE[jt],axis:axis.toArray(),localStart:start.toArray(),category});return g;}
 stations.forEach((a,i)=>{const base=turn(a),station=i+1;for(const [source,matrix,id,category] of [[parts.shoeBracket,parts.shoeBracketMatrix,'P07','shoe'],[parts.rimBracket,parts.rimBracketMatrix,'P08','rim'],[parts.shoeScissor,parts.shoeMatrix,'P09','mechanism'],...parts.scissorMatrices.map(m=>[parts.rimScissors,m,'P10','mechanism']),[parts.pusherBar,parts.barMatrix,'P14','mechanism']])place(source,base.clone().multiply(matrix),id,category,station);
  for(const [jt,y] of [['JT03',parts.interfaces.shoeBracketUpperMount.shoeHoleY],['JT04',parts.interfaces.shoeBracketLowerMount.shoeHoleY]])hardware(jt,V(contact-.007+.002,y),V(-1,0),.0052192,base,'shoe',station);
  for(const [jt,P,span] of [['JT05',parts.A,.110],['JT06',parts.C,.118],['JT07',parts.crossing,.118]])hardware(jt,V(P.x,P.y,-span/2-.0025),V(0,0,1),span,base,'mechanism',station);
  for(const z of [-.025,.025])hardware('JT08',V(parts.rimBracketX+RIM_BRACKET.thickness+.002,parts.rimBracketY+RIM_BRACKET.length/2-RIM_BRACKET.mountingHoleFromTop,z),V(-1,0),RIM_BRACKET.thickness+.010,base,'rim',station);
  hardware('JT09',V(parts.pusherBarX+.007+.0008+.002,parts.pusherY),V(-1,0),parts.pusherBarX+.007+.0008-(parts.rimBracketX+RIM_BRACKET.countersink.depth),base,'rim',station);
  const next=i<2?stations[i+1]:stations[0]+shoePitch,pushBase=turn((a+next)/2);place(parts.pusherPlate,pushBase.clone().multiply(parts.pusherMatrix),'P16','mechanism',station);
  for(const z of PUSHER_PLATE.slotCentres.map(v=>v-PUSHER_PLATE.width/2)){const P=V(0,PUSHER_PLATE.developedLength/2-PUSHER_PLATE.slotFromMountingEnd,z).applyMatrix4(parts.pusherMatrix);hardware('JT13',V(c.rimRadius+.0016+.002,P.y,P.z),V(-1,0),.0116,pushBase,'rim',station);}
 });
 const grey=new THREE.MeshStandardMaterial({color:0xb4b9bd,metalness:.72,roughness:.48,side:THREE.DoubleSide}),black=new THREE.MeshStandardMaterial({color:0x151719,roughness:.9,side:THREE.DoubleSide});
 const smallHoleY=shoeCentreY+SHOE.developedHeight/2-SHOE.edgeBend-SHOE.smallHoleBelowBend;
 function ring(profile,name,material,category){const geometry=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),96,Math.PI/2-shoePitch/2,shoePitch),m=new THREE.Mesh(cleanNormals(geometry),material);m.name=name;m.castShadow=m.receiveShadow=false;m.userData={detailCategory:category};bay.add(m);return m;}
 const shoeFabricR=contact-SHOE.m5.depth-SHOE.thickness;
 // The barrier spans OVER the complete mechanism. Both clamp edges remain fixed:
 // horizontal on the rim angle, vertical behind the shoe channel legs.
 const rimSeat={innerRadius:c.rimRadius-.060,outerRadius:c.rimRadius-.010,angleTop:.125,angleThickness:.006,barrierBottom:.125,barrierTop:.125+c.fabricThickness,clampBottom:.125+c.fabricThickness,clampThickness:.003};
 rimSeat.clampTop=rimSeat.clampBottom+rimSeat.clampThickness;rimSeat.washerBottom=rimSeat.clampTop;rimSeat.nutBottom=rimSeat.clampTop+.002;rimSeat.secondaryInstallationSurface=rimSeat.barrierTop;
 const rimExit=rimSeat.outerRadius,shoeFabricLow=smallHoleY-.020;
 const fabric=[[rimSeat.innerRadius,rimSeat.barrierBottom],[rimExit,rimSeat.barrierBottom],...Array.from({length:19},(_,i)=>(i+1)/20).map(f=>[rimExit+(shoeFabricR-rimExit)*f,.125+(shoeFabricLow-.125)*f-.006*Math.sin(Math.PI*f)]),[shoeFabricR,shoeFabricLow],[shoeFabricR,smallHoleY+.020]];
 const fabricReturn=fabric.map(([r,y],i)=>i>=fabric.length-2?[r-c.fabricThickness,y]:[r,y+c.fabricThickness]).reverse();
 ring([...fabric,...fabricReturn,fabric[0]],'Continuous black primary fabric seal',black,'fabric');
 const clampContactR=shoeFabricR-c.fabricThickness,clampR=clampContactR-SHOE_CLAMP.returnDepth;
 for(let i=0;i<Math.floor(SHOE.smallHoleCount/2);i++){
  const z=SHOE.smallHoleEdge+(2*i+.5)*SHOE.smallHolePitch-SHOE.length/2,a=z/contact,clamp=stripReview(createShoeClamp({installedRadius:clampR,installedRadialSign:1,installedArcRadius:contact}));
  const installedClamp=place(clamp,turn(a).multiply(pose(clampR,smallHoleY,0,V(0,0,-1),V(0,1,0),V(1,0,0))),'P03','shoe');installedClamp.userData.channelLegsTowardFabric=true;
  for(const dz of [-.075,.075]){const angle=(z+dz)/contact;hardware('JT01',V(contact-SHOE.m5.depth+.001,smallHoleY),V(-1,0),SHOE.thickness+c.fabricThickness+SHOE_CLAMP.returnDepth,turn(angle),'shoe',null,'SC'+(i+1));}
 }
 // Rim clamp is an illustrative 30 x 3 mm bar; holes are true through-openings.
 function horizontalClamp(inner,outer,y,thickness,angles){const s=new THREE.Shape(),lo=-shoePitch/2,hi=shoePitch/2;s.absarc(0,0,outer,lo,hi,false);s.absarc(0,0,inner,hi,lo,true);s.closePath();for(const a of angles){const h=new THREE.Path();h.absarc((inner+outer)/2*Math.cos(a),(inner+outer)/2*Math.sin(a),.0055,0,2*Math.PI,true);s.holes.push(h);}const g=new THREE.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:96}),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i),depth=p.getZ(i);p.setXYZ(i,x,y+depth,z);}const a=p.array;for(let i=0;i<a.length;i+=9)for(let j=0;j<3;j++){const tmp=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=tmp;}g.computeVertexNormals();return g;}
 const rimAngles=Array.from({length:23},(_,i)=>(SHOE.smallHoleEdge+i*SHOE.smallHolePitch-SHOE.length/2)/contact),clampRadius=c.rimRadius-.035;
 const rimClamp=new THREE.Mesh(horizontalClamp(clampRadius-.015,clampRadius+.015,rimSeat.clampBottom,rimSeat.clampThickness,rimAngles),grey);rimClamp.name='P04 — Rim Clamp / illustrative 30 x 3 mm bar';rimClamp.userData={partId:'P04',detailCategory:'rim',illustrative:true};bay.add(rimClamp);
 for(const a of rimAngles)hardware('JT02',V(clampRadius,rimSeat.angleTop-rimSeat.angleThickness-.002,0),V(0,1,0),rimSeat.clampTop-(rimSeat.angleTop-rimSeat.angleThickness),turn(a),'rim',null);
 // Barrier edge is trapped between clamp and inward rim-angle flat.
 bay.userData={kind:'mekseal-1000-bay',productName:c.productName,shoePlates:1,scissorSupports:3,jointRecords,rimSeat,rimSeatOrder:['Rim-angle top flat','Continuous primary barrier','Rim clamp','Washer','Hex nut'],fabricProfile: fabric.map(p=>p.slice()),fabricCoverage:'Continuous barrier above all scissor stations, rim-angle flat to shoe clamp',shoeClampDirection:'Channel legs toward fabric and shoe; web toward deck',standardShoeClamps:11,closureReview:'23-hole shoe row fits 11 two-bolt standard clamps; final end-clamp closure remains for review',rimClampReview:'30 x 3 mm P04 and mounting spacing illustrative; detailed P04 drawing pending',replacedParts:['P01','P03','P07','P08','P09','P10','P14','P16'],interfaces:parts.interfaces};bay.updateMatrixWorld(true);return bay;
}
let cachedParts;
export function createPrimarySeal({rimDepth=.65}={}){
 if(!(rimDepth>0))throw new Error('Rim context depth must be positive');
 const c=PRIMARY_SEAL,parts=cachedParts??=assemblyParts(),bay=createBay(parts),group=new THREE.Group();group.name='Mekseal 1000 — revised three-scissor primary seal';
 // Batch identical factory geometries. All copies share geometry, retain metre units
 // and unit scale, and use the actual P01 station angles rather than equal thirds.
 const batches=new Map();bay.traverse(o=>{if(!o.isMesh)return;let batch=batches.get(o.geometry);if(!batch){batch={source:o,matrices:[],partId:null,jointIds:new Set(),jointRefs:[]};batches.set(o.geometry,batch);}let parent=o;while(parent!==bay&&!parent.userData.partId)parent=parent.parent;batch.partId=parent.userData.partId||null;if(o.userData.jointId)batch.jointIds.add(o.userData.jointId);for(let i=0;i<shoeCount;i++){batch.matrices.push(turn((i+.5)*shoePitch).multiply(o.matrixWorld));batch.jointRefs.push(o.userData.jointId||null);}});
 for(const {source,matrices,partId,jointIds} of batches.values()){const mesh=new THREE.InstancedMesh(source.geometry,source.material,matrices.length);mesh.name=partId?`${partId} — ${source.name}`:source.name;mesh.castShadow=mesh.receiveShadow=false;mesh.userData={partId,sourcePart:partId,installed:true,unscaled:true,jointIds:[...jointIds],hardware:jointIds.size>0};matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;group.add(mesh);}
 function setSection(open){for(const m of group.children)if(m.name==='Continuous black primary fabric seal'){const batch=batches.get(m.geometry);batch.matrices.forEach((matrix,i)=>{const a=(i+.5)*shoePitch;m.setMatrixAt(i,open&&a<Math.PI/2?matrix.clone().scale(V(0,0,0)):matrix);});m.instanceMatrix.needsUpdate=true;}group.userData.sectionOpen=!!open;}
 const standaloneAngleProfile=[[c.rimRadius-.010,.125],[c.rimRadius-.060,.125],[c.rimRadius-.060,.119],[c.rimRadius-.016,.119],[c.rimRadius-.016,.075],[c.rimRadius-.010,.075],[c.rimRadius-.010,.125]].map(p=>new THREE.Vector2(...p));
 const standaloneAngle=new THREE.Mesh(new THREE.LatheGeometry(standaloneAngleProfile,512),new THREE.MeshStandardMaterial({color:0xa8b4ab,metalness:.58,roughness:.48,side:THREE.DoubleSide}));standaloneAngle.name='Standalone primary rim-angle support';standaloneAngle.userData={standaloneRimAngle:true};group.add(standaloneAngle);
 let combinedSecondary=false,secondaryDetailTemplate=null;
 function setSecondaryInstalled(installed){combinedSecondary=!!installed;for(const mesh of group.children){if(mesh.userData.standaloneRimAngle){mesh.visible=!combinedSecondary;continue;}if(mesh.userData.partId==='P04'){mesh.visible=!combinedSecondary;continue;}const b=batches.get(mesh.geometry);if(!b)continue;b.matrices.forEach((M,i)=>{if(b.jointRefs[i]==='JT02')mesh.setMatrixAt(i,combinedSecondary?M.clone().scale(V(0,0,0)):M);});mesh.instanceMatrix.needsUpdate=true;}group.userData.sharedSecondaryMount=combinedSecondary;}
 function createDetail(){
  const detail=new THREE.Group();detail.name='Mekseal 1000 — revised three-scissor assembly';const centre=(c.rimRadius+contact)/2,pieces=[];
  for(const child of bay.children){if(combinedSecondary&&(child.userData.partId==='P04'||child.userData.jointId==='JT02'))continue;const o=child.clone(true);o.traverse(n=>{if(n.geometry)n.geometry=n.geometry.clone();if(n.material)n.material=n.material.clone();});o.position.x-=centre;o.userData={...child.userData,assembledPosition:o.position.toArray()};detail.add(o);pieces.push(o);}
  const steel=new THREE.MeshStandardMaterial({color:0xb4b9bd,metalness:.72,roughness:.48,side:THREE.DoubleSide,transparent:true,opacity:.18,depthWrite:false});
  for(const [name,profile] of [['Detail rim plate — 100 mm above upper roof',[[c.rimRadius-.010,-rimDepth],[c.rimRadius,-rimDepth],[c.rimRadius,.1],[c.rimRadius-.010,.1],[c.rimRadius-.010,-rimDepth]]],['Detail inward rim angle — 50 x 50 x 6',[[c.rimRadius-.010,.125],[c.rimRadius-.060,.125],[c.rimRadius-.060,.119],[c.rimRadius-.016,.119],[c.rimRadius-.016,.075],[c.rimRadius-.010,.075],[c.rimRadius-.010,.125]]],['Detail upper roof plate',[[c.rimRadius-.36,-.014],[c.rimRadius,-.014],[c.rimRadius,0],[c.rimRadius-.36,0],[c.rimRadius-.36,-.014]]]]){if(combinedSecondary&&name.startsWith('Detail inward rim angle'))continue;const m=new THREE.Mesh(cleanNormals(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),96,Math.PI/2-shoePitch/2,shoePitch)),steel.clone());m.name=name;if(name.startsWith('Detail inward rim angle')){m.material.transparent=false;m.material.opacity=1;m.material.depthWrite=true;}m.position.x=-centre;m.userData={detailCategory:'rim',contextOnly:true,display:'Ghosted context to reveal the seal mechanism',assembledPosition:m.position.toArray()};detail.add(m);pieces.push(m);}
  if(combinedSecondary){const template=secondaryDetailTemplate??=createSecondarySeal({primaryBarrierThickness:c.fabricThickness,detailSectorHalfAngle:shoePitch/2}),secondary=template.clone(true);secondary.traverse(o=>{if(o.geometry)o.geometry=o.geometry.clone();if(o.material)o.material=o.material.clone();});secondary.position.x=-centre;secondary.userData={...secondary.userData,detailCategory:'rim',assembledPosition:secondary.position.toArray()};detail.add(secondary);pieces.push(secondary);}
  function setExploded(open){for(const o of pieces){o.position.fromArray(o.userData.assembledPosition);setJointHardwareExploded(o,open);if(open){if(o.userData.detailCategory==='shoe')o.position.x+=.48;else if(o.userData.detailCategory==='rim')o.position.x-=.48;else if(o.userData.detailCategory==='fabric')o.position.y+=.48;}}detail.userData.exploded=!!open;detail.updateMatrixWorld(true);}
  detail.userData={...bay.userData,kind:'primary-seal-detail',allReviewedPartsPresent:true,accessoriesDeferred:false,accessoryDimensionsProvisional:true,exploded:false,partCounts:{P01:1,P03:11,P04:1,P07:3,P08:3,P09:3,P10:6,P14:3,P16:3},pendingInterfaces:true,rimDepth,contextGhosted:true,secondarySealInstalled:combinedSecondary};if(combinedSecondary)detail.userData.partCounts.P04=0;return {group:detail,setExploded};
 }
 group.userData={kind:'mechanical-shoe-primary-seal',productName:c.productName,scissorsPerShoe:3,supportCount:shoeCount*3,shoeCount,shoeOverlap:c.shoeOverlap,nominalShoeOverlap:c.nominalShoeOverlap,shoePitch,partCounts:{P01:shoeCount,P03:shoeCount*11,P04:shoeCount,P07:shoeCount*3,P08:shoeCount*3,P09:shoeCount*3,P10:shoeCount*6,P14:shoeCount*3,P16:shoeCount*3},replacedParts:bay.userData.replacedParts,interfaces:parts.interfaces,fabricContinuous:true,fabricColour:'black',steelColour:'grey',rimMounted:true,sectionOpen:false,inspectionAngle:Math.PI/4,dimensionsMetres:{...c},reviewNotes:['28 unscaled 3500 mm shoes close the illustrative 30 m tank with approximately 134 mm laps; drawing nominal lap is 50 mm','P01/P07 mounting pitch 75 mm; assembly P09 end and crossing bores use provisional 10.5 mm clearance','P08/P09/P10 assembly bores use 10.5 mm review diameters for 10 mm pins; standalone parts unchanged','P08 JT08 mounting row is on the rim extension at +70 mm; connected shoe/scissor module lifted 260 mm to preserve pivots', 'Installed spring deflection is illustrative, not mechanically validated','JT01–JT09 and JT13 hardware installed from user Rev03; washer/cotter dimensions and head/neck detail illustrative; clamp end closure and P04 detail pending']};
 return {group,setSection,createDetail,setSecondaryInstalled};
}

// Asset-only entry point; existing assembly factories and poses are unchanged.
export function createSectionBay(){ return createBay(assemblyParts()); }
