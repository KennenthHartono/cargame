// Bagian mobil yang bisa longgar lalu lepas: bumper, kap, sayap, spion.
// Modelnya tidak dipotong. Tiap bagian adalah kotak di koordinat mobil: shader bodi membuang isi kotak itu,
// dan kepingannya memakai geometri yang sama dengan aturan kebalikannya.
import {THREE,V3,scene,cam,G,patch,clamp,rnd} from './core.js';
import {build,box} from './craft.js';
import {realMat,uni,real} from './nyata.js';
import {SPECS,carGeo,carMat} from './cars.js';
import {BAGIAN} from './mobil.js';
import {surf} from './track.js';
import {sparks} from './fx.js';
import {sfx} from './audio.js';
/* [x0,x1, y0,y1, z0,z1, miring]: batas bawah naik "miring" meter tiap meter ke belakang */
const X=9,B={
 0:[[0,X,-1,.50,-X,-1.63],[0,X,-1,.52,1.63,X],[0,.62,.70,X,-1.78,-.95,.13],null,[.80,X,.90,1.08,-.58,-.38]],
 1:[[0,X,-1,.46,-X,-1.74],[0,X,-1,.50,1.71,X],[0,.58,.585,X,-1.98,-.80,.19],[0,X,1.0,X,1.74,X],[.87,X,.85,1.02,-.40,-.20]],
 2:[[0,X,-1,.60,-X,-1.88],[0,X,-1,.64,1.86,X],[0,.66,.84,X,-2.20,-.72,.08],[0,X,1.03,X,2.0,X],[.93,X,.94,1.1,-.33,-.13]],
 3:[[0,X,-1,.36,-X,-1.83],[0,X,-1,.50,1.80,X],[0,.50,.48,X,-1.85,-1.08,.24],[0,X,.95,X,1.80,X],[.96,X,.77,.92,-.70,-.46]]};
BAGIAN.forEach((r,i)=>B[i+4]=r);
const NB=6,of=(k,i)=>i===5?B[k]?.[4]:B[k]?.[i],MID={3:1,8:1,10:1,11:1,12:1,13:1};
/* model yang sedang tampil: selama model luar dimuat, bodi pengganti yang dipakai */
const kunci=c=>c.R?c.kind:c.body;
export const NAMA=['Bumper depan','Bumper belakang','Kap','Sayap','Spion','Spion'];
/* titik-titik untuk dress(): isi kotak ke uniform mobil */
export function pasang(c){const u=c.m.u,k=kunci(c);for(let i=0;i<NB;i++){const r=of(k,i),a=u.uRa.value[i],b=u.uRb.value[i];if(r){a.set(r[0],r[1],r[2],r[3]);b.set(r[4],r[5],r[6]||0,i===4?-1:i===5?1:0)}else{a.set(9,-9,9,-9);b.set(9,-9,0,0)}}utuh(c)}
export function utuh(c){c.pd=[0,0,0,0,0,0];c.ps=[0,0,0,0,0,0];if(c.m.u.uPm)c.m.u.uPm.value=0;for(const s of S)if(s.c===c&&(s.st===1||s.st===2&&c.id===0))buang(s);for(const t of c.isi||[])if(t)t.visible=false}
/* ---------- kepingan ---------- */
const N=16,S=[],M=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),va=new V3(),vb=new V3(),E=new THREE.Euler(),geo=new Map();
for(let i=0;i<N;i++){const u=uni(),g=new THREE.Group(),m=new THREE.Mesh(new THREE.BufferGeometry(),realMat(u,0));m.castShadow=true;m.frustumCulled=false;g.add(m);g.visible=false;scene.add(g);const km=carMat();S.push({id:i,ur:u,uk:km.u,mr:m.material,mk:km,u,g,m,st:0,c:null,i:0,t:0,v:new V3(),w:new V3(),h:new V3(),hg:new V3()})}
const buang=s=>{s.st=0;s.c=null;s.g.visible=false;if(s.g.parent!==scene)scene.add(s.g)};
function potong(k,i){const id=k*8+i;if(geo.has(id))return geo.get(id);const src=k<4?carGeo(k):real(k).b[1],p=src.attributes.position,ix=src.index||{count:src.attributes.position.count,getX:a=>a},r=of(k,i),sd=i===4?-1:i===5?1:0,inn=a=>{const x=sd?p.getX(a)*sd:Math.abs(p.getX(a)),y=p.getY(a),z=p.getZ(a);return x>=r[0]&&x<=r[1]&&z>=r[4]&&z<=r[5]&&y>=r[2]+(r[6]||0)*(z-r[4])&&y<=r[3]},o=[],bx=new THREE.Box3();
 for(let t=0;t<ix.count;t+=3){const a=ix.getX(t),b=ix.getX(t+1),c=ix.getX(t+2),n=[a,b,c].filter(inn);if(!n.length)continue;o.push(a,b,c);for(const v of n)bx.expandByPoint(va.fromBufferAttribute(p,v))}
 const g=new THREE.BufferGeometry();for(const n in src.attributes)g.setAttribute(n,src.attributes[n]);g.setIndex(o);const R={g,ct:bx.isEmpty()?new V3():bx.getCenter(new V3()),h:bx.isEmpty()?new V3(.1,.1,.1):bx.getSize(new V3()).multiplyScalar(.5),n:o.length};geo.set(id,R);return R}
