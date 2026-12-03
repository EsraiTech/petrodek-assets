import * as THREE from 'three';

// Finished P03 channel. Drawing's 60 mm strip is 10 + 40 + 10;
// bend allowance/radius are unspecified, so this is a sharp-fold review model.
export const SHOE_CLAMP=Object.freeze({partId:'P03',partName:'Shoe Clamp',drawingPartName:'Shoe Channel Standard',productName:'Mekseal 1000',material:'ASTM A240 Type 304 stainless steel',gauge:'16 GA',thickness:.0016,length:.280,webHeight:.040,returnDepth:.010,developedWidth:.060,slotLength:.015,slotWidth:.007,slotPitch:.150,slotEndMargin:.065,bendAngle:90});
export function createShoeClampGeometry(options={}){
 const c={...SHOE_CLAMP,...options},t=c.thickness,L=c.length/2,H=c.webHeight/2,D=c.returnDepth,r=c.slotWidth/2,a=(c.slotLength-c.slotWidth)/2,positions=[];
 if(!(t>0&&t<D&&2*t<c.webHeight&&c.slotLength>=c.slotWidth&&c.slotWidth>0&&c.slotPitch>c.slotLength&&c.slotPitch+c.slotLength<c.length&&c.slotWidth<c.webHeight-2*t))throw new RangeError('P03 channel or slot dimensions do not fit');
 const centres=[-c.slotPitch/2,c.slotPitch/2];
 function tri(A,B,C,n){const u=new THREE.Vector3().fromArray(B).sub(new THREE.Vector3().fromArray(A)),v=new THREE.Vector3().fromArray(C).sub(new THREE.Vector3().fromArray(A));if(u.cross(v).dot(new THREE.Vector3(...n))<0)[B,C]=[C,B];positions.push(...A,...B,...C);}
 function quad(A,B,C,E,n){tri(A,B,C,n);tri(A,C,E,n);}
 function shape(points){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
 function slot(cx){const p=new THREE.Path();p.moveTo(cx-a,-r);p.lineTo(cx+a,-r);p.absarc(cx+a,0,r,-Math.PI/2,Math.PI/2,false);p.lineTo(cx-a,r);p.absarc(cx-a,0,r,Math.PI/2,3*Math.PI/2,false);p.closePath();return p;}
 function face(s,map,n){const g=new THREE.ShapeGeometry(s,32),p=g.attributes.position,I=g.index;for(let i=0;i<I.count;i+=3)tri(...[0,1,2].map(j=>map(p.getX(I.getX(i+j)),p.getY(I.getX(i+j)))),n);g.dispose();}
 for(const back of [true,false]){const h=back?H:H-t,s=shape([[-L,-h],[L,-h],[L,h],[-L,h]]);for(const x of centres)s.holes.push(slot(x));face(s,(x,y)=>[x,y,back?0:t],[0,0,back?-1:1]);}
 for(const sign of [-1,1]){const y=sign*H,inside=sign*(H-t);quad([-L,y,0],[L,y,0],[L,y,D],[-L,y,D],[0,sign,0]);quad([-L,inside,t],[L,inside,t],[L,inside,D],[-L,inside,D],[0,-sign,0]);quad([-L,y,D],[L,y,D],[L,inside,D],[-L,inside,D],[0,0,1]);}
 const section=[[0,-H],[D,-H],[D,-H+t],[t,-H+t],[t,H-t],[D,H-t],[D,H],[0,H]];
 for(const sign of [-1,1])face(shape(section),(z,y)=>[sign*L,y,z],[sign,0,0]);
 for(const cx of centres){const pts=slot(cx).getPoints(32);for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1],m=A.clone().add(B).multiplyScalar(.5),nearest=Math.max(cx-a,Math.min(cx+a,m.x));quad([A.x,A.y,0],[B.x,B.y,0],[B.x,B.y,t],[A.x,A.y,t],[nearest-m.x,-m.y,0]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));if(c.installedRadius){const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),depth=p.getZ(i),R=c.installedRadius,sign=c.installedRadialSign??-1,angle=u/(c.installedArcRadius??R);p.setXYZ(i,(R+sign*depth)*Math.sin(angle),p.getY(i),sign*((R+sign*depth)*Math.cos(angle)-R));}}g.computeVertexNormals();g.computeBoundingBox();g.userData={...c,installed:!!c.installedRadius,finished:true,slotCount:2,slotCentres:centres.map(x=>({x,y:0,z:0})),reviewNotes:['16 GA represented by nominal 1.6 mm thickness','40 mm finished outside web; 10 mm overall returns; 60 mm strip shown on drawing','Bend radii and developed bend allowance unspecified; theoretical sharp folds','Slots are 15 mm overall by 7 mm, 150 mm centres, 65 mm from each end',c.installedRadius?'Installed following shoe curvature; free-state dimensions retained':'Standalone finished part; see Mekseal 1000 assembly for fitted hardware']};return g;
}
export function createShoeClamp(options={}){const group=new THREE.Group(),g=createShoeClampGeometry(options);group.name='P03 — Mekseal 1000 Shoe Clamp';group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.72,roughness:.48,side:THREE.DoubleSide})));const edges=new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:0x46525d,transparent:true,opacity:.65}));edges.userData.reviewOnly=true;group.add(edges);group.userData={kind:'shoe-clamp',...g.userData};return group;}
