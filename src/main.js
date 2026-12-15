import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELS, PARTS, VIEWS, INTERIOR_VIEWS, SKALA } from './config.js';
import { createLighting } from './lighting.js';
import { createWalk } from './walk.js';
import { buatInterior } from './interior/index.js';
import { HALL, EXT } from './interior/shell.js';
import { tambahRumput } from './exterior/grass.js';
import { tambahVegetasi } from './exterior/vegetation.js';
import { tambahKendaraan } from './exterior/vehicles.js';
import { rapikanKanopi, rapikanTiang, samakanGenteng, rapikanPlanter, rapikanTanahPalem, rapikanSambunganDinding, rapikanDindingMural } from './exterior/architecture.js';
import { updateAngin } from './exterior/wind.js';

const $ = (id) => document.getElementById(id);
const canvas = $('c');

// ---------- renderer / scene / kamera ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
$('gl').textContent = renderer.capabilities.isWebGL2 ? 'WebGL2 aktif' : 'WebGL1';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 700);
const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.495;
orbit.minDistance = 1;
orbit.maxDistance = 140;

const light = createLighting(scene);

// ---------- load model ----------
const loader = new GLTFLoader();
const groups = {};
function loadModel(key) {
  const m = MODELS[key];
  if (!m) return Promise.resolve(null);
  return new Promise((res, rej) =>
    loader.load(m.url, (g) => {
      g.scene.traverse((o) => {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      groups[key] = g.scene;
      scene.add(g.scene);
      res(g.scene);
    }, (e) => { if (e.total) $('bar').style.width = ((e.loaded / e.total) * 100).toFixed(0) + '%'; }, rej)
  );
}
await loadModel('eksterior');
$('loading').remove();
const root = groups.eksterior;
root.scale.set(SKALA.x, 1, SKALA.z);
rapikanKanopi(root);
rapikanTiang(root);
samakanGenteng(root);
rapikanPlanter(root);
rapikanTanahPalem(root);
rapikanSambunganDinding(root);
rapikanDindingMural(root);
root.updateMatrixWorld(true);

// ---------- bounding box per bagian ----------
function bboxOf(prefixes) {
  const b = new THREE.Box3();
  root.traverse((o) => { if (o.isMesh && prefixes.some((p) => o.name.startsWith(p))) b.expandByObject(o); });
  return b.isEmpty() ? null : b;
}
const whole = new THREE.Box3().setFromObject(root);
const wc = whole.getCenter(new THREE.Vector3());
const ws = whole.getSize(new THREE.Vector3());
const B = Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [k, bboxOf(v)]));
const F = B.fasad || whole;
const fc = F.getCenter(new THREE.Vector3());
const fw = F.getSize(new THREE.Vector3()).x;
const frontZ = F.max.z;
const portalX = B.portal ? B.portal.getCenter(new THREE.Vector3()).x : fc.x;

