import * as THREE from 'three';
// Deterministic satin grain: colour, roughness and micro-height describe the
// same directional brushed surface. No plate dimensions are displaced.
export function createSteelFinish(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;const ctx=canvas.getContext('2d'),im=ctx.createImageData(1024,128);let seed=47219;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const grain=Array.from({length:1024},()=>random());
 for(let y=0;y<128;y++)for(let x=0;x<1024;x++){const stripe=grain[x]*.42+grain[(x+1)%1024]*.23+grain[(x+1023)%1024]*.23+random()*.12;const value=Math.round(210+12*stripe+3*Math.sin(x*.048)+2*Math.sin(x*.013));const i=(y*1024+x)*4;im.data[i]=value;im.data[i+1]=value;im.data[i+2]=value;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const colour=new THREE.CanvasTexture(canvas);colour.wrapS=colour.wrapT=THREE.RepeatWrapping;colour.colorSpace=THREE.SRGBColorSpace;colour.anisotropy=8;
 const roughness=colour.clone();roughness.colorSpace=THREE.NoColorSpace;roughness.needsUpdate=true;
 return new THREE.MeshStandardMaterial({name:'Mekseal — brushed stainless steel',color:'#8b98a6',metalness:1,roughness:.34,map:colour,roughnessMap:roughness,bumpMap:roughness,bumpScale:.000008,envMapIntensity:1,side:THREE.DoubleSide});
}
export function addSteelUV(g,id){
 const p=g.attributes.position,n=g.attributes.normal,uv=[];
 for(let i=0;i<p.count;i+=3){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));for(let k=0;k<3;k++){const j=i+k,x=p.getX(j),y=p.getY(j),z=p.getZ(j);if(id==='P14')uv.push(y*4,z*2);else if(ax>=ay&&ax>=az)uv.push(z*2,y*2);else if(az>=ay)uv.push(x*2,y*2);else uv.push(z*2,x*2);}}
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
}
