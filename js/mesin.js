// Suara mesin dari letupan silinder. Tiap mesin dirender jadi putaran-putaran pendek (loop) di beberapa rpm,
// saat digas dan saat dilepas, lalu dicampur dan digeser nadanya mengikuti rpm. Tanpa berkas rekaman.
/* sil: sudut nyala tiap silinder dalam satu siklus (0..1) dan sisi knalpotnya; pipa: nada dasar pipa Hz; lp: redaman;
   serak: derau letupan; tau: lebar letupan (bagian siklus); dr: distorsi; dengung: [orde putaran, keras]; turbo, letup: 0..1 */
const rata=(n,b=1)=>Array.from({length:n},(_,i)=>[i/n,i%b]),V8=[0,1,1,0,1,0,0,1].map((b,i)=>[i/8,b]);
export const MESIN={
 empat:{sil:rata(4),idle:1000,red:7800,pipa:[168],lp:5200,serak:.34,tau:.040,dr:1.9,letup:.7,f:[620,1900]},
 enam:{sil:rata(6),idle:900,red:7300,pipa:[132],lp:5600,serak:.22,tau:.034,dr:1.8,letup:.6,f:[780,2300]},
 truk:{sil:rata(6),terang:.35,idle:650,red:4300,pipa:[74],lp:1500,serak:.30,tau:.052,dr:1.5,letup:.12,klotok:.5,f:[260,900]},
 v8us:{terang:.8,belah:420,sil:V8,idle:720,red:6300,pipa:[82,96],lp:3900,serak:.26,tau:.050,dr:2.5,letup:.75,dengung:[[7.5,.05]],f:[210,950]},
 boxer:{sil:rata(6,2),idle:850,red:7400,pipa:[150,171],lp:6200,serak:.36,tau:.032,dr:2.1,letup:.8,turbo:.5,f:[700,2800]},
 v6tt:{terang:1.1,sil:rata(6,2),idle:800,red:7000,pipa:[104,112],lp:3800,serak:.24,tau:.036,dr:2.0,letup:.9,turbo:.9,f:[430,1500]},
 v8it:{terang:1.3,sil:rata(8),idle:950,red:7900,pipa:[176],lp:6800,serak:.24,tau:.026,dr:2.2,letup:.8,turbo:.7,f:[900,3000]},
 v8mc:{terang:1.2,sil:rata(8,2),idle:900,red:8300,pipa:[140,152],lp:5400,serak:.22,tau:.028,dr:2.0,letup:.7,turbo:1,dengung:[[11,.035]],f:[760,2500]},
 rotari:{terang:1.3,sil:rata(6),idle:1100,red:9200,pipa:[238],lp:9500,serak:.42,tau:.022,dr:3.2,letup:1,f:[1250,3700]},
 f1:{terang:2.6,belah:1100,hp:150,sil:[[0,0],[.15,1],[.333,0],[.483,1],[.667,0],[.817,1]],idle:3800,red:12400,pipa:[330,346],lp:8800,serak:.18,tau:.030,dr:2.3,letup:.45,turbo:.55,dengung:[[13,.05],[21,.02]],f:[1100,3300]},
 v10:{sil:rata(10,2),idle:1000,red:8600,pipa:[190,205],lp:7600,serak:.20,tau:.022,dr:2.0,letup:.6,f:[1000,3100]}};
