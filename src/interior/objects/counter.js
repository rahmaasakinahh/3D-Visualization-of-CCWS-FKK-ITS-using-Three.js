// Meja kasir kafe: badan abu, panel depan bermotif geometris oranye-abu-biru, permukaan putih. Depan = +z.
import * as THREE from 'three';
import { M, box, grp, canvasTex, plane } from '../util.js';

export function buatCounter(w = 3.4, d = 0.62, h = 1.05) {
  const g = grp();
  const tex = canvasTex(1024, 320, (c, W, H) => {
    c.fillStyle = '#8f9498'; c.fillRect(0, 0, W, H);
    const poly = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.fill(); };
    poly('#df7a38', [[0, 0], [0.34, 0], [0.12, 1], [0, 1]]);
    poly('#c9c9c6', [[0.34, 0], [0.62, 0], [0.4, 1], [0.12, 1]]);
    poly('#3d78a8', [[0.62, 0], [0.8, 0], [0.58, 1], [0.4, 1]]);
    poly('#e9a06b', [[0.8, 0], [1, 0], [1, 1], [0.58, 1]]);
    poly('#e8e8e5', [[0.18, 0.55], [0.3, 0.55], [0.24, 0.85]]);
  });
  box(w, h - 0.05, d, 0, (h - 0.05) / 2, 0, M('#9a9fa3', 0.6), g);
  plane(w - 0.04, h - 0.12, tex, 0, (h - 0.05) / 2 - 0.0, d / 2 + 0.003, 0, g, { rough: 0.6 });
  box(w + 0.08, 0.05, d + 0.1, 0, h - 0.025, 0.02, M('#f2f1ed', 0.35), g);
  // etalase kecil + kasir
  box(0.55, 0.22, 0.4, -w / 2 + 0.55, h + 0.11, 0.0, M('#e6e3da', 0.5), g);
  box(0.4, 0.26, 0.04, w / 2 - 0.7, h + 0.2, -0.1, M('#15181a', 0.3), g);
  box(0.06, 0.12, 0.06, w / 2 - 0.7, h + 0.08, -0.1, M('#15181a', 0.3), g);
  return g;
}
