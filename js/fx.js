// Efek: partikel, bekas ban, dan gelombang kejut layar.
import {THREE,V3,scene,cam,U,COMMON,rnd,touch,G} from './core.js';
import {boom} from './world.js';
export const shocks=[];
export function shock(p,z=.4){shocks.push({p:p.clone(),t:0,z});if(shocks.length>4)shocks.shift()}
/* ---------- partikel ---------- */
const PM=touch?1500:3600,pg=new THREE.InstancedBufferGeometry();pg.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
const pA=['aP','aV','aL','aK'].map((n,i)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(PM*(i<2?3:4)),i<2?3:4);a.setUsage(THREE.DynamicDrawUsage);pg.setAttribute(n,a);return a});pg.instanceCount=PM;pA[2].array.fill(-99);
const parts=new THREE.Mesh(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:U,
 vertexShader:`attribute vec3 aP,aV;attribute vec4 aL,aK;uniform float uTime;uniform float uT[12];varying vec2 vU;varying vec4 vK;varying float vA;varying vec3 vW;varying vec3 vR,vUp;
 void main(){float t=uTime-aL.x;vA=t/aL.y;vK=aK;vU=position.xy;float off=1.-uT[8];
 if(vA<0.||vA>=1.||(uT[8]<.5&&(aK.y>.22||aK.x>3.5))){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dr=max(aK.w,.01);vec3 p=aP+aV*(1.-exp(-dr*t))/dr;p.y+=(aK.x==2.?-14.:aK.x==3.?-5.:aK.x==5.?1.2:aK.x==0.?1.2:0.)*t*t*.5;
 float s=mix(aL.z,aL.w,1.-pow(1.-vA,2.2));if(uT[8]<.5)s=min(s*.35,2.4)*(1.-vA*.6);
 vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 vec4 m=viewMatrix*vec4(p,1.);float a=aK.y*6.28+(aK.x==0.?t*.35*(aK.y-.5):0.);vec2 q=position.xy;
 if(aK.x==2.&&uT[8]>=.5){vec3 v=mat3(viewMatrix)*(aV*exp(-dr*t)+vec3(0.,-14.*t,0.));vec2 d=normalize(v.xy+1e-4);q=d*q.y*4.5+vec2(-d.y,d.x)*q.x;}else q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
 m.xy+=q*s;vW=p;gl_Position=projectionMatrix*m;}`,
 fragmentShader:COMMON+`varying vec2 vU;varying vec4 vK;varying float vA;varying vec3 vW,vR,vUp;
 void main(){float d=length(vU);if(tPART<.5){if(d>1.)discard;vec3 n=normalize(vU.x*vR+vU.y*vUp+sqrt(1.-d*d)*cross(vR,vUp));vec3 c=(vK.x==1.?vec3(1.,.55,.15):vK.x==2.?vec3(1.,.85,.3):vec3(.92))*(.62+.38*max(n.y,0.));gl_FragColor=vec4(haze(c,vW),1.);return;}
 float ph=vK.y*37.;vec2 q=vU*.17+vec2(ph,ph*1.7);float n=texture2D(tN,q).r*.6+texture2D(tN,q*2.3+vA*.06).g*.4;float dc=length(cameraPosition-vW);float nr=smoothstep(.6,4.,dc);
 if(vK.x==2.){float a=smoothstep(1.,0.,d)*(1.-vA);gl_FragColor=vec4(vec3(9.,4.6,1.4)*a,0.);return;}
 float e=smoothstep(1.,.15,d+(n-.5)*1.25);
 if(vK.x==1.){float h=(1.-vA);vec3 c=mix(vec3(1.4,.16,.02),vec3(8.,3.6,1.),smoothstep(.25,.8,e*h*1.25));float a=e*smoothstep(0.,.35,h);gl_FragColor=vec4(c*a*h,a*.55*(1.-h*.6))*nr;return;}
 float sd=max(dot(normalize(vW-cameraPosition),uSun),0.);float lit=clamp(.5+.5*dot(normalize(vU.x*vR+vU.y*vUp+.4*cross(vR,vUp)),uSun)+(n-.5)*.9,0.,1.);
 float al=vK.z*e*pow(1.-vA,1.3)*smoothstep(0.,.05,vA);
 vec3 dark=vK.x==0.?mix(vec3(.30,.32,.35),eCD*.28,tHDRI):mix(vec3(.7,.78,.84),eCD*1.15,tHDRI),li=vK.x==0.?mix(vec3(.6),eCL*.5,tHDRI):mix(vec3(.95),eCL*1.15+.05,tHDRI);
 vec3 c=mix(dark,li,lit);c+=tSSS*tHDRI*eG0*6.4*pow(sd,6.)*(1.-e*.75)*(vK.x==0.?.6:1.);
 if(vK.x==0.)c+=vec3(3.,.9,.2)*pow(max(1.-vA*5.,0.),2.);
 gl_FragColor=vec4(haze(c,vW)*al,al)*nr;}`}));
parts.frustumCulled=false;parts.renderOrder=6;scene.add(parts);
let pi=0;
export function puff(k,x,y,z,vx,vy,vz,life,s0,s1,al=1,drag=1.5){const i=pi;pi=(pi+1)%PM;pA[0].setXYZ(i,x,y,z);pA[1].setXYZ(i,vx,vy,vz);pA[2].setXYZW(i,G.now,life,s0,s1);pA[3].setXYZW(i,k,Math.random(),al,drag);for(const a of pA)a.needsUpdate=true}

export function updFx(dt){for(const s of shocks)s.t+=dt;while(shocks[0]?.t>.9)shocks.shift();boom.intensity*=Math.exp(-dt*7)}
export function sparks(x,y,z,vx,vz,n=8){for(let i=0;i<n;i++)puff(2,x,y+rnd(.4),z,vx*rnd(.4,.9)+rnd(-7,7),rnd(1,8),vz*rnd(.4,.9)+rnd(-7,7),rnd(.25,.6),.05,.012,1,.8)}
/* bekas ban: pita gelap di atas aspal, memakai ulang potongan tertua */
const SN=touch?360:900,sp=new Float32Array(SN*12),sa=new Float32Array(SN*4),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('a',new THREE.BufferAttribute(sa,1));{const x=[];for(let i=0;i<SN;i++)x.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);sg.setIndex(x)}
const sm=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:U,vertexShader:'attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float k;void main(){gl_FragColor=vec4(.012,.012,.014,k*.72);}'}));sm.frustumCulled=false;sm.renderOrder=1;scene.add(sm);
let si=0;const last={};
export function skid(id,x,y,z,rx,rz,a,w=.13){const l=last[id];if(a<.05){last[id]=null;return}const n={x,y:y+.03,z,rx,rz,a};if(l&&Math.hypot(l.x-x,l.z-z)<.45)return;if(l&&Math.hypot(l.x-x,l.z-z)<5){const o=si*12;for(const[k,q]of[[0,l],[6,n]]){sp.set([q.x-q.rx*w,q.y,q.z-q.rz*w,q.x+q.rx*w,q.y,q.z+q.rz*w],o+k)}sa.set([l.a,l.a,a,a],si*4);si=(si+1)%SN;sg.attributes.position.needsUpdate=sg.attributes.a.needsUpdate=true}last[id]=n}
export function clearSkids(){sa.fill(0);sg.attributes.a.needsUpdate=true;for(const k in last)last[k]=null}
