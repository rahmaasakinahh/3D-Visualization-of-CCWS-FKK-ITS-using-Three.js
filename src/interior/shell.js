// Kulit ruangan: lantai kayu, plafon, balok, rel lampu, mural, sekat berlis, alat pemadam.
// Koordinat sama dengan model eksterior (hall x -9..9, z -3.5..3.5; ruang tambahan di belakang, z < -3.5).
import * as THREE from 'three';
import { M, box, cyl, grp, rng, canvasTex, roundRectPath, plane } from './util.js';
import { SKALA } from '../config.js';

export const HALL = { x0: -9.0, x1: 9.0, z0: -3.5, z1: 3.5, plafon: 4.45 };
export const EXT = { x0: 1.58, x1: 8.25, z0: -8.83, z1: -3.5, plafon: 3.0 };

function lantaiKayu() {
  const tex = canvasTex(512, 512, (c, w, h) => {
    const r = rng(3), papan = 8, ph = h / papan;
    for (let i = 0; i < papan; i++) {
      let x = -r() * 200;
      while (x < w) {
        const len = 180 + r() * 220, t = r();
        c.fillStyle = `rgb(${96 + t * 34 | 0},${64 + t * 22 | 0},${40 + t * 14 | 0})`;
        c.fillRect(x, i * ph, len, ph);
        c.strokeStyle = 'rgba(40,24,12,.28)'; c.lineWidth = 2; c.strokeRect(x, i * ph, len, ph);
        for (let k = 0; k < 9; k++) { c.strokeStyle = `rgba(50,30,16,${0.05 + r() * 0.08})`; c.beginPath(); const yy = i * ph + r() * ph; c.moveTo(x, yy); c.lineTo(x + len, yy + (r() - 0.5) * 3); c.stroke(); }
        x += len;
      }
    }
  }, true);
  return tex;
}
function bidangLantai(tex, x0, x1, z0, z1, nama) {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) * SKALA.x / 1.25, (z1 - z0) * SKALA.z / 1.25);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.02 }));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.receiveShadow = true; m.name = nama; m.userData.pijakan = true;
  return m;
}
function bidangPlafon(x0, x1, z0, z1, y, nama) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M('#f4f3ef', 0.95, { emissive: 0xffffff, emissiveIntensity: 0.22 }));
  m.rotation.x = Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; m.name = nama;
  return m;
}

function muralOPOP() {
  return canvasTex(2048, 434, (c, W, H) => {
    c.fillStyle = '#f5f4f0'; c.fillRect(0, 0, W, H);
    const pill = (x, y, w, h, col) => { roundRectPath(c, x, y, w, h, w / 2); c.fillStyle = col; c.fill(); };
    pill(250, -60, 150, 250, '#9db4c6'); pill(520, 40, 190, 330, '#f0a58a'); pill(760, 60, 170, 190, '#f0a58a');
    pill(1250, 100, 120, 240, '#f2b184');
    // papan nama
    roundRectPath(c, 140, 215, 880, 190, 18); c.fillStyle = '#ffffff'; c.fill();
    c.strokeStyle = '#d9d8d3'; c.lineWidth = 4; c.stroke();
    c.textAlign = 'center'; c.fillStyle = '#1f5b3a';
    c.font = 'bold 82px Georgia, serif'; c.fillText('OPOP', 580, 285);
    c.font = 'bold 46px Arial, sans-serif'; c.fillText('TRAINING CENTER', 580, 340);
    c.font = '27px Arial, sans-serif'; c.fillStyle = '#3b6a55'; c.fillText('INSTITUT TEKNOLOGI SEPULUH NOPEMBER', 580, 385);
    // bentuk geometris di kanan (selaras dengan origami gantung)
    c.fillStyle = '#d98c6a'; c.beginPath(); c.moveTo(1540, 0); c.lineTo(1700, 0); c.lineTo(1480, 330); c.closePath(); c.fill();
    c.fillStyle = '#9db4c6'; c.beginPath(); c.arc(1690, 330, 38, 0, 7); c.fill();
    c.fillStyle = '#e07c4c'; c.beginPath(); c.arc(1860, 130, 70, 0, 7); c.fill();
  });
}
function muralKutipan() {
  return canvasTex(1024, 512, (c, W, H) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#e9eeee'; roundRectPath(c, 0, 0, W, H, 8); c.fill();
    // awan dan bintang
    c.fillStyle = '#d4e3e1'; for (const [x, y, r] of [[120, 380, 70], [200, 400, 55], [60, 410, 45]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#6fb0aa'; for (const [x, y] of [[880, 360], [940, 420], [820, 430]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 11 : 26; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
    c.fillStyle = '#2d6b66'; c.textAlign = 'center'; c.font = 'italic 50px Georgia, serif';
    c.fillText('"BERMIMPILAH SETINGGI LANGIT.', W / 2, 140);
    c.fillText('JIKA ENGKAU JATUH, ENGKAU AKAN JATUH', W / 2, 215);
    c.fillText('DI ANTARA BINTANG-BINTANG."', W / 2, 290);
    c.font = 'bold 36px Georgia, serif'; c.fillText('- IR. SOEKARNO', W / 2, 365);
  });
}

function origami(warna, tinggi, lebar) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: warna, roughness: 0.7, flatShading: true }));
  m.scale.set(lebar / 2, tinggi / 2, 0.05); m.castShadow = true; return m;
}

