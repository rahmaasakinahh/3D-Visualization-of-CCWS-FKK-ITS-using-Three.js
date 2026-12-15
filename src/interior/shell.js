// kulit ruangan: lantai kayu, plafon, balok, rel lampu, mural, sekat berlis, alat pemadam.
// koordinat sama dengan model eksterior (hall x -9..9, z -3.5..3.5; ruang tambahan di belakang, z < -3.5).
import * as THREE from 'three';
import { M, box, rbox, cyl, bar, grp, rng, canvasTex, roundRectPath, plane } from './util.js';
import { SKALA } from '../config.js';
import { buatPanelListrik, buatAC } from './objects/detailBangunan.js';

export const HALL = { x0: -9.0, x1: 9.0, z0: -3.5, z1: 3.5, plafon: 4.45 };
export const EXT = { x0: 1.58, x1: 8.25, z0: -8.83, z1: -3.5, plafon: 3.0 };

// lantai kayu dengan pola papan berselang-seling dan serat melengkung
function lantaiKayu(){
 return canvasTex(1024,1024,(c,w,h)=>{
  const r=rng(3), rows=8, ph=h/rows;
  for(let i=0;i<rows;i++){
   let x=-r()*520;
   while(x<w){const len=420+r()*430,t=r(),y=i*ph;
    c.fillStyle=`rgb(${105+t*24|0},${80+t*20|0},${64+t*17|0})`;c.fillRect(x,y,len,ph);
    c.save();c.beginPath();c.rect(x,y,len,ph);c.clip();
    const phase=r()*7,knotX=x+len*(.2+r()*.65),knotY=y+ph*(.25+r()*.5);
    for(let k=0;k<130;k++){const yy=y+k*ph/130; c.strokeStyle=k%3?`rgba(54,31,16,${.035+r()*.10})`:`rgba(235,197,149,${.04+r()*.11})`;c.lineWidth=.5+r()*1.3;c.beginPath();
     for(let m=0;m<=52;m++){const xx=x+len*m/52,dx=(xx-knotX)/70,dist=(yy-knotY)/ph;const off=3.4*Math.sin(xx*.019+phase+k*.046)+2.2*Math.sin(xx*.04+k*.11)+Math.sign(dist)*9*Math.exp(-dx*dx)*Math.exp(-dist*dist*24);m?c.lineTo(xx,yy+off):c.moveTo(xx,yy+off);}c.stroke();}
    if(r()>.4){for(let n=0;n<8;n++){c.strokeStyle=`rgba(56,32,15,${.05+r()*.18})`;c.beginPath();c.ellipse(knotX,knotY,5+n*4,1.7+n*1.5,.06,0,Math.PI*2);c.stroke();}}
    c.restore();c.strokeStyle='rgba(56,40,31,.20)';c.lineWidth=.8;c.strokeRect(x,y,len,ph);x+=len;
   }
  }
 },true);
}
function bidangLantai(tex, x0, x1, z0, z1, nama) {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) * SKALA.x / 1.25, (z1 - z0) * SKALA.z / 1.25);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.02 }));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.receiveShadow = true; m.name = nama; m.userData.pijakan = true;
  return m;
}
function bidangPlafon(x0, x1, z0, z1, y, nama) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M('#f4f3ef', 0.95, { emissive: 0xffffff, emissiveIntensity: 0.22 }));
  m.rotation.x = Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; m.name = nama;
  return m;
}

function muralOPOP() {
  return canvasTex(2048, 434, (c, W, H) => {
    c.fillStyle = '#f5f4f0'; c.fillRect(0, 0, W, H);
    const pill = (x, y, w, h, col) => { roundRectPath(c, x, y, w, h, w / 2); c.fillStyle = col; c.fill(); };
    pill(250, -60, 150, 250, '#9db4c6'); pill(520, 40, 190, 330, '#f0a58a'); pill(760, 60, 170, 190, '#f0a58a');
    pill(1250, 100, 120, 240, '#f2b184');
    // bentuk geometris di kanan (selaras dengan origami gantung)
    c.fillStyle = '#d98c6a'; c.beginPath(); c.moveTo(1540, 0); c.lineTo(1700, 0); c.lineTo(1480, 330); c.closePath(); c.fill();
    c.fillStyle = '#9db4c6'; c.beginPath(); c.arc(1690, 330, 38, 0, 7); c.fill();
    c.fillStyle = '#e07c4c'; c.beginPath(); c.arc(1860, 130, 70, 0, 7); c.fill();
  });
}
// tekstur dari foto asli, tanpa bidang latar dan tanpa orang
function fotoTekstur(nama) {
  const tex=new THREE.TextureLoader().load(new URL('../assets/'+nama,import.meta.url).href);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}

