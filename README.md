# Lintas Senja

Game balap mobil 3D yang jalan langsung di browser. Dibuat dengan three.js. Sirkuit, langit, cuaca, suara, musik, dan empat mobil bawaannya dihasilkan dari kode. Sepuluh mobil lain memakai model 3D dari Sketchfab, lihat [Kredit](#kredit).

Proyek penggemar untuk uji coba, tidak berafiliasi dengan merek mobil mana pun.

![Drift di Teluk Senja](docs/teluk.jpg)

| | |
|---|---|
| ![Pesisir Fajar](docs/karang.jpg) | ![Pelabuhan Terik](docs/terik.jpg) |
| ![Punggung Badai](docs/badai.jpg) | ![Lingkar Malam](docs/malam.jpg) |

![Kawah Bara](docs/bara.jpg)

| | |
|---|---|
| ![Kejar polisi](docs/polisi.jpg) | ![Main berdua](docs/berdua.jpg) |
| ![Hancur-hancuran](docs/arena.jpg) | ![Modifikasi mobil](docs/modif.jpg) |

## Isi

- **6 sirkuit** dengan suasana berbeda: senja, fajar, siang, badai, malam, dan kawah gunung api.
- **Karier 12 acara**: balapan, kejar waktu, drift, gugur, dan duel penutup.
- **Balapan bebas** dan **lawan bayangan** putaran terbaikmu sendiri.
- **Mode seru**:
  - **Kejar polisi**: kabur di pulau besar, pengejaran naik sampai level 5 dan ada blokade.
  - **Main berdua**: layar dibagi dua, balapan atau hancur-hancuran.
  - **Hancur-hancuran**: 8 mobil di arena, yang terakhir jalan menang.
  - **Jelajah pulau**: enam sirkuit tersambung jalan raya, ada lalu lintas dan 60 koin.
- **14 mobil**: Rana, Sriti, Banteng, Komodo, ditambah 10 mobil dari model 3D. Semuanya punya 4 jenis upgrade.
- **Modifikasi**: warna bebas, 8 corak, cat doff, krom, atau mutiara, model dan warna pelek, ceper, kaca film, dan neon kolong.
- **Kerusakan**: bodi penyok dan baret, kaca retak, lampu mati, serta bumper, kap, sayap, dan spion yang bisa lepas.
- **Replay dan mode foto**, termasuk tabrakan terparah dalam gerak lambat.
- **Suara mesin** dihitung dari letupan tiap silinder, berbeda untuk tiap mobil.
- **Drift yang mengisi nitro**, sedotan angin di belakang lawan, dan panah panduan rem di aspal.
- **Latihan** di balapan pertama dan tiga tingkat kesulitan.
- **12 teknik grafis** yang bisa dinyalakan dan dimatikan sambil balapan.

## Kontrol

| Aksi | Keyboard | Gamepad | Sentuh |
|---|---|---|---|
| Gas | W / panah atas | RT | Otomatis |
| Rem, mundur | S / panah bawah | LT | Tombol Rem |
| Menyetir | A D / panah | Stik kiri | Geser jari di kiri layar |
| Drift | Spasi | A | Tombol Drift |
| Nitro | Shift | X | Tombol Nitro |
| Ganti kamera | C | Y | |
| Lihat belakang | X | B | |
| Kembali ke lintasan | R | LB | |
| Jeda | P / Esc | Start | Tombol Jeda |
| Mode foto | F | | Lewat menu jeda |

Tombol `1` sampai `=` mengganti teknik grafis. `H` menyembunyikan HUD.

Saat main berdua, pemain 1 memakai WASD, Spasi, dan Shift kiri. Pemain 2 memakai panah, titik (`.`) untuk drift, dan garis miring (`/`) untuk nitro. Dengan satu gamepad, gamepad itu dipakai pemain 2.

## Menjalankan sendiri

Tidak perlu build. Karena memakai modul JavaScript, bukanya lewat server lokal, bukan klik dua kali:

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000.

## Struktur

| Berkas | Isi |
|---|---|
| `js/data.js` | Mobil, upgrade, kesulitan, acara karier. Mulai dari sini untuk menyetel permainan |
| `js/layout.js` | Bentuk 6 sirkuit |
| `js/game.js` | Fisika mobil, lawan, tabrakan, aturan lomba |
| `js/bebas.js` | Mengemudi bebas, polisi, lalu lintas, arena, dan jelajah pulau |
| `js/cars.js` | Pembuat bodi, roda, dan cat mobil |
| `js/kulit.js` | Shader corak, jenis cat, kaca film, dan neon |
| `js/penyok.js` | Penyok, baret, dan kaca retak |
| `js/bagian.js` | Bagian mobil yang bisa lepas |
| `js/sinema.js` | Replay dan mode foto |
| `js/mobil.js` | Daftar mobil dari model 3D. Kosongkan `MODEL`, `ASLI`, dan `BAGIAN` kalau hanya mau mobil bawaan |
| `js/nyata.js` | Pemuat mobil dari `mobil/*.glb` |
| `mobil/` | Model yang sudah diolah: 3 tingkat detail, roda terpisah, satu atlas tekstur |
| `js/track.js` | Medan, jalan, pagar, tumbuhan, garis balap |
| `js/world.js` | Langit, laut, cuaca, dan 6 suasana |
| `js/reflect.js` | Pantulan lingkungan di bodi mobil |
| `js/craft.js` | Pembuat bentuk dasar |
| `js/fx.js` | Asap, percikan, bekas ban |
| `js/post.js` | Pasca-proses dan pengatur kualitas otomatis |
| `js/audio.js` | Efek suara dan musik |
| `js/mesin.js` | Suara mesin |
| `js/ui.js` | Menu, HUD, dan masukan |
| `js/core.js` | Util, noise, tekstur, dan uniform bersama |
| `js/main.js` | Titik mulai dan putaran utama |

## Kredit

Memakai [three.js](https://threejs.org) r170 (lisensi MIT, lihat `vendor/THREE-LICENSE.txt`) dan huruf Kanit dari Google Fonts.

Model mobil di folder `mobil/` berlisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) dan sudah diubah: poligonnya disederhanakan, rodanya dipisah, teksturnya digabung, dan bagian yang tak terlihat dibuang.

| Model | Pembuat |
|---|---|
| [Toyota GT Apex Trueno (AE86) Stock JDM](https://sketchfab.com/3d-models/toyota-gt-apex-trueno-ae86-stock-jdm-552435085b5a4e20a0e89150c3c0f292) | [Raain86](https://sketchfab.com/Raain86) |
| [BMW E36 M3](https://sketchfab.com/3d-models/bmw-e36-m3-762b90efd3dc413cb61c3e3c8097b8ac) | [Martin Trafas](https://sketchfab.com/Bexxie) |
| [Nissan Patrol Y60](https://sketchfab.com/3d-models/nissan-patrol-y60-2443ad8459e144edb02b063510b1a6be) | [Ruletă](https://sketchfab.com/romanian_guy_0069) |
| [Dodge Challenger SRT](https://sketchfab.com/3d-models/free-dodge-challenger-srt-38a1fd572beb433fa2d26d8c1070c8fa) | [SDC PERFORMANCE](https://sketchfab.com/Lambo_SC04) |
| [Porsche 911 RAUH-Welt](https://sketchfab.com/3d-models/porsche-911-rauh-welt-free-0e1f5e1c0ddc4c3f88b8484461146a79) | [autoNgraphic](https://sketchfab.com/autoNgraphic) |
| [Nissan Skyline GTR R35](https://sketchfab.com/3d-models/nissan-skyline-gtr-r35-7b142ea3376e4811a326256c59bbc7a2) | [Black Snow](https://sketchfab.com/BlackSnow02) |
| [Ferrari F40](https://sketchfab.com/3d-models/ferrari-f40-52a66c41cfcd4f999fb1b1c49bf24d70) | [Black Snow](https://sketchfab.com/BlackSnow02) |
| [McLaren P1](https://sketchfab.com/3d-models/mclaren-p1-wwwvecarzcom-adae2edc721e4ce7b31c1d06a581e30a) | [vecarz](https://sketchfab.com/heynic) |
| [2008 Mazda Furai](https://sketchfab.com/3d-models/2008-mazda-furai-6d19395599fd490eab73ae28d30663b2) | [kevin (ケビン)](https://sketchfab.com/sohyalebret) |
| [Mercedes F1 W14](https://sketchfab.com/3d-models/mercedes-f1-w14-free-26fda66f3e8a48d5a636056f8a64e299) | [3dblenderlol](https://sketchfab.com/3dblenderlol) |

Nama dan bentuk mobil adalah milik masing-masing produsennya.
