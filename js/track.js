// Sirkuit: garis tengah, medan yang dipahat mengikuti jalan, permukaan jalan, pagar, pohon, dan perlengkapan.
import {THREE,V3,scene,SUN,patch,clamp,lerp,ss,gn,fbm,sr,setSeed,touch} from './core.js';
import {gMat,stackG} from './world.js';
import {build,box,craftMat,houseGeo} from './craft.js';
import {TRACKS,DS,layout} from './layout.js';
export const trk={id:-1};
const CELL=5,CH=40;let HALF,NG,NV,NC,H,RD,RI,RK,isl=false;   // medan 2,8 km (pulau besar 4 km), potongan 200 m
function size(h){if(HALF===h)return;HALF=h;NG=h*2/CELL;NV=NG+1;NC=NG/CH;H=new Float32Array(NV*NV);RD=new Float32Array(NV*NV);RI=new Int32Array(NV*NV);RK=new Uint8Array(NV*NV)}size(1400);
/* roads: semua jalan di dunia ini. Sirkuit biasa hanya punya satu; pulau besar punya enam sirkuit dan satu jalan raya */
export let roads=[];export const obs=new Map();const OC=12,ok=(x,z)=>(Math.floor(x/OC)+4096)*8192+Math.floor(z/OC)+4096;
const addObs=(x,z,r,t)=>{const k=ok(x,z);let a=obs.get(k);if(!a)obs.set(k,a=[]);a.push([x,z,r,t])};
/* benda padat di sekitar titik: [x,z,jari-jari,jenis] */
export function near(x,z,f){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=obs.get(ok(x+a*OC,z+b*OC));if(l)for(const o of l)f(o)}}
const root=new THREE.Group();scene.add(root);
const va=new V3(),vb=new V3(),vc=new V3(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();

/* tinggi alami pulau sebelum ada jalan */
function natural(x,z,sd){const o=sd*3.7,r=(isl?Math.pow(Math.pow(Math.abs(x)/1930,3.2)+Math.pow(Math.abs(z)/1290,3.2),.3125)*1.02:Math.hypot(x,z)/700)+(isl?.26:1)*.55*fbm(x/330+o,z/330,3);
 const rid=clamp(1-Math.abs(fbm(x/560+o,z/560+o,4))*2.3,0,1),mz=ss(-.12,.35,gn(x/520+o*2,z/520));
 const land=9+58*fbm(x/300+o,z/300,4)+Math.pow(rid,2.4)*250*mz;return lerp(land,-24,ss(.70,1.02,r))}
export function ground(x,z){const a=clamp((x+HALF)/CELL,0,NG-.001),b=clamp((z+HALF)/CELL,0,NG-.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*NV+i;return lerp(lerp(H[k],H[k+1],u),lerp(H[k+NV],H[k+NV+1],u),v)}

/* ---------- jalan ---------- */
const ROAD={vdecl:'attribute vec3 aR;varying vec3 vRd;attribute float aG;varying float vG;',vert:'vRd=aR;vG=aG;',light:'reflectedLight.directDiffuse*=mix(1.,vG,uT[5]);reflectedLight.directSpecular*=mix(1.,vG,uT[5]);',
 decl:`varying vec3 vRd;varying float vG;uniform sampler2D tR;uniform float uNight,uW;float pud=0.,line=0.;`,
 color:`float la=vRd.x,s=vRd.y,cu=vRd.z,ed=abs(la)-uW;vec4 n1=texture2D(tN,vW.xz*.013),n2=texture2D(tN,vW.xz*.11),n3=texture2D(tN,vW.xz*.9);float nf=1./(1.+dist*dist*.0006);
 vec3 as=mix(vec3(.038,.039,.043),vec3(.088,.086,.084),n1.r*.8+n2.g*.18+.03)*(1.+nf*(n3.g-.5)*.8);
 as*=1.-.32*exp(-pow((abs(la+cu*110.)-1.1)*1.1,2.))*n1.g*1.5;                        // jalur ban
 as*=1.-.55*nf*smoothstep(.93,.985,texture2D(tN,vW.xz*.021+.4).b);                    // retak
 vec3 fl=vec3(.30,.32,.36);float aa=fwidth(la)*.8+.01,wear=.72+.5*(n2.r-.35);
 float e1=1.-smoothstep(.07,.07+aa,abs(abs(la)-uW+.42));float da=(1.-smoothstep(.065,.065+aa,abs(la)))*step(fract(s/12.),.38);line=clamp(max(e1,da)*mix(1.,wear,tNOISE),0.,1.);
 vec3 c=mix(mix(fl,as,tNOISE),vec3(.72,.70,.66),line);
 float kb=smoothstep(.0055,.0085,abs(cu))*step(uW-.05,abs(la));vec3 kc=mix(vec3(.80,.78,.74),vec3(.70,.05,.03),step(.5,fract(s/3.)));c=mix(c,kc*mix(1.,.65+.5*n2.r,tNOISE),kb);
 c=mix(c,vec3(.33,.31,.29)*(.7+.5*n2.r),step(uW-.05,abs(la))*(1.-kb));
 float st=step(abs(s),1.6)*step(abs(la),uW);vec2 ck=floor(vec2(la,s)/.8);c=mix(c,vec3(.75)*mod(ck.x+ck.y,2.)+.02,st);
 float sg=floor((s+58.)/7.),sl=fract((s+58.)/7.);float gr=step(-58.,s)*step(s,-2.)*step(.0,sg)*(step(abs(abs(la)-2.6),1.25)*step(.88,sl)+step(abs(abs(abs(la)-2.6)-1.2),.06)*step(.62,sl));c=mix(c,vec3(.72),clamp(gr,0.,1.)*.85);line=max(line,gr);
 pud=eP.w*smoothstep(.47,.60,n1.g*.8+n2.r*.25)*(1.-kb);c*=mix(1.,.55,eP.w);c=mix(c,c*.35,pud*.8);
 diffuseColor.rgb=c;
 {float q=s/40.,k=floor(q+.5),sd=mod(k,2.)*2.-1.;vec2 d=vec2((s-k*40.)*.085,(la-sd*(uW-1.5))*.12);glow+=c*uNight*vec3(3.1,1.9,.95)*exp(-dot(d,d)*1.5)*1.25;}`,
 rough:`roughnessFactor=mix(.5,mix(mix(.93,.68,line*.6),mix(.42,.05,pud),eP.w)-.12*(n3.r-.5),tROUGH);`,
 normal:`{vec3 a=texture2D(tR,vW.xz*.42).xyz*2.-1.,b=texture2D(tR,vW.xz*1.7).xyz*2.-1.;float f=1./(1.+dist*dist*.004);wN=normalize(wN+vec3(a.x+b.x,0.,a.y+b.y)*.20*f*tNORM*(1.-pud));
 if(eP.w>0.){float t=uTime*2.;vec2 g=vW.xz*2.2,ic=floor(g),fc=fract(g)-.5;float r=fract(sin(dot(ic,vec2(12.98,78.2)))*43758.5+t);float l=length(fc);wN.xz+=normalize(fc+1e-4)*sin((l-r*.6)*38.)*exp(-abs(l-r*.6)*16.)*(1.-r)*.22*pud*f*tPART;wN=normalize(wN);}
 normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}`};
const uW={value:7};const roadMat=patch(new THREE.MeshStandardMaterial({roughness:.9,metalness:0}),ROAD,{uW});roadMat.userData.key='road';
const railMat=patch(new THREE.MeshStandardMaterial({roughness:.4,metalness:.6,side:THREE.DoubleSide}),{vdecl:'attribute vec3 aR;varying vec3 vRd;',vert:'vRd=aR;',decl:'varying vec3 vRd;uniform float uNight;',
 color:`float hot=smoothstep(.006,.009,abs(vRd.z));vec3 mt=mix(vec3(.55,.57,.58),vec3(.42,.42,.42)*(.7+.7*texture2D(tN,vec2(vRd.y*.07,vW.y*.4)).r),tNOISE);vec3 rw=mix(vec3(.78,.76,.72),vec3(.68,.05,.03),step(.5,fract(vRd.y/5.)));diffuseColor.rgb=mix(mt,rw,hot);
 float ref=step(fract(vRd.y/10.),.03);glow+=vec3(1.6,.55,.12)*ref*(.05+uNight)*step(abs(vRd.x),.09);{float q=vRd.y/40.,k=floor(q+.5);float d=(vRd.y-k*40.)*.085;glow+=diffuseColor.rgb*uNight*vec3(1.6,1.,.5)*exp(-d*d*1.6)*.6;}`,
 rough:'roughnessFactor=mix(.5,mix(.38,.6,hot),tROUGH);',normal:'normal=normalize((viewMatrix*vec4(wN*(gl_FrontFacing?1.:-1.),0.)).xyz);'});railMat.userData.key='rail';

/* ---------- tumbuhan ---------- */
const atlas=(()=>{const n=touch?512:1024,h=n/2,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');setSeed(5);
 const lf=(x,y,a,l,w,b)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgb(${b*.92|0},${b|0},${b*.8|0})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-w,l,0);g.quadraticCurveTo(l*.5,w,0,0);g.fill();g.strokeStyle=`rgba(255,255,220,.28)`;g.lineWidth=Math.max(1,n/900);g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
 for(let i=0;i<210;i++){const a=sr()*6.28,r=Math.sqrt(sr())*h*.36;lf(h/2+Math.cos(a)*r,h/2+Math.sin(a)*r,a+(sr()-.5)*2,h*(.10+sr()*.07),h*.03,105+i/210*140)}                 // gugus daun
 for(let s of[-1,1])for(let i=0;i<34;i++){const t=i/34,x=h+h*(.03+t*.94),l=h*.42*Math.sin(Math.min(1,t*1.6+.25)*1.57)*(1-t*t*.75);lf(x,h/2,s*(1.25-t*.55),l,h*.022,130+sr()*100)}g.fillStyle='rgb(190,190,120)';g.fillRect(h,h/2-h*.008,h*.97,h*.016);  // pelepah palem
 for(let i=0;i<70;i++){const x=h*(.12+sr()*.76),b=95+sr()*150;g.fillStyle=`rgb(${b|0},${b|0},${b*.72|0})`;const w=h*.012+sr()*h*.012,t=h*(.45+sr()*.5),k=(sr()-.5)*h*.35;g.beginPath();g.moveTo(x-w,n);g.quadraticCurveTo(x,n-t*.6,x+k,n-t);g.quadraticCurveTo(x+w*.8,n-t*.5,x+w,n);g.fill()}  // rumput
 g.fillStyle='#fff';g.fillRect(h+h*.4,h+h*.4,h*.5,h*.5);
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
const leafMat=patch(new THREE.MeshStandardMaterial({map:atlas,alphaTest:.42,side:THREE.DoubleSide,vertexColors:true,roughness:.75,metalness:0}),{nocol:1,vdecl:'uniform float uTime;varying vec3 vI;',
 begin:`{vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
 #endif
 float w=max(position.y,0.);transformed.xz+=vec2(sin(uTime*1.7+ip.x*.3+position.y*.7+position.x),cos(uTime*1.3+ip.z*.3+position.x))*w*w*.0022*color.a;}`,vert:`
 #ifdef USE_INSTANCING
 vI=instanceMatrix[3].xyz;
 #endif
 `,decl:'varying vec3 vI;uniform float uNight;float lfk=0.;',
 color:`vec4 lf=texture2D(map,vMapUv);{vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);float lod=log2(max(length(dx),length(dy))*${touch?512:1024}.);lf.a*=1.+max(lod,0.)*.32;}lfk=step(.5,vColor.g-vColor.r+.5);
 vec4 hv=texture2D(tN,vI.xz*.0063);vec3 c=vColor.rgb*pow(lf.rgb,vec3(1.5))*(.72+.75*hv.g);c=mix(c,c*vec3(1.55,1.12,.55),lfk*smoothstep(.52,.75,hv.r)*.8);cav=mix(.45,1.,smoothstep(-.5,.9,vNw.y));
 diffuseColor.rgb=mix(lfk>.5?vec3(.13,.46,.21):vec3(.45,.33,.22),c,tNOISE);diffuseColor.a=lf.a;`,
 rough:'roughnessFactor=mix(.5,.72,tROUGH);',normal:'normal=normalize((viewMatrix*vec4(wN,0.)).xyz);',
 emis:`{float bk=pow(max(dot(-wV,uSun),0.),3.);glow+=lfk*tSSS*diffuseColor.rgb*(vec3(2.4,1.8,.35)*bk*mix(.35,1.1,tHDRI)+vec3(.10,.11,.02))*mix(vec3(1.),eSp*vec3(1.05,1.5,2.),tHDRI);}`});leafMat.userData.key='leaf';
function card(list){const p=[],n=[],u=[],c=[],x=[];for(const q of list){const b=p.length/3;q.p.forEach((v,i)=>{p.push(...v);n.push(...(q.n[i]||q.n[0]));u.push(...q.u[i]);c.push(...q.c)});for(const i of q.x||[0,1,2,0,2,3])x.push(b+i)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(x);return g}
const WH=[[.82,.82],[.84,.82],[.84,.84],[.82,.84]];
function trunk(list,h,r0,r1,bend,col,seg=5){const n=6;for(let j=0;j<seg;j++)for(let i=0;i<n;i++){const P=(jj,ii)=>{const t=jj/seg,a=ii/n*6.283,r=lerp(r0,r1,t);return[Math.cos(a)*r+bend*t*t,h*t,Math.sin(a)*r]},N=ii=>[Math.cos(ii/n*6.283),.1,Math.sin(ii/n*6.283)];list.push({p:[P(j,i),P(j,i+1),P(j+1,i+1),P(j+1,i)],n:[N(i),N(i+1),N(i+1),N(i)],u:WH,c:[...col,0]})}}
function broad(k){setSeed(90+k);const L=[],h=3.4+k*.9;trunk(L,h+1.5,.26,.14,.4*(k-1),[.24,.17,.11],3);const cen=[.3*(k-1),h+2.1,0],R=[2.9,2.1,2.9];for(let i=0;i<(touch?16:26);i++){const a=i*2.4,y=1-(i+.5)/(touch?16:26)*1.75,q=Math.sqrt(Math.max(.05,1-y*y)),d=[Math.cos(a)*q,y,Math.sin(a)*q],rr=.62+sr()*.3,o=d.map((v,j)=>cen[j]+v*R[j]*rr),s=1.25+sr()*.75;
  E.set((sr()-.5)*1.6-d[1]*.9,a+1.57+(sr()-.5),sr()*6);Q.setFromEuler(E);const P=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,y])=>{va.set(x,y,0).applyQuaternion(Q);return[o[0]+va.x,o[1]+va.y,o[2]+va.z]});
  const nr=P.map(p=>{va.set((p[0]-cen[0])/R[0],(p[1]-cen[1])/R[1]+.25,(p[2]-cen[2])/R[2]).normalize();return[va.x,va.y,va.z]});L.push({p:P,n:nr,u:[[.01,.01],[.49,.01],[.49,.49],[.01,.49]],c:[.10,.19,.045,1]})}return card(L)}
function palm(k){setSeed(40+k);const L=[],h=7+k*1.6,b=1.6-k*1.3;trunk(L,h,.24,.13,b,[.30,.25,.19],7);const F=touch?9:13;for(let f=0;f<F;f++){const a=f/F*6.283+sr()*.35,el=.75-sr()*.95,len=3.4+sr()*.9,w=.95;let x=b,y=h,ang=el;const cs=Math.cos(a),sn=Math.sin(a);let pr=null;for(let j=0;j<=4;j++){const t=j/4,c=[x*1,y];const side=[-sn*w,0,cs*w],P=[b+(x-b)*cs,y,(x-b)*sn];const l=[P[0]+side[0],P[1]-.18*w,P[2]+side[2]],r=[P[0]-side[0],P[1]-.18*w,P[2]-side[2]];va.set(cs*Math.sin(-ang)*.3,.9,sn*Math.sin(-ang)*.3).normalize();const cur={l,r,n:[va.x,va.y,va.z],t};if(pr)L.push({p:[pr.l,pr.r,r,l],n:[pr.n,pr.n,cur.n,cur.n],u:[[.51+.48*pr.t,.02],[.51+.48*pr.t,.48],[.51+.48*t,.48],[.51+.48*t,.02]],c:[.13,.22,.055,1]});pr=cur;x+=Math.cos(ang)*len/4;y+=Math.sin(ang)*len/4;ang-=.42}}return card(L)}
const grassG=card([0,1.05,2.1].map(a=>{const c=Math.cos(a)*.75,s=Math.sin(a)*.75;return{p:[[-c,-.08,-s],[c,-.08,s],[c,.72,s],[-c,.72,-s]],n:[[0,1,0]],u:[[.02,.995],[.48,.995],[.48,.52],[.02,.52]],c:[.15,.24,.055,6]}}));
const bushG=(()=>{setSeed(8);const L=[];for(let i=0;i<9;i++){const a=i*2.4,s=.8+sr()*.4,o=[Math.cos(a)*.6*sr(),.45+sr()*.55,Math.sin(a)*.6*sr()];E.set((sr()-.5)*.9,a,sr()*6);Q.setFromEuler(E);const P=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([x,y])=>{va.set(x,y,0).applyQuaternion(Q);return[o[0]+va.x,o[1]+va.y,o[2]+va.z]});L.push({p:P,n:P.map(p=>{va.set(p[0],p[1]+.3,p[2]).normalize();return[va.x,va.y,va.z]}),u:[[.01,.01],[.49,.01],[.49,.49],[.01,.49]],c:[.11,.20,.05,1]})}return card(L)})();
const PLANT=[broad(0),broad(1),broad(2),palm(0),palm(1),bushG];

