// Suara dan musik, semuanya disintesis di WebAudio tanpa berkas audio.
import {store,clamp,rnd,cam} from './core.js';
let AC=null,master,sg,mg,eng,dl,nb;
export const vol={sfx:store.get('vs',.8),mus:store.get('vm',.6)};
export const setVol=(k,v)=>{vol[k]=v;store.set(k==='sfx'?'vs':'vm',v);if(AC){sg.gain.value=vol.sfx*.6;mg.gain.value=vol.mus*.5}};
export const sfx={
 init(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=AC.createDynamicsCompressor();master.threshold.value=-14;master.connect(AC.destination);sg=AC.createGain();mg=AC.createGain();sg.connect(master);mg.connect(master);setVol('sfx',vol.sfx);
  nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* mesin: gergaji + kotak + sub, disaring menurut putaran; ban dan angin dari derau */
  const osc=(t,o)=>{const x=AC.createOscillator();x.type=t;x.connect(o);x.start();return x},nz=(ty,f,q)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const l=AC.createBiquadFilter();l.type=ty;l.frequency.value=f;l.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(sg);s.start();return{l,g}};
  const mk=()=>{const g=AC.createGain();g.gain.value=0;const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=600;l.Q.value=1.2;const ws=AC.createWaveShaper();ws.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*2.6));const m=AC.createGain();m.gain.value=.4;m.connect(ws).connect(l).connect(g).connect(sg);return{g,l,a:osc('sawtooth',m),b:osc('square',m),c:osc('triangle',m)}};
  eng={me:mk(),ri:mk(),sk:nz('bandpass',1250,3),wi:nz('lowpass',500,.4)};
  dl=AC.createDelay(1);dl.delayTime.value=.363;const fb=AC.createGain();fb.gain.value=.38;const wet=AC.createGain();wet.gain.value=.4;dl.connect(fb).connect(dl);dl.connect(wet).connect(mg);
  mus.next=AC.currentTime+.1;setInterval(mus.tick,50)},
 suspend(v){if(AC)v?AC.suspend():AC.resume()},
 engine(on,rpm,load,skid,wind,boost,riv=0,rrpm=.5){if(!eng)return;const t=AC.currentTime,S=(p,v,k=.03)=>p.setTargetAtTime(v,t,k),E=(e,r,v,l)=>{const f=38+r*150;S(e.a.frequency,f);S(e.b.frequency,f*.5);S(e.c.frequency,f*2.01);S(e.l.frequency,260+r*1500+l*1700+boost*900);S(e.g.gain,v)};
  E(eng.me,rpm,on*(.11+.09*load),load);E(eng.ri,rrpm,on*riv*.13,.4);S(eng.sk.g.gain,on*skid*.20);S(eng.sk.l.frequency,1050+skid*350);S(eng.wi.g.gain,on*(wind*.16+boost*.14));S(eng.wi.l.frequency,300+wind*900+boost*1400)},
 noise(t,f0,f1,v,type='lowpass',pan=0,out=sg,w=0){if(!AC)return;const s=AC.createBufferSource();s.buffer=nb;const f=AC.createBiquadFilter();f.type=type;const g=AC.createGain(),c=w||AC.currentTime,p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);f.frequency.setValueAtTime(f0,c);f.frequency.exponentialRampToValueAtTime(f1,c+t);g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+t);s.connect(f).connect(g).connect(p).connect(out||sg);s.start(c,rnd(1));s.stop(c+t)},
 tone(f0,f1,t,v,type='square',w=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),c=AC.currentTime+w;o.type=type;o.frequency.setValueAtTime(f0,c);o.frequency.exponentialRampToValueAtTime(f1,c+t);g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+t);o.connect(g).connect(sg);o.start(c);o.stop(c+t)},
 beep(f,t=.16){this.tone(f,f,t,.2,'square')},crash(k){this.noise(.3+.2*k,1800,120,.35+.4*k);this.tone(140,45,.2,.25*k)},shift(){this.noise(.09,900,300,.16,'bandpass')},nitro(){this.noise(1.1,300,4200,.5,'bandpass');this.tone(90,320,.5,.14,'sawtooth')},pass(pan){this.noise(.4,1600,350,.28,'bandpass',pan)},
 gun(){this.noise(.09,2600,500,.24,'bandpass');this.tone(rnd(180,205),70,.07,.10,'sawtooth')},
 ping(){this.tone(rnd(1500,1800),900,.05,.05,'triangle')},
 boom(z,p){const d=p?clamp(1-p.distanceTo(cam.position)/1100,.12,1):1,pan=p?(p.x-cam.position.x)/250:0;this.noise(1.1+z*.4,1400,50,.95*d,'lowpass',pan);this.noise(.2,5000,800,.35*d,'highpass',pan);this.tone(110,28,.7,.55*d,'sine')},
 msl(){this.noise(.9,500,3200,.45,'bandpass')},lock(){this.tone(1250,1250,.07,.09)},warn(){this.tone(880,880,.08,.13);this.tone(660,660,.08,.13,'square',.1)},
 hit(){this.noise(.25,900,120,.8);this.tone(150,50,.2,.3)},ok(){[523,659,880].forEach((f,i)=>this.tone(f,f,.16,.13,'triangle',i*.07))},gate(n){const f=440*Math.pow(2,[0,3,5,7,10,12,15,17][n%8]/12);this.tone(f,f,.22,.14,'triangle');this.tone(f*2,f*2,.3,.06,'sine',.04)},
 graze(){this.noise(.14,3000,900,.10,'bandpass')},roll(){this.noise(.5,700,2400,.35,'bandpass')},focus(){this.tone(110,440,.6,.2,'sine');this.noise(.7,200,2600,.25,'bandpass')},click(){this.tone(700,500,.05,.07,'triangle')},buy(){[392,523,784].forEach((f,i)=>this.tone(f,f,.2,.12,'triangle',i*.08))},
 thunder(pan){this.noise(2.6,420,40,.9,'lowpass',pan,sg,AC?AC.currentTime+rnd(.25,.9):0)},
 win(){[392,494,587,784,988].forEach((f,i)=>this.tone(f,f,.55,.13,'triangle',i*.12))},lose(){[330,294,247,196].forEach((f,i)=>this.tone(f,f*.98,.5,.13,'triangle',i*.2))}};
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
