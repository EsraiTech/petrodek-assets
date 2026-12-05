import * as THREE from 'three';
import {OrbitControls} from '../../ddfr-rim-section/vendor/OrbitControls.js';
import {GLTFExporter} from '../../ddfr-rim-section/vendor/GLTFExporter.js';
import {HOLD_DOWN_SOLIDS} from '../hold-down-solids.js?v=09';
import {ASSEMBLY_SOLIDS} from './assembly-solids.js?v=03';
import {createParts} from '../material-parts/parts.js';
const group=new THREE.Group();group.name='Petrodek LMS-1000 Octacore — First Assembly';group.userData={units:'metres',stage:'Wrapped casing with 305 mm AF foam; both edges clamped to 2C with 3 and 5 mm flats'};
const zinc=new THREE.MeshStandardMaterial({name:'Hot dip galvanised steel',color:'#a5afb5',metalness:.82,roughness:.39}),weld=new THREE.MeshStandardMaterial({name:'Galvanised weld finish',color:'#82949e',metalness:.82,roughness:.56}),surfaces=createParts(),rubber=surfaces.casing.material,foamMaterial=surfaces.foam.material;
const parts=[];let datum;

function mesh(p,hold=false){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.positions,3));g.setIndex(p.indices);const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();g=flat;
 if(p.kind==='rubber'){const uv=[],pos=g.attributes.position;for(let i=0;i<pos.count;i++)uv.push(pos.getZ(i)/.1,pos.getY(i)/.1);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}
 if(p.kind==='foam'){const uv=[],pos=g.attributes.position,n=g.attributes.normal;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);uv.push(Math.abs(n.getZ(i))>.5?x/.1:z/.1,Math.abs(n.getX(i))>.5||Math.abs(n.getZ(i))>.5?y/.1:x/.1);}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}
 if(p.kind==='thread')g=threadGeometry(p.meta.xBoundsMM,p.meta.joint);
 const m=new THREE.Mesh(g,p.kind==='rubber'?rubber:p.kind==='foam'?foamMaterial:hold&&p.item==='W'?weld:zinc);m.name=p.name;m.userData={...p.meta,item:p.item||p.meta?.item,role:hold?'Hold Down Bar':p.kind,kind:hold?'hold':p.kind};m.userData.basePosition=m.position.toArray();group.add(m);parts.push(m);return m;}
