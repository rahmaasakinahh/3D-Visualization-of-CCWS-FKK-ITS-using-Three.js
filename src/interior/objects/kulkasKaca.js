// kulkas minuman berpintu kaca dengan rak berisi botol dan lampu panel di atas. menghadap +z.
import * as THREE from 'three';
import { M, box, cyl, rbox, grp, rng, canvasTex, plane, roundRectPath, C } from '../util.js';

export function buatKulkasKaca() {
  const g = grp();
  const W = 0.68, H = 1.85, D = 0.62;
  const badan = M(0xe9eceb, 0.45), hitam = M(C.hitam, 0.5), krom = M(C.krom, 0.3, { metalness: 0.8, roughness: 0.3 });
  const kaca = new THREE.MeshStandardMaterial({ color: 0xcfe6ea, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false });

  // rangka: dua dinding samping, belakang, atas, bawah (depan terbuka untuk pintu kaca)
  box(0.04, H, D, -W / 2 + 0.02, H / 2, 0, badan, g);
  box(0.04, H, D, W / 2 - 0.02, H / 2, 0, badan, g);
  box(W, H, 0.03, 0, H / 2, -D / 2 + 0.015, badan, g);
  box(W, 0.06, D, 0, 0.1, 0, badan, g);
  box(W, 0.06, D, 0, H - 0.03, 0, badan, g);
  box(W, 0.1, D, 0, 0.05, 0, hitam, g);                                   // kaki/plinth

  // rak + botol
  const r = rng(7);
  const warna = [0xd33a2c, 0x2f7fd0, 0x2da05a, 0xf0c000, 0xf4f4f0, 0xe0792b];
  for (let s = 0; s < 5; s++) {
    const y = 0.35 + s * 0.28;
    box(W - 0.08, 0.015, D - 0.1, 0, y, 0, krom, g);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const c = warna[Math.floor(r() * warna.length)];
      const x=-.25+i*.1,z=-.1+j*.15;
      const botol=M(s===1?'#d7ccaa':c,.37);
      cyl(.028,.031,.13,x,y+.077,z,botol,g,10);
      cyl(.015,.026,.028,x,y+.153,z,botol,g,10);
      cyl(.013,.013,.023,x,y+.177,z,M(s===1?'#e4e6dc':'#d6d8ce',.6),g,10);
      cyl(.030,.030,.055,x,y+.085,z,M(c,.65),g,10);
    }
  }
  // pintu kaca berbingkai hitam + pegangan
  const pintu = grp(0, 0, D / 2 + 0.005, 0, g);
  const f = 0.035;
  box(W - 0.02, f, 0.03, 0, H - 0.22, 0, hitam, pintu);
  box(W - 0.02, f, 0.03, 0, 0.17, 0, hitam, pintu);
  box(f, H - 0.38, 0.03, -W / 2 + 0.03, H / 2 - 0.02, 0, hitam, pintu);
  box(f, H - 0.38, 0.03, W / 2 - 0.03, H / 2 - 0.02, 0, hitam, pintu);
  const k = new THREE.Mesh(new THREE.BoxGeometry(W - 0.07, H - 0.4, 0.01), kaca);
  k.position.set(0, H / 2 - 0.02, 0.005); pintu.add(k);
  cyl(0.012, 0.012, 0.7, W / 2 - 0.07, H / 2, 0.045, krom, pintu, 8);

  // kotak lampu di atas (menyala)
  const tex = canvasTex(512, 128, (ctx, w, h) => {
    const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#244d9b');grad.addColorStop(1,'#65b7df');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff';ctx.font='bold 40px Arial';ctx.textAlign='center';ctx.fillText('GEA',65,55);ctx.font='italic bold 30px Arial';ctx.fillText('LIGHT UP YOUR DAY',310,75);
  });
  plane(W - 0.04, 0.16, tex, 0, H - 0.1, D / 2 + 0.012, 0, g, { emissive: 0.6 });
  return g;
}
