// Maket kereta "HSI 01 JAKARTA" (DEMU 1 0 25 01): badan putih berpenampang membulat,
// pita merah di atas, pita jendela abu gelap, pintu putih berlambang "1", bagian bawah abu perak.
// Ujung +x berwarna arang dengan pintu dan tangga kecil; ujung -x putih. Sisi yang dilihat: +z.
// Proporsi diperkirakan dari foto KERETA.jpg / 724eb39b.jpg / ec3ddad1.jpg.
import * as THREE from 'three';
import { M, box, grp, canvasTex, roundRectPath, plane } from '../util.js';

const L = 5.4, W = 2.4, Y0 = 0.4, H = 2.6;

function penampang(w, h, rt, rb) {
  const s = new THREE.Shape(), x = w / 2;
  s.moveTo(-x + rb, 0); s.lineTo(x - rb, 0); s.quadraticCurveTo(x, 0, x, rb);
  s.lineTo(x, h - rt); s.quadraticCurveTo(x, h, x - rt, h);
  s.lineTo(-x + rt, h); s.quadraticCurveTo(-x, h, -x, h - rt);
  s.lineTo(-x, rb); s.quadraticCurveTo(-x, 0, -x + rb, 0);
  return s;
}

function teksturSisi() {
  const PW = 2048, PH = 720;               // 5,4 m x 1,9 m
  return canvasTex(PW, PH, (c, w, h) => {
    c.fillStyle = '#eceeed'; c.fillRect(0, 0, w, h);
    // pita merah atas
    const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#b3202a'); g.addColorStop(1, '#c8282f');
    c.fillStyle = g; c.fillRect(0, 0, w, 82);
    // pita jendela arang
    c.fillStyle = '#3a3d40'; c.fillRect(0, 82, w, 330);
    // pita merah tipis + abu di bawah jendela
    c.fillStyle = '#c0252d'; c.fillRect(0, 412, w, 22);
    c.fillStyle = '#cfcfcc'; c.fillRect(0, 456, w, h - 456);
    c.fillStyle = '#e8e8e6'; c.fillRect(0, 434, w, 22);
    // jendela gelap berlis
    const jendela = (x, y, ww, hh) => {
      roundRectPath(c, x, y, ww, hh, 26); c.fillStyle = '#16191b'; c.fill();
      roundRectPath(c, x + 6, y + 6, ww - 12, hh - 12, 22);
      const gg = c.createLinearGradient(x, y, x + ww, y + hh);
      gg.addColorStop(0, '#2a3034'); gg.addColorStop(1, '#101315'); c.fillStyle = gg; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + 12, y + i * hh / 6); c.lineTo(x + ww - 12, y + i * hh / 6 + 24); c.stroke(); }
    };
    jendela(110, 118, 430, 250); jendela(580, 118, 430, 250);
    // pintu putih
    roundRectPath(c, 1090, 50, 300, h - 90, 34); c.fillStyle = '#f6f6f5'; c.fill();
    c.strokeStyle = '#b9bcbe'; c.lineWidth = 5; c.stroke();
    roundRectPath(c, 1150, 130, 180, 290, 18); c.fillStyle = '#1b1f22'; c.fill();
    // lencana "1" dan ikon dilarang merokok
    c.fillStyle = '#c0252d'; roundRectPath(c, 1405, 215, 40, 52, 8); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 1425, 242);
    c.strokeStyle = '#c0252d'; c.lineWidth = 5; c.beginPath(); c.arc(1425, 305, 18, 0, 7); c.moveTo(1413, 317); c.lineTo(1437, 293); c.stroke();
    // layar tujuan
    c.fillStyle = '#0c0e0f'; roundRectPath(c, 1470, 100, 400, 90, 12); c.fill();
    c.fillStyle = '#ffb347'; c.font = 'bold 34px sans-serif'; c.textAlign = 'left';
    c.fillText('HSI  01', 1495, 128); c.fillText('JAKARTA', 1495, 168);
    // nomor rangkaian + logo kecil
    c.fillStyle = '#fff'; roundRectPath(c, 1500, 598, 320, 58, 6); c.fill();
    c.fillStyle = '#222'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('DEMU 1 0 25 01', 1660, 628);
    c.fillStyle = '#4a4d50'; c.font = 'bold 36px sans-serif'; c.textAlign = 'left'; c.fillText('INKA', 190, 620);
    c.fillStyle = '#c0252d'; c.fillRect(110, 600, 50, 36);
    c.fillStyle = '#1d4f8f'; c.fillRect(330, 600, 40, 36);
  });
}