function threadGeometry(bounds,joint){const station={ 'LMS-1000-JT23':-.22,'LMS-1000-JT24':0,'LMS-1000-JT25':.22}[joint],N=360,M=64,pos=[],idx=[],start=bounds[0]/1000,end=bounds[1]/1000;for(let i=0;i<=N;i++){const x=start+(end-start)*i/N;for(let j=0;j<M;j++){const a=2*Math.PI*j/M,phase=((x-start)/.0015-a/(2*Math.PI)+100)%1,tri=1-Math.abs(phase-.5)*2,rad=.00408+.00092*tri;pos.push(x,-.354+rad*Math.cos(a),station+rad*Math.sin(a));}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;idx.push(a,b,c,b,d,c);}for(const[i,flip]of [[0,true],[N,false]]){const c=pos.length/3;pos.push(start+(end-start)*i/N,-.354,station);for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;if(flip)idx.push(c,b,a);else idx.push(c,a,b);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
for(const p of HOLD_DOWN_SOLIDS)mesh(p,true);for(const p of ASSEMBLY_SOLIDS)mesh(p);const foam=parts.find(m=>m.userData.kind==='foam');datum={holeRowY:-.354,barBottomY:-.637,foamHeight:.305,foamTopY:foam.userData.centreMM[1]/1000+.1525,foamBottomY:foam.userData.centreMM[1]/1000-.1525,foamX:foam.userData.centreMM[0]/1000};
const scene=new THREE.Scene();scene.background=new THREE.Color('#e4e9e4');scene.add(group,new THREE.HemisphereLight('#eff6fc','#687564',1.2));const key=new THREE.DirectionalLight('#fff7ed',3.2);key.position.set(-2,4,5);scene.add(key);
const host=document.getElementById('viewer'),renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;host.appendChild(renderer.domElement);
const studio=new THREE.Scene();studio.background=new THREE.Color('#9da7a4');for(const[x,y,z,w,h,k]of [[-3,3,3,3,5,2.8],[3,1,-1,2,4,1.6],[0,4,0,4,3,2]]){const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(k)}));card.position.set(x,y,z);card.lookAt(0,0,0);studio.add(card);}const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(studio,.05).texture;scene.environmentIntensity=.45;pm.dispose();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.001,20),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minZoom=.2;controls.maxZoom=40;
const ns='http://www.w3.org/2000/svg',overlay=document.createElementNS(ns,'svg');Object.assign(overlay.style,{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'});host.appendChild(overlay);
let mode='back',span=2.2,dimensions=true;
function resize(){const{width:w,height:h}=host.getBoundingClientRect(),s=Math.max(span,(mode==='joint'||mode==='stack'?.18:mode==='exploded'?1.6:mode==='section'?.9:3.5)/(w/h));camera.left=-s*w/h/2;camera.right=s*w/h/2;camera.top=s/2;camera.bottom=-s/2;camera.updateProjectionMatrix();renderer.setSize(w,h);}
function frame(next='back'){mode=next;for(const m of parts){m.visible=true;m.position.set(0,0,0);}span=2.2;camera.zoom=1;let target=new THREE.Vector3(-.1,-.39,0),offset=new THREE.Vector3(4,1,3);
 if(mode==='front')offset.set(-4,.5,2.4);
 if(mode==='section'){span=1.02;target.set(-.14,-.32,1.5);offset.set(0,0,4);}
 if(mode==='joint'){span=.22;target.set(0,-.354,0);offset.set(4,.8,2.2);}
 if(mode==='stack'){span=.14;target.set(-.01,-.354,0);offset.set(0,0,4);for(const m of parts){if(m.userData.kind==='hold'&&!m.name.startsWith('2C'))m.visible=false;if(m.userData.joint&&m.userData.joint!=='LMS-1000-JT24')m.visible=false;}}
 if(mode==='exploded'){span=1.05;target.set(.03,-.354,0);offset.set(4,1,3);for(const m of parts){const k=m.userData.kind,meta=m.userData;if(k==='rubber')m.position.x=.04;if(m.name.startsWith('Bolting Flat'))m.position.x=m.name.includes('5 mm')?-.09:.09;if(k==='foam')m.position.z=.4;if(meta.part==='boltHead'||meta.part==='boltShank'||meta.part==='washer'&&meta.side==='Head')m.position.x=.16;if(meta.part==='nut'||meta.part==='washer'&&meta.side==='Nut')m.position.x=-.06;}}
 controls.target.copy(target);camera.position.copy(target).add(offset);camera.lookAt(target);controls.update();document.getElementById('current').textContent={back:'Back · Bolt Heads & Bolting Flat',front:'Front · Hold Down Bar & Nuts',joint:'JT24 · Central Bolt Detail',stack:'JT24 · Side View of Stack',exploded:'Exploded Review View',section:'End Section · Foam & Casing Loop'}[mode];resize();render();}
function annotations(){const{width:w,height:h}=host.getBoundingClientRect();overlay.setAttribute('viewBox',`0 0 ${w} ${h}`);overlay.setAttribute('width',w);overlay.setAttribute('height',h);overlay.replaceChildren();if(!dimensions)return;const fs=Math.max(12,Math.min(19,w/65));
 const el=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;overlay.appendChild(e);return e;};
 el('defs',{}).innerHTML='<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#344c40"/></marker>';
 const text=(x,y,t,anchor='middle',size=fs)=>el('text',{x,y,fill:'#233e30','font-family':'Arial,sans-serif','font-size':size,'font-weight':600,'text-anchor':anchor,'paint-order':'stroke',stroke:'#e4e9e4','stroke-width':3,'stroke-linejoin':'round'},t);
 const proj=p=>{const q=p.clone().project(camera);return[(q.x+1)*w/2,(1-q.y)*h/2];};
 text(w*.035,h*.05,'PETRODEK LMS-1000 OCTACORE','start',fs*1.14);text(w*.035,h*.05+fs*1.6,mode==='exploded'?'First Assembly · Exploded Review':'Octacore Assembly · Foam Block Wrapped in Seal Casing','start');
 function call(label,point,u,v){const P=proj(new THREE.Vector3(...point)),x=w*u,y=h*v;el('line',{x1:x,y1:y+7,x2:P[0],y2:P[1],stroke:'#566b5b','stroke-width':1.3,'marker-end':'url(#arrow)'});text(x,y,label);}
 if(mode==='back'||mode==='front'){
 call('Item 2 · Hold Down Bar',[0,-.18,-.44],.22,.21);call('Item 1 · Wrapped Rubber Casing',[-.31,-.55,.7],.26,.78);call('3 mm Bolting Flat · 650 × 40',[.005,-.354,0],.70,.32);
 call('Both Casing Edges at 2C Top',[0,-.329,-.65],.22,.47);call('Item 3 · Orange Foam · 305 mm AF',[-.165,-.4845,1.5],.74,.80);text(w/2,h*.94,'Three M10 × 45 Fully Threaded Bolts · Two Washers and One Nut Per Bolt');
 }else if(mode==='section'){
 const z=1.5;
 function dim(a,b,offset,label){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),u=proj(A),v=proj(B),aa=proj(A.clone().add(new THREE.Vector3(...offset))),bb=proj(B.clone().add(new THREE.Vector3(...offset)));for(const[p,q]of[[u,aa],[v,bb]])el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#627568','stroke-width':1});el('line',{x1:aa[0],y1:aa[1],x2:bb[0],y2:bb[1],stroke:'#344c40','stroke-width':1.5,'marker-start':'url(#arrow)','marker-end':'url(#arrow)'});const x=(aa[0]+bb[0])/2,y=(aa[1]+bb[1])/2;const t=text(x-8,y,label);t.setAttribute('transform',`rotate(-90 ${x} ${y})`);}
 dim([0,datum.holeRowY,z],[0,datum.barBottomY,z],[.085,0,0],'283 mm · Hole Centre to Bar Bottom');
 dim([datum.foamX-.1525,datum.foamTopY,z],[datum.foamX-.1525,datum.foamBottomY,z],[-.055,0,0],'305 mm · Uncompressed Foam Height');
 call('Item 3 · Octagonal Foam',[datum.foamX,-.4845,z],.30,.87);call('2C Hole Centreline',[0,datum.holeRowY,z],.78,.38);call('Bar Bottom / Foam Bottom Review Datum',[0,datum.barBottomY,z],.78,.86);text(w/2,h*.95,'Casing: 1,200 mm Developed Width · Foam: 305 mm AF × 3,000 mm');
 }else if(mode==='stack'){
 call('Head · Casing / Flat Side',[.012,-.354,0],.76,.23);call('Washer · Flat · Casing · 2C',[0,-.362,0],.68,.64);call('Nut + Washer · Shell Side',[-.018,-.354,0],.25,.24);call('45 mm Under-Head Length',[-.035,-.354,0],.19,.76);
 text(w/2,h*.94,'Head → Washer → 3 mm Flat → Casing → 2C → Return Casing → 5 mm Flat → Washer → Nut');
 }else if(mode==='joint'){
 call('M10 Hex Head',[.012,-.354,0],.72,.23);call('Head-Side Washer',[.006,-.362,0],.24,.27);call('650 × 40 × 3 mm Flat',[.005,-.372,.035],.70,.72);call('Item 1 · Rubber Casing',[.002,-.394,-.04],.24,.82);text(w/2,h*.94,'JT24 · 2C / Casing / 3 mm Bolting Flat');
 }else {text(w/2,h*.91,'3 mm Flat · First Casing Edge · 2C · Returned Casing Edge · 5 mm Flat');text(w/2,h*.95,'Exploded Spacing for Inspection Only');}
}
function render(){scene.updateMatrixWorld(true);renderer.render(scene,camera);annotations();}controls.addEventListener('change',render);new ResizeObserver(()=>{resize();render();}).observe(host);
for(const id of ['back','front','section','joint','stack','exploded'])document.getElementById(id).onclick=()=>frame(id);document.getElementById('dimensions').onchange=e=>{dimensions=e.target.checked;render();};
async function png(){render();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const ctx=c.getContext('2d');ctx.drawImage(renderer.domElement,0,0);const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(overlay)],{type:'image/svg+xml'}));const img=new Image();img.src=url;await img.decode();ctx.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/png');}
async function glb(){return new GLTFExporter().parseAsync(group,{binary:true});}function download(v,name){const a=document.createElement('a');a.href=typeof v==='string'?v:URL.createObjectURL(v);a.download=name;a.click();}
document.getElementById('save').onclick=async()=>download(await png(),'Octacore-First-Assembly.png');document.getElementById('glb').onclick=async()=>download(new Blob([await glb()],{type:'model/gltf-binary'}),'Octacore-First-Assembly.glb');
window.octacoreAssembly={datum,parts,group,scene,renderer,camera,controls,frame,render,png,glb};frame();window.octacoreAssemblyReady=true;