/* ---------- perlengkapan ---------- */
const lampG=build([[new THREE.CylinderGeometry(.07,.11,7.4,8).translate(0,3.7,0),'#4c5458',.5,.6],[box(2.2,.09,.09,1.05,7.35,0),'#4c5458',.5,.6],[box(.9,.10,.3,1.9,7.28,0),'#2f3437',.4,.6],[box(.78,.05,.24,1.9,7.21,0),'#ffc27a',.4,0,.5]]);
const chevG=[1,-1].map(k=>build([[box(2.1,.9,.06,0,1.35,0),'#c81f18',.5,.1],[box(.09,1.4,.09,-.8,.6,.05),'#555c60',.5,.5],[box(.09,1.4,.09,.8,.6,.05),'#555c60',.5,.5],...[-.62,0,.62].flatMap(x=>[[box(.42,.12,.03,0,0,0).rotateZ(-.72*k).translate(x,1.49,.045).clone(),'#f6f1e8',.5,0],[box(.42,.12,.03,0,0,0).rotateZ(.72*k).translate(x,1.21,.045),'#f6f1e8',.5,0],[box(.42,.12,.03,0,0,0).rotateZ(.72*k).translate(-x,1.49,-.045),'#f6f1e8',.5,0],[box(.42,.12,.03,0,0,0).rotateZ(-.72*k).translate(-x,1.21,-.045),'#f6f1e8',.5,0]])]));
const pylG=build([[new THREE.CylinderGeometry(1.05,1.25,30,12).translate(0,-15,0),'#8b8781',.85,0],[box(15,1.1,2.6,0,-.4,0),'#97938c',.85,0]]);
const standG=build([[box(26,14,9,0,-6.4,0),'#8b8781',.9,0],...[0,1,2,3,4].map(i=>[box(26,.8,1.6,0,1+i*.8,3-i*1.6),i%2?'#d9d3c7':'#c4bcae',.8,0]),[box(26.4,.25,9.6,0,8.6,-.6),'#c81f18',.5,.2],...[-12,-4,4,12].map(x=>[box(.25,8,.25,x,4.5,-4.6),'#4c5458',.5,.5])]);
export const manG=build([[new THREE.CapsuleGeometry(.17,.42,2,6).translate(0,.44,0),'#ffffff',.8,0],[new THREE.CapsuleGeometry(.055,.34,1,4).rotateZ(.35).translate(.24,.56,0),'#ffffff',.8,0],[new THREE.CapsuleGeometry(.055,.34,1,4).rotateZ(-.35).translate(-.24,.56,0),'#ffffff',.8,0],[new THREE.SphereGeometry(.15,6,5).translate(0,.9,0),'#b98362',.8,0]]);
const signTex=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');const A=[['KOPI SENJA','#e4572e','#fff4e4'],['BAN KARANG','#15262b','#ffd23f'],['OLI BARA','#c81f18','#fff4e4'],['TEH FAJAR','#2f7f5f','#fff4e4'],['MI OMBAK','#ffd23f','#c81f18'],['RADIO PESISIR','#1f5f8b','#fff4e4'],['LINTAS SENJA','#ff5b3a','#1a0d08'],['ES KELAPA','#f4efe4','#1f5f8b']];
 A.forEach(([t,b,f],i)=>{const x=(i%2)*512,y=(i>>1)*256;g.fillStyle=b;g.fillRect(x,y,512,256);g.fillStyle=f;g.globalAlpha=.16;for(let k=0;k<7;k++){g.beginPath();g.moveTo(x+k*90-60,y+256);g.lineTo(x+k*90,y+256);g.lineTo(x+k*90+80,y);g.lineTo(x+k*90+20,y);g.fill()}g.globalAlpha=1;g.fillRect(x+34,y+192,444,10);let s=104;do{g.font=`800 ${s-=2}px "Arial Narrow",Arial,sans-serif`}while(g.measureText(t).width>440);g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+256,y+116)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
const signMat=patch(new THREE.MeshStandardMaterial({map:signTex,roughness:.6,side:THREE.DoubleSide}),{decl:'uniform float uNight;',color:'diffuseColor.rgb=texture2D(map,vMapUv).rgb;glow+=diffuseColor.rgb*uNight*.8;'});signMat.userData.key='sign';
function signGeo(i,w,h){const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv,x=(i%2)/2,y=1-((i>>1)+1)/4;for(let k=0;k<4;k++)u.setXY(k,x+u.getX(k)*.5,y+u.getY(k)*.25);return g}
const stuffMat=craftMat(0,{mask:1,key:'house'}).m;
export const crowdMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),{nocol:1,begin:`{float id=float(gl_InstanceID);transformed.y+=max(0.,sin(uTime*7.+id*1.9))*.16*step(.35,fract(id*.37));}`,vdecl:'uniform float uTime;',color:'diffuseColor.rgb=vColor.rgb;'});crowdMat.userData.key='crowd';

