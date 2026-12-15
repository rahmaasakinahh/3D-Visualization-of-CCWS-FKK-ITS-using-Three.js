// meja kerja: papan krem + rangka besi hitam. sisi depan = +z.
// rumus rangka dari studi objek tim; ukuran diperkirakan dari foto.
import * as THREE from 'three';
import { M, box, rbox, grp, matMejaKrem, canvasTex, rng } from '../util.js';

// tekstur felt abu-abu dengan serat pendek dan variasi halus
let felt;
function matFelt(){
 if(!felt){const tex=canvasTex(256,256,(c,w,h)=>{const r=rng(51);c.fillStyle='#62666a';c.fillRect(0,0,w,h);for(let i=0;i<23000;i++){const v=72+Math.floor(r()*80);c.fillStyle=`rgba(${v},${v},${v+3},.46)`;c.fillRect(r()*w,r()*h,1+r()*2,1+r()*3);}},true);felt=M(0xffffff,.98,{map:tex,bumpMap:tex,bumpScale:.007});}return felt;
}
function rangka(g, x, z, w, d, h) {
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  box(w, 0.055, d, x, h, z, matMejaKrem(), g);
  for (const sx of [-w / 2 + 0.035, w / 2 - 0.035]) {
    for (const sz of [-d / 2 + 0.035, d / 2 - 0.035]) box(0.045, h, 0.045, x + sx, h / 2, z + sz, hitam, g);
    box(0.045, 0.045, d, x + sx, 0.04, z, hitam, g);
    box(0.045, 0.045, d, x + sx, h - 0.055, z, hitam, g);
  }
  for (const sz of [-d / 2 + 0.035, d / 2 - 0.035]) box(w, 0.045, 0.045, x, h - 0.055, z + sz, hitam, g);
}

// meja bersekat (bilik kerja): sekat abu-abu berbentuk u di sisi jauh (-z)
export function buatMeja(w = 1.2, d = 0.75, h = 0.76, { partisi = false } = {}) {
  const g = grp();
  rangka(g, 0, 0, w, d, h);
  if (partisi) {
    const felt = matFelt();
    const H = 0.59, y = h + H / 2 + 0.015;
    rbox(w - 0.04, H, 0.045, .018, 0, y, -d / 2 + 0.025, felt, g);
    for (const x of [-(w / 2 - 0.05), w / 2 - 0.05]) rbox(0.045, H, 0.39, .018, x, y, -d / 2 + 0.21, felt, g);
  }
  return g;
}

// dua meja digabung berdampingan (0,8 x 1,15 m), sambungan di tengah
export function buatMejaGabung(h = 0.73) {
  const g = grp();
  rangka(g, -0.406, 0, 0.8, 1.15, h);
  rangka(g, 0.406, 0, 0.8, 1.15, h);
  return g;
}

// meja tinggi memanjang dengan penyangga tengah dan rel bawah (seperti di foto)
export function buatMejaTinggi(w = 2.8, d = 0.5, h = 1.05) {
  const g = grp();
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  rangka(g, 0, 0, w, d, h);
  box(0.04, h - 0.03, 0.04, 0, h / 2, 0.2, hitam, g);
  box(w, 0.04, 0.04, 0, 0.1, -0.2, hitam, g);
  return g;
}

// meja rapat panjang untuk ruang diskusi tambahan
export function buatMejaPanjang(w = 3.6, d = 1.2, h = 0.74) {
  const g = grp();
  rangka(g, 0, 0, w, d, h);
  return g;
}

// meja kopi rendah: kaca di atas, rak hitam di bawah
export function buatMejaKaca(w = 0.9, d = 0.5, h = 0.42) {
  const g = grp();
  const hitam = M('#23282a', 0.4, { metalness: 0.3 });
  const kaca = new THREE.MeshStandardMaterial({ color: 0xb7d7d6, roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false });
  const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), kaca);
  t.position.y = h; t.receiveShadow = true; g.add(t);
  box(w - 0.06, 0.02, d - 0.06, 0, 0.14, 0, hitam, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.03, h, 0.03, sx * (w / 2 - 0.03), h / 2, sz * (d / 2 - 0.03), hitam, g);
  return g;
}