function ambil(c,i){let s=S.find(s=>!s.st);if(!s){s=S.filter(s=>s.st===2).sort((a,b)=>b.t-a.t)[0]||S[0];if(s.st===1)s.c.ps[s.i]=2;buang(s)}const f=c.m.u,u=s.u=c.R?s.ur:s.uk,k=potong(kunci(c),i);if(!k.n)return null;s.m.material=c.R?s.mr:s.mk;
 for(const n in u){const a=u[n],b=f[n];if(!b||n==='uKeep'||n==='uPm')continue;if(Array.isArray(a.value))a.value.forEach((x,j)=>x.copy(b.value[j]));else if(a.value?.isVector2||a.value?.isVector3||a.value?.isVector4)a.value.copy(b.value);else a.value=b.value}
 u.uKeep.value=i;s.c=c;s.i=i;s.t=0;s.k=k;s.m.geometry=k.g;s.g.visible=true;return s}
/* rangka di balik bagian yang hilang */
const matIsi=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}),{nocol:1,mask:0,vdecl:'attribute vec3 aM;varying vec3 vM;',vert:'vM=aM;',decl:'varying vec3 vM;',color:'diffuseColor.rgb=vColor.rgb;vec4 kn=texture2D(tN,vO.xz*3.+vO.y);diffuseColor.rgb*=.7+.6*kn.r;',rough:'roughnessFactor=vM.x;'});matIsi.userData.key='isi';
const kisi=[];for(let i=0;i<15;i++)kisi.push([box(.92,.018,.03,0,-.42+i*.06,.0),'#3a3d40',.45,.6]);
const ISI=[build([[box(1,1,.04,0,0,.04),'#0b0c0d',.9,0],...kisi,[box(.84,.14,.09,0,.14,-.03),'#55595c',.42,.7],[box(.09,.13,.3,-.4,.16,.05),'#5d6165',.5,.6],[box(.09,.13,.3,.4,.16,.05),'#5d6165',.5,.6],[box(.3,.12,.02,-.2,-.25,-.02),'#1c5f7a',.5,.2]]),
 build([[box(1,1,.03,0,0,0),'#101112',.9,0],[box(.84,.14,.08,0,.10,.05),'#55595c',.42,.7],[box(.2,.16,.26,0,-.3,.06),'#6a6460',.4,.7],[box(.09,.12,.2,-.36,.12,.0),'#5d6165',.5,.6],[box(.09,.12,.2,.36,.12,.0),'#5d6165',.5,.6]]),
 build([[box(1,.03,1,0,-.17,0),'#0c0d0e',.9,0],[box(.42,.16,.52,0,-.07,.08),'#3b3e41',.45,.6],[box(.30,.05,.46,0,.02,.08),'#a4281d',.4,.3],[box(.05,.05,.40,-.17,.0,.08),'#9a9ea2',.3,.8],[box(.05,.05,.40,.17,.0,.08),'#9a9ea2',.3,.8],[box(.20,.14,.18,-.35,-.08,.33),'#17191b',.6,.1],[box(.16,.12,.20,.35,-.08,.32),'#d8d6cc',.5,0],[box(.5,.05,.07,0,-.02,-.33),'#1c1e20',.5,.2],[new THREE.CylinderGeometry(.05,.05,.34,10).rotateX(1.2).translate(.24,.0,-.16),'#1f2224',.6,.1]]),
 build([[box(1,.03,1,0,-.16,0),'#0d0e0f',.95,0],[box(.6,.10,.5,0,-.1,0),'#1d2023',.8,0]])];