/* ---------- menyusun satu sirkuit ---------- */
let junk=[];const own=g=>{junk.push(g);return g};
const cIdx=[1,2,4].map(st=>{const x=[],w=CH+1;for(let j=0;j<CH;j+=st)for(let i=0;i<CH;i+=st){const a=j*w+i,b=a+st,c=a+st*w,d=c+st;x.push(a,c,b,b,c,d)}
 const n=w*w,ed=[...Array(4)].map(()=>[]);for(let i=0;i<=CH;i++){ed[0].push(i);ed[1].push(CH*w+i);ed[2].push(i*w);ed[3].push(i*w+CH)}ed.forEach((e,k)=>{for(let i=0;i<CH;i+=st){const a=e[i],b=e[i+st],c=n+k*w+i,d=c+st;(k===0||k===3)?x.push(a,b,c,b,d,c):x.push(a,c,b,b,c,d)}});return new THREE.BufferAttribute(new Uint16Array(x),1)});
export const chunks=[];let buckets=[],pops=[];
export const at=i=>((i%trk.m)+trk.m)%trk.m;
/* titik di jalan: s meter dari garis start, lat meter ke kanan */
export function roadPos(s,lat,o){const f=((s/trk.ds)%trk.m+trk.m)%trk.m,i=f|0,j=(i+1)%trk.m,t=f-i,k=trk;const nx=lerp(k.NX[i],k.NX[j],t),nz=lerp(k.NZ[i],k.NZ[j],t);o.x=lerp(k.X[i],k.X[j],t)+nx*lat;o.z=lerp(k.Z[i],k.Z[j],t)+nz*lat;o.y=lerp(k.Y[i],k.Y[j],t)+lat*lerp(k.BK[i],k.BK[j],t)+crown(lat);return o}
const crown=l=>-.0022*l*l;
export const samp=(a,s)=>{const f=((s/trk.ds)%trk.m+trk.m)%trk.m,i=f|0;return lerp(a[i],a[(i+1)%trk.m],f-i)};

