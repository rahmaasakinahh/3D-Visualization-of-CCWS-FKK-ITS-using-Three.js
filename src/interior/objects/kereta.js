// maket kereta "hsi 01 jakarta" (demu 1 0 25 01): badan putih berpenampang membulat,
// pita merah di atas, pita jendela abu gelap, pintu putih berlambang "1", bagian bawah abu perak.
// ujung +x berwarna arang dengan pintu dan tangga kecil; ujung -x putih. sisi yang dilihat: +z.
// proporsi diperkirakan dari foto kereta.jpg / 724eb39b.jpg / ec3ddad1.jpg.
import * as THREE from 'three';
import { M, box, rbox, bar, grp, canvasTex, roundRectPath, plane } from '../util.js';

const L = 5.4, W = 2.4, Y0 = 0.4, H = 2.6;

function penampang(w, h, rt, rb) {
  const s = new THREE.Shape(), x = w / 2;
  s.moveTo(-x + rb, 0); s.lineTo(x - rb, 0); s.quadraticCurveTo(x, 0, x, rb);
  s.lineTo(x, h - rt); s.quadraticCurveTo(x, h, x - rt, h);
  s.lineTo(-x + rt, h); s.quadraticCurveTo(-x, h, -x, h - rt);
  s.lineTo(-x, rb); s.quadraticCurveTo(-x, 0, -x + rb, 0);
  return s;
}

function teksturSisi() {
  const PW = 2048, PH = 720;               // 5,4 m x 1,9 m
  return canvasTex(PW, PH, (c, w, h) => {
    c.fillStyle = '#eceeed'; c.fillRect(0, 0, w, h);
    // pita merah atas
    const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#b3202a'); g.addColorStop(1, '#c8282f');
    c.fillStyle = g; c.fillRect(0, 0, w, 82);
    // pita jendela arang
    c.fillStyle = '#3a3d40'; c.fillRect(0, 82, w, 330);
    // pita merah tipis + abu di bawah jendela
    c.fillStyle = '#c0252d'; c.fillRect(0, 412, w, 22);
    c.fillStyle = '#cfcfcc'; c.fillRect(0, 456, w, h - 456);
    c.fillStyle = '#e8e8e6'; c.fillRect(0, 434, w, 22);
    // jendela gelap berlis
    const jendela = (x, y, ww, hh) => {
      roundRectPath(c, x, y, ww, hh, 26); c.fillStyle = '#16191b'; c.fill();
      roundRectPath(c, x + 6, y + 6, ww - 12, hh - 12, 22);
      const gg = c.createLinearGradient(x, y, x + ww, y + hh);
      gg.addColorStop(0, '#2a3034'); gg.addColorStop(1, '#101315'); c.fillStyle = gg; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + 12, y + i * hh / 6); c.lineTo(x + ww - 12, y + i * hh / 6 + 24); c.stroke(); }
    };
    jendela(85, 118, 500, 250); jendela(650, 118, 500, 250);
    // pintu putih
    roundRectPath(c, 1450, 50, 390, h - 90, 34); c.fillStyle = '#f6f6f5'; c.fill();
    c.strokeStyle = '#b9bcbe'; c.lineWidth = 5; c.stroke();
    roundRectPath(c, 1540, 130, 205, 290, 18); c.fillStyle = '#1b1f22'; c.fill();
    // lencana "1" dan ikon dilarang merokok
    c.fillStyle = '#c0252d'; roundRectPath(c, 1305, 215, 40, 52, 8); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 1325, 242);
    c.strokeStyle = '#c0252d'; c.lineWidth = 5; c.beginPath(); c.arc(1325, 305, 18, 0, 7); c.moveTo(1313, 317); c.lineTo(1337, 293); c.stroke();
    // layar tujuan
    c.fillStyle = '#0c0e0f'; roundRectPath(c, 845, 12, 420, 62, 12); c.fill();
    c.fillStyle = '#ffb347'; c.font = 'bold 34px sans-serif'; c.textAlign = 'left';
    c.fillStyle='#f1a15f'; c.fillText('HST 01   JAKARTA', 860, 44);
    // nomor rangkaian + logo kecil
    c.fillStyle = '#fff'; roundRectPath(c, 845, 510, 350, 58, 6); c.fill();
    c.fillStyle = '#222'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('DEMU 1 0 25 01', 1020, 540);
    c.fillStyle = '#4a4d50'; c.font = 'bold 36px sans-serif'; c.textAlign = 'left'; c.fillText('lpdp    INKA    ITS', 190, 535);
    c.fillStyle = '#c0252d'; c.fillRect(110, 600, 50, 36);
    c.fillStyle = '#1d4f8f'; c.fillRect(330, 600, 40, 36);
  });
}

