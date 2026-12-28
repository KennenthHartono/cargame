// Menu, HUD, peta kecil, dan masukan (keyboard, sentuh, gamepad).
import {$,G,TECH,want,clamp,lerp,store,touch} from './core.js';
import {ENV} from './world.js';
import {gfx,Q_NAMES,resize} from './post.js';
import {sfx,vol,setVol} from './audio.js';
import {trk} from './track.js';
import {TRACKS,layout} from './layout.js';
import {CARS,PAINTS,STRIPES,UPG,COST,DIFF,EVENTS,TYPE} from './data.js';
import * as g from './game.js';
const {save,P,cur,run,cars,on,orb}=g;
const nf=n=>Math.round(n).toLocaleString('id-ID'),stars=n=>'★'.repeat(n)+`<u>${'★'.repeat(3-n)}</u>`;
export const tm=(t,d=2)=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(d).replace('.',',')};
if(touch)document.body.classList.add('touch');
/* ---------- pesan ---------- */
let mT;on.toast=(a,b='',t=2)=>{const m=$('msg');m.children[0].textContent=a;m.children[1].textContent=b;m.classList.add('on');clearTimeout(mT);mT=setTimeout(()=>m.classList.remove('on'),t*1000)};
let cT;on.count=n=>{const c=$('cnt');c.textContent=n||'Gas!';c.classList.remove('on');void c.offsetWidth;c.classList.add('on');clearTimeout(cT);cT=setTimeout(()=>c.classList.remove('on'),n?700:900)};
on.tut=t=>{$('tut').hidden=!t;if(t)$('tut').firstChild.textContent=t};$('skip').onclick=e=>{run.tut=-1;save.tut=true;g.persist();on.tut(null);e.currentTarget.blur()};
on.lap=(n,t,rec)=>{on.toast(n===run.laps?'Putaran terakhir':'Putaran '+n,tm(t)+(rec?' · rekor baru':''),2);sfx.ok()};
let hurtV=0;on.hit=v=>hurtV=Math.min(.55,.12+v*.03);export const getHurt=()=>hurtV;
/* ---------- navigasi ---------- */
let scr='menu',back='menu';
export function show(id){if(id==='back')id=back;if(id==='lab'||id==='set')back=scr==='pause'?'pause':scr==='lab'||scr==='set'?back:'menu';scr=id;for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=='s-'+id;
 const wide=innerWidth>640;Object.assign(orb,id==='garasi'?{r:wide?6.6:7.4,h:1.35,ox:wide?1.45:0,oy:wide?0:-1.7,spin:.32}:{r:wide?6.9:7.2,h:1.25,ox:wide?-1.75:0,oy:wide?.1:-1.1,spin:.07});
 if(id==='menu')menu();if(id==='karier')karier();if(id==='bebas')bebas();if(id==='garasi')garasi();if(id==='set')settings();if(id==='lab')sync();
 $('play').hidden=G.mode!=='race'||id!==null;document.body.classList.toggle('fly',G.mode==='race'&&id===null);$('msg').classList.remove('on');if(id)$('cnt').classList.remove('on')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx.init();sfx.click();if(b.dataset.go)show(b.dataset.go)});
