import * as THREE from 'three';
import {PART_SPEC} from './part-spec.js';
export {PART_SPEC};
function random(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
// One coherent height field drives orange/black colour, roughness and normals.
function surface(kind){const size=512,rand=random(kind==='foam'?3053000:12003000),field=new Float32Array(size*size),tile=.1,amp=kind==='foam'?.00035:.000025;
 for(let i=0;i<field.length;i++)field[i]=.75+(rand()-.5)*(kind==='foam'?.08:.16);
 if(kind==='foam')for(let k=0;k<1900;k++){const cx=rand()*size,cy=rand()*size,rx=1.3+rand()*4.7,ry=rx*(.65+rand()*.7),depth=.35+rand()*.55;
  for(let yy=Math.floor(cy-ry-1);yy<=cy+ry+1;yy++)for(let xx=Math.floor(cx-rx-1);xx<=cx+rx+1;xx++){const rr=((xx-cx)/rx)**2+((yy-cy)/ry)**2;if(rr>1.2)continue;const i=((yy+size)%size)*size+(xx+size)%size;if(rr<1)field[i]-=depth*(1-rr)**.55;else field[i]+=.035*(1-(rr-1)/.2);}
 }
 const canvases={};for(const key of ['albedo','normal','roughness']){const c=document.createElement('canvas');c.width=c.height=size;canvases[key]=c;}
 const images=Object.fromEntries(Object.entries(canvases).map(([k,c])=>[k,c.getContext('2d').createImageData(size,size)]));
 const at=(x,y)=>field[((y+size)%size)*size+(x+size)%size];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,h=Math.max(0,Math.min(1,field[i])),c=images.albedo.data,n=images.normal.data,r=images.roughness.data,j=i*4;
  const base=kind==='foam'?[244,122,35]:[30,32,33],factor=kind==='foam'?.53+.47*h:.82+.18*h;for(let k=0;k<3;k++)c[j+k]=Math.round(base[k]*factor);c[j+3]=255;
  const nx=-(at(x+1,y)-at(x-1,y))*amp/(2*tile/size),ny=(at(x,y+1)-at(x,y-1))*amp/(2*tile/size),len=Math.hypot(nx,ny,1);n[j]=Math.round((nx/len*.5+.5)*255);n[j+1]=Math.round((ny/len*.5+.5)*255);n[j+2]=Math.round((1/len*.5+.5)*255);n[j+3]=255;
  const rough=Math.round((kind==='foam'?.98-.14*h:.9-.1*h)*255);r[j]=r[j+1]=r[j+2]=rough;r[j+3]=255;
 }
 const maps={};for(const [k,c]of Object.entries(canvases)){c.getContext('2d').putImageData(images[k],0,0);const t=new THREE.CanvasTexture(c);t.name=kind+'-'+k;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(k==='albedo')t.colorSpace=THREE.SRGBColorSpace;maps[k]=t;}
 return {maps,canvases,tile,material:new THREE.MeshStandardMaterial({name:kind==='foam'?'Orange sponge-textured foam':'Black rubber sheet',map:maps.albedo,normalMap:maps.normal,roughnessMap:maps.roughness,metalness:0,roughness:1})};
}
function physicalUV(geo,tile,oct){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,n=g.attributes.normal,uv=[];let cumulative=0;const edges=oct?.map((v,i)=>{const b=oct[(i+1)%8],dx=b[0]-v[0],dy=b[1]-v[1],len=Math.hypot(dx,dy),edge={v,dir:[dx/len,dy/len],normal:[dy/len,-dx/len],offset:cumulative};cumulative+=len;return edge;});
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);let u,v;
  if(oct&&Math.abs(nz)<.5){const e=edges.reduce((a,b)=>b.normal[0]*nx+b.normal[1]*ny>a.normal[0]*nx+a.normal[1]*ny?b:a);u=(e.offset+(x-e.v[0])*e.dir[0]+(y-e.v[1])*e.dir[1])/tile;v=(z+1.5)/tile;}
  else if(oct){u=x/tile;v=y/tile;}else if(Math.abs(ny)>.5){u=x/tile;v=z/tile;}else if(Math.abs(nx)>.5){u=z/tile;v=y/tile;}else{u=x/tile;v=y/tile;}
  uv.push(u,v);
 }g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(g!==geo)geo.dispose();return g;
}
export function createParts(){const r=PART_SPEC.item1,f=PART_SPEC.item3,foamSurface=surface('foam'),rubberSurface=surface('rubber');
 const casingGeo=new THREE.BoxGeometry(r.width/1000,r.thickness/1000,r.length/1000);casingGeo.translate(0,r.thickness/2000,0);
 const casing=new THREE.Mesh(physicalUV(casingGeo,rubberSurface.tile),rubberSurface.material);casing.name='Item 1 — Seal Casing / 1200 x 3000 x 2 mm';casing.userData={item:'1',...r,units:'mm',state:'Flat sheet, not wrapped'};
 const a=f.acrossFlats/2000,d=a*(Math.sqrt(2)-1),vertices=[[a,d],[d,a],[-d,a],[-a,d],[-a,-d],[-d,-a],[d,-a],[a,-d]],shape=new THREE.Shape();shape.moveTo(...vertices[0]);vertices.slice(1).forEach(v=>shape.lineTo(...v));shape.closePath();
 const foamGeo=new THREE.ExtrudeGeometry(shape,{depth:f.length/1000,bevelEnabled:false,steps:1});foamGeo.translate(0,0,-f.length/2000);
 const foam=new THREE.Mesh(physicalUV(foamGeo,foamSurface.tile,vertices),foamSurface.material);foam.name='Item 3 — Octagonal Foam / 305 mm AF x 3000 mm';foam.userData={item:'3',...f,units:'mm',state:'Uncompressed core; porous appearance only'};
 for(const m of [casing,foam]){m.castShadow=m.receiveShadow=true;}
 return {casing,foam,vertices,surfaces:{foam:foamSurface,rubber:rubberSurface},spec:PART_SPEC};
}