function origami(warna, tinggi, lebar) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: warna, roughness: 0.7, flatShading: true }));
  m.scale.set(lebar / 2, tinggi / 2, 0.05); m.castShadow = true; return m;
}

export function buatShell() {
  const g = grp(); g.name = 'shell';
  const tex = lantaiKayu();
  // area mockup kereta memakai keramik krem, bukan parket kayu
  g.add(bidangLantai(tex,HALL.x0,6.12,HALL.z0,HALL.z1,'lantai_aula'));
  const keramik=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#ded8ca';c.fillRect(0,0,w,h);c.strokeStyle='#a9a59b';c.lineWidth=1.6;c.strokeRect(0,0,w,h);const r=rng(13);for(let i=0;i<1600;i++){c.fillStyle=`rgba(125,120,111,${r()*.035})`;c.fillRect(r()*w,r()*h,2,2);}},true);
  const areaKereta=bidangLantai(keramik,6.12,HALL.x1,HALL.z0,HALL.z1,'lantai_keramik_kereta');areaKereta.material.map.repeat.set((HALL.x1-6.12)*SKALA.x/.60,(HALL.z1-HALL.z0)*SKALA.z/.60);areaKereta.material.roughness=.28;g.add(areaKereta);
  g.add(bidangLantai(tex, EXT.x0, EXT.x1, EXT.z0, EXT.z1, 'lantai_ruang'));
  g.add(bidangPlafon(HALL.x0, HALL.x1, HALL.z0, HALL.z1, HALL.plafon, 'langit_langit_aula'));
  g.add(bidangPlafon(EXT.x0, EXT.x1, EXT.z0, EXT.z1, EXT.plafon, 'langit_langit_ruang'));
  // plint
  const plint = M('#414344', 0.8);
  // plint diputus pada bukaan pintu depan dan sambungan ruang diskusi
  for(const [a,b,z] of [[-9,-1.0,HALL.z1-.005],[1.0,9,HALL.z1-.005],[-9,EXT.x0,HALL.z0+.005],[EXT.x1,9,HALL.z0+.005]])box(b-a,.09,.025,(a+b)/2,.058,z,plint,g);
  for(const x of [EXT.x0+.015,EXT.x1-.015])box(.025,.09,EXT.z1-EXT.z0,x,.058,(EXT.z0+EXT.z1)/2,plint,g);

  // balok plafon + rel lampu hitam dengan spot
  const putihBalok = M('#efede8', 0.9), rel = M('#16181a', 0.5, { metalness: 0.4 });
  for(const x of [-7.2,-4.8,-2.4,0,2.4,4.8,7.2])box(.26,.29,7,x,HALL.plafon-.145,0,putihBalok,g);
  // lampu tl melintang di antara balok plafon
  const lampuTL=M('#f3f1e9',.55,{emissive:'#fff3da',emissiveIntensity:.6});
  for(const x of [-7.2,-4.8,-2.4,0,2.4,4.8,7.2]){
    box(.10,.035,1.08,x,HALL.plafon-.306,0,M('#e6e5e1',.7),g);
    rbox(.045,.035,1.00,.015,x,HALL.plafon-.338,0,lampuTL,g);
  }
  const lampu = [];
  for (const z of [-2.2, 2.3]) {
    box(17.6, 0.04, 0.04, 0, HALL.plafon - 0.36, z, rel, g);
    for (let x = -8; x <= 8; x += 2) {
      const s = cyl(0.045, 0.06, 0.2, x, HALL.plafon - 0.46, z, rel, g, 10); s.rotation.z = 0.35 * (x > 0 ? -1 : 1);
      const kaca = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: 0xfff1cf }));
      kaca.rotation.x = Math.PI / 2; kaca.position.set(x, HALL.plafon - 0.565, z); g.add(kaca);
    }
  }
  for (const x of [-6.5, -2.5, 1.5, 5.5]) for (const z of [-1.8, 1.8]) lampu.push(new THREE.Vector3(x, HALL.plafon - 0.55, z));
  lampu.push(new THREE.Vector3(3.6, EXT.plafon - 0.4, -6.0), new THREE.Vector3(6.6, EXT.plafon - 0.4, -6.0));
  box(6.5, 0.04, 0.04, 4.9, EXT.plafon - 0.05, -5.0, rel, g); box(6.5, 0.04, 0.04, 4.9, EXT.plafon - 0.05, -7.4, rel, g);
  g.userData.lampu = lampu;

  // mural opop di dinding balok atas bukaan, kutipan di dinding barat
  // (skala dibalik pada sumbu bidangnya supaya tulisan tidak melar saat ruangan diperbesar)
  plane(7.3, 1.55, muralOPOP(), 5.2, 3.825, HALL.z0 + 0.012, 0, g, { rough: 0.85 }).scale.x = 1 / SKALA.x;
  // papan akrilik transparan dan tulisan hijau timbul pada bukaan menuju ruang diskusi
  const nama=canvasTex(1024,330,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.fillStyle='#205e43';c.font='bold 116px Georgia';c.fillText('OPOP',w/2,125);c.font='bold 57px Arial';c.fillText('TRAINING CENTER',w/2,215);c.font='32px Arial';c.fillText('INSTITUT TEKNOLOGI SEPULUH NOPEMBER',w/2,283);});
  const acrylic=new THREE.MeshStandardMaterial({color:'#e9eeec',transparent:true,opacity:.13,roughness:.25,depthWrite:false});
  const board=box(2.62,.84,.025,2.9,3.41,HALL.z0+.044,acrylic,g);board.castShadow=false;board.userData.tembus=true;
  for(const dx of [-1.22,1.22])for(const dy of [-.36,.36]){const pin=cyl(.018,.018,.025,2.9+dx,3.41+dy,HALL.z0+.073, M('#aeb2b2',.32,{metalness:.7}),g,12);pin.rotation.x=Math.PI/2;}
  for(let k=0;k<3;k++) {const letter=plane(2.53,.80,nama,2.9,3.41,HALL.z0+.066+k*.003,0,g,{transparent:true,rough:.45});letter.userData.tembus=true;}

  // mural menempel pada bidang dinding solid; tekstur memakai foto 1000365615
  const kutipan=plane(6.72,1.82,fotoTekstur('mural-kutipan.png'),-8.905,3.49,0,Math.PI/2,g,{transparent:true,rough:.92});
  kutipan.name='mural_kutipan_soekarno';kutipan.castShadow=false;kutipan.userData.tembus=true;
  kutipan.material.depthWrite=false;kutipan.material.alphaTest=.035;
  // pegangan pintu kaca dari sisi dalam, berbentuk u dan mengikuti kedua daun pintu
  const gagang=grp(-8.91,0,0,Math.PI/2,g);gagang.name='gagang_pintu_samping';gagang.scale.set(1/SKALA.z,1,1/SKALA.x);
  const krom=M('#b9bdbb',.23,{metalness:.74});
  for(const x of [-.115,.115]) {
    const c=new THREE.CatmullRomCurve3([[x,1.08,-.27],[x,1.08,.015],[x,1.12,.065],[x,1.38,.065],[x,1.42,.015],[x,1.42,-.27]].map(v=>new THREE.Vector3(...v)));
    const m=new THREE.Mesh(new THREE.TubeGeometry(c,28,.018,10,false),krom);m.castShadow=true;m.userData.tembus=true;gagang.add(m);
  }
  // papan jam operasional mengikuti foto 1000365605
  const jam=canvasTex(480,250,(c,w,h)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,w,h);c.fillStyle='#30342e';c.textAlign='center';c.font='bold 32px Arial';c.fillText('JAM OPERASIONAL',w/2,83);c.font='bold 31px Arial';c.fillText('CO WORKING SPACE',w/2,140);c.fillText('08.00 - 16.00',w/2,199);});
  const labelJam=plane(.38,.16,jam,-9.088,1.83,.42,Math.PI/2,g);labelJam.userData.tembus=true;labelJam.castShadow=false;
  const keluar=canvasTex(256,72,(c,w,h)=>{c.fillStyle='#f0efe8';c.fillRect(0,0,w,h);c.fillStyle='#333';c.textAlign='center';c.font='bold 39px Arial';c.fillText('KELUAR',w/2,51);});
  const labelKeluar=plane(.23,.055,keluar,-8.902,2.62,0,Math.PI/2,g);labelKeluar.userData.tembus=true;labelKeluar.castShadow=false;
  // panel listrik berada di sisi sofa, sebelah kiri pintu jika menghadap keluar
  const panelListrik = buatPanelListrik(); panelListrik.position.set(-8.97,0,2.78); panelListrik.rotation.y=Math.PI/2; panelListrik.scale.set(1/SKALA.z,1,1/SKALA.x); g.add(panelListrik);
  // dua ac di atas jendela area kasir
  for (const x of [-6.8,-3.5]) {const ac=buatAC();ac.position.set(x,3.03,HALL.z0+0.16);ac.scale.set(1/SKALA.x,1,1/SKALA.z);g.add(ac);}
  // tulisan mural ruang diskusi sesuai foto
  // ilustrasi dan tulisan dream it di dinding sofa ruang diskusi
  const dream=canvasTex(1536,560,(c,w,h)=>{c.clearRect(0,0,w,h);
    const blob=(col,x,y,rx,ry)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,-.35,0,Math.PI*2);c.fill();};
    blob('#277b84',220,320,178,208);blob('#e6a18c',460,350,177,185);blob('#73a8ad',310,250,170,170);blob('#1e5c5b',300,390,195,105);
    c.strokeStyle='#f1eee5';c.lineWidth=13;c.beginPath();c.moveTo(65,400);c.bezierCurveTo(160,220,270,460,340,208);c.bezierCurveTo(410,110,490,350,548,287);c.stroke();
    for(const [x,col] of [[125,'#54a4ae'],[365,'#eaa58e']]){c.fillStyle=col;c.fillRect(x,45,190,250);c.strokeStyle='#686966';c.lineWidth=10;c.strokeRect(x,45,190,250);}
    c.font='bold 116px Arial Narrow, sans-serif';c.fillStyle='#507a79';c.fillText('DREAM',680,190,450);c.fillText('ACHIEVE',680,350,540);c.fillStyle='#cc8b71';c.fillText('IT.',1140,190,125);c.fillText('IT.',1240,350,125);
  });
  plane(3.9,1.38,dream,EXT.x0+0.016,1.96,-6.25,Math.PI/2,g,{transparent:true});

  // sekat berlis sejajar dinding belakang, di antara lorong dan tangga
  const lis = M('#f1f0ec', 0.55);
  for (let x = 4.02; x <= 6.52; x += 0.075) box(0.035, 3.05, 0.10, x, 1.525, -3.48, lis, g);
  box(2.57, 0.06, 0.12, 5.27, 3.05, -3.48, lis, g);

  // dua dekorasi geometris berwarna oranye, biru tua, dan putih pada sekat
  const hias = grp(5.27, 0, -3.37, 0, g);
  hias.scale.set(1 / SKALA.x, 1, 1 / SKALA.z);
  const segitiga = (a, b, c, col, parent) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, M(col, 0.72, { side: THREE.DoubleSide }));
    parent.add(mesh);
  };
  for (const [dx, dy, h, w] of [[-0.77, 2.83, 2.48, 0.95], [0.77, 2.65, 2.26, 0.9]]) {
    const d = grp(dx, dy, 0, 0, hias);
    const t = [0, h/2, 0], b = [0, -h/2, 0], l = [-w/2, -0.04, 0], r = [w/2, -0.04, 0];
    const u = [0, h*0.27, 0.10], m = [0, -0.02, 0.15];
    segitiga(t,l,u,'#345968',d); segitiga(t,u,r,'#f3f0e9',d);
    segitiga(l,u,m,'#cf7955',d); segitiga(u,r,m,'#cf7955',d);
    segitiga(l,m,b,'#f3f0e9',d); segitiga(m,r,b,'#345968',d);
    // aksen gelombang biru di bawah dekorasi
    const wave = new THREE.Shape();
    wave.moveTo(-0.72,0); wave.bezierCurveTo(-0.18,0.34,0.16,-0.14,0.72,0.06);
    wave.bezierCurveTo(0.16,-0.32,-0.18,0.12,-0.72,0);
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(wave), M('#71abd9',0.82,{side:THREE.DoubleSide}));
    mesh.position.set(dx, dy-h/2-0.12, 0.03); hias.add(mesh);
  }

  // alat pemadam api + tanda kecil
  const apar = grp(-8.93, 0, 1.37, Math.PI/2, g);
  apar.scale.set(1 / SKALA.z, 1, 1 / SKALA.x);
  cyl(0.065, 0.065, 0.45, 0, 0.55, 0, M('#c8211f', 0.4), apar, 14);
  cyl(0.03, 0.03, 0.1, 0, 0.83, 0, M('#222', 0.4), apar, 10);
  // selang melengkung dan label apar pada muka tabung
  const hose=new THREE.CatmullRomCurve3([new THREE.Vector3(-.02,.86,.025),new THREE.Vector3(-.11,.82,.025),new THREE.Vector3(-.14,.61,.03),new THREE.Vector3(-.10,.36,.04)]);
  const selang=new THREE.Mesh(new THREE.TubeGeometry(hose,22,.012,8,false),M('#242424',.72));selang.castShadow=true;apar.add(selang);
  box(.12,.025,.045,.035,.88,0,M('#262626',.55),apar);
  const label=canvasTex(160,220,(c,w,h)=>{c.fillStyle='#bd2220';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 23px Arial';c.textAlign='center';c.fillText('APAR',w/2,35);for(let i=0;i<10;i++)c.fillRect(18,62+i*12,120-(i%3)*18,3);});plane(.10,.14,label,0,.54,.069,0,apar);
  // lima papan asli di atas apar, memakai potongan foto referensi
  for(const [nama,w,h,x,y] of [['peringatan.jpg',.37,.13,.065,1.94],['kebersihan.jpg',.31,.12,.065,1.78],['darurat.jpg',.36,.13,.065,1.62],['apar.jpg',.18,.15,-.018,1.39],['pass.jpg',.135,.25,.15,1.34]]) {
    const sign=plane(w,h,fotoTekstur(nama),x,y,-.078,0,apar,{rough:.78});sign.castShadow=false;sign.userData.tembus=true;
  }
  cyl(.068,.068,.062,0,.344,0,M('#232425',.55),apar,18);
  // pipa instalasi kabel mengikuti dinding dan tepi balok
  const pipe=M('#deded4',.8), stop=M('#dfded5',.7), socket=M('#5a5a58',.75);
  for(const offset of [0,.035]){
    bar([-8.875,3.29+offset,-3.35],[-8.875,3.29+offset,3.35],.012,pipe,g);
    bar([-8.875,2.51+offset,-3.35],[-8.875,2.51+offset,-.99],.012,pipe,g);
    bar([-8.875,2.51,-3.35],[-8.875,3.29,-3.35],.012,pipe,g);
    bar([-8.875,2.51,-.99],[-8.875,3.29,-.99],.012,pipe,g);
    bar([-8.8,3.0+offset,HALL.z0+.045],[-1.5,3.0+offset,HALL.z0+.045],.013,pipe,g);
  }
  for(const x of [-7.2,-5.0,-2.8,2.2,4.4]){box(.105,.105,.025,x,.22,HALL.z1-.055,stop,g);for(const dx of [-.025,.025])box(.011,.026,.005,x+dx,.22,HALL.z1-.070,socket,g);}
  for(const z of [-4.6,-6.7,-8.1]){box(.027,.105,.105,EXT.x0+.042,.22,z,stop,g);for(const dz of [-.025,.025])box(.005,.026,.011,EXT.x0+.060,.22,z+dz,socket,g);}


  // seluruh kulit ruangan (dan titik lampunya) mengikuti perbesaran gedung
  g.scale.set(SKALA.x, 1, SKALA.z);
  for (const p of lampu) p.set(p.x * SKALA.x, p.y, p.z * SKALA.z);
  return g;
}