// tanah luas di sekeliling model
const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64), new THREE.MeshStandardMaterial({ color: 0x739c55, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.position.set(wc.x, -0.40, wc.z);
ground.receiveShadow = true;
scene.add(ground);
// tambahkan rumput di luar batas paving depan, bukan di jalur kendaraan
const rumput = tambahRumput(scene, ground, bboxOf(['halaman__paving', 'parkir_mobil__lahan_paving']), root);
// vegetasi pengganti dan kendaraan parkir dibuat dalam kelompok terpisah
const vegetasi = tambahVegetasi(root,scene,SKALA);
const kendaraan = tambahKendaraan(scene,SKALA);
scene.updateMatrixWorld(true);

// interior (dibuat dengan kode) + lantai eksterior bawaan disembunyikan supaya tidak tumpang tindih
const interior = buatInterior();
scene.add(interior);
root.traverse((o) => { if (o.isMesh && o.name.startsWith('interior__lantai')) o.visible = false; });
const indoor = interior.userData.lampu.map((p) => {
  const l = new THREE.PointLight(0xffe2b8, 8, 13 * SKALA.x, 1.5); l.position.copy(p); scene.add(l); return l;
});

light.setCenter(wc);
if (B.fasad) light.addLamp(new THREE.Vector3(portalX, 3.2, frontZ + 1.2));
if (B.kanopi) light.addLamp(B.kanopi.getCenter(new THREE.Vector3()).setY(3));

// ---------- tampilan kamera ----------
function viewFor(id) {
  const T = (x, y, z) => new THREE.Vector3(x, y, z);
  const iv = INTERIOR_VIEWS.find((v) => v.id === id);
  if (iv) return [T(...iv.pos), T(...iv.tar)];
  const side = (bb) => (bb ? Math.sign(bb.getCenter(new THREE.Vector3()).x - fc.x) || -1 : -1);
  switch (id) {
    case 'kiri': return [T(fc.x - fw * 0.95, 3.6, frontZ + fw * 0.4), T(fc.x + fw * 0.1, 2, frontZ - 1)];
    case 'kanan': return [T(fc.x + fw * 0.95, 3.6, frontZ + fw * 0.4), T(fc.x - fw * 0.1, 2, frontZ - 1)];
    case 'pintu': return [T(portalX, 2.1, frontZ + 7.5), T(portalX, 1.8, frontZ)];
    case 'kanopi': case 'parkir': {
      const bb = (id === 'kanopi' ? B.kanopi : B.parkir) || whole;
      const c = bb.getCenter(new THREE.Vector3());
      const s = side(bb), d = Math.max(bb.getSize(new THREE.Vector3()).x, 10);
      return [T(c.x + s * d * 0.9, 5.5, c.z + d * 1.1), T(c.x, 1.6, c.z)];
    }
    case 'belakang': return [T(fc.x + fw * 0.4, 6, whole.min.z - fw * 0.55), T(wc.x, 2, wc.z)];
    case 'atas': return [T(wc.x, Math.max(ws.x, ws.z) * 1.15, wc.z + 0.5), T(wc.x, 0, wc.z)];
    default: return [T(fc.x - fw * 0.6, 6.5, frontZ + fw * 0.95), T(fc.x, 2.2, fc.z)];
  }
}
let tween = null;
function goTo(id) {
  const [pos, tar] = viewFor(id);
  if (walk.active && INTERIOR_VIEWS.some((v) => v.id === id)) {
    // sedang mode jalan: pindahkan pemain ke titik itu dan hadapkan ke sasaran
    walk.setGround(0); camera.position.set(pos.x, 1.6, pos.z); camera.lookAt(tar.x, 1.5, tar.z); return;
  }
  if (walk.active) walk.exit();
  tween = { t: 0, p0: camera.position.clone(), p1: pos, t0: orbit.target.clone(), t1: tar };
}
function stepTween(dt) {
  if (!tween) return;
  tween.t = Math.min(1, tween.t + dt / 1.1);
  const k = tween.t * tween.t * (3 - 2 * tween.t);
  camera.position.lerpVectors(tween.p0, tween.p1, k);
  orbit.target.lerpVectors(tween.t0, tween.t1, k);
  if (tween.t >= 1) tween = null;
}
{ const [p, t] = viewFor('awal'); camera.position.copy(p); orbit.target.copy(t); }

// ---------- ui: tombol ----------
const viewBox = $('views');
VIEWS.forEach((v) => {
  const b = document.createElement('button');
  b.className = 'chip'; b.textContent = v.label; b.onclick = () => goTo(v.id);
  viewBox.append(b);
});
const intBox = $('interiors');
INTERIOR_VIEWS.forEach((v) => {
  const b = document.createElement('button');
  b.className = 'chip'; b.textContent = v.label; b.onclick = () => goTo(v.id);
  intBox.append(b);
});

// ---------- ui: waktu & cahaya ----------
let hour = 16.4;
function fmt(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; }
function applyTime() {
  $('time').value = hour; $('clock').textContent = fmt(hour);
  const { dayAmt } = light.setTime(hour);
  indoor.forEach((l) => (l.intensity = 8 + 16 * (1 - dayAmt)));
}
$('time').oninput = (e) => { hour = +e.target.value; applyTime(); };
applyTime();
let cycle = false;
$('cycle').onchange = (e) => (cycle = e.target.checked);
$('shadow').onchange = (e) => { light.sun.castShadow = e.target.checked; renderer.shadowMap.needsUpdate = true; };
$('spin').onchange = (e) => (orbit.autoRotate = e.target.checked);

// tekstur on/off
const texStore = new Map();
$('tex').onchange = (e) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (!texStore.has(m)) texStore.set(m, m.map);
      m.map = e.target.checked ? texStore.get(m) : null;
      m.needsUpdate = true;
    }
  });
};

// buka atap
$('roof').onchange = (e) => {
  root.traverse((o) => { if (o.isMesh && PARTS.atap.some((p) => o.name.startsWith(p))) o.visible = !e.target.checked; });
  interior.traverse((o) => { if (o.name.startsWith('langit_langit')) o.visible = !e.target.checked; });
};

