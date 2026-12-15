// merakit interior ccws / opop training center dari modul objek.
// posisi dan ukuran diperkirakan dari foto lokasi; sumbu mengikuti model eksterior (lihat shell.js).
import * as THREE from 'three';
import { buatShell, HALL, EXT } from './shell.js';
import { SKALA } from '../config.js';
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
import { buatCounter } from './objects/counter.js';
import { buatLemari } from './objects/detailBangunan.js';

export function buatInterior() {
  const root = new THREE.Group();
  root.name = 'interior';
  const shell = buatShell();
  root.add(shell);

  // ukuran furnitur tetap; yang bergeser hanya "jangkar"-nya (jx, jz) mengikuti perbesaran ruangan.
  // jangkar = dinding untuk benda yang menempel dinding, atau pusat kelompok supaya meja & kursi tetap rapat.
  const taruh = (obj, x, z, rotY = 0, [jx, jz] = [x, z]) => {
    obj.position.set(x + jx * (SKALA.x - 1), 0, z + jz * (SKALA.z - 1)); obj.rotation.y = rotY; root.add(obj); return obj;
  };
  const PINK = '#cb7f7c', HITAM = '#2a2d30', ABU = '#a9aeb2', KUNING = '#e6bd1a';

  // --- meja kerja bersekat di depan jendela, menghadap kaca depan ---
  for (let i = 0; i < 4; i++) {
    const x = -6.55 + i * 1.18 / SKALA.x;
    taruh(buatMeja(1.1, 0.75, 0.76, { partisi: true }), x, 2.93, Math.PI, [x, HALL.z1]);
    taruh(buatKursiPutar(i === 0 ? HITAM : PINK), x + (i % 2 ? 0.05 : -0.04), 2.1, (i - 1.5) * 0.12, [x, HALL.z1]);
  }
  // --- meja tinggi + kursi tinggi (kanan pintu masuk) ---
  for (const x of [2.5, 4.9]) {
    taruh(buatMejaTinggi(2.2, 0.5, 1.05), x, 3.05, 0, [x, HALL.z1]);
    // kursi tinggi menghadap meja di depan jendela
    for (const dx of (x < 3 ? [-0.55] : [-0.5, 0.5])) taruh(buatKursiTinggi(), x + dx, 2.5, 0, [x, HALL.z1]);
  }
  // tiga kelompok meja diskusi sesuai foto ruang utama
  for (const x of [-5.4, -2.9, -0.4]) taruh(buatMejaGabung(0.73), x, 0.05);
  // meja dekat pintu samping kosong, meja tengah berkursi hitam
  taruh(buatKursiPutar(HITAM), -2.9 + 1.16, 0.05, -Math.PI / 2, [-2.9, 0.05]);
  // meja dekat pajangan domba dengan kursi kuning dan hitam berhadapan
  taruh(buatKursiPutar(KUNING), -0.4 - 1.16, 0.05, Math.PI / 2, [-0.4, 0.05]);
  taruh(buatKursiPutar(HITAM), -0.4 + 1.16, 0.05, -Math.PI / 2, [-0.4, 0.05]);
  // sofa kain cokelat menghadap ke dalam ruangan, bersandar dekat jendela depan
  taruh(buatSofaPersegiPanjang(2, '#796461', true), -8.05, 2.86, Math.PI, [HALL.x0, HALL.z1]);
  taruh(buatMejaKaca(1.35, 0.65, 0.42), -8.05, 1.87, Math.PI, [HALL.x0, HALL.z1]);
  // dua meja berpartisi di depan sekat opop; kursi menghadap sekat
  for (const [x, col] of [[4.75, KUNING], [5.85, HITAM]]) {
    taruh(buatMeja(1.04, 0.72, 0.76, { partisi: true }), x, -2.96, 0, [5.3, HALL.z0]);
    taruh(buatKursiPutar(col), x, -2.05, Math.PI, [5.3, HALL.z0]);
  }
  // sofa hitam di sisi belakang sekat, menghadap ruang diskusi
  taruh(buatSofaPersegiPanjang(2), 5.48, -4.02, Math.PI, [5.3, HALL.z0]);
  taruh(buatSofaPersegi(0.85), 4.06, -4.02, Math.PI, [5.3, HALL.z0]);
  // --- kafe di dinding belakang ---
  taruh(buatKulkasKaca(), -8.45, -3.17, 0, [HALL.x0, HALL.z0]);
  taruh(buatKulkasHitam(), -7.65, -3.2, 0, [HALL.x0, HALL.z0]);
  // dua meja kasir terpisah dengan celah kursi kuning seperti foto
  taruh(buatCounter(2.25), -6.85, -1.9);
  taruh(buatCounter(1.20), -4.35, -1.9);
  taruh(buatKursiPutar(KUNING), -5.45, -1.95, Math.PI / 2);
  taruh(buatGerobak(), -2.9, -2.65, 0.12, [-2.9, HALL.z0]);
  taruh(buatBannerX(), -1.75, -1.85, 0.25);
  // --- pajangan domba di rumput sintetis ---
  taruh(buatPajanganDomba(), 3.6, 0.25, 0);
  // --- maket kereta di sisi timur ---
  taruh(buatKereta(), 7.1, -0.2, -Math.PI / 2, [HALL.x1, -0.2]);
  // lemari putih di sisi dekat jendela depan
  taruh(buatLemari(), 6.0, 2.65, -Math.PI/2, [6.0,HALL.z1]);

  // meja panjang sejajar dinding kanan, memanjang ke arah pintu belakang
  // ukuran meja tetap dalam satuan dunia; jangkar mengikuti skala ruangan
  const mejaX = 6.65, mejaZ = -6.43;
  taruh(buatMejaPanjang(4.05, 1.25, 0.74), mejaX, mejaZ, Math.PI / 2);
  // lima kursi di sisi lorong menghadap meja (arah +x)
  [-1.58, -.79, 0, .79, 1.58].forEach((dz, i) => {
    taruh(buatKursiPutar([ABU, KUNING, KUNING, HITAM, ABU][i]), mejaX - .98, mejaZ + dz, Math.PI / 2, [mejaX, mejaZ]);
  });
  // tiga kursi di sisi dinding kanan menghadap meja (arah -x)
  [-1.42, 0, 1.42].forEach((dz, i) => {
    taruh(buatKursiPutar([PINK, HITAM, ABU][i]), mejaX + .98, mejaZ + dz, -Math.PI / 2, [mejaX, mejaZ]);
  });
  // empat sofa tunggal berjajar di dinding ruang diskusi, di bawah mural
  for (const z of [-4.75, -5.45, -6.15, -6.85]) taruh(buatSofaPersegi(0.85), 2.03, z, Math.PI / 2, [EXT.x0, z]);

  root.userData.lampu = shell.userData.lampu;
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
  return root;
}
