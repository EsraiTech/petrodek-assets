import * as T from "three";
import { OrbitControls } from "controls";
import { GLTFExporter } from "exporter";
import { createWorker } from "bot";
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
const { root, head, eyes } = createWorker();
scene.add(root);
const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
const canvas = renderer.domElement;
document.querySelector("main").append(canvas);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.minZoom = 0.62;
controls.maxZoom = 4;
function reset() {
  camera.position.set(-2.1, 1.65, 7);
  camera.zoom = 1;
  controls.target.set(0, 0.773, 0);
  controls.update();
  camera.updateProjectionMatrix();
}
reset();
function resize() {
  const w = canvas.parentNode.clientWidth,
    h = canvas.parentNode.clientHeight,
    aspect = w / h;
  const half = Math.max(0.866, 0.659 / aspect);
  Object.assign(camera, {
    left: -half * aspect,
    right: half * aspect,
    top: half,
    bottom: -half,
  });
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h);
}
resize();
window.addEventListener("resize", () => {
  resize();
  draw();
});
const env = document.createElement("canvas");
env.width = 512;
env.height = 256;
const ctx = env.getContext("2d"),
  grad = ctx.createLinearGradient(0, 0, 0, 256);
for (let [t, c] of [
  [0, "white"],
  [0.42, "#adc4ea"],
  [0.51, "#344560"],
  [0.55, "#9bb5d7"],
  [0.8, "#344259"],
  [1, "#8a9bc0"],
])
  grad.addColorStop(t, c);
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 512, 256);
ctx.fillStyle = "white";
for (let x of [30, 110, 320, 410]) ctx.fillRect(x, 53, 35, 105);
scene.environment = new T.CanvasTexture(env);
scene.environment.colorSpace = T.SRGBColorSpace;
scene.environment.mapping = T.EquirectangularReflectionMapping;
scene.environmentIntensity = 1.1;
function light(x, y, z, col, power) {
  const a = new T.DirectionalLight(col, power);
  a.position.set(x, y, z);
  scene.add(a);
}
light(-4, 6, 4, 0xfff2da, 2.15);
light(5, 2, 4, 0xc5dcff, 1.32);
light(2, 3, -4, 0xafdfff, 3);
scene.add(new T.HemisphereLight(0xf4f9ff, 0xb1ccff, 0.64));
function draw() {
  renderer.render(scene, camera);
}
controls.addEventListener("change", draw);
const spin = document.querySelector("#spin");
let turn = false;
function setSpin(value) {
  turn = value;
  spin.textContent = turn ? "Pause" : "Rotate";
  spin.setAttribute("aria-pressed", turn);
}
spin.onclick = () => setSpin(!turn);
controls.addEventListener("start", () => setSpin(false));
document.querySelector("#home").onclick = () => {
  setSpin(false);
  root.rotation.y = 0;
  reset();
  draw();
};
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
document.querySelector("#png").onclick = () => {
  const old = renderer.getPixelRatio();
  renderer.setPixelRatio(
    Math.min(2048 / Math.max(canvas.clientWidth, canvas.clientHeight), 4),
  );
  draw();
  const png = document.createElement("canvas");
  png.width = canvas.width;
  png.height = canvas.height;
  const ctx = png.getContext("2d");
  const radius = renderer.getPixelRatio() * 1.35;
  for (let i = 0; i < 12; i++)
    ctx.drawImage(
      canvas,
      radius * Math.cos((i * Math.PI) / 6),
      radius * Math.sin((i * Math.PI) / 6),
    );
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#0760ce";
  ctx.fillRect(0, 0, png.width, png.height);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(canvas, 0, 0);
  png.toBlob((b) => save(b, "Petrodek-Worker.png"));
  renderer.setPixelRatio(old);
  draw();
};
document.querySelector("#glb").onclick = async () => {
  const copy = root.clone();
  copy.rotation.y = 0;
  const data = await new GLTFExporter().parseAsync(copy, { binary: true });
  save(new Blob([data], { type: "model/gltf-binary" }), "Petrodek-Worker.glb");
};
let time = 0;
function frame(ms) {
  if (turn) {
    root.rotation.y += Math.min(50, ms - time) * 0.00048;
    draw();
  }
  time = ms;
  requestAnimationFrame(frame);
}
draw();
requestAnimationFrame(frame);
