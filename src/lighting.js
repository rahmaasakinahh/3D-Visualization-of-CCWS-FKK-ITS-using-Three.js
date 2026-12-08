import * as THREE from 'three';

export function createLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x6b6f5a, 0.9);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2d6, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004;
  const s = 45;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 200 });
  scene.add(sun, sun.target);

  const lamp = new THREE.PointLight(0xffc27a, 0, 30, 1.6); // lampu portal (aktif saat malam)
  scene.add(lamp);

  const state = { angle: 55, azimuth: 35, night: false };

  function update(center = new THREE.Vector3()) {
    const a = THREE.MathUtils.degToRad(state.angle);
    const z = THREE.MathUtils.degToRad(state.azimuth);
    const r = 90;
    sun.position.set(center.x + r * Math.cos(a) * Math.sin(z), center.y + r * Math.sin(a), center.z + r * Math.cos(a) * Math.cos(z));
    sun.target.position.copy(center);
    sun.target.updateMatrixWorld();

    const night = state.night;
    sun.intensity = night ? 0.12 : 2.4;
    sun.color.set(night ? 0x8fa8ff : state.angle < 25 ? 0xffb066 : 0xfff2d6);
    hemi.intensity = night ? 0.22 : 0.9;
    lamp.intensity = night ? 60 : 0;
    scene.background = new THREE.Color(night ? 0x0b1226 : state.angle < 25 ? 0xf2b27a : 0xa9d4f5);
    scene.fog = new THREE.Fog(scene.background, 120, 320);
  }
  return { sun, hemi, lamp, state, update };
}
