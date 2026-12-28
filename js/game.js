// Logika balapan: fisika mobil pemain, lawan, tabrakan, aturan tiap acara, dan kamera.
import {THREE,V3,scene,cam,U,T,want,TECH,G,clamp,lerp,ss,rnd,store,calm,touch} from './core.js';
import {setEnv,weather,birds,env,head,boom} from './world.js';
import {trk,loadTrack,roadPos,samp,at,speedProfile,lod} from './track.js';
import {carGeo,carTex,carMat,wheelGeo,wheelMat,caliperGeo,SPECS} from './cars.js';
import {real,load,paintOf,realMat,rig,wheelsBegin,wheelsAdd,wheelsEnd,R0} from './nyata.js';
import {mend as mend0,dent,scrape,depthMat} from './penyok.js';
import {pasang,utuh,kena,updBagian,tendang} from './bagian.js';
import {resetReflect} from './reflect.js';
import {flame} from './craft.js';
import {puff,updFx,sparks,skid,clearSkids,shock} from './fx.js';
import {cutCam} from './post.js';
import {sfx,mus} from './audio.js';
import {CARS,PAINTS,UPG,COST,DIFF,NAMES,EVENTS,PRIZE,TUT,LOW,FILM,NEON,RIMC} from './data.js';
import {TRACKS} from './layout.js';
export const mend=c=>{mend0(c);utuh(c);c.kotor=true};
const va=new V3(),vb=new V3(),vc=new V3(),M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
/* ---------- simpanan ---------- */
const FRESH=()=>({cr:0,own:CARS.length>R0?CARS.map((_,i)=>i):[0],car:CARS.length>R0?R0:0,up:CARS.map(()=>({eng:0,acc:0,grp:0,nit:0})),paint:CARS.map((_,i)=>[0,5,4,2][i]??-1),stripe:CARS.map(()=>0),stars:EVENTS.map(()=>0),best:TRACKS.map(()=>0),tut:false,done:false});
export const save=Object.assign({...FRESH(),diff:1,shake:true,dmg:true,car2:CARS.length>R0?R0+1:1,rec:{polisi:0,derby:0,koin:[]},mod:{},view:0,abs:true,line:true},store.get('save',{}));
/* simpanan dari versi dengan jumlah mobil berbeda: lengkapi atau buang yang tidak ada */
{const f=FRESH(),n=CARS.length;for(const k of['up','paint','stripe']){const a=Array.isArray(save[k])?save[k]:[];save[k]=f[k].map((d,i)=>a[i]??d)}save.own=n>R0?f.own:save.own.filter(i=>i<n);if(!(save.car<n)||!save.own.includes(save.car))save.car=f.car;if(!(save.car2<n))save.car2=1}
export const persist=()=>store.set('save',save);
export const wipe=()=>{Object.assign(save,FRESH());persist();TRACKS.forEach((_,i)=>store.set('ghost'+i,null))};
export const starsN=()=>save.stars.reduce((a,b)=>a+b,0),unlocked=i=>i===0||save.stars[i-1]>0,trackOpen=()=>true;

/* ---------- mobil ---------- */
export const N=16,GRID=8;const wheels=new THREE.InstancedMesh(wheelGeo,wheelMat,(N+1)*4);wheels.castShadow=true;wheels.frustumCulled=false;scene.add(wheels);
const calip=new THREE.InstancedMesh(caliperGeo,wheelMat,(N+1)*4);calip.frustumCulled=false;scene.add(calip);
const blob=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.7,5.5).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float uT[12];void main(){vec2 d=max(abs(v)-vec2(.42,.62),0.)/vec2(.58,.38);gl_FragColor=vec4(0.,0.,0.,.72*uT[3]*pow(max(1.-length(d),0.),1.6));}'}),N+1);blob.frustumCulled=false;blob.renderOrder=1;scene.add(blob);
function mkCar(i){const m=carMat(),g=new THREE.Group(),b=new THREE.Mesh(carGeo(0),m);b.castShadow=b.receiveShadow=true;g.add(b);const gl=new THREE.Mesh(b.geometry,m.glass);gl.renderOrder=4;b.add(gl);const rm=realMat(m.u,0),rg=realMat(m.u,1);b.customDepthMaterial=depthMat({uDp:m.u.uDp,uDd:m.u.uDd,uDn:m.u.uDn});g.rotation.order='YXZ';scene.add(g);const fl=[flame(g,0,0,0,.09,.5),flame(g,0,0,0,.09,.5)];return{id:i,g,b,gl,m,rm,rg,R:null,body:0,fl,lod:0,x:0,z:0,y:0,h:0,vx:0,vz:0,vy:0,i:0,s:0,lat:0,lap:0,st:0,sp:0,ro:0,pi:0,boost:0,nit:0,brk:0,air:0,kind:0,ph:0,lv:0,nm:'',on:false}}
export const cars=Array.from({length:N},(_,i)=>mkCar(i));const ghost=mkCar(N);export const ghostC=ghost;/* bayangan: tembus pandang lewat alfa tetap, karena alfa di sini dipakai sebagai topeng motion blur */
for(const m of[ghost.m,ghost.rm])Object.assign(m,{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.ConstantAlphaFactor,blendDst:THREE.OneMinusConstantAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,blendAlpha:.5});
for(const c of[...cars,ghost])mend(c);
export const P=Object.assign(cars[0],{focus:new V3(),nm:'Kamu',drift:0,dt:0,slip:0,gear:1,rpm:.2,draft:0,hit:0,score:0,pend:0,hum:true});
export const P2=Object.assign(cars[1],{focus:new V3(),drift:0,dt:0,slip:0,gear:1,rpm:.2,draft:0,hit:0,hum:false});
export const body=P.g;
const C=(h,v)=>{const c=new THREE.Color(h);v.set(c.r,c.g,c.b)};
export function dress(c,kind,paint,stripe,dirt=.3,num=-1){c.kind=kind;c.lod=c.hum?0:1;const S=SPECS[kind],u=c.m.u,R=real(kind);c.R=R;c.body=R?kind:S.fb??kind;if(R){c.b.geometry=R.b[c.lod];c.gl.geometry=R.g[c.lod];c.b.material=c.rm;c.gl.material=c.rg;u.tAt.value=R.tex;u.uTx.value=R.tx?1:0}else{c.lod=0;c.b.geometry=c.gl.geometry=carGeo(c.body);c.b.material=c.m;c.gl.material=c.m.glass;const t=carTex(c.body);u.tA.value=t[0];u.tB.value=t[1]}
 if(paint)C(paint[1],u.uPaint.value);else{const q=paintOf(kind);q?u.uPaint.value.set(...q):C('#e8e8e8',u.uPaint.value)}C(paint?paint[2]:'#15171a',u.uAcc.value);u.uStr.value=stripe;u.uDirt.value=dirt;u.uNum.value=num;u.uPl.value=1+(c.id*7919+kind*131)%90000;u.uSp.value.set(S.z0+(kind===3?.75:.55),S.z1-(kind===0?.62:.34),S.py,(S.door[0]+S.door[1])/2-.02);
 modif(c,null);pasang(c);c.kotor=true;
 c.fl.forEach((f,i)=>f.position.set(S.ex[i%S.ex.length],S.ey?S.ey[i%S.ey.length]:S.y0+.115,S.z1+.05))}
