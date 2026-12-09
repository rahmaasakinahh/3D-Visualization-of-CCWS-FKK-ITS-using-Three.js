// Kursi tinggi hitam berkaki empat dengan pijakan (menghadap +z, sandaran di -z).
import { M, bar, grp, panel, roundedShape } from '../util.js';

export function buatKursiTinggi() {
  const g = grp();
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  const d = panel(roundedShape(0.46, 0.43, 0.1), 0.035, hitam, 0, 0.49, 0, g);
  d.rotation.x = -Math.PI / 2;
  const s = panel(roundedShape(0.47, 0.29, 0.08), 0.035, hitam, 0, 0.68, -0.18, g);
  s.rotation.x = 0.12;
  for (const x of [-0.18, 0.18]) for (const z of [-0.15, 0.15])
    bar([x * 1.25, 0.025, z * 1.4], [x, 0.48, z], 0.017, hitam, g);
  bar([-0.2, 0.22, -0.15], [0.2, 0.22, -0.15], 0.012, hitam, g);
  return g;
}
