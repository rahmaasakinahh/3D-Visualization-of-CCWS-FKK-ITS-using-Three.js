// pajangan domba: panel putih berprofil domba (tepi wol bergelombang), kaki, dan tiga panel silang,
// di atas alas rumput sintetis. profil dari studi objek tim. menghadap -x (kepala di kiri).
import * as THREE from 'three';
import { M, box, grp, panel, canvasTex, rng } from '../util.js';

function wol(rx, ry, lobus) {
  const s = new THREE.Shape(), n = lobus * 20;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + 0.045 * Math.cos(a * lobus);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath();
  return s;
}
function kepala() {
  const n = new THREE.Shape();
  n.moveTo(-0.63, 0.91);
  n.quadraticCurveTo(-0.99, 0.98, -0.96, 1.18); n.quadraticCurveTo(-1.23, 1.23, -1.04, 1.3);
  n.lineTo(-1.02, 1.52); n.quadraticCurveTo(-1.13, 1.74, -0.94, 1.73);
  n.quadraticCurveTo(-0.91, 1.9, -0.77, 1.79); n.quadraticCurveTo(-0.67, 1.92, -0.57, 1.76);
  n.quadraticCurveTo(-0.4, 1.8, -0.41, 1.62); n.quadraticCurveTo(-0.28, 1.62, -0.3, 1.49);
  n.lineTo(-0.15, 1.05); n.closePath();
  return n;
}
function kaki(x) {
  const r = new THREE.Shape();
  r.moveTo(x - 0.06, 0.5); r.lineTo(x + 0.065, 0.5); r.lineTo(x + 0.04, 0.1);
  r.lineTo(x + 0.1, 0.025); r.lineTo(x - 0.12, 0.025); r.lineTo(x - 0.07, 0.13); r.closePath();
  return r;
}

export function buatDomba() {
  const g = grp();
  const putih = M('#f6f4e9', 0.8);
  for (const z of [-0.23, 0.23]) {
    panel(wol(0.83, 0.44, 20), 0.028, putih, 0, 0.72, z, g);
    panel(kepala(), 0.028, putih, 0, 0, z, g);
    for (const x of [-0.48, 0.48]) panel(kaki(x), 0.028, putih, 0, 0, z, g);
  }
  for (const x of [-0.57, 0, 0.57]) {
    const p = panel(wol(0.34, 0.39, 14), 0.03, putih, x, 0.7, 0, g);
    p.rotation.y = Math.PI / 2;
  }
  return g;
}

// alas rumput sintetis berumput kecil-kecil
export function buatAlasRumput(w = 2.5, d = 1.1) {
  const tex = canvasTex(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#5f7a3f'; ctx.fillRect(0, 0, W, H);
    const r = rng(5);
    for (let i = 0; i < 2600; i++) {
      ctx.strokeStyle = r() > 0.5 ? 'rgba(130,165,80,0.55)' : 'rgba(60,90,35,0.55)';
      const x = r() * W, y = r() * H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 5); ctx.stroke();
    }
  }, true);
  tex.repeat.set(w / 0.6, d / 0.6);
  return box(w, 0.04, d, 0, 0.02, 0, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), null);
}

// siluet kambing halus tanpa tepi wol, dengan panel sambungan seperti pajangan asli
function buatKambing(){
 const g=grp(),mat=M('#f6f4e9',.82),s=new THREE.Shape();
 s.moveTo(-.72,.92);s.quadraticCurveTo(-.85,1.12,-1.06,1.11);s.quadraticCurveTo(-1.25,1.17,-1.08,1.31);s.quadraticCurveTo(-.92,1.50,-.72,1.42);s.quadraticCurveTo(-.49,1.59,-.56,1.40);s.quadraticCurveTo(-.43,1.26,-.39,1.06);s.quadraticCurveTo(.15,1.04,.68,1.09);s.quadraticCurveTo(.85,1.13,.82,.86);s.quadraticCurveTo(.74,.48,.54,.49);s.lineTo(-.40,.49);s.quadraticCurveTo(-.62,.57,-.72,.92);s.closePath();
 panel(s,.025,mat,0,0,0,g);
 for(const z of [-.19,.19]){const side=new THREE.Shape();side.moveTo(-.70,.78);side.quadraticCurveTo(0,.88,.73,.78);side.quadraticCurveTo(.86,.68,.62,.52);side.quadraticCurveTo(0,.39,-.64,.54);side.quadraticCurveTo(-.84,.65,-.70,.78);side.closePath();panel(side,.025,mat,0,0,z,g);for(const x of [-.48,.48])panel(kaki(x),.025,mat,0,0,z,g);}
 for(const x of [-.48,.48]){const b=panel(wol(.24,.24,1),.025,mat,x,.63,0,g);b.rotation.y=Math.PI/2;}
 return g;
}
// alas berpola bertingkat dengan sudut melengkung, dua domba dan dua kambing
export function buatPajanganDomba(){
 const g=grp(), w=2.65,d=1.85,shape=new THREE.Shape();
 const pts=[[-1.32,-.68],[-1.02,-.68],[-1.02,-.92],[1.08,-.92],[1.08,-.60],[1.32,-.60],[1.32,.68],[1.00,.68],[1.00,.92],[-1.08,.92],[-1.08,.62],[-1.32,.62]];
 const v=i=>new THREE.Vector2(...pts[(i+pts.length)%pts.length]);
 for(let i=0;i<pts.length;i++){const a=v(i),prev=v(i-1),next=v(i+1),from=a.clone().lerp(prev,.085/a.distanceTo(prev)),to=a.clone().lerp(next,.085/a.distanceTo(next));if(i===0)shape.moveTo(from.x,from.y);else shape.lineTo(from.x,from.y);shape.quadraticCurveTo(a.x,a.y,to.x,to.y);}shape.closePath();
 const base=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:false}),M('#d5d5cd',.8));base.rotation.x=-Math.PI/2;base.castShadow=base.receiveShadow=true;g.add(base);
 const tex=buatAlasRumput(w,d).material.map;tex.repeat.set(1,1);
 const geo=new THREE.ShapeGeometry(shape);const a=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<a.count;i++)uv.setXY(i,(a.getX(i)/w+.5)*4.5,(a.getY(i)/d+.5)*3.2);
 const turf=new THREE.Mesh(geo,M(0xffffff,1,{map:tex}));turf.rotation.x=-Math.PI/2;turf.position.y=.058;turf.receiveShadow=true;g.add(turf);
 for(const [fn,x,z,scale,rot] of [[buatDomba,-.39,.32,.52,.05],[buatDomba,.36,-.48,.46,.10],[buatKambing,-.91,-.34,.34,-.10],[buatKambing,.93,.35,.34,Math.PI]]){const animal=fn();animal.scale.setScalar(scale);animal.position.set(x,.06,z);animal.rotation.y=rot;g.add(animal);}
 return g;
}