/* satu jalan: garis tengah, arah, kemiringan, dan tinggi awal yang mengikuti medan */
function shape(D,L,sd,jump){const m=L.m,F=()=>new Float32Array(m);Object.assign(trk,{m,len:L.len,ds:L.len/m,W:D.w,def:D});const k=trk;
 for(const n of['X','Z','Y','TX','TZ','NX','NZ','BK','CUR','BR','RL','VK'])k[n]=F();k.RA=new Uint8Array(m).fill(3);
 for(let i=0;i<m;i++){k.X[i]=L.p[i][0];k.Z[i]=L.p[i][1];k.CUR[i]=L.cur[i]}
 for(let r=0;r<4;r++){const c=k.CUR.slice();for(let i=0;i<m;i++)k.CUR[i]=(c[at(i-1)]+2*c[i]+c[at(i+1)])/4}
 for(let i=0;i<m;i++){const a=at(i-1),b=at(i+1),x=k.X[b]-k.X[a],z=k.Z[b]-k.Z[a],l=Math.hypot(x,z);k.TX[i]=x/l;k.TZ[i]=z/l;k.NX[i]=-z/l;k.NZ[i]=x/l;k.BK[i]=-clamp(k.CUR[i]*5.5,-.11,.11)}
 /* tinggi jalan: mengikuti medan tapi landai */
 const nat=k.nat=F();for(let i=0;i<m;i++){nat[i]=natural(k.X[i],k.Z[i],sd);k.Y[i]=5.5+Math.min(46,Math.max(0,nat[i])*.55)}
 for(let r=0;r<260;r++){const c=k.Y.slice();for(let i=0;i<m;i++)k.Y[i]=(c[at(i-2)]+c[at(i-1)]*2+c[i]*2+c[at(i+1)]*2+c[at(i+2)])/8}
 for(let i=0;i<m;i++)k.Y[i]+=1.1*Math.sin(i*.105+sd)+.7*Math.sin(i*.231+sd*2);   // gelombang jalan
 /* gundukan lompat di dua ruas lurus */
 if(jump)for(let q=0,i=60;q<2&&i<m-50;i++){let mx=0;for(let a=-14;a<26;a++)mx=Math.max(mx,Math.abs(k.CUR[at(i+a)]));if(mx<.0062){for(let a=-14;a<=14;a++)k.Y[at(i+a)]+=1.75*Math.exp(-((a*k.ds/15)**2));q++;i+=150}}
 for(let r=0;r<5;r++){const c=k.Y.slice();for(let i=0;i<m;i++)k.Y[i]=(c[at(i-1)]+c[i]*2+c[at(i+1)])/4}}
function bridges(k){const m=k.m,b=new Float32Array(m);for(let i=0;i<m;i++)b[i]=k.nat[i]<k.Y[i]-15||k.nat[i]<-3?1:0;for(let r=0;r<8;r++){const c=b.slice();for(let i=0;i<m;i++)b[i]=(c[at(i-1)]+c[i]+c[at(i+1)])/3}for(let i=0;i<m;i++)k.BR[i]=ss(.45,.75,b[i])}
/* di persimpangan kedua jalan disamakan tingginya dan diratakan kemiringannya */
function junctions(){const P=[],g=new Map(),key=(x,z)=>Math.floor(x/20)*4096+Math.floor(z/20);roads.forEach((k,r)=>{k.JX=new Uint8Array(k.m);for(let i=0;i<k.m;i++){const q=key(k.X[i],k.Z[i]);let a=g.get(q);if(!a)g.set(q,a=[]);a.push([r,i])}});
 roads.forEach((k,r)=>{for(let i=0;i<k.m;i++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const[r2,j]of g.get(key(k.X[i]+a*20,k.Z[i]+b*20))||[]){if(r2<=r)continue;const o=roads[r2];if((k.X[i]-o.X[j])**2+(k.Z[i]-o.Z[j])**2<(k.W+o.W-3)**2){P.push([k,i,o,j]);k.JX[i]=o.JX[j]=1}}});
 const sm=(k,A)=>{const c=A.slice(),m=k.m;for(let i=0;i<m;i++)A[i]=(c[(i+m-1)%m]+2*c[i]+c[(i+1)%m])/4};
 for(const k of roads){k.JW=new Float32Array(k.m);for(let i=0;i<k.m;i++)k.JW[i]=k.JX[i];for(let r=0;r<40;r++)sm(k,k.JW);for(let i=0;i<k.m;i++){const w=clamp(k.JW[i]*2.2,0,1);k.JW[i]=w;k.BK[i]*=1-w}}
 for(let r=0;r<260;r++){for(const[k,i,o,j]of P){const y=(k.Y[i]+o.Y[j])/2;k.Y[i]=o.Y[j]=y}if(r<256)for(const k of roads)sm(k,k.Y)}}
