// Mobil. Bodi dibentuk dari siluet (kurva z -> tinggi/lebar), lalu detail halus (lampu, kaca, celah panel, kisi)
// digambar di kanvas per sisi dan diproyeksikan ke bodi. Depan = -z, satuan meter.
import {THREE,V3,U,patch,lerp,clamp,ss,touch} from './core.js';
import {dmgUni,DENT,DENT_V,DENT_F,SCRATCH,NORMAL} from './penyok.js';
import {exUni,REGION,CUT,CORAK,LAPIS,TPO} from './kulit.js';
import {build,box,cyl,disc,craftMat,W2} from './craft.js';
const BODY='#ffffff',ACC='#ff00ff',BLK='#0b0c0e',CHR='#c4c7ca',GRY='#2a2c30';
/* T: siluet garis tengah, B: garis bahu, gr: setengah lebar atap, Lf/Lr: panjang lengkung bumper, wn: jendela samping */
export const SPECS=[
 {nm:'Rana',W:.845,y0:.17,T:[[-1.96,.70],[-1.80,.775],[-1.1,.875],[-.90,.91],[-.30,1.305],[-.05,1.385],[.55,1.40],[1.22,1.365],[1.42,1.31],[1.80,.95],[1.87,.90],[1.92,.86]],B:[[-1.96,.66],[-1.70,.745],[-.95,.845],[0,.895],[1.2,.925],[1.75,.935],[1.92,.86]],gr:.575,Lf:.22,pf:4.6,Lr:.17,pr:5,fl:.055,zf:-1.24,zr:1.24,wr:.315,ex:[.48],wing:'roof',
  wn:[[[-.80,.915],[-.24,1.295],[.30,1.325],[.30,.925]],[[.385,.93],[.385,1.325],[.98,1.30],[.98,.955]],[[1.05,.96],[1.05,1.29],[1.20,1.27],[1.42,1.02],[1.40,.975]]],door:[-.72,.34],door2:.99,ws:[-.88,-.24],rw:[1.44,1.83],pods:1},
 {nm:'Sriti',W:.895,y0:.13,T:[[-2.16,.57],[-1.95,.665],[-1.3,.785],[-.78,.865],[-.70,.88],[.02,1.185],[.28,1.24],[.58,1.235],[.95,1.15],[1.42,.985],[1.62,.955],[2.02,.955],[2.12,.90]],B:[[-2.16,.55],[-1.85,.685],[-1.35,.785],[-.6,.805],[.4,.84],[1.3,.905],[1.95,.905],[2.12,.84]],gr:.545,Lf:.40,pf:3.1,Lr:.24,pr:4.2,fl:.06,zf:-1.33,zr:1.30,wr:.335,ex:[.56,-.56],wing:'tall',
  wn:[[[-.56,.875],[.08,1.165],[.62,1.175],[.66,.875]],[[.735,.88],[.70,1.165],[.96,1.085],[1.24,.945],[1.20,.905]]],door:[-.52,.70],ws:[-.70,.04],rw:[.72,1.46]},
 {nm:'Banteng',W:.955,y0:.16,T:[[-2.38,.80],[-2.26,.885],[-1.4,.965],[-.72,1.0],[-.62,1.01],[-.02,1.275],[.24,1.335],[.62,1.325],[1.0,1.23],[1.52,1.035],[1.72,1.01],[2.24,1.02],[2.33,.955]],B:[[-2.38,.77],[-2.15,.865],[-1.45,.915],[-.6,.90],[.35,.915],[1.25,.985],[1.6,.975],[2.15,.955],[2.33,.885]],gr:.59,Lf:.19,pf:5,Lr:.16,pr:5.2,fl:.05,zf:-1.44,zr:1.42,wr:.36,ex:[.64,-.64],wing:'duck',
  wn:[[[-.48,.965],[.06,1.255],[.52,1.27],[.50,.965]],[[.60,.97],[.62,1.265],[.95,1.185],[1.06,1.05],[1.02,1.0]]],door:[-.46,.62],ws:[-.63,.02],rw:[.76,1.54],scoop:1},
 {nm:'Komodo',W:.985,y0:.10,T:[[-2.26,.40],[-2.02,.515],[-1.45,.675],[-1.06,.745],[-.98,.765],[-.20,1.065],[.06,1.125],[.38,1.12],[.75,1.05],[1.35,.93],[1.85,.875],[2.14,.875],[2.21,.82]],B:[[-2.26,.40],[-1.95,.60],[-1.42,.745],[-.95,.715],[-.1,.745],[.7,.815],[1.35,.905],[1.85,.87],[2.21,.78]],gr:.50,Lf:.50,pf:2.7,Lr:.30,pr:3.6,fl:.045,zf:-1.40,zr:1.37,wr:.35,ex:[.13,-.13],wing:'gt',
  wn:[[[-.80,.79],[-.12,1.045],[.30,1.065],[.40,.83]],[[.47,.84],[.38,1.055],[.62,1.015],[.80,.90]]],door:[-.76,.44],ws:[-.98,-.16],rw:[.62,1.18],mid:1}];
/* kurva kubik monoton: halus tanpa meliuk di antara titik */
function curve(P){const n=P.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=P[i+1][0]-P[i][0];d[i]=(P[i+1][1]-P[i][1])/h[i]}m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]);
 return z=>{let i=0;while(i<n-2&&P[i+1][0]<z)i++;const t=clamp((z-P[i][0])/h[i],0,1),a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h[i]*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h[i]*m[i+1]}}
const RN=(x,p)=>Math.pow(Math.max(0,1-Math.pow(1-clamp(x,0,1),p)),1/p);
const FN=SPECS.map(S=>{const T=curve(S.T),B=curve(S.B),z0=S.T[0][0],z1=S.T[S.T.length-1][0],Ra=S.wr+.062;S.z0=z0;S.z1=z1;S.Ra=Ra;S.track=S.W+S.fl-.125;
 const bump=z=>{const d=Math.min(Math.abs(z-S.zf),Math.abs(z-S.zr));return 1-ss(Ra*.75,Ra*2.1,d)},plan=z=>(S.W+S.fl*bump(z)-.018*ss(.2,1.6,Math.abs(z)))*Math.min(RN((z-z0)/S.Lf,S.pf),RN((z1-z)/S.Lr,S.pr));return{T,B,bump,plan}});
