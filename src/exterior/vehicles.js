import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { M, box, rbox, cyl, bar, grp } from '../interior/util.js';
const rubber=M(0x1c1e20,.91),metal=M(0xaeb5bb,.35,{metalness:.72}),black=M(0x26282b,.65),glass=M(0x24343b,.19,{metalness:.22}),red=M(0x991c20,.26),white=M(0xdfeaf2,.22),dark=M(0x15181b,.85);
function wheel(r,w,x,y,z,g,axis='x'){
 const t=cyl(r,r,w,x,y,z,rubber,g,32);if(axis==='x')t.rotation.z=Math.PI/2;else t.rotation.x=Math.PI/2;
 for(const s of [-1,1]){const xx=x+(axis==='x'?s*w*.51:0),zz=z+(axis==='z'?s*w*.51:0);const rim=cyl(r*.69,r*.69,.024,xx,y,zz,metal,g,24);if(axis==='x')rim.rotation.z=Math.PI/2;else rim.rotation.x=Math.PI/2;const hub=cyl(r*.22,r*.22,.034,xx,y,zz,black,g,12);if(axis==='x')hub.rotation.z=Math.PI/2;else hub.rotation.x=Math.PI/2;}
}
// skuter dengan panel melengkung, jok, roda, spion, lampu dan suspensi
export function buatMotor(color){const g=grp(),paint=M(color,.37,{metalness:.22});g.name='motor_skuter';
 wheel(.255,.115,0,.255,.65,g);wheel(.255,.13,0,.255,-.64,g);
 rbox(.41,.34,.78,.10,0,.54,-.39,paint,g);rbox(.43,.11,.70,.05,0,.78,-.39,black,g);
 rbox(.32,.12,.48,.04,0,.32,.13,black,g);rbox(.29,.46,.31,.08,0,.65,.48,paint,g);
 const shield=rbox(.43,.54,.15,.065,0,.77,.59,paint,g);shield.rotation.x=-.16;
 rbox(.38,.17,.20,.045,0,1.02,.52,paint,g);rbox(.28,.10,.05,.023,0,1.03,.64,white,g);rbox(.24,.075,.05,.02,0,.65,-.79,red,g);
 for(const s of [-1,1]){bar([s*.065,.27,.65],[s*.075,.77,.43],.025,metal,g);bar([s*.19,1.04,.48],[s*.29,1.05,.44],.027,black,g);bar([s*.14,1.04,.49],[s*.32,1.24,.45],.010,metal,g);const m=rbox(.13,.07,.055,.02,s*.34,1.25,.45,black,g);m.rotation.y=s*.15;}
 rbox(.11,.10,.37,.035,.20,.30,-.45,metal,g);bar([-.08,.32,-.10],[-.22,.02,-.17],.015,black,g);g.userData.collider=g.children.find(o=>o.geometry?.type==='RoundedBoxGeometry')||g.children[0];return g;
}
// aset mobil dari library vinish.dev; tidak ada model mobil buatan sendiri
const sumberMobil = {
 hatchback:'hot-hatchback.glb',
 sedan:'sport-sedan.glb',
 suv:'luxury-suv.glb',
 executive:'executive-sedan.glb'
};
const cacheMobil = new Map();
const loaderMobil = new GLTFLoader();
async function ambilGlb(url) {
 const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new Error('http '+response.status);
 const data=await response.arrayBuffer();
 if(data.byteLength<20 || new DataView(data).getUint32(0,true)!==0x46546c67)throw new Error('bukan glb');
 return (await loaderMobil.parseAsync(data,new URL('.',url).href)).scene;
}
function muatMobil(jenis) {
 if(!cacheMobil.has(jenis)) {
  const file=sumberMobil[jenis];
  cacheMobil.set(jenis,(async()=>{
   try {return await ambilGlb(new URL('../assets/vehicles/'+file,import.meta.url).href);}
   catch {return await ambilGlb('https://models.vinish.dev/realistic-cars/'+file);}
  })());
 }
 return cacheMobil.get(jenis);
}
async function pasangMobilLibrary(group,slot,jenis) {
 try {
  const obj=(await muatMobil(jenis)).clone(true);
  const pivot=new THREE.Group();pivot.add(obj);
  pivot.updateMatrixWorld(true);
  let b=new THREE.Box3().setFromObject(pivot),size=b.getSize(new THREE.Vector3());
  if(size.x>size.z) obj.rotation.y+=Math.PI/2;
  pivot.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(pivot);size=b.getSize(new THREE.Vector3());
  if(b.isEmpty() || ![size.x,size.y,size.z].every(v=>Number.isFinite(v)&&v>.001))throw new Error('ukuran model tidak valid');
  // sesuaikan hanya bila model terlalu besar untuk petak, pertahankan proporsi asli
  const skala=Math.min(1,(slot.length-.55)/size.z,(slot.width-.45)/size.x);
  const c=b.getCenter(new THREE.Vector3());obj.position.sub(new THREE.Vector3(c.x,b.min.y,c.z));pivot.scale.setScalar(skala);
  const holder=grp();holder.name='mobil_parkir_'+jenis;holder.position.set(slot.x,slot.y+.012,slot.z);holder.rotation.y=Math.PI;
  obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  holder.add(pivot);group.add(holder);
  const collider=new THREE.Mesh(new THREE.BoxGeometry(size.x*skala,size.y*skala,size.z*skala),new THREE.MeshBasicMaterial({visible:false}));
  collider.position.y=size.y*skala/2;holder.add(collider);holder.updateMatrixWorld(true);
  holder.userData.sumber='vinish.dev/'+sumberMobil[jenis];
  return collider;
 }catch(err){
  // jangan tampilkan mobil pengganti buatan sendiri jika unduhan gagal
  console.warn('aset mobil '+jenis+' belum tersedia; unduh dengan unduh-aset-mobil.ps1',err);
  return null;
 }
}
// kendaraan diam di parkir; posisi mobil mengikuti pusat garis parkir
export function tambahKendaraan(scene,skala,slots=[]){
 const group=grp(0,0,0,0,scene);group.name='kendaraan_parkir';const colliders=[];
 const pending=[];
 for(const [index,jenis] of [[1,'sedan'],[2,'suv'],[7,'executive'],[8,'hatchback']]){
  if(slots[index])pending.push(pasangMobilLibrary(group,slots[index],jenis));
 }
 const colors=[0xededeb,0x272b2f,0x34383b,0x424a50,0x8d282b,0xbcbdbb,0x192a3a];
 for(let i=0;i<10;i++){const m=buatMotor(colors[i%colors.length]);m.position.set((-22.9+i*.82)*skala.x,-.18,-4.0*skala.z);m.rotation.y=Math.PI+(i%3-1)*.11;group.add(m);colliders.push(m.userData.collider);}
 const ready=Promise.all(pending).then(items=>items.filter(Boolean));
 return {group,colliders,ready};
}
