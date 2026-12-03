import * as THREE from 'three';

// User controls washer count and retention. Remaining dimensions are explicit
// review values, not a pin drawing or a manufactured thread specification.
export const JT07_PIN=Object.freeze({diameter:.010,length:.140,headDiameter:.016,
 headThickness:.005,threadStart:.120,threadLength:.020,threadPitch:.0015,
 threadRootRadius:.0041,outerP10Stack:.118,washerThickness:.0025,
 washerID:.0105,washerOD:.030,headWasherCount:2,nutWasherCount:1,
 lockNutHeight:.010,lockNutAcrossFlats:.017,reviewDimensions:true});

function turned(profile){
 const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),96);
 g.rotateX(Math.PI/2); // +Y maps to +Z.
 return g;
}
function shaft(c){
 const vertices=[],tri=(a,b,d)=>vertices.push(...a,...b,...d);
 const ring=(z,i,n)=>{
  const angle=2*Math.PI*i/n,phase=((z-c.threadStart)/c.threadPitch-angle/(2*Math.PI))%1,
   u=(phase+1)%1;
  const f=u<.125?1:u<.4375?1-(u-.125)/.3125:u<.6875?0:(u-.6875)/.3125;
  const blend=THREE.MathUtils.clamp((z-c.threadStart)/c.threadPitch,0,1);
  const r=c.diameter/2-blend*(c.diameter/2-c.threadRootRadius)*(1-f);
  return [r*Math.cos(angle),r*Math.sin(angle),z];
 };
 const zs=[0,c.threadStart,...Array.from({length:320},(_,i)=>c.threadStart+(i+1)*c.threadLength/320)],n=96;
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<n;i++){
  const a=ring(zs[j],i,n),b=ring(zs[j],i+1,n),d=ring(zs[j+1],i+1,n),e=ring(zs[j+1],i,n);
  tri(a,b,d);tri(a,d,e);
 }
 for(const [z,reverse] of [[0,true],[c.length,false]])for(let i=0;i<n;i++){
  const a=ring(z,i,n),b=ring(z,i+1,n);tri([0,0,z],...(reverse?[b,a]:[a,b]));
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
 g.userData={threadStart:c.threadStart,threadLength:c.threadLength,threadPitch:c.threadPitch,reviewThreadForm:true};return g;
}
function nut(c){
 const radius=c.lockNutAcrossFlats/Math.sqrt(3),shape=new THREE.Shape();
 for(let i=0;i<6;i++){const a=i*Math.PI/3;i?shape.lineTo(radius*Math.cos(a),radius*Math.sin(a)):shape.moveTo(radius,0);}shape.closePath();
 const bore=new THREE.Path();bore.absarc(0,0,c.washerID/2,0,2*Math.PI,true);shape.holes.push(bore);
 return new THREE.ExtrudeGeometry(shape,{depth:c.lockNutHeight,bevelEnabled:false,steps:1,curveSegments:48});
}
export function createJT07ThreadedPin(){
 const c=JT07_PIN,g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#8b98a6',metalness:1,roughness:.34});
 g.name='JT07 — Threaded pivot pin / two head washers / lock nut';
 const part=(geo,name,z,role)=>{const o=new THREE.Mesh(geo,m);o.name='JT07 — '+name;o.position.z=z;o.userData={jointId:'JT07',hardwareRole:role};g.add(o);return o;};
 part(turned([[0,-c.headThickness],[c.headDiameter/2,-c.headThickness],[c.headDiameter/2,0],[0,0],[0,-c.headThickness]]),'pin head',0,'pin head');
 part(shaft(c),'smooth bearing seats and threaded end',0,'threaded pivot pin');
 const washer=()=>turned([[c.washerID/2,0],[c.washerOD/2,0],[c.washerOD/2,c.washerThickness],[c.washerID/2,c.washerThickness],[c.washerID/2,0]]);
 for(let i=0;i<2;i++)part(washer(),`head washer ${i+1}`,i*c.washerThickness,'head-side oversized washer');
 const nutWasherZ=2*c.washerThickness+c.outerP10Stack,nutZ=nutWasherZ+c.washerThickness;
 part(washer(),'nut-side washer',nutWasherZ,'nut-side oversized washer');
 part(nut(c),'lock nut — review envelope',nutZ,'lock nut');
 const protrusion=c.length-(nutZ+c.lockNutHeight);
 if(protrusion<2*c.threadPitch)throw new Error('JT07 review pin does not contain lock nut plus two pitches');
 g.userData={kind:'joint-hardware',jointId:'JT07',station:2,detailCategory:'mechanism',type:'threaded-clevis',diameter:c.diameter,length:c.length,
  grip:c.outerP10Stack,washerCount:3,headWasherCount:2,nutWasherCount:1,nutCount:1,cotterCount:0,
  threadStart:c.threadStart,threadLength:c.threadLength,threadPitch:c.threadPitch,
  nutStart:nutZ,nutHeight:c.lockNutHeight,threadProtrusion:protrusion,reviewDimensions:true,
  reviewNotes:['JT07 only: two washers total at head, one at nut end and lock nut, per user clarification.',
   '140 mm length, M10 × 1.5 × 20 mm thread, washer/head/nut envelopes are review dimensions; actual pin fit and nut type pending.',
   'Thread starts beyond both bearing seats and extends through the nut-side P10 hole. No cotter at JT07.',
   'Lock-nut internals are not specified; envelope is not a certified nut type. No new internal spacer added.']};return g;
}
