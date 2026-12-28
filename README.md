# Lintas Senja

Game balap mobil 3D yang jalan langsung di browser. Dibuat dengan three.js, tanpa gambar, model 3D, atau berkas audio dari luar. Semua mobil, sirkuit, langit, cuaca, suara, dan musiknya dihasilkan dari kode.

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
- **4 mobil** (Rana, Sriti, Banteng, Komodo) dengan 4 jenis upgrade.
- **Modifikasi**: warna bebas, 8 corak, cat doff, krom, atau mutiara, warna pelek, ceper, kaca film, dan neon kolong.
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
| `js/mobil.js`, `js/nyata.js` | Tempat memasang mobil dari model 3D sendiri (kosong) |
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
