import * as THREE from 'three';

// P16 / MKS1000011 / PS/B&R/71050/06 REV 01, user-supplied reference.
// The curl uses 50 mm developed length. The illustrated horizontal exit gives
// a 140° sweep after the body inclined 50° from the mounting flange.
export const PUSHER_PLATE=Object.freeze({partId:'P16',partName:'Pusher Plate',productName:'Mekseal 1000',partNumber:'MKS1000011',material:'ASTM A240 Type 304 stainless steel',gauge:'16 GA',thickness:.0016,developedLength:.600,width:.170,mountingFlange:.050,bodyLength:.500,curlDevelopedLength:.050,bodyAngle:50,curlSweep:140,slotLength:.040,slotWidth:.012,slotCentres:[.035,.135],slotFromMountingEnd:.025,slotPitch:.100});
export function createPusherPlateGeometry({developed=false,installedBodyAngle=PUSHER_PLATE.bodyAngle}={}){
 if(!(installedBodyAngle>0&&installedBodyAngle<=PUSHER_PLATE.bodyAngle))throw new Error('Installed P16 angle must be greater than zero and no larger than the free-state angle');
 const c=PUSHER_PLATE,t=c.thickness,half=t/2,angle=installedBodyAngle*Math.PI/180,sweep=(90+installedBodyAngle)*Math.PI/180,R=c.curlDevelopedLength/sweep,top=c.developedLength/2,bendY=top-c.mountingFlange,vertices=[];
 const tri=(a,b,d)=>vertices.push(...a,...b,...d),quad=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e);};
 const slots=c.slotCentres.map(z=>({z:z-c.width/2,y:top-c.slotFromMountingEnd}));
 function slotPath(z,y){const r=c.slotWidth/2,a=c.slotLength/2-r,p=new THREE.Path();p.moveTo(z-a,y+r);p.lineTo(z+a,y+r);p.absarc(z+a,y,r,Math.PI/2,-Math.PI/2,true);p.lineTo(z-a,y-r);p.absarc(z-a,y,r,-Math.PI/2,-Math.PI*1.5,true);p.closePath();return p;}
 function plateFace(x,bottom,reverse=false){const s=new THREE.Shape();s.moveTo(-c.width/2,bottom);s.lineTo(c.width/2,bottom);s.lineTo(c.width/2,top);s.lineTo(-c.width/2,top);s.closePath();for(const {z,y} of slots)s.holes.push(slotPath(z,y));const geo=new THREE.ShapeGeometry(s,32),p=geo.attributes.position,index=geo.index;for(let i=0;i<index.count;i+=3){const q=[0,1,2].map(j=>[x,p.getY(index.getX(i+j)),p.getX(index.getX(i+j))]);if(reverse)tri(q[2],q[1],q[0]);else tri(...q);}geo.dispose();}
 const mitre=half*Math.tan(angle/2),frontBottom=developed?-top:bendY-mitre,backBottom=developed?-top:bendY+mitre;
 plateFace(half,frontBottom);plateFace(-half,backBottom,true);
 // Slot walls make both 40 × 12 mm apertures true through-openings.
 for(const {z,y} of slots){const points=slotPath(z,y).getPoints(32);for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];quad([half,a.y,a.x],[half,b.y,b.x],[-half,b.y,b.x],[-half,a.y,a.x]);}}
 quad([half,top,-c.width/2],[-half,top,-c.width/2],[-half,top,c.width/2],[half,top,c.width/2]);
 for(const z of [-c.width/2,c.width/2])quad([half,top,z],[half,frontBottom,z],[-half,backBottom,z],[-half,top,z]);
 if(developed)quad([half,-top,-c.width/2],[half,-top,c.width/2],[-half,-top,c.width/2],[-half,-top,-c.width/2]);
 else{
  const bodyEnd=new THREE.Vector2(-c.bodyLength*Math.sin(angle),bendY-c.bodyLength*Math.cos(angle)),theta0=-Math.PI/2-angle,front=[[half,frontBottom]],back=[[-half,backBottom]];
  for(let i=0;i<=80;i++){const a=theta0+sweep*i/80,centre=new THREE.Vector2(bodyEnd.x+R*(Math.sin(a)-Math.sin(theta0)),bodyEnd.y+R*(-Math.cos(a)+Math.cos(theta0))),normal=new THREE.Vector2(-Math.sin(a),Math.cos(a));front.push(centre.clone().addScaledVector(normal,half).toArray());back.push(centre.clone().addScaledVector(normal,-half).toArray());}
  for(let i=0;i<front.length-1;i++){const p=(v,z)=>[v[0],v[1],z];quad(p(front[i],-c.width/2),p(front[i+1],-c.width/2),p(front[i+1],c.width/2),p(front[i],c.width/2));quad(p(back[i],c.width/2),p(back[i+1],c.width/2),p(back[i+1],-c.width/2),p(back[i],-c.width/2));}
  const last=front.length-1;quad([...front[last],-c.width/2],[...back[last],-c.width/2],[...back[last],c.width/2],[...front[last],c.width/2]);
  // Solid narrow end faces follow the exact formed cross-section.
  const cross=[...front,...back.slice().reverse()],shape=new THREE.Shape();cross.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const geo=new THREE.ShapeGeometry(shape,12),p=geo.attributes.position,index=geo.index;for(const z of [-c.width/2,c.width/2])for(let i=0;i<index.count;i+=3){const q=[0,1,2].map(j=>[p.getX(index.getX(i+j)),p.getY(index.getX(i+j)),z]);if(z<0)tri(q[2],q[1],q[0]);else tri(...q);}geo.dispose();
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();geometry.normalizeNormals();const normals=geometry.attributes.normal;for(let i=0;i<normals.count;i++)if(Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i))<.5)normals.setXYZ(i,1,0,0);
 geometry.userData={...c,developed,installedBodyAngle,installationDeflected:installedBodyAngle!==c.bodyAngle,curlNeutralRadius:R,slotCount:2,slotType:'40 × 12 mm obround through slots',reviewNotes:['16 GA represented by nominal 1.6 mm thickness','Upper bend radius unspecified; theoretical sharp mitre','Curl sweep inferred from illustrated tangent directions; 50 mm developed arc length']};return geometry;
}
export function createPusherPlate(options={}){const g=new THREE.Group();g.name='P16 — Mekseal 1000 Pusher Plate';const plate=new THREE.Mesh(createPusherPlateGeometry(options),new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.72,roughness:.48,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));plate.name='Pusher Plate — MKS1000011 / SS304 / 16 GA';plate.castShadow=false;plate.receiveShadow=false;g.add(plate);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry,25),new THREE.LineBasicMaterial({color:0x46525d,transparent:true,opacity:.65}));edges.name='P16 review edges';edges.userData.reviewOnly=true;g.add(edges);g.userData={kind:'pusher-plate',...PUSHER_PLATE,developed:!!options.developed,installedBodyAngle:plate.geometry.userData.installedBodyAngle,installationDeflected:plate.geometry.userData.installationDeflected};return g;}
