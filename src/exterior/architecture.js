import * as THREE from 'three';
import { M, box } from '../interior/util.js';
// rangka putih berbentuk pelana terbuka di ujung barat kanopi, terlihat pada foto asli
export function rapikanKanopi(root){const m=M(0xf0f0eb,.93);const group=new THREE.Group();group.name='kanopi_samping__rangka_tambahan';root.add(group);
 const make=(a,b)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=box(.32,d.length(),.32,0,0,0,m,group);o.name='kanopi_samping__rangka_pelana';o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());};
 for(const z of [-1.63,1.63]){make([-13.30,3.07,z],[-13.30,3.59,z]);make([-13.30,3.59,z],[-13.30,4.14,Math.sign(z)*.10]);}
 // hanya petak tanah belakang kanopi yang perlu dinaikkan di atas paving
 const tanahBelakang=root.getObjectByName('tanah_utara_kanopi');
 if(tanahBelakang) tanahBelakang.position.y+=.045;
}

// pindahkan tiang listrik beserta alas ke tanah belakang kanopi seperti foto
export function rapikanTiang(root) {
  root.updateMatrixWorld(true);
  const pole=root.getObjectByName('tiang_listrik');
  const base=root.getObjectByName('alas_tiang');
  const soil=root.getObjectByName('tanah_utara_kanopi');
  const roof=root.getObjectByName('kanopi_samping__atap_1151');
  if(!pole || !soil || !roof)return;
  const b=new THREE.Box3().setFromObject(soil), r=new THREE.Box3().setFromObject(roof);
  const pb=new THREE.Box3().setFromObject(pole), c=pb.getCenter(new THREE.Vector3());
  const bottom=base?new THREE.Box3().setFromObject(base).min.y:pb.min.y;
  // tiang berada di belakang tepi atap, bukan di dalam bidang kanopi
  const x=THREE.MathUtils.lerp(b.min.x,b.max.x,.56);
  const z=Math.min(r.min.z-.60,b.max.z-.45);
  const delta=new THREE.Vector3(x-c.x,b.max.y-bottom,z-c.z);
  for(const o of [pole,base].filter(Boolean)) {
    const p=o.getWorldPosition(new THREE.Vector3()).add(delta);
    o.position.copy(o.parent.worldToLocal(p));
  }
  root.updateMatrixWorld(true);
}


// material genteng diambil langsung dari atap parkir motor
export function samakanGenteng(root) {
  const material=new Map();
  root.traverse(o=>{
    if(!o.isMesh || !o.name.startsWith('parkir_motor__'))return;
    for(const m of [].concat(o.material)) material.set(m.name,m);
  });
  const pengganti=m=>m.name==='genteng_terakota' ? (material.get('genteng_parkir')||m) : m.name==='material_913b24' ? (material.get('nok_genteng')||m) : m;
  root.traverse(o=>{
    if(!o.isMesh || !o.name.startsWith('atap_utama__'))return;
    o.material=Array.isArray(o.material)?o.material.map(pengganti):pengganti(o.material);
  });
}

// buat bidang kotak dari batas koordinat asli glb, sebelum skala root
function bidang(root,nama,mat,x0,x1,y0,y1,z0,z1) {
  const o=box(x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,mat,root);
  o.name=nama;return o;
}

// tekstur tanah dengan variasi butiran dan warna alami
function materialTanah() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#78634a';ctx.fillRect(0,0,256,256);
  let seed=175;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const warna=['#574a37','#928165','#a18b6b','#69553e','#806c4f','#514936'];
  for(let i=0;i<12500;i++) {
    ctx.globalAlpha=.16+r()*.55;ctx.fillStyle=warna[Math.floor(r()*warna.length)];
    ctx.fillRect(r()*256,r()*256,.5+r()*3,.5+r()*3);
  }
  ctx.globalAlpha=1;
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,2);
  return M(0xffffff,.98,{map:tex});
}

