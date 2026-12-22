import fs from "node:fs";
const src = process.env.TANKLAB || "/workspace/github/tanklab/dist",
  dir = fs.mkdtempSync("/tmp/hero-");
fs.writeFileSync(dir + "/package.json", '{"type":"module"}');
for (let sub of ["", "/octacore", "/vendor"]) {
  if (sub) fs.mkdirSync(dir + sub);
  for (let file of fs.readdirSync(src + sub).filter((f) => f.endsWith(".js")))
    fs.writeFileSync(
      dir + sub + "/" + file,
      fs
        .readFileSync(src + sub + "/" + file, "utf8")
        .replaceAll(
          "from 'three'",
          "from '" + dir + "/vendor/three.module.js'",
        ),
    );
}
const T = await import(dir + "/vendor/three.module.js"),
  { createTank } = await import(dir + "/tank-model.js"),
  { createRoofLeg } = await import(dir + "/roof-leg.js"),
  { createSubmergedShunt } = await import(dir + "/submerged-shunt.js"),
  { createSecondarySeal } = await import(dir + "/secondary-seal.js");
function sealDetail(o) {
  return /^(JT02|M6 wiper bolt|Mettaflex bolting channels)/.test(o.name);
}
function write(root, name, accept = () => true) {
  root.updateMatrixWorld(true);
  let file = fs.openSync(name + ".bin", "w"),
    count = 0;
  root.traverseVisible((o) => {
    if (!o.isMesh || !accept(o)) return;
    let m = new T.Matrix4(),
      v = new T.Vector3(),
      n = new T.Vector3(),
      g = o.geometry,
      p = g.attributes.position,
      N = g.attributes.normal,
      I = g.index,
      l = I ? I.count : p.count,
      buf = new Float32Array(l * 9),
      col = (o.material.color || new T.Color(0.4, 0.4, 0.4))
        .clone()
        .convertLinearToSRGB();
    // Separate bright fasteners from the satin steel in the review lighting.
    if (sealDetail(o) && o.userData.hardwareRole)
      col.setScalar(o.userData.hardwareRole.includes("washer") ? 0.48 : 0.98);
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(i, m);
        m.premultiply(o.matrixWorld);
      } else m.copy(o.matrixWorld);
      if (name === "seal-detail") {
        if (!g.boundingSphere) g.computeBoundingSphere();
        const { x, y, z } = v.copy(g.boundingSphere.center).applyMatrix4(m);
        if (x > -11 || z < -2 || z > 6 || y < 8.4) continue;
      }
      let nm = new T.Matrix3().getNormalMatrix(m);
      for (let j = 0; j < l; j++) {
        let k = I ? I.getX(j) : j;
        v.fromBufferAttribute(p, k)
          .applyMatrix4(m)
          .toArray(buf, j * 9);
        if (N)
          n.fromBufferAttribute(N, k)
            .applyNormalMatrix(nm)
            .toArray(buf, j * 9 + 3);
        col.toArray(buf, j * 9 + 6);
      }
      fs.writeSync(file, buf);
      count += l / 3;
    }
  });
  fs.closeSync(file);
  console.log(name, count);
}
let legs = new T.Group();
for (let [i, id] of ["7001", "7006", "7011"].entries()) {
  let l = createRoofLeg({ sealFitting: "AST-SF-" + id });
  l.position.x = (i - 1) * 0.49;
  legs.add(l);
  console.log(new T.Box3().setFromObject(l));
}
write(legs, "legs");
let u = createSubmergedShunt().group;
u.rotation.y = Math.PI;
u.position.set(0.15, -1.05944, 0);
write(u, "shunt");
let sec = createSecondarySeal({ detailSectorHalfAngle: 0.098 });
sec.rotation.y = Math.PI;
sec.position.x = 14.72;
write(sec, "sec", (o) => !/rim angle|rim bolt/i.test(o.name));
let tank = createTank();
tank.setRoofType("ddfr");
tank.setLevel(68);
tank.setPrimarySealVisible(false);
tank.setSubmergedShuntsVisible(false);
console.log(tank.gaugeWell.getWorldPosition(new T.Vector3()));
// Bypass the main mesh size filter for complete fastener sets.
write(tank.model, "seal-detail", sealDetail);
write(
  tank.model,
  "tank",
  (o) =>
    !sealDetail(o) && !(
      /washer|thread|cotter|bolt|fastener|nut|channel|clamp/i.test(o.name) &&
      !/cover|transition|gauge/i.test(o.name)
    ),
);
fs.rmSync(dir, { recursive: true });
