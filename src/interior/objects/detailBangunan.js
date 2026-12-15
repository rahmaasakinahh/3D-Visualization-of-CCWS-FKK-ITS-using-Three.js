import * as THREE from 'three';
import { M, box, rbox, cyl, bar, grp, canvasTex, plane } from '../util.js';
// panel listrik abu-abu dengan tiga indikator, meter, pengunci dan label peringatan
export function buatPanelListrik(){const g=grp();g.name='panel_listrik';const metal=M(0x888984,.76,{metalness:.25}),edge=M(0x666963,.8),black=M(0x303334,.7),pipe=M(0xdadad2,.72);
 rbox(.57,.72,.16,.014,0,1.73,0,metal,g);box(.54,.69,.025,0,1.73,.087,metal,g);
 for(const [i,col] of [0xc53229,0xe5ba30,0x438e50].entries()){const led=cyl(.023,.023,.018,-.16+i*.10,1.98,.105,M(col,.38),g,16);led.rotation.x=Math.PI/2;}
 box(.11,.14,.017,0,1.82,.107,black,g);box(.08,.10,.019,0,1.83,.119,M(0xbfc9bd,.5),g);
 for(let i=0;i<3;i++)box(.033,.026,.014,-.065+i*.065,1.67,.112,black,g);box(.035,.12,.035,.22,1.69,.12,edge,g);
 const tex=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#eac74c';c.beginPath();c.moveTo(w/2,10);c.lineTo(w-12,h-20);c.lineTo(12,h-20);c.closePath();c.fill();c.lineWidth=12;c.strokeStyle='#232421';c.stroke();c.fillStyle='#242522';c.beginPath();c.moveTo(145,56);c.lineTo(90,138);c.lineTo(130,138);c.lineTo(110,201);c.lineTo(179,109);c.lineTo(139,109);c.closePath();c.fill();});plane(.115,.11,tex,-.125,1.51,.117,0,g,{transparent:true});
 // kabel turun dari panel, membelok ke sudut, dan mengikuti jalur dinding
 for(let i=0;i<5;i++){
  const x=-.22+i*.10, end=-.38-i*.027, bawah=1.16-i*.035;
  const pts=[[x,1.37,-.018],[x,1.25,-.035],[x-.07,bawah+.03,-.048],[end+.08,bawah,-.048],[end,bawah+.12,-.053],[end,2.95,-.053],[end,3.22,-.053]].map(v=>new THREE.Vector3(...v));
  const curve=new THREE.CatmullRomCurve3(pts);const m=new THREE.Mesh(new THREE.TubeGeometry(curve,48,.011,8,false),pipe);m.castShadow=true;g.add(m);
 }
 // dua pipa turun menuju plint di bawah kotak
 for(const x of [-.10,.02])bar([x,1.34,-.04],[x,.12,-.04],.012,pipe,g);

 return g;}
// unit ac dinding yang tampak di atas jendela belakang
export function buatAC(){const g=grp(),ivory=M(0xeae8df,.62),dark=M(0x353c3c,.7);g.name='ac_dinding';rbox(1.0,.26,.19,.035,0,0,0,ivory,g);rbox(.87,.055,.018,.008,0,-.077,.101,dark,g);for(let i=0;i<15;i++)box(.008,.041,.015,-.4+i*.057,-.077,.113,ivory,g);box(.86,.014,.013,0,.035,.101,M(0x93bfc6,.55),g);return g;}
// lemari putih beroda di samping mockup kereta
export function buatLemari(){const g=grp(),ivory=M(0xe5e2d6,.8),gap=M(0xaaa99e,.9);g.name='lemari_kereta';box(.64,1.50,.55,0,.83,0,ivory,g);for(let i=0;i<6;i++)box(.60,.012,.012,0,.26+i*.19,.282,gap,g);box(.16,.065,.016,.15,1.45,.284,gap,g);for(const x of [-.25,.25])for(const z of [-.20,.20]){const w=cyl(.05,.05,.035,x,.06,z,M(0x303030,.8),g,16);w.rotation.z=Math.PI/2;}return g;}
