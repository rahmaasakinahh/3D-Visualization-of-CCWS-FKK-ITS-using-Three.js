"""
perbaiki_ccws.py  -  Perbaikan model eksterior CCWS (OPOP Training Center) berdasarkan 6 foto lokasi.

Cara pakai (di Blender 4.x):  Scripting > Open > pilih file ini > Run Script
  - atur GLB_IN ke file .glb milikmu
  - hasil: <OUT_DIR>/CCWS_eksterior_perbaikan.glb  dan  .blend

Yang diperbaiki / ditambahkan (semua ukuran dalam meter, bisa diubah di bagian PARAMETER):
  1. Paving herringbone warna krem-abu (tekstur dibuat sendiri), diterapkan ke halaman dan parkir
  2. Portal pintu masuk diperbesar (lebih tebal, lebih dalam, lebih tinggi) + papan nama dipindah ke balok portal
  3. Tangga - ramp - tangga, bak tanaman putih di kiri-kanan portal, bendera ILBI (pink-biru)
  4. Podium putih + rumput sintetis + kerikil putih + pot tanaman di depan jendela
  5. Kanopi samping: lantai batu abu, tempat sampah (5 besar + 3 bulat), tiang listrik
  6. Tanah cokelat di sekitar kanopi, pohon besar, palem
"""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Matrix, Vector

# ===================== PARAMETER =====================
GLB_IN = os.environ.get("CCWS_GLB", "/home/claude/ref/caca.glb")
OUT_DIR = os.environ.get("CCWS_OUT", "/home/claude/ref/out")
GROUND_Z = -0.40            # permukaan paving
FLOOR_Z = 0.0               # lantai bangunan (ambang pintu)
DOOR_X = 0.0                # sumbu pintu utama (0 = tepat di tengah fasad; di modelmu asli x=3)
PORTAL_W = 3.6              # lebar bukaan portal antar kolom (m)
PORTAL_COL = 0.55           # tebal kolom portal
PORTAL_D = 1.7              # kedalaman portal dari dinding depan (y = -3.5)
PORTAL_TOP = 3.9            # tinggi atas balok portal
FRONT_Y = -3.5              # bidang dinding depan
BRICK_TILE = 2.4            # ukuran ulang tekstur paving (m); 1 sel = 15 cm, bata 30x15 cm
RANDOM_SEED = 11
# =====================================================

os.makedirs(OUT_DIR, exist_ok=True)
random.seed(RANDOM_SEED)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB_IN)
sc = bpy.context.scene


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in c] + [1.0]


def mat(name, hexcol, rough=0.85, alpha=1.0, metal=0.0, image=None):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(hexcol)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND"
    if image:
        t = m.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = image
        m.node_tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
    return m


def box(name, x0, x1, y0, y1, z0, z1, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.active_object
    o.name = name
    o.scale = (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    return o


def cyl(name, x, y, z0, z1, r, m, r2=None, verts=20):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=(r if r2 is None else r2),
                                    depth=z1 - z0, location=(x, y, (z0 + z1) / 2))
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(m)
    return o


def poly(name, verts, faces, m):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    return o


def delete_prefix(*prefixes):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefixes):
            bpy.data.objects.remove(o, do_unlink=True)