const nextE=()=>{const i=save.stars.findIndex(s=>!s);return i<0?EVENTS.length-1:i};
function menu(){const i=nextE(),n=g.starsN(),e=EVENTS[i];$('go').textContent=n===0?'Mulai balapan':save.done?'Main lagi: '+e.nm:`Lanjut: ${e.nm}`;$('load').textContent=n===0?'Enam sirkuit di tepi laut, tujuh lawan, dan satu juara yang harus ditumbangkan.':save.done?'Kamu juaranya. Kejar semua bintang atau lawan bayanganmu sendiri.':e.ds;$('mStar').textContent='★ '+n+'/36';$('mCr').textContent=nf(save.cr)+' kredit'}
const fade=(t,f)=>{$('load').dataset.t='';$('fade').textContent=t;$('fade').classList.add('on');setTimeout(()=>{f();requestAnimationFrame(()=>$('fade').classList.remove('on'))},400)};
export function ready(){$('go').disabled=false;show('menu');$('fade').classList.remove('on')}
let last=0;
export function race(ev){last=ev;const e=typeof ev==='number'?EVENTS[ev]:ev;fade(TRACKS[e.t].nm,()=>{g.start(ev);show(null);$('tut').hidden=run.tut<0;key={};hk='';mini();$('bP').blur();on.toast(TRACKS[e.t].nm,TYPE[e.ty]+(e.ty==='waktu'?', bintang tiga '+tm(e.par[2],0):e.ty==='drift'?', bintang tiga '+nf(e.par[2])+' poin':e.laps>1?', '+e.laps+' putaran':''),2.6)})}
$('go').onclick=()=>race(nextE());
/* pemandangan kecil + bentuk sirkuit */
const css=(a,k=1)=>{const f=x=>Math.round(255*Math.pow(clamp(x*k/(1+x*k*.35),0,1),1/2.2));return`rgb(${f(a[0])},${f(a[1])},${f(a[2])})`},LY=TRACKS.map(t=>layout(t.pts));
let gid=0;function art(i,off){const e=TRACKS[i].env,E=ENV[e],k=e==='malam'?2.2:1,x=214-E.sun[0]*60,y=104-E.sun[1]*96,q=++gid,L=LY[i],h=(a,b,w,o)=>`<path d="M${a} 128c2-${b*.5} ${w*.12}-${b} ${w*.42}-${b}s${w*.5} ${b*.45} ${w*.58} ${b}z" fill="${css(E.CD,o*(e==='siang'?.16:e==='malam'?1.6:.3))}"/>`;
 return`<svg viewBox="0 0 300 170" aria-hidden="true"${off?' style="filter:grayscale(1) brightness(.5)"':''}><defs><linearGradient id="g${q}" x2="0" y2="1"><stop stop-color="${css(E.Z,k)}"/><stop offset=".5" stop-color="${css(E.M[0],k)}"/><stop offset=".78" stop-color="${css(E.H[0],k)}"/></linearGradient></defs><rect width="300" height="170" fill="url(#g${q})"/>${e==='badai'?'<path d="M256 0l-14 38 12-3-18 44 8-34-11 3 9-48z" fill="#eef2ff"/>':`<circle cx="${x}" cy="${y}" r="${e==='malam'?11:16}" fill="${css(E.disc.slice(0,3))}"/>`}${h(-24,52,100,1.4)}${h(226,66,120,1.2)}${h(176,28,38,1)}<rect y="127" width="300" height="43" fill="${css(E.dp,2)}"/><g transform="translate(118 85) scale(.118)" fill="none" stroke-linejoin="round"><path d="M${L.p.filter((_,j)=>j%5===0).map(p=>p.map(Math.round).join(' ')).join('L')}Z" stroke="#1c0d16" stroke-width="86" opacity=".55"/><path d="M${L.p.filter((_,j)=>j%5===0).map(p=>p.map(Math.round).join(' ')).join('L')}Z" stroke="#fff6ec" stroke-width="40"/><circle cx="${L.p[0][0]|0}" cy="${L.p[0][1]|0}" r="46" fill="#ff5230"/></g></svg>`}
function karier(){const n=nextE();$('evs').innerHTML=TRACKS.map((t,i)=>{const L=EVENTS.map((e,k)=>[e,k]).filter(([e])=>e.t===i),o=g.trackOpen(i);return`<div class="trk"><div>${art(i,!o)}<h3>${t.nm}</h3></div><div class="evl">${L.map(([e,k])=>{const u=g.unlocked(k);return`<button class="ev${k===n&&u?' nx':''}" data-e="${k}" ${u?'':'disabled'}><b>${k+1}. ${e.nm}</b><span class="st">${u?stars(save.stars[k]):''}</span><p>${u?e.ds:'Raih minimal satu bintang di acara '+k+'.'}</p><em>${TYPE[e.ty]}${e.par?' · bintang '+e.par.map(p=>e.ty==='waktu'?tm(p,0):nf(p)).join(' / '):e.laps>1?' · '+e.laps+' putaran':''}</em></button>`}).join('')}</div></div>`}).join('');for(const b of $('evs').querySelectorAll('.ev'))b.onclick=()=>race(+b.dataset.e)}
let fm=0,fl=1;function bebas(){seg('fMode',['Lawan 7 mobil','Lawan bayangan'],()=>fm,i=>{fm=i;$('fLap').hidden=i===1});seg('fLap',['1 putaran','2 putaran','3 putaran','5 putaran'],()=>fl,i=>fl=i);$('fLap').hidden=fm===1;
 $('cards').innerHTML=TRACKS.map((t,i)=>{const o=g.trackOpen(i);return`<button class="card" data-m="${i}" ${o?'':'disabled'}>${art(i,!o)}<div><b>${t.nm}</b><p>${o?(save.best[i]?'Putaran terbaik '+tm(save.best[i]):'Belum ada catatan waktu'):'Terbuka lewat karier.'}</p></div></button>`}).join('');for(const b of $('cards').children)b.onclick=()=>{const t=+b.dataset.m,k=EVENTS.map((e,i)=>e.t===t?i:-1).filter(i=>i>=0);race(fm?{t,ty:'hantu',laps:3}:{t,ty:'bebas',laps:[1,2,3,5][fl],lv:Math.max(...k.map(i=>EVENTS[i].lv||0))})}}
