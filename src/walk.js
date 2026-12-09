import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Mode jalan orang pertama: WASD / panah, mouse menoleh, Shift lari, Esc keluar.
// getColliders() -> { block: [...], ground: [...] }
//   block  = benda yang menghalangi jalan (dinding, furnitur)
//   ground = permukaan yang boleh diinjak (lantai, tangga, ramp)
// ceilingAt(x, z) -> tinggi plafon di titik itu (kepala tidak boleh menembusnya)
export function createWalk(camera, dom, getColliders, ceilingAt = () => Infinity) {
  const controls = new PointerLockControls(camera, dom);
  const keys = {};
  const EYE = 1.6, RADIUS = 0.35, SPEED = 3.0, RUN = 2.0;
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const dir = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();
  let groundY = 0;

  addEventListener('keydown', (e) => (keys[e.code] = true));
  addEventListener('keyup', (e) => (keys[e.code] = false));

  const HEIGHTS = [0.3, 0.75, 1.25]; // sinar tabrak di tiga ketinggian: kaki kursi, meja, dada
  function blocked(pos, d, base) {
    const dn = d.clone().normalize();
    const { block } = getColliders();
    for (const h of HEIGHTS) {
      ray.set(new THREE.Vector3(pos.x, base + h, pos.z), dn);
      ray.far = RADIUS + 0.15;
      if (ray.intersectObjects(block, false).length) return true;
    }
    return false;
  }

  // satu langkah gerak: dir = arah dunia (xz), dipakai update() dan uji otomatis
  function langkah(d, dt, lari = false) {
    if (d.lengthSq() > 0) {
      d = d.clone().normalize();
      const step = SPEED * (lari ? RUN : 1) * dt;
      const dx = new THREE.Vector3(d.x, 0, 0), dz = new THREE.Vector3(0, 0, d.z);
      if (dx.x && !blocked(camera.position, dx, groundY)) camera.position.x += dx.x * step;
      if (dz.z && !blocked(camera.position, dz, groundY)) camera.position.z += dz.z * step;
    }
    ray.set(new THREE.Vector3(camera.position.x, groundY + 1.2, camera.position.z), down);
    ray.far = 4;
    const hit = ray.intersectObjects(getColliders().ground, false)[0];
    if (hit) groundY = hit.point.y;
    const tgt = Math.min(groundY + EYE, ceilingAt(camera.position.x, camera.position.z) - 0.15);
    camera.position.y += (tgt - camera.position.y) * Math.min(1, dt * 12);
  }

  function update(dt) {
    if (!controls.isLocked) return;
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    right.crossVectors(fwd, camera.up).normalize();
    dir.set(0, 0, 0);
    if (keys.KeyW || keys.ArrowUp) dir.add(fwd);
    if (keys.KeyS || keys.ArrowDown) dir.sub(fwd);
    if (keys.KeyD || keys.ArrowRight) dir.add(right);
    if (keys.KeyA || keys.ArrowLeft) dir.sub(right);
    langkah(dir, dt, keys.ShiftLeft);
  }

  return {
    controls, update, langkah,
    setGround(y) { groundY = y; },
    enter(x, z) { camera.position.set(x, groundY + EYE, z); controls.lock(); },
    exit() { controls.unlock(); },
    get active() { return controls.isLocked; },
  };
}
