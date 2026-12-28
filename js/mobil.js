// Mobil dari model 3D dari luar: berkasnya di mobil/*.glb. Kosongkan ketiga daftar ini kalau hanya mau mobil bawaan.
/* ex: [x,y] knalpot, ez: ujung belakang; ch: kamera naik; gn: penguat warna untuk cat bertekstur; fb: mobil kode pengganti selama memuat */
export const MODEL=[
 {id:'ae86',nm:'AE86',ex:[[-.56,.24]],ez:2.05,fb:1},
 {id:'e36',nm:'E36',ex:[[-.50,.27]],ez:2.12,fb:1},
 {id:'patrol',nm:'Patrol',off:.8,gw:[1.35,-.45,1.75],ex:[[-.55,.42]],ez:2.0,fb:0,ch:.42},
 {id:'chal',nm:'Challenger',ex:[[.60,.27],[-.60,.27]],ez:2.38,fb:2},
 {id:'rwb',me:1,nm:'RWB',ex:[[.39,.19],[-.39,.19]],ez:2.33,fb:1},
 {id:'gtr',nm:'GT-R',ex:[[.66,.32],[-.66,.32]],ez:2.33,fb:3},
 {id:'f40',me:1,nm:'F40',ex:[[0,.26]],ez:2.12,fb:3},
 {id:'p1',me:1,gw:[.92,-.75,.7],nm:'P1',ex:[[0,.40]],ez:2.05,fb:3},
 {id:'furai',me:1,gw:[.85,-.7,.9],nm:'Furai',ex:[[.12,.42],[-.12,.42]],ez:2.1,fb:3},
 {id:'w14',me:1,nm:'W14',ex:[[0,.36]],ez:2.0,fb:3}];
/* dr = sudut dan daya tahan drift, en = [nada, warna suara] mesin */
export const ASLI=[
 {nm:'Toyota AE86',ds:'Ringan dan setia. Drift paling panjang di garasi.',v:67,a:15,g:25,n:1.3,dr:1.24,en:[1.12,1.05],st:[2,3,5],cc:'Raain86',url:'toyota-gt-apex-trueno-ae86-stock-jdm-552435085b5a4e20a0e89150c3c0f292'},
 {nm:'BMW M3 E36',ds:'Coupe rendah yang seimbang. Enak dibuang ke samping.',v:73,a:16.5,g:26,n:1.2,dr:1.12,en:[1.0,1.1],st:[3,3,5],cc:'Martin Trafas',url:'bmw-e36-m3-762b90efd3dc413cb61c3e3c8097b8ac'},
 {nm:'Nissan Patrol Y60',ds:'Tinggi, berat, dan salah tempat. Menang pakai ini baru jago.',v:63,a:14.5,g:21.5,n:1.1,dr:1.0,en:[.62,.7],st:[1,3,1],cc:'Ruletă',url:'nissan-patrol-y60-2443ad8459e144edb02b063510b1a6be'},
 {nm:'Dodge Challenger',ds:'V8 yang buas. Buntutnya ringan, tenaganya tidak.',v:82,a:20,g:23.5,n:1.1,dr:1.14,en:[.68,.9],st:[4,5,2],cc:'SDC PERFORMANCE',url:'free-dodge-challenger-srt-38a1fd572beb433fa2d26d8c1070c8fa'},
 {nm:'Porsche 911 RWB',ds:'Lebar, rendah, dan mencengkeram kuat.',v:79,a:18.5,g:27.5,n:1.1,dr:1.0,en:[1.05,1.2],st:[4,4,4],cc:'autoNgraphic',url:'porsche-911-rauh-welt-free-0e1f5e1c0ddc4c3f88b8484461146a79'},
 {nm:'Nissan GT-R R35',ds:'Tarikan awalnya brutal, jejaknya lurus.',v:81,a:21,g:27.5,n:1.15,dr:.92,en:[.9,1.15],st:[4,5,4],cc:'Black Snow',url:'nissan-skyline-gtr-r35-7b142ea3376e4811a326256c59bbc7a2'},
 {nm:'Ferrari F40',ds:'Klasik tanpa ampun. Kencang di atas, galak di tikungan.',v:85,a:19,g:26.5,n:1.2,dr:1.06,en:[1.2,1.25],st:[5,4,3],cc:'Black Snow',url:'ferrari-f40-52a66c41cfcd4f999fb1b1c49bf24d70'},
 {nm:'McLaren P1',ds:'Hypercar hibrida. Hampir tanpa kelemahan.',v:87,a:21.5,g:28.5,n:1.35,dr:.95,en:[1.08,1.2],st:[5,5,4],cc:'vecarz',url:'mclaren-p1-wwwvecarzcom-adae2edc721e4ce7b31c1d06a581e30a'},
 {nm:'Mazda Furai',ds:'Prototipe balap. Menempel di aspal, menjerit di putaran atas.',v:86,a:20,g:30.5,n:1.15,dr:.86,en:[1.5,1.35],st:[5,4,5],cc:'kevin (ケビン)',url:'2008-mazda-furai-6d19395599fd490eab73ae28d30663b2'},
 {nm:'Mercedes W14',ds:'Formula 1. Yang lain cuma kelihatan di spion.',v:93,a:24.5,g:34,n:1.1,dr:.72,en:[1.85,1.45],st:[5,5,5],cc:'3dblenderlol',url:'mercedes-f1-w14-free-26fda66f3e8a48d5a636056f8a64e299'}];