/* modif tampilan: pelek, tinggi, kaca film, neon, jenis cat, warna bebas */
export const MOD0={rim:-1,rc:0,low:0,film:0,neon:0,fin:0,col:'',acc:''};
export function modif(c,m){const u=c.m.u;c.kotor=true;if(!u.uFin)return;m=m?{...MOD0,...m}:null;const f=FILM[m?.film||0],n=NEON[m?.neon||0][1];u.uFin.value=m?.fin||0;if(f[1]){C(f[1],va);u.uGl.value.set(va.x,va.y,va.z,f[2])}else u.uGl.value.set(0,0,0,0);if(n)C(n,u.uNeon.value);else u.uNeon.value.set(0,0,0);if(m?.col)C(m.col,u.uPaint.value);if(m?.acc)C(m.acc,u.uAcc.value);const r=m&&RIMC[m.rc][1];c.md=m?{rim:m.rim,low:LOW[m.low],rcv:r?new THREE.Color(r):null,neon:n?new THREE.Color(n):null}:null;if(m&&m.rim>=0&&!real(m.rim))load(m.rim).catch(()=>{})}
/* pasang angka mobil: puncak, tarikan, cengkeraman, nitro, sifat drift */
export function stats(c,k,u){const o=CARS[k];c.DR=o.dr||1;c.V=o.v*(1+UPG.eng.v[u?.eng||0]);c.A=o.a*(1+UPG.acc.v[u?.acc||0]);c.GR=o.g*(1+UPG.grp.v[u?.grp||0]);c.NI=o.n*(1+UPG.nit.v[u?.nit||0]);c.ms=o.ms||1.3}
export function dressP(k=save.car,p,s){const u=save.up[k];dress(P,k,PAINTS[p??save.paint[k]]??null,s??save.stripe[k],.18,save.num?save.num:-1);modif(P,save.mod[k]);if(!P.R&&SPECS[k].real)load(k).then(()=>{if(P.kind===k&&!P.R)dressP(k,p,s)},()=>{});sfx.car=k;stats(P,k,u);prof=null}
export function dressP2(){const k=save.car2;dress(P2,k,PAINTS[save.paint[k]]??null,save.stripe[k],.1);modif(P2,save.mod[k])}
let prof=null;

/* ---------- keadaan balapan ---------- */
export const cur={s:0,t:0,b:0,hb:false,n:false,look:false,ana:false},cur2={s:0,t:0,b:0,hb:false,n:false,look:false,ana:false};P.in=cur;for(const c of cars)c.in??={s:0,t:0,b:0,hb:false,n:false};P2.in2=cur2;
export const run={ev:null,idx:-1,ty:'bebas',laps:2,t:0,cd:0,phase:'idle',pos:1,n:8,lapT:0,lapN:0,best:0,laps_:[],score:0,mult:1,chain:0,out:0,tut:-1,steered:0,drifted:0,nitroed:0,msg:'',gap:0,done:0,wrong:0,top:0,hits:0,gh:null,rec:null,recN:0,order:[]};
export const on={toast(){},result(){},tut(){},count(){},hit(){},demoEnd(){},lap(){}};
const wet=()=>env.def?.rain?.86:1;
const D=()=>DIFF[save.diff];
const auto=()=>G.mode!=='race'||run.phase==='done';

/* Lawan disetel ke target waktu putaran: REF = putaran wajar dengan mobil standar, pace = pengali menurut tingkat acara */
const REF=[60.6,65.3,73.1,70.2,67.5,78.5],PC=[[0,1.13],[.10,1.115],[.24,1.08],[.38,1.05],[.54,1.0],[.68,.975],[.84,.95],[.93,.91],[1.1,.88]];
const pace=l=>{let i=0;while(i<PC.length-2&&PC[i+1][0]<l)i++;const[a,b]=[PC[i],PC[i+1]];return lerp(a[1],b[1],clamp((l-a[0])/(b[0]-a[0]),0,1))};
function lapEst(c){let v=c.pr[0],t=0;for(let r=0;r<2;r++){t=0;for(let i=0;i<trk.m;i++){const w=Math.min(c.pr[i],Math.sqrt(v*v+2*c.A*(1-.55*clamp(v/c.V,0,1))*trk.ds));t+=trk.ds/((v+w)/2);v=w}}return t}
function tune(c,goal){for(let q=0;q<5;q++){const m=clamp(lapEst(c)/goal,.75,1.35);for(let i=0;i<trk.m;i++)c.pr[i]*=m;c.V*=m;if(m>1)c.A*=Math.sqrt(m)}}

export function place(c,s,lat){const o=roadPos(s,lat,va);c.x=o.x;c.y=o.y;c.z=o.z;c.i=at(Math.floor((s%trk.len+trk.len)%trk.len/trk.ds));c.s=(s%trk.len+trk.len)%trk.len;c.lat=lat;c.h=Math.atan2(trk.TX[c.i],-trk.TZ[c.i]);c.vx=c.vz=c.vy=c.v=c.lv=0;c.air=0;c.st=c.sp=c.boost=c.brk=0;c.on=true;c.g.visible=true;c.gone=0}
let trackShown=-1;
export function useTrack(id){const k=TRACKS[id].env;if(trackShown===id)return;setEnv(k);loadTrack(id);trackShown=id;prof=null;clearSkids();mus.root={senja:45,fajar:47,siang:50,badai:43,malam:42,bara:40}[k];lod(cam.position,true)}
/* dunia selain sirkuit (pulau besar) dengan suasana pilihan */
export function useWorld(id,k){if(trackShown===id+k)return;setEnv(k);trk.id=-1;loadTrack(id);trackShown=id+k;prof=null;clearSkids();mus.root={senja:45,fajar:47,siang:50,badai:43,malam:42,bara:40}[k];lod(cam.position,true)}
export const cutAll=()=>cut();
/* ev = acara karier (angka) atau {t,ty,laps,lv} untuk balapan bebas */
export function start(ev){on.mulai?.();const idx=typeof ev==='number'?ev:-1,e=idx>=0?EVENTS[idx]:ev;useTrack(e.t);G.mode='race';G.paused=false;run.free=null;P2.hum=e.ty==='duo';run.split=P2.hum;P2.in=P2.hum?cur2:{s:0,t:0,b:0};dressP();
 const solo=['waktu','drift','hantu'].includes(e.ty),n=solo?1:e.ty==='duel'?2:e.ty==='duo'?2+(e.ai??4):GRID;Object.assign(run,{ev:e,idx,ty:e.ty,laps:e.laps,t:0,cd:3.9,phase:'grid',pos:n,n,lapT:0,lapN:0,best:0,laps_:[],score:0,pend:0,lastT:0,mult:1,chain:0,out:36,tut:-1,steered:0,drifted:0,nitroed:0,gap:0,done:0,wrong:0,top:0,hits:0,rec:[],recN:0,fin:[]});
 for(const c of cars){mend(c);c.on=false;c.g.visible=false;c.lap=0;c.fin=0;c.nit=c===P?.35:rnd(.2,.6)}
 const slot=e.ty==='gugur'?4:e.ty==='duo'?0:n-1;const gp=k=>[trk.len-6-k*7,(k%2?1:-1)*2.6];place(P,...(solo?[trk.len-10,0]:gp(slot)));Object.assign(P,{drift:0,dt:0,slip:0,gear:1,rpm:.2,draft:0,hit:0});
 const pool=PAINTS.map((p,i)=>i).filter(i=>i!==save.paint[save.car]).sort(()=>Math.random()-.5),nm=NAMES.slice().sort(()=>Math.random()-.5);
 /* lawan memakai mobil asli yang sudah termuat, tiap mobil sekali; makin tinggi acaranya makin kencang mobilnya */
 const TI=[.1,.35,.05,.6,.7,.9,1,1.15,1.1,1.7],lvl=(e.lv??.5)*1.35,grid=TI.map((t,i)=>[i+R0,Math.abs(t-lvl)+rnd(.75)]).filter(([i])=>real(i)&&i!==save.car).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
 if(P2.hum){place(P2,...gp(1));Object.assign(P2,{drift:0,dt:0,slip:0,gear:1,rpm:.2,draft:0,hit:0,nit:.35,nm:'Pemain 2'});dressP2();stats(P2,save.car2,save.up[save.car2]);cs2.init=false}
 for(let k=P2.hum?2:1;k<n;k++){const c=cars[k],lv=clamp((e.lv??.5)+(e.ty==='duel'?0:(n/2-k)*.028),0,1.1);place(c,...gp(k-1<slot?k-1:k));c.nm=e.ty==='duel'?'Sang Bara':nm[k];const kind=e.ty==='duel'?3:grid[k-1]??clamp(Math.floor(lv*3.2+rnd(-.5,.9)),0,3),asl=SPECS[kind].real&&(real(kind)?.tx||Math.random()<.55);dress(c,kind,e.ty==='duel'?['','#1a1b1f','#ff4a1c']:asl?null:PAINTS[pool[(k-1)%pool.length]],SPECS[kind].real?0:k%3,.3,e.ty==='duel'?1:11+(k*37+run.t|0)%88);
  const q=Math.pow(lv,1.18);c.V=lerp(57,82,q);c.gr=lerp(18,34,q);c.A=lerp(12,18,q);c.pr=speedProfile(c.gr*wet()*.98,c.V);tune(c,REF[e.t]*(pace(e.lv??.5)+(e.ty==='duel'?0:(k-1)*.0095)));c.off=rnd(-1,1);c.tl=c.lat;c.nt=rnd(6,16);c.vis=0}
 ghost.g.visible=false;run.gh=e.ty==='hantu'?store.get('ghost'+e.t,null):null;if(run.gh){dress(ghost,run.gh.car??0,['','#bfe9ff','#ffffff'],0,0);if(ghost.R)ghost.m.u.uTx.value=0}
 clearSkids();prof=null;camK=0;orb.a=rnd(2.2,3);cut();if(idx===0&&!save.tut){run.tut=0;on.tut(TUT(touch)[0].tx)}else on.tut(null)}
