// Suara dan musik, semuanya disintesis di WebAudio tanpa berkas audio.
import {store,clamp,rnd,cam} from './core.js';
import {Mesin,MESIN,PAKAI} from './mesin.js';
let AC=null,master,sg,mg,eng,dl,nb,letB,decB,gesB;
const st={th:0,sp:0,cut:0,pops:0,pt:0,wait:null,riv:-1,rt:0};
export const vol={sfx:store.get('vs',.8),mus:store.get('vm',.6)};
export const setVol=(k,v)=>{vol[k]=v;store.set(k==='sfx'?'vs':'vm',v);if(AC){sg.gain.value=vol.sfx*.6;mg.gain.value=vol.mus*.5}};
export const sfx={
 init(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=AC.createDynamicsCompressor();master.threshold.value=-14;master.connect(AC.destination);sg=AC.createGain();mg=AC.createGain();sg.connect(master);mg.connect(master);setVol('sfx',vol.sfx);
  nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* ban, angin, dan jalan dari derau; mesin dari letupan silinder (mesin.js) */
  const nz=(ty,f,q,b=nb)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const l=AC.createBiquadFilter();l.type=ty;l.frequency.value=f;l.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(sg);s.start();return{l,g,s}};
  letB=letup();decB=decit();gesB=gesek();
  eng={me:new Mesin(AC,sg),ri:new Mesin(AC,sg),sk:nz('highpass',420,.5,decB),as:nz('bandpass',900,.6),wi:nz('lowpass',500,.4),jl:nz('lowpass',210,.7),gs:nz('highpass',300,.5,gesB),tu:nz('bandpass',5200,9)};
  {const o=AC.createOscillator(),g=AC.createGain();o.type='sine';g.gain.value=0;o.connect(g).connect(sg);o.start();eng.si={o,g}}
  dl=AC.createDelay(1);dl.delayTime.value=.363;const fb=AC.createGain();fb.gain.value=.38;const wet=AC.createGain();wet.gain.value=.4;dl.connect(fb).connect(dl);dl.connect(wet).connect(mg);
  mus.next=AC.currentTime+.1;setInterval(mus.tick,50)},
 suspend(v){if(AC)v?AC.suspend():AC.resume()},
 car:0,basah:0,alat(){return{AC,master}},
 /* on: keras umum; riv/rrpm: lawan terdekat; o: {rk jenis lawan, ws gesekan pagar, v laju, lt lateral} */
 engine(on,rpm,load,skid,wind,boost,riv=0,rrpm=.5,o={}){if(!eng)return;const t=AC.currentTime,dt=clamp(t-(st.lt||t),0,.1);st.lt=t;const S=(p,v,k=.03)=>p.setTargetAtTime(v,t,k),j=PAKAI[this.car]||'empat',E=MESIN[j],v=o.v||0;
  eng.me.pasang(j);st.cut=Math.max(0,st.cut-dt);eng.me.atur(clamp((rpm-.16)/.84,0,1)+boost*.03,st.cut>0?0:load,on*(.40+.24*load+.10*boost),st.cut>0?.25:1);
  /* lawan: ganti jenis mesin hanya sesekali supaya tidak patah-patah */
  st.rt-=dt;if(o.rk!=null&&o.rk!==st.riv&&st.rt<0){st.riv=o.rk;st.rt=1.2;eng.ri.pasang(PAKAI[o.rk]||'empat')}eng.ri.atur(rrpm,.85,on*riv*riv*.34);
  /* turbo: siulan naik pelan, mendesis saat gas dilepas */
  const T=E.turbo||0;st.sp+=((load>.3?clamp(rpm*1.25,0,1):0)-st.sp)*Math.min(1,dt*(load>.3?1.7:4));if(T){S(eng.si.o.frequency,2600+st.sp*6200);S(eng.si.g.gain,on*T*st.sp*st.sp*.010);S(eng.tu.l.frequency,3000+st.sp*5200);S(eng.tu.g.gain,on*T*st.sp*st.sp*.09)}else{S(eng.si.g.gain,0);S(eng.tu.g.gain,0)}
  if(on>.5&&st.th>.6&&load<.25){if(T&&st.sp>.4)this.buang(T*st.sp);if(rpm>.55&&Math.random()<E.letup)st.pops=1+Math.floor(rnd(1,5)*E.letup)}st.th=load;
  if(st.pops>0&&(st.pt-=dt)<0){st.pops--;st.pt=rnd(.045,.16);this.pop(rnd(.35,.8)*E.letup)}
  /* ban: decit kering atau desis basah, nadanya ikut sudut dan laju */
  const k=clamp(skid,0,1.2),w=this.basah;S(eng.sk.g.gain,on*Math.pow(k,1.4)*(w?.05:.36));S(eng.sk.s.playbackRate,.80+.22*k+Math.min(v,70)*.0034,.08);S(eng.as.g.gain,on*(k*(w?.34:.10)+(w?clamp(v/60,0,1)*.12:0)));S(eng.as.l.frequency,w?2600:700+v*14);
  S(eng.jl.g.gain,on*clamp(v/55,0,1)*.20);S(eng.jl.l.frequency,120+v*3.2);
  S(eng.gs.g.gain,on*clamp((o.ws||0),0,1)*clamp(v/30,.15,1)*.42,.02);S(eng.gs.s.playbackRate,.75+v*.008);
  S(eng.wi.g.gain,on*(wind*.17+boost*.12));S(eng.wi.l.frequency,300+wind*900+boost*1400)},
 /* sirene: dua nada meraung naik turun, makin dekat makin keras */
 sirene(v){if(!AC)return;const t=AC.currentTime;if(!st.sr){if(v<=0)return;const g=AC.createGain(),f=AC.createBiquadFilter(),o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain();o.type='square';o.frequency.value=900;l.type='triangle';l.frequency.value=.42;lg.gain.value=340;l.connect(lg).connect(o.frequency);f.type='bandpass';f.frequency.value=1100;f.Q.value=.8;g.gain.value=0;o.connect(f).connect(g).connect(sg);o.start();l.start();st.sr={g,f,l}}st.sr.g.gain.setTargetAtTime(v*v*.20,t,.12);st.sr.f.frequency.setTargetAtTime(600+v*1500,t,.1);st.sr.l.frequency.setTargetAtTime(Math.floor(t/7)%3===2?3.2:.42,t,.05)},
 pop(k){if(!AC)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=letB;s.playbackRate.value=rnd(.75,1.35);g.gain.value=k*.9;s.connect(g).connect(sg);s.start();this.api=k},
 buang(k){this.noise(.34,6200,1500,.55*k,'bandpass');if(k>.6)for(let i=0;i<5;i++)this.noise(.035,2600-i*220,1500,.34*k,'bandpass',0,sg,AC.currentTime+.05+i*.052)},
 noise(t,f0,f1,v,type='lowpass',pan=0,out=sg,w=0){if(!AC)return;const s=AC.createBufferSource();s.buffer=nb;const f=AC.createBiquadFilter();f.type=type;const g=AC.createGain(),c=w||AC.currentTime,p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);f.frequency.setValueAtTime(f0,c);f.frequency.exponentialRampToValueAtTime(f1,c+t);g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+t);s.connect(f).connect(g).connect(p).connect(out||sg);s.start(c,rnd(1));s.stop(c+t)},
 tone(f0,f1,t,v,type='square',w=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),c=AC.currentTime+w;o.type=type;o.frequency.setValueAtTime(f0,c);o.frequency.exponentialRampToValueAtTime(f1,c+t);g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+t);o.connect(g).connect(sg);o.start(c);o.stop(c+t)},
 beep(f,t=.16){this.tone(f,f,t,.2,'square')},/* benturan bertingkat: dentum, remukan, denting logam, pecahan kaca */
 crash(k,kaca=0,pan=0){if(!AC)return;const c=AC.currentTime,B=(f,g,d,w,ty='sine',f1=f)=>{const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,c+w);o.frequency.exponentialRampToValueAtTime(f1,c+w+d);a.gain.setValueAtTime(0,c+w);a.gain.linearRampToValueAtTime(g,c+w+.002);a.gain.exponentialRampToValueAtTime(.0008,c+w+d);o.connect(a).connect(sg);o.start(c+w);o.stop(c+w+d+.02)};
  B(rnd(95,130),.40+.75*k,.16+.12*k,0,'sine',36);this.noise(.06+.05*k,3800,500,.55+.75*k,'lowpass',pan);
  const n=2+Math.round(k*9);for(let i=0;i<n;i++)this.noise(rnd(.025,.09),rnd(700,3600),rnd(300,900),rnd(.22,.70)*(.4+k)*(1-i/(n+3)),'bandpass',pan+rnd(-.3,.3),sg,c+rnd(0,.05+.20*k));
  const r=rnd(.8,1.2);[417,743,1187,1910,2870].forEach((f,i)=>B(f*r*rnd(.97,1.03),(.065+.09*k)/(1+i*.5),rnd(.10,.22)+.30*k/(1+i*.4),rnd(0,.012)));
  if(kaca){this.noise(.26,7800,4200,.60,'highpass',pan,sg,c+.02);for(let i=0;i<16;i++)B(rnd(3400,8600),rnd(.03,.09),rnd(.04,.16),.03+rnd(rnd(.55)))}},
 shift(){st.cut=.07;this.noise(.05,1300,500,.10,'bandpass');const E=MESIN[PAKAI[this.car]||'empat'];if(Math.random()<E.letup*.75){st.pops=Math.max(st.pops,1);st.pt=.05}},nitro(){this.noise(1.1,300,4200,.5,'bandpass');this.tone(90,320,.5,.14,'sawtooth')},pass(pan){this.noise(.4,1600,350,.28,'bandpass',pan)},
 gun(){this.noise(.09,2600,500,.24,'bandpass');this.tone(rnd(180,205),70,.07,.10,'sawtooth')},
 ping(){this.tone(rnd(1500,1800),900,.05,.05,'triangle')},
 boom(z,p){const d=p?clamp(1-p.distanceTo(cam.position)/1100,.12,1):1,pan=p?(p.x-cam.position.x)/250:0;this.noise(1.1+z*.4,1400,50,.95*d,'lowpass',pan);this.noise(.2,5000,800,.35*d,'highpass',pan);this.tone(110,28,.7,.55*d,'sine')},
 msl(){this.noise(.9,500,3200,.45,'bandpass')},lock(){this.tone(1250,1250,.07,.09)},warn(){this.tone(880,880,.08,.13);this.tone(660,660,.08,.13,'square',.1)},
 hit(){this.noise(.25,900,120,.8);this.tone(150,50,.2,.3)},ok(){[523,659,880].forEach((f,i)=>this.tone(f,f,.16,.13,'triangle',i*.07))},gate(n){const f=440*Math.pow(2,[0,3,5,7,10,12,15,17][n%8]/12);this.tone(f,f,.22,.14,'triangle');this.tone(f*2,f*2,.3,.06,'sine',.04)},
 graze(){this.noise(.14,3000,900,.10,'bandpass')},roll(){this.noise(.5,700,2400,.35,'bandpass')},focus(){this.tone(110,440,.6,.2,'sine');this.noise(.7,200,2600,.25,'bandpass')},click(){this.tone(700,500,.05,.07,'triangle')},buy(){[392,523,784].forEach((f,i)=>this.tone(f,f,.2,.12,'triangle',i*.08))},
 thunder(pan){this.noise(2.6,420,40,.9,'lowpass',pan,sg,AC?AC.currentTime+rnd(.25,.9):0)},
 win(){[392,494,587,784,988].forEach((f,i)=>this.tone(f,f,.55,.13,'triangle',i*.12))},lose(){[330,294,247,196].forEach((f,i)=>this.tone(f,f*.98,.5,.13,'triangle',i*.2))}};