# ===================== 1. PAVING HERRINGBONE =====================
def herringbone_image(n_cells=16, px=32):
    """Pola herringbone batu 20x10 cm (1 sel = 10 cm); tile = n_cells x n_cells sel, mulus diulang."""
    S = n_cells * px
    ys, xs = np.mgrid[0:S, 0:S]
    x = xs / px
    y = ys / px
    cx = (xs // px).astype(int)
    cy = (ys // px).astype(int)
    d = (cy - cx) % 4
    x0 = np.where(d == 3, cx - 1, cx).astype(float)
    x1 = np.where(d == 0, cx + 2, np.where(d == 3, cx + 1, cx + 1)).astype(float)
    y0 = np.where(d == 2, cy - 1, cy).astype(float)
    y1 = np.where(d == 1, cy + 2, np.where(d == 2, cy + 1, cy + 1)).astype(float)
    edge = np.minimum.reduce([x - x0, x1 - x, y - y0, y1 - y])
    mortar = edge < 0.09
    rng = np.random.RandomState(3)
    tint = rng.uniform(0.80, 1.12, size=(n_cells, n_cells))
    warm = rng.uniform(-0.04, 0.05, size=(n_cells, n_cells))
    bid_x = (x0.astype(int) % n_cells)
    bid_y = (y0.astype(int) % n_cells)
    t = tint[bid_y, bid_x]
    w = warm[bid_y, bid_x]
    base = np.stack([0.66 + w, 0.60 + w * 0.6, 0.52 - w * 0.5], axis=-1) * t[..., None]
    grain = rng.uniform(0.94, 1.04, size=(S, S, 1))
    col = base * grain
    col[mortar] = np.array([0.36, 0.33, 0.30])
    rgba = np.ones((S, S, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(col, 0, 1)
    img = bpy.data.images.new("Paving_herringbone", S, S)
    img.pixels = rgba.flatten().tolist()
    img.pack()
    return img




def turf_image(S=512):
    rng = np.random.RandomState(5)
    base = np.array([0.16, 0.42, 0.12])
    n = rng.uniform(0.72, 1.18, size=(S, S, 1))
    streak = rng.uniform(0.85, 1.12, size=(1, S, 1)) * np.ones((S, 1, 1))
    col = base * n * streak
    col[..., 1] += rng.uniform(0.0, 0.08, size=(S, S))
    rgba = np.ones((S, S, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(col, 0, 1)
    img = bpy.data.images.new("Rumput_sintetis_tex", S, S)
    img.pixels = rgba.flatten().tolist()
    img.pack()
    return img


def gravel_image(S=512):
    rng = np.random.RandomState(9)
    g = rng.uniform(0.55, 0.98, size=(S, S, 1))
    spots = (rng.uniform(0, 1, size=(S, S, 1)) > 0.86) * 0.35
    col = np.concatenate([g, g, g * 0.97], axis=-1) - spots
    rgba = np.ones((S, S, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(col, 0, 1)
    img = bpy.data.images.new("Kerikil_tex", S, S)
    img.pixels = rgba.flatten().tolist()
    img.pack()
    return img


def bark_image(W=256, H=512):
    rng = np.random.RandomState(2)
    col = np.ones((H, W, 3)) * np.array([0.93, 0.91, 0.86])
    col *= rng.uniform(0.94, 1.03, size=(H, W, 1))
    for _ in range(70):
        y0 = rng.randint(0, H - 8)
        x0 = rng.randint(0, W - 70)
        col[y0:y0 + rng.randint(3, 8), x0:x0 + rng.randint(25, 70)] = np.array([0.10, 0.09, 0.08])
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(col, 0, 1)
    img = bpy.data.images.new("Kulit_birch_tex", W, H)
    img.pixels = rgba.flatten().tolist()
    img.pack()
    return img


turf_img, gravel_img, bark_img = turf_image(), gravel_image(), bark_image()

paving_img = herringbone_image()
paving_mat = mat("Paving_herringbone", "#ffffff", 0.9, image=paving_img)


def world_uv(obj, tile=BRICK_TILE, rot=45):
    """UV dari koordinat dunia (x,y) supaya paving seragam dan berputar 45 derajat seperti foto."""
    me = obj.data
    uv = me.uv_layers.active or me.uv_layers.new(name="UVMap")
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    mw = obj.matrix_world
    for poly_ in me.polygons:
        for li in poly_.loop_indices:
            v = mw @ me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = ((v.x * c - v.y * s) / tile, (v.x * s + v.y * c) / tile)


for o in bpy.data.objects:
    if o.type == "MESH" and (o.name.startswith("halaman") or o.name.startswith("parkir_mobil__lahan_paving")):
        o.data.materials.clear()
        o.data.materials.append(paving_mat)
        world_uv(o)


# ===================== 1b. FASAD SIMETRIS: PORTAL DI TENGAH GEDUNG =====================
# Susunan asli modelmu: [blok kiri][blok tengah][unit pintu][blok kanan] dengan pintu di x=3.
# Dibuat simetris terhadap x=0: unit pintu digeser ke tengah, blok kiri dan sisi blok tengah dicerminkan ke kanan.
CENTER_SHIFT = 3.0
FLANK_END = -0.85                      # batas kanan sayap jendela kiri (tepi unit pintu)


def fid(o):
    if not o.name.startswith("fasad_depan__"):
        return None
    try:
        return int(o.name.rsplit("_", 1)[1])
    except ValueError:
        return None


def xrange_(o):
    mw = o.matrix_world
    xs = [(mw @ Vector(c)).x for c in o.bound_box]
    return min(xs), max(xs)


def clamp_max_x(o, xmax):
    mw = o.matrix_world
    inv = mw.inverted()
    for v in o.data.vertices:
        w = mw @ v.co
        if w.x > xmax:
            w.x = xmax
            v.co = inv @ w
    o.data.update()


def mirror_copy(o, suffix="_cermin"):
    n = o.copy()
    n.data = o.data.copy()
    n.name = o.name + suffix
    bpy.context.collection.objects.link(n)
    mw = n.matrix_world.copy()
    n.data.transform(mw.inverted() @ Matrix.Scale(-1, 4, (1, 0, 0)) @ mw)
    bm = bmesh.new()
    bm.from_mesh(n.data)
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(n.data)
    bm.free()
    n.data.update()
    return n


facade = [(fid(o), o) for o in bpy.data.objects if fid(o) is not None and 644 <= fid(o) <= 861]
src_mirror = []
removed = set()
for i, o in facade:
    if i <= 715:                                    # blok kiri + pilar talang kiri
        src_mirror.append(o)
    elif 716 <= i <= 777:                           # blok tengah: potong di tepi unit pintu
        lo, hi = xrange_(o)
        if lo >= FLANK_END:
            removed.add(i)
            bpy.data.objects.remove(o, do_unlink=True)
            continue
        if hi > FLANK_END:
            clamp_max_x(o, FLANK_END)
        src_mirror.append(o)
for i, o in facade:
    if i in removed:
        continue
    if 778 <= i <= 798:                             # unit pintu: geser ke tengah
        mw = o.matrix_world.copy()
        o.data.transform(mw.inverted() @ Matrix.Translation((-CENTER_SHIFT, 0, 0)) @ mw)
        o.data.update()
    elif 799 <= i <= 861:                           # blok kanan lama diganti cermin blok kiri
        bpy.data.objects.remove(o, do_unlink=True)
for o in src_mirror:
    mirror_copy(o)
# talang di kanan portal: posisikan simetris dengan sisi kiri
for nm, shift in (("fasad_depan__kolom_1133", 3.0 - 3.955), ("fasad_depan__pipa_air_1134", 2.78 - 4.165)):
    ob = bpy.data.objects.get(nm)
    if ob:
        mw = ob.matrix_world.copy()
        ob.data.transform(mw.inverted() @ Matrix.Translation((shift, 0, 0)) @ mw)
        ob.data.update()

# ===================== 2. PORTAL PINTU MASUK =====================
M_WALL = bpy.data.materials.get("dinding_putih") or mat("dinding_putih", "#f0eee6")
M_STEP = mat("Keramik_krem", "#e6dac6", 0.35)
M_SLATE = mat("Batu_abu", "#5b5f63", 0.7)
M_GRASS = mat("Rumput_sintetis", "#ffffff", 1.0, image=turf_img)
M_GRAVEL = mat("Kerikil_putih", "#ffffff", 1.0, image=gravel_img)
M_POT = mat("Pot_abu", "#3b3d40", 0.6)
M_LEAF = mat("Daun_tanaman", "#2e7a2c", 0.9)
M_TIP = mat("Ujung_daun", "#e3cf3a", 0.9)
M_LEAF2 = mat("Daun_pohon", "#3f8a32", 0.95)
M_TRUNK = mat("Batang_pohon", "#5d4636", 0.95)
M_SOIL = mat("Tanah", "#8a5f3f", 1.0)
M_PINK = mat("Bendera_pink", "#ee94ac", 0.7)
M_BLUE = mat("Bendera_biru", "#3a79c1", 0.7)
M_METAL = mat("Besi_abu", "#7d8186", 0.5, metal=0.4)

delete_prefix("pintu_utama__")

cx = DOOR_X
pw = PORTAL_W / 2
xl0, xl1 = cx - pw - PORTAL_COL, cx - pw
xr0, xr1 = cx + pw, cx + pw + PORTAL_COL
yf = FRONT_Y - PORTAL_D                                    # sisi terdepan portal
box("portal_kolom_kiri", xl0, xl1, yf, FRONT_Y, GROUND_Z, PORTAL_TOP, M_WALL)
box("portal_kolom_kanan", xr0, xr1, yf, FRONT_Y, GROUND_Z, PORTAL_TOP, M_WALL)
box("portal_balok", xl0, xr1, yf, FRONT_Y, 3.05, PORTAL_TOP, M_WALL)
box("portal_plafon", xl1, xr0, yf + 0.02, FRONT_Y, 3.0, 3.06, mat("Plafon_putih", "#e8e6df"))

# teras keramik, tangga - ramp - tangga
box("teras_portal", xl1, xr0, yf, FRONT_Y, GROUND_Z, FLOOR_Z, M_STEP)
ramp_w = 1.0
rx0, rx1 = cx - ramp_w / 2, cx + ramp_w / 2
n_step, rise, tread = 3, 0.13, 0.34
for i in range(n_step):
    top = FLOOR_Z - rise * (i + 1) + 0.0
    yb = yf - tread * (i + 1)
    box(f"tangga_kiri_{i}", xl1, rx0, yb, yb + tread, GROUND_Z, top + rise, M_STEP)
    box(f"tangga_kanan_{i}", rx1, xr0, yb, yb + tread, GROUND_Z, top + rise, M_STEP)
y_ramp = yf - tread * n_step - 0.5
poly("ramp_tengah",
     [(rx0, y_ramp, GROUND_Z), (rx1, y_ramp, GROUND_Z), (rx0, yf, FLOOR_Z), (rx1, yf, FLOOR_Z),
      (rx0, yf, GROUND_Z), (rx1, yf, GROUND_Z)],
     [(0, 1, 3, 2), (0, 2, 4), (1, 5, 3), (2, 3, 5, 4), (0, 4, 5, 1)], M_STEP)
# bak tanaman putih mengapit tangga
for s, (a, b) in (("kiri", (xl0 - 0.9, xl1 - 0.0)), ("kanan", (xr0, xr1 + 0.9))):
    box(f"bak_tanaman_{s}", a, b, yf - 1.3, yf + 0.0, GROUND_Z, 0.62, M_WALL)
    box(f"bak_tanah_{s}", a + 0.12, b - 0.12, yf - 1.18, yf - 0.1, 0.62, 0.66, M_SOIL)

# papan nama: pindahkan ke balok portal dan perbesar
sign = next((o for o in bpy.data.objects if o.name.startswith("fasad_depan__tulisan_opop")), None)
if sign:
    me = sign.data
    mw = sign.matrix_world
    pts = [mw @ v.co for v in me.vertices]
    c = sum(pts, Vector()) / len(pts)
    target = Vector((cx, yf - 0.02, 3.5))
    T = Matrix.Translation(target) @ Matrix.Diagonal((1.35, 1.0, 1.35, 1.0)) @ Matrix.Translation(-c)
    me.transform(mw.inverted() @ T @ mw)
    me.update()

# bendera ILBI di muka kolom portal
for s, xm in (("kiri", (xl0 + xl1) / 2), ("kanan", (xr0 + xr1) / 2)):
    yy = yf - 0.03
    poly(f"bendera_pink_{s}", [(xm - 0.22, yy, 2.55), (xm + 0.22, yy, 2.55), (xm + 0.18, yy, 1.35), (xm - 0.05, yy, 1.05)],
         [(0, 1, 2, 3)], M_PINK)
    poly(f"bendera_biru_atas_{s}", [(xm - 0.22, yy - 0.002, 2.55), (xm + 0.22, yy - 0.002, 2.55), (xm, yy - 0.002, 2.95)],
         [(0, 1, 2)], M_BLUE)
    poly(f"bendera_biru_bawah_{s}", [(xm - 0.22, yy - 0.002, 1.55), (xm + 0.18, yy - 0.002, 1.35), (xm - 0.05, yy - 0.002, 1.05),
                                      (xm - 0.25, yy - 0.002, 1.2)], [(0, 1, 2, 3)], M_BLUE)

# ===================== 3. PODIUM, RUMPUT, KERIKIL, POT =====================
x_min, x_max = -9.4, 9.4
y_pod = FRONT_Y - 1.0                                       # tepi luar podium
gaps = [(xl0 - 0.9, xr1 + 0.9)]                              # area portal + bak tanaman dikosongkan
segs = [(x_min, gaps[0][0]), (gaps[0][1], x_max)]
for i, (a, b) in enumerate(segs):
    box(f"podium_{i}", a, b, y_pod, FRONT_Y - 0.1, GROUND_Z, 0.36, M_WALL)
    world_uv(box(f"rumput_{i}", a + 0.05, b - 0.05, y_pod + 0.1, FRONT_Y - 0.5, 0.36, 0.40, M_GRASS), 0.9, 0)
    world_uv(box(f"kerikil_{i}", a + 0.05, b - 0.05, FRONT_Y - 0.5, FRONT_Y - 0.12, 0.36, 0.40, M_GRAVEL), 0.6, 0)
for i, px_ in enumerate([-8.0, -5.8, -3.8, 3.8, 5.8, 8.0]):
    box(f"pot_{i}", px_ - 0.2, px_ + 0.2, FRONT_Y - 0.55, FRONT_Y - 0.2, 0.40, 0.70, M_POT)
    for k in range(7):
        a = k / 7 * 2 * math.pi + random.uniform(-0.3, 0.3)
        lean = random.uniform(0.04, 0.16)
        hh = random.uniform(0.55, 0.95)
        bx_, by_ = px_ + 0.07 * math.cos(a), FRONT_Y - 0.38 + 0.07 * math.sin(a)
        tx, ty = bx_ + lean * math.cos(a), by_ + lean * math.sin(a)
        wv = 0.045
        nx, ny = -math.sin(a) * wv, math.cos(a) * wv
        poly(f"daun_pot_{i}_{k}",
             [(bx_ - nx, by_ - ny, 0.70), (bx_ + nx, by_ + ny, 0.70),
              (tx + nx * 0.5, ty + ny * 0.5, 0.70 + hh * 0.85), (tx - nx * 0.5, ty - ny * 0.5, 0.70 + hh * 0.85)],
             [(0, 1, 2, 3)], M_LEAF)
        poly(f"ujung_daun_{i}_{k}",
             [(tx - nx * 0.5, ty - ny * 0.5, 0.70 + hh * 0.85), (tx + nx * 0.5, ty + ny * 0.5, 0.70 + hh * 0.85),
              (tx, ty, 0.70 + hh)], [(0, 1, 2)], M_TIP)

# ===================== 4. KANOPI SAMPING: LANTAI, TONG SAMPAH, TIANG =====================
for o in bpy.data.objects:
    if o.name.startswith("kanopi_samping__lantai"):
        o.data.materials.clear()
        o.data.materials.append(M_SLATE)
CZ = -0.10                                                   # permukaan lantai kanopi


def wheelie(tag, x, y, col_hex, lid_hex):
    m_body = mat(f"Bin_{tag}", col_hex, 0.45)
    m_lid = mat(f"BinLid_{tag}", lid_hex, 0.45)
    w, d, h = 0.58, 0.72, 0.98
    box(f"tong_{tag}", x - w / 2, x + w / 2, y - d / 2, y + d / 2, CZ + 0.08, CZ + h, m_body)
    box(f"tutup_{tag}", x - w / 2 - 0.02, x + w / 2 + 0.02, y - d / 2 - 0.02, y + d / 2 + 0.02, CZ + h, CZ + h + 0.08, m_lid)
    box(f"label_{tag}", x - 0.17, x + 0.17, y - d / 2 - 0.012, y - d / 2, CZ + 0.45, CZ + 0.85, mat("Label_putih", "#f2f1ea", 0.6))
    for sx in (-1, 1):
        cyl(f"roda_{tag}_{sx}", x + sx * 0.25, y + d / 2 - 0.05, CZ, CZ + 0.2, 0.1, M_POT, verts=12).rotation_euler = (0, math.radians(90), 0)


bins = [("biru", "#1c4a9c", "#173d82"), ("hitam", "#2c2f33", "#202226"), ("hijau", "#1f6b3c", "#195630"),
        ("kuning", "#e9c91c", "#d4b216"), ("merah", "#b6202a", "#98181f")]
bx0, by = -12.55, 1.35
for i, (t, c1, c2) in enumerate(bins):
    wheelie(t, bx0 + i * 0.66, by, c1, c2)

rack_x = -13.05
box("rak_tong_bulat", rack_x - 0.25, rack_x + 0.25, -0.95 - 0.04, -0.95 + 0.04, CZ + 0.30, CZ + 0.34, M_METAL)
for i, (t, c1) in enumerate((("B3", "#c8202b"), ("NonOrganik", "#e3b21b"), ("Organik", "#2ea043"))):
    m = mat(f"Bin_bulat_{t}", c1, 0.4)
    yy = -0.95 + (i - 1) * 0.42
    cyl(f"tong_bulat_{t}", rack_x, yy, CZ + 0.34, CZ + 0.95, 0.2, m, r2=0.23)
    cyl(f"tutup_bulat_{t}", rack_x, yy, CZ + 0.95, CZ + 1.02, 0.24, m, r2=0.21)

cyl("tiang_listrik", -11.35, -1.55, CZ, 5.5, 0.07, mat("Beton_tiang", "#9a9890", 0.8))
box("alas_tiang", -11.5, -11.2, -1.7, -1.4, CZ, CZ + 0.15, mat("Beton_alas", "#bdbbb2", 0.9))

# ===================== 5. TANAH, POHON, PALEM =====================
box("tanah_utara_kanopi", -14.2, -8.0, 1.9, 7.0, GROUND_Z + 0.01, GROUND_Z + 0.03, M_SOIL)
box("tanah_depan_kanopi", -13.6, -9.0, -3.4, -1.9, GROUND_Z + 0.01, GROUND_Z + 0.03, M_SOIL)
box("tanah_samping_portal_kiri", xl0 - 3.0, xl0 - 0.9, yf - 0.3, yf + 0.0, GROUND_Z + 0.01, GROUND_Z + 0.02, M_SOIL)


def tree(tag, x, y, h, spread, trunk_r=0.28):
    cyl(f"pohon_batang_{tag}", x, y, GROUND_Z, GROUND_Z + h * 0.55, trunk_r, M_TRUNK, r2=trunk_r * 0.55, verts=10)
    cyl(f"pohon_akar_{tag}", x, y, GROUND_Z, GROUND_Z + 0.5, trunk_r * 1.5, M_TRUNK, r2=trunk_r * 0.95, verts=10)
    for k in range(7):
        a = random.uniform(0, 2 * math.pi)
        r = random.uniform(0, spread * 0.6)
        zz = GROUND_Z + h * random.uniform(0.62, 0.95)
        rad = spread * random.uniform(0.38, 0.6)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=rad,
                                              location=(x + r * math.cos(a), y + r * math.sin(a), zz))
        t = bpy.context.active_object
        t.name = f"pohon_tajuk_{tag}_{k}"
        t.scale.z = 0.75
        bpy.ops.object.transform_apply(scale=True)
        for v in t.data.vertices:                      # sedikit acak supaya organik
            v.co += Vector((random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12), random.uniform(-0.1, 0.1)))
        for pl in t.data.polygons:
            pl.use_smooth = True
        t.data.materials.append(M_LEAF2)




M_BARK = mat("Kulit_birch", "#ffffff", 0.9, image=bark_img)
M_BIRCH_A = mat("Daun_birch_1", "#86b238", 0.9)
M_BIRCH_B = mat("Daun_birch_2", "#a6c94c", 0.9)
for _m in (M_BIRCH_A, M_BIRCH_B):
    _m.use_backface_culling = False


def limb(name, p0, p1, r0, r1):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r0, radius2=r1, depth=d.length, location=(p0 + p1) / 2)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(M_BARK)
    return o


def birch(tag, x, y, h=8.0):
    """Pohon birch (batang putih bergaris hitam, daun kecil hijau muda) - dibuat procedural."""
    gz = GROUND_Z
    lx, ly = random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5)
    mid = (x + lx * 0.4, y + ly * 0.4, gz + h * 0.5)
    top = (x + lx, y + ly, gz + h)
    limb(f"birch_batang_{tag}_1", (x, y, gz), mid, 0.17, 0.11)
    limb(f"birch_batang_{tag}_2", mid, top, 0.11, 0.03)
    verts_a, faces_a, verts_b, faces_b = [], [], [], []

    def leaves(center, n, spread):
        for _ in range(n):
            c = Vector(center) + Vector((random.uniform(-spread, spread), random.uniform(-spread, spread),
                                         random.uniform(-spread * 0.7, spread * 0.7)))
            u = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-0.5, 0.5))).normalized() * 0.26
            v = u.cross(Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1)))).normalized() * 0.17
            vs, fs = (verts_a, faces_a) if random.random() < 0.5 else (verts_b, faces_b)
            k = len(vs)
            vs.extend([tuple(c + u), tuple(c + v), tuple(c - u), tuple(c - v)])
            fs.append((k, k + 1, k + 2, k + 3))

    for k in range(7):
        t = 0.42 + 0.08 * k
        org = Vector((x + lx * t * t, y + ly * t * t, gz + h * t))
        a = random.uniform(0, 2 * math.pi)
        L = h * 0.30 * (1.15 - t * 0.7)
        tip = org + Vector((L * math.cos(a), L * math.sin(a), L * 0.75))
        limb(f"birch_ranting_{tag}_{k}", org, tip, 0.04, 0.012)
        leaves(tip, 48, 0.8)
    leaves(top, 70, 1.0)
    for vs, fs, m, nm in ((verts_a, faces_a, M_BIRCH_A, "A"), (verts_b, faces_b, M_BIRCH_B, "B")):
        me = bpy.data.meshes.new(f"birch_daun_{tag}_{nm}")
        me.from_pydata(vs, [], fs)
        me.update()
        ob = bpy.data.objects.new(me.name, me)
        bpy.context.collection.objects.link(ob)
        me.materials.append(m)

