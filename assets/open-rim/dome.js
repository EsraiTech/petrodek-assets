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
  const walk=11.45, foot=13.48, crown=base+rise+.46;
  box(entry,'Rear flashing',V(10.41,15.24,0),.05,.35,3.06,rail);
  // Tangential stair over the perimeter walk, with a quarter-turn onto the dome.
  box(stair,'Eave landing',V(15.71,foot-.055,0),1.22,.11,1.08,tread);
  for(const z of [-.48,.48]){
    beam('Eave landing brace',V(15.05,12,z),V(16.25,foot-.11,z),.047,trim,stair);
    beam('Eave landing bearer',V(15.05,foot-.11,z),V(16.25,foot-.11,z),.045,trim,stair);
  }
  for(let j=0;j<10;j++){
    const z=.54+(j+.5)*.26;
    box(stair,'Approach tread',V(15.71,foot-(j+1)*(foot-walk)/11-.028,z),.88,.056,.25,tread);
  }
  for(const x of [15.27,16.15]){
    for(const h of [-.1,.54,1.05])
      beam(h<0?'Approach stringer':'Approach handrail',V(x,foot+h,.54),V(x,walk+h,3.14),h<0?.056:.03,trim,stair);
    for(const t of [0,.5,1])
      beam('Approach post',V(x,foot+(walk-foot)*t-.1,.54+t*2.6),
        V(x,foot+(walk-foot)*t+1.05,.54+t*2.6),.028,trim,stair);
  }
  for(const x of [15.54,16.15])
    beam('Eave upright',V(x,foot,-.45),V(x,foot+1.05,-.45),.03,trim,stair);
  for(const h of [.54,1.05]){
    beam('Eave guard',V(15.54,foot+h,-.45),V(16.15,foot+h,-.45),.03,trim,stair);
    beam('Eave guard',V(16.15,foot+h,-.45),V(16.15,foot+h,.54),.03,trim,stair);
    beam('Inner return',V(15.27,foot+h,.54),V(15.54,foot+h,.45),.03,trim,stair);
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
    if(s>0)beam('Turn post',point(path[0],0),point(path[0],1.05),.027,trim,stair);
    for(let i=0;i<path.length;i++){
      const p=path[i];
      if(i>0){
        for(const h of [-.07,.54,1.05])
          beam(h<0?'Stringer':'Guardrail',point(path[i-1],h),point(p,h),h<0?.055:.025,trim,stair);
      }
      if(i%4===1 || i===path.length-1){
        beam('Rail post',point(p,-.07),point(p,1.05),.027,trim,stair);
        beam('Support leg',point(p,-.07),point(p,-.61),.04,rail,stair);
        box(stair,'Support foot',point(p,-.46),.22,.06,.18,trim);
      }
    }
  }
  for(const h of [.54,1.05])beam('Crown end rail',V(0,crown+h,-.45),V(0,crown+h,.45),.026,trim,stair);
}
