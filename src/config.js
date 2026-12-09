// Model eksterior yang dimuat dari Blender (.glb).
// Interior dibuat langsung dengan kode (src/interior/), jadi tidak perlu berkas GLB terpisah.
export const MODELS = {
  eksterior: { url: 'public/models/ccws_eksterior.glb' },
};

// Perbesaran gedung: x = lebar (kiri-kanan), z = kedalaman (depan-belakang). Tinggi tidak diubah.
// Furnitur tidak ikut membesar, hanya jaraknya yang melonggar. Isi 1 untuk ukuran asli.
export const SKALA = { x: 1.3, z: 1.4 };

// Awalan nama objek (dari Blender) untuk tiap bagian bangunan
export const PARTS = {
  fasad: ['fasad_depan__'],
  portal: ['portal_', 'teras_portal', 'tangga_', 'ramp_tengah'],
  atap: ['atap_utama__', 'atap_ruang_tambahan__'],
  kanopi: ['kanopi_samping__'],
  parkir: ['parkir_motor__'],
};

// Kamera diisi dari config ini tapi posisinya dihitung dari bounding box di main.js
export const VIEWS = [
  { id: 'awal', label: 'Awal' },
  { id: 'kiri', label: 'Fasad, sudut kiri' },
  { id: 'kanan', label: 'Fasad, sudut kanan' },
  { id: 'pintu', label: 'Pintu masuk' },
  { id: 'kanopi', label: 'Kanopi samping' },
  { id: 'parkir', label: 'Parkir motor' },
  { id: 'belakang', label: 'Belakang' },
  { id: 'atas', label: 'Dari atas' },
];

// Kamera interior (koordinat sebelum diperbesar; hall x -9..9, z -3.5..3.5, ruang tambahan z < -3.5)
const TITIK_INTERIOR = [
  { id: 'lobi', label: 'Lobi & papan OPOP', pos: [-0.4, 1.65, 3.0], tar: [3.8, 2.2, -3.5] },
  { id: 'kerja', label: 'Ruang kerja', pos: [-1.6, 1.7, -0.6], tar: [-6.4, 1.0, 3.0] },
  { id: 'kafe', label: 'Kafe & kasir', pos: [-1.0, 1.7, 2.0], tar: [-6.3, 1.1, -2.6] },
  { id: 'kereta', label: 'Kereta & domba', pos: [2.1, 1.7, 2.3], tar: [6.8, 1.3, -0.4] },
  { id: 'diskusi', label: 'Ruang diskusi', pos: [2.3, 1.8, -4.1], tar: [5.4, 1.0, -7.2] },
  { id: 'tangga', label: 'Tangga', pos: [4.6, 1.7, -4.2], tar: [7.6, 1.5, -6.6] },
];
const besarkan = ([x, y, z]) => [x * SKALA.x, y, z * SKALA.z];
export const INTERIOR_VIEWS = TITIK_INTERIOR.map((v) => ({ ...v, pos: besarkan(v.pos), tar: besarkan(v.tar) }));