/* kotak bagian yang bisa lepas, urutannya sama; lihat bagian.js */
const X=9;export const BAGIAN=[
 [[0,X,-1,.52,-X,-1.50],[0,X,-1,.50,1.55,X],[0,.68,.62,X,-1.72,-.80,.2],null,[.80,X,.76,1.05,-.62,-.28]],
 [[0,X,-1,.44,-X,-1.74],[0,X,-1,.50,1.74,X],[0,.66,.62,X,-1.95,-.92,.16],[0,X,.90,X,2.08,X],[.77,X,.84,1.05,-.62,-.26]],
 [[0,X,-1,.72,-X,-1.62],[0,X,-1,.60,1.62,X],[0,.70,1.09,X,-1.80,-.66,.10],[0,X,.72,1.6,2.05,X],[.84,X,1.12,1.42,-.45,-.20]],
 [[0,X,-1,.56,-X,-1.92],[0,X,-1,.55,1.92,X],[0,.74,.76,X,-2.22,-1.04,.16],[0,X,1.0,X,2.32,X],[.84,X,.93,1.12,-.74,-.50]],
 [[0,X,-1,.50,-X,-1.64],[0,X,-1,.46,1.66,X],[0,.47,.66,X,-1.95,-.78,.11],[0,X,.95,X,1.72,X],[.80,X,.82,1.02,-.52,-.26]],
 [[0,X,-1,.56,-X,-1.78],[0,X,-1,.50,1.82,X],[0,.62,.68,X,-1.95,-.98,.19],[0,X,1.03,X,1.86,X],[.85,X,.90,1.1,-.50,-.20]],
 [[0,X,-1,.42,-X,-1.64],[0,X,-1,.42,1.62,X],[0,.74,.48,X,-1.95,-1.10,.28],[0,X,.90,X,1.60,X],[.87,X,.71,.94,-.78,-.48]],
 [[0,X,-1,.40,-X,-1.76],[0,X,-1,.50,1.72,X],[0,.50,.36,X,-2.0,-1.38,.4],null,[.80,X,.72,.94,-.88,-.52]],
 [[0,X,-1,.32,-X,-1.72],[0,X,-1,.40,1.76,X],null,[0,X,.66,X,1.86,X],null],
 [[0,X,-1,X,-X,-2.02],null,null,[0,X,.44,X,1.70,X],null]];
/* mobil dinas polisi: biasa, berat, cepat */
export const DINAS={biasa:[7,9],berat:6,cepat:11},TINGGI={6:1.80,7:1.43,9:1.37,11:1.15};