/* garasi */
function garasi(){$('hCr').textContent=nf(save.cr);const dot=n=>[1,2,3,4,5].map(i=>`<s class="${i<=n?'o':''}"></s>`).join('');
 $('cars').innerHTML=CARS.map((j,i)=>`<button class="jet" aria-pressed="${save.car===i}" data-j="${i}"><b>${j.nm}</b><em>${save.car===i?'Dipakai':save.own.includes(i)?'Pakai':nf(j.cost)+' kredit'}</em><p>${j.ds}</p><div><span>Puncak ${dot(j.st[0])}</span><span>Tarikan ${dot(j.st[1])}</span><span>Lincah ${dot(j.st[2])}</span></div></button>`).join('');
 for(const b of $('cars').children){const i=+b.dataset.j;b.onclick=()=>{if(g.buyCar(i))sfx.buy();else on.toast('Kredit kurang','Ikut balapan untuk menambah',1.6);garasi()};b.onpointerenter=()=>g.dressP(i);b.onpointerleave=()=>g.dressP()}
 const c=save.car;$('paints').innerHTML=PAINTS.map((p,i)=>`<button aria-pressed="${save.paint[c]===i}" aria-label="${p[0]}" title="${p[0]}" style="background-image:linear-gradient(135deg,${p[1]} 60%,${p[2]} 60%)"></button>`).join('');[...$('paints').children].forEach((b,i)=>b.onclick=()=>{save.paint[c]=i;g.persist();g.dressP();garasi()});
 seg('strp',STRIPES,()=>save.stripe[c],i=>{save.stripe[c]=i;g.persist();g.dressP()});$('uH').textContent='Upgrade '+CARS[c].nm;
 $('ups').innerHTML=Object.entries(UPG).map(([k,x])=>{const l=save.up[c][k],m=l>=4;return`<div class="up"><div><b>${x.nm}</b><small>${x.f(x.v[l])}${m?'':' → '+x.f(x.v[l+1])} · ${x.ds}</small><span>${[1,2,3,4].map(i=>`<i class="${i<=l?'o':''}"></i>`).join('')}</span></div><button data-u="${k}" aria-label="Upgrade ${x.nm}" ${m||save.cr<COST[l]?'disabled':''}>${m?'Penuh':nf(COST[l])}</button></div>`}).join('');for(const b of $('ups').querySelectorAll('button'))b.onclick=()=>{if(g.buyUp(b.dataset.u))sfx.buy();garasi()}}
