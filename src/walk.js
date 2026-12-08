import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Mode jalan orang pertama: WASD / panah, mouse untuk menoleh, Shift = lari, Esc = keluar.
export function createWalk(camera, dom, getColliders) {
  const controls = new PointerLockControls(camera, dom);
  const keys = {};
  const EYE = 1.6, RADIUS = 0.35, SPEED = 3.0, RUN = 2.0;
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const dir = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();
  let groundY = 0;

  addEventListener('keydown', (e) => (keys[e.code] = true));
  addEventListener('keyup', (e) => (keys[e.code] = false));

  function blocked(from, d) {
    ray.set(from, d.clone().normalize());
    ray.far = RADIUS + 0.2;
    return ray.intersectObjects(getColliders(), true).length > 0;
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
    if (dir.lengthSq() > 0) {
      dir.normalize();
      const chest = camera.position.clone(); chest.y = groundY + 0.9;
      const step = SPEED * (keys.ShiftLeft ? RUN : 1) * dt;
      // geser per sumbu supaya bisa "menyusuri" dinding
      const dx = new THREE.Vector3(dir.x, 0, 0), dz = new THREE.Vector3(0, 0, dir.z);
      if (dx.x && !blocked(chest, dx)) camera.position.x += dx.x * step;
      if (dz.z && !blocked(chest, dz)) camera.position.z += dz.z * step;
    }
    // ikuti permukaan tanah (tangga, ramp, podium)
    ray.set(new THREE.Vector3(camera.position.x, camera.position.y + 1, camera.position.z), down);
    ray.far = 6;
    const hit = ray.intersectObjects(getColliders(), true)[0];
    if (hit) groundY = hit.point.y;
    camera.position.y += (groundY + EYE - camera.position.y) * Math.min(1, dt * 12);
  }

  return {
    controls, update,
    enter(x, z) {
      camera.position.set(x, groundY + EYE, z);
      controls.lock();
    },
    get active() { return controls.isLocked; },
  };
}
