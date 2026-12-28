// Pintu masuk: muat modul, siapkan sirkuit, lalu jalankan loop.
const fail=t=>{document.getElementById('load').textContent=t;document.getElementById('fade').classList.remove('on')};
let core;try{core=await import('./core.js')}catch(e){fail('Game ini butuh WebGL 2, dan browser ini tidak bisa menjalankannya. Coba Chrome, Edge, atau Firefox terbaru.');throw e}
const {clamp,G}=core;
try{
const world=await import('./world.js'),track=await import('./track.js'),post=await import('./post.js'),game=await import('./game.js'),ui=await import('./ui.js'),nyata=await import('./nyata.js'),bebas=await import('./bebas.js'),{SPECS}=await import('./cars.js'),S=await import('./sinema.js');
game.on.rekam=S.rekam;game.on.mulai=S.kosong;
/* mobil pilihan dulu supaya menu langsung lengkap, sisanya menyusul satu per satu */
if(game.save.car>=nyata.R0)await nyata.load(game.save.car).catch(()=>{});
game.idle(0);const resize=()=>{post.resize();ui.hudSize()};resize();addEventListener('resize',resize);
let last=0;
const tick=d=>{ui.input();const film=S.sin.aktif||S.foto.aktif,sp=!!game.run.split&&G.mode==='race'&&!film;if(sp!==!!post.gfx.split){post.gfx.split=sp;resize();post.cutCam()}
 if(S.foto.aktif)S.langkahFoto();else if(S.sin.aktif)S.putar(d);else if(!G.paused)game.step(d);if(sp&&G.paused)game.view1(d);post.render(game.P,game.body,d,sp||film?0:ui.getHurt(),game.noReflect);if(sp){game.view2(d);post.render(game.P2,game.P2.g,d,0,game.noReflect,1)}ui.hud(d)};
for(let i=0;i<3;i++)tick(1/60);
await new Promise(r=>setTimeout(r));ui.ready();
const rest=(async()=>{for(let i=nyata.R0;i<SPECS.length;i++)await nyata.load(i).catch(()=>{});ui.carsReady()})();
window.lintas={S,...bebas,...await import('./penyok.js'),...await import('./bagian.js'),SPECS,sfx:(await import('./audio.js')).sfx,...game,...nyata,rest,...world,...track,post,ui,tick,G,want:core.want,T:core.T,cam:core.cam,R:core.R};
const loop=t=>{if(window.__hold)return;requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(document.hidden)return;const dt=clamp(raw,.001,.05);tick(dt);post.autoScale(raw)};
requestAnimationFrame(t=>{last=t;loop(t)});
}catch(e){fail('Game gagal dimuat. Muat ulang halaman ini.');throw e}
