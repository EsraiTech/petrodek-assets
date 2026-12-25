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
const hero = process.argv.includes("--hero");
if (hero) {
  // Reduce circumferential tessellation for distant views only.
  const path = dir + "/secondary-seal.js";
  fs.writeFileSync(
    path,
    fs.readFileSync(path, "utf8").replace("span>.02", "span>.15"),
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
    if (
      /^(Top seam bolt|Split seam fastener|Hold-down clamp bolt)$/.test(o.name)
    )
      col.setScalar(0.45);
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
        if (x > -9 || z < -4 || z > 11 || y < 5) continue;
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
if (process.argv.includes("--yard")) {
  const { makeYard } = await import("./yard.mjs");
  write(makeYard(T), "yard");
  fs.rmSync(dir, { recursive: true });
  process.exit(0);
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
let sec = createSecondarySeal({ detailSectorHalfAngle: 0.112 });
sec.rotation.y = Math.PI;
sec.position.x = 14.72;
write(sec, process.argv.includes("--sections") ? "fullsec" : "sec", (o) => !/rim angle|rim bolt/i.test(o.name));
if (process.argv.includes("--sections")) {
  fs.rmSync(dir, { recursive: true });
  process.exit(0);
}
let tank = createTank();
tank.setRoofType("ddfr");
tank.setLevel(40);
tank.setPrimarySealVisible(false);
tank.setSubmergedShuntsVisible(false);
console.log(tank.gaugeWell.getWorldPosition(new T.Vector3()));
// Bypass the main mesh size filter for complete fastener sets.
write(tank.model, "seal-detail", sealDetail);
// Export the entire gauge assembly before any name or triangle-size filtering.
const gaugeParts = new Set();
const fasteners = new Map();
tank.gaugePoleSeals.group.traverseVisible((o) => {
  gaugeParts.add(o);
  if (/^(Top seam bolt|Split seam fastener|Hold-down clamp bolt)$/.test(o.name))
    fasteners.set(o.name, (fasteners.get(o.name) || 0) + 1);
});
if (fasteners.size !== 3 || [...fasteners.values()].some((n) => n !== 8))
  throw new Error("Incomplete AST-SF-7027 fastener set");
console.log(fasteners, tank.gaugePoleSeals.cover.userData);
write(tank.gaugePoleSeals.group, "gauge");
write(
  tank.model,
  hero ? "overview" : "tank",
  (o) =>
    !gaugeParts.has(o) &&
    !sealDetail(o) &&
    !(
      /washer|thread|cotter|bolt|fastener|nut|channel|clamp/i.test(o.name) &&
      !/cover|transition|gauge/i.test(o.name)
    ),
);
fs.rmSync(dir, { recursive: true });
