// Gerobak kopi kayu jati beratap pelana, beroda. Menghadap +z.
import * as THREE from 'three';
import { M, box, rbox, cyl, grp, canvasTex, plane, C } from '../util.js';

export function buatGerobak() {
  const g = grp();
  const kayu = M(C.kayu, 0.55), kayuGelap = M(0x7a4520, 0.6), putih = M(0xf2f1ec, 0.5);
  const hitam = M(C.hitam, 0.6);
  const W = 1.12, D = 0.62;
  // bawah: lemari kayu + roda
  rbox(W, 0.85, D, 0.015, 0, 0.55, 0, kayu, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const r = cyl(0.07, 0.07, 0.04, sx * (W / 2 - 0.08), 0.07, sz * (D / 2 - 0.08), hitam, g, 14);
    r.rotation.z = Math.PI / 2;
  }
  box(W + 0.04, 0.04, D + 0.04, 0, 0.99, 0, kayuGelap, g);                  // papan meja
  // panel depan lemari dengan bingkai foto kecil
  const tex = canvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b06a34'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8d9c0';
    for (let i = 0; i < 4; i++) { ctx.fillRect(40 + i * 118, 70, 90, 110); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(48 + i * 118, 78, 74, 94); ctx.fillStyle = '#e8d9c0'; }
  });
  plane(W - 0.1, 0.5, tex, 0, 0.58, D / 2 + 0.005, 0, g);
  // atas: empat tiang, papan putih, atap pelana
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, 0.95, 0.05, sx * (W / 2 - 0.03), 1.49, sz * (D / 2 - 0.03), kayu, g);
  box(W - 0.06, 0.6, 0.02, 0, 1.62, -D / 2 + 0.03, putih, g);              // papan putih belakang
  box(W - 0.06, 0.4, 0.02, 0, 1.3, D / 2 - 0.03, putih, g);                // papan putih depan bawah
  box(W + 0.04, 0.05, D + 0.04, 0, 1.96, 0, kayuGelap, g);
  for (const s of [-1, 1]) {
    const atap = box(W + 0.24, 0.04, D / 2 + 0.2, 0, 2.12, s * (D / 4 + 0.03), kayu, g);
    atap.rotation.x = -s * 0.5;
  }
  box(W + 0.24, 0.05, 0.05, 0, 2.2, 0, kayuGelap, g);                      // bubungan
  return g;
}