// urai hierarki (exploded view): tiap kelompok bergeser ke arahnya sendiri
const EXPLODE = [
  [/^atap_/, [0, 9, 0]],
  [/^(kanopi_samping__)/, [-8, 3, 0]],
  [/^parkir_motor__/, [8, 3, 0]],
  [/^(birch_|pohon_)/, [0, 0, -10]],
  [/^(fasad_depan__|portal_|teras_|tangga_|ramp_)/, [0, 0, 7]],
  [/^(rumput|kerikil|podium|halaman|tanah_|pot|daun_pot|ujung_daun)/, [0, -2.5, 4]],
];
const exploded = [];
root.traverse((o) => {
  if (!o.isMesh) return;
  const hit = EXPLODE.find(([re]) => re.test(o.name));
  if (hit) exploded.push({ o, base: o.position.clone(), off: new THREE.Vector3(...hit[1]) });
});
// pohon baru ikut exploded view; perpindahan dilakukan pada group, bukan tiap helai daun
exploded.push({ o: vegetasi.group, base: vegetasi.group.position.clone(), off: new THREE.Vector3(0,0,-10) });
exploded.push({ o: vegetasi.potGroup, base: vegetasi.potGroup.position.clone(), off: new THREE.Vector3(0,-2.5,4*SKALA.z) });
exploded.push({ o: rumput.frontGroup, base: rumput.frontGroup.position.clone(), off: new THREE.Vector3(0,-2.5,4*SKALA.z) });
let explode = 0, explodeTarget = 0;
$('explode').onchange = (e) => (explodeTarget = e.target.checked ? 1 : 0);

// mode orbit / jalan
// penghalang: semua mesh kecuali atap, plafon, dan kaca/gagang pintu (supaya pintu bisa dilewati).
// pijakan: lantai eksterior, lantai interior, dan tangga.
const TEMBUS = /^(atap_|langit_langit|fasad_depan__kaca_0779|fasad_depan__kusen_vertikal_0784|fasad_depan__gagang|dinding_samping_kiri__(kaca_0998|gagang))/;
const colliders = { block: [...vegetasi.colliders,...kendaraan.colliders], ground: [ground] };
root.traverse((o) => {
  if (!o.isMesh) return;
  if (!TEMBUS.test(o.name)) colliders.block.push(o);
  if (/^(interior__lantai|lantai|teras|tangga_|ramp_|podium|paving|halaman__paving|parkir_mobil__lahan|parkir_motor__lantai|kanopi_samping__lantai)/.test(o.name)) colliders.ground.push(o);
});
interior.traverse((o) => {
  if (!o.isMesh) return;
  if (!TEMBUS.test(o.name) && !o.userData.tembus) colliders.block.push(o);
  if (o.userData.pijakan) colliders.ground.push(o);
});
// hall dan ext memakai koordinat asli, jadi posisi pemain dikembalikan dulu ke skala asli
const ceilingAt = (wx, wz, x = wx / SKALA.x, z = wz / SKALA.z) =>
  x > EXT.x0 && x < EXT.x1 && z < EXT.z1 && z > EXT.z0 ? EXT.plafon
  : x > HALL.x0 && x < HALL.x1 && z > HALL.z0 && z < HALL.z1 ? HALL.plafon : Infinity;
const walk = createWalk(camera, canvas, () => colliders, ceilingAt);
const hint = $('hint');
function setMode(m) {
  $('mOrbit').classList.toggle('on', m === 'orbit');
  $('mWalk').classList.toggle('on', m === 'walk');
  hint.textContent = m === 'walk' ? 'WASD / panah = jalan · Shift = lari · mouse = menoleh · Esc = keluar' : 'Seret untuk memutar; Ctrl + gulir untuk zoom';
}
$('mOrbit').onclick = () => { if (walk.active) walk.exit(); setMode('orbit'); };
$('mWalk').onclick = () => { tween = null; walk.enter(portalX, frontZ + 8); };
walk.controls.addEventListener('lock', () => { orbit.enabled = false; setMode('walk'); });
walk.controls.addEventListener('unlock', () => {
  orbit.enabled = true; setMode('orbit');
  orbit.target.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(8));
});
$('reset').onclick = () => goTo('awal');
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen());

// ---------- loop ----------
function resize() {
  const r = $('view').getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe($('view'));
addEventListener('resize', resize);
resize();

window.__colliders = colliders; window.__walk = walk; window.__cam = camera;
window.__jump = (id) => { const [p, t] = viewFor(id); tween = null; camera.position.copy(p); orbit.target.copy(t); orbit.update(); };
window.__dbg = () => ({ cam: camera.position.toArray(), tar: orbit.target.toArray(), whole: [whole.min.toArray(), whole.max.toArray()], F: [F.min.toArray(), F.max.toArray()], meshes: root.children.length });
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (cycle) { hour = (hour + dt * 0.8) % 24; applyTime(); }
  explode += (explodeTarget - explode) * Math.min(1, dt * 4);
  if (Math.abs(explode - explodeTarget) > 0.001 || explodeTarget === 0) {
    for (const x of exploded) x.o.position.copy(x.base).addScaledVector(x.off, explode);
  }
  updateAngin(clock.elapsedTime);
  stepTween(dt);
  if (walk.active) walk.update(dt); else orbit.update();
  renderer.render(scene, camera);
});