export function quit(){const bebas_=!!run.free;run.free?.stop?.();run.free=null;run.split=false;P2.hum=false;P2.in={s:0,t:0,b:0};G.mode='menu';G.paused=false;run.phase='idle';for(const c of cars)if(c!==P){c.on=false;c.g.visible=false}ghost.g.visible=false;on.tut(null);mend(P);dressP();if(!trk.m)return;if(P.free||bebas_){P.free=false;P.pose=null;place(P,trk.len*.03,0);P.drift=0;cut();return}const l=samp(trk.RL,P.s);if(Math.abs(P.lat-l)>6)place(P,P.s,l);P.drift=0;cut()}
export function idle(id){run.free=null;useTrack(id);G.mode='menu';run.phase='idle';dressP();place(P,trk.len*.03,0);P.vx=trk.TX[P.i]*24;P.vz=trk.TZ[P.i]*24;for(const c of cars)if(c!==P){c.on=false;c.g.visible=false}}
let demoI=-1,demoT=0;
export function demo(){start({t:trackShown<0?0:trackShown,ty:'bebas',laps:99,lv:.55});G.mode='demo';run.phase='go';run.cd=0;want.fill(0);demoI=-1;demoT=2.6;camK=1;on.toast('Tanpa teknik','begini hasil “bikin yang realistis”',2.6)}
export function stopDemo(){want.fill(1);quit()}
export const noReflect=[P.g,wheels,calip,blob,rig];
function cut(){resetReflect();cutCam();csA.init=cs2.init=false}

/* ---------- fisika pemain ---------- */
function project(c){let b=c.i,bd=1e9;for(let k=-7;k<=7;k++){const i=at(c.i+k),d=(trk.X[i]-c.x)**2+(trk.Z[i]-c.z)**2;if(d<bd){bd=d;b=i}}c.i=b;const dx=c.x-trk.X[b],dz=c.z-trk.Z[b],t=clamp((dx*trk.TX[b]+dz*trk.TZ[b])/trk.ds,-1,1);const os=c.s;c.s=((b+t)*trk.ds+trk.len)%trk.len;c.lat=dx*trk.NX[b]+dz*trk.NZ[b];if(os>trk.len*.75&&c.s<trk.len*.25)cross(c,1);else if(os<trk.len*.25&&c.s>trk.len*.75)c.lap--}
export const prog=c=>(c.lap-1)*trk.len+c.s;
function cross(c){c.lap++;if(c!==P||G.mode!=='race'||run.phase!=='go')return;if(c.lap>1&&c.lap>run.lapN){const t=run.lapT;run.laps_.push(t);const rec=!save.best[run.ev.t]||t<save.best[run.ev.t];if(rec){save.best[run.ev.t]=t;persist();if(run.rec.length)store.set('ghost'+run.ev.t,{t,car:save.car,d:run.rec})}if(!run.best||t<run.best)run.best=t;run.lapN=c.lap;run.lapT=0;run.rec=[];run.recN=0;if(c.lap<=run.laps)on.lap(c.lap,t,rec)}else if(c.lap===1){run.lapN=1;run.lapT=0;run.rec=[];run.recN=0}}
function drive(c,dt){const o=c.hum,cur=c.in;let f=[Math.sin(c.h),-Math.cos(c.h)],r=[Math.cos(c.h),Math.sin(c.h)],vf=c.vx*f[0]+c.vz*f[1],vr=c.vx*r[0]+c.vz*r[1];const pvf=vf;
 const V=c.V+15*c.boost,gr=c.GR*wet();const live=run.phase!=='grid';
 let th=live?cur.t:0,br=live?cur.b:0;if(run.phase==='grid'){c.rpm+=((cur.t>.2?.78+.12*Math.sin(G.now*21):.18)-c.rpm)*Math.min(1,dt*7)}
 const bo=live&&cur.n&&c.nit>.02&&vf>8;if(bo){if(!c.bn){sfx.nitro();shock(va.set(c.x,c.y+.6,c.z),.12);c.bn=true}c.nit=Math.max(0,c.nit-dt*.27);if(c===P)run.nitroed+=dt;th=1}else c.bn=false;if(c.mini>0)c.mini-=dt;c.boost+=((bo||c.mini>0?1:0)-c.boost)*(1-Math.exp(-dt*(bo?5:2.6)));
 if(o&&!auto()&&live&&save.abs!==false&&vf>16&&!run.bot){let nd=0;for(let q=6;q<vf*1.5+10;q+=8){const k=Math.abs(samp(trk.CUR,c.s+q));if(k<.004)continue;const vs=Math.sqrt(gr*1.38*(c.drift?1.75:1.12)/k);if(vf>vs)nd=Math.max(nd,(vf*vf-vs*vs)/(2*Math.max(q-3,4)))}if(nd>9){br=Math.max(br,clamp((nd-6)/24,0,.85));th*=.3;c.asb=1}else c.asb=0}
 if(c.air<=0){const lim=1-Math.pow(clamp(vf/V,0,1.3),2.4);vf+=dt*(th*c.A*(1+.75*c.boost)*lim+(c.draft>0?3.2*c.draft:0));if(br)vf+=vf>.5?-dt*27*br*wet():-dt*8*br*(vf>-9?1:0);vf-=dt*(vf*.018+(th?0:1.6)*Math.sign(vf)*Math.min(1,Math.abs(vf)));}
 c.st+=(cur.s-c.st)*(1-Math.exp(-dt*(cur.ana?16:10)));const av=Math.abs(vf),gl=gr*1.38,ym=Math.min(av/6,gl/Math.max(av,7)),A=o&&!auto()?D():DIFF[2];
 const sp0=Math.hypot(c.vx,c.vz);
 if(c.air<=0&&vf>5&&sp0>4){
  /* Arah gerak dan arah moncong dipisah: arah gerak berputar menurut setir, moncong menyimpang sebesar sudut selip.
     Saat drift arah gerak justru berputar lebih cepat, jadi mobil menempel di tikungan dan tidak terlempar keluar. */
  let ps=Math.atan2(c.vx,-c.vz),be=c.h-ps;be=Math.atan2(Math.sin(be),Math.cos(be));let w,bt,rate;const kr=samp(trk.CUR,c.s+av*.28)*av;
  if(!c.drift&&cur.hb&&live&&av>13&&Math.abs(c.st)>.16){c.drift=Math.sign(c.st);c.dt=0;c.rel=0}
  if(c.drift){c.dt+=dt;const into=c.st*c.drift;w=ym*(c.drift*1.08+c.st*.80);const hug=A.hug*(1-.45*Math.max(0,-into));if(kr*c.drift>0)w+=(kr-w)*hug;bt=c.drift*clamp((.40+.24*into+Math.min(.10,c.dt*.05))*c.DR,.14,.84);rate=4.2;
   c.rel=cur.hb?0:c.rel+dt;if(c.rel>.14||av<10){if(o&&c.dt>.8&&G.mode==='race'){c.mini=Math.min(1.2,.4+c.dt*.24);sfx.noise(.4,500,2600,.22,'bandpass')}c.drift=0;endDrift(true,c)}}
  else{w=c.st*ym;bt=c.st*.045;rate=6.5;if(o&&!auto()){const q=roadPos(c.s+7+av*.34,clamp(c.lat,-trk.W+2.4,trk.W-2.4)*.8,vb);let e=Math.atan2(q.x-c.x,-(q.z-c.z))-ps;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)<1)w+=clamp(e*2.6,-ym,ym)*A.as*(1-Math.abs(cur.s)*.5)}}
  /* dekat pagar, setir sedikit membantu menjauh */
  const sl=Math.sign(c.lat);if(o&&!auto()){const ta=Math.atan2(trk.TX[c.i],-trk.TZ[c.i]);let e=ps-ta;e=Math.atan2(Math.sin(e),Math.cos(e))*sl;const ed=clamp((Math.abs(c.lat)+Math.max(0,Math.sin(e))*sp0*.42-(trk.W-1.9))/2.6,0,1);if(ed>0&&e>-.05&&e<1.2)w-=sl*ed*A.edge*(.35+e*3.4)}
  let v=Math.max(0,sp0+(vf-pvf));v-=dt*(c.drift?1.2+Math.abs(w)*av*.055/c.DR:Math.abs(c.st)*ym*av*.13)*(c.boost>.4?.5:1);
  const k=be;ps+=w*dt;be+=(bt-be)*(1-Math.exp(-dt*rate));c.h=ps+be;c.yr=w+(be-k)/Math.max(dt,1e-4)*.35;c.vx=Math.sin(ps)*v;c.vz=-Math.cos(ps)*v;c.slip=be;c.v=v*Math.cos(be)}
 else{if(c.drift){c.drift=0;endDrift(c.air>0,c)}
  if(c.air<=0){const yr=c.st*ym*Math.sign(vf);c.h+=yr*dt;c.yr=yr;f=[Math.sin(c.h),-Math.cos(c.h)];r=[Math.cos(c.h),Math.sin(c.h)];const nr=vr*Math.exp(-dt*9);c.vx=f[0]*vf+r[0]*nr;c.vz=f[1]*vf+r[1]*nr;c.v=vf;c.slip=0}else{c.yr=0;c.h+=c.st*.25*dt}}
 c.x+=c.vx*dt;c.z+=c.vz*dt;project(c);
 /* pagar */
 const L=trk.W+.12,over=Math.abs(c.lat)-L;c.wall=0;if(over>0){const s=Math.sign(c.lat),i=c.i,nx=trk.NX[i]*s,nz=trk.NZ[i]*s;c.x-=nx*over;c.z-=nz*over;c.lat=L*s;const vn=c.vx*nx+c.vz*nz;if(vn>0){c.vx-=nx*vn*1.12;c.vz-=nz*vn*1.12;const ls=clamp((vn-1.5)*.013,.0,.26);c.vx*=1-ls-dt*.2;c.vz*=1-ls-dt*.2;const ta=Math.atan2(trk.TX[i],-trk.TZ[i]);let e=ta-c.h;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)<1.4)c.h+=e*Math.min(1,dt*5+vn*.012);c.wall=1;bump(c,vn,c.x+nx*1,c.z+nz*1,hurt(c,nx,nz,vn));if(save.dmg&&sp0>8){const lx=nx*Math.cos(c.h)+nz*Math.sin(c.h);if(Math.abs(lx)>.5)scrape(c,lx,dt)}if(c.drift&&vn>5){c.drift=0;endDrift(false,c)}}}
 /* naik turun jalan */
 const gy=roadPos(c.s,c.lat,vb).y,gv=(gy-(c.gy??gy))/Math.max(dt,1e-4);if(c.air>0){c.vy-=21*dt;c.y+=c.vy*dt;c.air+=dt;if(c.y<=gy){if(c.air>.35){sfx.crash(.25);G.shake+=.25;c.sq=.09;c.nit=Math.min(1,c.nit+c.air*.12)}c.y=gy;c.air=0;c.vy=gv}}else{if(c.vy-21*dt>gv+1.1&&av>30&&c.vy>0){c.air=.001;c.y+=c.vy*dt}else{c.y=gy;c.vy=clamp(gv,-14,14)}}c.gy=gy;
 /* girboks */
 const R=[0,.17,.31,.46,.62,.80,1.12],q=clamp(av/c.V,0,1.1);if(live){if(q>R[c.gear]*.985&&c.gear<6){c.gear++;if(o&&!auto())sfx.shift()}else if(c.gear>1&&q<R[c.gear-1]*.86)c.gear--;const lo=c.gear>1?R[c.gear-1]*.62:0,rp=clamp(.2+.8*(q-lo)/(R[c.gear]-lo),.18,1);c.rpm+=(rp+(c.drift?.08:0)-c.rpm)*Math.min(1,dt*14)}
 c.brk=br>0||(!th&&av>5&&!live)?1:0;c.ax=(c.v-pvf)/Math.max(dt,1e-4);c.th=th;if(c===P)run.top=Math.max(run.top,av)}