// planter di kaki gate: sempit, memanjang, dan mengikuti lebar kolom
export function rapikanPlanter(root) {
  const dinding=root.getObjectByName('portal_kolom_kiri')?.material||M(0xf0f0eb,.93);
  const tanah=materialTanah();
  for(const sisi of ['kiri','kanan']) {
    root.getObjectByName('bak_tanaman_'+sisi)?.removeFromParent();
    root.getObjectByName('bak_tanah_'+sisi)?.removeFromParent();
    const x0=sisi==='kiri'?-2.44:1.80, x1=sisi==='kiri'?-1.80:2.44;
    const z0=5.20,z1=6.24, bawah=-.36, atas=.17, t=.075;
    const p='portal_planter_'+sisi;
    bidang(root,p+'_dasar',dinding,x0,x1,bawah,bawah+.10,z0,z1);
    bidang(root,p+'_sisi_luar',dinding,x0,x0+t,bawah+.10,atas,z0,z1);
    bidang(root,p+'_sisi_dalam',dinding,x1-t,x1,bawah+.10,atas,z0,z1);
    bidang(root,p+'_depan',dinding,x0+t,x1-t,bawah+.10,atas,z1-t,z1);
    bidang(root,p+'_belakang',dinding,x0+t,x1-t,bawah+.10,atas,z0,z0+t);
    bidang(root,p+'_tanah',tanah,x0+t,x1-t,bawah+.10,atas-.065,z0+t,z1-t);
  }
  // paving asli sudah menutupi area ini; hapus strip tanah yang keluar dari planter
  root.getObjectByName('tanah_samping_portal_kiri')?.removeFromParent();
}

// petak tanah kecil di sudut dekat palem; bagian lain kembali memakai paving asli
export function rapikanTanahPalem(root) {
  root.getObjectByName('tanah_depan_kanopi')?.removeFromParent();
  const beton=root.getObjectByName('portal_kolom_kiri')?.material||M(0xd1cfc4,.95);
  const tanah=materialTanah();
  const x0=-10.93,x1=-9.02,z0=1.96,z1=3.46,t=.065;
  const bawah=-.36,atas=-.245;
  bidang(root,'tanah_depan_kanopi',tanah,x0+t,x1-t,bawah,atas-.04,z0+t,z1-t);
  bidang(root,'bingkai_palem_barat',beton,x0,x0+t,bawah,atas,z0,z1);
  bidang(root,'bingkai_palem_timur',beton,x1-t,x1,bawah,atas,z0,z1);
  bidang(root,'bingkai_palem_utara',beton,x0+t,x1-t,bawah,atas,z0,z0+t);
  bidang(root,'bingkai_palem_selatan',beton,x0+t,x1-t,bawah,atas,z1-t,z1);
}

// tutup celah sambungan belakang kanan tanpa mengubah pintu atau jendela
export function rapikanSambunganDinding(root) {
  const kolom=root.getObjectByName('dinding_samping_kanan__pilar_1112');
  const ext=root.getObjectByName('ruang_tambahan__dinding_kanan_1114');
  if(!kolom || !ext)return;
  // batas terukur pada glb: x 8.47 sampai 9.23, bidang belakang z sekitar -3.6
  bidang(root,'dinding_belakang__penutup_sambungan_kanan',kolom.material,8.44,9.23,0,4.65,-3.73,-3.49);
  // isi sambungan tipis di sisi kiri ruang tambahan hingga dinding belakang utama
  bidang(root,'dinding_belakang__penutup_sambungan_kiri',kolom.material,1.36,1.58,0,3.04,-3.73,-3.58);
}

// tutup jendela atas pintu samping yang tidak ada pada foto asli
export function rapikanDindingMural(root) {
  const dinding=root.getObjectByName('dinding_samping_kiri__pilar_1017');
  if(!dinding)return;
  const nama=['kaca_1009','kusen_1010','kusen_1011','kusen_1012','kusen_1013','kusen_vertikal_1014','kusen_horizontal_1015'];
  for(const n of nama)root.getObjectByName('dinding_samping_kiri__'+n)?.removeFromParent();
  // tutup juga celah kecil di atas kusen; pintu bawah dan kaca lain tetap utuh
  bidang(root,'dinding_samping_kiri__isi_bukaan_atas',dinding.material,-9.23,-9.01,3.26,4.45,-.95,.95);
  // bidang menerus menutupi ujung atap kanopi yang masuk sampai x -8.94
  bidang(root,'dinding_samping_kiri__bidang_mural',dinding.material,-9.008,-8.91,2.56,4.45,-3.5,3.5);
  // gagang bagian dalam diganti dengan pegangan berbentuk u
  for(const n of ['gagang_1004','gagang_1006'])root.getObjectByName('dinding_samping_kiri__'+n)?.removeFromParent();
}
