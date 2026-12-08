# CCWS STP ITS – Model 3D (Final Project Grafika Komputer)

Model 3D gedung **CCWS STP ITS / OPOP Training Center** (Jl. Teknik Kimia, Keputih, Sukolilo, Surabaya).
Dimodelkan di **Blender**, diekspor ke **glTF (.glb)**, ditampilkan interaktif dengan **three.js**.

Kelompok: Ara, Ama, Caca

## Menjalankan

Butuh server statis (module ES tidak bisa dibuka lewat `file://`).

```bash
npm start          # atau: npx serve . -l 5173
# buka http://localhost:5173
```

Alternatif: `python -m http.server 5173`, atau VS Code extension *Live Server*.

## Fitur viewer

| Aspek | Implementasi |
|---|---|
| Modeling | Blender → `public/models/ccws_eksterior.glb` |
| Transformasi & kamera | OrbitControls, preset kamera (depan/kiri/kanan/belakang/atas) dengan animasi halus |
| Pencahayaan | Hemisphere + directional light (bayangan PCF soft), slider tinggi & arah matahari, mode malam + lampu portal |
| Tekstur | Paving herringbone, rumput, kerikil, kulit pohon birch (packed texture di .glb) |
| Ekstra | Mode jalan (WASD + mouse, tabrakan dinding, naik tangga/ramp), wireframe, auto-rotate, toggle bayangan, loading bar, slot interior |

## Struktur folder

```
ccws-3d-its/
├── index.html                 # halaman + UI + importmap three.js (CDN)
├── package.json
├── src/
│   ├── main.js                # scene, loader, kamera, UI, render loop
│   ├── lighting.js            # pencahayaan siang/malam
│   └── config.js              # daftar model & preset kamera
├── public/models/
│   ├── ccws_eksterior.glb     # model eksterior (sudah jadi)
│   └── interior/              # TODO: ccws_interior.glb
├── blender/
│   ├── CCWS_eksterior_perbaikan.blend
│   └── perbaiki_ccws.py       # skrip perbaikan model (bpy)
└── docs/screenshots/          # hasil render untuk laporan
```

## Status

- [x] Eksterior (fasad, portal, paving, taman, pot, kanopi parkir, pohon)
- [ ] Interior → taruh hasil export di `public/models/interior/ccws_interior.glb`, lalu isi `MODELS.interior` di `src/config.js`

## Regenerasi model

```bash
blender --background blender/CCWS_eksterior_perbaikan.blend --python blender/perbaiki_ccws.py
```
(Lihat parameter `GLB_IN` dan `OUT_DIR` di bagian atas skrip.)
