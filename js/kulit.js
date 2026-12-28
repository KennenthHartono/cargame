// Potongan shader yang dipakai semua bodi mobil: bagian lepas, corak, jenis cat, kaca film, neon.
import {THREE,V3} from './core.js';
/* uRa/uRb: kotak tiap bagian; uPm: bagian yang hilang; uKeep: hanya gambar bagian ini; uGl: kaca film; uFin: jenis cat */
export const exUni=()=>({uRa:{value:Array.from({length:6},()=>new THREE.Vector4(9,-9,9,-9))},uRb:{value:Array.from({length:6},()=>new THREE.Vector4(9,-9,0,0))},uPm:{value:0},uKeep:{value:-1},uGl:{value:new THREE.Vector4()},uNeon:{value:new V3()},uFin:{value:0}});
export const REGION=`uniform vec4 uRa[6],uRb[6];uniform int uPm,uKeep;bool inR(int i,vec3 p){vec4 a=uRa[i],b=uRb[i];float x=b.w==0.?abs(p.x):p.x*b.w;return x>=a.x&&x<=a.y&&p.z>=b.x&&p.z<=b.y&&p.y>=a.z+b.z*(p.z-b.x)&&p.y<=a.w;}
`;
export const CUT='if(uKeep>=0){if(!inR(uKeep,vO))discard;}else if(uPm>0){for(int i=0;i<6;i++)if(((uPm>>i)&1)==1&&inR(i,vO))discard;}\n';
/* butuh: an (arah permukaan mutlak), pc (warna cat), vO, uAcc, uSp, uStr */
export const CORAK=`if(uStr>2.5){vec2 sv=an.x>.55?vec2(vO.z,vO.y):vec2(vO.z,vO.x);
   if(uStr<3.5)pc=mix(pc,uAcc,smoothstep(.006,-.006,vO.y-(.50+.045*vO.z)));
   else if(uStr<4.5){float t=1.05+.50*sin(sv.y*17.+1.3*sin(sv.x*4.))+.32*sin(sv.y*39.+sv.x*3.),q=(vO.z-uSp.x+.55)*.85;pc=mix(pc,mix(vec3(1.,.72,.06),uAcc,smoothstep(.0,.9,q/t)),smoothstep(.02,-.02,q-t));}
   else if(uStr<5.5){vec2 g=floor(sv/.145);float h=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);pc=mix(pc,uAcc,step(.5,mod(g.x+g.y,2.)*.5+.25+0.*h)*step(h,smoothstep(-.4,2.,vO.z)*1.05));}
   else if(uStr<6.5){float b=fract((vO.z+vO.y*.9+(an.x>.55?0.:abs(vO.x)*.6))*.42+.12);pc=mix(pc,uAcc,step(.58,b)*step(b,.78)+step(.83,b)*step(b,.87));}
   else if(uStr<7.5){vec2 g=sv*2.1;vec2 i=floor(g),f=fract(g);float s=step(f.x,f.y);float h=fract(sin(dot(i+s*.37,vec2(41.3,289.1)))*4375.5);pc=mix(pc,h<.34?uAcc:h<.62?mix(pc,uAcc,.45):h<.8?pc*.45:pc,1.);}
   else{float dr=step(.5,an.x)*step(uSp.w-.80,vO.z)*step(vO.z,uSp.w+1.0);pc=mix(pc,vec3(.86,.87,.86),max(dr,step(an.x,.4)*step(1.02,vO.y)*step(uSp.w-.4,vO.z)*step(vO.z,1.3)));vec2 k=vec2((vO.z-uSp.w-.08)*-sign(vO.x)/1.45+.5,(vO.y-.60)/.27+.5);if(an.x>.5&&k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)pc=mix(pc,vec3(.02,.05,.22),texture2D(tPo,k).r);}
  }`;
/* butuh: c, rgh, cc, mtl, dt (debu) */
export const LAPIS=`if(uFin>.5&&uFin<1.5){rgh=max(rgh,.52);cc=0.;mtl*=.5;}else if(uFin>1.5&&uFin<2.5){c=mix(c,mix(vec3(.75),c/max(max(c.r,max(c.g,c.b)),.05),.55)*.9,1.-dt);mtl=1.-dt;rgh=.07+dt*.4;cc=0.;}else if(uFin>2.5){float fr=pow(1.-abs(dot(normalize(vNw),wV)),1.6);c=mix(c,uAcc*.9+.02,smoothstep(.12,.75,fr)*(1.-dt));mtl=.65*(1.-dt);rgh=.26+dt*.4;}`;
export const TPO={value:(()=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#fff';g.font='800 104px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('POLISI',256,54,490);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t})()};
