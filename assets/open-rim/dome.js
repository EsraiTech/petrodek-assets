// Exterior visual study, metres. The fixed cap is independent of the floating deck.
export function install(T, tank) {
  const roof = new T.Group();
  roof.name = 'Aluminium dome roof';
  tank.model.add(roof);
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const up = V(0,1,0);
  const metal = (color, shininess=32) =>
    new T.MeshPhongMaterial({color, shininess, specular:0x667888, side:T.DoubleSide});
  const rail=metal(0x798b98), silver=metal(0xb8c7d0), dark=metal(0x364b5a);
  function add(name,g,m,p,parent=roof){
    const o=new T.Mesh(g,m);
    o.name=name;
    o.position.copy(p);
    o.castShadow=o.receiveShadow=true;
    parent.add(o);
    return o;
  }
  function beam(name,a,b,r,m,parent){
    const axis=b.clone().sub(a);
    const o=add(name,new T.CylinderGeometry(r,r,axis.length(),10),m,
      a.clone().lerp(b,.5),parent);
    o.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  const landing=tank.access.getObjectByName('Gaugers platform and top landing');
  if(!tank.ladder.visible || !landing.visible)throw Error('Missing rolling ladder approach');
  const radius=15.1, base=13.02, rise=4.5;
  const sphere=(radius**2+rise**2)/(2*rise);
  const centre=V(0,base+rise-sphere,0);
  function band(name,r,y,h,m){
    add(name,new T.CylinderGeometry(r,r,h,288,1,true),m,V(0,y,0));
  }
  band('Perimeter closure',15.02,12.8,.32,dark);
  band('Aluminium compression ring',15.13,12.98,.16,silver);
  band('Drip edge',15.17,12.91,.038,rail);
  const nodes=[],faces=[],edges=new Map();
  const rings=6, sectors=8;
  for(let k=0;k<=rings;k++){
    const r=radius*k/rings;
    for(let j=0;j<Math.max(1,k*sectors);j++){
      const a=k?2*Math.PI*j/(k*sectors)+.09:0;
      nodes.push(V(r*Math.cos(a),centre.y+Math.sqrt(sphere**2-r**2),r*Math.sin(a)));
    }
  }
  const id=(k,j)=>k?1+sectors*k*(k-1)/2+j%(sectors*k):0;
  function triangle(a,b,c){
    faces.push(a,c,b);
    for(const [i,j] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(i,j)+':'+Math.max(i,j);
      edges.set(key,[i,j]);
    }
  }
  for(let k=1;k<=rings;k++)for(let s=0;s<sectors;s++)for(let j=0;j<k;j++){
    const a=id(k-1,s*(k-1)+j), b=id(k,s*k+j), c=id(k,s*k+j+1);
    triangle(a,b,c);
    if(j<k-1)triangle(a,c,id(k-1,s*(k-1)+j+1));
  }
  if(faces.length!==864 || edges.size!==456)throw Error('Incomplete dome');
  const panels=new T.BufferGeometry().setFromPoints(nodes);
  panels.setIndex(faces);
  const skin=panels.toNonIndexed();
  skin.computeVertexNormals();
  add('Triangular aluminium panels',skin,metal(0x9cabb6,14),V(0,0,0));
  for(const [a,b] of edges.values()){
    beam('Panel batten',nodes[a],nodes[b],.049,rail);
    const lift=i=>nodes[i].clone().lerp(centre,-.0016);
    beam('Batten crown',lift(a),lift(b),.027,silver);
  }
  for(const p of nodes){
    const axis=p.clone().sub(centre).normalize();
    add('Hub cover',new T.CylinderGeometry(.125,.145,.063,16),silver,
      p.clone().addScaledVector(axis,.055)).quaternion.setFromUnitVectors(up,axis);
    if(Math.abs(p.y-base)<.001)
      add('Curb shoe',new T.BoxGeometry(.19,.29,.17),rail,
        V(p.x,12.785,p.z)).rotation.y=-Math.atan2(p.z,p.x);
  }
  // Trim only the fixed roof within the entry enclosure, including its shadow.
  const q=landing.quaternion;
  const planes=[new T.Plane(V(-1,0,0).applyQuaternion(q),10.4),
    ...[-1,1].map(s=>new T.Plane(V(0,0,s).applyQuaternion(q),-1.52))];
  const trimmed=new Map();
  for(const o of roof.children){
    if(!trimmed.has(o.material)){
      const m=o.material.clone();
      Object.assign(m,{clippingPlanes:planes,clipIntersection:true,clipShadows:true});
      trimmed.set(o.material,m);
    }
    o.material=trimmed.get(o.material);
  }
  function group(name,angle){
    const g=new T.Group();
    g.name=name;
    g.rotation.y=-angle;
    roof.add(g);
    return g;
  }
  const entry=group('Rolling ladder access enclosure',-landing.rotation.y);
  const stair=group('Dome crown access',1.87);
  const box=(parent,name,p,w,h,d,m)=>add(name,new T.BoxGeometry(w,h,d),m,p,parent);
  const trim=metal(0x536678), tread=metal(0x83939d);
  // The front opening is centred over the 1.30 m break in the platform rail.
  for(const s of [-1,1]){
    box(entry,'Side flashing',V(12.87,14.02,1.52*s),5.04,2.74,.075,silver);
    box(entry,'Entry cheek',V(15.34,14.02,1.12*s),.09,2.74,.86,silver);
    box(entry,'Jamb',V(15.405,13.83,.70*s),.085,2.22,.08,trim);
    box(entry,'Corner trim',V(15.4,14.02,1.51*s),.08,2.74,.08,rail);
  }
  box(entry,'Entry header',V(15.34,15.14,0),.09,.5,1.44,silver);
  box(entry,'Head trim',V(15.41,14.91,0),.09,.09,1.48,trim);
  box(entry,'Weather hood',V(12.9,15.4,0),5.42,.13,3.33,rail);
  box(entry,'Drip flashing',V(15.6,15.34,0),.04,.13,3.33,silver);

  // Access from the shell walkway, then level treads along the dome profile.
  const walk=tank.access.userData.junctions.walkwayY, foot=13.48, crown=base+rise+.46;
  box(entry,'Rear flashing',V(10.41,15.24,0),.05,.35,3.06,rail);
  // Local x points outward, z follows the tangent. Keep the perimeter walk
  // continuous behind the flight. Cut only the rail at the new side landing.
  const inner=16.35, outer=17.23, topZ=.54, run=.26, count=10;
  const toe=topZ+count*run, stepRise=(foot-walk)/(count+1);
  const near=toe-.14, far=toe+1.24, edge=outer+.12;
  const railR=16.1, deckR=16.15;
  const az=-stair.rotation.y;
  const gate=[near,far].map(z=>az+Math.asin(z/railR));
  const radialX=(r,z)=>Math.sqrt(r*r-z*z);
  let cuts=0;
  for(const o of [...tank.access.children]){
    if(o.name==='Catwalk outer guard post'){
      const a=Math.atan2(o.position.z,o.position.x);
      if(a>gate[0] && a<gate[1])o.visible=false;
    }
    if(o.name!=='Catwalk outer guard rail')continue;
    const {radius,tube,arc}=o.geometry.parameters;
    const lo=o.rotation.z, hi=lo+arc;
    if(lo>=gate[0] || hi<=gate[1])continue;
    o.visible=false;
    for(const [a,b] of [[lo,gate[0]],[gate[1],hi]]){
      const part=o.clone();
      part.geometry=new T.TorusGeometry(radius,tube,8,Math.ceil((b-a)*36),b-a);
      part.rotation.z=a;
      part.visible=true;
      tank.access.add(part);
    }
    cuts++;
  }
  if(cuts!==3)throw Error('Catwalk railing layout changed');
  // A curved inner edge laps the faceted deck by 10 mm below its surface.
  const shape=new T.Shape();
  shape.moveTo(edge,near);
  shape.lineTo(edge,far);
  for(let i=0;i<=24;i++){
    const z=far-(far-near)*i/24;
    shape.lineTo(radialX(deckR-.01,z),z);
  }
  shape.closePath();
  const plate=new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false});
  plate.rotateX(Math.PI/2);
  add('Lower landing flush with catwalk',plate,tread,V(0,walk,0),stair);
  const post=(x,z)=>beam('Landing post',V(x,walk,z),V(x,walk+1.1,z),.034,trim,stair);
  const guard=(a,b)=>{
    for(const h of [.08,.55,1.1])
      beam('Landing guard',V(a[0],walk+h,a[1]),V(b[0],walk+h,b[1]),h===.08?.045:.029,trim,stair);
  };
  for(const z of [near,far]){
    const x=radialX(railR,z);
    post(x,z);
    const shell=radialX(15.04,z);
    box(stair,'Landing bracket pad',V(shell,10.32,z),.10,.31,.21,rail);
    beam('Landing outrigger',V(shell,11.27,z),V(edge,11.27,z),.065,trim,stair);
    beam('Lower landing brace',V(shell,10.32,z),V(edge-.08,11.27,z),.06,trim,stair);
  }
  post(outer,far);
  guard([radialX(railR,far),far],[outer,far]);
  guard([outer,far],[outer,toe]);
  guard([radialX(railR,near),near],[inner,toe]);
  // Seat both sides of the quarter turn on columns outside the walkway.
  box(stair,'Eave landing',V((radius+edge)/2,foot-.055,0),edge-radius,.11,1.08,tread);
  for(const z of [-.48,.48]){
    beam('Eave bearer',V(15.05,foot-.17,z),V(edge,foot-.17,z),.064,trim,stair);
    beam('Outboard column',V(outer,walk-.18,z),V(outer,foot-.17,z),.065,trim,stair);
    beam('Column bearer',V(15.02,walk-.18,z),V(outer,walk-.18,z),.065,trim,stair);
    beam('Column brace',V(15.02,10.05,z),V(outer,walk-.18,z),.06,trim,stair);
  }
  for(let j=0;j<count;j++){
    const z=topZ+(j+.5)*run;
    box(stair,'Approach tread',V((inner+outer)/2,foot-(j+1)*stepRise-.028,z),outer-inner,.056,run-.01,tread);
  }
  for(const x of [inner,outer]){
    if(x-.08<radialX(deckR,toe) || x+.08>edge)throw Error('Unsupported stair shoe');
    box(stair,'Stringer shoe',V(x,walk+.024,toe),.16,.048,.24,trim);
    // Follow the tread pitch, ending on top of each shoe.
    const bottom=V(x,walk+.048,toe), top=V(x,foot-stepRise+.048,topZ);
    const axis=top.clone().sub(bottom);
    const stringer=box(stair,'Approach stringer',top.clone().lerp(bottom,.5),.068,.18,axis.length(),trim);
    stringer.rotation.x=Math.atan2(-axis.y,axis.z);
    for(const h of [.55,1.1])
      beam('Approach handrail',V(x,foot+h,topZ),V(x,walk+h,toe),.03,trim,stair);
    for(const t of [0,.5,1]){
      const z=topZ+t*count*run;
      beam('Approach post',V(x,top.y+t*(bottom.y-top.y),z),V(x,foot+(walk-foot)*t+1.1,z),.03,trim,stair);
    }
  }
  for(const x of [15.54,outer])
    beam('Eave upright',V(x,foot,-.45),V(x,foot+1.1,-.45),.03,trim,stair);
  for(const h of [.55,1.1]){
    beam('Eave guard',V(15.54,foot+h,-.45),V(outer,foot+h,-.45),.03,trim,stair);
    beam('Eave guard',V(outer,foot+h,-.45),V(outer,foot+h,topZ),.03,trim,stair);
    beam('Inner return',V(inner,foot+h,topZ),V(15.54,foot+h,.45),.03,trim,stair);
  }
  const path=[V(15.54,foot,0)];
  for(let i=0;i<=44;i++){
    const x=radius-(radius-1)*i/44;
    path.push(V(x,centre.y+Math.sqrt(sphere**2-x*x)+.46,0));
  }
  path.push(V(0,crown,0));
  for(const [i,p] of path.entries()){
    if(i===path.length-1)continue;
    const next=path[i+1], w=p.x-next.x;
    if(i===0)continue;
    box(stair,'Level grating tread',V(p.x-w/2,p.y-.03,0),w-.019,.06,.88,tread);
    box(stair,'Tread nosing',V(p.x-.022,p.y,0),.032,.025,.90,silver);
  }
  for(const s of [-1,1]){
    const point=(p,h)=>V(p.x,p.y+h,s*.45);
    if(s>0)beam('Turn post',point(path[0],0),point(path[0],1.1),.027,trim,stair);
    for(let i=0;i<path.length;i++){
      const p=path[i];
      if(i>0){
        for(const h of [-.07,.55,1.1])
          beam(h<0?'Stringer':'Guardrail',point(path[i-1],h),point(p,h),h<0?.055:.025,trim,stair);
      }
      if(i%4===1 || i===path.length-1){
        beam('Rail post',point(p,-.07),point(p,1.1),.027,trim,stair);
        beam('Support leg',point(p,-.07),point(p,-.61),.04,rail,stair);
        box(stair,'Support foot',point(p,-.46),.22,.06,.18,trim);
      }
    }
  }
  for(const h of [.55,1.1])beam('Crown end rail',V(0,crown+h,-.45),V(0,crown+h,.45),.026,trim,stair);
}
