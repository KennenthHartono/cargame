// Kerusakan bodi. Tiap benturan disimpan sebagai lekukan (titik, arah, dalam, jari-jari) di koordinat mobil,
// lalu shader yang melekukkan permukaan, membuat baret, memecah kaca, dan mematikan lampu. Hanya tampilan.
import {THREE,V3,clamp,rnd} from './core.js';
export const ND=8;
export const dmgUni=()=>({uDp:{value:Array.from({length:ND},()=>new THREE.Vector4())},uDd:{value:Array.from({length:ND},()=>new THREE.Vector4())},uDn:{value:0},uScr:{value:new THREE.Vector2()},uCr:{value:[new THREE.Vector4(),new THREE.Vector4()]}});
/* h(p) = bentuk lekukan: mangkuk halus ditambah kerutan logam; g = kemiringannya, dipakai untuk membelokkan arah permukaan */
export const DENT=`uniform vec4 uDp[${ND}],uDd[${ND}];uniform int uDn;
float dentH(vec3 p,int i,out vec3 g){vec3 q=p-uDp[i].xyz;float r2=uDp[i].w*uDp[i].w,t=dot(q,q)/r2;g=vec3(0.);if(t>=1.)return 0.;float a=1.-t,F=a*a,s=float(i)*2.1;vec3 dF=-4.*a*q/r2;
 /* kerutan logam: gelombang yang dibengkokkan supaya tidak berpola, makin kuat di lekukan yang dalam */
 vec3 kw=vec3(5.3,-6.1,4.2),kv=vec3(-3.1,4.4,6.7);float W=dot(p,kw)+s*2.3,V=dot(p,kv)+s;vec3 k1=vec3(7.,11.,8.)+1.9*cos(W)*kw,k2=vec3(-10.,5.,9.)+1.7*cos(V)*kv,k3=vec3(27.,-19.,31.)+2.6*cos(W+1.)*kw;
 float A=dot(p,vec3(7.,11.,8.))+1.9*sin(W)+s,B=dot(p,vec3(-10.,5.,9.))+1.7*sin(V)+s*1.7,C=dot(p,vec3(27.,-19.,31.))+2.6*sin(W+1.)+s*3.,m=clamp(uDd[i].w*1.5-.45,.12,1.);
 float w=1.-.30*m+.30*m*sin(A)*cos(B)+.05*m*sin(C);g=dF*w+F*m*(.30*(cos(A)*cos(B)*k1-sin(A)*sin(B)*k2)+.05*cos(C)*k3);return F*w;}
`;
export const DENT_V='if(uDn>0){vec3 dg;vec3 dp=position;for(int i=0;i<uDn;i++)transformed+=uDd[i].xyz*dentH(dp,i,dg);}\n';
export const DENT_F=DENT+`uniform vec2 uScr;uniform vec4 uCr[2];vec3 dG=vec3(0.);float dK=0.;
void dentF(vec3 p,vec3 n){for(int i=0;i<uDn;i++){vec3 g;float h=dentH(p,i,g);dG+=g*dot(uDd[i].xyz,n);dK=max(dK,h*uDd[i].w);}}
float hs(float n){return fract(sin(n*91.7)*4375.5);}
/* retak kaca: jari-jari dari titik benturan ditambah cincin patah */
float crack(vec3 p,float px){float o=0.;for(int i=0;i<2;i++){float am=uCr[i].w;if(am<.01)continue;vec3 q=p-uCr[i].xyz;vec2 u=abs(uCr[i].x)>.55?q.zy:vec2(q.x,length(q.yz)*sign(q.y+q.z*.3+1e-4));float r=length(u);if(r>am)continue;
  float N=17.,an=atan(u.y,u.x)/6.2832*N+.05*sin(r*15.+float(i)*2.)+.02*sin(r*47.),id=floor(an),w=px*.42+.0006,ar=6.2832*r/N;
  float l=smoothstep(w*1.6,w*.5,abs(fract(an)-.5)*ar)*step(r,am*(.30+.70*hs(id+3.)));
  /* cincin patah-patah di antara dua jari-jari */
  float rk=(r+.012*sin(fract(an)*3.1416))*11.+hs(id)*.6,ri=smoothstep(w*17.,w*6.,abs(fract(rk)-.5))*step(.42,hs(id*7.+floor(rk)))*step(r,am*.55);
  float f=smoothstep(am,am*.4,r);o=max(o,max(l*.42,ri*.34)*f+.07*f*f);o=max(o,smoothstep(.026,.006,r)*.5);}return o;}
`;
/* baret sampai logam: cl = bagian yang dicat */
export const SCRATCH=(paint)=>`{vec3 nO=normalize(vON);if(uDn>0)dentF(vO,nO);float sd=vO.x>0.?uScr.y:uScr.x,ax=abs(nO.x);
 float sc=dK*.95+sd*smoothstep(.45,.8,ax)*smoothstep(.22,.38,vO.y)*smoothstep(.92,.66,vO.y);
 if(sc>.01&&${paint}){float st=texture2D(tN,vec2((vO.z+vO.x)*.55,vO.y*7.)).r*.62+texture2D(tN,vec2((vO.z-vO.x)*1.7,vO.y*23.)+.37).g*.38;
  float m=smoothstep(0.,.07,sc-(1.16-st*1.25)),pr=smoothstep(0.,.10,sc-(1.02-st*1.25));
  c=mix(c,vec3(.10,.10,.105),pr*.75);c=mix(c,vec3(.42,.43,.44),m*.85);rgh=mix(mix(rgh,.6,pr),.36,m);mtl=mix(mtl*(1.-pr),.85,m);cc*=1.-max(pr,m);}
 c*=1.-.30*clamp(dK,0.,1.);}`;
