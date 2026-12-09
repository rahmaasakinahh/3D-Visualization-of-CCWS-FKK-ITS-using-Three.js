// Merakit interior CCWS / OPOP Training Center dari modul objek.
// Posisi dan ukuran diperkirakan dari foto lokasi; sumbu mengikuti model eksterior (lihat shell.js).
import * as THREE from 'three';
import { grp } from './util.js';
import { buatShell } from './shell.js';
import { buatKursiPutar } from './objects/kursiPutar.js';
import { buatKursiTinggi } from './objects/kursiTinggi.js';
import { buatMeja, buatMejaGabung, buatMejaTinggi, buatMejaPanjang, buatMejaKaca } from './objects/meja.js';
import { buatSofaPersegi } from './objects/sofaPersegi.js';
import { buatSofaPersegiPanjang } from './objects/sofaPersegiPanjang.js';
import { buatKulkasKaca } from './objects/kulkasKaca.js';
import { buatKulkasHitam } from './objects/kulkasHitam.js';
import { buatBannerX } from './objects/bannerX.js';
import { buatGerobak } from './objects/gerobak.js';
import { buatPajanganDomba } from './objects/domba.js';
import { buatKereta } from './objects/kereta.js';
import { buatTangga } from './objects/tangga.js';
import { buatCounter } from './objects/counter.js';

export function buatInterior() {
  const root = new THREE.Group();
  root.name = 'interior';
  const shell = buatShell();
  root.add(shell);

  const taruh = (obj, x, z, rotY = 0, y = 0) => { obj.position.set(x, y, z); obj.rotation.y = rotY; root.add(obj); return obj; };
  const PINK = '#cb7f7c', HITAM = '#2a2d30', ABU = '#a9aeb2', KUNING = '#e6bd1a';

  // --- meja kerja bersekat di depan jendela, menghadap kaca depan ---
  for (let i = 0; i < 4; i++) {
    const x = -6.55 + i * 1.18;
    taruh(buatMeja(1.1, 0.75, 0.76, { partisi: true }), x, 2.93, Math.PI);
    taruh(buatKursiPutar(i % 2 ? HITAM : PINK), x + (i % 2 ? 0.05 : -0.04), 2.1, (i - 1.5) * 0.12);
  }
  // --- meja tinggi + kursi tinggi (kanan pintu masuk) ---
  for (const x of [2.5, 4.9]) {
    taruh(buatMejaTinggi(2.2, 0.5, 1.05), x, 3.05);
    for (const dx of [-0.65, 0, 0.65]) taruh(buatKursiTinggi(), x + dx, 2.5, (dx) * 0.2);
  }
  // --- tiga kelompok meja diskusi ---
  [-5.4, -2.9, -0.4].forEach((x, i) => {
    taruh(buatMejaGabung(0.73), x, 0.05);
    for (const dx of [-0.42, 0.42]) {
      taruh(buatKursiPutar(i === 1 ? ABU : PINK), x + dx, -0.95, 0.06 * dx);
      taruh(buatKursiPutar(i === 2 ? PINK : HITAM), x + dx, 1.05, Math.PI);
    }
  });
  // --- sudut santai: sofa hitam dekat pintu barat + meja kaca ---
  taruh(buatSofaPersegiPanjang(2), -8.35, 2.15, Math.PI / 2);
  taruh(buatMejaKaca(0.9, 0.5, 0.42), -7.35, 2.15, Math.PI / 2);
  // sofa bersandar pada sekat berlis
  taruh(buatSofaPersegiPanjang(2), 1.2, -2.2, -Math.PI / 2);
  taruh(buatSofaPersegi(0.85), 1.2, -0.75, -Math.PI / 2);
  // --- kafe di dinding belakang ---
  taruh(buatKulkasKaca(), -8.45, -3.17);
  taruh(buatKulkasHitam(), -7.65, -3.2);
  taruh(buatCounter(3.4), -6.0, -1.9);
  taruh(buatGerobak(), -2.9, -2.65, 0.12);
  taruh(buatBannerX(), -1.75, -1.85, 0.25);
  // --- pajangan domba di rumput sintetis ---
  taruh(buatPajanganDomba(), 3.6, 0.25, 0.15);
  // --- maket kereta di sisi timur ---
  taruh(buatKereta(), 7.1, -0.2, -Math.PI / 2);

  // --- ruang tambahan: meja panjang, kursi kuning/hitam, sofa di dinding belakang, tangga ---
  taruh(buatMejaPanjang(3.6, 1.2, 0.74), 4.2, -6.4);
  [3.0, 4.2, 5.4].forEach((x, i) => {
    taruh(buatKursiPutar(i === 1 ? HITAM : KUNING), x, -5.45, Math.PI);
    taruh(buatKursiPutar(i === 0 ? ABU : (i === 1 ? KUNING : HITAM)), x, -7.35, 0);
  });
  for (const x of [2.05, 2.95, 3.85, 5.9]) taruh(buatSofaPersegi(0.85), x, -8.45);
  taruh(buatTangga(), 7.65, -3.85);

  root.userData.lampu = shell.userData.lampu;
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
  return root;
}