const jenis=(k,i)=>i===2?(MID[k]?3:2):i;
function rangka(c,i){if(i>2||c.kind===13)return;const kd=kunci(c);c.isi??=[];let m=c.isi[i];if(!m){m=c.isi[i]=new THREE.Mesh(ISI[0],matIsi);m.castShadow=m.receiveShadow=true;c.b.add(m)}const r=of(kd,i),hw=SPECS[kd].hw||SPECS[kd].W*.97||.85;m.geometry=ISI[jenis(kd,i)];m.visible=true;m.rotation.set(0,0,0);
 if(i===2){const d=r[5]-r[4],y=r[2]+r[6]*d/2;m.position.set(0,y,(r[4]+r[5])/2);m.scale.set(r[1]*1.98,1,d*.99);m.rotation.x=-Math.atan(r[6])}else{const y0=c.kind===6?.42:.17,h=r[3]-y0+.04,s=i?-1:1,z=i?r[4]:r[5];m.position.set(0,y0+h/2,z-s*(c.kind===6?.12:.16));m.scale.set(hw*1.72,h,1)}}
/* langsung tampil hilang tanpa kepingan (untuk replay) */
export function rangkai(c,i){if(!of(kunci(c),i))return;c.ps[i]=2;c.m.u.uPm.value|=1<<i;rangka(c,i)}
/* i mulai menggantung (engsel di satu ujung) */
export function longgar(c,i){c.kotor=true;if(c.ps[i]||i>2)return lepas(c,i);const s=ambil(c,i);if(!s)return;c.ps[i]=1;c.m.u.uPm.value|=1<<i;rangka(c,i);const r=of(kunci(c),i),k=s.k;s.st=1;s.sd=Math.random()<.5?-1:1;
 if(i===2)s.hg.set(0,r[2]+r[6]*(r[5]-r[4])+.06,r[5]);else s.hg.set(s.sd*k.h.x*.92,k.ct.y,i?r[4]+.05:r[5]-.05);c.b.add(s.g);s.g.position.copy(s.hg);s.g.rotation.set(0,0,0);s.m.position.copy(s.hg).negate();s.a=0;s.umur=i===2?rnd(1.6,4):rnd(5,14)}
export function lepas(c,i,ke=1){c.kotor=true;if(!of(kunci(c),i)||c.ps[i]===2)return false;let s=S.find(s=>s.c===c&&s.i===i&&s.st===1);if(!s){s=ambil(c,i);if(!s){c.ps[i]=2;return false}s.m.position.copy(s.k.ct).negate();c.b.updateWorldMatrix(true,false);M.copy(c.b.matrixWorld);vb.copy(s.k.ct).applyMatrix4(M);q.setFromRotationMatrix(M)}
 else{s.g.updateWorldMatrix(true,true);M.copy(s.m.matrixWorld);vb.copy(s.k.ct).applyMatrix4(M);q.setFromRotationMatrix(M);s.m.position.copy(s.k.ct).negate()}
 if(s.g.parent!==scene)scene.add(s.g);s.g.position.copy(vb);s.g.quaternion.copy(q);s.st=2;s.t=0;s.diam=0;c.ps[i]=2;c.m.u.uPm.value|=1<<i;rangka(c,i);
 const v=Math.hypot(c.vx,c.vz),kap=i===2||i===3;s.v.set(c.vx*(kap?.72:.86)+rnd(-2,2),kap?rnd(4.5,7.5)+v*.05:rnd(1.2,3.4),c.vz*(kap?.72:.86)+rnd(-2,2)).multiplyScalar(ke);s.w.set(rnd(-1,1)*(kap?7:3),rnd(-4,4),rnd(-1,1)*(kap?3:5));
 const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(d<70)sfx.noise?.(.16,900,2600,.30*(1-d/75),'bandpass');return true}
/* dipanggil setelah penyok: (lx,lf) arah benturan di koordinat mobil, v laju */
export function kena(c,lx,lf,v){if(!c.ps)return;const add=(i,x)=>{if(!of(kunci(c),i)||c.ps[i]===2)return;c.pd[i]+=x;const p=c.pd[i];if(c.ps[i]===1?x>5||p>34:p>24)lepas(c,i);else if(!c.ps[i]&&p>12)longgar(c,i)};
 const x=Math.max(0,v-2.2);if(lf>.6){add(0,x*1.15);if(v>8)add(2,x*.95)}else if(lf<-.6){add(1,x*1.2);if(v>7)add(3,x*1.5)}if(Math.abs(lx)>.5&&v>4.5){add(lx<0?4:5,99);add(lf>0?0:1,x*.35)}}
