// kursi putar cangkang pink dengan kaki bintang lima dan roda (menghadap +z, sandaran di -z).
// proporsi dari studi objek tim (eksplorasi 4 objek).
import * as THREE from 'three';
import { M, bar, cyl, grp, rbox } from '../util.js';

export function buatKursiPutar(warna = '#cb7f7c') {
  const g = grp();
  const shell = M(warna, 0.65);
  const hitam = M('#23282a', 0.5, { metalness: 0.3 });
  const krom = M('#c6cace', 0.28, { metalness: 0.75 });

  // cangkang tunggal melengkung dari bibir dudukan sampai sandaran
  const curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,.49,.245),new THREE.Vector3(0,.465,.11),new THREE.Vector3(0,.46,-.12),
    new THREE.Vector3(0,.52,-.235),new THREE.Vector3(0,.72,-.275),new THREE.Vector3(0,.95,-.32)
  ]);
  const pos=[], idx=[], rows=28, cols=18, layer=(rows+1)*(cols+1);
  for(let side=0;side<2;side++)for(let i=0;i<=rows;i++){
    const t=i/rows, q=curve.getPoint(t), tan=curve.getTangent(t), width=.255*(1-.16*t-.13*Math.pow(Math.abs(t-.5)*2,8));
    for(let j=0;j<=cols;j++){
      const u=j/cols*2-1, bend=.042*u*u, thick=side*.024;
      pos.push(u*width,q.y+bend*Math.abs(tan.z)+thick*tan.z,q.z+bend*tan.y-thick*tan.y);
      if(i<rows&&j<cols){const a=side*layer+i*(cols+1)+j; if(side)idx.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2);else idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}
    }
  }
  const edge=(a,b)=>idx.push(a,b,a+layer,b,b+layer,a+layer);
  for(let j=0;j<cols;j++){edge(j,j+1);edge(rows*(cols+1)+j+1,rows*(cols+1)+j);}
  for(let i=0;i<rows;i++){edge((i+1)*(cols+1),i*(cols+1));edge(i*(cols+1)+cols,(i+1)*(cols+1)+cols);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  shell.side=THREE.DoubleSide;
  const cangkang=new THREE.Mesh(geo,shell);cangkang.name='cangkang_kursi_menyatu';cangkang.castShadow=cangkang.receiveShadow=true;g.add(cangkang);
  // bantalan tipis pada dudukan seperti kursi asli
  rbox(.423,.045,.36,.021,0,.482,.025,M(warna,.82),g);
  bar([0, 0.12, 0], [0, 0.46, 0], 0.025, krom, g);
  cyl(0.04, 0.04, 0.09, 0, 0.18, 0, hitam, g, 16);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const p = [Math.sin(a) * 0.31, 0.09, Math.cos(a) * 0.31];
    bar([0, 0.19, 0], p, 0.021, shell, g);
    const r = cyl(0.045, 0.045, 0.045, p[0], 0.047, p[2], hitam, g, 16);
    r.rotation.z = Math.PI / 2;
  }
  return g;
}
