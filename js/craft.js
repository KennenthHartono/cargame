// Alat pembuat bentuk: loft, sayap, tabung, kotak, dan material dasar untuk benda buatan.
import {THREE,V3,U,COMMON,patch,lerp} from './core.js';
const va=new V3(),vb=new V3();
/* ---------- pembuat pesawat ---------- */
export function loft(secs,n=24){const pos=[],idx=[];for(const[z,cx,cy,w,h,e=2]of secs)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);pos.push(cx+Math.sign(c)*Math.pow(Math.abs(c),2/e)*w,cy+Math.sign(s)*Math.pow(Math.abs(s),2/e)*h,z)}
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<secs.length;j++){const a=j*(n+1),b=a+n;va.fromBufferAttribute(N,a).add(vb.fromBufferAttribute(N,b)).normalize();N.setXYZ(a,va.x,va.y,va.z);N.setXYZ(b,va.x,va.y,va.z)}return g}
// a,b: ujung pangkal & ujung luar {x,y,z0,z1,t}
export function wing(a,b,m=6,mir){const prof=[[0,0],[.06,.55],[.25,1],[.55,.9],[.8,.45],[1,.04]],pos=[],idx=[],n=prof.length*2;const sp=va.set(b.x-a.x,b.y-a.y,0).normalize(),nx=-sp.y,ny=sp.x;
 for(let j=0;j<=m;j++){const t=j/m,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t),z0=lerp(a.z0,b.z0,t),z1=lerp(a.z1,b.z1,t),h=lerp(a.t,b.t,t);for(const s of[1,-1])for(const[c,k]of prof)pos.push(x+nx*k*h*s,y+ny*k*h*s,lerp(z0,z1,c))}
 const P=prof.length;for(let j=0;j<m;j++)for(let s=0;s<2;s++)for(let i=0;i<P-1;i++){const q=j*n+s*P+i,r=q+n;s?idx.push(q,q+1,r,q+1,r+1,r):idx.push(q,r,q+1,q+1,r,r+1)}
 for(let i=0;i<P-1;i++){const q=m*n+i,r=q+P;idx.push(q,r,q+1,q+1,r,r+1)}
 let g=new THREE.BufferGeometry();if(mir){for(let i=0;i<pos.length;i+=3)pos[i]*=-1;for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
export const W2=(a,b,m)=>[wing(a,b,m),wing(a,b,m,true)];
export function build(parts){const P=[],N=[],C=[],M=[];for(const[g0,col,ro=.45,me=.35,gl=0,at]of parts)for(const g1 of[g0].flat()){const g=g1.index?g1.toNonIndexed():g1.clone();if(at)g.translate(...at);const c=new THREE.Color(col);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++){C.push(c.r,c.g,c.b);M.push(ro,me,gl)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,3));g.computeBoundingSphere();return g}
export const cyl=(r1,r2,z0,z1,n=22,open=true)=>{const g=new THREE.CylinderGeometry(r1,r2,z1-z0,n,1,open);g.rotateX(-Math.PI/2);g.translate(0,0,(z0+z1)/2);return g};
export const disc=(r,z)=>new THREE.CircleGeometry(r,22).translate(0,0,z);
export const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const CRAFT={mask:0,fog:'.55',vdecl:'attribute vec3 aM;varying vec3 vM;',vert:'vM=aM;',decl:'varying vec3 vM;uniform mat3 normalMatrix;uniform sampler2D tPN,tPA;uniform float uHit,uCamo,uNight;uniform vec3 uTint,uAcc;vec4 pa;',
 color:`vec3 tw=pow(abs(vON),vec3(6.));tw/=tw.x+tw.y+tw.z;const float pk=.115;
 pa=texture2D(tPA,vO.zy*pk)*tw.x+texture2D(tPA,vO.xz*pk)*tw.y+texture2D(tPA,vO.xy*pk)*tw.z;
 float nb=texture2D(tN,vO.xz*.045+vO.y*.03).r;float paint=1.-step(.8,vM.y);float gls=step(vM.x,.1);
 vec3 bc=vColor;if(uCamo>.5){if(abs(bc.r-bc.g)<.1&&abs(bc.g-bc.b)<.12&&gls<.5&&bc.r>.1)bc*=uTint;else if(bc.r>.5&&bc.g<.05)bc=uAcc;}vec3 dc=bc*mix(1.,mix(.55,1.,smoothstep(.485,.515,nb)),uCamo*paint*(1.-gls)*step(abs(vColor.r-vColor.g),.12));
 dc*=mix(1.,(.72+.5*pa.r)*(1.-.32*pa.g)*(.78+.45*pa.b),1.-gls);
 dc=mix(dc,dc*.45,smoothstep(3.,9.,vO.z)*smoothstep(.45,.75,pa.b)*paint*uCamo);
 diffuseColor.rgb=mix(bc,dc,tNOISE);glow=vM.z*vColor*mix(1.3,3.6,tHDRI)*mix(1.,uNight,step(vM.z,.6)*step(.45,vM.z))+uHit*vec3(3.,1.6,.9);`,
 rough:`roughnessFactor=mix(.5,clamp(vM.x+(pa.b-.5)*.35*(1.-gls)-(pa.r-.5)*.25*(1.-gls),.04,1.),tROUGH);`,
 normal:`{vec3 a=texture2D(tPN,vO.zy*pk).xyz*2.-1.,b=texture2D(tPN,vO.xz*pk).xyz*2.-1.,c=texture2D(tPN,vO.xy*pk).xyz*2.-1.;
 vec3 dn=(vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z)*(1.-step(vM.x,.1));normal=normalize(normal+tNORM*.3*normalMatrix*dn);}`};