/* ---------- tiap frame ---------- */
const SF={};
export function updBagian(dt,gy){for(const s of S){if(!s.st)continue;s.t+=dt;const c=s.c;
 if(s.st===1){if(!c.on||c.ps[s.i]!==1){buang(s);continue}s.g.visible=c.g.visible;const v=Math.abs(c.v||0),k=Math.min(1,v/30),n=Math.sin(G.now*31+s.id*2)*.5+Math.sin(G.now*47)*.5;
  if(s.i===2){const to=.10+1.15*clamp((v-5)/22,0,1);s.a+=(to-s.a)*Math.min(1,dt*(to>s.a?5:9));s.g.rotation.set(s.a+n*.05*k,n*.02*k,n*.03*k);if(v>17&&(s.umur-=dt)<0)lepas(c,2)}
  else{s.a+=(1-s.a)*Math.min(1,dt*6);const f=s.i?-1:1;s.g.rotation.set(n*.05*k,-s.sd*f*.16*s.a+n*.03*k,s.sd*(.17*s.a+n*.03*k));
   if(v>8&&Math.random()<dt*34){va.set(s.sd*-s.k.h.x*.9,.05,s.k.ct.z).applyMatrix4(c.g.matrixWorld);sparks(va.x,c.y+.06,va.z,c.vx,c.vz,1)}if(v>12&&(s.umur-=dt)<0)lepas(c,s.i)}continue}
 if(s.t>40){buang(s);continue}if(s.diam>1.2)continue;
 s.v.y-=15*dt;s.v.multiplyScalar(Math.exp(-dt*.25));s.g.position.addScaledVector(s.v,dt);const wl=s.w.length();if(wl>1e-3){q2.setFromAxisAngle(va.copy(s.w).divideScalar(wl),wl*dt);s.g.quaternion.premultiply(q2).normalize()}
 /* tinggi penyangga kotak yang berputar */
 M.makeRotationFromQuaternion(s.g.quaternion);const e=M.elements,h=s.k.h,sup=Math.abs(e[1])*h.x+Math.abs(e[5])*h.y+Math.abs(e[9])*h.z,p=s.g.position,y=(gy?gy(p.x,p.z):surf(p.x,p.z,SF).y)+.02+sup*.82;
 if(p.y<y){p.y=y;const vy=s.v.y;if(vy<-1.6){s.v.y=-vy*.32;const g=.72;s.v.x*=g;s.v.z*=g;s.w.set(s.w.x*.5+rnd(-1,1)*-vy*.45,s.w.y*.7+rnd(-1,1)*-vy*.3,s.w.z*.5+rnd(-1,1)*-vy*.45);if(vy<-3&&Math.random()<.8)sparks(p.x,y-.1,p.z,s.v.x,s.v.z,3)}else{s.v.y=0;const f=Math.exp(-dt*2.6);s.v.x*=f;s.v.z*=f;if(Math.hypot(s.v.x,s.v.z)>5&&Math.random()<dt*22)sparks(p.x,y-.1,p.z,s.v.x,s.v.z,1);
   /* rebah ke sisi paling pipih */
   const ax=h.x<h.y&&h.x<h.z?0:h.y<h.z?1:2;va.set(e[ax*4],e[ax*4+1],e[ax*4+2]);if(va.y<0)va.negate();vb.set(va.z*-1,0,va.x).multiplyScalar(1);const t=Math.hypot(vb.x,vb.z);s.w.multiplyScalar(Math.exp(-dt*7));if(t>.03)s.w.addScaledVector(vb,dt*42);if(t<.06&&s.v.lengthSq()<.05)s.diam+=dt;else s.diam=0}}}}
/* mobil lewat menendang kepingan */
export function tendang(cars){for(const s of S){if(s.st!==2)continue;const p=s.g.position;for(const c of cars){if(!c.on||s.t<.5)continue;const dx=p.x-c.x,dz=p.z-c.z,v=Math.hypot(c.vx,c.vz);if(v<4||Math.abs(p.y-c.y)>1.2)continue;const f=dx*Math.sin(c.h)-dz*Math.cos(c.h),r=dx*Math.cos(c.h)+dz*Math.sin(c.h);if(Math.abs(f)<2.4&&Math.abs(r)<1.1){s.v.set(c.vx*.8+rnd(-2,2),rnd(2,4.5),c.vz*.8+rnd(-2,2));s.w.set(rnd(-8,8),rnd(-6,6),rnd(-8,8));s.diam=0;s.t=Math.max(.3,Math.min(s.t,.45));if(c.hum)sfx.crash(.12)}}}}
export const sapu=()=>S.forEach(buang);
export const keping=S;