function crease(pos,cosT){const n=pos.length/9,fn=new Float32Array(n*3),un=new Float32Array(n*3),map=new Map(),K=new Int32Array(n*3);for(let i=0;i<n;i++){const o=i*9,ax=pos[o+3]-pos[o],ay=pos[o+4]-pos[o+1],az=pos[o+5]-pos[o+2],bx=pos[o+6]-pos[o],by=pos[o+7]-pos[o+1],bz=pos[o+8]-pos[o+2];const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;fn.set([x,y,z],i*3);un.set([x/l,y/l,z/l],i*3);
  for(let k=0;k<3;k++){const q=(Math.round(pos[o+k*3]*4000)+20000)*4e9+(Math.round(pos[o+k*3+1]*4000)+20000)*6e4+Math.round(pos[o+k*3+2]*4000)+20000;let a=map.get(q);if(!a)map.set(q,a=[]);a.push(i);K[i*3+k]=0;(map._||(map._=[]))[i*3+k]=a}}
 const out=new Float32Array(pos.length),L=map._;for(let i=0;i<n;i++)for(let k=0;k<3;k++){let x=0,y=0,z=0;const a=i*3;for(const j of L[a+k]){const b=j*3;if(un[a]*un[b]+un[a+1]*un[b+1]+un[a+2]*un[b+2]>cosT){x+=fn[b];y+=fn[b+1];z+=fn[b+2]}}const l=Math.hypot(x,y,z);l>1e-12?out.set([x/l,y/l,z/l],i*9+k*3):out.set([un[a],un[a+1],un[a+2]],i*9+k*3)}return out}
function shell(S,F,lo){const z0=S.z0,z1=S.z1,Ra=S.Ra,Z=new Set(),st=lo?.12:.045,ne=lo?7:15;for(let z=z0+S.Lf*.9;z<z1-S.Lr*.9;z+=st)Z.add(z);for(let k=0;k<=ne;k++){const t=Math.pow(k/ne,2.3);Z.add(z0+.0005+t*S.Lf*.9);Z.add(z1-.0005-t*S.Lr*.9)}
 for(const c of[S.zf,S.zr]){const n=lo?8:18;for(let k=0;k<=n;k++)Z.add(c-Math.cos(k/n*Math.PI)*Ra)}const zs=[...Z].sort((a,b)=>a-b).filter((z,i,a)=>!i||z-a[i-1]>.004);
 const M=lo?7:13;const ring=zs.map(z=>{const ta=clamp((z-z0)/.17,0,1),tb=clamp((z1-z)/.15,0,1),ry=Math.min(RN(ta,2.1),RN(tb,2.4)),rl=Math.min(RN((z-z0)/.11,2.4),RN((z1-z)/.13,2.4));const ym=S.y0+.27,yT=ym+(F.T(z)-ym)*ry,yB=Math.min(ym+(F.B(z)+.035*F.bump(z)*(S.fl>.045?1:.8)-ym)*ry,yT+.09),yl=ym-(ym-S.y0)*rl,w=Math.max(F.plan(z),.004),df=Math.min(Math.abs(z-S.zf),Math.abs(z-S.zr));let ya=yl;if(df<Ra)ya=Math.max(yl,Math.min(yB-.05,S.wr+Math.sqrt(Ra*Ra-df*df)));
  const wi=Math.max(w-.27,w*.2),H=yB-ya,k=clamp(w/.5,0,1),P=[[0,yl],[wi,yl],[wi,ya],[w-.014*k,ya]];const sd=[[.10,-.004],[.28,0],[.50,-.003],[.66,-.012],[.70,-.017],[.84,-.038],[.93,-.062],[.985,-.092]];for(const[t,x]of sd)P.push([w+x*k,ya+H*t]);
  const xs=w-.105*k,c=ss(.05,.20,yT-yB),gb=xs-.02*k,gr=Math.min(S.gr,gb*.93);for(let i=0;i<=M;i++){const u=i/M;const hx=xs*(1-Math.pow(u,1.15)),hy=yB+.004+(yT-yB-.004)*(1-Math.pow(1-Math.pow(u,1.15),2.2));let cx,cy;const s1=.52;if(u<s1){const t=u/s1;cx=lerp(gb,gr,t)+.022*Math.sin(t*3.1416);cy=lerp(yB+.006,yT-.085,t)}else{const t=(u-s1)/(1-s1),a=t*1.5708;cx=gr*Math.pow(Math.cos(a),.62);cy=yT-.085+.085*Math.pow(Math.sin(a),.72)}P.push([lerp(hx,cx,c),lerp(hy,cy,c)])}P[P.length-1][0]=0;return P});
 const B=[],IN=[],n=ring[0].length;for(let j=0;j<zs.length-1;j++)for(let q=0;q<n-1;q++){const o=q<3?IN:B;for(const s of[1,-1]){const p=(r,i)=>[ring[r][i][0]*s,ring[r][i][1],zs[r]],a=p(j,q),b=p(j,q+1),c=p(j+1,q),d=p(j+1,q+1);s>0?o.push(...a,...b,...c,...b,...d,...c):o.push(...a,...c,...b,...b,...c,...d)}}
 for(const[r,m]of[[0,-1],[zs.length-1,1]]){const R=ring[r],z=zs[r],cy=(R[0][1]+R[n-1][1])/2;for(let q=0;q<n-1;q++)for(const s of[1,-1]){const a=[R[q][0]*s,R[q][1],z],b=[R[q+1][0]*s,R[q+1][1],z],c=[0,cy,z];s*m>0?B.push(...c,...a,...b):B.push(...c,...b,...a)}}
 const mk=(p,t)=>{const g=new THREE.BufferGeometry(),a=new Float32Array(p);g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('normal',new THREE.BufferAttribute(crease(a,t),3));return g};return{b:mk(B,.62),t:mk(IN,.8)}}
