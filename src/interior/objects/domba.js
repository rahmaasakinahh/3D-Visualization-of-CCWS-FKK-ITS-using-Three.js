// Pajangan domba: panel putih berprofil domba (tepi wol bergelombang), kaki, dan tiga panel silang,
// di atas alas rumput sintetis. Profil dari studi objek tim. Menghadap -x (kepala di kiri).
import * as THREE from 'three';
import { M, box, grp, panel, canvasTex, rng } from '../util.js';

function wol(rx, ry, lobus) {
  const s = new THREE.Shape(), n = lobus * 20;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + 0.045 * Math.cos(a * lobus);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath();
  return s;
}
function kepala() {
  const n = new THREE.Shape();
  n.moveTo(-0.63, 0.91);
  n.quadraticCurveTo(-0.99, 0.98, -0.96, 1.18); n.quadraticCurveTo(-1.23, 1.23, -1.04, 1.3);
  n.lineTo(-1.02, 1.52); n.quadraticCurveTo(-1.13, 1.74, -0.94, 1.73);
  n.quadraticCurveTo(-0.91, 1.9, -0.77, 1.79); n.quadraticCurveTo(-0.67, 1.92, -0.57, 1.76);
  n.quadraticCurveTo(-0.4, 1.8, -0.41, 1.62); n.quadraticCurveTo(-0.28, 1.62, -0.3, 1.49);
  n.lineTo(-0.15, 1.05); n.closePath();
  return n;
}
function kaki(x) {
  const r = new THREE.Shape();
  r.moveTo(x - 0.06, 0.5); r.lineTo(x + 0.065, 0.5); r.lineTo(x + 0.04, 0.1);
  r.lineTo(x + 0.1, 0.025); r.lineTo(x - 0.12, 0.025); r.lineTo(x - 0.07, 0.13); r.closePath();
  return r;
}

export function buatDomba() {
  const g = grp();
  const putih = M('#f6f4e9', 0.8);
  for (const z of [-0.23, 0.23]) {
    panel(wol(0.83, 0.44, 20), 0.028, putih, 0, 0.72, z, g);
    panel(kepala(), 0.028, putih, 0, 0, z, g);
    for (const x of [-0.48, 0.48]) panel(kaki(x), 0.028, putih, 0, 0, z, g);
  }
  for (const x of [-0.57, 0, 0.57]) {
    const p = panel(wol(0.34, 0.39, 14), 0.03, putih, x, 0.7, 0, g);
    p.rotation.y = Math.PI / 2;
  }
  return g;
}

// Alas rumput sintetis berumput kecil-kecil
export function buatAlasRumput(w = 2.5, d = 1.1) {
  const tex = canvasTex(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#5f7a3f'; ctx.fillRect(0, 0, W, H);
    const r = rng(5);
    for (let i = 0; i < 2600; i++) {
      ctx.strokeStyle = r() > 0.5 ? 'rgba(130,165,80,0.55)' : 'rgba(60,90,35,0.55)';
      const x = r() * W, y = r() * H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 5); ctx.stroke();
    }
  }, true);
  tex.repeat.set(w / 0.6, d / 0.6);
  return box(w, 0.04, d, 0, 0.02, 0, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), null);
}

// Satu set pajangan: alas rumput + dua domba (satu kecil)
export function buatPajanganDomba() {
  const g = grp();
  const alas = buatAlasRumput(1.7, 1.0); g.add(alas);
  const a = buatDomba(); a.scale.setScalar(0.58); a.position.set(0.15, 0.04, -0.05); g.add(a);
  const b = buatDomba(); b.scale.setScalar(0.42); b.position.set(-0.45, 0.04, 0.25); b.rotation.y = 0.6; g.add(b);
  return g;
}
