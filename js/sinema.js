// Replay dan mode foto. Setiap 1/30 detik posisi semua mobil dicatat, dan setiap kali bodi berubah
// (penyok, bagian lepas, ganti cat) dibuat potret keadaannya. Pemutaran ulang memakai kedua catatan itu.
import {THREE,V3,cam,G,clamp,lerp,ss,rnd} from './core.js';
import {surf} from './track.js';
import {sparks} from './fx.js';
import {sfx} from './audio.js';
import {cutCam,gfx,render,resize} from './post.js';
import * as g from './game.js';
import {lepas,longgar,rangkai,sapu,utuh} from './bagian.js';
const {cars,run,P}=g,K=17,HZ=30,MAKS=HZ*14,va=new V3(),vb=new V3(),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ---------- potret keadaan bodi ---------- */
const LEWAT=/^(uPm|uKeep|uRa|uRb|uBrk|uHit|uCube|tCube)$/;
function potret(c){const u=c.m.u,o={};for(const n in u){if(LEWAT.test(n))continue;const v=u[n].value;o[n]=Array.isArray(v)?v.map(x=>x.clone()):v?.isVector2||v?.isVector3||v?.isVector4?v.clone():v}return{kind:c.kind,u:o,ps:c.ps.slice(),pd:c.pd.slice(),dm:c.dm,hl:c.hl,md:c.md,num:0}}
function terap(c,s,hidup){if(c.kind!==s.kind)g.dress(c,s.kind,null,0);const u=c.m.u;for(const n in s.u){const v=s.u[n],t=u[n];if(!t)continue;if(Array.isArray(v))v.forEach((x,i)=>t.value[i].copy(x));else if(v?.isVector2||v?.isVector3||v?.isVector4)t.value.copy(v);else t.value=v}c.dm=s.dm;c.hl=s.hl;c.md=s.md;
 if(!hidup||s.ps.some((x,i)=>x<c.ps[i])){utuh(c);s.ps.forEach((x,i)=>{if(x)rangkai(c,i)})}else s.ps.forEach((x,i)=>{if(x===1&&!c.ps[i])longgar(c,i);else if(x===2&&c.ps[i]!==2)lepas(c,i)});c.pd=s.pd.slice()}
/* ---------- merekam ---------- */
let buf=[],kej=[],ak=0,klip=null,calon=null;
export const kosong=()=>{buf=[];kej=[];klip=calon=null};
export const adaKlip=()=>!!klip,adaRekaman=()=>buf.length>45;
function bingkai(){const d=new Float32Array(cars.length*K),s=[];cars.forEach((c,k)=>{if(!c.on)return;const o=k*K,r=c.g.rotation,b=c.b;d[o]=1;d[o+1]=c.x;d[o+2]=c.y;d[o+3]=c.z;d[o+4]=c.h;d[o+5]=r.x;d[o+6]=r.z;d[o+7]=c.pi;d[o+8]=c.ro;d[o+9]=c.v||0;d[o+10]=c.st;d[o+11]=c.boost;d[o+12]=c.brk;d[o+13]=c.sk||0;d[o+14]=c.air>0?1:0;d[o+15]=c.bar?.visible?1:0;d[o+16]=c.ph;if(c.kotor||!c.potret){c.potret=potret(c);c.kotor=false}s[k]=c.potret});return{t:G.now,d,s}}
export function rekam(dt){if(G.mode!=='race'||run.phase==='idle')return;if((ak-=dt)>0)return;ak+=1/HZ;if(ak<-.1)ak=0;buf.push(bingkai());if(buf.length>MAKS)buf.shift();while(kej[0]&&kej[0].t<buf[0].t-1)kej.shift();
 if(calon&&G.now>calon.t+2.4){if(!klip||calon.v>klip.v)klip={v:calon.v,t:calon.t,id:calon.id,f:buf.filter(b=>b.t>calon.t-3.2),e:kej.filter(e=>e.t>calon.t-3.3)};calon=null}}
g.on.bentur=(c,v,x,z)=>{if(sin.aktif)return;kej.push({t:G.now,v,x,y:c.y,z,vx:c.vx,vz:c.vz});if(c.hum&&v>7&&(!calon||v>calon.v)&&(!klip||v>klip.v))calon={t:G.now,v,id:c.id}};
/* ---------- memutar ---------- */
export const sin={aktif:false,main:true,laju:1,t:0,t0:0,t1:1,gaya:0,foto:false,ubah(){}};
export const GAYA=['Otomatis','Kejar','Keliling','Pinggir jalan','Dekat roda'];
let F=[],EV=[],simpan=null,tc=0,id0=0,fi=-1,shot=null,sudut=0,mode0,keluar=null,phase0;
const FIELD=['on','x','y','z','h','vx','vz','vy','v','st','boost','brk','pose','pi','ro','sq','air','slip','drift','s','i','gy','hide','ax','yr','vis','sk','ph','rp'];
export function buka(jenis,selesai){const k=jenis==='klip'?klip:{f:buf.slice(),e:kej.slice(),t:0,id:P.id};if(!k||k.f.length<10)return false;
 simpan=cars.map(c=>({f:FIELD.map(n=>n==='pose'?c.pose&&c.pose.slice():c[n]),s:potret(c),vis:c.g.visible,bar:c.bar?.visible}));F=k.f;EV=k.e;tc=k.t;id0=k.id;keluar=selesai;Object.assign(sin,{aktif:true,main:true,laju:1,t0:F[0].t,t1:F[F.length-1].t,t:F[0].t,gaya:0,klip:jenis==='klip'});mode0=G.mode;phase0=run.phase;sapu();fi=-1;shot=null;ke(F[0].t);sfx.engine(0,0,0,0,0,0);sfx.sirene?.(0);return true}
