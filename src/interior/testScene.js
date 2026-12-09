// Scene uji bersama: lantai, cahaya, bayangan, kamera orbit.
// Dipakai halaman uji tiap objek supaya setiap objek bisa dites sendiri-sendiri.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * @param {THREE.Object3D} objek  objek yang dites (ditaruh di tengah)
 */
export function jalankanTest(objek) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a2d31);
  // Environment map supaya krom terlihat memantulkan sesuatu
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 50);
  camera.position.set(1.6, 1.2, 2.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.4, 0);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;

  // Lantai sementara (nanti diganti tekstur lantai kayu dari foto)
  const lantai = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.6 })
  );
  lantai.rotation.x = -Math.PI / 2;
  lantai.receiveShadow = true;
  scene.add(lantai);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 0.5));
  const matahari = new THREE.DirectionalLight(0xffffff, 2.2);
  matahari.position.set(3, 4, 2.5);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048);
  Object.assign(matahari.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(matahari);

  scene.add(objek);

  // Sudut kamera siap pakai lewat URL, mis. ?sudut=depan (dipakai untuk screenshot laporan).
  // Jarak diskalakan menurut lebar objek supaya sofa panjang tetap muat.
  // Jarak dan tinggi kamera diturunkan dari ukuran objek, jadi sofa (0,8 m) maupun kulkas (1,8 m) pas di layar.
  const param = new URLSearchParams(location.search);
  const ukuran = new THREE.Box3().setFromObject(objek).getSize(new THREE.Vector3());
  const lebar = ukuran.x;
  const h = ukuran.y;
  const k = Math.max(1, Math.max(ukuran.x, ukuran.y, ukuran.z) / 0.88) ** 0.7; // akar-ish: objek besar tidak terlalu jauh
  const sudut = {
    depan: { pos: [0, h * 0.75, 2.3 * k], target: [0, h / 2, 0] },
    samping: { pos: [2.3 * k, h * 0.75, 0], target: [0, h / 2, 0] },
    belakang: { pos: [0, h * 0.75, -2.3 * k], target: [0, h / 2, 0] },
    atas: { pos: [0, 3.0 * k, 0.01], target: [0, h * 0.35, 0] },
    miring: { pos: [1.6 * k, h * 1.45, 2.2 * k], target: [0, h / 2, 0] },
    krom: { pos: [lebar / 2 + 0.55, 0.3, 0.75], target: [lebar / 2 - 0.05, 0.15, 0.3] },
    dekat: { pos: [0.35, h * 0.82, 1.35], target: [0, h * 0.78, 0] }, // close-up bagian atas objek tinggi
  }[param.get('sudut')] ?? { pos: [1.6 * k, h * 1.45, 2.2 * k], target: [0, h / 2, 0] };
  camera.position.set(...sudut.pos);
  controls.target.set(...sudut.target);
  controls.update();
  if (param.has('bersih')) document.getElementById('info')?.remove();

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });
}