export function loadTrack(id){if(trk.id===id)return;for(const g of junk)g.dispose?.();junk=[];root.clear();chunks.length=0;buckets=[];pops=[];obs.clear();
 const big=id==='pulau',sd=big?29:TRACKS[id].seed,k=trk;isl=big;size(big?2000:1400);roads=[];
 if(!big){const D=TRACKS[id];shape(D,layout(D.pts),sd,id%5);bridges(k);k.id=id;roads=[k]}
 else{const DF=PULAU();DF.forEach((D,r)=>{shape(D,layout(D.pts),sd+r*3,0);roads.push({...k,id:'pulau',no:r,raya:D.raya})});junctions();for(const o of roads){Object.assign(k,o);bridges(k)}}
 uW.value=k.W;
 /* medan + pahatan jalan */
 for(let j=0,q=0;j<NV;j++)for(let i=0;i<NV;i++,q++){H[q]=natural(i*CELL-HALF,j*CELL-HALF,sd);RD[q]=1e9;RI[q]=-1}
 roads.forEach((k,r)=>{const rad=26;for(let i=0;i<k.m;i++){const a=Math.round((k.X[i]+HALF)/CELL),b=Math.round((k.Z[i]+HALF)/CELL);for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){const q=(b+y)*NV+a+x;if(q<0||q>=RD.length)continue;const dx=(a+x)*CELL-HALF-k.X[i],dz=(b+y)*CELL-HALF-k.Z[i],d=dx*dx+dz*dz;if(d<RD[q]){RD[q]=d;RI[q]=i;RK[q]=r}}}});
 const low=big?.34:.55;
 for(let q=0;q<H.length;q++){if(RI[q]<0)continue;const k=roads[RK[q]],m=k.m;let i=RI[q];const x=(q%NV)*CELL-HALF,z=(q/NV|0)*CELL-HALF,t=(x-k.X[i])*k.TX[i]+(z-k.Z[i])*k.TZ[i],lat=(x-k.X[i])*k.NX[i]+(z-k.Z[i])*k.NZ[i],i2=(i+(t>0?1:-1)+m)%m,f=clamp(Math.abs(t)/k.ds,0,1),ry=lerp(k.Y[i],k.Y[i2],f)+clamp(lat,-k.W,k.W)*k.BK[i],br=lerp(k.BR[i],k.BR[i2],f),d=Math.sqrt(RD[q])-k.W-7,n=H[q];RD[q]=d+7;
  const under=ry-low,w=(big?30:18)+Math.abs(n-ry)*(n>ry?(big?1.25:.95):1.5),bl=ss(0,Math.min(w,big?122:95),d);let h=lerp(under,n,bl);if(d<=0)h=under;H[q]=lerp(h,Math.min(n,ry-3.5),br)}
 /* bayangan medan pra-hitung */
 const SH=new Float32Array(H.length).fill(1),sx=SUN.x/Math.hypot(SUN.x,SUN.z),sz=SUN.z/Math.hypot(SUN.x,SUN.z),sl=SUN.y/Math.hypot(SUN.x,SUN.z);
 for(let j=0,q=0;j<NV;j++)for(let i=0;i<NV;i++,q++){let s=1;const h=H[q];if(h<-6)continue;for(let d=9,st=9;d<620;d+=st,st*=1.13){const a=i+sx*d/CELL,b=j+sz*d/CELL;if(a<0||b<0||a>=NG||b>=NG)break;const ii=a|0,jj=b|0,y=lerp(lerp(H[jj*NV+ii],H[jj*NV+ii+1],a-ii),lerp(H[(jj+1)*NV+ii],H[(jj+1)*NV+ii+1],a-ii),b-jj),r=h+1.5+d*sl;s=Math.min(s,1-ss(-d*.035,d*.035,y-r));if(s<.02||r>330)break}SH[q]=s}
 const shade=(x,z)=>{const a=clamp((x+HALF)/CELL,0,NG-.001),b=clamp((z+HALF)/CELL,0,NG-.001),i=a|0,j=b|0,q=j*NV+i;return lerp(lerp(SH[q],SH[q+1],a-i),lerp(SH[q+NV],SH[q+NV+1],a-i),b-j)};
 const w=CH+1,n0=w*w;for(let cj=0;cj<NC;cj++)for(let ci=0;ci<NC;ci++){const p=new Float32Array((n0+4*w)*3),no=new Float32Array((n0+4*w)*3),g=new Float32Array((n0+4*w)*2);let mx=-99;
  const put=(o,i,j,dy)=>{const q=(cj*CH+j)*NV+ci*CH+i,X=ci*CH+i,Y=cj*CH+j,h=H[q];p.set([i*CELL,h+dy,j*CELL],o*3);const hx=(H[X<NG?q+1:q]-H[X>0?q-1:q])/(CELL*2),hz=(H[Y<NG?q+NV:q]-H[Y>0?q-NV:q])/(CELL*2),l=Math.hypot(hx,1,hz);no.set([-hx/l,1/l,-hz/l],o*3);g[o*2]=SH[q];g[o*2+1]=RD[q]<1e4?1-ss(4,24,RD[q]):0;mx=Math.max(mx,h)};
  for(let j=0;j<w;j++)for(let i=0;i<w;i++)put(j*w+i,i,j,0);for(let i=0;i<w;i++){put(n0+i,i,0,-7);put(n0+w+i,i,CH,-7);put(n0+2*w+i,0,i,-7);put(n0+3*w+i,CH,i,-7)}
  if(mx<-9)continue;const A=[p,no].map(a=>new THREE.BufferAttribute(a,3)),B=new THREE.BufferAttribute(g,2);const gs=cIdx.map(ix=>{const G=own(new THREE.BufferGeometry());G.setAttribute('position',A[0]);G.setAttribute('normal',A[1]);G.setAttribute('aG',B);G.setIndex(ix);G.computeBoundingSphere();return G});
  const me=new THREE.Mesh(gs[0],gMat);me.position.set(ci*CH*CELL-HALF,0,cj*CH*CELL-HALF);me.castShadow=me.receiveShadow=true;root.add(me);chunks.push({me,gs,x:me.position.x+100,z:me.position.z+100,pl:[]})}
 if(!big){k.shade=shade;buildRoad(k);racingLine(k);plants(k,sd);props(k,sd);k.water=0;return k}
 const lamps=[];roads.forEach((o,r)=>{o.shade=shade;
  /* pagar hanya di jembatan dan tepi curam, tidak di persimpangan */
  o.RA=new Uint8Array(o.m);for(let i=0;i<o.m;i++){if(o.JW[i]>.25)continue;for(const[b,s]of[[1,-1],[2,1]]){const l=(o.W+14)*s,g=ground(o.X[i]+o.NX[i]*l,o.Z[i]+o.NZ[i]*l);if(o.BR[i]>.25||g<o.Y[i]-5.5)o.RA[i]|=b}}{const a=o.RA.slice(),m=o.m;for(let i=0;i<m;i++)for(let q=-3;q<=3;q++)if(o.JW[i]<=.25)o.RA[i]|=a[(i+q+m)%m]}
  Object.assign(k,o);buildRoad(k,r*.014);plants(k,sd+r,.42);props(k,sd+r,r);lamps.push(...k.lamps)});tanam();
 Object.assign(k,roads[6]);k.lamps=lamps;k.id=id;racingLine(k);return k}