export const NORMAL='if(uDn>0){vec3 nd=normalize(normal-normalMatrix*dG*(gl_FrontFacing?1.:-1.));normal=nd;nonPerturbedNormal=nd;}';
/* bayangan harus ikut penyok, kalau tidak lekukannya gelap sendiri */
export function depthMat(u){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DENT).replace('#include <begin_vertex>','#include <begin_vertex>\n'+DENT_V)};m.customProgramCacheKey=()=>'dentdepth';return m}

/* ---------- keadaan per mobil ---------- */
export function mend(c){const u=c.m.u;c.dents=[];c.dm=0;c.hl=1;c.hc=0;u.uDn.value=0;u.uScr.value.set(0,0);for(const k of u.uCr.value)k.w=0}
const n3=new V3();
/* (ox,oz): arah dunia dari mobil ke penghalang; v: laju benturan m/dtk; (wx,wz): titik kontak bila diketahui */
export function dent(c,S,ox,oz,v,wx,wz){if(v<3||!c.dents)return 0;const rx=Math.cos(c.h),rz=Math.sin(c.h),fx=Math.sin(c.h),fz=-Math.cos(c.h),lx=ox*rx+oz*rz,lf=ox*fx+oz*fz;
 const hw=(S.hw||.88),zF=S.z0,zR=S.z1;let px,pz;if(wx!=null){px=(wx-c.x)*rx+(wz-c.z)*rz;pz=-((wx-c.x)*fx+(wz-c.z)*fz)}else{px=Math.sign(lx)*hw;pz=lf>.05?zF*.82:lf<-.05?zR*.84:rnd(zF*.5,zR*.5)}
 const front=Math.abs(lf)>.72;if(front){pz=lf>0?zF:zR;px=clamp(px,-hw*.8,hw*.8)+rnd(-.15,.15)}else{px=Math.sign(lx||1)*hw;pz=clamp(pz+rnd(-.12,.12),zF*.9,zR*.9)}
 const y=S.y0+(front?.34:.38)+rnd(-.06,.10),dp=clamp((v-2.4)*.0135,.012,.25)*(front?1.15:.72),r=clamp(.40+v*.024,.42,front?1.0:.85);n3.set(-lx,-.10,lf).normalize();
 /* dekat lekukan lama: perdalam, kalau tidak buat baru; penuh: timpa yang paling dangkal */
 let d=c.dents.find(d=>Math.hypot(d.x-px,d.y-y,d.z-pz)<.42);const mx=front?.30:.17;
 if(d){const k=dp/(d.dp+dp);d.x+=(px-d.x)*k*.6;d.z+=(pz-d.z)*k*.6;d.dp=Math.min(mx,Math.hypot(d.dp,dp)*1.02+dp*.12);d.r=Math.max(d.r,r);d.n.lerp(n3,k).normalize()}
 else{d={x:px,y,z:pz,dp,r,n:n3.clone()};if(c.dents.length<ND)c.dents.push(d);else{let i=0;c.dents.forEach((e,j)=>{if(e.dp<c.dents[i].dp)i=j});c.dents[i]=d}}
 const u=c.m.u;c.dents.forEach((e,i)=>{u.uDp.value[i].set(e.x,e.y,e.z,e.r);u.uDd.value[i].set(e.n.x*e.dp,e.n.y*e.dp,e.n.z*e.dp,clamp(.30+e.dp*5.2,0,1))});u.uDn.value=c.dents.length;
 c.dm=Math.min(1,c.dm+dp*(front?1.25:.8));if(front&&lf>0&&dp>.06||!front&&pz<zF*.7&&dp>.05)c.hl=Math.max(0,c.hl-.5);
 let glass=0;if(v>10){const K=u.uCr.value,am=clamp(.22+(v-10)*.045,.2,.85);const g=c.dm>.6&&K[0].w>0&&K[1].w<=0?1:0,q=K[g];if(q.w<am){glass=1;if(q.w<=0){const w=S.gw||[1.02,-.55,1.2];front?q.set(rnd(-.3,.3),w[0],lf>0?w[1]:w[2],am):q.set(Math.sign(px)*.72,w[0],rnd(-.1,.3),am)}else q.w=am}}
 return 1+glass}
export function scrape(c,side,dt){const s=c.m.u.uScr.value,k=side>0?'y':'x';s[k]=Math.min(.56,s[k]+dt*.26)}