/* lempeng yang mengikuti denah bodi: bibir depan, sisi, diffuser */
function plate(F,za,zb,off,y,th,n=22,inn=.35){const p=[],T=(a,b,c)=>p.push(...a,...b,...c);const R=[];for(let i=0;i<=n;i++){const t=i/n,z=za+(zb-za)*(za<0&&zb<0?Math.pow(t,1.8):t);R.push([z,F.plan(clamp(z,F.a+.012,F.b-.012))+off])}for(let i=0;i<n;i++)for(const s of[1,-1]){const[z,w]=R[i],[Z,W]=R[i+1],a=[w*s,y,z],b=[W*s,y,Z],a2=[w*s,y-th,z],b2=[W*s,y-th,Z],c=[Math.max(0,w-inn)*s,y,z],d=[Math.max(0,W-inn)*s,y,Z];if(s>0){T(a,c,b);T(b,c,d);T(a,b,a2);T(b,b2,a2)}else{T(a,b,c);T(b,d,c);T(a,a2,b);T(b,a2,b2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
SPECS.forEach((S,i)=>{FN[i].a=S.z0;FN[i].b=S.z1;const T=FN[i].T,zc=(S.wn[0][1][0]+S.wn[S.wn.length-1][1][0])/2+.1;
 S.wn=S.wn.map(w=>w.map(([z,y])=>{const lo=y<FN[i].B(z)+.14,m=i===3?.085:.105;if(lo){y=Math.max(y,FN[i].B(z)+.035);for(let k=0;k<60&&y>T(z)-m-.03;k++)z+=z<zc?.012:-.012;return[z,y]}return[z,Math.min(y,T(z)-m)]}))});

/* ---------- gambar detail per sisi ---------- */
const AT=touch?1024:1536,Q=AT/2048,S1=400*Q,S2=640*Q;   // px per meter: samping/atas dan depan/belakang
const tex=[];
export function carTex(i){if(tex[i])return tex[i];const S=SPECS[i],F=FN[i],mk=()=>{const c=document.createElement('canvas');c.width=c.height=AT;return c.getContext('2d',{willReadFrequently:true})},C=mk(),M=mk(),H=mk();
 C.fillStyle='#fff';C.fillRect(0,0,AT,AT);M.fillStyle='rgb(255,0,0)';M.fillRect(0,0,AT,AT);H.fillStyle='rgb(128,80,0)';H.fillRect(0,0,AT,AT);for(const g of[C,M,H]){g.lineJoin='round';g.lineCap='round'}
 /* M: merah = cat, hijau = kaca, biru = lampu. H: merah = tinggi, hijau = kekasaran */
 const V={s:(z,y)=>[(z+2.5)*S1,(1.5-y)*S1],t:(z,x)=>[(z+2.5)*S1,600*Q+Math.abs(x)*S1],f:(x,y)=>[Math.abs(x)*S2,1024*Q+(1.5-y)*S2],r:(x,y)=>[704*Q+Math.abs(x)*S2,1024*Q+(1.5-y)*S2]},SC={s:S1,t:S1,f:S2,r:S2};
 const clip=v=>{for(const g of[C,M,H]){g.save();g.beginPath();v==='s'?g.rect(0,0,AT,600*Q):v==='t'?g.rect(0,600*Q,AT,424*Q):v==='f'?g.rect(0,1024*Q,700*Q,1024*Q):g.rect(704*Q,1024*Q,700*Q,1024*Q);g.clip()}},un=()=>{for(const g of[C,M,H])g.restore()};
 const path=(g,v,P,cl,sm)=>{g.beginPath();const q=P.map(p=>V[v](...p));if(sm){const n=q.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let a=m(q[n-1],q[0]);g.moveTo(...a);for(let k=0;k<n;k++)g.quadraticCurveTo(...q[k],...m(q[k],q[(k+1)%n]));g.closePath();return}q.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));if(cl)g.closePath()};
 const fill=(v,P,col,m,h,r,sm,g)=>{clip(v);const dr=(c,s)=>{c.fillStyle=s;path(c,v,P,1,sm);c.fill()};dr(C,col);dr(M,m);if(h!=null)dr(H,`rgb(${h},${r},0)`);un()};
 const line=(v,P,w,col='#050506',m='rgb(0,0,0)',h=60,r=200,cl)=>{clip(v);for(const[c,s]of[[C,col],[M,m],[H,`rgb(${h},${r},0)`]]){c.strokeStyle=s;c.lineWidth=Math.max(w*SC[v],1.1);path(c,v,P,cl);c.stroke()}un()};
 const circ=(v,a,b,r,col,m,h,ro)=>{clip(v);const[x,y]=V[v](a,b);for(const[c,s]of[[C,col],[M,m],[H,`rgb(${h},${ro},0)`]]){c.fillStyle=s;c.beginPath();c.arc(x,y,r*SC[v],0,7);c.fill()}un()};
 const K='rgb(0,0,0)',G='rgb(0,255,0)',LM='rgb(0,0,255)',grow=(P,d)=>{const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length;return P.map(([x,y])=>[x+Math.sign(x-cx)*d,y+Math.sign(y-cy)*d])};
 const mesh=(v,P,d=.022,sm)=>{fill(v,P,'#08090a',K,50,210,sm);clip(v);for(const g of[C,H]){g.save();path(g,v,P,1,sm);g.clip();g.strokeStyle=g===C?'#26282b':'rgb(118,140,0)';g.lineWidth=Math.max(1,.0045*SC[v]);const b=[1e9,1e9,-1e9,-1e9];P.forEach(p=>{const q=V[v](...p);b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1])});const s=d*SC[v],w=b[3]-b[1];g.beginPath();for(let x=b[0]-w;x<b[2]+w;x+=s){g.moveTo(x,b[1]);g.lineTo(x+w,b[3]);g.moveTo(x+w,b[1]);g.lineTo(x,b[3])}g.stroke();g.restore()}un()};
 const gap=(v,P,cl)=>line(v,P,.0065,'#030304',K,40,220,cl),sill=S.y0+.10,bl=z=>F.B(z);
 /* samping: jendela, pintu, gagang, tutup tangki, lis bawah */
 const all=S.wn.flat();{clip('s');for(const w of S.wn){const P=grow(w,.016);for(const[c,s]of[[C,'#070809'],[M,K],[H,'rgb(110,120,0)']]){c.fillStyle=s;c.strokeStyle=s;c.lineWidth=.012*S1;path(c,'s',P,1);c.fill();c.stroke()}}un()}
 for(let k=0;k<S.wn.length-1;k++){const a=S.wn[k],b=S.wn[k+1],r=a.reduce((m,p)=>Math.max(m,p[0]),-9),l=b.reduce((m,p)=>Math.min(m,p[0]),9),y0=Math.min(...a.map(p=>p[1])),y1=Math.max(...b.map(p=>p[1]));fill('s',[[r-.03,y0],[r-.03,y1],[l+.03,y1],[l+.03,y0]],'#0a0b0c',K,112,70)}
 for(const w of S.wn)fill('s',w,'#0b0e10',G,96,12);
 {const[a,b]=S.door,ya=Math.min(...all.map(p=>p[1]))-.02,top=z=>bl(z)+.0;gap('s',[[a-.03,top(a)],[a+.0,.62],[a+.03,.40],[a+.10,sill+.02],[b-.12,sill+.02],[b-.03,.40],[b+.02,.70],[b+.0,top(b)]]);if(S.door2){const c=S.door2;gap('s',[[b+.03,sill+.02],[c-.24,sill+.02],[c-.10,.52],[c+.02,.72],[c,top(c)]])}
  for(const h of S.door2?[b-.20,S.door2-.20]:[b-.24]){const y=bl(h)-.085;fill('s',[[h-.02,y-.028],[h+.16,y-.028],[h+.16,y+.024],[h-.02,y+.024]],'#101113',K,70,150,1);fill('s',[[h-.015,y-.010],[h+.155,y-.008],[h+.155,y+.016],[h-.015,y+.014]],i===2?'#d5d8da':'#fff',i===2?K:'rgb(255,0,0)',165,60)}}
 circ('s',S.zr+.02,bl(S.zr)-.14,.072,'#030304',K,40,220);circ('s',S.zr+.02,bl(S.zr)-.14,.065,'#fff','rgb(255,0,0)',128,80);
 line('s',[[S.zf+S.Ra+.02,sill-.015],[S.zr-S.Ra-.02,sill-.015]],.05,'#0b0c0d',K,120,170);
 for(const z of[S.zf,S.zr]){clip('s');const[x,y]=V.s(z,S.wr);for(const[c,s]of[[C,'#08090a'],[M,K],[H,'rgb(140,170,0)']]){c.strokeStyle=s;c.lineWidth=(i===0?.075:.02)*S1;c.beginPath();c.arc(x,y,S.Ra*S1,Math.PI,0);c.stroke()}un()}
 if(i===2)mesh('s',[[S.zf+.52,.62],[S.zf+.66,.62],[S.zf+.62,.74],[S.zf+.50,.74]],.03);if(i===1)mesh('s',[[S.zf+.50,.42],[S.zf+.60,.40],[S.zf+.57,.62],[S.zf+.49,.60]],.024);
 if(i===3){mesh('s',[[.50,.36],[.80,.40],[.92,.72],[.60,.66]],.03);fill('s',[[-.72,.22],[.42,.27],[.56,.40],[-.62,.31]],'#0c0d0f',K,96,120);gap('s',[[S.zf+S.Ra+.03,.66],[-.80,.70]])}
 circ('s',S.zf+S.Ra+.12,.58,.017,'#ff8a1e',LM,140,60);
 /* atas: kaca depan-belakang, kap, bagasi, ventilasi */
 const wx=z=>{const w=F.plan(z)-.105,c=ss(.05,.20,F.T(z)-F.B(z));return lerp(w-.15,S.gr*.90,ss(0,.8,c))};const poly=(a,b,k,n=8)=>{const P=[];for(let q=0;q<=n;q++){const z=lerp(a,b,q/n);P.push([z,wx(z)-k])}return[...P,[b,-.0],[a,0]]};
 {const[a,b]=S.ws;fill('t',poly(a-.05,b+.03,-.03),'#070809',K,112,100);fill('t',poly(a+.03,b-.02,.040),'#0b0e10',G,98,12);gap('t',[[a-.07,0],[a-.07,wx(a-.07)+.05]]);const hz=S.z0+(i===3?.62:i===0?.17:.26);gap('t',[[a-.09,wx(a-.05)+.04],[hz+.2,F.plan(hz+.2)-.17],[hz,F.plan(hz)*.72],[hz-.02,0]]);
  for(const x of[.12,.50])line('t',[[a-.03,x],[a+.05,x+.34]],.014,'#0a0a0b',K,190,150);if(i===3){gap('t',[[a-.10,.0],[a-.10,.62],[-1.75,.36],[-1.78,0]]);mesh('t',[[-1.62,.10],[-1.30,.16],[-1.30,.46],[-1.55,.36]],.028)}
  if(i===0||i===1)for(const z of[-1.32,-1.24,-1.16])line('t',[[z,.34],[z+.02,.56]],.026,'#070809',K,40,210);}
 if(i){const[a,b]=S.rw;fill('t',poly(a-.03,b+.04,-.02),'#070809',K,112,100);if(i===3){fill('t',poly(a+.02,b-.02,.05),'#0b0e10',G,98,12);for(let z=1.24;z<1.75;z+=.085)line('t',[[z,0],[z,.42]],.036,'#070809',K,30,210)}else fill('t',poly(a+.03,b-.03,.055),'#0b0e10',G,98,12);const e=S.z1-.12;gap('t',[[b+.07,0],[b+.07,wx(b)+.02],[e,F.plan(e)*.80],[e,0]]);for(let k=1;k<7;k++)line('t',[[lerp(a,b,k/7),0],[lerp(a,b,k/7),wx(lerp(a,b,k/7))-.09]],.0025,'#5a3a24',G,100,30)}else gap('t',[[1.40,0],[1.40,.55]]);
 gap('t',[[S.ws[1]+.05,S.gr-.05],[S.rw[0]-.05,S.gr-.05]]);
 /* depan */
 const lamp=(v,P,sm,lit)=>{fill(v,grow(P,.010),'#050506',K,60,160,sm);fill(v,P,'#1b1e22',K,104,14,sm);for(const[x,y,r]of lit){circ(v,x,y,r*1.28,'#0a0b0d',K,90,20);circ(v,x,y,r*1.10,'#8c9196',K,120,30);circ(v,x,y,r*.86,'#fff4da',LM,110,16);circ(v,x,y,r*.40,'#ffffff',LM,122,10)}};
 const DRL=(v,P,w)=>line(v,P,w,'#f4f8ff',LM,128,20);
 if(i===0){mesh('f',[[0,.605],[.66,.605],[.70,.735],[0,.735]],.02);line('f',[[0,.735],[.70,.735]],.010,'#c81f18',K,150,90);line('f',[[0,.605],[.68,.605]],.010,'#c81f18',K,150,90);lamp('f',[[.40,.60],[.70,.60],[.70,.74],[.40,.74]],0,[[.475,.67,.052],[.615,.67,.052]]);mesh('f',[[0,.28],[.56,.28],[.60,.42],[0,.42]],.03);circ('f',.66,.36,.050,'#050506',K,60,180);circ('f',.66,.36,.038,'#fff4da',LM,110,20);line('f',[[0,.52],[.82,.52]],.055,'#0c0d0e',K,170,180);circ('f',0,.67,.045,'#d8dadc',K,170,40)}
 if(i===1){lamp('f',[[.40,.60],[.52,.655],[.80,.735],[.845,.69],[.70,.60],[.52,.565]],1,[[.565,.625,.034],[.675,.655,.034]]);DRL('f',[[.43,.592],[.54,.578],[.70,.612],[.80,.685]],.012);mesh('f',[[0,.27],[.44,.27],[.52,.44],[.40,.50],[0,.50]],.024);mesh('f',[[.60,.27],[.78,.31],[.80,.45],[.64,.42]],.024);line('f',[[0,.39],[.48,.39]],.020,'#101214',K,150,110);circ('f',0,.58,.036,'#d8dadc',K,170,40);gap('f',[[0,.545],[.38,.555],[.42,.60]])}
 if(i===2){fill('f',[[0,.61],[.86,.61],[.88,.80],[0,.80]],'#060708',K,50,170);mesh('f',[[0,.62],[.50,.62],[.50,.79],[0,.79]],.028);lamp('f',[[.52,.625],[.86,.625],[.86,.785],[.52,.785]],0,[[.605,.705,.062],[.775,.705,.062]]);line('f',[[0,.55],[.92,.55]],.075,'#d5d8da',K,175,40);mesh('f',[[0,.28],[.62,.28],[.66,.44],[0,.44]],.032);circ('f',.78,.37,.045,'#ff9a2a',LM,120,30)}
 if(i===3){lamp('f',[[.44,.50],[.66,.585],[.88,.665],[.90,.625],[.74,.535],[.52,.475]],1,[[.64,.553,.022],[.72,.582,.022],[.795,.61,.022]]);DRL('f',[[.46,.487],[.56,.470],[.76,.530],[.885,.615]],.011);DRL('f',[[.56,.470],[.62,.40]],.010);mesh('f',[[0,.16],[.30,.16],[.38,.32],[0,.36]],.024);mesh('f',[[.44,.17],[.82,.20],[.86,.42],[.70,.44],[.52,.36]],.026);line('f',[[.62,.18],[.68,.42]],.022,'#101214',K,160,110);circ('f',0,.43,.028,'#d8dadc',K,170,40)}
 /* belakang */
 const tail=(P,sm,bars)=>{fill('r',grow(P,.012),'#050506',K,60,160,sm);fill('r',P,'#5a0805',LM,112,16,sm);for(const b of bars)line('r',b,.016,'#ff2a14',LM,140,20)};
 const pl=(y)=>{fill('r',[[0,y-.075],[.30,y-.075],[.30,y+.075],[0,y+.075]],'#0b0c0d',K,96,170);fill('r',[[0,y-.055],[.235,y-.055],[.235,y+.055],[0,y+.055]],'#e9e7df',K,150,130)};S.py=[.44,.44,.42,.40][i];
 mesh('r',[[0,S.y0-.02],[.74,S.y0-.02],[.70,S.y0+.17],[0,S.y0+.17]],.035);
 if(i===0){const w=[[0,.985],[.50,.985],[.47,1.28],[0,1.29]];fill('r',grow(w,.03),'#070809',K,112,100);fill('r',w,'#0b0e10',G,98,12);line('r',[[0,1.0],[.34,1.04]],.014,'#0a0a0b',K,190,150);gap('r',[[0,.55],[.60,.55],[.64,.92],[.60,.96]]);tail([[.57,.60],[.775,.60],[.775,.88],[.57,.88]],0,[[[.60,.64],[.75,.64]],[[.60,.84],[.75,.84]]]);fill('r',[[.60,.70],[.75,.70],[.75,.78],[.60,.78]],'#ffd9b0',K,140,30);line('r',[[0,.50],[.84,.50]],.055,'#0c0d0e',K,170,180)}
 if(i===1){tail([[.34,.735],[.80,.745],[.83,.83],[.36,.815]],0,[[[.40,.775],[.79,.785]]]);circ('r',.56,.778,.034,'#ff2a14',LM,140,20);circ('r',.70,.782,.034,'#ff2a14',LM,140,20);gap('r',[[0,.62],[.30,.62],[.33,.86]]);line('r',[[0,.86],[.70,.86]],.012,'#0a0a0b',K,96,120)}
 if(i===2){fill('r',[[0,.68],[.88,.68],[.88,.85],[0,.85]],'#07080a',K,70,120);for(const x of[.36,.54,.72])tail([[x,.70],[x+.145,.70],[x+.145,.83],[x,.83]],0,[[[x+.03,.765],[x+.115,.765]]]);line('r',[[0,.60],[.92,.60]],.075,'#d5d8da',K,175,40)}
 if(i===3){fill('r',[[0,.58],[.90,.62],[.90,.76],[0,.76]],'#07080a',K,70,140);mesh('r',[[0,.585],[.84,.62],[.84,.70],[0,.70]],.022);line('r',[[0,.725],[.60,.725],[.87,.69]],.022,'#ff2a14',LM,140,20);line('r',[[.87,.69],[.80,.62]],.016,'#ff2a14',LM,140,20)}
 pl(S.py);circ('r',.70,S.y0+.24,.024,'#ff2a14',LM,140,60);
 /* gabung kanvas jadi dua tekstur */
 const a=C.getImageData(0,0,AT,AT).data,m=M.getImageData(0,0,AT,AT).data,h=H.getImageData(0,0,AT,AT).data,A=new Uint8Array(a.length),B=new Uint8Array(a.length);for(let q=0;q<a.length;q+=4){A[q]=a[q];A[q+1]=a[q+1];A[q+2]=a[q+2];A[q+3]=m[q];B[q]=h[q];B[q+1]=h[q+1];B[q+2]=m[q+1];B[q+3]=m[q+2]}
 const T=d=>{const t=new THREE.DataTexture(d,AT,AT);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};return tex[i]=[T(A),T(B)]}