export function craftMat(camo=1,{mask=0,tint=null,acc=null,key='craft'}={}){const h={value:0};const m=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:1,side:THREE.DoubleSide}),{...CRAFT,mask},{uHit:h,uCamo:{value:camo},uTint:tint||{value:new V3(1,1,1)},uAcc:acc||{value:new V3(.578,.014,.009)}});
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.1,vM.y,tROUGH);')};m.userData.key=key;return{m,h}}
/* api afterburner */
const flameG=new THREE.CylinderGeometry(.08,1,1,18,12,true).rotateX(Math.PI/2).translate(0,0,.5);
const flameM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:U,vertexShader:`varying vec3 vP;varying vec3 vNv;varying vec3 vVv;void main(){vP=position;vNv=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);vVv=-m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:COMMON+`varying vec3 vP,vNv,vVv;void main(){float z=clamp(vP.z,0.,1.);float r=abs(dot(normalize(vNv),normalize(vVv)));float d=.55+.45*sin(z*30.-1.);float k=pow(1.-z,1.6)*(.3+.7*r)*(1.+d*.9*(1.-z));k*=.86+.14*sin(uTime*90.+z*20.);
 vec3 c=mix(vec3(1.3,.42,.10),vec3(.55,.75,1.6),pow(1.-z,5.)*.8);gl_FragColor=vec4(c*k*mix(.7,1.5,tHDRI),0.);}`});
export const flame=(o,x,y,z,r,l)=>{const m=new THREE.Mesh(flameG,flameM);m.position.set(x,y,z);m.scale.set(r,r,l);m.renderOrder=5;o.add(m);return m};

export const houseGeo=build([[box(7,4,6,0,4.5,0),'#7a5a3e',.85,0],[box(2,1.8,.15,-1.7,4.7,3.05),'#ffb050',.6,0,.5],[box(1.4,1.8,.15,1.7,4.7,3.05),'#ffb050',.6,0,.5],[box(.15,1.6,1.8,3.55,4.7,0),'#ffb050',.6,0,.5],[(()=>{const g=new THREE.CylinderGeometry(.01,6.2,3.6,4,1).rotateY(Math.PI/4);return g.scale(1,1,.85).translate(0,8.3,0)})(),'#8c3f28',.9,0],...[[-3,-2.5],[3,-2.5],[-3,2.5],[3,2.5]].map(([x,z])=>[box(.4,7,.4,x,0,z),'#4a3828',.9,0]),[box(9,.3,2.4,0,2.4,4.4),'#8a6a48',.9,0]]);
