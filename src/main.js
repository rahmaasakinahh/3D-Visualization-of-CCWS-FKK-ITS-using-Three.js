import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELS, CAMERA_PRESETS } from './config.js';
import { createLighting } from './lighting.js';
import { createWalk } from './walk.js';

const canvas = document.getElementById('c');
const bar = document.getElementById('bar');
const loading = document.getElementById('loading');

// ---------- renderer / scene / camera ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.495;

const light = createLighting(scene);
const center = new THREE.Vector3();
let size = new THREE.Vector3(30, 10, 30);
const groups = {};

// ---------- load model ----------
const loader = new GLTFLoader();
function loadModel(key) {
  const m = MODELS[key];
  if (!m) return Promise.resolve();
  return new Promise((res, rej) =>
    loader.load(m.url, (g) => {
      g.scene.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (o.material) o.material.side = o.material.transparent ? THREE.DoubleSide : o.material.side;
        }
      });
      groups[key] = g.scene;
      scene.add(g.scene);
      res(g.scene);
    }, (e) => { if (e.total) bar.style.width = (e.loaded / e.total * 100).toFixed(0) + '%'; }, rej)
  );
}

await loadModel('eksterior');
const box = new THREE.Box3().setFromObject(groups.eksterior);
box.getCenter(center);
box.getSize(size);
loading.remove();
light.update(center);

// ---------- kamera: preset + animasi halus ----------
let tween = null;
function goTo(name) {
  const p = CAMERA_PRESETS[name];
  const d = Math.max(size.x, size.z) * 0.95 * p.dist;
  const target = new THREE.Vector3(center.x, box.min.y + size.y * 0.3, center.z);
  const to = target.clone().add(new THREE.Vector3(...p.dir).normalize().multiplyScalar(d));
  tween = { t: 0, fromPos: camera.position.clone(), toPos: to, fromTar: controls.target.clone(), toTar: target };
}
function stepTween(dt) {
  if (!tween) return;
  tween.t = Math.min(1, tween.t + dt / 1.1);
  const k = tween.t * tween.t * (3 - 2 * tween.t); // smoothstep
  camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
  controls.target.lerpVectors(tween.fromTar, tween.toTar, k);
  if (tween.t >= 1) tween = null;
}
camera.position.set(center.x + 30, 18, center.z + 40);
goTo('depan');

// ---------- UI ----------
const ui = document.getElementById('ui');
for (const [k, p] of Object.entries(CAMERA_PRESETS)) {
  const b = document.createElement('button');
  b.textContent = p.label;
  b.onclick = () => goTo(k);
  ui.querySelector('#cams').append(b);
}
document.getElementById('night').onchange = (e) => { light.state.night = e.target.checked; light.update(center); };
document.getElementById('sun').oninput = (e) => { light.state.angle = +e.target.value; light.update(center); };
document.getElementById('az').oninput = (e) => { light.state.azimuth = +e.target.value; light.update(center); };
document.getElementById('shadow').onchange = (e) => { light.sun.castShadow = e.target.checked; };
document.getElementById('rot').onchange = (e) => { controls.autoRotate = e.target.checked; };
document.getElementById('wire').onchange = (e) => {
  scene.traverse((o) => { if (o.isMesh && o.material) o.material.wireframe = e.target.checked; });
};
const interiorBtn = document.getElementById('interior');
if (!MODELS.interior) { interiorBtn.disabled = true; interiorBtn.title = 'Interior belum dibuat'; }
interiorBtn.onclick = async () => {
  if (!groups.interior) await loadModel('interior');
  const on = groups.interior.visible = !groups.interior.visible;
  groups.eksterior.visible = !on;
};

// ---------- loop ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------- mode jalan ----------
const walk = createWalk(camera, canvas, () => Object.values(groups).filter((g) => g.visible));
const hint = document.getElementById('hint');
document.getElementById('walk').onclick = () => {
  tween = null;
  const dist = Math.max(size.x, size.z) * 0.5 + 6;
  walk.enter(center.x, center.z + dist); // mulai di depan gedung
};
walk.controls.addEventListener('lock', () => { hint.style.display = 'block'; ui.style.display = 'none'; controls.enabled = false; });
walk.controls.addEventListener('unlock', () => {
  hint.style.display = 'none'; ui.style.display = 'block'; controls.enabled = true;
  controls.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(10));
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  stepTween(dt);
  if (walk.active) walk.update(dt); else controls.update();
  renderer.render(scene, camera);
});
