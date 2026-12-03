import * as THREE from 'three';

// P09 / MKS10005 / PS/B&R/71050/09 REV 00, user-supplied Shoe Scissor.pdf.
// Finished external channel dimensions govern the sharp-corner review model.
export const SHOE_SCISSOR=Object.freeze({partId:'P09',partName:'Shoe Scissor',productName:'Mekseal 1000',drawingPartNumber:'MKS10005',drawingNumber:'PS/B&R/71050/09 REV 00',material:'ASTM A240 Type 304 stainless steel',gauge:'14 GA',thickness:.002,blankLength:.550,blankWidth:.150,straightLength:.500,channelWidth:.090,flangeDepth:.030,toeDevelopedLength:.050,toeSweep:90,holeFromTop:.015,holeFromFlangeEdge:.015,holeDiameter:null});
export function createShoeScissorGeometry({holeDiameter=SHOE_SCISSOR.holeDiameter,crossingY=null}={}){
 const c=SHOE_SCISSOR,t=c.thickness,z=c.channelWidth/2,H=c.straightLength/2,yHole=H-c.holeFromTop,xHole=c.flangeDepth-c.holeFromFlangeEdge,R=c.toeDevelopedLength/(c.toeSweep*Math.PI/180),vertices=[];
 if(holeDiameter!==null&&(!(holeDiameter>0)||holeDiameter/2>=Math.min(xHole-t,c.flangeDepth-xHole,c.holeFromTop)))throw new Error('Flange-hole diameter does not fit the drawing locations');
 const holeYs=holeDiameter===null?[]:[yHole,...(crossingY===null?[]:[crossingY])];
 if(crossingY!==null&&(!Number.isFinite(crossingY)||Math.abs(crossingY)+holeDiameter/2>=H))throw new Error('P09 crossing bore must stay within straight flanges');
 const tri=(a,b,d)=>vertices.push(...a,...b,...d),quad=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e);};
 // Continuous base web. Its underside is 90 mm wide; the inside spans between
 // the side flanges. Finished outer width/depth are exactly 90 / 30 mm.
 quad([0,H,-z],[0,-H,-z],[0,-H,z],[0,H,z]);quad([t,H,z-t],[t,-H,z-t],[t,-H,-z+t],[t,H,-z+t]);
 function flangeFace(xMin,Z,reverse){const s=new THREE.Shape();s.moveTo(xMin,-H);s.lineTo(c.flangeDepth,-H);s.lineTo(c.flangeDepth,H);s.lineTo(xMin,H);s.closePath();for(const Y of holeYs){const hole=new THREE.Path();hole.absarc(xHole,Y,holeDiameter/2,0,2*Math.PI,true);s.holes.push(hole);}const g=new THREE.ShapeGeometry(s,32),p=g.attributes.position,index=g.index;for(let i=0;i<index.count;i+=3){const ps=[0,1,2].map(j=>[p.getX(index.getX(i+j)),p.getY(index.getX(i+j)),Z]);if(reverse)tri(ps[2],ps[1],ps[0]);else tri(...ps);}g.dispose();}
 for(const side of [-1,1]){
  const outer=side*z,inner=side*(z-t);flangeFace(0,outer,side<0);flangeFace(t,inner,side>0);
  quad([c.flangeDepth,H,outer],[c.flangeDepth,-H,outer],[c.flangeDepth,-H,inner],[c.flangeDepth,H,inner]);
  // The side walls stop at the straight length. Only the base web continues
  // into the curved toe, as the supplied isometric view shows.
  quad([t,-H,outer],[c.flangeDepth,-H,outer],[c.flangeDepth,-H,inner],[t,-H,inner]);
  for(const Y of holeYs)for(let i=0;i<64;i++){const a=i*2*Math.PI/64,b=(i+1)*2*Math.PI/64,point=(angle,Z)=>[xHole+holeDiameter/2*Math.cos(angle),Y+holeDiameter/2*Math.sin(angle),Z];quad(point(a,outer),point(b,outer),point(b,inner),point(a,inner));}
 }
 // Top end cap follows the open U section; the channel is never filled solid.
 const cross=[[0,-z],[c.flangeDepth,-z],[c.flangeDepth,-z+t],[t,-z+t],[t,z-t],[c.flangeDepth,z-t],[c.flangeDepth,z],[0,z]],s=new THREE.Shape();cross.forEach(([x,Z],i)=>i?s.lineTo(x,Z):s.moveTo(x,Z));s.closePath();const cap=new THREE.ShapeGeometry(s,12),cp=cap.attributes.position,ci=cap.index;for(let i=0;i<ci.count;i+=3)tri(...[0,1,2].map(j=>[cp.getX(ci.getX(i+j)),H,cp.getY(ci.getX(i+j))]));cap.dispose();
 // 50 mm developed toe length turns the base through the illustrated 90°.
 const centreX=t/2+R,outer=[],inner=[];
 for(let i=0;i<=80;i++){const a=i*Math.PI/2/80;outer.push([centreX-(R+t/2)*Math.cos(a),-H-(R+t/2)*Math.sin(a)]);inner.push([centreX-(R-t/2)*Math.cos(a),-H-(R-t/2)*Math.sin(a)]);}
 for(let i=0;i<80;i++){const p=(v,Z)=>[v[0],v[1],Z];quad(p(outer[i],-z),p(outer[i+1],-z),p(outer[i+1],z),p(outer[i],z));quad(p(inner[i],z),p(inner[i+1],z),p(inner[i+1],-z),p(inner[i],-z));}
 quad([...outer[80],-z],[...inner[80],-z],[...inner[80],z],[...outer[80],z]);
 const toeShape=new THREE.Shape();[...outer,...inner.slice().reverse()].forEach(([x,y],i)=>i?toeShape.lineTo(x,y):toeShape.moveTo(x,y));toeShape.closePath();const toeCap=new THREE.ShapeGeometry(toeShape,12),tp=toeCap.attributes.position,ti=toeCap.index;for(const Z of [-z,z])for(let i=0;i<ti.count;i+=3){const ps=[0,1,2].map(j=>[tp.getX(ti.getX(i+j)),tp.getY(ti.getX(i+j)),Z]);if(Z<0)tri(ps[2],ps[1],ps[0]);else tri(...ps);}toeCap.dispose();
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();geometry.normalizeNormals();const n=geometry.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,1,0,0);
 geometry.userData={...c,holeDiameter,holeCount:holeYs.length*2,crossingY,assemblyBores:crossingY!==null,formed:true,finished:holeDiameter!==null,toeNeutralRadius:R,holeCentre:{x:xHole,y:yHole},reviewNotes:['14 GA represented by nominal 2.0 mm thickness','Flange hole diameter is not specified on the drawing and requires confirmation','50 mm developed toe and illustrated quarter-turn define the review curl','Finished 90 × 30 mm external channel dimensions; bend radii unspecified']};return geometry;
}
export function createShoeScissor(options={}){const g=new THREE.Group();g.name='P09 — Mekseal 1000 Shoe Scissor';const m=new THREE.Mesh(createShoeScissorGeometry(options),new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.72,roughness:.48,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));m.name='Shoe Scissor — open channel and curved web toe';m.castShadow=m.receiveShadow=false;g.add(m);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,25),new THREE.LineBasicMaterial({color:0x46525d,transparent:true,opacity:.65}));edges.name='P09 review edges';edges.userData.reviewOnly=true;g.add(edges);
 if(m.geometry.userData.holeDiameter===null){const {x,y}=m.geometry.userData.holeCentre,p=[];for(const Z of [-SHOE_SCISSOR.channelWidth/2-.0001,SHOE_SCISSOR.channelWidth/2+.0001])p.push(x-.006,y,Z,x+.006,y,Z,x,y-.006,Z,x,y+.006,Z);const guide=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(p,3)),new THREE.LineBasicMaterial({color:0x9a612d}));guide.name='Hole centre guides — diameter pending';guide.userData.reviewOnly=true;g.add(guide);}
 g.userData={kind:'shoe-scissor',...SHOE_SCISSOR,holeDiameter:m.geometry.userData.holeDiameter,formed:true,finished:m.geometry.userData.holeDiameter!==null,reviewStatus:m.geometry.userData.holeDiameter===null?'Body draft — awaiting flange-hole diameter':'Part ready for review',holesPending:m.geometry.userData.holeDiameter===null};return g;}