/* angka balap */
const digT=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,128);g.fillStyle='#fff';g.font='900 118px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<10;i++){g.save();g.translate(i*102.4+51.2,68);g.scale(.98,1);g.fillText(i,0,0);g.restore()}const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t})();

/* ---------- rakitan geometri ---------- */
const cache={};
export function carGeo(i,lo=0){const key=i+(lo?'l':'');if(cache[key])return cache[key];const S=SPECS[i],F=FN[i],s=shell(S,F,lo),P=[[s.b,BODY,.34,.3],[s.t,'#0a0b0c',.95,0]],both=f=>[1,-1].flatMap(f),z0=S.z0,z1=S.z1,yF=.30;
 const sph=(r,x,y,z,sx=1,sy=1,sz=1,n=lo?8:16)=>new THREE.SphereGeometry(r,n,n*.7|0).scale(sx,sy,sz).translate(x,y,z);
 /* kabin */
 const rf=F.T(.2),sy=rf-(i===3?.93:i===1?.98:.98),fy=S.y0+.06;P.push([box(S.W*1.62,.04,2.1,0,fy,.35),'#0d0e10',.95,0],[box(S.W*1.60,F.B(S.ws[0]+.3)-fy-.10,.34,0,(F.B(S.ws[0]+.3)+fy)/2-.02,S.ws[0]+.34),'#15171a',.85,0],[box(.30,.30,.9,0,fy+.15,.1),'#121315',.85,0]);
 const seat=k=>[[box(.46,.14,.50,k*.36,sy+.14,.34),'#1d1f23',.9,0],[box(.44,.56,.13,k*.36,sy+.42,.64).rotateX(0),'#1d1f23',.9,0],[box(.27,.17,.10,k*.36,sy+.72,.68),'#1d1f23',.9,0],[box(.09,.56,.02,k*.36-.09,sy+.42,.565),'#c81f18',.8,0],[box(.09,.56,.02,k*.36+.09,sy+.42,.565),'#c81f18',.8,0]];P.push(...seat(1),...seat(-1));
 {const x=.36,hy=Math.min(rf-.165,sy+.80);P.push([sph(.135,x,hy,.47,1,1.05,1.12),'#f4f1ea',.18,.1],[sph(.128,x,hy+.004,.435,.93,.52,1.05),'#0a0c10',.08,.4],[box(.36,.44,.22,x,hy-.36,.52),'#23262c',.9,0],...both(k=>[[new THREE.CapsuleGeometry(.045,.34,3,8).rotateX(1.05).rotateY(k*.28).translate(x+k*.17,hy-.32,.29),'#23262c',.9,0]]),[new THREE.TorusGeometry(.165,.017,8,lo?12:26).rotateX(-.35).translate(x,hy-.33,.09),'#0b0c0e',.6,0],[box(.30,.03,.02,x,hy-.33,.09).rotateX(0),'#0b0c0e',.6,0])}
 if(!lo)P.push(...both(k=>[[new THREE.CylinderGeometry(.02,.02,rf-sy-.02,8).rotateZ(k*.16).translate(k*.50,(rf+sy)/2-.02,.86),'#c4c7ca',.35,.8]]),[new THREE.CylinderGeometry(.02,.02,.9,8).rotateZ(1.571).translate(0,rf-.07,.86),'#c4c7ca',.35,.8]);
 /* kolong, bibir, sisi, diffuser */
 const lz=i===3?.62:.40;P.push([plate(F,z0-.0,z0+lz,.035,S.y0+.012,.022),BLK,.45,.2],[plate(F,S.zf+S.Ra+.01,S.zr-S.Ra-.01,.022,S.y0+.018,.03,8,.3),BLK,.45,.2],[plate(F,z1-.30,z1-.004,.0,S.y0+.03,.02,12,.6),BLK,.5,.2]);
 if(!lo)for(const x of[-.42,-.21,0,.21,.42])P.push([box(.014,.12,.34,x,S.y0+.03,z1-.16),BLK,.5,.2]);
 for(const x of S.ex)P.push([cyl(.047,.052,z1-.22,z1+.055,18).translate(x,S.y0+.115,0),CHR,.18,.95],[cyl(.041,.041,z1-.2,z1+.05,16).scale(-1,1,1).translate(x,S.y0+.115,0),'#0a0908',.8,.3],[disc(.042,z1-.10).translate(x,S.y0+.115,0),'#030303',.9,0]);
 /* spion */
 {const mz=S.ws[0]+(i===3?.46:.40),my=F.B(mz)+.115,mx=F.plan(mz)-.02;P.push(...both(k=>[[sph(.10,k*(mx+.10),my,mz,1.02,.62,.72),BODY,.3,.3],[box(.10,.022,.05,k*(mx+.0),my-.05,mz+.01),BLK,.5,.2],[box(.155,.085,.006,k*(mx+.10),my,mz+.058),'#dfe6ea',.03,1]]))}
 /* sayap */
 const wing=(z,y,w,c,sw)=>{const A={x:0,y,z0:z-c/2,z1:z+c/2,t:.020},B={x:w,y:y+.0,z0:z-c/2+.02,z1:z+c/2,t:.018};return[[W2(A,B,lo?2:6),i===3||i===1?BLK:ACC,.35,.2],...both(k=>[[box(.012,.17,c+.10,k*w,y-.02,z),i===3||i===1?ACC:BLK,.35,.2],[box(.016,y-F.T(Math.min(z-.06,z1-.05))+.01,.12,k*sw,(y+F.T(Math.min(z-.06,z1-.05)))/2,z-.03),BLK,.4,.5]])]};
 if(S.wing==='tall')P.push(...wing(1.92,1.21,.78,.27,.46));if(S.wing==='gt')P.push(...wing(2.0,1.19,.88,.32,.36));
 if(S.wing==='roof'){const y=F.T(1.36)+.022;P.push([W2({x:0,y:y,z0:1.24,z1:1.60,t:.020},{x:.56,y:y-.015,z0:1.26,z1:1.58,t:.018},5),BODY,.34,.3],...both(k=>[[box(.02,.10,.26,k*.555,y-.045,1.46),BODY,.34,.3]]))}
 if(S.wing==='duck'){const y=F.T(2.12);P.push([W2({x:0,y:y+.055,z0:2.02,z1:2.33,t:.022},{x:.80,y:y+.035,z0:2.04,z1:2.31,t:.018},6),BODY,.34,.3],[box(1.5,.05,.12,0,y+.01,2.17),BODY,.34,.3])}
 if(S.scoop){const z=-1.26,y=F.T(z)+.03;P.push([sph(.30,0,y-.01,z,1,.30,1.35),BODY,.34,.3],[box(.36,.055,.03,0,y+.028,z-.335),BLK,.8,0])}
 if(S.pods)P.push([box(1.02,.028,.028,0,.635,z0-.055),BLK,.4,.5],...[-.38,-.13,.13,.38].flatMap(x=>[[cyl(.082,.055,z0-.105,z0-.02,lo?10:20,false).translate(x,.72,0),BLK,.35,.5],[cyl(.074,.074,z0-.112,z0-.103,lo?10:20,false).translate(x,.72,0),'#fff4da',.08,.2,.55],[new THREE.TorusGeometry(.078,.007,6,lo?10:22).translate(x,.72,z0-.107),CHR,.2,.95]]),...both(k=>[[box(.03,.36,.20,k*S.track,.185,S.zf+.42),'#c81f18',.7,0],[box(.03,.36,.20,k*S.track,.185,S.zr+.42),'#c81f18',.7,0]]));
 if(!lo){P.push([new THREE.TorusGeometry(.032,.009,6,14).translate(.52,S.y0+.14,z0-.012),'#d8261a',.5,.1]);if(i<2)P.push([new THREE.CylinderGeometry(.004,.006,.34,6).rotateX(.5).translate(0,F.T(.9)+.13,1.0),BLK,.6,.3])}
 const g=build(P);return cache[key]=g}

