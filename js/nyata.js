// Mobil dari model 3D asli. Berkas di mobil/*.glb sudah diolah: tiga tingkat detail, roda terpisah, satu atlas tekstur.
import {THREE,V3,scene,cam,patch,G} from './core.js';
import {MODEL as D} from './mobil.js';
import {exUni,REGION,CUT,CORAK,LAPIS,TPO} from './kulit.js';
import {REF,SPECS} from './cars.js';
import {dmgUni,DENT,DENT_V,DENT_F,SCRATCH,NORMAL} from './penyok.js';
export const R0=SPECS.length;
D.forEach(d=>{const f=SPECS[d.fb];SPECS.push({nm:d.nm,real:d.id,fb:d.fb,ch:d.ch||0,off:d.off||0,atap:d.atap,me:d.me,gw:d.gw,z0:-2.2,z1:d.ez,y0:.15,py:.4,door:[-.5,.6],track:f.track,wr:f.wr,zf:f.zf,zr:f.zr,ex:d.ex.map(e=>e[0]),ey:d.ex.map(e=>e[1])})});
const cars=[],wait=[];export const real=k=>cars[k];export const paintOf=k=>cars[k]?.paint;
/* ---------- memuat ---------- */
const A=(T,b,o,n,s,nz)=>new THREE.BufferAttribute(new T(b,o,n*s),s,nz);
function geo(bin,b0,p){const q=new Uint16Array(bin,b0+p.p,p.nv*4),pos=new Float32Array(p.nv*3),k=p.e/65535;for(let i=0;i<p.nv;i++)for(let j=0;j<3;j++)pos[i*3+j]=q[i*4+j]*k+p.mn[j];
 const ix=new(p.w===2?Uint16Array:Uint32Array)(bin,b0+p.i,p.ni),at={position:new THREE.BufferAttribute(pos,3),normal:A(Int8Array,bin,b0+p.n,p.nv,4,true),aC:A(Uint8Array,bin,b0+p.c,p.nv,4,true),aR:A(Uint8Array,bin,b0+p.m,p.nv,4,true),aU:A(Uint16Array,bin,b0+p.u,p.nv,2,true)};
 const mk=a=>{const g=new THREE.BufferGeometry();for(const n in at)g.setAttribute(n,at[n]);g.setIndex(new THREE.BufferAttribute(a,1));g.boundingSphere=new THREE.Sphere(new V3(...p.mn.map((x,i)=>(x+p.mx[i])/2)),Math.hypot(...p.mn.map((x,i)=>p.mx[i]-x))/2);return g};
 return[mk(ix.subarray(0,p.gi)),mk(ix.subarray(p.gi))]}
const white=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;
export function load(k){return wait[k]??=(async()=>{const S=SPECS[k],r=await fetch(`mobil/${S.real}.glb`);if(!r.ok)throw Error(S.real+' '+r.status);const bin=await r.arrayBuffer(),dv=new DataView(bin),jl=dv.getUint32(12,true),m=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,20,jl))).extras,b0=28+jl,P=m.parts;
  let tex=white;if(m.atlas){const im=await createImageBitmap(new Blob([new Uint8Array(bin,b0+m.atlas[0],m.atlas[1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});tex=new THREE.Texture(im);tex.flipY=false;tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.needsUpdate=true}
  const g=n=>P[n]&&geo(bin,b0,P[n]);const b=['b0','b1','b2'].map(g);Object.assign(S,{hw:Math.min(P.b0.mx[0],m.f.x+.17),z0:P.b0.mn[2],y0:P.b0.mn[1],track:m.f.x,wr:m.r.r,zf:m.f.z,zr:m.r.z,wf:m.f,wb:m.r});
  cars[k]={k,m,b:b.map(x=>x[0]),g:b.map(x=>x[1]),tex,paint:m.tex?[1,1,1]:m.paint.map(x=>Math.max(x,.006)),tx:m.tex,W:[wheel(k,tex,g('w00')[0],g('w01')[0],g('h0')?.[0]),wheel(k,tex,g('w10')[0],g('w11')[0],g('h1')?.[0])]};
  return cars[k]})().catch(e=>{wait[k]=null;throw e})}
