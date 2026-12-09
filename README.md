# CCWS STP ITS – Model 3D (Final Project Grafika Komputer)

Model 3D gedung **CCWS STP ITS / OPOP Training Center** (Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya).
Dimodelkan di **Blender**, diekspor ke **glTF (.glb)**, ditampilkan interaktif dengan **three.js**.

Kelompok: Ara, Ama, Caca

## Menjalankan

Butuh server statis (module ES tidak bisa dibuka lewat `file://`).

```bash
npm start          # atau: python -m http.server 5173
# buka http://localhost:5173
```

Alternatif: `python -m http.server 5173`, atau VS Code extension *Live Server*.

## Fitur viewer

| Aspek | Implementasi |
|---|---|
| Modeling | Eksterior: Blender → `public/models/ccws_eksterior.glb`. Interior: dibangun dengan kode three.js (`src/interior/`) dari bentuk dasar, ExtrudeGeometry, dan tekstur canvas |
| Transformasi & kamera | OrbitControls, 8 sudut kamera luar + 6 sudut dalam gedung dengan animasi halus, mode jalan WASD + mouse (tabrakan dengan furnitur, bisa naik tangga) |
| Pencahayaan | Slider jam (matahari mengikuti busur, langit berubah), siklus hari otomatis, bayangan, lampu luar menyala saat malam, lampu rel di dalam ruangan menyesuaikan siang/malam |
| Tekstur | Paving herringbone, rumput, kerikil, kulit pohon birch (eksterior); lantai kayu, mural, papan nama, badan kereta, rumput sintetis (interior, tekstur canvas); bisa di-toggle |
| Ekstra | Buka atap (plafon ikut hilang sehingga denah terlihat), urai hierarki (exploded view), putar otomatis, layar penuh |

## Struktur folder

```
ccws-3d-its/
├── index.html                 # halaman + UI + importmap three.js (CDN)
├── package.json
├── src/
│   ├── main.js                # scene, loader, kamera, UI, render loop
│   ├── lighting.js            # pencahayaan siang/malam
│   ├── walk.js                # mode jalan: tabrakan, tinggi lantai, tangga, batas plafon
│   ├── config.js              # model, bagian bangunan, preset kamera luar & dalam
│   └── interior/
│       ├── index.js           # merakit seluruh interior (tata letak)
│       ├── shell.js           # lantai kayu, plafon, balok, rel lampu, mural, sekat berlis
│       ├── util.js            # helper bentuk dasar, tekstur canvas, palet warna
│       ├── objects/           # satu berkas per objek (bisa dites sendiri)
│       │   ├── kursiPutar.js  kursiTinggi.js  meja.js  counter.js
│       │   ├── sofaPersegi.js sofaPersegiPanjang.js
│       │   ├── kulkasKaca.js  kulkasHitam.js  bannerX.js  gerobak.js
│       │   └── domba.js  kereta.js  tangga.js
│       ├── testScene.js       # scene uji untuk satu objek
│       ├── test-*.js          # halaman uji per objek (sofa, kulkas, banner)
│       ├── test-objek.html    # uji objek apa pun: ?objek=kereta
│       └── test-interior.html # uji seluruh interior
├── public/models/
│   └── ccws_eksterior.glb     # model eksterior
├── blender/
│   ├── CCWS_eksterior_perbaikan.blend
│   └── perbaiki_ccws.py       # skrip perbaikan model (bpy)
└── docs/screenshots/          # hasil render untuk laporan (c* eksterior, i* interior)
```

## Interior

Koordinat interior sama dengan model eksterior (hall x −9..9, z −3.5..3.5; ruang tambahan di belakang, z < −3.5),
jadi tidak perlu transformasi tambahan. Setiap objek (kursi, meja, kereta, domba, dst.) adalah fungsi `buatXxx()` yang
mengembalikan `THREE.Group` dengan titik asal di tengah lantai dan sisi depan menghadap +z. Posisi di `src/interior/index.js`.

Uji satu objek: buka `src/interior/test-objek.html?objek=kereta` lewat server statis (nama = berkas di `objects/`, tanpa `.js`).

Catatan: ukuran dan posisi diperkirakan dari foto lokasi, bukan hasil ukur. Tangga berakhir di bordes karena plafon
ruang tambahan hanya sekitar 3 m. Objek tanpa foto (mis. robot, motor) belum dibuat.

## Status

- [x] Eksterior (fasad, portal, paving, taman, pot, kanopi parkir, pohon)
- [x] Interior (ruang kerja, meja diskusi, kafe + kasir + gerobak, domba, maket kereta, ruang tambahan, tangga, mural OPOP)

## Regenerasi model

```bash
blender --background blender/CCWS_eksterior_perbaikan.blend --python blender/perbaiki_ccws.py
```
(Lihat parameter `GLB_IN` dan `OUT_DIR` di bagian atas skrip.)
