import * as THREE from 'three';

// P01 / Shoe Plate.pdf: millimetres converted to metres. 18 SWG = 1.2192 mm.
// The 150 mm chain with 85 mm margins closes the 2720 mm blank; the drawing's
// conflicting 165 mm annotation is retained as a review note, not silently mixed in.
export const SHOE_PLATE_LITE=Object.freeze({modelId:'lite',productName:'Mekseal Lite',scissorsPerShoe:2,length:2.720,developedHeight:.900,thickness:.0012192,material:'SS304',gauge:'18 SWG',edgeBend:.050,bendAngle:45,slotWidth:.008,slotDepth:.050,slotCentres:[.460,.910,1.360,1.810,2.260],smallHolePitch:.150,smallHoleEdge:.085,smallHoleCount:18,smallHoleFromTop:.070,smallHoleBelowBend:.020,largeHoleFromTop:.110,largeHoleCentres:[.650,.750,1.970,2.070],m5:{square:.006,flatDiameter:.016,baseDiameter:.026,depth:.005},m10:{square:.011,flatDiameter:.027,baseDiameter:.041,depth:.007}});
// Main design from PS/B&R/71050/02 REV 01; user correction 2026-11-29:
// M10 vertical mounting pitch is 75 mm (upper 175 / lower 250 from developed top).
// Keep Lite independently defined.
export const SHOE_PLATE_MAIN=Object.freeze({...SHOE_PLATE_LITE,modelId:'main',productName:'Mekseal 1000',scissorsPerShoe:3,length:3.500,developedHeight:1.200,edgeBend:.025,slotDepth:.025,slotCentres:Array.from({length:10},(_,i)=>.319+i*.318),smallHoleEdge:.100,smallHoleCount:23,smallHoleFromTop:.075,smallHoleBelowBend:.050,scissorStations:[.600,1.750,2.900],topLargeHoleRows:[.175,.250],largeHoleCentres:[.600,1.750,2.900],largeHoleFromTop:.175,bottomLargeHoleFromBottom:.075,bottomLargeHoleEdge:.100,bottomLargeHolePitch:.300,bottomLargeHoleCount:12,endOverlap:.050,sourceDrawing:'PS/B&R/71050/02 REV 01'});
export const SHOE_PLATE=SHOE_PLATE_MAIN;
export function shoePlateConfig(variant='main'){if(variant==='main')return SHOE_PLATE_MAIN;if(variant==='lite')return SHOE_PLATE_LITE;throw new Error('Unknown Shoe Plate variant: '+variant);}
export function shoePlateHoles({variant='main',includeBottomHoles=true}={}){const c=shoePlateConfig(variant),small=Array.from({length:c.smallHoleCount},(_,i)=>({type:'M5',x:c.smallHoleEdge+i*c.smallHolePitch-c.length/2,y:c.developedHeight/2-c.edgeBend-c.smallHoleBelowBend,form:c.m5}));
 if(variant==='lite')return [...small,...c.largeHoleCentres.map(x=>({type:'M10',x:x-c.length/2,y:c.developedHeight/2-c.largeHoleFromTop,form:c.m10}))];
 return [...small,...c.scissorStations.flatMap(x=>c.topLargeHoleRows.map(d=>({type:'M10',role:'scissor mount',x:x-c.length/2,y:c.developedHeight/2-d,form:c.m10}))),...Array.from({length:includeBottomHoles?c.bottomLargeHoleCount:0},(_,i)=>({type:'M10',role:'lower row',x:c.bottomLargeHoleEdge+i*c.bottomLargeHolePitch-c.length/2,y:-c.developedHeight/2+c.bottomLargeHoleFromBottom,form:c.m10}))];
}
export function createShoePlateGeometry({variant='main',installed=false,radius=15-.0005,slotDepth,installedMaxSpan=.060,lapTaper=0,includeBottomHoles=true}={}){
 const c=shoePlateConfig(variant);slotDepth??=c.slotDepth;
 if(!(installedMaxSpan>0&&installedMaxSpan<=.20)||!(lapTaper>=0&&lapTaper<=.003))throw new Error('Invalid installed-shape tessellation or lap taper');
 const vertices=[],t=c.thickness,webHalf=c.developedHeight/2-c.edgeBend,mitre=t*Math.tan(Math.PI/8),holes=shoePlateHoles({variant,includeBottomHoles}),slots=c.slotCentres.map(x=>x-c.length/2),notch=slotDepth-c.edgeBend;
 const tri=(a,b,d)=>vertices.push(...a,...b,...d),quad=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e);};
 function outline(back){const top=webHalf-(back?mitre:0);if(notch<=0)return [[-c.length/2,top],[c.length/2,top],[c.length/2,-top],[-c.length/2,-top]];const points=[[-c.length/2,top]];for(const x of slots)points.push([x-c.slotWidth/2,top],[x-c.slotWidth/2,webHalf-notch],[x+c.slotWidth/2,webHalf-notch],[x+c.slotWidth/2,top]);points.push([c.length/2,top],[c.length/2,-top]);for(const x of slots.slice().reverse())points.push([x+c.slotWidth/2,-top],[x+c.slotWidth/2,-webHalf+notch],[x-c.slotWidth/2,-webHalf+notch],[x-c.slotWidth/2,-top]);points.push([-c.length/2,-top]);return points;}
 function shapeFrom(points){const s=new THREE.Shape();points.forEach(([u,y],i)=>i?s.lineTo(u,y):s.moveTo(u,y));s.closePath();return s;}
 function face(shape,depth,reverse=false){const g=new THREE.ShapeGeometry(shape,32),p=g.attributes.position,index=g.index;for(let i=0;i<index.count;i+=3){const a=[depth,p.getX(index.getX(i)),p.getY(index.getX(i))],b=[depth,p.getX(index.getX(i+1)),p.getY(index.getX(i+1))],d=[depth,p.getX(index.getX(i+2)),p.getY(index.getX(i+2))];const world=v=>[v[0],v[2],v[1]];if(reverse)tri(world(d),world(b),world(a));else tri(world(a),world(b),world(d));}g.dispose();}
 // Planar web faces have real openings for every pressed recess.
 for(const back of [false,true]){const s=shapeFrom(outline(back));for(const h of holes){const path=new THREE.Path();path.absarc(h.x,h.y,h.form.baseDiameter/2+(back?mitre:0),0,Math.PI*2,true);s.holes.push(path);}face(s,back?-t:0,back);}
 const front=outline(false),back=outline(true);for(let i=0;i<front.length;i++){const j=(i+1)%front.length;
  // Web-to-bend joins are internal, not closing walls across the sheet.
  if(Math.abs(front[i][1]-front[j][1])<1e-10&&Math.abs(Math.abs(front[i][1])-webHalf)<1e-10)continue;
  quad([0,front[i][1],front[i][0]],[0,front[j][1],front[j][0]],[-t,back[j][1],back[j][0]],[-t,back[i][1],back[i][0]]);
 }
 if(notch<=0)for(const sign of [1,-1])for(const u of slots)quad([0,sign*webHalf,u-c.slotWidth/2],[0,sign*webHalf,u+c.slotWidth/2],[-t,sign*(webHalf-mitre),u+c.slotWidth/2],[-t,sign*(webHalf-mitre),u-c.slotWidth/2]);
 // Separate bend tabs per edge, separated by 8 mm relief slots. Both edges
 // fold 45 degrees inward. Mitered back corners preserve the sheet gauge.
 const segments=[];let start=-c.length/2;for(const x of slots){segments.push([start,x-c.slotWidth/2]);start=x+c.slotWidth/2;}segments.push([start,c.length/2]);
 const projection=c.edgeBend/Math.sqrt(2);
 for(const sign of [1,-1])for(const [lo,hi] of segments){const f0=[0,sign*webHalf],f1=[-projection,sign*(webHalf+projection)],b0=[-t,sign*(webHalf-mitre)],b1=[-projection-t/Math.sqrt(2),sign*(webHalf+projection-t/Math.sqrt(2))],p=(v,z)=>[v[0],v[1],z];quad(p(f0,lo),p(f1,lo),p(f1,hi),p(f0,hi));quad(p(b0,hi),p(b1,hi),p(b1,lo),p(b0,lo));quad(p(f1,lo),p(b1,lo),p(b1,hi),p(f1,hi));quad(p(f0,lo),p(b0,lo),p(b1,lo),p(f1,lo));quad(p(f0,hi),p(f1,hi),p(b1,hi),p(b0,hi));}
 // Pressed 45-degree recesses, with square throats and full-thickness walls.
 // The 5/7 mm depth is formed displacement, not material machined out of 18 SWG.
 for(const h of holes){const f=h.form,rBase=f.baseDiameter/2,rFlat=f.flatDiameter/2,point=(r,a,depth)=>[depth,h.y+r*Math.sin(a),h.x+r*Math.cos(a)];
  for(let i=0;i<64;i++){const a=i*2*Math.PI/64,b=(i+1)*2*Math.PI/64;quad(point(rBase,a,0),point(rBase,b,0),point(rFlat,b,-f.depth),point(rFlat,a,-f.depth));quad(point(rBase+mitre,b,-t),point(rBase+mitre,a,-t),point(rFlat+mitre,a,-f.depth-t),point(rFlat+mitre,b,-f.depth-t));}
  for(const isBack of [false,true]){const s=new THREE.Shape();s.absarc(h.x,h.y,rFlat+(isBack?mitre:0),0,2*Math.PI,false);const sq=f.square/2,path=new THREE.Path();path.moveTo(h.x-sq,h.y-sq);path.lineTo(h.x-sq,h.y+sq);path.lineTo(h.x+sq,h.y+sq);path.lineTo(h.x+sq,h.y-sq);path.closePath();s.holes.push(path);face(s,-f.depth-(isBack?t:0),isBack);}
  const q=f.square/2,square=[[-q,-q],[-q,q],[q,q],[q,-q]];for(let i=0;i<4;i++){const a=square[i],b=square[(i+1)%4];quad([-f.depth,h.y+a[1],h.x+a[0]],[-f.depth,h.y+b[1],h.x+b[0]],[-f.depth-t,h.y+b[1],h.x+b[0]],[-f.depth-t,h.y+a[1],h.x+a[0]]);}
 }
 // Long straight triangles must be subdivided before installed-shape mapping,
 // otherwise a large planar face would cut across the shell's arc.
 const positions=[];
 function emit(a,b,d){const ps=[a,b,d];let k=0,span=0;for(let i=0;i<3;i++){const n=Math.abs(ps[i][2]-ps[(i+1)%3][2]);if(n>span){span=n;k=i;}}if(installed&&span>installedMaxSpan){const x=ps[k],y=ps[(k+1)%3],z=ps[(k+2)%3],m=x.map((v,i)=>(v+y[i])/2);emit(x,m,z);emit(m,y,z);return;}for(const [x,y,u] of ps){if(installed){const a=u/radius,r=radius+x-lapTaper*(u/c.length+.5);positions.push(r*Math.cos(a)-radius,y,r*Math.sin(a));}else positions.push(x,y,u);}}
 for(let i=0;i<vertices.length;i+=9)emit(vertices.slice(i,i+3),vertices.slice(i+3,i+6),vertices.slice(i+6,i+9));
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();geometry.normalizeNormals();const n=geometry.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5)n.setXYZ(i,1,0,0);
 geometry.userData={partId:'P01',partName:'Shoe Plate',includeBottomHoles,installed,radius,installedMaxSpan,lapTaper,dimensions:{...c,slotDepth},modelId:variant,productName:c.productName,scissorsPerShoe:c.scissorsPerShoe,smallHoles:holes.filter(h=>h.type==='M5').length,largeHoles:holes.filter(h=>h.type==='M10').length,reliefSlots:slots.length*2,manufacturedStraight:true,countersinkType:'Pressed forms with square carriage-bolt throats',reviewNotes:variant==='lite'?['150 mm dimension chain used; 165 mm annotation conflicts','Bend radius not specified; sharp theoretical bend lines']:['Developed blank 3500 × 1200 mm with 25 mm bends; theoretical formed envelope follows these dimensions','Bend radius not specified; sharp theoretical bend lines','75 mm vertical M10 mount pitch per user correction 2026-11-29; upper 175 / lower 250 from developed top']};return geometry;
}
export function createShoePlate(options={}){const c=shoePlateConfig(options.variant),g=new THREE.Group();g.name='P01 — '+c.productName+' Shoe Plate';const plate=new THREE.Mesh(createShoePlateGeometry(options),new THREE.MeshStandardMaterial({color:0xb9bec2,metalness:.72,roughness:.48,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));plate.name='Shoe Plate — SS304 / 18 SWG / formed countersinks';// The isolated thin-sheet review uses surface lighting only. Its 1.2 mm faces
// are much closer than the tank-scale shadow-map resolution and self-shadow
// into diagonal acne bands on the otherwise planar web.
plate.castShadow=false;plate.receiveShadow=false;g.add(plate);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry,25),new THREE.LineBasicMaterial({color:0x46525d,transparent:true,opacity:.65}));edges.name='P01 review edges — bends, relief slots and countersinks';edges.userData.reviewOnly=true;g.add(edges);g.userData={kind:'shoe-plate',partId:'P01',partName:'Shoe Plate',modelId:c.modelId,productName:c.productName,scissorsPerShoe:c.scissorsPerShoe,installed:!!options.installed,dimensions:{...c}};return g;}