/* ---------- roda: ban, pelek lima palang ganda, cakram, kaliper ---------- */
export const wheelGeo=(()=>{const L=(p,n=40)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n).rotateZ(-Math.PI/2),P=[];
 P.push([L([[.225,-.098],[.232,-.112],[.262,-.122],[.296,-.121],[.322,-.110],[.334,-.092],[.3395,-.066],[.341,-.034],[.336,-.032],[.336,-.024],[.341,-.022],[.3415,.0],[.341,.022],[.336,.024],[.336,.032],[.341,.034],[.3395,.066],[.334,.092],[.322,.110],[.296,.121],[.262,.122],[.232,.112],[.225,.098]]),'#111214',.92,0]);
 P.push([L([[.180,-.09],[.205,-.095],[.222,-.108],[.232,-.112],[.236,-.104],[.226,-.092],[.212,-.05],[.208,.0],[.212,.05],[.226,.092],[.236,.104],[.232,.112],[.222,.108],[.205,.095],[.200,.05],[.196,.0],[.198,-.05]]),'#a9adb1',.24,.95]);
 for(const k of[1,-1]){for(let i=0;i<5;i++)for(const d of[-.17,.17]){const a=i/5*6.2832+d,p=[],R=[[.045,.060,.026,.018],[.10,.074,.021,.015],[.16,.084,.018,.013],[.214,.092,.021,.013]];for(let j=0;j<3;j++){const[r,x,w,t]=R[j],[r2,x2,w2,t2]=R[j+1],c=(r,x,w,t)=>[[x*k,r,-w],[x*k,r,w],[(x-t*1.9)*k,r,w*1.1],[(x-t*1.9)*k,r,-w*1.1]],A=c(r,x,w*.62,t),B=c(r2,x2,w2*.62,t2);for(let q=0;q<4;q++){const u=A[q],v=A[(q+1)%4],s=B[q],y=B[(q+1)%4];k>0?p.push(...u,...v,...s,...v,...y,...s):p.push(...u,...s,...v,...v,...s,...y)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();g.rotateX(a);P.push([g,'#b4b8bc',.22,.95])}
  P.push([new THREE.CylinderGeometry(.050,.056,.030,20).rotateZ(Math.PI/2).translate(.052*k,0,0),'#8d9296',.25,.95],[new THREE.CylinderGeometry(.026,.030,.022,16).rotateZ(Math.PI/2).translate(.070*k,0,0),'#c81f18',.3,.3]);for(let i=0;i<5;i++){const a=i/5*6.2832+.63;P.push([new THREE.CylinderGeometry(.0065,.0065,.014,6).rotateZ(Math.PI/2).translate(.066*k,Math.cos(a)*.037,Math.sin(a)*.037),'#3a3d40',.3,.9])}}
 P.push([L([[.06,-.016],[.172,-.016],[.174,-.004],[.166,-.003],[.166,.003],[.174,.004],[.172,.016],[.06,.016]],32),'#7d8185',.32,.95],[new THREE.CylinderGeometry(.07,.07,.07,16).rotateZ(Math.PI/2),'#2a2c2f',.6,.6]);return build(P)})();
export const caliperGeo=build([[box(.075,.105,.062,0,.128,.055),'#d8261a',.35,.2],[box(.078,.05,.02,0,.128,.02),'#a81a12',.35,.2]]);
export const wheelMat=craftMat(0,{key:'wheel'}).m;

/* ---------- pantulan lingkungan yang bergerak ---------- */
export const REF={tCube:{value:null},uCube:{value:0}};
/* ---------- cat, kaca, lampu ---------- */
export function carMat(){const u={uPaint:{value:new V3(.8,.1,.05)},uAcc:{value:new V3(1,1,1)},uBrk:{value:0},uStr:{value:0},uDirt:{value:.35},uHit:{value:0},uNum:{value:-1},uSp:{value:new THREE.Vector4()},uPl:{value:0},tA:{value:null},tB:{value:null},tDg:{value:digT},tPo:TPO,...dmgUni(),...exUni(),...REF};
 const mk=gl=>{const m=patch(new THREE.MeshPhysicalMaterial({vertexColors:true,clearcoat:1,clearcoatRoughness:.04,metalness:1,roughness:.4,side:gl?THREE.FrontSide:THREE.DoubleSide,transparent:!!gl,depthWrite:!gl}),{nocol:1,mask:0,fog:'.6',begin:DENT_V,vdecl:DENT+'attribute vec3 aM;varying vec3 vM;',vert:'vO=position;vM=aM;',
 decl:`#define GLASS ${gl?1:0}
 varying vec3 vM;uniform sampler2D tA,tB,tDg;uniform samplerCube tCube;uniform float uCube;uniform vec3 uPaint,uAcc;uniform vec4 uSp;uniform float uBrk,uStr,uDirt,uNight,uHit,uNum,uPl,uFin;uniform vec4 uGl;uniform vec3 uNeon;uniform sampler2D tPo;${REGION}${DENT_F}float cc=0.,mtl=0.,gls=0.,rgh=.4,crk=0.;vec3 bmp=vec3(0.);
 // uSp: z depan, z belakang, tinggi plat, z tengah pintu. Pilih proyeksi menurut arah permukaan.
 vec2 uvS(vec3 p){return vec2((p.z+2.5)*400.,(1.5-p.y)*400.)/2048.;}vec2 uvT(vec3 p){return vec2((p.z+2.5)*400.,600.+max(abs(p.x),.005)*400.)/2048.;}vec2 uvF(vec3 p){return vec2(max(abs(p.x),.004)*640.,1024.+(1.5-p.y)*640.)/2048.;}`,
 color:CUT+`float bd=step(2.9,vColor.r+vColor.g+vColor.b),ac=step(.9,vColor.r)*step(vColor.g,.05)*step(.9,vColor.b)*step(vM.z,.1);vec3 c=mix(vColor*vColor*.35+vColor*.65,uAcc,ac);rgh=vM.x;mtl=vM.y;cc=ac;float lit=0.,x=abs(vO.x);vec3 gx=dFdx(vO),gy=dFdy(vO);gx.x*=sign(vO.x);gy.x*=sign(vO.x);vec3 an=abs(vON);vec4 B=vec4(.5,.3,0.,0.);
 if(!gl_FrontFacing){if(GLASS==1)discard;}
 if(bd>.5){vec2 q;int f=0;if(vO.z<uSp.x&&vON.z<-.32&&an.z>an.x*.55)f=2;else if(vO.z>uSp.y&&vON.z>.42&&an.z>an.x*.6)f=3;else if(an.x>an.y*.62)f=1;
  q=f==1?uvS(vO):f==0?uvT(vO):uvF(vO)+vec2(f==3?704./2048.:0.,0.);
  vec2 dx=(f==1?vec2(gx.z,-gx.y)*400.:f==0?vec2(gx.z,gx.x)*400.:vec2(gx.x,-gx.y)*640.)/2048.,dy=(f==1?vec2(gy.z,-gy.y)*400.:f==0?vec2(gy.z,gy.x)*400.:vec2(gy.x,-gy.y)*640.)/2048.;vec4 A=textureGrad(tA,q,dx,dy);B=textureGrad(tB,q,dx,dy);gls=smoothstep(.35,.65,B.b);
  if(GLASS==1&&gls<.5)discard;if(GLASS==0&&gls>=.5)discard;
  if(dist<16.){float e=1.6/2048.;float hu=textureGrad(tB,q+vec2(e,0.),dx,dy).r-textureGrad(tB,q-vec2(e,0.),dx,dy).r,hv=textureGrad(tB,q+vec2(0.,e),dx,dy).r-textureGrad(tB,q-vec2(0.,e),dx,dy).r;float s=sign(vO.x);bmp=f==1?vec3(0.,hv,-hu):f==0?vec3(-hv*s,0.,-hu):vec3(-hu*s,hv,0.);bmp*=(1.-dist/16.)*.85;}
  float pt=A.a;vec3 tc=pow(A.rgb,vec3(2.2)),pc=uPaint;
  if(uStr>.5&&uStr<1.5)pc=mix(pc,uAcc,smoothstep(.008,.0,abs(x-.22)-.10)*step(f==1?1.:0.,.5));
  if(uStr>1.5&&uStr<2.5&&f==1){float b=vO.y-(.40+.06*vO.z);pc=mix(pc,uAcc,smoothstep(.006,.0,abs(b)-.055)+smoothstep(.004,.0,abs(b-.095)-.012));}
  ${CORAK}
  if(uNum>=0.&&uStr<8.&&f==1){vec2 n=vec2((vO.z-uSp.w)*-sign(vO.x),vO.y-.60);float r=length(n);float w=smoothstep(.198,.192,r);pc=mix(pc,vec3(.86,.85,.81),w);vec2 k=n/vec2(.125,.22)+vec2(0.,.5);k.y=1.-k.y;if(abs(k.x)<1.&&k.y>0.&&k.y<1.){float d=k.x<0.?floor(uNum/10.):mod(uNum,10.);float t=texture2D(tDg,vec2((d+.5+(fract(k.x+1.)-.5)*.86)/10.,k.y)).r;pc=mix(pc,vec3(.03),w*t);}}
  vec4 fk=texture2D(tN,vO.xz*31.+vO.y*23.);pc*=1.+tNOISE*(fk.a-.5)*.20*smoothstep(7.,1.5,dist);
  vec4 n=texture2D(tN,vO.zy*.55+vO.x*.2);float dt=uDirt*tNOISE*(1.-smoothstep(.10,.50,vO.y-.28*n.r))*pt;pc=mix(pc,vec3(.17,.13,.09),dt*.55);
  c=mix(tc,pc,pt);rgh=mix(B.g,.34+dt*.4,pt);mtl=mix(step(.62,dot(tc,vec3(.33)))*step(B.g,.25)*(1.-B.a),.32*(1.-dt),pt);cc=max(pt*(1.-dt*.8),step(B.g,.13)*.9);lit=B.a;if(pt>.5){${LAPIS}}
  if(f==3&&uPl>0.){vec2 k=(vec2(vO.x,vO.y-uSp.z))/vec2(.036,.075);float i=floor(k.x+3.);if(i>=0.&&i<6.&&abs(k.y)<.5&&pt<.5&&tc.r>.5){float d=mod(floor(uPl/pow(7.,i))+i*3.,10.);float t=texture2D(tDg,vec2((d+.5+(fract(k.x)-.5)*.9)/10.,.5-k.y)).r;c=mix(c,vec3(.02),t);}}
  if(gls>.5){c=mix(vec3(.006,.009,.010),uGl.rgb,uGl.a);rgh=.05;mtl=0.;cc=1.;}
 }else if(GLASS==1)discard;
 if(!gl_FrontFacing&&bd>.5){c=vec3(.012);cc=0.;mtl=0.;rgh=.9;lit=0.;bmp=vec3(0.);}
 if(GLASS==1){if(uDn>0){crk=crack(vO,length(fwidth(vO)));c=mix(c,vec3(.75,.80,.82),crk);rgh=mix(rgh,.6,crk);}}else ${SCRATCH('bd>.5&&B.a<.3')}
 if(uDn>0)lit*=1.-smoothstep(.16,.34,dK);
 glow+=uNeon*smoothstep(.34,.08,vO.y)*.10;
 diffuseColor.rgb=c;float tl=lit*step(0.,vO.z),hl=lit*step(vO.z,0.)*step(.4,c.g);glow+=tl*c*vec3(1.,.5,.4)*(.8+uNight*3.+uBrk*13.)+hl*c*(.9+uNight*13.)+step(.5,vM.z)*step(vM.z,.6)*vec3(1.,.93,.78)*(.35+uNight*9.)+uHit*vec3(1.);
 if(bd<.5)cav=mix(1.,.55,step(vO.y,.9)*step(x,.62)*step(abs(vO.z-.2),.9));`,
 rough:'roughnessFactor=mix(.5,clamp(rgh,.04,1.),tROUGH);',normal:'normal=normalize(normal-tNORM*normalMatrix*bmp);'+NORMAL,
 phys:'material.clearcoat*=cc*tROUGH;material.clearcoatRoughness=.03;',
 light:`reflectedLight.directDiffuse*=1.;`},u);
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('varying vec3 vM;','varying vec3 vM;uniform mat3 normalMatrix;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.1,mtl,tROUGH);')
  .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
  {vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz),Rw=reflect(-wV,Nw);Rw.y=max(Rw.y,-.25);vec3 e=textureLod(tCube,Rw,.6).rgb;float k=uCube*tHDRI*tROUGH;
  #ifdef USE_CLEARCOAT
  clearcoatRadiance=mix(clearcoatRadiance,min(e,vec3(6.)),k);
  #endif
  radiance=mix(radiance,textureLod(tCube,Rw,2.5+roughnessFactor*4.).rgb,k*(1.-roughnessFactor*.6));}`)
  .replace('gl_FragColor.a=0.0;',gl?'{float fr=pow(1.-clamp(dot(normalize((vec4(normal,0.)*viewMatrix).xyz),wV),0.,1.),3.);gl_FragColor.a=clamp(.42+.52*uGl.a+.55*fr+dot(gl_FragColor.rgb,vec3(.3))+crk*.8,0.,.97);}':'gl_FragColor.a=0.0;')};
 m.userData.key=gl?'carglass':'car';return m};
 const m=mk(0),gm=mk(1);m.u=u;m.glass=gm;return m}
