// Model yang dimuat. Interior diisi path-nya kalau sudah selesai.
export const MODELS = {
  eksterior: { url: 'public/models/ccws_eksterior.glb' },
  interior: null, // { url: 'public/models/interior/ccws_interior.glb' }
};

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

// Tombol interior (aktif otomatis saat model interior tersedia)
export const INTERIOR_VIEWS = [
  { id: 'lorong', label: 'Interior: lorong' },
  { id: 'kerja', label: 'Interior: ruang kerja' },
  { id: 'kafe', label: 'Interior: kafe' },
];
