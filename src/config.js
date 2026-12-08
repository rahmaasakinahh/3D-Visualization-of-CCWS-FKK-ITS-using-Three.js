// Daftar model yang dimuat. Interior tinggal diisi path-nya kalau sudah selesai.
export const MODELS = {
  eksterior: { url: 'public/models/ccws_eksterior.glb', label: 'Eksterior' },
  interior: null, // contoh nanti: { url: 'public/models/interior/ccws_interior.glb', label: 'Interior' }
};

// Preset kamera relatif terhadap bounding box model (depan gedung = +Z di three.js)
export const CAMERA_PRESETS = {
  depan:   { dir: [0, 0.25, 1],    dist: 1.0, label: 'Depan' },
  kiri:    { dir: [-1, 0.3, 0.4],  dist: 1.0, label: 'Kiri' },
  kanan:   { dir: [1, 0.3, 0.4],   dist: 1.0, label: 'Kanan' },
  belakang:{ dir: [0, 0.35, -1],   dist: 1.0, label: 'Belakang' },
  atas:    { dir: [0, 1, 0.15],    dist: 1.1, label: 'Atas' },
};
