import * as THREE from 'three';

// waktu angin bersama untuk semua tanaman dan bayangan
const waktu = { value: 0 };
export function updateAngin(t) { waktu.value = t; }

// deformasi vertex instanced mesh: pangkal tetap, ujung mengikuti gelombang angin
// perpindahan dihitung dalam koordinat kelompok agar ranting dan daun tetap bersama
function pasangShader(mat, tipe) {
  const rumput = tipe === 'rumput';
  const batas = tipe === 'pohon' ? 'smoothstep(1.6, 9.0, p.y)' : tipe === 'pot' ? 'smoothstep(0.0, 0.5, p.y)' : 'smoothstep(0.02, 1.65, p.y)';
  const amp = tipe === 'pohon' ? '0.16' : tipe === 'pot' ? '0.025' : '0.085';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.waktuAngin = waktu;
    shader.vertexShader = 'uniform float waktuAngin;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 p = (instanceMatrix * vec4(transformed, 1.0)).xyz;
      #else
        vec3 p = transformed;
      #endif
        vec3 wp = (modelMatrix * vec4(p, 1.0)).xyz;
        float gust = 0.55 + 0.25 * sin(waktuAngin * 0.57 + wp.x * 0.12 + wp.z * 0.10);
        float wave = sin(waktuAngin * 1.7 + wp.x * 0.41 + wp.z * 0.27);
        float fine = sin(waktuAngin * 3.1 + wp.z * 1.1 + wp.y * 0.8);
        float weight = ${rumput ? 'pow(clamp(position.y / 0.21, 0.0, 1.0), 1.7)' : batas};
        float bend = weight * ${rumput ? '0.065' : amp} * gust;
        vec3 shift = vec3(bend * (0.35 + wave), 0.0, bend * (0.42 * fine + 0.25 * wave));
        // konversi kembali ke koordinat vertex sebelum matriks instance diterapkan
        #ifdef USE_INSTANCING
        vec3 ix = instanceMatrix[0].xyz;
        vec3 iy = instanceMatrix[1].xyz;
        vec3 iz = instanceMatrix[2].xyz;
        transformed += vec3(dot(shift, ix) / max(dot(ix, ix), 0.000001),
                            dot(shift, iy) / max(dot(iy, iy), 0.000001),
                            dot(shift, iz) / max(dot(iz, iz), 0.000001));
      #else
        transformed += shift;
      #endif
    `);
  };
  mat.customProgramCacheKey = () => 'ccws-angin-' + tipe;
  return mat;
}

// material permukaan dan material bayangan memakai deformasi yang sama
const cache = new WeakMap();
export function beriAngin(mesh, tipe) {
  let jenis = cache.get(mesh.material);
  if (!jenis) { jenis = new Map(); cache.set(mesh.material, jenis); }
  if (!jenis.has(tipe)) {
    const material = pasangShader(mesh.material.clone(), tipe);
    const depth = pasangShader(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: material.side }), tipe);
    const distance = pasangShader(new THREE.MeshDistanceMaterial({ side: material.side }), tipe);
    jenis.set(tipe, { material, depth, distance });
  }
  const { material, depth, distance } = jenis.get(tipe);
  mesh.material = material;
  mesh.customDepthMaterial = depth;
  mesh.customDistanceMaterial = distance;
  // batas culling diberi toleransi gerak angin
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 0.25;
  return mesh;
}