export function buatShell() {
  const g = grp(); g.name = 'shell';
  const tex = lantaiKayu();
  g.add(bidangLantai(tex, HALL.x0, HALL.x1, HALL.z0, HALL.z1, 'lantai_aula'));
  g.add(bidangLantai(tex, EXT.x0, EXT.x1, EXT.z0, EXT.z1, 'lantai_ruang'));
  g.add(bidangPlafon(HALL.x0, HALL.x1, HALL.z0, HALL.z1, HALL.plafon, 'langit_langit_aula'));
  g.add(bidangPlafon(EXT.x0, EXT.x1, EXT.z0, EXT.z1, EXT.plafon, 'langit_langit_ruang'));
  // plint
  const plint = M('#e9e7e0', 0.8);
  for (const z of [HALL.z0 + 0.005, HALL.z1 - 0.005]) box(18, 0.1, 0.02, 0, 0.06, z, plint, g);

  // balok plafon + rel lampu hitam dengan spot
  const putihBalok = M('#efede8', 0.9), rel = M('#16181a', 0.5, { metalness: 0.4 });
  for (const x of [-6, -3, 0, 3, 6]) box(0.28, 0.32, 7, x, HALL.plafon - 0.16, 0, putihBalok, g);
  const lampu = [];
  for (const z of [-2.2, 0.1, 2.3]) {
    box(17.6, 0.04, 0.04, 0, HALL.plafon - 0.36, z, rel, g);
    for (let x = -8; x <= 8; x += 2) {
      const s = cyl(0.045, 0.06, 0.2, x, HALL.plafon - 0.46, z, rel, g, 10); s.rotation.z = 0.35 * (x > 0 ? -1 : 1);
      const kaca = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: 0xfff1cf }));
      kaca.rotation.x = Math.PI / 2; kaca.position.set(x, HALL.plafon - 0.565, z); g.add(kaca);
    }
  }
  for (const x of [-6.5, -2.5, 1.5, 5.5]) for (const z of [-1.8, 1.8]) lampu.push(new THREE.Vector3(x, HALL.plafon - 0.55, z));
  lampu.push(new THREE.Vector3(3.6, EXT.plafon - 0.4, -6.0), new THREE.Vector3(6.6, EXT.plafon - 0.4, -6.0));
  box(6.5, 0.04, 0.04, 4.9, EXT.plafon - 0.05, -5.0, rel, g); box(6.5, 0.04, 0.04, 4.9, EXT.plafon - 0.05, -7.4, rel, g);
  g.userData.lampu = lampu;

  // mural OPOP di dinding balok atas bukaan, kutipan di dinding barat
  // (skala dibalik pada sumbu bidangnya supaya tulisan tidak melar saat ruangan diperbesar)
  plane(7.3, 1.55, muralOPOP(), 5.2, 3.825, HALL.z0 + 0.012, 0, g, { rough: 0.85 }).scale.x = 1 / SKALA.x;
  plane(1.9, 0.95, muralKutipan(), HALL.x0 + 0.012, 3.1, -2.45, Math.PI / 2, g, { transparent: true, rough: 0.85 }).scale.x = 1 / SKALA.z;

  // origami gantung (biru, oranye, putih) di dekat papan nama
  const o = grp(6.5, 0, -2.45, 0, g);
  o.scale.set(1 / SKALA.x, 1, 1 / SKALA.z);
  const kabel = M('#555a5e', 0.6);
  [[0.0, '#d9895f', 1.5, 0.75], [0.62, '#8fa9bb', 1.1, 0.6], [-0.62, '#f1efe9', 1.1, 0.6]].forEach(([dx, col, h, w], i) => {
    const d = origami(col, h, w); d.position.set(dx, HALL.plafon - 0.55 - h / 2 - i * 0.05, i * 0.08); o.add(d);
    box(0.012, 0.6 + i * 0.05, 0.012, dx, HALL.plafon - 0.3, i * 0.08, kabel, o);
  });

  // sekat berlis putih (sofa bersandar di sini)
  const lis = M('#f1f0ec', 0.55);
  for (let z = -3.42; z <= -0.3; z += 0.1) box(0.07, 3.05, 0.055, 1.72, 1.525, z, lis, g);
  box(0.09, 0.06, 3.2, 1.72, 3.05, -1.85, lis, g);

  // alat pemadam api + tanda kecil
  const apar = grp(HALL.x0 + 0.12, 0, -1.15, 0, g);
  apar.scale.set(1 / SKALA.x, 1, 1 / SKALA.z);
  cyl(0.065, 0.065, 0.45, 0, 0.55, 0, M('#c8211f', 0.4), apar, 14);
  cyl(0.03, 0.03, 0.1, 0, 0.83, 0, M('#222', 0.4), apar, 10);
  box(0.02, 0.5, 0.1, -0.08, 0.6, 0, M('#1a1a1a', 0.5), apar);

  // seluruh kulit ruangan (dan titik lampunya) mengikuti perbesaran gedung
  g.scale.set(SKALA.x, 1, SKALA.z);
  for (const p of lampu) p.set(p.x * SKALA.x, p.y, p.z * SKALA.z);
  return g;
}
