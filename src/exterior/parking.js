import * as THREE from 'three';

// satu deretan petak parkir menyambung sepanjang paving
export function tambahGarisParkir(scene, paving, skala) {
  const slots = [];
  if (!paving) return slots;
  const group = new THREE.Group();
  group.name = 'garis_parkir_mobil';
  scene.add(group);
  const cat = new THREE.MeshStandardMaterial({ color: 0xf5f5ee, roughness: .94, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const y = paving.max.y + .009;
  const z0 = Math.max(paving.min.z + .1, 10.15 * skala.z);
  const z1 = Math.min(paving.max.z - .1, 14.65 * skala.z);
  const x0 = paving.min.x + .18, x1 = paving.max.x - .18;
  const jumlah = 10, lebar = (x1-x0)/jumlah;
  function garis(xa, xb, za, zb) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(xb-xa, zb-za), cat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((xa+xb)/2, y, (za+zb)/2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  // sebelas garis pembatas dan satu garis belakang tanpa celah di tengah
  for(let i=0;i<=jumlah;i++) {
    const x=x0+i*lebar;
    garis(x-.055,x+.055,z0,z1);
  }
  garis(x0-.055,x1+.055,z1-.11,z1);
  // pusat petak yang juga dipakai untuk penempatan mobil
  for(let i=0;i<jumlah;i++) slots.push({x:x0+(i+.5)*lebar,y:paving.max.y,z:(z0+z1)/2,width:lebar,length:z1-z0});
  return slots;
}