export function tutup(){if(!sin.aktif)return;sin.aktif=false;sapu();cars.forEach((c,k)=>{const o=simpan[k];FIELD.forEach((n,i)=>c[n]=o.f[i]);if(o.f[0]||c===P)terap(c,o.s,false);c.g.visible=o.vis;if(c.bar)c.bar.visible=!!o.bar});cutCam();g.potongKamera();F=[];const f=keluar;keluar=null;f?.()}
const cari=t=>{let a=0,b=F.length-1;while(a<b){const m=(a+b+1)>>1;F[m].t<=t?a=m:b=m-1}return a};
function pasangBingkai(t,dt,hidup){const i=cari(t),A=F[i],B=F[Math.min(i+1,F.length-1)],k=B===A?0:clamp((t-A.t)/(B.t-A.t),0,1);cars.forEach((c,q)=>{const o=q*K,a=A.d,b=B.d;c.on=!!a[o];if(!c.on){c.g.visible=false;return}
  if(A.s[q]!==c.dipakai||!hidup){terap(c,A.s[q],hidup&&c.dipakai);c.dipakai=A.s[q]}
  const loncat=!b[o]||Math.hypot(b[o+1]-a[o+1],b[o+3]-a[o+3])>7,j=loncat?0:k,m=n=>a[o+n]+(b[o+n]-a[o+n])*j,ox=c.x,oz=c.z;c.x=m(1);c.y=m(2);c.z=m(3);c.h=a[o+4]+wrap(b[o+4]-a[o+4])*j;c.pose=[m(5),m(6)];c.pi=m(7);c.ro=m(8);c.v=m(9);c.st=m(10);c.boost=m(11);c.brk=a[o+12];c.sk=a[o+13];c.air=a[o+14]?.1:0;c.sq=0;c.vx=loncat?0:(b[o+1]-a[o+1])*HZ;c.vz=loncat?0:(b[o+3]-a[o+3])*HZ;c.vy=0;c.ax=c.yr=0;c.rp=1;c.drift=0;c.slip=a[o+13]*.4;c.hide=false;c.g.visible=true;if(c.bar)c.bar.visible=!!a[o+15]});fi=i}
/* lompat ke waktu tertentu */
export function ke(t){sin.t=clamp(t,sin.t0,sin.t1);sapu();for(const c of cars)c.dipakai=null;pasangBingkai(sin.t,0,false);shot=null;g.susun(0,false);kamera(0);cutCam()}
const tanah=(x,z)=>run.free?.gy?run.free.gy(x,z):surf(x,z,SF).y,SF={};
function arah(x,y,z,tx,ty,tz,fov){cam.position.set(x,Math.max(y,tanah(x,z)+.35),z);cam.up.set(0,1,0);cam.lookAt(vb.set(tx,ty,tz));cam.fov=fov}
export function selesaikanKamera(c){cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();const f=P.focus;f.set(c.x,c.y,c.z);cam.getWorldDirection(va);f.addScaledVector(va.setY(0).normalize(),40)}
let hk=0;
function kamera(dt){const c=cars[id0],seg=3.4;let m=sin.gaya;
 if(!m){const n=sin.klip?(sin.t<tc-1.1?0:1):Math.floor((sin.t-sin.t0)/seg);m=sin.klip?[3,2][n]:[1,3,4,2,3,1,4,3][n%8];if(!shot||shot.n!==n||shot.m!==m){shot={n,m};cutCam();hk=c.h}}
 else if(!shot||shot.m!==m||m===3&&sin.t>shot.akhir){shot={m,n:0};cutCam();hk=c.h}
 sudut+=dt*.42;const f=[Math.sin(c.h),-Math.cos(c.h)],r=[Math.cos(c.h),Math.sin(c.h)],nar=cam.aspect<.9?14:0;
 if(m===1){hk+=wrap(c.h-hk)*(1-Math.exp(-dt*3.5));const x=Math.sin(hk),z=-Math.cos(hk);arah(c.x-x*6.2,c.y+1.5,c.z-z*6.2,c.x+x*4,c.y+.7,c.z+z*4,46+nar)}
 else if(m===2){const a=c.h+2.2+sudut,R=sin.klip?6.6:7.4;arah(c.x+Math.sin(a)*R,c.y+1.7,c.z-Math.cos(a)*R,c.x,c.y+.55,c.z,42+nar)}
 else if(m===3){if(!shot.p){const h=sin.klip?Math.max(.6,tc-sin.t):seg*.55,q=F[cari(Math.min(sin.t+h,sin.t1))].d,o=id0*K,hx=Math.sin(q[o+4]),hz=-Math.cos(q[o+4]);let best=null;for(const s of[7.5,-7.5,5.2,-5.2]){const x=q[o+1]+-hz*s+hx*3,z=q[o+3]+hx*s+hz*3,y=tanah(x,z),e=Math.abs(y-q[o+2])+Math.abs(s)*.02+(surf(x,z,SF).road?.6:0);if(!best||e<best[3])best=[x,Math.max(y,q[o+2]-1)+1.0,z,e]}shot.p=best;shot.akhir=sin.t+seg}
  const p=shot.p,d=Math.hypot(p[0]-c.x,p[2]-c.z);arah(p[0],p[1],p[2],c.x,c.y+.6,c.z,clamp(2*Math.atan(3.0/Math.max(d,4))*57.3,9,62)+nar*.5)}
 else{const w=1.95;arah(c.x+r[0]*w-f[0]*2.3,c.y+.72,c.z+r[1]*w-f[1]*2.3,c.x+r[0]*.7+f[0]*5,c.y+.55,c.z+r[1]*.7+f[1]*5,64)}
 selesaikanKamera(c)}