/* pulau besar: enam sirkuit dalam dua baris, dihubungkan jalan raya yang memotong semuanya */
function PULAU(){const o=[[-1150,-560],[0,-600],[1150,-560],[1150,560],[0,600],[-1150,560]],L=TRACKS.map((t,i)=>({...t,w:8.5,pts:t.pts.map(([x,z])=>[x+o[i][0],z+o[i][1]])})),p=[];
 for(let i=0;i<22;i++){const a=i/22*6.2832,c=Math.cos(a),s=Math.sin(a),e=.62;p.push([Math.sign(c)*Math.pow(Math.abs(c),e)*1290+60*Math.sin(a*3),Math.sign(s)*Math.pow(Math.abs(s),e)*560+45*Math.cos(a*4)])}
 return[...L,{nm:'Jalan Raya',w:10,raya:1,pts:p}]}
/* permukaan di titik mana pun: tinggi, di jalan atau tidak, jalan terdekat */
export function surf(x,z,o){const a=clamp(Math.round((x+HALF)/CELL),0,NG),b=clamp(Math.round((z+HALF)/CELL),0,NG),q=b*NV+a,g=ground(x,z);o.y=g;o.road=false;o.k=null;o.lat=99;if(RI[q]<0)return o;const k=roads[RK[q]],m=k.m;let i=RI[q],bd=1e18;for(let e=-3;e<=3;e++){const j=(RI[q]+e+m)%m,d=(k.X[j]-x)**2+(k.Z[j]-z)**2;if(d<bd){bd=d;i=j}}
 const dx=x-k.X[i],dz=z-k.Z[i],t=dx*k.TX[i]+dz*k.TZ[i],lat=dx*k.NX[i]+dz*k.NZ[i],j=(i+(t>0?1:-1)+m)%m,f=clamp(Math.abs(t)/k.ds,0,1);o.k=k;o.i=i;o.lat=lat;o.s=(i*k.ds+t+k.len)%k.len;o.t=t;const al=Math.abs(lat);if(al<k.W+4){const l=clamp(lat,-k.W-1.3,k.W+1.3),y=lerp(k.Y[i],k.Y[j],f)+l*lerp(k.BK[i],k.BK[j],f)+crown(clamp(lat,-k.W,k.W));o.y=al<k.W+1.3?y:lerp(y,g,(al-k.W-1.3)/2.7);o.road=al<k.W+.8;if(o.y<g&&al>k.W+1.3)o.y=g}return o}

function buildRoad(k,up=0){const W=k.W,PR=[[-W-1.35,-1.5,1],[-W-1.35,.10,0],[-W-.02,.04,0],[-W+.01,0,0],[-W*.5,0,0],[0,0,0],[W*.5,0,0],[W-.01,0,0],[W+.02,.04,0],[W+1.35,.10,0],[W+1.35,-1.5,1],[0,-1.7,2]],np=PR.length,B=40;
 for(let b=0;b<k.m;b+=B){const e=Math.min(B,k.m-b),p=[],r=[],g=[],x=[];for(let j=0;j<=e;j++){const i=at(b+j),s=(b+j)*k.ds,sv=s>k.len-80?s-k.len:s+(k.raya?200:0),sh=k.shade(k.X[i],k.Z[i]);for(const[l,dy]of PR){const y=k.Y[i]+l*k.BK[i]+(dy>-1?crown(clamp(l,-W,W))+up:0)+dy;p.push(k.X[i]+k.NX[i]*l,y,k.Z[i]+k.NZ[i]*l);r.push(l,b+B>=k.m?sv:s,k.CUR[i]);g.push(sh)}}
  for(let j=0;j<e;j++)for(let q=0;q<np;q++){const a=j*np+q,c=j*np+(q+1)%np,d=a+np,f=c+np;x.push(a,c,d,c,f,d)}
  const G=own(new THREE.BufferGeometry());G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('aR',new THREE.Float32BufferAttribute(r,3));G.setAttribute('aG',new THREE.Float32BufferAttribute(g,1));G.setIndex(x);G.computeVertexNormals();const me=new THREE.Mesh(G,roadMat);me.receiveShadow=true;root.add(me);
  /* pagar pembatas dan tiangnya */
  const rp=[],rr=[],rx=[];for(const sd of[-1,1]){const o=rp.length/3,off=(W+1.15)*sd;for(let j=0;j<=e;j++){const i=at(b+j),s=(b+j)*k.ds;for(const[h,bx]of[[.38,0],[.50,.06],[.60,0],[.70,.06],[.82,0]]){const l=off-bx*sd;rp.push(k.X[i]+k.NX[i]*l,k.Y[i]+l*k.BK[i]+h+.1,k.Z[i]+k.NZ[i]*l);rr.push(h-.6,s,k.CUR[i])}}for(let j=0;j<e;j++)for(let q=0;q<4;q++){if(!(k.RA[at(b+j)]&(sd<0?1:2)))continue;const a=o+j*5+q,c=a+5;rx.push(a,c,a+1,a+1,c,c+1)}
   for(let j=0;j<e;j++){const i=at(b+j);if(!(k.RA[i]&(sd<0?1:2)))continue;const q=rp.length/3,l=off+.08*sd,s=(b+j)*k.ds;for(const[a,h]of[[-.07,-.6],[.07,-.6],[.07,.85],[-.07,.85]]){rp.push(k.X[i]+k.NX[i]*l+k.TX[i]*a,k.Y[i]+l*k.BK[i]+h,k.Z[i]+k.NZ[i]*l+k.TZ[i]*a);rr.push(2,s,0)}rx.push(q,q+1,q+2,q,q+2,q+3)}}
  if(!rx.length)continue;const RG=own(new THREE.BufferGeometry());RG.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));RG.setAttribute('aR',new THREE.Float32BufferAttribute(rr,3));RG.setIndex(rx);RG.computeVertexNormals();const rm=new THREE.Mesh(RG,railMat);rm.castShadow=rm.receiveShadow=true;root.add(rm);const c=at(b+(B>>1));buckets.push({ms:[rm],x:k.X[c],z:k.Z[c],far:700})}}