/* ---------- roda ---------- */
export const rig=new THREE.Group();scene.add(rig);const CAP=18;
function wheel(k,tex,hi,lo,hub){const u=uni();u.tAt.value=tex;const m=realMat(u,0),mk=g=>{if(!g)return null;const i=new THREE.InstancedMesh(g,m,CAP);g.setAttribute('aRim',new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3));i.count=0;i.frustumCulled=false;i.castShadow=true;i.visible=false;rig.add(i);return i};return[mk(hi),mk(lo),mk(hub)]}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),va=new V3(),one=new V3(1,1,1),PI=Math.PI;
export function wheelsBegin(){for(const c of cars)if(c)for(const w of c.W)for(const i of w)if(i)i.count=0}
export function wheelsAdd(k,mat,ph,st,far,y,md){const rk=md?.rim>=0&&cars[md.rim]?md.rim:k,c=cars[rk],S=SPECS[k],So=SPECS[rk],rc=md?.rcv;for(let a=0;a<2;a++){const w=a?S.wb:S.wf,wo=a?So.wb:So.wf,sk=w.r/wo.r,p=ph*S.wr/w.r;for(const s of[1,-1]){const put=(I,spin)=>{if(!I||I.count>=CAP)return;
   /* sisi kiri memakai roda kanan yang diputar setengah lingkaran */
   E.set(spin?-p*1:0,a?0:-st*.42,s*(w.cam+(md?.low||0)*.9),'YZX');M.makeRotationFromEuler(E);if(s<0){M2.makeRotationY(PI);M.multiply(M2)}if(rk!==k)M.scale(va.set(1,sk,sk));M.setPosition(w.x*s,w.r+y,w.z);M.premultiply(mat);const at=I.geometry.attributes.aRim;if(rc&&spin)at.setXYZ(I.count,rc.r,rc.g,rc.b);else at.setXYZ(I.count,0,0,0);I.setMatrixAt(I.count++,M)};
  if(far)put(c.W[a][1],1);else{put(c.W[a][0],1);put(c.W[a][2],0)}}}}