/* lekukkan bodi; tiap mobil punya jeda singkat supaya satu benturan tidak dihitung berkali-kali */
export function hurt(c,nx,nz,v,wx,wz){if(!save.dmg||G.mode==='menu')return 0;if(c.hc>G.now&&v<(c.hv||0)*1.3)return 0;const r=dent(c,SPECS[c.R?c.kind:c.body],nx,nz,v,wx,wz);if(r){c.kotor=true;c.hc=G.now+.18;c.hv=v;kena(c,nx*Math.cos(c.h)+nz*Math.sin(c.h),nx*Math.sin(c.h)-nz*Math.cos(c.h),v)}return r}
export function bump(c,v,x,z,r=0){if(v>1.5)on.bentur?.(c,v,x,z);if(v>1.5){sparks(x,c.y+.4,z,c.vx,c.vz,Math.min(16,4+v*1.3|0));if(c.hum&&!auto()){if(!(c.hit>0)){sfx.crash(clamp(v/15,.06,1),r>1,clamp(((x-c.x)*Math.cos(c.h)+(z-c.z)*Math.sin(c.h))*.5,-.7,.7));if(c===P){on.hit(v);run.hits++}c.hit=.25}G.shake=Math.min(1.1,G.shake+v*.05)}}else if(Math.random()<.5&&Math.hypot(c.vx,c.vz)>12)sparks(x,c.y+.45,z,c.vx,c.vz,1)}
function endDrift(ok,c=P){if(c!==P)return;if(run.pend>0&&G.mode==='race'){if(ok){run.score+=Math.round(run.pend);run.lastD=Math.round(run.pend);run.lastT=G.now}run.pend=0;run.mult=1}else run.pend=0}
run.pend=0;

/* ---------- pengemudi otomatis (menu, demo, setelah finis) ---------- */
export function pilot(c,k=1){prof??=speedProfile(P.GR*wet()*1.12,P.V);const v=Math.max(0,c.v||0),la=9+v*.42,q=roadPos(c.s+la,samp(trk.RL,c.s+la),vb),h=Math.atan2(q.x-c.x,-(q.z-c.z));let e=h-c.h;e=Math.atan2(Math.sin(e),Math.cos(e));cur.s=clamp(e*3.2,-1,1);const lim=Math.min(samp(prof,c.s+v*.22),samp(prof,c.s+v*.6)+3)*k;cur.t=v<lim?1:0;cur.b=v>lim+2.5?1:0;cur.hb=false;cur.n=false;cur.ana=true}

