// Kulkas hitam dua pintu (freezer atas, kulkas bawah) dengan pegangan krom. Menghadap +z.
import { M, rbox, box, cyl, grp, C } from '../util.js';

export function buatKulkasHitam() {
  const g = grp();
  const W = 0.58, H = 1.45, D = 0.59;
  const hitam = M(0x15171a, 0.32, { metalness: 0.25 });
  const garis = M(0x050505, 0.6);
  const krom = M(C.krom, 0.25, { metalness: 0.9, roughness: 0.25 });
  rbox(W, H - 0.04, D, 0.02, 0, H / 2 + 0.02, 0, hitam, g);
  box(W - 0.02, 0.025, 0.01, 0, H * 0.62, D / 2 + 0.002, garis, g);          // sambungan pintu
  for (const x of [-0.24, 0.24]) box(0.05, 0.04, 0.05, x, 0.02, D / 2 - 0.06, garis, g); // kaki
  cyl(0.011, 0.011, 0.32, W / 2 - 0.05, H * 0.8, D / 2 + 0.03, krom, g, 8);  // pegangan atas
  cyl(0.011, 0.011, 0.5, W / 2 - 0.05, H * 0.36, D / 2 + 0.03, krom, g, 8);  // pegangan bawah
  box(0.2, 0.008, 0.002, -0.1, H * 0.93, D / 2 + 0.003, M(0x40464b, 0.4), g);// strip panel
  return g;
}
