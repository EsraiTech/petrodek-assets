import * as THREE from 'three';
import {createJointHardware} from './primary-hardware.js';
import {secondarySector} from './secondary-sector.js';

// Agreed user dimensions in metres. The circumferential closure panel is fitted to the tank.
export const SECONDARY_SEAL=Object.freeze({sheetWidth:.5,sheetOverlap:.04,sheetDevelopedHeight:.55,sheetThickness:.0015,flangeWidth:.05,barLength:.44,barWidth:.04,barThickness:.005,barEndClearance:.01,boltPitch:.22,rimBoltDiameter:.01,rimBoltHole:.012,wiperBoltDiameter:.006,wiperBoltLength:.045,wiperBoltHole:.007,wiperWasherThickness:.0016,angleLeg:.05,angleThickness:.006,rimPlateThickness:.01,rimUpstandHeight:.1,angleAboveRim:.025,curtainThickness:.0004,gasketWidth:.050,gasketThickness:.003,primaryBarrierThickness:.001,rimRadius:14.72,shellRadius:15});

export function createSecondarySeal({primaryBarrierThickness=SECONDARY_SEAL.primaryBarrierThickness,detailSectorHalfAngle=null}={}){
 const c=SECONDARY_SEAL,g=new THREE.Group();g.name='Secondary seal — sheets, curtain, wiper and inward mounting angle';
 const rimTop=c.rimUpstandHeight,angleTop=rimTop+c.angleAboveRim,angleOuter=c.rimRadius-c.rimPlateThickness,angleInner=angleOuter-c.angleLeg;
 const gasketBottom=angleTop+primaryBarrierThickness,gasketTop=gasketBottom+c.gasketThickness,curtainBase=gasketTop;
 const bendRadius=angleOuter,flangeY=curtainBase+c.curtainThickness,webY=flangeY+c.sheetThickness;
 const webLength=c.sheetDevelopedHeight-c.flangeWidth,webTopRadius=14.985,dr=webTopRadius-bendRadius,rise=Math.sqrt(webLength**2-dr**2);
 const along=new THREE.Vector3(dr/webLength,rise/webLength,0),across=new THREE.Vector3(0,0,1),normal=new THREE.Vector3(along.y,-along.x,0);
 const webTopY=webY+rise,barY=flangeY+c.sheetThickness;
 // 500 mm sheets advance by 460 mm; two fitted closing sheets avoid a narrow sliver.
 const effectiveWidth=c.sheetWidth-c.sheetOverlap,fullPitch=effectiveWidth/bendRadius,fullCount=Math.floor(Math.PI*2/fullPitch)-1,closureCount=2,closureAngle=(Math.PI*2-fullCount*fullPitch)/closureCount,closureWidth=closureAngle*bendRadius+c.sheetOverlap;
 const panels=[];for(let i=0;i<fullCount;i++)panels.push({angle:(i+.5)*fullPitch,width:c.sheetWidth,closure:false});for(let i=0;i<closureCount;i++)panels.push({angle:fullCount*fullPitch+(i+.5)*closureAngle,width:closureWidth,closure:true});
 const metal=new THREE.MeshStandardMaterial({color:0xbec6c2,metalness:.65,roughness:.42,side:THREE.DoubleSide});
 const angleMetal=new THREE.MeshStandardMaterial({color:0xa8b4ab,metalness:.58,roughness:.48,side:THREE.DoubleSide});
 const rubber=new THREE.MeshStandardMaterial({color:0x222b27,metalness:.02,roughness:.8,side:THREE.DoubleSide});
 const fabric=new THREE.MeshStandardMaterial({color:0x303a33,metalness:0,roughness:.93,side:THREE.DoubleSide});
 const hardware=new THREE.MeshStandardMaterial({color:0xc2c9c4,metalness:.83,roughness:.28});
 function clean(geo){geo.normalizeNormals();const n=geo.attributes.normal;for(let i=0;n&&i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,0,1,0);return geo;}
 function mesh(geo,mat,name){const o=new THREE.Mesh(clean(geo),mat);o.name=name;o.castShadow=o.receiveShadow=true;g.add(o);return o;}
 const rect=(x1,x2,z1,z2)=>{const s=new THREE.Shape();s.moveTo(x1,z1);s.lineTo(x2,z1);s.lineTo(x2,z2);s.lineTo(x1,z2);s.closePath();return s;};
 const circle=(s,x,y,r)=>{const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);};
 // Wrap local circumferential coordinates onto the rim. Subdivide across the width
 // before wrapping so the sheet faces and flange edges follow the circular support.
 // A one-thickness installation slope lets each right edge lap above its neighbour
 // without coincident faces, including the final joint around the complete ring.
 const lapLift=(z,width)=>c.sheetThickness/along.y*(z+width/2)/(width-c.sheetOverlap);
 function wrap(geometry,width){
  const source=geometry.index?geometry.toNonIndexed():geometry,p=source.attributes.position,vertices=[];
  function triangle(a,b,c0){
   const points=[a,b,c0];let edge=0,span=0;for(let i=0;i<3;i++){const d=Math.abs(points[i].z-points[(i+1)%3].z);if(d>span){span=d;edge=i;}}
   if(span>.02){const x=points[edge],y=points[(edge+1)%3],other=points[(edge+2)%3],m=x.clone().lerp(y,.5);triangle(x,m,other);triangle(m,y,other);return;}
   for(const v of points){const theta=v.z/bendRadius;vertices.push(v.x*Math.cos(theta),v.y+lapLift(v.z,width),v.x*Math.sin(theta));}
  }
  for(let i=0;i<p.count;i+=3)triangle(new THREE.Vector3().fromBufferAttribute(p,i),new THREE.Vector3().fromBufferAttribute(p,i+1),new THREE.Vector3().fromBufferAttribute(p,i+2));
  const result=new THREE.BufferGeometry();result.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));result.computeVertexNormals();return clean(result);
 }
 function horizontal(shape,t,y){return clean(new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:12}).rotateX(-Math.PI/2).translate(0,y,0));}
 function flange(width,radialWidth,t,y){const centre=(angleInner+angleOuter)/2,s=rect(centre-radialWidth/2,centre+radialWidth/2,-width/2,width/2);for(const z of [-c.boltPitch/2,c.boltPitch/2])circle(s,centre,z,c.rimBoltHole/2);return horizontal(s,t,y);}
 function web(width,t,offset){const s=rect(0,webLength,-width/2,width/2);for(const z of [-c.boltPitch/2,c.boltPitch/2])circle(s,webLength-.03,z,c.wiperBoltHole/2);const geo=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:12});const transform=new THREE.Matrix4().makeBasis(along,across,normal);transform.setPosition(new THREE.Vector3(bendRadius,webY,0).addScaledVector(normal,offset));return clean(geo.applyMatrix4(transform));}
 function place(geo,mat,name,records,localPosition=null,orientation=null){
  const o=new THREE.InstancedMesh(clean(geo),mat,records.length);o.name=name;o.castShadow=o.receiveShadow=true;
  records.forEach((record,i)=>{const m=new THREE.Matrix4().makeRotationY(-record.angle);if(localPosition){const local=new THREE.Matrix4().compose(localPosition(record),(typeof orientation==='function'?orientation(record):orientation)||new THREE.Quaternion(),new THREE.Vector3(1,1,1));m.multiply(local);}o.setMatrixAt(i,m);});o.instanceMatrix.needsUpdate=true;g.add(o);return o;
 }
 for(const closure of [false,true]){
  const records=panels.filter(p=>p.closure===closure),width=records[0].width,suffix=closure?' / fitted closure':' / 500 mm standard';
  place(wrap(web(width,c.sheetThickness,0),width),metal,'Secondary compression sheets'+suffix,records);
  place(wrap(flange(width,c.flangeWidth,c.sheetThickness,flangeY),width),metal,'Press-brake sheet bottom flanges'+suffix,records);
  place(wrap(flange(width-c.sheetOverlap-.02,c.barWidth,c.barThickness,barY),width),metal,'Single full-width bolting flats'+suffix,records);
  // Narrow display accent follows the actual exposed right-hand lap edge.
  // This is not a gap, weld bead or extra structural strip; keep the 40 mm lap intact.
  const edgeWidth=.0018,edgeDepth=.00012,edgeShape=rect(0,webLength,width/2-edgeWidth,width/2);
  const edgeGeo=new THREE.ExtrudeGeometry(edgeShape,{depth:edgeDepth,bevelEnabled:false});
  const edgeFrame=new THREE.Matrix4().makeBasis(along,across,normal);edgeFrame.setPosition(new THREE.Vector3(bendRadius,webY,0).addScaledVector(normal,-edgeDepth));
  const edgeMaterial=new THREE.MeshStandardMaterial({color:0x5e6b66,metalness:.55,roughness:.52,side:THREE.DoubleSide});
  const edge=place(wrap(edgeGeo.applyMatrix4(edgeFrame),width),edgeMaterial,'Compression sheet exposed lap edge'+suffix,records);
  edge.castShadow=false;edge.userData={displayOnly:true,kind:'lap-edge-accent',width:edgeWidth,overlap:c.sheetOverlap};

 }
 // One seamless 0.4 mm TPU annulus: flange, folded transition and shell-side
 // curtain are a closed continuous cross-section, independent of metal sheet laps.
 const curtainInner=new THREE.Vector3(bendRadius,webY,0).addScaledVector(normal,c.sheetThickness),curtainOuter=curtainInner.clone().addScaledVector(normal,c.curtainThickness);
 const curtainTopInner=curtainInner.clone().addScaledVector(along,webLength),curtainTopOuter=curtainOuter.clone().addScaledVector(along,webLength);
 const curtainProfile=[[angleInner,curtainBase],[bendRadius,curtainBase],[curtainInner.x,curtainInner.y],[curtainTopInner.x,curtainTopInner.y],[curtainTopOuter.x,curtainTopOuter.y],[curtainOuter.x,curtainOuter.y],[bendRadius,curtainBase+c.curtainThickness],[angleInner,curtainBase+c.curtainThickness],[angleInner,curtainBase]].map(p=>new THREE.Vector2(...p));
 const curtain=mesh(new THREE.LatheGeometry(curtainProfile,2048),fabric,'Continuous seamless 0.4 mm TPU vapour curtain');
 curtain.userData={material:'TPU',thickness:c.curtainThickness,lapJoints:0,continuous:true};
 const gasketMaterial=new THREE.MeshStandardMaterial({color:0xded9c8,roughness:.96,metalness:0,side:THREE.DoubleSide});

 // Continuous inward L-angle: 50 mm upper flat, 6 mm thick; 25 mm above and 25 mm lapped below rim top.
 const ring=new THREE.Shape(),hole=new THREE.Path(),ringSegments=2048;
 for(let i=0;i<=ringSegments;i++){const a=i*2*Math.PI/ringSegments,x=angleOuter*Math.cos(a),z=angleOuter*Math.sin(a);if(i===0)ring.moveTo(x,z);else ring.lineTo(x,z);}
 for(let i=0;i<=ringSegments;i++){const a=-i*2*Math.PI/ringSegments,x=angleInner*Math.cos(a),z=angleInner*Math.sin(a);if(i===0)hole.moveTo(x,z);else hole.lineTo(x,z);}ring.holes.push(hole);
 const rimCentre=(angleInner+angleOuter)/2;
 for(const panel of panels)for(const z of [-c.boltPitch/2,c.boltPitch/2]){const theta=panel.angle+z/bendRadius,x=rimCentre*Math.cos(theta),zz=rimCentre*Math.sin(theta);circle(ring,x,-zz,c.rimBoltHole/2);}
 const gasket=mesh(horizontal(ring,c.gasketThickness,gasketBottom),gasketMaterial,'Continuous expanded polyethylene gasket tape — 50 x 3 mm');gasket.userData={material:'Expanded polyethylene',width:c.gasketWidth,thickness:c.gasketThickness,continuous:true,lapJoints:0};
 mesh(horizontal(ring,c.angleThickness,angleTop-c.angleThickness),angleMetal,'Inward rim angle full 50 mm top flat with M10 holes');
 const legProfile=[[angleOuter,angleTop-c.angleLeg],[angleOuter,angleTop],[angleOuter-c.angleThickness,angleTop],[angleOuter-c.angleThickness,angleTop-c.angleLeg],[angleOuter,angleTop-c.angleLeg]].map(p=>new THREE.Vector2(...p));
 mesh(new THREE.LatheGeometry(legProfile,384),angleMetal,'Rim angle 50 mm vertical lap leg');
 // Rubber extrusion grips both sheet faces. Its outer lip contacts the fixed shell without shell bolts.
 const top=new THREE.Vector3(webTopRadius,webTopY,0),bottom=top.clone().addScaledVector(along,-.065),rpoint=(p,n)=>[p.x+normal.x*n,p.y+normal.y*n];
 const wiperRenderClearance=.0002,wiperRenderRadius=c.shellRadius-wiperRenderClearance;
 const profile=[rpoint(bottom,-.011),rpoint(top,-.011),[14.985,webTopY+.045],[wiperRenderRadius,webTopY+.035],[wiperRenderRadius,webTopY-.005],[14.994,webTopY-.022],rpoint(top,.012),rpoint(bottom,.012),rpoint(bottom,.0019),rpoint(top,.0019),[14.9916,webTopY+.012],rpoint(top,-.001),rpoint(bottom,-.001),rpoint(bottom,-.011)].map(p=>new THREE.Vector2(...p));
 const wiper=mesh(new THREE.LatheGeometry(profile,2048),rubber,'Continuous black sliding wiper with curtain entry slot');
 // Thin contact rubber must not project a coarse shadow-map stripe through the shell.
 wiper.castShadow=false;wiper.userData={nominalContactRadius:c.shellRadius,renderClearance:wiperRenderClearance};
 // Hardware uses actual M10/M6 diameters and corresponding small heads/washer sizes.
 const boltRecords=panels.flatMap(panel=>[-c.boltPitch/2,c.boltPitch/2].map(z=>({...panel,z})));
 const yAxis=new THREE.Vector3(0,1,0),wiperAxis=normal.clone().negate(),wiperQ=new THREE.Quaternion().setFromUnitVectors(yAxis,wiperAxis);
 const rimPoint=(record,y)=>new THREE.Vector3(rimCentre*Math.cos(record.z/bendRadius),y+lapLift(record.z,record.width),rimCentre*Math.sin(record.z/bendRadius));
 const wiperPoint=(record,n)=>{const v=new THREE.Vector3(bendRadius,webY,0).addScaledVector(along,webLength-.03).addScaledVector(normal,n),theta=record.z/bendRadius;return new THREE.Vector3(v.x*Math.cos(theta),v.y+lapLift(record.z,record.width),v.x*Math.sin(theta));};
 const sharedHardware=[],headStart=angleTop-c.angleThickness-.002;
 for(const [i,record] of boltRecords.entries()){
  const angle=record.angle+record.z/bendRadius,wrapped=Math.atan2(Math.sin(angle),Math.cos(angle));if(detailSectorHalfAngle!==null&&Math.abs(wrapped)>detailSectorHalfAngle-.001)continue;
  const grip=barY+c.barThickness+lapLift(record.z,record.width)-(angleTop-c.angleThickness),set=createJointHardware('JT02',{grip,instance:'RIM'+(i+1)});set.name='JT02 — shared primary and secondary rim-angle bolt';set.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0));set.position.set(rimCentre*Math.cos(angle),headStart,rimCentre*Math.sin(angle));set.userData={...set.userData,sharedPrimarySecondary:true,detailCategory:'rim'};sharedHardware.push(set);
 }
 if(detailSectorHalfAngle!==null){sharedHardware.forEach(set=>g.add(set));}else{
  const batches=new Map();for(const set of sharedHardware){set.updateMatrixWorld(true);for(const child of set.children){const key=child.userData.hardwareRole;let b=batches.get(key);if(!b){b={source:child,matrices:[]};batches.set(key,b);}b.matrices.push(child.matrixWorld.clone());}}
  for(const [role,b]of batches){const mesh=new THREE.InstancedMesh(b.source.geometry,b.source.material,b.matrices.length);mesh.name='JT02 shared rim-angle '+role;b.matrices.forEach((M,i)=>mesh.setMatrixAt(i,M));mesh.userData={jointId:'JT02',sharedPrimarySecondary:true,hardwareRole:role};g.add(mesh);}
 }
 // Reverse the complete M6 x 45 set about the two rubber seating faces.
 // Heads are now shell-side; nuts and projecting tips are deck-side.
 // Two annular washers per bolt: one against each rubber mounting leg.
 const headSeat=-.0126,reverseWiperOffset=n=>.001-n,wiperOrientation=r=>new THREE.Quaternion().setFromAxisAngle(yAxis,-r.z/bendRadius).multiply(wiperQ);
 for(const [name,r,h,nOffset,segments] of [['M6 wiper bolt shafts',c.wiperBoltDiameter/2,c.wiperBoltLength,headSeat+c.wiperBoltLength/2,12],['M6 wiper bolt heads on black rubber',.0058,.004,headSeat-.002,6],['M6 wiper bolt rear nuts',.0058,.005,.012+c.wiperWasherThickness+.0025,6]]){
  const item=place(new THREE.CylinderGeometry(r,r,h,segments),hardware,name,boltRecords,r=>wiperPoint(r,reverseWiperOffset(nOffset)),wiperOrientation);
  item.userData={hardwareFamily:'wiper-tip',hardwareRole:name.includes('shafts')?'bolt shaft':name.includes('heads')?'bolt head':'hex nut',diameter:c.wiperBoltDiameter,boltLength:c.wiperBoltLength};
 }
 const wt=c.wiperWasherThickness,washerProfile=[[.0032,-wt/2],[.006,-wt/2],[.006,wt/2],[.0032,wt/2],[.0032,-wt/2]].map(p=>new THREE.Vector2(...p));
 for(const [name,nOffset] of [['M6 wiper bolt washers on black rubber',-.011-wt/2],['M6 wiper bolt rear washers',.012+wt/2]]){
  const item=place(new THREE.LatheGeometry(washerProfile,24),hardware,name,boltRecords,r=>wiperPoint(r,reverseWiperOffset(nOffset)),wiperOrientation);
  item.userData={hardwareFamily:'wiper-tip',hardwareRole:'standard washer',insideDiameter:.0064,outsideDiameter:.012,thickness:wt};
 }

 g.userData={kind:'secondary-seal',primarySealInstalled:primaryBarrierThickness>0,sharedRimBolts:true,gasketMaterial:'Expanded polyethylene',gasketWidth:c.gasketWidth,gasketThickness:c.gasketThickness,primaryBarrierThickness,gasketBottom,gasketTop,curtainBase,wiperBoltDirection:'shell-to-deck',wiperBoltLength:c.wiperBoltLength,wiperWasherCountPerBolt:2,wiperNutCountPerBolt:1,sharedBoltLength:.050,sharedBoltCount:sharedHardware.length,mountingOrder:['Rim angle','Primary continuous fabric','Expanded polyethylene gasket tape','Secondary TPU curtain','Secondary sheet flange','Bolting flat','Washer','Hex nut'],dimensions:{...c},fullPanelCount:fullCount,closurePanelCount:closureCount,panelCount:panels.length,closureWidth,panelPitch:fullPitch,wiperContactRadius:c.shellRadius,wiperRenderClearance,curtainMaterial:'TPU',curtainLapJoints:0,angleTop,webTopY,flangeY,barY,inspectionAngle:Math.PI/4,boltCountPerRow:boltRecords.length,sheetOverlap:c.sheetOverlap,effectiveSheetWidth:effectiveWidth,lapDirection: "clockwise"};
 if(detailSectorHalfAngle!==null)return secondarySector(g,detailSectorHalfAngle);
 // Primary visibility changes only the layers above the angle; bolt heads stay seated below.
 g.setPrimaryBarrierPresent=present=>{const target=present?c.primaryBarrierThickness:0,delta=target-g.userData.primaryBarrierThickness;if(!delta)return;for(const child of g.children){if(child.name.startsWith('Inward rim angle')||child.name.startsWith('Rim angle 50 mm'))continue;if(child.userData.sharedPrimarySecondary&&!['nut-side standard washer','hex nut'].includes(child.userData.hardwareRole))continue;child.position.y+=delta;}for(const key of ['gasketBottom','gasketTop','curtainBase','flangeY','barY','webTopY'])g.userData[key]+=delta;g.userData.primaryBarrierThickness=target;g.userData.primarySealInstalled=present;};
 return g;
}