/* ---------- lawan ---------- */
function rival(c,dt){const go=run.phase!=='grid';let sp=0;if(go){const pp=prog(P),me=prog(c),rb=G.mode==='race'&&!c.fin?clamp((pp-me)/260,-1,1)*(run.ty==='duel'?.035:.055):0;const dif=G.mode==='race'?D().ai:1;
  c.nt-=dt;if(c.nt<0&&samp(trk.VK,c.s+60)<.004){c.nt=rnd(9,22);c.bt=1.7}c.bt=(c.bt||0)-dt;c.boost+=((c.bt>0?1:0)-c.boost)*Math.min(1,dt*4);
  sp=Math.min(samp(c.pr,c.s+c.v*.10),c.V+9*c.boost)*dif*(1+rb)+c.boost*4;if(c.fin)sp*=.72;
  /* cari celah untuk menyalip */
  let tl=samp(trk.RL,c.s+c.v*.35)+c.off*.8;for(const o of cars){if(o===c||!o.on)continue;let ds=o.s-c.s;if(ds<-trk.len/2)ds+=trk.len;if(ds>trk.len/2)ds-=trk.len;if(ds>-3&&ds<9+Math.max(0,c.v-o.v)*1.5&&Math.abs(o.lat-tl)<2.5){const rt=o.lat+2.7,lf=o.lat-2.7,L=trk.W-1.3;tl=(Math.abs(rt-c.lat)<Math.abs(lf-c.lat)?rt<L:lf<-L)?rt:lf;if(ds>0&&ds<7&&Math.abs(o.lat-c.lat)<1.9)sp=Math.min(sp,o.v+.5)}}
  c.tl+=(clamp(tl,-trk.W+1.25,trk.W-1.25)-c.tl)*Math.min(1,dt*1.7)}
 const dv=sp-c.v;c.v+=clamp(dv,-23*dt,c.A*(1-.55*clamp(c.v/c.V,0,1))*(1+.6*c.boost)*dt);c.brk=dv<-3?1:0;c.ax=clamp(dv,-20,8);
 const lv=clamp((c.tl-c.lat)*2.2,-5.5,5.5)*Math.min(1,c.v/12);c.lv+=(lv-c.lv)*Math.min(1,dt*6);c.lat+=c.lv*dt;c.lat=clamp(c.lat,-trk.W-.1,trk.W+.1);
 const cu=samp(trk.CUR,c.s),os=c.s;c.s+=c.v*dt/(1-clamp(c.lat*cu,-.4,.4)*1);if(c.s>=trk.len){c.s-=trk.len;cross(c)}else if(c.s<0)c.s+=trk.len;c.i=Math.floor(c.s/trk.ds)%trk.m;const p=roadPos(c.s,c.lat,vb);c.x=p.x;c.y=p.y;c.z=p.z;
 const j=at(c.i+1),t=c.s/trk.ds-c.i,tx=lerp(trk.TX[c.i],trk.TX[j],t),tz=lerp(trk.TZ[c.i],trk.TZ[j],t);const sl=clamp(cu*c.v*c.v/26,-1.2,1.2);c.vis+=((Math.abs(sl)>.72?sl*.24:sl*.05)-c.vis)*Math.min(1,dt*3);c.h=Math.atan2(tx,-tz)+Math.atan2(c.lv,Math.max(c.v,6))+c.vis;c.vx=tx*c.v+trk.NX[c.i]*c.lv;c.vz=tz*c.v+trk.NZ[c.i]*c.lv;c.st=clamp(cu*18-c.vis*2,-1,1);c.slip=c.vis}

/* ---------- tabrakan antar mobil, di koordinat jalan ---------- */
function collide(){for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const A=cars[a],B=cars[b];if(!A.on||!B.on)continue;let ds=B.s-A.s;if(ds>trk.len/2)ds-=trk.len;if(ds<-trk.len/2)ds+=trk.len;const dl=B.lat-A.lat,LS=4.35,LL=1.92;if(Math.abs(ds)>LS||Math.abs(dl)>LL||Math.abs(A.y-B.y)>1.6)continue;const ps=LS-Math.abs(ds),pl=LL-Math.abs(dl),i=A.i,x=(A.x+B.x)/2,z=(A.z+B.z)/2;
  const shove=(c,s,l)=>{if(c.hum){c.x+=trk.TX[i]*s+trk.NX[i]*l;c.z+=trk.TZ[i]*s+trk.NZ[i]*l;project(c)}else{c.s=(c.s+s+trk.len)%trk.len;c.lat=clamp(c.lat+l,-trk.W,trk.W)}},kick=(c,s,l)=>{if(c.hum){c.vx+=trk.TX[i]*s+trk.NX[i]*l;c.vz+=trk.TZ[i]*s+trk.NZ[i]*l}else{c.v=Math.max(0,c.v+s);c.lv+=l}};
  const va1=A.vx*trk.TX[i]+A.vz*trk.TZ[i],vb1=B.vx*trk.TX[i]+B.vz*trk.TZ[i];
  if(pl<ps*.55){const s=Math.sign(dl)||1;shove(A,0,-s*pl/2);shove(B,0,s*pl/2);const la=A.hum?A.vx*trk.NX[i]+A.vz*trk.NZ[i]:A.lv,lb=B.hum?B.vx*trk.NX[i]+B.vz*trk.NZ[i]:B.lv,rel=(la-lb)*s;if(rel>0){kick(A,0,-s*rel*.62);kick(B,0,s*rel*.62);{const q=trk.NX[i]*s,w=trk.NZ[i]*s,ra=hurt(A,q,w,rel*1.1,x,z);hurt(B,-q,-w,rel*1.1,x,z);if(B.hum)bump(B,rel*.8,x,z);if(A.hum)bump(A,rel*.8,x,z,ra);else if(rel>2)sparks(x,A.y+.4,z,A.vx,A.vz,3)}}}
  else{const s=Math.sign(ds)||1;shove(A,-s*ps/2,0);shove(B,s*ps/2,0);const rel=(va1-vb1)*s;if(rel>0){kick(A,-s*rel*.55,0);kick(B,s*rel*.55,0);{const q=trk.TX[i]*s,w=trk.TZ[i]*s,ra=hurt(A,q,w,rel*1.1,x,z);hurt(B,-q,-w,rel*1.1,x,z);if(B.hum)bump(B,rel*.7,x,z);if(A.hum)bump(A,rel*.7,x,z,ra);else if(rel>3)sparks(x,A.y+.4,z,A.vx,A.vz,4)}}}}}

/* ---------- aturan ---------- */
function rules(dt){
 if(run.phase==='grid'){const p=Math.ceil(run.cd-.4);run.cd-=dt;const q=Math.ceil(run.cd-.4);if(q!==p&&q>=0&&q<3||p===4&&q===3){on.count(q);if(q>0)sfx.beep(520);else{sfx.beep(1040,.5);run.phase='go';for(const c of cars)c.lap=0;if(cur.t>.2&&P.rpm>.68&&P.rpm<.9){P.mini=.9;on.toast('Start sempurna','',1.2)}}}return}
 const act=cars.filter(c=>c.on);act.sort((a,b)=>(b.fin?1e7-b.fin:prog(b))-(a.fin?1e7-a.fin:prog(a)));run.order=act;run.pos=act.indexOf(P)+1;
 if(G.mode==='demo'){return}if(run.phase!=='go')return;run.t+=dt;run.lapT+=dt;
 const ah=act[run.pos-2],bh=act[run.pos];run.gap=run.pos>1&&ah?(prog(ah)-prog(P))/Math.max(P.v,15):bh?-(prog(P)-prog(bh))/Math.max(bh.v,15):0;
 if(run.ty==='hantu'||run.ty==='waktu'||true){run.recN-=dt;if(run.recN<0&&run.rec.length<2600&&P.lap>0){run.recN=.1;run.rec.push(+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1),+P.h.toFixed(2))}}
 /* poin drift */
 if(P.drift&&P.dt>.25&&Math.abs(P.slip)>.10){run.drifted+=dt;const b=Math.min(.7,Math.abs(P.slip));run.mult=Math.min(4,1+P.dt*.45);run.pend=(run.pend||0)+dt*b*P.v*17*run.mult;P.nit=Math.min(1,P.nit+dt*(.10+b*.34)*P.NI)}
 if(run.steered<9&&Math.abs(cur.s)>.4)run.steered+=dt;
 if(run.tut>=0){const l=TUT(touch);if(l[run.tut].ok(run)){sfx.ok();run.tut++;if(run.tut>=l.length){run.tut=-1;save.tut=true;persist();on.tut(null)}else on.tut(l[run.tut].tx)}}
 const wv=P.vx*trk.TX[P.i]+P.vz*trk.TZ[P.i];run.wrong=wv<-3?run.wrong+dt:0;
 if(run.ty==='gugur'&&act.length>1){run.out-=dt;if(run.out<=0){run.out=20;const l=act[act.length-1];if(l===P){finish(act.length);return}l.on=false;l.g.visible=false;for(let i=0;i<16;i++)puff(3,l.x+rnd(-1,1),l.y+rnd(1.2),l.z+rnd(-1,1),rnd(-3,3),rnd(1,4),rnd(-3,3),1.4,.8,3,.8);sfx.crash(.5);on.toast(l.nm+' tersingkir',(act.length-1)+' mobil tersisa',1.6);if(act.length===2){finish(1);return}}}
 else for(const c of act)if(c!==P&&!c.fin&&c.lap>run.laps)c.fin=run.t;
 if(run.ty==='duo'&&P2.lap>run.laps&&P.lap<=run.laps){P2.fin=run.t;finish(act.filter(c=>c!==P&&c.fin).length+1);return}
 if(P.lap>run.laps&&run.ty!=='gugur'){P.fin=run.t;finish(act.filter(c=>c!==P&&c.fin&&c.fin<run.t).length+1)}}
