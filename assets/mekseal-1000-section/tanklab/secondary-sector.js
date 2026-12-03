import * as THREE from 'three';
// Bake an actual geometric sector for GLB exports as well as the renderer.
export function secondarySector(source,halfAngle){
 source.updateMatrixWorld(true);const out=new THREE.Group(),tan=Math.tan(halfAngle);
 function clip(points,sign){const next=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],da=tan*a.x+sign*a.z,db=tan*b.x+sign*b.z,inside=da>=-1e-9;if(inside)next.push(a);if(inside!==(db>=-1e-9))next.push(a.clone().lerp(b,da/(da-db)));}return next;}
 function geometry(g,M){const p=g.attributes.position,I=g.index,v=[];for(let i=0;i<(I?I.count:p.count);i+=3){let poly=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,I?I.getX(i+j):i+j).applyMatrix4(M));poly=clip(clip(poly,1),-1);for(let j=1;j<poly.length-1;j++)if(poly[j].clone().sub(poly[0]).cross(poly[j+1].clone().sub(poly[0])).lengthSq()>1e-22)v.push(...poly[0].toArray(),...poly[j].toArray(),...poly[j+1].toArray());}if(!v.length)return null;const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(v,3));out.computeVertexNormals();return out;}
 for(const child of source.children){
  if(child.userData.kind==='joint-hardware'){const clone=child.clone(true);clone.traverse(o=>{if(o.geometry)o.geometry=o.geometry.clone();if(o.material)o.material=o.material.clone();});out.add(clone);continue;}
  if(!child.isMesh)continue;const matrices=[];if(child.isInstancedMesh){const B=child.geometry.boundingSphere??(child.geometry.computeBoundingSphere(),child.geometry.boundingSphere);for(let i=0;i<child.count;i++){const M=new THREE.Matrix4();child.getMatrixAt(i,M);M.premultiply(child.matrixWorld);const c=B.center.clone().applyMatrix4(M),margin=Math.asin(Math.min(1,B.radius/Math.max(.001,Math.hypot(c.x,c.z))));if(Math.abs(Math.atan2(c.z,c.x))<=halfAngle+margin)matrices.push(M);}}else matrices.push(child.matrixWorld);
  for(const M of matrices){const geo=geometry(child.geometry,M);if(geo){const mesh=new THREE.Mesh(geo,child.material.clone());mesh.name=child.name;mesh.userData={...child.userData};out.add(mesh);}}
 }
 out.name='Combined secondary seal sector';out.userData={...source.userData,detailSectorHalfAngle:halfAngle};return out;
}