/* teknik */
$('list').innerHTML=TECH.map((t,i)=>`<button class="t" role="switch" id="t${i}"><kbd>${'1234567890-='[i]}</kbd><span>${t[0]}<small>${t[1]}</small></span><i></i></button>`).join('');
function sync(){want.forEach((w,i)=>$('t'+i).setAttribute('aria-checked',!!w))}
const toggle=(i,s)=>{want[i]=want[i]?0:1;sync();if(s)on.toast(TECH[i][0],want[i]?TECH[i][1]:'dimatikan',1.5)};
TECH.forEach((_,i)=>$('t'+i).onclick=()=>toggle(i));$('all1').onclick=()=>{want.fill(1);sync()};$('all0').onclick=()=>{want.fill(0);sync()};
$('demo').onclick=()=>{G.paused=false;show(null);g.demo()};on.demoEnd=()=>show('menu');
/* pengaturan */
function seg(id,names,get,set){$(id).innerHTML=names.map((n,i)=>`<button aria-pressed="${get()===i}">${n}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{set(i);seg(id,names,get,set)})}
let fps=store.get('fps',false);
function settings(){$('vm').value=vol.mus;$('vs').value=vol.sfx;seg('diff',DIFF.map(d=>d.nm),()=>save.diff,i=>{save.diff=i;g.persist()});seg('view',g.VIEWS,()=>save.view,i=>{save.view=i;g.persist()});seg('qual',Q_NAMES,()=>gfx.q,i=>{gfx.q=i;gfx.scale=1;store.set('q',i);resize();hudSize()});sws();$('reset').textContent='Hapus progres'}
function sws(){for(const[i,v]of[['lin',save.line],['abs',save.abs],['shk',save.shake],['fps',fps]])$(i).setAttribute('aria-checked',v);$('fpsv').hidden=!fps}sws();
$('vm').oninput=e=>{sfx.init();setVol('mus',+e.target.value)};$('vs').oninput=e=>{sfx.init();setVol('sfx',+e.target.value)};$('vs').onchange=()=>sfx.ok();
for(const[i,k]of[['lin','line'],['abs','abs']])$(i).onclick=()=>{save[k]=!save[k];g.persist();sws()};
$('shk').onclick=()=>{save.shake=!save.shake;g.persist();sws()};$('fps').onclick=()=>{fps=!fps;store.set('fps',fps);sws()};
$('full').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{$('full').textContent='Layar penuh tidak didukung di sini'})};
$('reset').onclick=e=>{const b=e.currentTarget;if(b.dataset.s){delete b.dataset.s;g.wipe();g.dressP();b.textContent='Progres sudah dihapus'}else{b.dataset.s=1;b.textContent='Yakin? Tekan sekali lagi'}};
$('keys').innerHTML=(touch?[['Geser jari kiri','menyetir, gas otomatis'],['Drift','tahan sambil menyetir'],['Nitro','tahan untuk melesat'],['Rem','tahan untuk mengerem']]:[['W / panah atas','gas'],['S / panah bawah','rem, mundur'],['A D / panah','menyetir'],['Spasi','drift'],['Shift','nitro'],['C','ganti kamera'],['X','lihat belakang'],['R','kembali ke lintasan'],['1 sampai =','ganti teknik grafis'],['P / Esc','jeda'],['H','sembunyikan HUD'],['Gamepad','stik kiri, RT gas, LT rem, A drift, X nitro']]).map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('');
/* jeda dan hasil */
export function pause(v){if(G.mode!=='race'||run.phase==='done'||G.paused===v)return;G.paused=v;key={};show(v?'pause':null);if(v)sfx.engine(0,0,0,0,0,0)}
$('bP').onclick=()=>pause(true);$('res').onclick=()=>pause(false);$('again').onclick=()=>race(last);$('out').onclick=()=>{g.quit();show('menu')};
on.result=r=>{show('result');const solo=r.ty==='waktu'||r.ty==='hantu',ca=r.idx>=0,win=ca?r.st>0:r.pos<4;$('rT').textContent=r.ty==='drift'?nf(r.score)+' poin':solo?tm(r.ty==='hantu'?r.best:r.t):r.pos===1?(r.idx===11?'Juara Senja':'Juara'):'Posisi '+r.pos;
 $('rP').textContent=!ca?TRACKS[r.ev.t].nm+', '+TYPE[r.ty].toLowerCase()+'.':r.idx===11&&r.st?'Sang Bara tumbang. Seluruh pulau tahu namamu.':r.st===3?r.ev.nm+' kamu kuasai penuh.':r.st?r.ev.nm+' selesai. Masih ada bintang tersisa.':r.ty==='gugur'||r.ty==='balap'?'Butuh tiga besar. Coba upgrade di garasi, atau pilih kesulitan Santai.':r.ty==='duel'?'Belum cukup cepat. Upgrade dulu, lalu tantang lagi.':'Belum sampai bintang pertama. Coba sekali lagi.';
 $('rS').hidden=!ca;$('rS').innerHTML=stars(r.st);const rows=[['Kredit','+'+nf(r.cr)]];if(!solo)rows.push(['Waktu',tm(r.t)]);if(r.best)rows.push(['Putaran terbaik',tm(r.best)]);if(r.rec)rows.push(['Rekormu',tm(r.rec)]);rows.push(['Kecepatan puncak',Math.round(r.top)+' km/j']);if(r.ty!=='drift')rows.push(['Poin drift',nf(r.score)]);rows.push(['Benturan',r.hits]);if(ca&&r.ev.par&&r.st<3)rows.push(['Bintang berikutnya',r.ty==='waktu'?tm(r.ev.par[r.st],0):nf(r.ev.par[r.st])]);
 $('rD').innerHTML=rows.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');const n=ca&&r.st&&r.idx<EVENTS.length-1;$('rN').textContent=n?'Lanjut: '+EVENTS[r.idx+1].nm:win?'Main lagi':'Coba lagi';$('rN').onclick=()=>race(n?r.idx+1:last);$('rA').hidden=!n;$('rA').onclick=()=>race(last)};

/* ---------- masukan ---------- */
let key={},tp=null,tb={},hide=false;const DK=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'],pb={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const fly=G.mode==='race'&&!G.paused&&scr===null;if(!fly&&e.target.closest?.('button')&&/^(Space|Enter)$/.test(e.code))return;
 if(fly)key[e.code]=true;if(fly&&/^(Space|Arrow|Tab)/.test(e.code))e.preventDefault();if(e.repeat)return;const i=DK.indexOf(e.code);if(i>=0)toggle(i,scr===null);
 if(e.code==='KeyP'||e.code==='Escape'){if(G.mode==='demo'){g.stopDemo();show('menu')}else if(fly)pause(true);else if(scr==='pause')pause(false);else if(scr==='lab'||scr==='set')show('back');else if(['karier','bebas','garasi'].includes(scr))show('menu')}
 if(e.code==='KeyH'&&scr===null){hide=!hide;$('play').style.visibility=hide?'hidden':''}
 if(fly){if(e.code==='KeyC')view();if(e.code==='KeyR')g.rescue()}});
const view=()=>{save.view=(save.view+1)%3;g.persist();on.toast('Kamera '+g.VIEWS[save.view].toLowerCase(),'',.9)};
addEventListener('keyup',e=>key[e.code]=false);
$('gl').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&G.mode==='race'&&!G.paused)tp={id:e.pointerId,x:e.clientX,d:0}});
addEventListener('pointermove',e=>{if(tp&&tp.id===e.pointerId)tp.d=clamp((e.clientX-tp.x)/Math.min(90,innerWidth*.16),-1,1)});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(tp?.id===e.pointerId)tp=null});addEventListener('contextmenu',e=>e.preventDefault());
for(const[i,k]of[['tN','n'],['tK','b'],['tD','h']]){const b=$(i);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);tb[k]=true;b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{tb[k]=false;b.classList.remove('on')}}
addEventListener('blur',()=>{key={};pause(true)});document.addEventListener('visibilitychange',()=>{sfx.suspend(document.hidden);if(document.hidden)pause(true)});
export function input(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean),fly=G.mode==='race'&&!G.paused&&scr===null,hit=i=>{const d=!!p?.buttons[i]?.pressed,r=d&&!pb[i];pb[i]=d;return r},bv=i=>p?.buttons[i]?.value||0;
 if(fly&&run.phase!=='done'){const K=(...a)=>a.some(k=>key[k])?1:0;let s=K('KeyD','ArrowRight')-K('KeyA','ArrowLeft');cur.ana=false;if(tp){s=tp.d;cur.ana=true}const ax=p?p.axes[0]:0;if(Math.abs(ax)>.12){s=Math.sign(ax)*Math.pow((Math.abs(ax)-.12)/.88,1.4);cur.ana=true}
  cur.s=clamp(s,-1,1);cur.b=Math.max(K('KeyS','ArrowDown'),bv(6),tb.b?1:0);cur.t=Math.max(K('KeyW','ArrowUp'),bv(7),touch&&!tb.b?1:0);cur.hb=!!(K('Space')||bv(0)||tb.h);cur.n=!!(K('ShiftLeft','ShiftRight')||bv(2)||tb.n);cur.look=!!(K('KeyX')||bv(1))}else if(!run.bot)cur.look=false;
 if(!p)return;const st=hit(9),a=hit(0),up=hit(12),dw=hit(13),bb=hit(1),y=hit(3),l=hit(4);if(fly){if(st)pause(true);if(y)view();if(l)g.rescue();return}const S=document.querySelector('.scr:not([hidden])');if(!S)return;const B=[...S.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),i=B.indexOf(document.activeElement);if(dw||up)B[(i+(dw?1:-1)+B.length)%B.length]?.focus();if(a)(i>=0?B[i]:S.querySelector('.pri'))?.click();if(st&&scr==='pause')pause(false);if(bb)S.querySelector('header button')?.click()}

/* ---------- HUD ---------- */
const cv=$('hud'),x=cv.getContext('2d');let W=1,H=1,dp=1;export function hudSize(){W=innerWidth;H=innerHeight;dp=Math.min(devicePixelRatio||1,2);cv.width=W*dp;cv.height=H*dp;x.setTransform(dp,0,0,dp,0,0);mini()}
let hk='',mp=null,sv=0;
function mini(){if(!trk.m)return;const S=W<640?118:168,c=mp?.c||document.createElement('canvas'),b=[1e9,1e9,-1e9,-1e9];for(let i=0;i<trk.m;i++){b[0]=Math.min(b[0],trk.X[i]);b[1]=Math.min(b[1],trk.Z[i]);b[2]=Math.max(b[2],trk.X[i]);b[3]=Math.max(b[3],trk.Z[i])}const k=(S-16)/Math.max(b[2]-b[0],b[3]-b[1]),ox=S/2-(b[0]+b[2])/2*k,oy=S/2-(b[1]+b[3])/2*k;c.width=c.height=S*dp;const q=c.getContext('2d');q.setTransform(dp,0,0,dp,0,0);q.lineJoin='round';for(const[w,s]of[[8,'rgba(24,8,16,.55)'],[3.6,'#fff6ec']]){q.lineWidth=w;q.strokeStyle=s;q.beginPath();for(let i=0;i<=trk.m;i+=3){const j=i%trk.m;q.lineTo(trk.X[j]*k+ox,trk.Z[j]*k+oy)}q.closePath();q.stroke()}
 q.strokeStyle='#ff5230';q.lineWidth=3;q.beginPath();q.moveTo((trk.X[0]-trk.NX[0]*22)*k+ox,(trk.Z[0]-trk.NZ[0]*22)*k+oy);q.lineTo((trk.X[0]+trk.NX[0]*22)*k+ox,(trk.Z[0]+trk.NZ[0]*22)*k+oy);q.stroke();mp={c,k,ox,oy,S}}
const F='Kanit,"Segoe UI",sans-serif';
export function hud(dt){hurtV=Math.max(0,hurtV-dt*2.2);$('hurt').style.opacity=hurtV;if(fps)$('fpsv').textContent=gfx.fps+' FPS · resolusi '+Math.round(gfx.scale*100)+'%';x.clearRect(0,0,W,H);
 if(G.mode!=='race'||run.phase==='done'||run.phase==='idle')return;const solo=run.n===1,ty=run.ty;
 const k=[run.pos,run.order.length,P.lap,ty,Math.ceil(run.out),run.score,run.wrong>1.2,save.best[run.ev.t],Math.round(run.gap*5)].join();if(k!==hk){hk=k;$('pN').textContent=ty==='drift'?nf(run.score):solo?Math.min(Math.max(P.lap,1),run.laps):run.pos;$('pT').textContent=ty==='drift'?' poin':'/'+(solo?run.laps:run.order.length||run.n);$('lap').textContent=solo?(ty==='drift'?TRACKS[run.ev.t].nm:'Putaran'):`Putaran ${clamp(P.lap,1,run.laps)} dari ${run.laps}`;
  $('extra').textContent=ty==='gugur'?'Tersingkir dalam '+Math.ceil(run.out)+' detik':ty==='waktu'?'★★★ '+tm(run.ev.par[2],0):ty==='drift'?'Bintang '+run.ev.par.map(nf).join(' / '):'';$('tB').textContent=save.best[run.ev.t]?'Rekor '+tm(save.best[run.ev.t]):'';$('gap').textContent=solo||!run.gap||run.phase!=='go'?'':run.gap>0?'−'+run.gap.toFixed(1).replace('.',',')+' dtk ke depan':'+'+(-run.gap).toFixed(1).replace('.',',')+' dtk dari belakang';$('wrong').hidden=!(run.wrong>1.2)}
 $('tT').textContent=tm(ty==='gugur'||solo&&run.laps===1?run.t:run.lapT,1);$('tN').classList.toggle('rdy',P.nit>.15);if(hide)return;
 /* peta kecil */
 if(mp){const S=mp.S,X=W<640?12:18,Y=H-S-(W<640?14:16);x.drawImage(mp.c,X,Y,S,S);const dot=(c,r,col)=>{x.beginPath();x.arc(X+c.x*mp.k+mp.ox,Y+c.z*mp.k+mp.oy,r,0,7);x.fillStyle=col;x.fill();x.lineWidth=1.5;x.strokeStyle='#24121d';x.stroke()};for(const c of cars)if(c!==P&&c.on)dot(c,4,'#ffc861');dot(P,5.5,'#ff5230')}
 /* spedometer */
 const sm=W<640?.74:1,R=78*sm,cx=W-R-26*sm,cy=H-R-10*sm,a0=2.45,a1=6.55;x.lineCap='butt';x.shadowColor='rgba(24,8,16,.8)';x.shadowBlur=5;const arc=(r,f,t,w,c)=>{x.beginPath();x.arc(cx,cy,r,lerp(a0,a1,f),lerp(a0,a1,t));x.lineWidth=w*sm;x.strokeStyle=c;x.stroke()};
 arc(R,0,1,9,'rgba(24,8,16,.55)');arc(R,.86,1,9,'rgba(255,82,48,.5)');arc(R,0,clamp(P.rpm,0,1),9,P.rpm>.86?'#ff5230':'#fff6ec');arc(R-14*sm,0,1,6,'rgba(24,8,16,.55)');arc(R-14*sm,0,clamp(P.nit,0,1),6,P.boost>.3?'#ffffff':'#ffc861');
 sv+=(Math.abs(P.v||0)*3.6-sv)*Math.min(1,dt*14);x.textAlign='center';x.fillStyle='#fff6ec';x.font=`italic 700 ${50*sm}px ${F}`;x.fillText(Math.round(sv),cx,cy+10*sm);x.font=`500 ${15*sm}px ${F}`;x.fillText('km/j',cx,cy+29*sm);x.font=`600 ${20*sm}px ${F}`;x.fillStyle='#ffc861';x.fillText(P.v<-1?'R':P.gear,cx,cy+54*sm);
 x.font=`500 ${14*sm}px ${F}`;x.fillStyle='#fff6ec';if(P.nit>.15&&!P.boost)x.fillText(touch?'nitro siap':'Shift: nitro',cx,cy-34*sm);if(P.draft>.35){x.font=`600 ${17*sm}px ${F}`;x.fillText('Sedotan angin',cx,cy-R-14)}
 /* drift */
 x.textAlign='center';if(run.pend>20){x.fillStyle='#ffc861';x.font=`italic 700 ${40*sm+Math.min(14,run.pend/300)}px ${F}`;x.fillText(nf(run.pend),W/2,H*.27);x.font=`600 18px ${F}`;x.fillStyle='#fff6ec';x.fillText('Drift ×'+run.mult.toFixed(1).replace('.',','),W/2,H*.27+24)}else if(run.lastT&&G.now-run.lastT<1.1&&run.lastD>60){x.globalAlpha=clamp(2.2-(G.now-run.lastT)*2,0,1);x.fillStyle='#fff6ec';x.font=`italic 700 34px ${F}`;x.fillText('+'+nf(run.lastD),W/2,H*.27-(G.now-run.lastT)*30);x.globalAlpha=1}
 x.shadowBlur=0}
