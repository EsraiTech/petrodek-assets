// Flush face indication only: no added bead, root gap or penetration geometry.
// Display stripe width is illustrative; actual run length/side are in CAD metadata.
export function applySquareButtFinish(material){
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vButtPosition;\nvarying vec3 vButtNormal;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvButtPosition=position;vButtNormal=normal;');
  shader.fragmentShader='varying vec3 vButtPosition;\nvarying vec3 vButtNormal;\n'+shader.fragmentShader;
  const mask=`float seamD=min(min(abs(vButtPosition.z-.415),abs(vButtPosition.z+.415)),min(abs(vButtPosition.z-.465),abs(vButtPosition.z+.465)));
float seamAA=max(fwidth(vButtPosition.z),.00002);
float buttMask=(1.-smoothstep(.00025,.00025+seamAA,seamD))*step(-.05,vButtPosition.y)*step(vButtPosition.y,0.)*step(.9,abs(vButtNormal.x))*step(min(abs(vButtPosition.x),abs(vButtPosition.x+.005)),.00001);`;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+mask+'\ndiffuseColor.rgb*=mix(1.,.74,buttMask);');
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.61,buttMask);');
 };
 material.customProgramCacheKey=()=> 'Octacore-square-butt-flush-v05';
 return material;
}
