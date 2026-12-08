import * as THREE from 'three';

const lerpColor = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

// Pencahayaan berbasis jam (0-24): matahari mengikuti busur, langit berubah warna, malam menyalakan lampu.
export function createLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xdff1ff, 0x6b6f5a, 0.9);
  const sun = new THREE.DirectionalLight(0xfff2d6, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  const s = 50;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 260 });
  scene.add(hemi, sun, sun.target);

  const lamps = [];
  function addLamp(pos) {
    const l = new THREE.PointLight(0xffc27a, 0, 22, 1.6);
    l.position.copy(pos);
    scene.add(l);
    lamps.push(l);
  }

  const center = new THREE.Vector3();
  function setCenter(c) { center.copy(c); }

  function setTime(h) {
    const day = (h - 6) / 12; // 0 = terbit, 1 = terbenam
    const elev = Math.sin(Math.PI * THREE.MathUtils.clamp(day, 0, 1));
    const az = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(-85, 85, THREE.MathUtils.clamp(day, 0, 1)));
    const el = Math.max(elev, 0.04) * Math.PI * 0.46;
    const r = 110;
    sun.position.set(center.x + r * Math.cos(el) * Math.sin(az), center.y + r * Math.sin(el), center.z + r * Math.cos(el) * Math.cos(az));
    sun.target.position.copy(center);
    sun.target.updateMatrixWorld();

    const night = day < -0.03 || day > 1.03;
    const low = 1 - THREE.MathUtils.smoothstep(elev, 0.05, 0.4); // 1 saat dekat horizon
    const dayAmt = night ? 0 : THREE.MathUtils.smoothstep(elev, 0.0, 0.25);

    sun.intensity = night ? 0.1 : 0.2 + 2.4 * dayAmt;
    sun.color.copy(lerpColor(0xfff2d6, 0xff9a52, low));
    if (night) sun.color.set(0x8fa8ff);
    hemi.intensity = 0.22 + 0.7 * dayAmt;

    const sky = night ? new THREE.Color(0x0b1226) : lerpColor(0xf0a56b, 0x8fc0ee, 1 - low);
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 130, 340);
    lamps.forEach((l) => (l.intensity = night || dayAmt < 0.25 ? 45 * (1 - dayAmt * 3) : 0));
    return { night, dayAmt };
  }
  return { sun, hemi, lamps, addLamp, setCenter, setTime };
}