function finish(pos){run.phase='done';run.done=.001;run.pos=pos;P.fin=run.t;if(P.drift){P.drift=0;endDrift(true)}on.tut(null);const ok=settle(pos);ok?sfx.win():sfx.lose();on.toast(run.ty==='duo'?(P.lap>run.laps?'Pemain 1':'Pemain 2')+' menang':run.ty==='waktu'||run.ty==='hantu'?'Finis':run.ty==='drift'?'Selesai':pos===1?'Juara':'Posisi '+pos,'',2.6)}
let res=null;
function settle(pos){const e=run.ev,ty=run.ty;let st=0,cr=0;const tm=run.t;if(ty==='waktu')st=tm<=e.par[2]?3:tm<=e.par[1]?2:tm<=e.par[0]?1:0;else if(ty==='drift')st=run.score>=e.par[2]?3:run.score>=e.par[1]?2:run.score>=e.par[0]?1:0;else if(ty==='duel')st=pos===1?3:0;else st=Math.max(0,4-pos);
 cr=ty==='waktu'?[200,600,950,1400][st]:ty==='drift'?[200,600,950,1400][st]:ty==='duel'?(pos===1?4000:400):ty==='hantu'?150:PRIZE[pos-1]||120;cr=Math.round(cr*(1+(run.idx>=0?run.idx*.085:.1))*D().cr+Math.min(600,run.score*.05));
 let nw=false;if(run.idx>=0){nw=st>save.stars[run.idx];cr+=Math.max(0,st-save.stars[run.idx])*150;save.stars[run.idx]=Math.max(save.stars[run.idx],st);if(run.idx===EVENTS.length-1&&st)save.done=true}save.cr+=cr;persist();res={duo:ty==='duo'?(P.lap>run.laps?1:2):0,st,cr,pos,nw,ty,t:tm,idx:run.idx,ev:e,score:run.score,best:run.best,top:run.top*3.6,hits:run.hits,rec:save.best[e.t]};return st>0||run.idx<0&&pos<4}
export function buyUp(k){const u=save.up[save.car],l=u[k];if(l>=4||save.cr<COST[l])return false;save.cr-=COST[l];u[k]++;persist();dressP();return true}
export function buyCar(i){if(!save.own.includes(i)){if(save.cr<CARS[i].cost)return false;save.cr-=CARS[i].cost;save.own.push(i)}save.car=i;persist();dressP();return true}
export function rescue(){if(run.free){run.free.selamat?.(P);return}if(G.mode!=='race'||run.phase!=='go')return;place(P,P.s,clamp(P.lat,-3,3));P.vx=trk.TX[P.i]*12;P.vz=trk.TZ[P.i]*12;P.drift=0;csA.init=false}

/* ---------- tampilan mobil ---------- */
const gn3=(a,b)=>Math.sin(a*1.7+b)*.6+Math.sin(a*2.9+b*2)*.4;
let nw=0;const putih=new THREE.Color(1,1,1),rcw=new THREE.Color();
function show(c,k,dt){if(c!==P&&c!==ghost&&c.on)c.g.visible=Math.hypot(c.x-cam.position.x,c.z-cam.position.z)>2.7;
 if(!c.on&&c!==ghost||!c.g.visible||c===P&&!P.b.visible||c.hide){M.makeScale(0,0,0);blob.setMatrixAt(k,M);return}
 const i=c.i,cs=Math.cos(c.h),sn=Math.sin(c.h);const FR=c.pose,fy=FR?0:samp(trk.Y,c.s+1.4)-samp(trk.Y,c.s-1.4),al=FR?0:sn*trk.TX[i]-cs*trk.TZ[i],pit=FR?FR[0]+(c.air>0?-c.vy*.006:0):Math.atan2(fy,2.8)*al+(c.air>0?-c.vy*.006:0),bk=FR?FR[1]:trk.BK[i]*(cs*trk.NX[i]+sn*trk.NZ[i]);
 if(!c.rp){c.pi+=(clamp((c.ax||0)*.0030,-.05,.045)-c.pi)*Math.min(1,dt*7);c.ro+=(clamp((c.yr??c.st*.5)*(c.v||0)*.0021,-.07,.07)-c.ro)*Math.min(1,dt*7)}c.sq=(c.sq||0)*Math.exp(-dt*9);if(c.rp){c.sq=0}const jit=c.rp?0:gn3(c.s*.35,c.id)*.006*Math.min(1,(c.v||0)/30);
 c.g.position.set(c.x,c.y+.015,c.z);c.g.rotation.set(pit,-c.h,bk*1);c.g.updateMatrixWorld();c.b.position.y=-(c.sq||0)+jit-(c.md?.low||0);c.b.rotation.set(c.pi,0,c.ro);
 const S=SPECS[c.R?c.kind:c.body];c.ph=(c.ph+(c.v||0)*dt/S.wr)%6.2832;let dc=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(P2.hum)dc=Math.min(Math.hypot(c.x-P.x,c.z-P.z),Math.hypot(c.x-P2.x,c.z-P2.z))+4;if(c.R){wheelsAdd(c.kind,c.g.matrixWorld,c.ph,c.st,!c.hum&&dc>17,c.air>0?-.06:0,c.md);}else for(let w=0;w<4;w++){const fr=w<2,sd=w%2?1:-1;M.compose(va.set(sd*S.track,S.wr+.0+(c.air>0?-.06:0),fr?S.zf:S.zr),Q.setFromEuler(E.set(-c.ph,fr?-c.st*.42:0,0,'YXZ')),vc.setScalar(S.wr/.34));M.premultiply(c.g.matrixWorld);wheels.setMatrixAt(nw,M);wheels.setColorAt(nw,c.md?.rcv?rcw.copy(c.md.rcv).multiplyScalar(2.1):putih);M.compose(va,Q.setFromEuler(E.set(fr?2.4:.9,fr?-c.st*.42:0,0,'YXZ')),vc);M.premultiply(c.g.matrixWorld);calip.setMatrixAt(nw++,M)}
 if(c.R&&!c.hum){const l=dc<(c.lod===0?12:10)?0:dc<(c.lod<2?46:40)?1:2;if(l!==c.lod){c.lod=l;c.b.geometry=c.R.b[l];c.gl.geometry=c.R.g[l]}}
 else if(!c.R&&!c.hum){const d=dc,l=d>(c.lod?26:32)?1:0;if(l!==c.lod){c.lod=l;c.b.geometry=c.gl.geometry=carGeo(c.body,l)}}
 M.copy(c.g.matrixWorld);M2.makeTranslation(0,.03,0);M.multiply(M2);if(c.air>0)M.makeScale(0,0,0);blob.setMatrixAt(k,M);
 c.m.u.uBrk.value+=((c.brk?1:0)-c.m.u.uBrk.value)*Math.min(1,dt*18);if(c===P&&sfx.api){c.pop=.09;sfx.api=0}c.pop=Math.max(0,(c.pop||0)-dt);const b=Math.max(c.boost,c.pop>0?.28:0);c.fl.forEach((f,j)=>{f.visible=b>.05&&(j===0||SPECS[c.kind].ex.length>1);f.scale.set(.085+.03*b,.085+.03*b,(.35+1.0*b)*rnd(.8,1.1))})}