/* garis balap: geser titik supaya lintasannya selurus mungkin, lalu hitung kecepatan amannya */
function racingLine(k){const m=k.m,o=k.RL,lim=k.W-1.7,P=(i,a)=>{i=at(i);return a?k.Z[i]+k.NZ[i]*o[i]:k.X[i]+k.NX[i]*o[i]};
 for(const st of[24,12,6,3,1])for(let r=0;r<260;r++)for(let i=0;i<m;i++){const dx=(P(i-st,0)+P(i+st,0))/2-P(i,0),dz=(P(i-st,1)+P(i+st,1))/2-P(i,1);o[i]=clamp(o[i]+(dx*k.NX[i]+dz*k.NZ[i])*.45,-lim,lim)}
 for(let r=0;r<10;r++){const c=o.slice();for(let i=0;i<m;i++)o[i]=(c[at(i-1)]+2*c[i]+c[at(i+1)])/4}
 for(let i=0;i<m;i++){const q=4,x1=P(i,0)-P(i-q,0),z1=P(i,1)-P(i-q,1),x2=P(i+q,0)-P(i,0),z2=P(i+q,1)-P(i,1);k.VK[i]=Math.abs(Math.atan2(x1*z2-z1*x2,x1*x2+z1*z2))/((Math.hypot(x1,z1)+Math.hypot(x2,z2))/2)}
 for(let r=0;r<3;r++){const c=k.VK.slice();for(let i=0;i<m;i++)k.VK[i]=Math.max(c[i]*.6,(c[at(i-1)]+2*c[i]+c[at(i+1)])/4)}}
/* profil kecepatan untuk cengkeraman dan kecepatan puncak tertentu */
export function speedProfile(grip,vmax,brk=19){const m=trk.m,v=new Float32Array(m);for(let i=0;i<m;i++)v[i]=Math.min(vmax,Math.sqrt(grip/Math.max(trk.VK[i],1e-4)));for(let r=0;r<2;r++)for(let i=m-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[at(i+1)]**2+2*brk*trk.ds));return v}

function inst(g,mat,n,sh=true){const q=new THREE.InstancedMesh(g,mat,Math.max(1,n));q.count=0;q.castShadow=sh;q.receiveShadow=true;junk.push(q);root.add(q);return q}
const add=(q,x,y,z,ry,s=1,sy=s,rx=0,rz=0)=>{q.setMatrixAt(q.count++,M.compose(va.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),vb.set(s,sy,s)))};
/* pohon semua jalan digabung per petak 200 m supaya panggilan gambarnya sedikit */
let semua=null;function tanam(){semua.forEach((mm,t)=>{for(const[c,a]of mm){const q=inst(PLANT[t],leafMat,a.length);for(const p of a)add(q,...p);q.computeBoundingSphere();const cx=Math.floor(c/100)*200-HALF+100,cz=(c%100)*200-HALF+100;buckets.push({ms:[q],x:cx,z:cz,far:t===5?230:touch?480:t>2&&isl?420:isl?820:1050,shf:210})}});;semua=null}
const SF={};function plants(k,sd,mul=1){setSeed(sd*101);const dens=(touch?.35:1)*mul;const all=semua??=[...PLANT.keys()].map(()=>new Map());const key=(x,z)=>(Math.floor((x+HALF)/200))*100+Math.floor((z+HALF)/200);
 const put=(t,x,z,s)=>{const q=Math.round((z+HALF)/CELL)*NV+Math.round((x+HALF)/CELL);if(RD[q]<k.W+(t===5?3.2:5.5))return;const y=ground(x,z);if(y<1.2||y>190)return;const sl=Math.hypot(ground(x+3,z)-y,ground(x,z+3)-y)/3;if(sl>(t===5?1.1:.72))return;if(t>2&&t<5&&y>16&&sr()<.7)t=sr()*3|0;const mm=all[t],c=key(x,z);let a=mm.get(c);if(!a)mm.set(c,a=[]);{const sc=s*(.8+sr()*.55);a.push([x,y-.15,z,sr()*6.283,sc]);if(t!==5&&isl)addObs(x,z,.30*sc,0)}};
 for(let i=0;i<7600*dens;i++){const a=sr()*k.m|0,sg=sr()<.5?-1:1,d=k.W+5.5+Math.pow(sr(),1.7)*115,x=k.X[a]+k.NX[a]*d*sg+(sr()-.5)*14,z=k.Z[a]+k.NZ[a]*d*sg+(sr()-.5)*14,den=gn(x/70+sd,z/70);if(den<-.18+sr()*.3&&sr()<.75)continue;put(sr()<.24?3+(sr()*2|0):sr()*3|0,x,z,1.12)}
 for(let i=0;i<5200*dens;i++){const x=(sr()-.5)*(isl?3700:2300),z=(sr()-.5)*2300;if(gn(x/120+9,z/120+sd)<-.05)continue;put(sr()*3|0,x,z,1.75)}
 for(let i=0;i<3600*dens;i++){const a=sr()*k.m|0,sg=sr()<.5?-1:1,d=k.W+3.4+sr()*sr()*26;put(5,k.X[a]+k.NX[a]*d*sg,k.Z[a]+k.NZ[a]*d*sg,.8+sr()*.7)}
 if(!isl)tanam();
 const step=touch?26:13;for(let b=0;b<k.m;b+=step){const q=inst(grassG,leafMat,touch?90:300,false);for(let i=0;i<(touch?90:300);i++){const a=at(b+sr()*step|0),sg=sr()<.5?-1:1,d=k.W+1.9+sr()*sr()*13;if(k.BR[a]>.2)continue;const x=k.X[a]+k.NX[a]*d*sg+k.TX[a]*(sr()-.5)*4,z=k.Z[a]+k.NZ[a]*d*sg+k.TZ[a]*(sr()-.5)*4,y=ground(x,z);if(y<1||isl&&Math.abs(surf(x,z,SF).lat)<SF.k?.W+1.7)continue;add(q,x,y,z,sr()*3,.65+sr()*.75)}q.computeBoundingSphere();const c=at(b+(step>>1));buckets.push({ms:[q],x:k.X[c],z:k.Z[c],far:touch?70:125})}}

