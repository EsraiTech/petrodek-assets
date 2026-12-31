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
  // Replace the through-shell landing by an exterior landing on the same approach.
  const original=tank.access.getObjectByName('Gaugers platform and top landing');
  const landing=new T.Group();
  landing.name='Dome exterior access landing';
  landing.rotation.copy(original.rotation);
  tank.access.add(landing);
  original.visible=false;
  tank.ladder.visible=false;
  tank.access.children.filter(o=>/Ladder hinge trunnion|Rolling ladder wheel/.test(o.name))
    .forEach(o=>o.visible=false);
  for(const o of original.children){
    if(/Landing support bracket|external shell attachment pad|Outer platform/.test(o.name))
      landing.add(o.clone());
  }
  add('Landing deck',new T.BoxGeometry(1.76,.09,2.8),rail,V(15.92,12.675,0),landing);
  for(const z of [-1.4,1.4]){
    for(const x of [15.32,16.3,16.8])
      beam('Landing post',V(x,12.72,z),V(x,13.82,z),.035,rail,landing);
    for(const y of [13.27,13.82]){
      beam('Outer return',V(16.3,y,z),V(16.8,y,z),.03,rail,landing);
    }
  }
  for(const y of [13.27,13.82])
    beam('Inner guardrail',V(15.32,y,-1.4),V(15.32,y,1.4),.03,rail,landing);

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
}