export function putar(dt){let l=sin.main?sin.laju:0;if(sin.klip&&sin.gaya===0||sin.klip)l*=lerp(.2,1,ss(.30,1.2,Math.abs(sin.t-tc)));const d=dt*l;if(d>0){const a=sin.t;sin.t+=d;
  if(sin.t>=sin.t1){ke(sin.t0);return}pasangBingkai(sin.t,d,true);for(const e of EV)if(e.t>a&&e.t<=sin.t){if(e.v>1.5)sparks(e.x,e.y+.4,e.z,e.vx,e.vz,Math.min(18,4+e.v*1.3|0));if(e.v>3){sfx.crash(clamp(e.v/15,.06,1),e.v>10);G.shake=0}}}
 G.vel.set(cars[id0].vx*l,0,cars[id0].vz*l);G.now+=d;g.susun(d,d>0);kamera(dt*(sin.main?Math.max(l,.45):0));sin.ubah()}
/* ---------- foto ---------- */
export const foto={aktif:false,yaw:2.5,pit:.16,r:6.2,fov:38,rol:0,ty:.55,gx:0,filter:0,c:P};
export const FILTER=[['Asli','none'],['Hangat','saturate(1.18) sepia(.18) contrast(1.05)'],['Dingin','saturate(.95) hue-rotate(-8deg) contrast(1.08) brightness(1.02)'],['Hitam putih','grayscale(1) contrast(1.2)'],['Lawas','sepia(.42) saturate(.85) contrast(.95) brightness(1.06)']];
export function bukaFoto(){foto.c=sin.aktif?cars[id0]:P;const c=foto.c;const dx=cam.position.x-c.x,dz=cam.position.z-c.z;Object.assign(foto,{aktif:true,yaw:Math.atan2(dx,-dz),pit:.17,r:clamp(Math.hypot(dx,dz),4.2,9),fov:38+(cam.aspect<.9?16:0),rol:0,ty:.55,gx:0,filter:0});G.vel.set(0,0,0);cutCam()}
export function tutupFoto(){foto.aktif=false;cutCam();if(!sin.aktif)g.potongKamera()}
export function langkahFoto(){const c=foto.c,o=foto,a=o.yaw,ch=Math.cos(o.pit)*o.r;P.b.visible=true;g.susun(0,false);const rx=-Math.cos(a),rz=-Math.sin(a),tx=c.x+rx*o.gx,tz=c.z+rz*o.gx;arah(tx+Math.sin(a)*ch,c.y+o.ty+Math.sin(o.pit)*o.r,tz-Math.cos(a)*ch,tx,c.y+o.ty,tz,o.fov);cam.rotateZ(o.rol);selesaikanKamera(c)}
/* ambil gambar tajam: naikkan resolusi sebentar, gambar beberapa kali sampai halus, lalu salin */
export function jepret(){const q=gfx.q,s=gfx.scale;gfx.q=1;resize();cutCam();for(let i=0;i<8;i++){langkahFoto();render(P,P.g,1/60,0,g.noReflect)}const el=document.getElementById('gl'),k=document.createElement('canvas');k.width=el.width;k.height=el.height;const x=k.getContext('2d');x.filter=FILTER[foto.filter][1];x.drawImage(el,0,0);const url=k.toDataURL('image/jpeg',.93);gfx.q=q;gfx.scale=s;resize();cutCam();return url}
