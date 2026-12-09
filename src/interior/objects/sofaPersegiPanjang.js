// Sofa persegi panjang kulit hitam, 2 atau 3 dudukan. Menghadap +z.
import { M, rbox, box, grp, C } from '../util.js';

export function buatSofaPersegiPanjang(dudukan = 2) {
  const g = grp();
  const kulit = M(C.kulit, 0.38);
  const krom = M(C.krom, 0.3, { metalness: 0.8, roughness: 0.3 });
  const w = dudukan * 0.72 + 0.28, d = 0.82;
  rbox(w, 0.08, d, 0.02, 0, 0.26, 0, kulit, g);
  for (let i = 0; i < dudukan; i++) {
    const x = (i - (dudukan - 1) / 2) * 0.72;
    rbox(0.7, 0.2, d - 0.12, 0.05, x, 0.4, 0.03, kulit, g);          // bantal dudukan
    rbox(0.7, 0.42, 0.16, 0.06, x, 0.72, -d / 2 + 0.1, kulit, g);    // bantal sandaran
  }
  for (const sx of [-1, 1]) {
    rbox(0.14, 0.38, d, 0.05, sx * (w / 2 - 0.07), 0.47, 0, kulit, g);
    for (const sz of [-1, 1]) box(0.03, 0.22, 0.03, sx * (w / 2 - 0.08), 0.11, sz * (d / 2 - 0.07), krom, g);
  }
  return g;
}
