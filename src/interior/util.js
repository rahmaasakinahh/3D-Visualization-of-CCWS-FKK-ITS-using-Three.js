// Helper kecil untuk membangun objek dari bentuk dasar three.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const M = (color, rough = 0.7, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });

function put(mesh, parent, cast = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}
export function box(w, h, d, x, y, z, mat, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return put(m, parent);
}
export function rbox(w, h, d, r, x, y, z, mat, parent) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
  m.position.set(x, y, z);
  return put(m, parent);
}
export function cyl(rt, rb, h, x, y, z, mat, parent, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  return put(m, parent);
}
// batang silinder yang menghubungkan dua titik a -> b
export function bar(a, b, r, mat, parent) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return put(m, parent);
}
export function grp(x = 0, y = 0, z = 0, rotY = 0, parent) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  if (parent) parent.add(g);
  return g;
}
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// bidang bergambar (papan, mural, tulisan) yang menghadap +z; putar dengan rotY
export function plane(w, h, tex, x, y, z, rotY = 0, parent, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: opts.rough ?? 0.8, transparent: !!opts.transparent,
    emissive: opts.emissive ? 0xffffff : 0x000000, emissiveMap: opts.emissive ? tex : null,
    emissiveIntensity: opts.emissive ?? 0, side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

// Palet bersama
export const C = {
  hitam: 0x1d1f22, abu: 0x6b7075, putih: 0xf3f2ee, meja: 0xe8e1cf,
  kuning: 0xf0c000, salmon: 0xd98c84, abuMuda: 0xb9bec1, kulit: 0x1f2124,
  kayu: 0xa8622f, krom: 0xc8cdd0,
};

// Bentuk 2D bersudut membulat -> panel 3D tipis (ExtrudeGeometry), dipusatkan pada kedalamannya.
export function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function panel(shape, depth, mat, x = 0, y = 0, z = 0, parent) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 20,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z - depth / 2);
  m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
// papan meja krem dengan serat kayu halus (dari studi objek tim)
let _topTex;
export function matMejaKrem() {
  if (!_topTex) {
    _topTex = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d9d2ba'; ctx.fillRect(0, 0, w, h);
      const r = rng(17);
      for (let i = 0; i < 1100; i++) {
        ctx.strokeStyle = `rgba(107,93,60,${r() * 0.1})`;
        const x = r() * w, y = r() * h;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r() * 1.5, y + r() * 95); ctx.stroke();
      }
    }, true);
  }
  return new THREE.MeshStandardMaterial({ color: '#f5f0de', map: _topTex, roughness: 0.75 });
}
