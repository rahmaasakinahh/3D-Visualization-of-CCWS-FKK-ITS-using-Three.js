import * as THREE from 'three';
import { M, box, rbox, cyl, bar, grp } from '../interior/util.js';
const rubber=M(0x1c1e20,.91),metal=M(0xaeb5bb,.35,{metalness:.72}),black=M(0x26282b,.65),glass=M(0x24343b,.19,{metalness:.22}),red=M(0x991c20,.26),white=M(0xdfeaf2,.22),dark=M(0x15181b,.85);
function wheel(r,w,x,y,z,g,axis='x'){
 const t=cyl(r,r,w,x,y,z,rubber,g,32);if(axis==='x')t.rotation.z=Math.PI/2;else t.rotation.x=Math.PI/2;
 for(const s of [-1,1]){const xx=x+(axis==='x'?s*w*.51:0),zz=z+(axis==='z'?s*w*.51:0);const rim=cyl(r*.69,r*.69,.024,xx,y,zz,metal,g,24);if(axis==='x')rim.rotation.z=Math.PI/2;else rim.rotation.x=Math.PI/2;const hub=cyl(r*.22,r*.22,.034,xx,y,zz,black,g,12);if(axis==='x')hub.rotation.z=Math.PI/2;else hub.rotation.x=Math.PI/2;}
}
// permukaan mobil dari rangkaian penampang melintang, garis kap dan atap tidak berupa balok
function loft(rows,mat,g){const p=[],idx=[],n=8;rows.forEach(([z,w,y0,y1])=>{const hw=w/2;[[-hw*.83,y0],[-hw,y0+.10],[-hw,y1-.11],[-hw*.78,y1],[hw*.78,y1],[hw,y1-.11],[hw,y0+.10],[hw*.83,y0]].forEach(([x,y])=>p.push(x,y,z));});for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=b+n,d=a+n;idx.push(a,d,b,b,d,c);}for(let k=1;k<n-1;k++){idx.push(0,k,k+1);const a=(rows.length-1)*n;idx.push(a,a+k+1,a+k);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
function quad(points,mat,g){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.material.side=THREE.DoubleSide;m.castShadow=true;g.add(m);return m;}
export function buatMobil(color){const g=grp(),body=M(color,.32,{metalness:.33});g.name='mobil_hatchback';
 // bodi bawah, bumper dan kabin
 loft([[-1.94,1.46,.32,.63],[-1.80,1.70,.28,.85],[-1.15,1.76,.25,.91],[.85,1.76,.25,.91],[1.52,1.68,.29,.82],[1.88,1.46,.34,.69]],body,g);
 loft([[-1.38,1.50,.82,.94],[-.88,1.37,.86,1.48],[.58,1.36,.86,1.49],[1.24,1.52,.84,.92]],body,g);
 // kaca depan dan belakang serta dua jendela samping
 quad([[-.53,1.51,.59],[.53,1.51,.59],[.61,.995,1.18],[-.61,.995,1.18]],glass,g);
 quad([[-.57,1.01,-1.33],[.57,1.01,-1.33],[.51,1.51,-.86],[-.51,1.51,-.86]],glass,g);
 for(const s of [-1,1]){quad([[s*.675,.99,1.04],[s*.63,1.43,.53],[s*.63,1.43,-.08],[s*.72,.98,-.08]],glass,g);quad([[s*.72,.98,-.15],[s*.63,1.43,-.15],[s*.63,1.42,-.82],[s*.71,.98,-1.25]],glass,g);
  for(const z of [-1.18,1.16])wheel(.30,.19,s*.81,.31,z,g);
  rbox(.18,.13,.25,.04,s*.92,1.02,.84,body,g);box(.17,.075,.025,s*.94,1.02,.70,glass,g);
  for(const z of [-.25,.70])rbox(.028,.045,.18,.012,s*.885,.78,z,metal,g);
  box(.022,.095,2.04,s*.883,.36,0,black,g);
 }
 // lampu dan kisi radiator
 for(const s of [-1,1]){rbox(.41,.14,.14,.035,s*.52,.68,1.83,white,g);rbox(.33,.17,.12,.025,s*.59,.73,-1.88,red,g);rbox(.25,.055,.05,.015,s*.61,.41,1.88,black,g);}
 rbox(.83,.21,.07,.035,0,.48,1.90,dark,g);for(let y=.41;y<.57;y+=.035)box(.76,.009,.012,0,y,1.94,metal,g);
 for(const z of [-1.96,1.96])box(.40,.115,.018,0,.44,z,black,g);
 g.userData.collider=g.children[0];return g;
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
// kendaraan diam di parkir, tidak menutup jalur masuk gedung
export function tambahKendaraan(scene,skala){const group=grp(0,0,0,0,scene);group.name='kendaraan_parkir';const colliders=[];
 for(const [x,z,ang,col] of [[-8.5,12.4,Math.PI,0xa5a9ad],[-5.9,12.4,Math.PI,0xeeeeeb],[6.9,12.4,Math.PI,0x42484e],[9.5,12.4,Math.PI,0xd8d9d6]]){const car=buatMobil(col);car.position.set(x*skala.x,-.34,z*skala.z);car.rotation.y=ang;group.add(car);colliders.push(car.userData.collider);}
 const colors=[0xededeb,0x272b2f,0x34383b,0x424a50,0x8d282b,0xbcbdbb,0x192a3a];
 for(let i=0;i<10;i++){const m=buatMotor(colors[i%colors.length]);m.position.set((-22.9+i*.82)*skala.x,-.18,-4.0*skala.z);m.rotation.y=Math.PI+(i%3-1)*.11;group.add(m);colliders.push(m.userData.collider);}
 return {group,colliders};}
