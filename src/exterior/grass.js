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
  const width = batasPaving.max.x - batasPaving.min.x;
  const depth = 5.5;
  // empat strip hijau di luar batas halaman; tidak menutupi paving atau bangunan
  const strips = [
    [batasPaving.min.x,batasPaving.max.x,batasPaving.max.z+0.12,batasPaving.max.z+depth],
    [batasPaving.min.x-4,batasPaving.min.x-0.12,batasPaving.min.z,batasPaving.max.z],
    [batasPaving.max.x+0.12,batasPaving.max.x+4,batasPaving.min.z,batasPaving.max.z],
    [batasPaving.min.x,batasPaving.max.x,batasPaving.min.z-5,batasPaving.min.z-0.12]
  ];
  const weights = strips.map(([x0,x1,z0,z1])=>(x1-x0)*(z1-z0));
  const total = weights.reduce((a,b)=>a+b,0);
  const count = Math.min(55000, Math.ceil(total * 95));
  const grass = new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,side:THREE.DoubleSide}),count);
  grass.name = 'rumput_sekeliling_halaman';
  const obj = new THREE.Object3D();
  const colors = [0x607a38,0x829747,0x536b31,0x94a459,0x6a853c].map(c=>new THREE.Color(c));
  for (let i=0;i<count;i++) {
    let pick=rnd()*total, j=0; while(j<weights.length-1 && pick>weights[j]) {pick-=weights[j];j++;}
    const [x0,x1,z0,z1]=strips[j];
    obj.position.set(x0+rnd()*(x1-x0), ground.position.y+0.008, z0+rnd()*(z1-z0));
    obj.rotation.set(0,rnd()*Math.PI*2,0); obj.scale.set(0.65+rnd()*0.7,0.4+rnd()*0.65,1);
    obj.updateMatrix(); grass.setMatrixAt(i,obj.matrix); grass.setColorAt(i,colors[Math.floor(rnd()*colors.length)]);
  }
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
  const tanahPalem=root?.getObjectByName('tanah_depan_kanopi');
  if(tanahPalem) {
    const b=new THREE.Box3().setFromObject(tanahPalem),c=b.getCenter(new THREE.Vector3());
    const area=(b.max.x-b.min.x)*(b.max.z-b.min.z);
    const matrices=[],warna=[];
    for(let i=0;i<Math.ceil(area*440);i++) {
      const x=b.min.x+.035+rnd()*(b.max.x-b.min.x-.07);
      const z=b.min.z+.035+rnd()*(b.max.z-b.min.z-.07);
      const jarak=Math.hypot(x-c.x,z-c.z);
      const patchiness=.55+.26*Math.sin(x*9+z*4)+.16*Math.cos(z*11-x*3);
      if(jarak<.32 || rnd()>patchiness)continue;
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
