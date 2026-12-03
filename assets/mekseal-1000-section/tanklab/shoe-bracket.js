import * as THREE from 'three';

// P07 (user name Shoe Bracket; drawing name Shoe Hanger), MKS10004.
// PS/B&R/71050/11 REV 00. 14 GA represented by nominal 2 mm stainless steel.
export const SHOE_BRACKET=Object.freeze({partId:'P07',partName:'Shoe Bracket',drawingPartName:'Shoe Hanger',productName:'Mekseal 1000',drawingPartNumber:'MKS10004',drawingNumber:'PS/B&R/71050/11 REV 00',material:'ASTM A240 Type 304 stainless steel',gauge:'14 GA',thickness:.002,length:.160,blankWidth:.200,bodyWidth:.110,flangeDepth:.050,pivotHoleDiameter:.011,pivotHoleFromFreeEdge:.020,pivotHoleFromTop:.080,pressedHoleFromTop:[.0425,.1175],countersink:{square:.011,flatDiameter:.027,baseDiameter:.041,depth:.007}});
export function createShoeBracketGeometry(){
 const c=SHOE_BRACKET,t=c.thickness,H=c.length/2,upper=H,lower=-H,Z=c.bodyWidth/2,vertices=[],pressYs=c.pressedHoleFromTop.map(d=>H-d);
 const tri=(a,b,d)=>vertices.push(...a,...b,...d),quad=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e);};
 function outline(inside){const b=Z-(inside?t:0);return [[-b,H],[b,H],[b,-H],[-b,-H]];}
 function shapeFrom(points){const s=new THREE.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();return s;}
 function circle(shape,a,b,r){const p=new THREE.Path();p.absarc(a,b,r,0,Math.PI*2,true);shape.holes.push(p);}
 function face(shape,x,reverse=false){const g=new THREE.ShapeGeometry(shape,32),p=g.attributes.position,index=g.index;for(let i=0;i<index.count;i+=3){const ps=[0,1,2].map(j=>[x,p.getY(index.getX(i+j)),p.getX(index.getX(i+j))]);if(reverse)tri(ps[2],ps[1],ps[0]);else tri(...ps);}g.dispose();}
 const f=c.countersink,mitre=t*Math.tan(Math.PI/8),rBase=f.baseDiameter/2,rFlat=f.flatDiameter/2;
 for(const inside of [false,true]){const s=shapeFrom(outline(inside));for(const pressY of pressYs)circle(s,0,pressY,rBase-(inside?0:mitre));face(s,inside?t:0,inside);}
 const front=outline(false),inside=outline(true);for(const i of [0,2]){const j=(i+1)%front.length;quad([0,front[i][1],front[i][0]],[0,front[j][1],front[j][0]],[t,inside[j][1],inside[j][0]],[t,inside[i][1],inside[i][0]]);}
 // Open side flanges with one aligned transverse pivot bore in each.
 const pivotX=c.flangeDepth-c.pivotHoleFromFreeEdge,pivotYs=[H-c.pivotHoleFromTop];
 function flangeFace(minX,z,reverse){const s=shapeFrom([[minX,lower],[c.flangeDepth,lower],[c.flangeDepth,upper],[minX,upper]]);for(const y of pivotYs)circle(s,pivotX,y,c.pivotHoleDiameter/2);const g=new THREE.ShapeGeometry(s,32),p=g.attributes.position,index=g.index;for(let i=0;i<index.count;i+=3){const ps=[0,1,2].map(j=>[p.getX(index.getX(i+j)),p.getY(index.getX(i+j)),z]);if(reverse)tri(ps[2],ps[1],ps[0]);else tri(...ps);}g.dispose();}
 for(const sign of [-1,1]){const z=sign*Z,inner=sign*(Z-t);flangeFace(0,z,sign<0);flangeFace(t,inner,sign>0);quad([c.flangeDepth,upper,z],[c.flangeDepth,lower,z],[c.flangeDepth,lower,inner],[c.flangeDepth,upper,inner]);for(const y of [upper,lower])quad([0,y,z],[c.flangeDepth,y,z],[c.flangeDepth,y,inner],[0,y,inner]);
  for(const y of pivotYs)for(let i=0;i<64;i++){const a=i*2*Math.PI/64,b=(i+1)*2*Math.PI/64,p=(Z0,theta)=>[pivotX+c.pivotHoleDiameter/2*Math.cos(theta),y+c.pivotHoleDiameter/2*Math.sin(theta),Z0];quad(p(z,a),p(z,b),p(inner,b),p(inner,a));}
 }
 // Pressed M10 form rises into the bracket opening. No carriage bolt is added.
 for(const pressY of pressYs){
 const ring=(r,a,x)=>[x,pressY+r*Math.sin(a),r*Math.cos(a)];
 for(let i=0;i<64;i++){const a=i*2*Math.PI/64,b=(i+1)*2*Math.PI/64;quad(ring(rBase,a,t),ring(rBase,b,t),ring(rFlat,b,t+f.depth),ring(rFlat,a,t+f.depth));quad(ring(rBase-mitre,b,0),ring(rBase-mitre,a,0),ring(rFlat-mitre,a,f.depth),ring(rFlat-mitre,b,f.depth));}
 for(const back of [false,true]){const s=new THREE.Shape();s.absarc(0,pressY,rFlat-(back?mitre:0),0,2*Math.PI,false);const q=f.square/2,h=new THREE.Path();h.moveTo(-q,pressY-q);h.lineTo(-q,pressY+q);h.lineTo(q,pressY+q);h.lineTo(q,pressY-q);h.closePath();s.holes.push(h);face(s,f.depth+(back?0:t),back);}
 const q=f.square/2,points=[[-q,-q],[-q,q],[q,q],[q,-q]];for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];quad([t+f.depth,pressY+a[1],a[0]],[t+f.depth,pressY+b[1],b[0]],[f.depth,pressY+b[1],b[0]],[f.depth,pressY+a[1],a[0]]);}
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();geometry.normalizeNormals();const n=geometry.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,1,0,0);
 geometry.userData={...c,formed:true,finished:true,pivotHoleCount:2,squareHoleCount:2,pivotCentres:pivotYs.map(y=>({x:pivotX,y})),pressedHoleCentres:pressYs.map(y=>({x:0,y,z:0})),reviewNotes:['160 mm overall length confirmed by user; side-view 150 mm superseded','75 mm press-form pitch, top offset 42.5 mm retained; resulting bottom offset 42.5 mm','50 mm flange depth used; side-view 45 mm note conflicts','14 GA represented by nominal 2 mm thickness','Bend radii unspecified; theoretical sharp corners used']};return geometry;
}
export function createShoeBracket(){const g=new THREE.Group();g.name='P07 — Mekseal 1000 Shoe Bracket';const m=new THREE.Mesh(createShoeBracketGeometry(),new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.72,roughness:.48,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));m.name='Shoe Bracket — MKS10004 / SS304 / 14 GA';m.castShadow=m.receiveShadow=false;g.add(m);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,25),new THREE.LineBasicMaterial({color:0x46525d,transparent:true,opacity:.65}));edges.name='P07 review edges';edges.userData.reviewOnly=true;g.add(edges);g.userData={kind:'shoe-bracket',...SHOE_BRACKET,formed:true,finished:true};return g;}
