// meja kasir kafe: badan abu, panel depan bermotif geometris oranye-abu-biru, permukaan putih. depan = +z.
import * as THREE from 'three';
import { M, box, grp, canvasTex, plane } from '../util.js';

export function buatCounter(w = 3.4, d = 0.62, h = 1.05) {
  const g = grp();
  const tex = canvasTex(1024, 320, (c, W, H) => {
    c.fillStyle = '#b4b7b8'; c.fillRect(0, 0, W, H);
    const poly=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.closePath();c.fill();};
    poly('#cf8069',[[.04,0],[.92,0],[.61,.30]]);
    poly('#42758c',[[.34,.16],[.51,.025],[.65,.30]]);
    c.fillStyle='#827569';c.fillRect(0,H*.68,W,H*.32);
    for(let i=0;i<85;i++){c.strokeStyle=i%3?'rgba(207,195,177,.22)':'rgba(51,44,39,.18)';c.beginPath();c.moveTo(0,H*.68+i*H*.32/85);c.lineTo(W,H*.68+i*H*.32/85);c.stroke();}
  });
  box(w, h - 0.05, d, 0, (h - 0.05) / 2, 0, M('#9a9fa3', 0.6), g);
  plane(w - 0.04, h - 0.12, tex, 0, (h - 0.05) / 2 - 0.0, d / 2 + 0.003, 0, g, { rough: 0.6 });
  box(w + 0.08, 0.05, d + 0.1, 0, h - 0.025, 0.02, M('#77726a', 0.52), g);
  // meja panjang untuk resepsionis, meja pendek berisi keranjang makanan
  if(w>1.8){
    box(.34,.045,.22,-w/2+.35,h+.025,0,M('#313334',.5),g);
  }else{
    for(let j=0;j<2;j++){
      const x=(j-.5)*.49, basket=M(j===0?'#e2b91c':'#e5e4dc',.8), ww=.43,dd=.30;
      box(ww,.025,dd,x,h+.025,0,basket,g);
      for(const z of [-dd/2,dd/2]){box(ww,.024,.025,x,h+.16,z,basket,g);for(let k=0;k<9;k++)box(.018,.13,.018,x-ww/2+k*ww/8,h+.09,z,basket,g);}
      for(const xx of [x-ww/2,x+ww/2])for(let k=0;k<6;k++)box(.018,.13,.018,xx,h+.09,-dd/2+k*dd/5,basket,g);
      for(let k=0;k<7;k++){const packet=box(.082,.12,.035,x+(k%4-1.5)*.092,h+.095+Math.floor(k/4)*.025,(Math.floor(k/4)-.5)*.11,M(['#ba3931','#e9bd3c','#6c9c49','#e9e4d1'][k%4],.75),g);packet.rotation.z=(k%3-1)*.13;}
      const price=canvasTex(256,100,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#363636';c.font='bold 54px Arial';c.textAlign='center';c.fillText(j===0?'12.000':'Rp 3.000',W/2,66);});plane(.20,.075,price,x,h+.095,dd/2+.014,0,g);
    }
  }
  return g;
}
