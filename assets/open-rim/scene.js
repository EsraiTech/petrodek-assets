async ({scale,sdfr,upright,dome}) => {
  const T=await import('three'), {createTank}=await import('/tank-model.js');
  const tank=createTank();
  const type=sdfr?'sdfr':'ddfr';
  tank.setRoofType(type);
  tank.setLevel(76);
  tank.setPrimarySealVisible(false);
  tank.setSecondarySealVisible(false);
  tank.setSubmergedShuntsVisible(false);
  if(sdfr){
    tank.setRoofLegFitting('none');
    tank.gaugePoleSeals.setVisible(false);
    if(!tank.singleDeck.visible || tank.doubleDeck.visible || tank.gaugePoleSeals.group.visible || tank.roof.userData.legFitting!=='none')
      throw Error('Unexpected single-deck configuration');
  }
  const scene=new T.Scene();
  scene.add(tank.model);
  const secondary=tank.secondarySeals[type];
  const angle=secondary.children.filter(o=>/^(Inward rim angle|Rim angle 50)/.test(o.name));
  if(angle.length!==2 || secondary.visible || tank.primarySeals[type].visible)throw Error('Unexpected seal geometry');
  for(const part of angle) (sdfr?tank.singleDeck:tank.doubleDeck).attach(part);
  const palette=new Map([[0xc9cec3,0xc3ced3],[0x94a08f,0x8798a2],[0x849385,0xabbbc2],[0x647669,0x697c88],[0xb7c0b2,0xd2dade],[0xc4ccba,0x536374]]);
  tank.model.traverseVisible(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    if(m.color && palette.has(m.color.getHex()))m.color.setHex(palette.get(m.color.getHex()));
    o.castShadow=o.receiveShadow=true;
  });
  if(dome) (await import('/dome.js')).install(T, tank);
  const floor=new T.Mesh(new T.PlaneGeometry(upright?800:400,upright?800:400),new T.MeshStandardMaterial({color:0x203645}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.01;
  floor.receiveShadow=true;
  scene.add(floor);
  const product=new T.Mesh(new T.CircleGeometry(15,768),new T.MeshBasicMaterial({color:0x06212b}));
  product.position.y=tank.roof.position.y-.11;
  product.rotation.x=-Math.PI/2;
  scene.add(product);
  const light=new T.DirectionalLight(0xfff4e4,2.8);
  light.position.set(-25,36,-14);
  if(upright){
    light.position.set(-38,32,7);
    light.intensity=3.65;
    floor.material.onBeforeCompile = shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 ground = (vec4(-vViewPosition, 1.) * viewMatrix).xyz;
        float dist = length(vViewPosition);
        float wash = smoothstep(25.,135.,dist);
        outgoingLight *= .38+.5*wash;
        outgoingLight *= .4+.6*smoothstep(15.5,19.,length(ground.xz + cameraPosition.xz));
        #include <opaque_fragment>
      `);
    };
  }
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-23,right:23,bottom:-23,top:23,near:1,far:85});
  light.shadow.mapSize.set(4096,4096);
  light.shadow.normalBias=.012;
  light.shadow.bias=-.000035;
  scene.add(light,new T.HemisphereLight(0xd1e9ff,0x8fa6bb,1.96));
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  r.localClippingEnabled=dome;
  r.shadowMap.enabled=true;
  r.shadowMap.type=T.PCFSoftShadowMap;
  r.shadowMap.autoUpdate=false;
  r.shadowMap.needsUpdate=true;
  window.capture=i=>{
    const [aspect,h,eye,target,up]=[
      [1,37,[0,58,0],[0,10,0],[.6,0,-.8]],
      [1.77777778,39,[-3.2,80,22.2],[-11.2,7,6.2],[0,1,0]],
      [1.6,6.8,[0,38,12.6],[0,10,13.95],[.56,0,.83]],
      dome ? [2.5,24,[-51,17,46],[-7,8.55,-6.9],[0,1,0]] :
      [2.5,23.2,[-34.8,15.7,55],[-8.6,6.85,-3.8],[0,1,0]],
      [1.6,5.3,[-32,19,7],[-14.95,13.47,2.12],[0,1,0]],
      [1.6,13,[-21,23,36],[-2.8,15.4,8.6],[0,1,0]],
      [1.6,5.65,[-18,20.45,26],[-6.75,13,15.15],[0,1,0]],
      [1.6,5.3,[-3,29,19],[-6.75,12.55,15.15],[0,1,0]]
    ][i];
    const c=new T.OrthographicCamera(-h*aspect/2,h*aspect/2,h/2,-h/2,.1,upright?420:200);
    c.position.set(...eye);
    c.up.set(...up);

    c.lookAt(...target);
    r.setSize(scale,Math.round(scale/aspect));
    r.render(scene,c);
    console.log(r.info.render.triangles);
    return r.domElement.toDataURL();
  };
}