/* mesin rusak: asap putih, lalu hitam */
function smoke(c,dt){if(!(c.dm>.5)||!c.on||!c.g.visible)return;const S=SPECS[c.R?c.kind:c.body],hb=c.dm>.92,d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(d>70||Math.random()>dt*(hb?26:14))return;va.set(rnd(-.35,.35),S.y0+(S.me?.95:.85),S.me?S.z1*.55:S.z0*.62).applyMatrix4(c.g.matrixWorld);puff(hb?0:3,va.x,va.y,va.z,c.vx*.55+rnd(-.5,.5),rnd(1.2,2.4),c.vz*.55+rnd(-.5,.5),rnd(.7,1.3),.16,rnd(.9,1.6),hb?.42:.24,1.2)}
function tyres(c,dt){if(!c.on||c.air>0)return;const S=SPECS[c.kind],cs=Math.cos(c.h),sn=Math.sin(c.h),v=c.v||0,sl=c.hum||c.free?(c.drift?clamp(Math.abs(c.slip)*2.6,0,1):clamp((Math.abs(c.slip)-.10)*3,0,.6))+(c.brk&&v>14?.35:0)+(run.phase==='go'&&run.t<1.2&&c.in.t?.6:0):clamp((Math.abs(c.vis)-.12)*6,0,.7);const near=c.hum||Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<90;if(!c.rp)c.sk=sl;
 if(near)for(const sd of[-1,1]){const x=c.x+cs*sd*(S.wb?.x||.78)-sn*S.zr,z=c.z+sn*sd*(S.wb?.x||.78)+cs*S.zr;skid(c.id*2+(sd>0?1:0),x,c.y,z,cs,sn,v>6?sl*.9:0);
  const W=env.def?.rain?1:0;if(W&&v>14&&Math.random()<dt*v*.9)puff(3,x,c.y+.15,z,c.vx*.35+rnd(-1.5,1.5),rnd(1.5,3.6),c.vz*.35+rnd(-1.5,1.5),rnd(.5,.9),.22,1.5,.26,1.4);
  if(sl>.22&&v>5&&Math.random()<dt*46*sl)puff(3,x+rnd(-.1,.1),c.y+.18,z+rnd(-.1,.1),c.vx*.18+rnd(-1,1),rnd(.6,1.7),c.vz*.18+rnd(-1,1),rnd(.8,1.7),.32,rnd(1.5,2.7),.42*Math.min(1,sl+.2),1.1)}}

/* ---------- kamera ---------- */
export const orb={a:2.4,r:6.4,h:1.5,spin:.12,ox:0,oy:0};let camK=0;export const setCam=k=>{camK=k};
const csA={init:false,x:0,y:0,z:0,h:0},cs2={init:false,x:0,y:0,z:0,h:0};export const VIEWS=['Jauh','Dekat','Kap mesin'];
function camera(dt,P=cars[0],cs=csA,cur=P.in){const F=run.free,Y=F?null:trk.Y,gy=(x,z)=>F.gy(x,z);const v=Math.max(0,P.v||0),chase=(G.mode==='race'&&run.phase!=='done')||G.mode==='demo';camK=clamp(camK+(chase?dt*(run.phase==='grid'?.42:1.2):-dt*1.1),0,1);const k=ss(0,1,camK);
 const mh=v>4?Math.atan2(P.vx,-P.vz):P.h;let e=P.h-mh;e=Math.atan2(Math.sin(e),Math.cos(e));let th=mh+e*(P.drift?.38:.75)+(P.yr||0)*.10;if(cur.look&&chase)th+=Math.PI;if(!cs.init){cs.h=th;cs.y=P.y;cs.init=true}let d=th-cs.h;d=Math.atan2(Math.sin(d),Math.cos(d));cs.h+=cur.look?d:d*(1-Math.exp(-dt*6.5));cs.y+=(P.y-cs.y)*(1-Math.exp(-dt*(P.air>0?4:16)));
 const V=run.split?Math.min(save.view,1):save.view,R=[5.9,4.7,-.25][V]+(V<2?v*.010-P.boost*.5+clamp((P.ax||0)*.012,-.3,.3):0),HH=[1.95,1.5,1.12][V]+(V<2?SPECS[P.kind].ch||0:0);G.shake=(G.shake||0)*Math.exp(-dt*5);const sk=calm||!save.shake?0:G.shake*G.shake*.22+(P.boost*.012+Math.max(0,v-45)*.00022);
 const x=Math.sin(cs.h),z=-Math.cos(cs.h);let cx=P.x-x*R,cz=P.z-z*R,cy=cs.y+HH;if(V===2&&!cur.look){const hx=Math.sin(P.h),hz=-Math.cos(P.h);cx=P.x+hx*.35;cz=P.z+hz*.35;cy=P.y+1.13}
 vb.set(P.x+x*6,cs.y+[1.02,.95,1.05][V],P.z+z*6);if(V===2&&!cur.look)vb.set(P.x+Math.sin(P.h)*9,P.y+1.0+(F?gy(P.x+Math.sin(P.h)*9,P.z-Math.cos(P.h)*9)-P.y:samp(Y,P.s+9)-P.y)*.8,P.z-Math.cos(P.h)*9);else vb.y+=F?clamp(gy(P.x+x*9,P.z+z*9)-gy(P.x,P.z),-5,5)*.45:(samp(Y,P.s+(cur.look?-9:9))-samp(Y,P.s))*.55;if(F)cy=Math.max(cy,gy(cx,cz)+.75);
 va.set(cx,cy,cz);if(k<1){orb.a+=orb.spin*dt;const a=orb.a+P.h,X=Math.sin(a),Z=Math.cos(a);vc.set(P.x+X*orb.r,P.y+orb.h,P.z+Z*orb.r);if(F)vc.y=Math.max(vc.y,gy(vc.x,vc.z)+.6);else{const lat=(vc.x-trk.X[P.i])*trk.NX[P.i]+(vc.z-trk.Z[P.i])*trk.NZ[P.i],lm=trk.W+.7;if(Math.abs(lat)>lm){const q=lat-Math.sign(lat)*lm;vc.x-=trk.NX[P.i]*q;vc.z-=trk.NZ[P.i]*q}}va.lerp(vc,1-k);vc.set(P.x+Z*orb.ox,P.y+.62+orb.oy,P.z-X*orb.ox);vb.lerp(vc,1-k)}
 cam.position.set(va.x+rnd(-sk,sk),va.y+rnd(-sk,sk),va.z+rnd(-sk,sk));cam.up.set(0,1,0);cam.lookAt(vb);if(V===2&&k===1)P.b.visible=cur.look;else P.b.visible=true;
 const pf=cam.aspect<.8?16:cam.aspect<1.2?8:0,fv=(V===2?66:58)+pf+v*.13+P.boost*11;cam.fov+=(lerp(cam.aspect<.8?56:38,fv,k)-cam.fov)*(1-Math.exp(-dt*7));if(!cs.f){cam.fov=lerp(38,fv,k);cs.f=1}cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 P.focus.set(cam.position.x-Math.sin(0),P.y,cam.position.z);cam.getWorldDirection(vc);P.focus.addScaledVector(vc.setY(0).normalize(),95)}

/* ---------- garis panduan: panah di aspal, hijau = gas, merah = rem ---------- */
const GN=20,gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute([-.8,0,.55,-.8,0,.05,0,0,-.75,0,0,-.25,.8,0,.05,.8,0,.55],3));gg.setIndex([0,3,1,1,3,2,3,5,2,2,5,4]);
const guide=new THREE.InstancedMesh(gg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'varying vec3 c;void main(){c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c/max(max(c.r,c.g),c.b)*1.15,max(max(c.r,c.g),c.b)*.62);}'}),GN);guide.frustumCulled=false;guide.renderOrder=3;guide.setColorAt(0,new THREE.Color());scene.add(guide);noReflect.push(guide);const gc=new THREE.Color();let gp=null,gk='';
function showGuide(){guide.visible=save.line&&!run.free&&!run.split&&G.mode==='race'&&run.phase!=='done'&&run.phase!=='idle';if(!guide.visible)return;const k=[trk.id,P.GR,P.V].join();if(k!==gk){gk=k;gp=speedProfile(P.GR*wet()*1.30,P.V+12,21)}const s0=Math.ceil((P.s+9)/8)*8;for(let i=0;i<GN;i++){const s=s0+i*8,o=roadPos(s,samp(trk.RL,s)*.75,va),d=s-P.s,vs=samp(gp,s),can=Math.sqrt(vs*vs+2*17*Math.max(0,d-6)),x=(P.v-can)/5;gc.setRGB(clamp(1+x,.10,1),clamp(.92-x*.75,.10,.92),.14).multiplyScalar(clamp((s0+GN*8-s)/60,0,1)*clamp((d-6)/9,0,1));guide.setColorAt(i,gc);const a=at(Math.floor((s%trk.len)/trk.ds)),t=Math.atan2(trk.TX[a],-trk.TZ[a]);M.compose(vb.set(o.x,o.y+.035,o.z),Q.setFromEuler(E.set(Math.atan2(samp(trk.Y,s+2)-samp(trk.Y,s-2),4),-t,trk.BK[a],'YXZ')),vc.setScalar(1));guide.setMatrixAt(i,M)}guide.instanceMatrix.needsUpdate=guide.instanceColor.needsUpdate=true}