/* ---------- bahan mentah: letupan knalpot, decit ban, gesekan logam ---------- */
const buf=(d,f)=>{const n=Math.round(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate);f(b.getChannelData(0),n,AC.sampleRate);return b};
/* ujung loop dilebur ke awalnya supaya tidak terdengar putusnya */
const lebur=(d,n,m)=>{for(let i=0;i<m;i++){const t=i/m;d[i]=d[i]*Math.sqrt(t)+d[n+i]*Math.sqrt(1-t)}};
const reson=(sr,f,q)=>{const w=6.28318*f/sr,r=Math.exp(-w/(2*q)),a=2*r*Math.cos(w),b=-r*r,g=1-r;let y1=0,y2=0;return x=>{const y=x*g+a*y1+b*y2;y2=y1;y1=y;return y}};
const letup=()=>buf(.16,(d,n,sr)=>{let l=0;for(let i=0;i<n;i++){const t=i/sr,x=Math.random()*2-1;l+=(x-l)*.35;d[i]=Math.tanh((l*2.6*Math.exp(-t/.011)+x*.5*Math.exp(-t/.0025)+Math.sin(6.28318*(150*t-260*t*t))*1.1*Math.exp(-t/.026))*1.5)*Math.min(1,i/20)*(1-i/n)}});
const decit=()=>{const D=2.2,X=.5;const full=buf(D+X,(d,n,sr)=>{const R=[[760,38],[1120,46],[1490,40],[2260,30],[3050,24]].map(([f,q])=>reson(sr,f,q));let p=0,f=0,am=0;for(let i=0;i<n;i++){f+=((Math.random()*2-1)*2.4-f)*.0016;am+=((Math.random()*2-1)*3-am)*.0011;p+=(752*(1+f*.55))/sr;const saw=2*(p%1)-1,x=saw*.55+(Math.random()*2-1)*.9;let y=0;R.forEach((r,k)=>y+=r(x)*[1.5,1.7,1.2,.9,.5][k]);d[i]=y*(1+clamp(am,-.5,.5))}});return rapi(full,D,X,.16)};
const gesek=()=>{const D=1.7,X=.4;const full=buf(D+X,(d,n,sr)=>{const R=[[640,9],[1730,22],[2680,28],[4150,26],[5900,18]].map(([f,q])=>reson(sr,f,q));let g=0,e=0;for(let i=0;i<n;i++){if(Math.random()<70/sr)e=.5+Math.random();e*=Math.exp(-1/(sr*.012));g+=((Math.random()*2-1)*3-g)*.002;const x=(Math.random()*2-1)*(.35+e+Math.abs(g)*.5);let y=x*.05;R.forEach((r,k)=>y+=r(x)*[1.3,1.4,1.2,.9,.6][k]);d[i]=y}});return rapi(full,D,X,.18)};
const rapi=(b,D,X,rms)=>{const sr=AC.sampleRate,n=Math.round(D*sr),m=Math.round(X*sr)-2,d=b.getChannelData(0);lebur(d,n,m);const o=AC.createBuffer(1,n,sr),e=o.getChannelData(0);let q=0;for(let i=0;i<n;i++)q+=d[i]*d[i];q=rms/Math.sqrt(q/n);for(let i=0;i<n;i++)e[i]=clamp(d[i]*q,-1,1);return o};
/* musik adaptif: k = ketegangan 0..1 */
export const mus={next:0,i:0,k:.2,root:45,tick(){if(!AC||AC.state!=='running'||document.hidden)return;if(mus.next<AC.currentTime-.3)mus.next=AC.currentTime+.05;const sp=60/124/4;while(mus.next<AC.currentTime+.16){if(vol.mus>.01)mus.step(mus.i,mus.next,sp);mus.i++;mus.next+=sp}},
 v(f,t,d,g,type,cut,wet){const o=AC.createOscillator(),l=AC.createBiquadFilter(),a=AC.createGain();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(Math.max(90,cut*.3),t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.02,d*.2));a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(l).connect(a).connect(mg);if(wet)a.connect(dl);o.start(t);o.stop(t+d+.02)},
 step(i,t,sp){const k=mus.k,q=i%16,bar=(i>>4)%8,ch=[0,0,-4,-4,3,3,-2,-5][bar],R=mus.root+ch,F=n=>440*Math.pow(2,(n-69)/12),mi=bar===7?[0,4,7]:bar===2||bar===3||bar===4||bar===5||bar===6?[0,4,7]:[0,3,7];
  if(q===0){for(const n of mi)for(const d of[-.06,.06])mus.v(F(R+12+n+d),t,sp*16,.05,'sawtooth',500+900*k)}
  if(k>.3&&q%4===0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(g).connect(mg);o.start(t);o.stop(t+.3)}
  if(k>.3&&q%8===4)sfx.noise(.16,3200,900,.26,'bandpass',0,mg,t);
  if(k>.45&&q%2===0)sfx.noise(.04,9000,7000,q%4===2?.13:.06,'highpass',.2,mg,t);
  if(k>.25&&[0,3,6,8,11,14].includes(q))mus.v(F(R-12+(q===14?7:0)),t,sp*2.4,.24,'sawtooth',260+700*k);
  if(q%2===0||k>.8){const n=mi[(i*(k>.6?2:1)+(q>>2))%3]+12*((q>>2)%2+1);mus.v(F(R+n+12),t,sp*1.8,.035+.03*k,'square',900+2200*k,true)}
  if(k>.55&&bar%2===1&&[0,3,6,10,12].includes(q))mus.v(F(R+24+[7,3,0,5,7][[0,3,6,10,12].indexOf(q)]),t,sp*3,.07,'triangle',3000,true)}};
