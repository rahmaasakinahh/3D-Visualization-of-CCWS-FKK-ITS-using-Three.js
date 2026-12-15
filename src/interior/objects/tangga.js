// tangga beton putih dengan anak tangga gelap dan pagar besi hitam, naik ke bordes.
// naik ke arah -z; sisi pagar menghadap -x (ke dalam ruangan).
import * as THREE from 'three';
import { M, box, grp, bar } from '../util.js';

export function buatTangga({ langkah = 10, injak = 0.27, tanjak = 0.19, lebar = 1.15, bordes = 1.5 } = {}) {
  const g = grp();
  const putih = M('#ecebe6', 0.8), krem=M('#dcd6c8',.43), gelap=M('#424648',.65), hitam=M('#a4a8a8',.36,{metalness:.65});
  const tinggi = langkah * tanjak, run = langkah * injak;
  // anak tangga dan bordes: bisa diinjak (pijakan) tapi tidak menghalangi mode jalan (tembus)
  const injakan = (m) => { m.userData.pijakan = true; m.userData.tembus = true; return m; };
  for (let i = 0; i < langkah; i++) {
    const z = -(i + 0.5) * injak, h = (i + 1) * tanjak;
    injakan(box(lebar, h, injak, 0, h / 2, z, putih, g));                      // badan beton
    injakan(box(lebar + 0.02, 0.035, injak + 0.03, 0, h + 0.0175, z, krem, g)); // pijakan keramik krem
    box(.055,.19,injak,-lebar/2-.015,h-.075,z,gelap,g);
  }
  injakan(box(lebar, tinggi, bordes, 0, tinggi / 2, -run - bordes / 2, putih, g));
  injakan(box(lebar + 0.02, 0.035, bordes, 0, tinggi + 0.0175, -run - bordes / 2, krem, g));
  // dinding penghalang tak terlihat di sisi dalam dan ujung, supaya pemain tidak menyelinap ke kolong tangga
  const halang = new THREE.MeshBasicMaterial({ visible: false });
  const pj = run + bordes + 0.05;
  const sisi = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.4, pj), halang);
  sisi.position.set(-lebar / 2 - 0.02, 1.7, 0.05 - pj / 2); g.add(sisi);
  const ujung = new THREE.Mesh(new THREE.BoxGeometry(lebar, 3.4, 0.06), halang);
  ujung.position.set(0, 1.7, -run - bordes - 0.03); g.add(ujung);
  // bidang beton kolong tangga mengikuti kemiringan sisi bawah
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(run,0);shape.lineTo(run,tinggi-.08);shape.lineTo(0,.04);shape.closePath();
  const sidewall=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false}),putih);sidewall.rotation.y=Math.PI/2;sidewall.position.set(-lebar/2-.026,0,0);sidewall.castShadow=sidewall.receiveShadow=true;g.add(sidewall);
  // pagar sisi dalam (-x)
  const x = -lebar / 2 + 0.03;
  const a = [x, tinggi * 0 + 0.95, 0.05], b = [x, tinggi + 0.95, -run];
  bar(a, b, 0.022, hitam, g);
  // pagar vertikal tanpa rel horizontal tambahan
  for (let i = 0; i <= langkah; i += 1) {
    const z = -i * injak + (i === 0 ? 0.05 : 0);
    bar([x, i * tanjak, z], [x, i * tanjak + 0.95, z], 0.02, hitam, g);
  }
  bar([x, tinggi + 0.95, -run], [x, tinggi + 0.95, -run - bordes], 0.022, hitam, g);
  bar([x, tinggi, -run - bordes], [x, tinggi + 0.95, -run - bordes], 0.02, hitam, g);
  g.userData.tinggiBordes = tinggi;
  g.userData.panjang = run + bordes;
  return g;
}