const M2=new THREE.Matrix4();
export function wheelsEnd(){for(const c of cars)if(c)for(const w of c.W)for(const i of w)if(i){i.visible=i.count>0;i.instanceMatrix.needsUpdate=true;i.geometry.attributes.aRim.needsUpdate=true}}
/* ---------- material ---------- */
export const uni=()=>({uPaint:{value:new V3(1,1,1)},uAcc:{value:new V3(1,1,1)},uBrk:{value:0},uStr:{value:0},uDirt:{value:.1},uHit:{value:0},uNum:{value:-1},uSp:{value:new THREE.Vector4()},uTx:{value:0},tAt:{value:white},tDg:{value:null},...dmgUni(),...exUni(),...REF});
export function realMat(u,gl){u.tAt??={value:white};u.uTx??={value:0};if(!u.uPm)Object.assign(u,exUni());u.tPo=TPO;const m=patch(new THREE.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.03,metalness:1,roughness:.4,side:gl?THREE.FrontSide:THREE.DoubleSide,transparent:!!gl,depthWrite:!gl}),{nocol:1,mask:0,fog:'.6',begin:DENT_V,vdecl:DENT+'attribute vec3 aRim;varying vec3 vRim;attribute vec4 aC;attribute vec4 aR;attribute vec2 aU;varying vec4 vC;varying vec2 vR;varying vec2 vU;',vert:'vO=position;vRim=aRim;vC=aC;vR=aR.xy;vU=aU;',
 decl:REGION+`varying vec3 vRim;uniform vec4 uGl;uniform vec3 uNeon;uniform float uFin;varying vec4 vC;varying vec2 vR;varying vec2 vU;uniform sampler2D tAt,tDg,tPo;uniform samplerCube tCube;uniform float uCube,uBrk,uStr,uDirt,uNight,uHit,uNum,uTx;uniform vec3 uPaint,uAcc;uniform vec4 uSp;float cc=0.,mtl=0.,rgh=.4,crk=0.;`+DENT_F,
 color:gl?CUT+`vec3 c=mix(vec3(.006,.009,.010),uGl.rgb,uGl.a);rgh=.05;mtl=0.;cc=1.;if(uDn>0){dentF(vO,normalize(vON));crk=crack(vO,length(fwidth(vO)));c=mix(c,vec3(.75,.80,.82),crk);rgh=mix(rgh,.6,crk);}diffuseColor.rgb=c;`:CUT+`float ct=floor(vC.a*255.+.5),cl=floor(ct/16.),tx=step(.5,mod(ct,16.));vec4 tt=texture2D(tAt,vU);vec3 c=pow(vC.rgb,vec3(2.2));rgh=vR.x;mtl=vR.y;
 if(tx>.5){if(tt.a<.42)discard;c*=pow(tt.rgb,vec3(2.2));}
 cc=smoothstep(.34,.12,rgh)*(1.-mtl*.6);float x=abs(vO.x);
 if(cl>.5&&cl<1.5){vec3 an=abs(vON),pc=uPaint;
  if(uStr>.5&&uStr<1.5)pc=mix(pc,uAcc,smoothstep(.006,.0,abs(x-.22)-.10)*step(an.x,.62));
  if(uStr>1.5&&uStr<2.5&&an.x>.55){float b=vO.y-(.40+.06*vO.z);pc=mix(pc,uAcc,smoothstep(.006,.0,abs(b)-.055)+smoothstep(.004,.0,abs(b-.095)-.012));}
  ${CORAK}
  vec4 fk=texture2D(tN,vO.xz*31.+vO.y*23.);pc*=1.+tNOISE*(fk.a-.5)*.18*smoothstep(7.,1.5,dist)*(1.-uTx);
  c=mix(pc,c*pc,uTx);
  vec4 n=texture2D(tN,vO.zy*.55+vO.x*.2);float dt=uDirt*tNOISE*(1.-smoothstep(.10,.50,vO.y-.28*n.r));c=mix(c,vec3(.17,.13,.09),dt*.5);rgh=.32+dt*.4;mtl=.28*(1.-dt)*(1.-uTx*.6);cc=1.-dt*.8;
  ${LAPIS}
  glow+=uHit*vec3(1.);}
 else if(cl>2.5&&cl<3.5){rgh=.2;mtl=0.;cc=1.;float r=max(c.r-max(c.g,c.b)*.7,0.);glow+=c*(.35+uNight*1.2)+vec3(1.,.05,.025)*r*(.25+uNight*2.4+uBrk*9.);}
 else if(cl>3.5&&cl<4.5){float l=dot(c,vec3(.33));rgh=.15;cc=1.;mtl=.3;glow+=vec3(1.,.94,.8)*smoothstep(.12,.6,l)*(.25+uNight*9.);}
 else if(cl>4.5&&cl<5.5){rgh=max(rgh,.5);cc=0.;mtl*=.4;cav=.55;}
 else if(cl>5.5&&cl<6.5){vec2 q=vO.xy*46.;q.x+=step(1.,mod(q.y,2.))*.5;vec2 f=abs(fract(q)-.5);float w=smoothstep(.36,.44,max(f.x,f.y));float fr=smoothstep(14.,7.,dist);c=mix(vec3(.006),vec3(.05),w*fr);rgh=.5;mtl=.3;cc=0.;}
 else if(cl>6.5&&cl<7.5){rgh=.2;mtl=0.;cc=1.;glow+=c*(.25+uNight*.8);}
 ${SCRATCH('((cl>.5&&cl<1.5)||(cl<.5&&vR.x<.9))')}
 if(cl>2.5&&cl<7.5&&(cl<4.5||cl>6.5)&&uDn>0){float br=smoothstep(.16,.34,dK);glow*=1.-br;c*=1.-.8*br;rgh=mix(rgh,.7,br);cc*=1.-br;}
 if(cl>7.5&&uDn>0){float k=crack(vO,length(fwidth(vO)));c=mix(c,vec3(.6,.64,.66),k);rgh=mix(rgh,.6,k);}
 if(vRim.r+vRim.g+vRim.b>.001&&rgh<.62){float l=dot(c,vec3(.33));c=vRim*(.55+.6*smoothstep(.0,.5,l));mtl=.55;rgh=min(rgh,.3);cc=.7;}
 glow+=uNeon*smoothstep(.34,.08,vO.y)*step(cl,1.5)*.10;
 diffuseColor.rgb=c;`,
 rough:'roughnessFactor=mix(.5,clamp(rgh,.04,1.),tROUGH);',normal:gl?'':NORMAL,phys:'material.clearcoat*=cc*tROUGH;'},u);
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('varying vec4 vC;','varying vec4 vC;uniform mat3 normalMatrix;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.1,mtl,tROUGH);')
  .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
  {vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz),Rw=reflect(-wV,Nw);Rw.y=max(Rw.y,-.25);vec3 e=textureLod(tCube,Rw,.6).rgb;float k=uCube*tHDRI*tROUGH;
  #ifdef USE_CLEARCOAT
  clearcoatRadiance=mix(clearcoatRadiance,min(e,vec3(6.)),k);
  #endif
  radiance=mix(radiance,textureLod(tCube,Rw,2.5+roughnessFactor*4.).rgb,k*(1.-roughnessFactor*.6));}`)
  .replace('gl_FragColor.a=0.0;',gl?'{float fr=pow(1.-clamp(dot(normalize((vec4(normal,0.)*viewMatrix).xyz),wV),0.,1.),3.);gl_FragColor.a=clamp(.46+.48*uGl.a+.5*fr+dot(gl_FragColor.rgb,vec3(.3))+crk*.8,0.,.97);}':'gl_FragColor.a=0.0;')};
 m.userData.key=gl?'realglass':'real';return m}