export const PAKAI=['empat','empat','v8us','v10','empat','enam','truk','v8us','boxer','v6tt','v8it','v8mc','rotari','f1'];
export const NG=5;
export const kisi=E=>Array.from({length:NG},(_,i)=>E.idle*Math.pow(E.red*1.03/E.idle,i/(NG-1)));
/* satu loop: gas = 1 saat digas, 0 saat dilepas. Panjangnya selalu bulat sekian siklus, jadi sambungannya mulus */
export function render(E,rpm,gas,sr,seed=1){let s=seed*7919+Math.round(rpm)+gas;const R=()=>{s=(s*48271)%2147483647;return s/2147483647};
 const cyc=120/rpm,K=Math.max(4,Math.round(.85/cyc)),n=Math.round(K*cyc*sr),cs=n/K,nb=E.pipa.length,ex=Array.from({length:nb},()=>new Float32Array(n)),beda=E.sil.map(()=>1+(R()-.5)*.26);
 const tau=Math.min(.0062,Math.max(.00055,E.tau*cyc))*sr*(gas?1:1.35),L=Math.ceil(tau*9),ser=E.serak*(gas?1:.75);
 for(let k=0;k<K;k++)E.sil.forEach(([a,b],i)=>{const t0=(k+a+(R()-.5)*(gas?.006:.013))*cs,A=beda[i]*(1+(R()-.5)*(gas?.12:.45)),B=ex[b%nb];let ns=0;for(let j=0;j<L;j++){const x=j/tau,p=x*Math.exp(1-x),q=x>1.6?(x-1.6)*.55*Math.exp(1-(x-1.6)*.55):0;ns+=(R()*2-1-ns)*.55;B[((t0+j|0)%n+n)%n]+=A*(p-.42*q+ns*ser*Math.exp(-x*.45)*1.6)}});
 /* pipa knalpot: gema terbalik di dalam pipa; dua putaran supaya ujung dan awalnya menyatu */
 const mix=new Float32Array(n);ex.forEach((B,b)=>{const D=Math.max(2,Math.round(sr/(2*E.pipa[b]))),fb=gas?.62:.70,buf=new Float32Array(D);let w=0,lp=0;for(let r=0;r<3;r++)for(let i=0;i<n;i++){const y=B[i]-fb*lp;lp+=(buf[w]-lp)*.42;buf[w]=y;w=(w+1)%D;if(r===2)mix[i]+=y*(b?.82:1)}});
 /* peredam dan badan mobil */
 const biq=(ty,f,Q,gdb=0)=>{const w=6.28318*Math.min(f,sr*.45)/sr,al=Math.sin(w)/(2*Q),c=Math.cos(w),A=Math.pow(10,gdb/40);let b0,b1,b2,a0,a1,a2;if(ty==='lp'){b0=b2=(1-c)/2;b1=1-c;a0=1+al;a1=-2*c;a2=1-al}else if(ty==='hp'){b0=b2=(1+c)/2;b1=-(1+c);a0=1+al;a1=-2*c;a2=1-al}else{b0=1+al*A;b1=-2*c;b2=1-al*A;a0=1+al/A;a1=-2*c;a2=1-al/A}let x1=0,x2=0,y1=0,y2=0;for(let r=0;r<2;r++)for(let i=0;i<n;i++){const x=r?tmp[i]:mix[i],y=(b0*x+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;if(r)mix[i]=y;else tmp[i]=x}},tmp=new Float32Array(n);
 const h=rpm/E.red;biq('pk',E.f[0],1.4,7);biq('pk',E.f[1],1.8,gas?6:1);
 let pk=0;for(const x of mix)pk=Math.max(pk,Math.abs(x));const d=E.dr*(gas?1:.55)/(pk*.55);for(let i=0;i<n;i++)mix[i]=Math.tanh(mix[i]*d+.12)-.119;
 /* angkat nada atas supaya garing */
 {let a=0;const k=1-Math.exp(-6.28318*(E.belah||700)/sr),t=E.terang??.9;for(let r=0;r<2;r++)for(let i=0;i<n;i++){a+=(mix[i]-a)*k;if(r)tmp[i]=mix[i]*.75+(mix[i]-a)*t*(gas?1:.6)}mix.set(tmp)}
 biq('lp',E.lp*1.25*(gas?.55+.6*h:.30+.25*h),.8);biq('hp',E.hp||42,.7);
 /* katup, girboks, dan hisapan udara */
 if(E.klotok){for(let k=0;k<K;k++)E.sil.forEach(([a])=>{const t0=(k+a+.02)*cs|0;for(let j=0;j<sr*.004;j++)mix[(t0+j)%n]+=(R()*2-1)*E.klotok*.5*Math.exp(-j/(sr*.0007))})}
 for(const[o,g]of E.dengung||[]){const c=Math.round(o*2*K);for(let i=0;i<n;i++)mix[i]+=Math.sin(6.28318*c*i/n)*g*(.35+h)*(gas?1:.7)}
 if(gas){let a=0,b=0;for(let i=0;i<n;i++){const x=R()*2-1;a+=(x-a)*.30;b+=(a-b)*.08;const ph=(i/cs*E.sil.length)%1,e=.4+.6*Math.sin(3.14159*ph)**2;mix[i]+=(a-b)*.10*h*e*Math.min(1,i/400,(n-i)/400)}}
 let q=0;for(const x of mix)q+=x*x;q=Math.sqrt(q/n);let m2=0;const g=(gas?.24:.13)/q;for(let i=0;i<n;i++){mix[i]*=g;m2=Math.max(m2,Math.abs(mix[i]))}if(m2>.98)for(let i=0;i<n;i++)mix[i]*=.98/m2;return mix}

/* ---------- pemutar ---------- */
const bank={};
export function siapkan(AC,jenis){return bank[jenis]??=(async()=>{const E=MESIN[jenis],G=kisi(E),o=[];for(let i=0;i<NG;i++)for(const gas of[1,0]){const d=render(E,G[i],gas,AC.sampleRate,i+1),b=AC.createBuffer(1,d.length,AC.sampleRate);b.copyToChannel(d,0);(o[i]??=[])[gas]=b;await new Promise(r=>setTimeout(r,4))}return{E,G,o}})()}
export class Mesin{constructor(AC,out){this.AC=AC;this.g=AC.createGain();this.g.gain.value=0;this.f=AC.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=16000;this.f.connect(this.g).connect(out);this.jenis='';this.n=null;this.beban=0}
 pasang(j){if(j===this.jenis)return;this.jenis=j;siapkan(this.AC,j).then(b=>{if(this.jenis!==j)return;const AC=this.AC,t=AC.currentTime,old=this.n;if(old)for(const r of old.s)for(const[s,g]of r){g.gain.setTargetAtTime(0,t,.05);s.stop(t+.4)}
  this.n={b,s:b.o.map(p=>[0,1].map(k=>{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=p[k];s.loop=true;g.gain.value=0;s.connect(g).connect(this.f);s.start(t,Math.random()*p[k].duration);return[s,g]}))}})}
 /* r: putaran 0..1, gas 0..1, v: keras */
 atur(r,gas,v,potong=1){const t=this.AC.currentTime,S=(p,x,k=.02)=>p.setTargetAtTime(x,t,k);S(this.g.gain,v*potong,potong<1?.006:.03);if(!this.n)return;const{E,G}=this.n.b,rpm=E.idle+(E.red-E.idle)*Math.max(0,Math.min(1.03,r)),x=Math.log(rpm/G[0])/Math.log(G[NG-1]/G[0])*(NG-1),i=Math.max(0,Math.min(NG-2,Math.floor(x))),f=Math.max(0,Math.min(1,x-i));this.beban+=(gas-this.beban)*.35;const on=Math.sin(this.beban*1.5708),of=Math.cos(this.beban*1.5708);
  this.n.s.forEach((p,k)=>{const w=k===i?Math.cos(f*1.5708):k===i+1?Math.sin(f*1.5708):0;p.forEach(([s,g],l)=>{S(g.gain,w*(l?on:of));if(w>0)S(s.playbackRate,rpm/G[k],.012)})})}}