export function buatKereta() {
  const g = grp();
  const badan = M('#eceeed', 0.35, { metalness: 0.1 });
  const arang = M('#3a3d40', 0.45, { metalness: 0.15 });
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  const penampangBadan = penampang(W, H, 0.62, 0.16);

  // badan (diekstrusi sepanjang sumbu x)
  const geo = new THREE.ExtrudeGeometry(penampangBadan, { depth: L, bevelEnabled: false, curveSegments: 18 });
  geo.translate(0, 0, -L / 2);
  const body = new THREE.Mesh(geo, badan);
  body.rotation.y = Math.PI / 2; body.position.y = Y0;
  body.castShadow = body.receiveShadow = true; g.add(body);

  // pita merah melengkung di atap
  const atas = new THREE.Mesh(new THREE.ExtrudeGeometry(penampang(W + 0.01, 0.7, 0.62, 0.0), { depth: L + 0.004, bevelEnabled: false, curveSegments: 18 }), M('#bd2229', 0.4));
  atas.geometry.translate(0, 0, -L / 2); atas.rotation.y = Math.PI / 2; atas.position.y = Y0 + H - 0.7;
  atas.scale.set(1.0, 1, 1); g.add(atas);

  // tekstur sisi +z (pita jendela, pintu, tulisan)
  const tex = teksturSisi();
  plane(L, 1.9, tex, 0, Y0 + 0.5 + 0.95, W / 2 + 0.004, 0, g, { rough: 0.35 });

  // kaca gelap timbul dengan lis hitam; cocok dengan posisi tekstur sisi
  const glass=M('#172021',.16,{metalness:.15});
  for(const [px,pw] of [[85,500],[650,500],[1540,205]]){
    const x=(px+pw/2)/2048*L-L/2, y=Y0+2.4-(px===1540?275:243)/720*1.9;
    rbox(pw/2048*L,.68,.029,.014,x,y,W/2+.026,hitam,g);
    rbox(pw/2048*L-.045,.63,.021,.009,x,y,W/2+.045,glass,g);
  }
  // tutup ujung
  const tutup = (x, mat, arah) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(penampangBadan, 18), mat);
    m.rotation.y = arah * Math.PI / 2; m.position.set(x, Y0, 0); m.receiveShadow = true; g.add(m);
  };
  tutup(L / 2 + 0.002, arang, 1);
  tutup(-L / 2 - 0.002, badan, -1);

  // pintu + tangga di ujung arang (+x)
  box(0.05, 1.95, 0.85, L / 2 + 0.03, Y0 + 1.15, -0.2, M('#f2f3f2', 0.4), g);
  box(0.02, 1.35, 0.55, L / 2 + 0.06, Y0 + 1.3, -0.2, M('#15191b', 0.2), g);
  const st=M('#c9c9c5',.65);
  for(let i=0;i<3;i++){
    const x=L/2+.16+(2-i)*.24,y=.14+i*.13;
    const pijak=box(.26,.045,.88,x,y,-.2,st,g);pijak.userData.pijakan=true;pijak.userData.tembus=true;
    for(const z of [-.64,.24]){box(.035,y,.035,x,y/2,z,hitam,g);box(.26,.045,.035,x,y-.045,z,hitam,g);}
  }
  for(const z of [-.67,.27]){
    bar([L/2+.70,.12,z],[L/2+.70,.91,z],.018,hitam,g);
    bar([L/2+.08,.40,z],[L/2+.08,1.19,z],.018,hitam,g);
    bar([L/2+.70,.91,z],[L/2+.08,1.19,z],.018,hitam,g);
  }
  const sign=canvasTex(512,768,(c,w,h)=>{c.fillStyle='#677972';c.fillRect(0,0,w,h);c.fillStyle='#eee';c.textAlign='center';c.font='bold 29px Arial';c.fillText('ITS   BRIN   lpdp   INKA',w/2,130);c.font='bold 32px Arial';c.fillText('ENGINEERING MOCK UP',w/2,310);c.font='bold 44px Arial';c.fillText('KERETA CEPAT',w/2,390);c.fillText('INDONESIA',w/2,443);});
  plane(.54,1.25,sign,L/2+.075,Y0+1.30,-.2,Math.PI/2,g,{rough:.32});

  // kaki penopang dan rangka dasar
  box(L - 0.6, 0.06, 1.3, 0, 0.36, 0, hitam, g);
  for (const x of [-L / 2 + 0.6, L / 2 - 0.6]) for (const z of [-0.6, 0.6]) box(0.1, 0.36, 0.1, x, 0.18, z, hitam, g);

  return g;
}
