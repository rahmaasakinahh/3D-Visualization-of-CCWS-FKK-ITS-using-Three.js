// banner menu berdiri (x-banner): kain oranye di rangka x hitam. menghadap +z.
import * as THREE from 'three';
import { M, box, bar, rbox, grp, canvasTex, plane, roundRectPath, C } from '../util.js';

export function buatBannerX() {
  const g = grp();
  const hitam = M(C.hitam, 0.5);
  const W = 0.62, H = 1.62;
  // rangka x di belakang kain + dasar
  bar([-0.26, 0.1, -0.03], [0.26, 1.55, -0.03], 0.012, hitam, g);
  bar([0.26, 0.1, -0.03], [-0.26, 1.55, -0.03], 0.012, hitam, g);
  rbox(0.5, 0.04, 0.16, 0.015, 0, 0.03, -0.01, hitam, g);
  box(W + 0.02, 0.03, 0.02, 0, 0.15, 0, hitam, g);
  box(W + 0.02, 0.03, 0.02, 0, 1.62, 0, hitam, g);

  const tex = canvasTex(512, 1332, (ctx, w, h) => {
    ctx.fillStyle = '#f2b94b'; ctx.fillRect(0, 0, w, h);
    // kategori menu yang terlihat pada banner asli, tanpa harga yang belum terbaca pasti
    ctx.fillStyle='#f5d38a';ctx.fillRect(0,0,w,h);ctx.fillStyle='#d49a46';ctx.fillRect(0,0,w,45);ctx.fillRect(0,h-45,w,45);
    ctx.fillStyle='#54391f';ctx.font='italic bold 85px Georgia';ctx.fillText('Menu',28,135);
    const groups=[['ESPRESSO BASED',['Espresso','Americano','Hazelnut Americano','Vanilla Americano','Butterscotch Americano','Brown Sugar Americano','Caramel Americano','Dirty Latte']],['VARIAN MANUAL',['Kopi Tubruk Arabika','Kopi Tubruk Robusta','Kopi Tubruk Blend','Kopi V60 Arabika','Kopi V60 Robusta','Kopi V60 Blend','Vietnam Drip']],['NON COFFEE',['Matcha Latte','Milk Latte','Hazelnut Milk Latte','Vanilla Milk Latte','Chocolate Latte']],['VARIAN KOPI SUSU',['Coffee Latte','Hazelnut Coffee Latte','Vanilla Coffee Latte','Cappuccino']],['THAI TEA SERIES',['Thai Tea Latte','Thai Tea Coffee Latte']],['PREMIUM TEA',['English Breakfast Tea','Jasmine Green Tea','Green Tea','Lychee Tea','Oolong Tea']]];
    let y=190;for(const [title,items] of groups){ctx.fillStyle='#6e4924';ctx.font='bold 23px Georgia';ctx.fillText(title,28,y);y+=31;ctx.fillStyle='#48341f';ctx.font='21px Arial';for(const item of items){ctx.fillText(item,44,y,425);y+=25;}y+=10;}
    ctx.font='bold 32px Georgia';ctx.textAlign='center';ctx.fillText('SINYO KOPI',w/2,1245);
  });
  plane(W, H - 0.1, tex, 0, 0.9, 0.012, 0, g);
  const belakang = plane(W, H - 0.1, tex, 0, 0.9, -0.012, Math.PI, g);
  belakang.material.color.set(0xcccccc);
  return g;
}
