// Banner menu berdiri (X-banner): kain oranye di rangka X hitam. Menghadap +z.
import * as THREE from 'three';
import { M, box, bar, rbox, grp, canvasTex, plane, roundRectPath, C } from '../util.js';

export function buatBannerX() {
  const g = grp();
  const hitam = M(C.hitam, 0.5);
  const W = 0.62, H = 1.62;
  // rangka X di belakang kain + dasar
  bar([-0.26, 0.1, -0.03], [0.26, 1.55, -0.03], 0.012, hitam, g);
  bar([0.26, 0.1, -0.03], [-0.26, 1.55, -0.03], 0.012, hitam, g);
  rbox(0.5, 0.04, 0.16, 0.015, 0, 0.03, -0.01, hitam, g);
  box(W + 0.02, 0.03, 0.02, 0, 0.15, 0, hitam, g);
  box(W + 0.02, 0.03, 0.02, 0, 1.62, 0, hitam, g);

  const tex = canvasTex(512, 1332, (ctx, w, h) => {
    ctx.fillStyle = '#f2b94b'; ctx.fillRect(0, 0, w, h);
    // pola lingkaran dekoratif
    ctx.fillStyle = '#f7cf79';
    for (const [x, y, r] of [[420, 150, 130], [90, 520, 110], [400, 900, 150], [60, 1180, 90]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#5a3418'; ctx.textAlign = 'center';
    ctx.font = 'italic bold 120px Georgia, serif'; ctx.fillText('Menu', w / 2, 170);
    ctx.font = 'bold 34px Arial'; ctx.fillText('KOPI & MINUMAN', w / 2, 230);
    ctx.textAlign = 'left'; ctx.font = '36px Arial';
    const baris = ['Kopi Tubruk', 'Kopi V60 Arabika', 'Kopi V60 Robusta', 'Vietnam Drip', 'Coffee Latte', 'Cappuccino', 'Teh', 'Susu Coklat', 'Es Jeruk'];
    baris.forEach((t, i) => {
      const y = 330 + i * 100;
      ctx.fillText(t, 50, y);
      ctx.strokeStyle = '#8a5a2b'; ctx.setLineDash([3, 8]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(50, y + 22); ctx.lineTo(w - 50, y + 22); ctx.stroke(); ctx.setLineDash([]);
    });
  });
  plane(W, H - 0.1, tex, 0, 0.9, 0.012, 0, g);
  const belakang = plane(W, H - 0.1, tex, 0, 0.9, -0.012, Math.PI, g);
  belakang.material.color.set(0xcccccc);
  return g;
}
