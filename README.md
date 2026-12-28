# Lintas Senja

Game balap mobil 3D yang jalan langsung di browser. Dibuat dengan three.js, tanpa gambar, model 3D, atau berkas audio dari luar: semua mobil, sirkuit, langit, cuaca, suara, dan musiknya dihasilkan dari kode.

![Drift di Teluk Senja](docs/teluk.jpg)

| | |
|---|---|
| ![Pesisir Fajar](docs/karang.jpg) | ![Pelabuhan Terik](docs/terik.jpg) |
| ![Punggung Badai](docs/badai.jpg) | ![Lingkar Malam](docs/malam.jpg) |

![Kawah Bara](docs/bara.jpg)

## Isi

- **6 sirkuit** dengan suasana berbeda: senja, fajar, siang, badai, malam, dan kawah gunung api.
- **Karier 12 acara**: balapan, kejar waktu, drift, gugur, dan duel penutup.
- **Balapan bebas** dan **lawan bayangan** putaran terbaikmu sendiri.
- **4 mobil** (Rana, Sriti, Banteng, Komodo) dengan warna, garis bodi, dan 4 jenis upgrade.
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

Tombol `1` sampai `=` mengganti teknik grafis. `H` menyembunyikan HUD.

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
| `js/cars.js` | Pembuat bodi, roda, dan cat mobil |
| `js/track.js` | Medan, jalan, pagar, tumbuhan, garis balap |
| `js/world.js` | Langit, laut, cuaca, dan 6 suasana |
| `js/reflect.js` | Pantulan lingkungan di bodi mobil |
| `js/craft.js` | Pembuat bentuk dasar |
| `js/fx.js` | Asap, percikan, bekas ban |
| `js/post.js` | Pasca-proses dan pengatur kualitas otomatis |
| `js/audio.js` | Suara mesin, efek, dan musik |
| `js/ui.js` | Menu, HUD, dan masukan |
| `js/core.js` | Util, noise, tekstur, dan uniform bersama |
| `js/main.js` | Titik mulai dan putaran utama |

## Kredit

Memakai [three.js](https://threejs.org) r170 (lisensi MIT, lihat `vendor/THREE-LICENSE.txt`) dan huruf Kanit dari Google Fonts.
