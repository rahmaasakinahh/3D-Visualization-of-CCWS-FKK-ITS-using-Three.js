// sofa satu dudukan (armchair) kulit hitam berkaki logam ramping. menghadap +z.
import { M, rbox, box, grp, C } from '../util.js';

export function buatSofaPersegi(w = 0.85) {
  const g = grp();
  const kulit = M(C.kulit, 0.38);
  const krom = M(C.krom, 0.3, { metalness: 0.8, roughness: 0.3 });
  const d = 0.78;
  rbox(w - 0.2, 0.2, d - 0.1, 0.05, 0, 0.36, 0.02, kulit, g);        // bantal dudukan
  rbox(w - 0.2, 0.46, 0.16, 0.06, 0, 0.7, -d / 2 + 0.1, kulit, g);   // sandaran
  for (const sx of [-1, 1]) {
    rbox(0.14, 0.34, d, 0.05, sx * (w / 2 - 0.07), 0.46, 0, kulit, g); // lengan
    for (const sz of [-1, 1]) box(0.03, 0.22, 0.03, sx * (w / 2 - 0.08), 0.11, sz * (d / 2 - 0.07), krom, g);
  }
  for(const sx of [-1,1]) {
    box(.026,.035,d-.10,sx*(w/2-.018),.26,0,krom,g);
    box(.026,.035,d-.10,sx*(w/2-.018),.60,0,krom,g);
    for(const sz of [-1,1])box(.026,.36,.028,sx*(w/2-.018),.43,sz*(d/2-.055),krom,g);
  }
  rbox(w, 0.08, d, 0.02, 0, 0.26, 0, kulit, g);                       // rangka bawah
  return g;
}