export function buatKereta() {
  const g = grp();
  const badan = M('#eceeed', 0.35, { metalness: 0.1 });
  const arang = M('#3a3d40', 0.45, { metalness: 0.15 });
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  const penampangBadan = penampang(W, H, 0.62, 0.16);

  // badan (diekstrusi sepanjang sumbu x)
  const geo = new THREE.ExtrudeGeometry(penampangBadan, { depth: L, bevelEnabled: false, curveSegments: 18 });
  geo.translate(0, 0, -L / 2);
  const body = new THREE.Mesh(geo, badan);
  body.rotation.y = Math.PI / 2; body.position.y = Y0;
  body.castShadow = body.receiveShadow = true; g.add(body);

  // pita merah melengkung di atap
  const atas = new THREE.Mesh(new THREE.ExtrudeGeometry(penampang(W + 0.01, 0.7, 0.62, 0.0), { depth: L + 0.004, bevelEnabled: false, curveSegments: 18 }), M('#bd2229', 0.4));
  atas.geometry.translate(0, 0, -L / 2); atas.rotation.y = Math.PI / 2; atas.position.y = Y0 + H - 0.7;
  atas.scale.set(1.0, 1, 1); g.add(atas);

  // tekstur sisi +z (pita jendela, pintu, tulisan)
  const tex = teksturSisi();
  plane(L, 1.9, tex, 0, Y0 + 0.5 + 0.95, W / 2 + 0.004, 0, g, { rough: 0.35 });

  // tutup ujung
  const tutup = (x, mat, arah) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(penampangBadan, 18), mat);
    m.rotation.y = arah * Math.PI / 2; m.position.set(x, Y0, 0); m.receiveShadow = true; g.add(m);
  };
  tutup(L / 2 + 0.002, arang, 1);
  tutup(-L / 2 - 0.002, badan, -1);

  // pintu + tangga di ujung arang (+x)
  box(0.05, 1.95, 0.85, L / 2 + 0.03, Y0 + 1.15, -0.2, M('#f2f3f2', 0.4), g);
  box(0.02, 1.35, 0.55, L / 2 + 0.06, Y0 + 1.3, -0.2, M('#15191b', 0.2), g);
  box(0.5, 0.2, 1.0, L / 2 + 0.28, 0.1, -0.2, M('#d8d9d6', 0.5), g);
  box(0.3, 0.4, 1.0, L / 2 + 0.15, 0.2, -0.2, M('#d8d9d6', 0.5), g);
  for (const z of [-0.72, 0.32]) {
    box(0.03, 0.9, 0.03, L / 2 + 0.5, 0.65, z, hitam, g);
    box(0.5, 0.03, 0.03, L / 2 + 0.26, 1.1, z, hitam, g);
  }

  // kaki penopang dan rangka dasar
  box(L - 0.6, 0.06, 1.3, 0, 0.36, 0, hitam, g);
  for (const x of [-L / 2 + 0.6, L / 2 - 0.6]) for (const z of [-0.6, 0.6]) box(0.1, 0.36, 0.1, x, 0.18, z, hitam, g);

  // lemari laci beroda di samping ujung kereta (terlihat di foto)
  const lemari = grp(L / 2 + 0.5, 0, 0.75, 0, g);
  box(0.55, 1.4, 0.7, 0, 0.78, 0, M('#cfcbbd', 0.55, { metalness: 0.2 }), lemari);
  for (let i = 0; i < 6; i++) box(0.01, 0.17, 0.62, 0.28, 0.2 + i * 0.22, 0, M('#a9a597', 0.5), lemari);
  for (const sx of [-0.22, 0.22]) for (const sz of [-0.25, 0.25]) box(0.05, 0.08, 0.05, sx, 0.04, sz, hitam, lemari);
  return g;
}
