// Kursi putar cangkang pink dengan kaki bintang lima dan roda (menghadap +z, sandaran di -z).
// Proporsi dari studi objek tim (Eksplorasi 4 Objek).
import * as THREE from 'three';
import { M, bar, cyl, grp, panel, roundedShape, C } from '../util.js';

export function buatKursiPutar(warna = '#cb7f7c') {
  const g = grp();
  const shell = M(warna, 0.65);
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  const krom = M('#c6cace', 0.28, { metalness: 0.75 });

  const duduk = panel(roundedShape(0.51, 0.46, 0.12), 0.035, shell, 0, 0.48, 0, g);
  duduk.rotation.x = -Math.PI / 2;
  const sandar = panel(roundedShape(0.53, 0.48, 0.1), 0.035, shell, 0, 0.73, -0.205, g);
  sandar.rotation.x = 0.1;
  bar([0, 0.12, 0], [0, 0.46, 0], 0.025, krom, g);
  cyl(0.04, 0.04, 0.09, 0, 0.18, 0, hitam, g, 16);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const p = [Math.sin(a) * 0.31, 0.09, Math.cos(a) * 0.31];
    bar([0, 0.19, 0], p, 0.021, shell, g);
    const r = cyl(0.045, 0.045, 0.045, p[0], 0.047, p[2], hitam, g, 16);
    r.rotation.z = Math.PI / 2;
  }
  return g;
}
