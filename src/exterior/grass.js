import * as THREE from 'three';
import { beriAngin } from './wind.js';

// rumput halaman di luar batas paving yang sudah ada pada model eksterior
export function tambahRumput(scene, ground, batasPaving, root) {
  const frontGroup = new THREE.Group();
  frontGroup.name='rumput_fasad_baru'; scene.add(frontGroup);
  if (!batasPaving || batasPaving.isEmpty()) return {frontGroup};
  let seed = 263;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#657c43'; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 27000; i++) {
    const x = rnd()*512, y = rnd()*512;
    ctx.fillStyle = ['#455d30','#809650','#91a362','#53693a','#6f8647'][Math.floor(rnd()*5)];
    ctx.fillRect(x, y, 1+rnd()*2, 2+rnd()*5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(200, 200); tex.anisotropy = 8;
  ground.material.color.set(0xffffff); ground.material.map = tex; ground.material.needsUpdate = true;
  // bilah rumput beragam warna dan kemiringan, tidak berupa bola hijau
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.026,0,0, 0.026,0,0, 0.013,0.11,0.024,
    -0.026,0,0, 0.013,0.11,0.024, -0.012,0.11,0.024,
    -0.012,0.11,0.024, 0.013,0.11,0.024, 0.012,0.21,0.064
  ],3));
  geo.computeVertexNormals();
  // rumput menyebar melingkar di sekeliling halaman, menipis secara bertahap
  const reach=20, minX=batasPaving.min.x-reach,maxX=batasPaving.max.x+reach;
  const minZ=batasPaving.min.z-reach,maxZ=batasPaving.max.z+reach;
  const count=55000;
  const grass=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,side:THREE.DoubleSide}),count);
  grass.name='rumput_sekeliling_halaman';
  const obj=new THREE.Object3D();
  const colors=[0x718641,0x81944a,0x65793c,0x91a25b,0x768c45].map(c=>new THREE.Color(c));
  const obstacles=[];
  root?.traverse(o=>{if(o.isMesh && /^(parkir_motor__lantai|podium|kanopi_samping__lantai|ruang_tambahan__lantai)/.test(o.name))obstacles.push(new THREE.Box3().setFromObject(o));});
  let i=0;
  for(let attempt=0;attempt<count*14&&i<count;attempt++) {
    const x=minX+rnd()*(maxX-minX),z=minZ+rnd()*(maxZ-minZ);
    const dx=Math.max(batasPaving.min.x-x,0,x-batasPaving.max.x),dz=Math.max(batasPaving.min.z-z,0,z-batasPaving.max.z);
    const distance=Math.hypot(dx,dz);
    if(distance<.10 || obstacles.some(b=>x>b.min.x-.05&&x<b.max.x+.05&&z>b.min.z-.05&&z<b.max.z+.05))continue;
    const noise=.72+.16*Math.sin(x*.41+z*.23)+.12*Math.cos(z*.63-x*.19);
    const fade=1-THREE.MathUtils.smoothstep(distance,2.5,reach);
    if(rnd()>fade*noise)continue;
    const tinggi=(.19+.42*rnd())*(.32+.68*fade);
    obj.position.set(x,ground.position.y+.008,z);obj.rotation.set(0,rnd()*Math.PI*2,0);
    obj.scale.set(.55+rnd()*.50,tinggi,.65+rnd()*.3);obj.updateMatrix();
    grass.setMatrixAt(i,obj.matrix);grass.setColorAt(i,colors[Math.floor(rnd()*colors.length)]);i++;
  }
  grass.count=i;
  grass.instanceMatrix.needsUpdate = true; grass.instanceColor.needsUpdate = true;
  grass.receiveShadow = true; grass.computeBoundingSphere(); scene.add(beriAngin(grass,'rumput'));
  // rumput pendek hanya di strip hijau asli di atas podium, bukan di lantai paving
  const stripsDepan=[];
  root?.traverse(o=>{if(o.isMesh && /^rumput_\d+$/.test(o.name))stripsDepan.push(new THREE.Box3().setFromObject(o));});
  for(const b of stripsDepan) {
    const n=Math.ceil((b.max.x-b.min.x)*(b.max.z-b.min.z)*220);
    const patch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,side:THREE.DoubleSide}),n);
    patch.name='rumput_pendek_fasad';
    for(let i=0;i<n;i++) {
      obj.position.set(b.min.x+.025+rnd()*(b.max.x-b.min.x-.05),b.max.y+.003,b.min.z+.025+rnd()*(b.max.z-b.min.z-.05));
      obj.rotation.set(0,rnd()*Math.PI*2,0);obj.scale.set(.45+rnd()*.25,.18+rnd()*.24,.5);
      obj.updateMatrix();patch.setMatrixAt(i,obj.matrix);patch.setColorAt(i,colors[Math.floor(rnd()*colors.length)]);
    }
    patch.instanceMatrix.needsUpdate=true;patch.instanceColor.needsUpdate=true;
    patch.receiveShadow=true;patch.computeBoundingSphere();frontGroup.add(beriAngin(patch,'rumput'));
  }
  // rumput pendek tidak merata di dalam petak palem, menyisakan tanah di pangkal
  const petak=[];root?.traverse(o=>{if(o.isMesh && (o.name==='tanah_depan_kanopi'||/^petak_pohon_\d+_tanah$/.test(o.name)))petak.push(o);});
  for(const tanahPalem of petak) {
    const b=new THREE.Box3().setFromObject(tanahPalem),c=b.getCenter(new THREE.Vector3());
    const area=(b.max.x-b.min.x)*(b.max.z-b.min.z);
    const matrices=[],warna=[];
    for(let i=0;i<Math.ceil(area*440);i++) {
      const x=b.min.x+.035+rnd()*(b.max.x-b.min.x-.07);
      const z=b.min.z+.035+rnd()*(b.max.z-b.min.z-.07);
      const jarak=Math.hypot(x-c.x,z-c.z);
      const patchiness=.55+.26*Math.sin(x*9+z*4)+.16*Math.cos(z*11-x*3);
      if(jarak<(tanahPalem.name.startsWith('petak_pohon')?.65:.32) || rnd()>patchiness*.82)continue;
      obj.position.set(x,b.max.y+.003,z);obj.rotation.set(0,rnd()*Math.PI*2,0);
      obj.scale.set(.35+rnd()*.45,.12+rnd()*.30,.55);obj.updateMatrix();
      matrices.push(obj.matrix.clone());warna.push(colors[Math.floor(rnd()*colors.length)]);
    }
    const patch=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,side:THREE.DoubleSide}),matrices.length);
    patch.name='rumput_petak_palem';
    matrices.forEach((m,i)=>{patch.setMatrixAt(i,m);patch.setColorAt(i,warna[i]);});
    patch.instanceMatrix.needsUpdate=true;if(patch.instanceColor)patch.instanceColor.needsUpdate=true;
    patch.receiveShadow=true;patch.computeBoundingSphere();frontGroup.add(beriAngin(patch,'rumput'));
  }
  return {frontGroup};
}
