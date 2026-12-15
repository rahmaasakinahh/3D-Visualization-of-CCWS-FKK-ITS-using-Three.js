import * as THREE from 'three';
import { M, rng, canvasTex } from '../interior/util.js';
import { beriAngin } from './wind.js';

// tekstur kulit batang dengan retakan memanjang dan variasi warna
const bark = canvasTex(256, 512, (c,w,h) => {
  const r=rng(23); c.fillStyle='#67513a'; c.fillRect(0,0,w,h);
  for(let i=0;i<520;i++) { const x=r()*w,y=r()*h; c.strokeStyle=['#302b22','#8e7656','#584536','#a08b6c'][i%4]; c.globalAlpha=0.2+r()*0.55; c.lineWidth=0.5+r()*3; c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8*r()-4,y+25,x+9*r()-4,y+65,x+5*r()-2,y+90+r()*100);c.stroke(); }
  c.globalAlpha=1;
}, true);
const wood=M(0xffffff,0.95,{map:bark,bumpMap:bark,bumpScale:.035});
const leafmat=M(0xffffff,0.82,{side:THREE.DoubleSide});
// bentuk helai daun melengkung, bukan massa bola
const leafgeo = new THREE.BufferGeometry();
leafgeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.32,.3,0,0,.38,.08,.32,.3,0,-.23,.72,0,0,.78,.08,.23,.72,0,0,1,0],3));
leafgeo.setIndex([0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6]);leafgeo.computeVertexNormals();
const branchgeo = new THREE.CylinderGeometry(.52,1,1,9,1);
const up=new THREE.Vector3(0,1,0);
const dummy=new THREE.Object3D();
const palette=[0x294823,0x355b2a,0x436b30,0x557c37,0x638944,0x74964b].map(c=>new THREE.Color(c));
function branch(a,b,r,parts){const d=b.clone().sub(a);dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();parts.push(dummy.matrix.clone());}
const palettePohon=[0x223c1d,0x2b4c24,0x375a29,0x466933,0x53773b,0x648346].map(c=>new THREE.Color(c));
function leaf(p,axis,size,r,parts){dummy.position.copy(p);dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.rotateY(r()*Math.PI*2);dummy.scale.set(size*(.8+r()*.35),size, size);dummy.updateMatrix();parts.push([dummy.matrix.clone(),palettePohon[Math.floor(r()*palettePohon.length)]]);}
function instances(name,geo,mat,parts,colors=false){const m=new THREE.InstancedMesh(geo,mat,parts.length);m.name=name;parts.forEach((v,i)=>{m.setMatrixAt(i,colors?v[0]:v);if(colors)m.setColorAt(i,v[1]);});m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m;}
// tabung meruncing kontinu dengan cincin halus mengikuti kurva batang
function kayuKontinu(paths) {
 const pos=[], uv=[], ind=[];
 for(const {points,radii,phase=0,flare=0} of paths) {
  const curve=new THREE.CatmullRomCurve3(points), steps=Math.max(12,points.length*8), sides=16;
  const frames=curve.computeFrenetFrames(steps,false), start=pos.length/3;
  for(let i=0;i<=steps;i++) {
   const t=i/steps, q=curve.getPointAt(t), k=t*(radii.length-1), j=Math.min(radii.length-2,Math.floor(k));
   const radius=THREE.MathUtils.lerp(radii[j],radii[j+1],k-j);
   for(let a=0;a<=sides;a++) {
    const theta=a/sides*Math.PI*2;
    const ripple=1+.045*Math.sin(theta*5+phase+t*3)+flare*Math.exp(-t*17)*(.5+.5*Math.sin(theta*5+phase));
    const v=q.clone().addScaledVector(frames.normals[i],Math.cos(theta)*radius*ripple).addScaledVector(frames.binormals[i],Math.sin(theta)*radius*ripple);
    pos.push(v.x,v.y,v.z);uv.push(a/sides,t*curve.getLength()/2);
    if(i<steps&&a<sides){const x=start+i*(sides+1)+a;ind.push(x,x+1,x+sides+1,x+1,x+sides+2,x+sides+1);}
   }
  }
  // tutup ujung kecil agar tidak terlihat seperti pipa berlubang
  const last=start+steps*(sides+1), center=pos.length/3, q=curve.getPointAt(1);pos.push(q.x,q.y,q.z);uv.push(.5,1);
  for(let a=0;a<sides;a++)ind.push(last+a,last+a+1,center);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();geo.computeBoundingSphere();
 const m=new THREE.Mesh(geo,wood);m.castShadow=m.receiveShadow=true;m.name='batang_akar_dan_cabang_kontinu';return m;
}
// pohon tropis dengan batang meruncing utuh, akar tertanam, dan tajuk rimbun
export function buatPohon(height,spread,seed){
 const r=rng(seed),g=new THREE.Group(),parts=[],leaves=[],paths=[];g.name='pohon_tropis';
 const v=(x,y,z)=>new THREE.Vector3(x,y,z); const p0=v(0,0,0),p1=v(.09*height*(r()-.5),height*.30,.08*height*(r()-.5)),p2=v(.07*height*(r()-.5),height*.57,.07*height*(r()-.5)),p3=v(.12*height*(r()-.5),height*.80,.12*height*(r()-.5));
 paths.push({points:[v(0,-.13,0),p0.clone().add(v(0,height*.10,0)),p1,p2,p3],radii:[height*.062,height*.044,height*.036,height*.024,height*.006],phase:seed,flare:.48});
 // akar pendek asimetris, melebar di pangkal lalu menghilang ke bawah tanah
 for(let i=0;i<4+seed%3;i++) {
  const a=i*2.399+r()*.5, len=height*(.047+r()*.04), dx=Math.cos(a),dz=Math.sin(a);
  paths.push({points:[v(dx*height*.018,height*.13,dz*height*.018),v(dx*len*.40,height*.035,dz*len*.40),v(dx*len*.75,-.018,dz*len*.75),v(dx*len,-height*.045,dz*len)],radii:[height*.018,height*.021,height*.010,.005],phase:a});
 }
 for(let i=0;i<13;i++){
  const a=i*2.399+r()*.5,level=i/12,origin=p1.clone().lerp(p3,level*.85),reach=spread*(.56+.38*r())*(1-.22*level);
  const mid=origin.clone().add(v(Math.cos(a)*reach*.50,height*(.10+r()*.06),Math.sin(a)*reach*.50));
  const end=v(Math.cos(a)*reach,height*(.61+.30*level+r()*.06),Math.sin(a)*reach);
  paths.push({points:[origin,origin.clone().lerp(mid,.45).add(v(0,-height*.025,0)),mid,end],radii:[height*(.022+.009*(1-level)),height*.014,height*.010,height*.003],phase:a});
  for(let j=0;j<7;j++){
   const az=a+(r()-.5)*2.5,base=mid.clone().lerp(end,.25+j*.115),tip=base.clone().add(v(Math.cos(az)*spread*(.12+r()*.22),height*(.04+r()*.11),Math.sin(az)*spread*(.12+r()*.22)));
   paths.push({points:[base,base.clone().lerp(tip,.48).add(v(0,-height*.012,0)),tip],radii:[height*.006,height*.0035,height*.0009],phase:az});
   // sebaran helai daun di sepanjang ranting; tidak ada geometri bola untuk tajuk
   for(let k=0;k<85;k++){const t=r(),ang=r()*Math.PI*2,rad=Math.sqrt(r())*spread*.21,pt=base.clone().lerp(tip,t).add(v(Math.cos(ang)*rad,(r()-.5)*height*.13,Math.sin(ang)*rad));leaf(pt,v(Math.cos(ang),.15+r()*.9,Math.sin(ang)),.16+r()*.15,r,leaves);}
  }
 }
 g.add(beriAngin(kayuKontinu(paths),'pohon'),beriAngin(instances('helai_daun',leafgeo,leafmat,leaves,true),'pohon'));
 // penghalang sederhana untuk batang saja; daun tidak menghalangi navigasi
 const collider=new THREE.Mesh(new THREE.CylinderGeometry(height*.043,height*.055,height*.48,10),new THREE.MeshBasicMaterial({visible:false}));collider.position.y=height*.24;collider.name='collider_batang';g.add(collider);g.userData.colliders=[collider];return g;
}
// rumpun palem: batang pendek melengkung dan pelepah menyebar dari beberapa ketinggian
const palmLeafMat = M(0xffffff, .78, {side:THREE.DoubleSide});
const rachisMat = M(0x7f9250, .9);
function daunPanjang(p, axis, panjang, lebar, r, parts) {
  dummy.position.copy(p);
  dummy.quaternion.setFromUnitVectors(up, axis.clone().normalize());
  dummy.rotateY((r()-.5)*.45);
  dummy.scale.set(lebar, panjang, panjang*.48);
  dummy.updateMatrix();
  parts.push([dummy.matrix.clone(),palette[1+Math.floor(r()*4)]]);
}
export function buatPalem(seed,height=1.65) {
  const r=rng(seed), g=new THREE.Group(), trunks=[], fronds=[], leaves=[];
  g.name='palem_rumpun';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  for(let stem=0;stem<7;stem++) {
    const a=stem*2.399, h=height*(.38+r()*.62), dx=Math.cos(a), dz=Math.sin(a);
    const base=v(dx*.11,0,dz*.11), mid=v(dx*.18,h*.43,dz*.18), top=v(dx*.33,h*.77,dz*.33);
    branch(base,mid,.035,trunks); branch(mid,top,.027,trunks);
    for(let f=0;f<9;f++) {
      const az=f*2*Math.PI/9+a+r()*.25, len=(.68+r()*.32)*height*.72;
      const tilt=(r()-.4)*.38;
      const point=t=>top.clone().add(v(Math.cos(az)*len*t, len*(Math.sin(Math.PI*t)*(.37+tilt)-.26*t*t), Math.sin(az)*len*t));
      let prev=top.clone();
      for(let k=1;k<=19;k++) {
        const t=k/19, pt=point(t);
        branch(prev,pt,.007*(1-t)+.0015,fronds); prev=pt;
        for(const side of [-1,1]) {
          const ang=az+side*(.85+.55*t), l=(.075+.23*Math.sin(Math.PI*t)**.8)*height/1.65;
          daunPanjang(pt,v(Math.cos(ang),-.38-.45*t,Math.sin(ang)),l,l*.32,r,leaves);
        }
      }
    }
  }
  g.add(instances('batang_palem',branchgeo,wood,trunks));
  g.add(beriAngin(instances('pelepah_palem',branchgeo,rachisMat,fronds),'palem'));
  g.add(beriAngin(instances('anak_daun_palem',leafgeo,palmLeafMat,leaves,true),'palem'));
  return g;
}

// tanaman kecil tetap memakai pot asli dari glb; hanya helai daunnya diganti
function buatTanamanPot(seed) {
  const r=rng(seed), g=new THREE.Group(), leaves=[];
  for(let i=0;i<15;i++) {
    const a=i*2.399, length=.24+r()*.27;
    daunPanjang(new THREE.Vector3(Math.cos(a)*.025,0,Math.sin(a)*.025),
      new THREE.Vector3(Math.cos(a)*(.28+r()*.45),.8+r()*.35,Math.max(-.16,Math.sin(a)*(.28+r()*.45))),length,length*.25,r,leaves);
  }
  g.add(beriAngin(instances('daun_tanaman_pot',leafgeo,palmLeafMat,leaves,true),'pot'));
  return g;
}

// batas horizontal mesh di koordinat dunia, termasuk skala glb
function diDalam(b,x,z,pad=0) {
  return b && x>=b.min.x-pad && x<=b.max.x+pad && z>=b.min.z-pad && z<=b.max.z+pad;
}

// pohon di area tanah yang tersedia, bukan di atas paving atau bangunan
export function tambahVegetasi(root,scene,skala) {
  const old=[], trunks=[], pots=[], areas={};
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const n=o.name;
    if(/^(birch_|pohon_|palem_pintu_samping|daun_pot_|ujung_daun_)/.test(n)) {
      old.push(o);
      if(/^birch_batang_.*_1$|^pohon_batang_/.test(n)) {
        const b=new THREE.Box3().setFromObject(o), c=b.getCenter(new THREE.Vector3());
        trunks.push({name:n,x:c.x,y:b.min.y,z:c.z});
      }
    }
    if(/^pot_\d+$/.test(n)) pots.push(new THREE.Box3().setFromObject(o));
    if(/^(halaman__paving|parkir_mobil__lahan_paving|parkir_motor__lantai|tanah_depan_kanopi|tanah_utara_kanopi)/.test(n)) areas[n]=new THREE.Box3().setFromObject(o);
  });
  old.forEach(o=>o.removeFromParent());
  const g=new THREE.Group(), potGroup=new THREE.Group(), colliders=[], planted=[];
  g.name='vegetasi_baru'; potGroup.name='tanaman_pot_fasad'; scene.add(g,potGroup);
  const paving=Object.entries(areas).filter(([n])=>/^(halaman|parkir)/.test(n)).map(([,b])=>b);
  const rear=areas.tanah_utara_kanopi, front=areas.tanah_depan_kanopi;
  const ground=-.40;
  function addTree(x,y,z,h,s,seed,soil=null) {
    // hanya pusat dan akar yang berada di tanah; tajuk boleh memberi naungan
    const rootMargin=h*.10+.08;
    if(!soil && paving.some(b=>diDalam(b,x,z,rootMargin))) return;
    if(soil && !diDalam(soil,x,z,-rootMargin))return;
    if(planted.some(p=>Math.hypot(p.x-x,p.z-z)<2.55))return;
    const t=buatPohon(h,s,seed); t.position.set(x,y,z); t.rotation.y=seed*1.9;
    g.add(t); colliders.push(...t.userData.colliders); planted.push({x,y,z});
  }
  // pohon di belakang kanopi terlihat jelas pada foto; pertahankan di petak tanah utara
  const utama=trunks.find(t=>t.name==='pohon_batang_kanopi_utara');
  if(utama && rear) addTree(utama.x,rear.max.y,utama.z,10.2,3.2,100,rear);
  // pohon lama di paving dipindahkan ke tepian lahan, bukan ditanam menembus paving
  trunks.filter(t=>t!==utama).forEach((t,i)=>{
    let {x,z}=t;
    const b=paving.find(b=>diDalam(b,x,z,1.2));
    if(b) {
      if(t.name.includes('barat') && rear) {
        addTree(rear.min.x+1.25,rear.max.y,rear.min.z+1.35,10.5,3.5,101+i,rear);return;
      }
      const options=[[b.min.x-1.5,z],[b.max.x+1.5,z],[x,b.min.z-1.5],[x,b.max.z+1.5]];
      options.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z));
      [x,z]=options[0];
    }
    addTree(x,ground,z,8.2+(i%4)*.65,3.6+(i%3)*.45,120+i);
  });
  // pepohonan tambahan di sisi luar halaman sesuai suasana rindang referensi
  const tambahan=[[-27,2],[-27,9],[-25,17],[-17,19],[-8,22],[4,23],[13,21],[19,17],[20,8],[19,-5],[15,-14],[-17,-14],[-27,-10]];
  tambahan.forEach(([x,z],i)=>addTree(x*skala.x,ground,z*skala.z,7.8+(i%5)*.65,3.2+(i%3)*.5,300+i));
  // palem pada petak tanah di sisi kanan pintu samping, dekat sudut fasad
  if(front) {
    const x=THREE.MathUtils.lerp(front.min.x,front.max.x,.52),z=(front.min.z+front.max.z)*.5;
    const palem=buatPalem(812,1.82);
    // batasi tajuk ke sisi luar dinding barat, termasuk ruang gerak shader angin
    const dinding=root.getObjectByName('dinding_samping_kiri__pilar_0997');
    const batas=dinding?new THREE.Box3().setFromObject(dinding).min.x:-9.23*skala.x;
    const px=THREE.MathUtils.lerp(front.min.x,front.max.x,.37);
    const b=new THREE.Box3().setFromObject(palem);
    palem.scale.x=Math.min(1,Math.max(.2,(batas-.16-px)/Math.max(.01,b.max.x)));
    palem.position.set(px,front.max.y,z);g.add(palem);
  }
  // enam pot asli tetap berada di podium fasad; tidak membuat pot baru di jalan
  pots.forEach((b,i)=>{const c=b.getCenter(new THREE.Vector3());const p=buatTanamanPot(900+i);p.position.set(c.x,b.max.y,c.z);
    // pot depan tetap di luar fasad meski tertiup angin
    const pb=new THREE.Box3().setFromObject(p);
    const batas=3.72*skala.z+.08;
    if(pb.min.z<c.z)p.scale.z=Math.min(1,Math.max(.2,(c.z-batas)/(c.z-pb.min.z)));
    potGroup.add(p);});
  // kompatibilitas dengan pemanggilan update dan statistik pada main.js terbaru
  let treeTriangles=0;
  for(const t of g.children) if(t.name==='pohon_tropis') t.traverse(o=>{
    if(!o.isMesh || o.name==='collider_batang')return;
    const geo=o.geometry;
    treeTriangles+=((geo.index ? geo.index.count : geo.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);
  });
  return {group:g,potGroup,colliders,trees:planted.length,planted,treeTriangles,update(){}};
}