def palm(tag, x, y, h=1.7):
    for k in range(9):
        a = k / 9 * 2 * math.pi
        poly(f"palem_{tag}_{k}",
             [(x, y, GROUND_Z + 0.5), (x + 0.07 * math.cos(a + 1.57), y + 0.07 * math.sin(a + 1.57), GROUND_Z + 0.5),
              (x + 0.9 * math.cos(a), y + 0.9 * math.sin(a), GROUND_Z + h * 0.45)], [(0, 1, 2)], M_LEAF)


tree("kanopi_utara", -11.6, 3.2, 9.0, 3.6)
birch("barat_1", -15.5, -5.5, 8.0)
birch("belakang_1", -4.0, 14.0, 9.0)
birch("belakang_2", 6.0, 15.0, 8.5)
birch("belakang_3", -10.0, 11.5, 7.5)
birch("belakang_4", 12.0, 11.0, 8.0)
birch("kanan_1", 14.5, -2.0, 7.5)
palm("pintu_samping", -8.2, -4.9)
palm("pintu_samping_2", -8.7, -5.4)

# ===================== 6. CAHAYA & KAMERA (hanya di .blend) =====================
sun = bpy.data.lights.new("Matahari", "SUN")
sun.energy = 4
so = bpy.data.objects.new("Matahari", sun)
sc.collection.objects.link(so)
so.rotation_euler = (math.radians(50), 0, math.radians(-35))
cam = bpy.data.cameras.new("Kamera")
cam.lens = 28
co = bpy.data.objects.new("Kamera", cam)
sc.collection.objects.link(co)
co.location = (3, -24, 5)
co.rotation_euler = (math.radians(84), 0, 0)
sc.camera = co
w = bpy.data.worlds.new("Langit")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.5, 0.68, 0.9, 1)
sc.world = w

# ===================== 7. EKSPOR =====================
glb = os.path.join(OUT_DIR, "CCWS_eksterior_perbaikan.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True)
print("GLB:", glb)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "CCWS_eksterior_perbaikan.blend"))
print("BLEND tersimpan")
