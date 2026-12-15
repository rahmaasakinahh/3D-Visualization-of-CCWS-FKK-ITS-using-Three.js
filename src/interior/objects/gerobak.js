// gerobak kopi kayu dengan panel tertutup dan atap pelana seperti foto asli
import { M, box, rbox, cyl, grp, canvasTex, plane, rng } from '../util.js';
export function buatGerobak(){const g=grp();g.name='gerobak_kopi';
 const tex=canvasTex(512,512,(c,w,h)=>{const r=rng(31);c.fillStyle='#a85f2d';c.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const x=r()*w,y=r()*h;c.strokeStyle=i%3?'#6c391c':'#e6a76b';c.globalAlpha=.04+r()*.22;c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8,y+50,x-9,y+95,x+5,y+150);c.stroke();}c.globalAlpha=1;},true);
 const wood=M(0xffffff,.64,{map:tex}),trim=M(0x87451f,.65),ivory=M(0xe5e2da,.78),rubber=M(0x292b2b,.83),metal=M(0xb7b8b4,.45,{metalness:.65});const W=1.25,D=.65;
 rbox(W,.78,D,.012,0,.48,0,wood,g);
 // panel kayu berpola kotak pada badan depan
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-.49+i*.245,y=.23+j*.23;box(.20,.19,.025,x,y,D/2+.007,wood,g);box(.21,.014,.034,x,y-.102,D/2+.01,trim,g);}
 // bingkai tiga gambar kopi tanpa menggunakan foto pihak ketiga
 const coffee=canvasTex(384,128,(c,w,h)=>{for(let i=0;i<3;i++){c.fillStyle=['#70503b','#48717d','#73533d'][i];c.fillRect(i*128,0,128,128);c.fillStyle='#e9ddd0';c.beginPath();c.ellipse(i*128+64,68,45,35,0,0,7);c.fill();c.fillStyle='#54311e';c.beginPath();c.ellipse(i*128+64,65,31,24,0,0,7);c.fill();c.strokeStyle='#e9c8a1';c.lineWidth=4;c.beginPath();c.arc(i*128+64,65,15,0,5);c.stroke();}});
 for(const x of [-.4,0,.4])box(.29,.26,.03,x,.52,D/2+.026,trim,g);plane(1.06,.22,coffee,0,.52,D/2+.045,0,g);
 box(W+.10,.065,D+.12,0,.91,0,wood,g);
 // dua bidang putih horizontal dan lis kayu; sisi belakang berupa papan kayu
 box(W-.055,.90,.025,0,1.42,-D/2+.027,wood,g);for(const z of [-D/2+.025,D/2-.025])for(const x of [-W/2+.035,W/2-.035])box(.065,1.0,.065,x,1.42,z,trim,g);
 for(const y of [1.18,1.67])box(W-.12,.44,.026,0,y,D/2-.024,ivory,g);
 for(const y of [.96,1.43,1.92])box(W+.01,.055,.07,0,y,D/2,trim,g);
 for(const x of [-W/2,W/2]){box(.035,.9,D-.08,x,1.43,0,wood,g);for(const y of [1.0,1.43,1.88])box(.045,.045,D,x,y,0,trim,g);}
 // bingkai panel belakang, engsel dan pengunci logam
 for(const x of [-.49,.49])box(.055,.87,.035,x,1.42,-D/2-.008,trim,g);
 for(const y of [1.02,1.43,1.85])box(1.02,.055,.035,0,y,-D/2-.012,trim,g);
 for(const x of [-.44,.44]){box(.05,.085,.025,x,1.04,-D/2-.043,metal,g);box(.07,.025,.025,x,1.09,-D/2-.045,metal,g);}
 // atap pelana kayu dan roda kecil
 for(const s of [-1,1]){const b=box(W+.24,.055,.43,0,2.04,s*.19,wood,g);b.rotation.x=-s*.42;}
 box(W+.24,.04,.045,0,2.13,0,trim,g);
 for(const x of [-.51,.51])for(const z of [-.25,.25]){box(.06,.09,.065,x,.10,z,metal,g);const w=cyl(.06,.06,.035,x,.06,z,rubber,g,20);w.rotation.z=Math.PI/2;}
 return g;}
