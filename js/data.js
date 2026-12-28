// Isi permainan: mobil, warna, upgrade, kesulitan, dan acara karier. Setel keseimbangan dari sini.
import {ASLI} from './mobil.js';
export const CARS=[
 {nm:'Rana',ds:'Hatchback reli. Lincah dan mudah ditaklukkan.',cost:0,v:66,a:14.5,g:24.5,n:1,st:[2,3,4]},
 {nm:'Sriti',ds:'Coupe ringan yang paling jago drift.',cost:3200,v:71,a:15.5,g:25.5,n:1.15,st:[3,3,5]},
 {nm:'Banteng',ds:'Otot mentah. Kencang di jalan lurus, berat di tikungan.',cost:6500,v:78,a:18,g:24,n:1.1,st:[4,5,2]},
 {nm:'Komodo',ds:'Hypercar. Cepat di mana saja, asal kamu berani.',cost:14000,v:84,a:19.5,g:27.5,n:1.2,st:[5,5,5]}];
if(ASLI.length)CARS.push(...ASLI);
export const PAINTS=[['Koral','#e8432a','#fff4e4'],['Gading','#ece6da','#c81f18'],['Toska','#0f7f80','#f6d9a8'],['Kunyit','#f2ab1d','#1b1d20'],['Arang','#23262b','#ff5b3a'],['Laut','#1c4f9c','#ece6da'],['Pandan','#3f8f3c','#f2e9c8'],['Merah putih','#d31b1b','#ffffff']];
export const STRIPES=['Polos','Garis tengah','Garis samping'],STRIPES2=[...STRIPES,'Dua warna','Api','Kotak pudar','Kilat','Kamuflase'];
/* modif: hanya tampilan */
export const FINISH=['Kilap','Doff','Krom','Mutiara'],TINGGI=['Standar','Ceper','Rebah'],LOW=[0,.045,.085],FILM=[['Bening',null],['Gelap','#020303',.6],['Hitam','#010101',1],['Biru','#04233f',.8],['Merah','#3a0408',.8],['Emas','#4a3206',.8]],NEON=[['Mati',''],['Biru','#1866ff'],['Ungu','#a020ff'],['Merah','#ff1a22'],['Hijau','#18ff62'],['Putih','#dfe8ff'],['Kuning','#ffb010']],RIMC=[['Asli',''],['Perak','#c9ced2'],['Hitam','#0c0d0f'],['Perunggu','#8a5a2a'],['Emas','#d9a33a'],['Merah','#c21a16'],['Putih','#f2f2ee'],['Biru','#1c55c8']];
export const COST=[600,1300,2600,4600];
export const UPG={
 eng:{nm:'Mesin',ds:'kecepatan puncak',v:[0,.02,.04,.062,.085],f:v=>'+'+Math.round(v*100)+'%'},
 acc:{nm:'Girboks',ds:'akselerasi',v:[0,.05,.1,.16,.22],f:v=>'+'+Math.round(v*100)+'%'},
 grp:{nm:'Ban',ds:'cengkeraman',v:[0,.03,.06,.095,.13],f:v=>'+'+(v*100).toFixed(v*100%1?1:0).replace('.',',')+'%'},
 nit:{nm:'Nitro',ds:'isi tabung',v:[0,.15,.3,.5,.75],f:v=>'+'+Math.round(v*100)+'%'}};
export const DIFF=[{nm:'Santai',ai:.90,as:.8,hug:.75,edge:1.5,cr:.8},{nm:'Normal',ai:1,as:.48,hug:.55,edge:1.1,cr:1},{nm:'Veteran',ai:1.045,as:.1,hug:.2,edge:.25,cr:1.4}];
export const NAMES=['Bima','Sekar','Raka','Dewi','Togar','Made','Ucok','Laras','Jaka'];
/* tipe: balap, waktu, drift, gugur, duel. lv = kemampuan lawan 0..1 */
export const EVENTS=[
 {t:0,ty:'balap',laps:2,lv:.10,nm:'Balapan pertama',ds:'Tujuh lawan, dua putaran. Finis tiga besar untuk lanjut.'},
 {t:1,ty:'waktu',laps:1,nm:'Lawan jam',ds:'Satu putaran sendirian. Kejar waktunya.',par:[88,77,70]},
 {t:1,ty:'balap',laps:2,lv:.24,nm:'Piala Fajar',ds:'Jalannya sempit di antara karang. Jangan mencium pagar.'},
 {t:2,ty:'drift',laps:1,nm:'Panggung drift',ds:'Kumpulkan poin drift dalam satu putaran.',par:[1200,2500,4500]},
 {t:2,ty:'balap',laps:2,lv:.38,nm:'Terik pelabuhan',ds:'Lurusnya panjang. Simpan nitro dan cari sedotan angin.'},
 {t:3,ty:'gugur',laps:3,lv:.38,nm:'Gugur di badai',ds:'Setelah 36 detik, posisi terakhir tersingkir tiap 20 detik. Jalannya licin.'},
 {t:3,ty:'balap',laps:2,lv:.54,nm:'Punggung badai',ds:'Genangan di mana-mana. Rem lebih awal.'},
 {t:4,ty:'waktu',laps:1,nm:'Kilat malam',ds:'Hanya kamu, lampu jalan, dan waktu.',par:[82,73,67]},
 {t:4,ty:'balap',laps:2,lv:.68,nm:'Lingkar malam',ds:'Lawannya mulai serius. Upgrade dulu di garasi.'},
 {t:5,ty:'drift',laps:1,nm:'Tarian bara',ds:'Drift di bibir kawah.',par:[3000,6000,10000]},
 {t:5,ty:'gugur',laps:3,lv:.74,nm:'Bertahan di kawah',ds:'Yang terakhir selalu tersingkir. Jadilah yang tersisa.'},
 {t:5,ty:'duel',laps:2,lv:.90,nm:'Duel Sang Bara',ds:'Satu lawan satu melawan juara bertahan dan Komodonya.'}];
export const TYPE={balap:'Balapan',waktu:'Kejar waktu',drift:'Drift',gugur:'Gugur',duel:'Duel',bebas:'Balapan bebas',hantu:'Lawan bayangan'};
export const PRIZE=[1500,1050,750,480,360,270,210,150];
export const TUT=t=>[
 {tx:t?'Gas jalan sendiri. Geser jari di kiri layar untuk menyetir':'Tahan W atau panah atas untuk gas, A dan D untuk menyetir',ok:g=>g.steered>1.1},
 {tx:t?'Panah merah di aspal artinya rem. Di tikungan, tahan tombol Drift sambil menyetir':'Panah merah di aspal artinya rem (S). Di tikungan, tahan Spasi sambil menyetir untuk drift',ok:g=>g.drifted>.8},
 {tx:t?'Drift mengisi nitro. Tekan Nitro di jalan lurus':'Drift mengisi nitro. Tekan Shift di jalan lurus',ok:g=>g.nitroed>.5}];