/* lampu ikut pemain yang sedang digambar layarnya */
function lampu(P){
 /* lampu depan, dan satu lampu jalan terdekat yang menyapu bodi */
 const nt=U.uNight.value,hd=Math.max(nt,env.def?.rain?.45:0);va.set(0,.65,-1.9).applyMatrix4(P.g.matrixWorld);head.position.copy(va);head.target.position.set(0,-.3,-24).applyMatrix4(P.g.matrixWorld);head.intensity=hd*330*T[4]*(.25+.75*P.hl);
 if(run.free?.lampu?.(boom)){}else if(P.boost>.1){boom.color.setHex(0x7fa8ff);va.set(0,.5,3).applyMatrix4(P.g.matrixWorld);boom.position.copy(va);boom.distance=14;boom.intensity=20*P.boost}else if(nt>.1){let b=null,bd=1e9;for(const l of trk.lamps){const d=(l[0]-P.x)**2+(l[2]-P.z)**2;if(d<bd){bd=d;b=l}}boom.color.setHex(0xffb060);boom.position.set(...b);boom.distance=34;boom.intensity=430*nt}else boom.intensity=0;}
/* pandangan pemain kedua: dipanggil setelah layar pemain pertama selesai digambar */
export function view2(dt){camera(dt,P2,cs2,cur2);lampu(P2)}
export function view1(dt){camera(dt);lampu(P)}
/* neon kolong: cahaya di aspal */
const neonM=new THREE.InstancedMesh(new THREE.PlaneGeometry(4.6,7.2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'varying vec2 v;varying vec3 c;void main(){v=(uv*2.-1.)*vec2(2.3,3.6);c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying vec3 c;uniform float uNight;void main(){vec2 d=abs(v)-vec2(.62,1.75);float o=length(max(d,0.));gl_FragColor=vec4(c*exp(-o*3.2)*smoothstep(1.6,.9,o)*(.45+.55*uNight),0.);}'}),N);neonM.frustumCulled=false;neonM.renderOrder=2;neonM.setColorAt(0,new THREE.Color());scene.add(neonM);noReflect.push(neonM);
function neonUpd(){let n=0;for(const c of cars)if(c.on&&c.md?.neon&&c.g.visible&&!(c.air>0)){M.copy(c.g.matrixWorld);M2.makeTranslation(0,.035,0);neonM.setMatrixAt(n,M.multiply(M2));neonM.setColorAt(n++,c.md.neon)}neonM.count=n;neonM.visible=n>0;if(n)neonM.instanceMatrix.needsUpdate=neonM.instanceColor.needsUpdate=true}
/* ---------- langkah ---------- */
/* gambar semua mobil, roda, neon, dan kepingan */
export function susun(dt,fx){nw=0;wheelsBegin();cars.forEach((c,k)=>show(c,k,dt));show(ghost,N,dt);wheelsEnd();wheels.count=calip.count=nw;if(wheels.instanceColor)wheels.instanceColor.needsUpdate=true;wheels.visible=calip.visible=nw>0;neonUpd();updBagian(dt,run.free?.gy);tendang(cars);wheels.instanceMatrix.needsUpdate=calip.instanceMatrix.needsUpdate=blob.instanceMatrix.needsUpdate=true;if(fx)for(const c of cars){tyres(c,dt);smoke(c,dt)}}
export const potongKamera=()=>cut();
let trail=0;
export function step(dt){G.now+=dt;U.uTime.value=G.now;for(let i=0;i<12;i++)T[i]+=clamp(want[i]-T[i],-dt*3.2,dt*3.2);if(!trk.m)return;
 if(G.mode==='demo'){demoT-=dt;if(demoT<=0){demoI++;if(demoI<12){want[demoI]=1;on.toast(...TECH[demoI],2.6);demoT=3.3}else if(demoI===12){on.toast('Dua belas teknik','semuanya hidup di browser',4);demoT=5}else{quit();on.demoEnd()}}}
 if(run.free&&run.phase!=='go'&&run.phase!=='grid'&&!run.bot){cur.s=0;cur.t=0;cur.b=.7;cur.hb=cur.n=false}else if(auto()||run.bot){pilot(P,G.mode==='menu'?.52:run.phase==='done'?.7:1);if(G.mode==='demo'&&demoI===10){cur.n=true;P.nit=1}}
 if(run.free)run.free.step(dt);else{
 /* sedotan angin */
 for(const P of P2.hum?[cars[0],P2]:[cars[0]]){let dr=0;for(const c of cars){if(c===P||!c.on)continue;let ds=c.s-P.s;if(ds<-trk.len/2)ds+=trk.len;if(ds>3.5&&ds<24&&Math.abs(c.lat-P.lat)<1.7&&P.v>24)dr=Math.max(dr,1-ds/30)}P.draft+=(dr-P.draft)*Math.min(1,dt*3);if(P.draft>.2&&run.phase==='go')P.nit=Math.min(1,P.nit+dt*.05*P.draft*P.NI);P.hit-=dt}
 /* dua langkah kecil supaya stabil di FPS rendah */
 const n=dt>.02?2:1;for(let i=0;i<n;i++){drive(P,dt/n);if(P2.hum)drive(P2,dt/n)}for(const c of cars)if(!c.hum&&c.on)rival(c,dt);collide();rules(dt);}
 if(run.gh&&run.phase==='go'){const d=run.gh.d,f=run.lapT/.1,i=(f|0)*4;if(i+7<d.length&&P.lap>0){const t=f%1;ghost.x=lerp(d[i],d[i+4],t);ghost.y=lerp(d[i+1],d[i+5],t);ghost.z=lerp(d[i+2],d[i+6],t);let e=d[i+7]-d[i+3];e=Math.atan2(Math.sin(e),Math.cos(e));ghost.h=d[i+3]+e*t;ghost.v=Math.hypot(d[i+4]-d[i],d[i+6]-d[i+2])/.1;ghost.i=P.i;let bd=1e9;for(let q=0;q<trk.m;q+=1){const w=(trk.X[q]-ghost.x)**2+(trk.Z[q]-ghost.z)**2;if(w<bd){bd=w;ghost.i=q}}ghost.s=ghost.i*trk.ds;ghost.g.visible=Math.hypot(ghost.x-P.x,ghost.z-P.z)>5}else ghost.g.visible=false}
 susun(dt,true);on.rekam?.(dt);
 G.vel.set(P.vx,0,P.vz);camera(dt);showGuide();lampu(P);
 /* kabut tipis dan garis angin saat ngebut */
 if((trail-=dt)<0&&P.v>38&&T[8]>.5){trail=.05;const a=P.h+rnd(-.5,.5),d=rnd(14,30);puff(2,P.x+Math.sin(a)*d,P.y+rnd(.6,5),P.z-Math.cos(a)*d,-P.vx*.12,3,-P.vz*.12,.22,.004+.006*P.boost,.004,1,.1)}
 updFx(dt);birds();weather(dt,p=>sfx.thunder(p));lod(cam.position);if(run.free&&run.phase!=='done')run.free.after?.(dt);
 if(run.phase==='done'){run.done+=dt;if(run.done>3.4){run.phase='idle';G.mode='menu';for(const c of cars)if(c!==P){c.on=false;c.g.visible=false}on.result(run.free?run.res:res)}}
 const rc=G.mode==='race',lo=run.phase==='go'&&rc;let rd=99,rr=.5,rk=null;for(const c of cars)if(c!==P&&c.on){const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(d<rd){rd=d;rk=c.R?c.kind:c.body;rr=clamp(.35+.6*((c.v/c.V*5)%1),.3,1)}}
 mus.k+=(((rc?(run.phase==='grid'?.5:.62+.3*clamp(P.v/P.V,0,1)*(P.lap>=run.laps?1.2:.9)):.22))-mus.k)*Math.min(1,dt*.8);sfx.basah=env.def?.rain?1:0;sfx.engine(rc?1:.22,P.rpm,P.th||0,P.air>0?0:P.sk||0,clamp(P.v/80,0,1)**2,P.boost,clamp(1-rd/45,0,1),rr,{rk,v:P.v||0,ws:P.wall?1:0})}