function props(k,sd,no=-1){setSeed(sd*7+3);const ry=i=>Math.atan2(-k.TX[i],-k.TZ[i]);   // putar supaya -z searah jalan
 const nL=Math.ceil(k.len/40)+1,lm=inst(lampG,stuffMat,nL);k.lamps=[];for(let q=0;q*40<k.len-20;q++){const s=q*40,i=at(Math.round(s/k.ds));if(isl&&k.JW[i]>.55)continue;const sg=(q%2)*2-1,l=(k.W+1.75)*sg;add(lm,k.X[i]+k.NX[i]*l,k.Y[i]+l*k.BK[i]-.3,k.Z[i]+k.NZ[i]*l,ry(i)+(sg>0?Math.PI:0));if(isl)addObs(k.X[i]+k.NX[i]*l,k.Z[i]+k.NZ[i]*l,.22,1);k.lamps.push([k.X[i]+k.NX[i]*(l-1.9*sg),k.Y[i]+7,k.Z[i]+k.NZ[i]*(l-1.9*sg)])}
 const cv=chevG.map(g=>inst(g,stuffMat,150));for(let i=0;i<k.m;i+=3){const c=k.CUR[i];if(Math.abs(c)<.0105||isl&&k.JW[i]>.2)continue;const sg=c>0?-1:1,l=(k.W+2.1)*sg,q=cv[c>0?0:1];if(q.count<150){add(q,k.X[i]+k.NX[i]*l,k.Y[i]+l*k.BK[i]-.05,k.Z[i]+k.NZ[i]*l,ry(i)+(c>0?.75:-.75)*-1,1);if(isl)addObs(k.X[i]+k.NX[i]*l,k.Z[i]+k.NZ[i]*l,.7,2)}}
 const py=inst(pylG,stuffMat,200);for(let i=0;i<k.m;i+=7)if(k.BR[i]>.6&&py.count<200)add(py,k.X[i],k.Y[i]-1.6,k.Z[i],ry(i));
 /* gerbang start, tribun, penonton */
 if(!k.raya){const y=k.Y[0],W=k.W+2.2,g=build([[box(.6,8.4,.6,-W,4,0),'#2d3538',.5,.5],[box(.6,8.4,.6,W,4,0),'#2d3538',.5,.5],[box(W*2+.6,2.5,.5,0,7.4,0),'#1a2023',.5,.4],...[...Array(5)].map((_,i)=>[box(.42,.42,.12,(i-2)*.7,5.85,.2),'#ff2a14',.4,0,1])]);const gt=new THREE.Mesh(own(g),stuffMat);gt.position.set(k.X[0],y,k.Z[0]);gt.rotation.y=ry(0);gt.castShadow=true;root.add(gt);if(isl)for(const s of[-W,W])addObs(k.X[0]+k.NX[0]*s,k.Z[0]+k.NZ[0]*s,.5,1);
  for(const s of[1,-1]){const pg=own(signGeo(6,W*2-.4,2.2)),me=new THREE.Mesh(pg,signMat);me.position.set(0,7.4,.27*s);if(s<0)me.rotation.y=Math.PI;gt.add(me)}
  const sN=inst(standG,stuffMat,6),cr=inst(manG,crowdMat,touch?140:460,false),cc=new THREE.Color();buckets.push({ms:[cr],x:k.X[0],z:k.Z[0],far:240});const cols=['#e4572e','#f4efe4','#1f5f8b','#ffd23f','#2f7f5f','#c81f18','#29353a'];
  for(const[off,sg]of[[-9,1],[-2,1],[-9,-1],[6,-1],[-16,1]]){const i=at(off),l=(k.W+8.5)*sg,x=k.X[i]+k.NX[i]*l,z=k.Z[i]+k.NZ[i]*l,r=ry(i)+(sg>0?-1:1)*Math.PI/2;add(sN,x,k.Y[i],z,r);if(isl)for(const o of[-9,-3,3,9])addObs(x+Math.cos(r)*o,z-Math.sin(r)*o,4.2,3);const cs=Math.cos(r),sn=Math.sin(r);for(let a=0;a<(touch?28:92);a++){const row=a%5,px=(sr()-.5)*24.5,pz=3-row*1.6;cc.set(cols[sr()*7|0]);cr.setColorAt(cr.count,cc);add(cr,x+px*cs+pz*sn,k.Y[i]+1.4+row*.8,z-px*sn+pz*cs,r,1.05+sr()*.2)}}cr.computeBoundingSphere();sN.computeBoundingSphere()}
 /* papan iklan */
 for(let q=0,i=20;q<14&&i<k.m;i+=Math.round(k.m/15),q++){const sg=q%2?1:-1,l=(k.W+4.2)*sg,x=k.X[i]+k.NX[i]*l,z=k.Z[i]+k.NZ[i]*l;const me=new THREE.Mesh(own(signGeo(q%8,7,3.3)),signMat);me.position.set(x,k.Y[i]+3.3,z);me.rotation.y=ry(i)+(sg>0?-.45:.45);me.castShadow=true;root.add(me);if(isl)addObs(x,z,1.6,2);const po=new THREE.Mesh(own(build([[box(.2,8,.2,-2.6,-2.4,-.12),'#4c5458',.5,.5],[box(.2,8,.2,2.6,-2.4,-.12),'#4c5458',.5,.5]])),stuffMat);me.add(po);buckets.push({ms:[me],x,z,far:620})}
 /* rumah panggung */
 const hs=inst(houseGeo,stuffMat,46);for(let a=0;a<900&&hs.count<46;a++){const i=sr()*k.m|0,sg=sr()<.5?-1:1,d=k.W+13+sr()*42,x=k.X[i]+k.NX[i]*d*sg,z=k.Z[i]+k.NZ[i]*d*sg,y=ground(x,z);if(gn(i*.012+sd,3)<.02||isl&&hs.count>=22)continue;if(RD[Math.round((z+HALF)/CELL)*NV+Math.round((x+HALF)/CELL)]<k.W+11)continue;if(y<-3||y>70||Math.hypot(ground(x+4,z)-y,ground(x,z+4)-y)>2.2)continue;add(hs,x,Math.max(y,-.5)+.3,z,ry(i)+(sg>0?-1:1)*1.57+(sr()-.5)*.6,.85+sr()*.3);if(isl)addObs(x,z,3.9,3)}hs.computeBoundingSphere();
 /* pilar karst di laut */
 for(let a=0,c=0;a<400&&c<(touch?16:34);a++){if(no>0)break;const an=sr()*6.283,r=520+sr()*900,x=Math.cos(an)*(isl?r*.7+1500:r),z=Math.sin(an)*(isl?r*.7+950:r),y=ground(clamp(x,-HALF,HALF),clamp(z,-HALF,HALF));if(y>-4)continue;const q=Math.round((clamp(z,-HALF,HALF)+HALF)/CELL)*NV+Math.round((clamp(x,-HALF,HALF)+HALF)/CELL);if(RD[q]<45)continue;c++;const me=new THREE.Mesh(stackG[sr()*3|0],gMat),R=15+sr()*26,h=45+sr()*105;me.position.set(x,-7,z);me.scale.set(R,h,R*(.8+sr()*.4));me.rotation.y=sr()*6;me.castShadow=me.receiveShadow=true;root.add(me)}
 for(const q of[lm,...cv,py,hs])q.computeBoundingSphere()}

/* pilih tingkat detail menurut jarak kamera */
let tk=0;export function lod(c,force){if(!force&&tk++%6)return;for(const h of chunks){const d=Math.hypot(h.x-c.x,h.z-c.z);h.me.geometry=h.gs[d<330?0:d<680?1:2]}for(const b of buckets){const d=Math.hypot(b.x-c.x,b.z-c.z),v=d<b.far+140;for(const q of b.ms){q.visible=v;if(b.shf)q.castShadow=d<b.shf+140}}}
