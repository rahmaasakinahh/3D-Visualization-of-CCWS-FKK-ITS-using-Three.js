import * as THREE from 'three';
import { M, box, cyl, bar } from '../interior/util.js';

// lampu jalan di tepian paving; tidak menambah tiang pada kanopi
export function tambahLampuJalan(scene, paving) {
  const group=new THREE.Group();group.name='lampu_jalan';scene.add(group);
  const colliders=[], lights=[];
  if(!paving)return {colliders,setTime(){}};
  const metal=M(0x656e73,.48,{metalness:.52}),baseMat=M(0x858980,.95);
  const min=paving.min,max=paving.max;
  const titik=[
    [min.x-1.3,max.z-4,1,0], [max.x+1.3,max.z-4,-1,0],
    [min.x+(max.x-min.x)*.32,max.z+1.4,0,-1],
    [min.x+(max.x-min.x)*.75,max.z+1.4,0,-1],
    [max.x+1.3,min.z+5,-1,0], [min.x-1.3,min.z+5,1,0]
  ];
  for(const [x,z,dx,dz] of titik) {
    const g=new THREE.Group();g.position.set(x,-.40,z);group.add(g);
    box(.40,.20,.40,0,.10,0,baseMat,g).name='pondasi_lampu_jalan';
    const pole=cyl(.055,.093,4.85,0,2.55,0,metal,g,12);pole.name='tiang_lampu_jalan';colliders.push(pole);
    bar([0,4.90,0],[dx*.48,5.10,dz*.48],.046,metal,g);
    bar([dx*.48,5.10,dz*.48],[dx*1.02,5.10,dz*1.02],.044,metal,g);
    const head=box(.31,.12,.62,dx*1.04,5.07,dz*1.04,metal,g);
    const lensMat=M(0xf1eee1,.35,{emissive:0xffe6b4,emissiveIntensity:0});
    const lens=box(.24,.025,.52,dx*1.04,4.998,dz*1.04,lensMat,g);
    if(dx){head.rotation.y=Math.PI/2;lens.rotation.y=Math.PI/2;}
    const light=new THREE.SpotLight(0xffe7bd,0,18,Math.PI*.39,.62,1.65);
    light.position.set(dx*1.04,4.98,dz*1.04);light.target.position.set(dx*2.2,0,dz*2.2);g.add(light,light.target);
    lights.push({light,lensMat});
  }
  return {colliders,setTime(day){const malam=1-THREE.MathUtils.smoothstep(day,.08,.52);for(const {light,lensMat} of lights){light.intensity=95*malam;lensMat.emissiveIntensity=2.1*malam;}}};
}
