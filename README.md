# SmartWaste InfinITS Park

Prototipe aplikasi web untuk memantau tingkat isi tempat sampah secara real-time di **InfinITS Park (Danau 8 ITS)**, taman danau berbentuk angka 8 di depan Tower 2 ITS. Dibuat untuk Final Project mata kuliah Smart City (Kelompok 11), pilar **Smart Environment**.

Setiap tempat sampah dipasangi sensor ultrasonik di tutupnya. ESP32 menghitung persentase isi, lalu modul LoRa RFM95W mengirimnya lewat **LoRaWAN** ke gateway (rencana di atap Tower 2), diteruskan network server (misalnya The Things Network atau ChirpStack) ke ThingsBoard. Aplikasi ini menampilkan data tersebut kepada tiga kelompok pengguna: warga, petugas kebersihan, dan pengelola.

> Semua data di repo ini adalah **simulasi**. Aplikasi belum tersambung ke ThingsBoard atau perangkat asli.

Demo: https://riverzn.github.io/SmartWaste/

## Tim (Kelompok 11)

| Nama | NRP |
| --- | --- |
| Kanafira Vanesha Putri | 5027241010 |
| Adiwidya Budi Pratama | 5027241012 |
| S. Farhan Baig | 5027241097 |

Departemen Teknologi Informasi, Institut Teknologi Sepuluh Nopember (ITS). Konsep SmartWaste mengacu pada proposal Kelompok 34.

## Fitur

### Warga
- **Peta 3D InfinITS Park.** Danau angka 8 dengan jogging track, amfiteater, plaza papan infinITS Park, dermaga sains, fitness outdoor, playground, dan koleksi batu alam. Tiap tempat sampah tampil sebagai pilar yang tingginya sesuai tingkat isi. Peta bisa diputar dan di-zoom, dan ada mode **Denah** (tampak atas).
- **Tiga titik uji coba:** Plaza InfinITS (tenggara), Fitness Outdoor (timur), dan Jogging Track Utara (dekat Bendungan 8). Bank Sampah InfinITS ada di belakang amfiteater, sisi barat danau.
- **Detail tempat sampah:** persentase isi, jarak sensor ke permukaan sampah, baterai, status sensor, dan grafik 24 jam.
- **Lapor masalah:** foto, lokasi, kategori, dan keterangan, lalu status laporan bisa dipantau sampai selesai.
- **Setoran dan poin:** catat setoran sampah terpilah, dapat kode setoran, poin masuk setelah diverifikasi petugas bank sampah.
- **Edukasi memilah:** panduan 4 golongan sampah (organik, anorganik, B3, residu) dan kuis singkat.
- **Notifikasi:** tempat sampah hampir penuh, perubahan status laporan, dan poin masuk.

### Petugas kebersihan
- **Daftar prioritas angkut,** diurutkan otomatis dari isi tertinggi. Tempat sampah masuk daftar saat isinya ≥ 80%.
- Tombol **Sudah diangkut** yang langsung memperbarui isi di peta.
- Kelola **laporan warga** (baru, ditangani, selesai) dan **verifikasi setoran**.

### Pengelola / DLH
- Ringkasan kondisi: rata-rata isi, jumlah yang perlu diangkut, laporan terbuka, perangkat aktif, dan waktu tangani laporan.
- Daftar peringatan, grafik riwayat 24 jam semua sensor, kesehatan perangkat (baterai, sinyal, terakhir kirim), dan tabel laporan.
- Ekspor data 24 jam ke CSV.

### Ambang status

| Status | Isi | Tampilan |
| --- | --- | --- |
| Aman | < 55% | Hijau, ikon lingkaran |
| Waspada | 55–79% | Kuning, ikon segitiga |
| Perlu diangkut | ≥ 80% | Merah, ikon belah ketupat |

Status tidak hanya dibedakan lewat warna. Setiap status juga punya label teks dan bentuk ikon sendiri, supaya tetap terbaca oleh pengguna buta warna.

## Teknologi

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS 3](https://tailwindcss.com) dengan token desain sendiri (lihat [`DESIGN.md`](DESIGN.md))
- [Three.js](https://threejs.org) untuk peta 3D isometrik
- [React Router](https://reactrouter.com) (hash router, jadi aman untuk hosting statis)
- [Lucide](https://lucide.dev) untuk ikon, Plus Jakarta Sans untuk font

## Menjalankan di komputer sendiri

**Prasyarat:** Node.js **20.19+** atau **22.12+**. Cek dengan `node -v`.

```bash
git clone https://github.com/Riverzn/SmartWaste.git
cd SmartWaste
npm install
npm run dev
```

Buka `http://localhost:5173`. Untuk mencoba dari HP di jaringan Wi-Fi yang sama, jalankan `npm run dev -- --host`, lalu buka alamat **Network** yang muncul di terminal.

### Build produksi

```bash
npm run build     # hasil di folder dist/
npm run preview   # mencoba hasil build di http://localhost:4173
```

## Deploy ke GitHub Pages

Proyek ini memakai `base: './'` dan hash router, jadi folder `dist/` bisa langsung di-hosting di subfolder mana pun.

1. Buat file `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy
   on:
     push:
       branches: [main]
   permissions:
     contents: read
     pages: write
     id-token: write
   jobs:
     deploy:
       runs-on: ubuntu-latest
       environment:
         name: github-pages
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 22
             cache: npm
         - run: npm ci
         - run: npm run build
         - uses: actions/upload-pages-artifact@v3
           with:
             path: dist
         - uses: actions/deploy-pages@v4
   ```

2. Di GitHub, buka **Settings → Pages**, lalu pilih **Source: GitHub Actions**.
3. Push ke branch `main`. Aplikasi akan tersedia di `https://<username>.github.io/<nama-repo>/`.

## Cara mencoba

1. Pilih peran **Warga**, **Petugas kebersihan**, atau **Pengelola / DLH**, lalu masuk dengan akun demo khusus peran tersebut:

   | Peran | Nama pengguna | Kata sandi |
   | --- | --- | --- |
   | Warga | `warga` | `warga123` |
   | Petugas kebersihan | `petugas` | `petugas123` |
   | Pengelola / DLH | `pengelola` | `pengelola123` |

   Sesi disimpan di browser. Rute untuk peran lain akan menolak sesi aktif; pilih **Keluar** sebelum masuk dengan akun berbeda. Login ini hanya simulasi prototipe, bukan autentikasi untuk produksi.
2. Di peta, ketuk pilar atau label persen untuk melihat detail. Geser untuk memutar, lalu pakai tombol **3D / Denah** dan zoom di pojok kanan bawah.
3. Di menu **Saya → Mode demo** ada dua tombol:
   - **Data sensor bergerak:** isi tempat sampah naik pelan-pelan, seperti pembacaan nyata.
   - **Simulasikan koneksi putus:** menampilkan state error dan gagal kirim.
4. Alur lengkap yang bisa dicoba:
   - Warga melapor, lalu petugas mengubah laporannya jadi **Ditangani → Selesai**. Notifikasi muncul di sisi warga.
   - Warga mencatat setoran, lalu petugas memverifikasinya di tab **Setoran**. Poin warga bertambah.
   - Isi tempat sampah melewati 80%, lalu tempat sampah itu masuk prioritas petugas. Setelah **Sudah diangkut**, pilar di peta turun.

Data disimpan di memori browser, jadi akan kembali ke awal setiap kali halaman dimuat ulang.

## Video demo (Remotion)

Video demonstrasi final project ada di folder `video/` (Remotion). Narasi, subtitle, dan file SRT berasal dari satu sumber, `video/src/timing.mjs`.

```bash
cd video
npm install
npx remotion studio                                   # pratinjau
npx remotion render SmartWaste out/SmartWaste_FP_Kelompok11.mp4
node scripts/export-text.mjs                          # SRT + naskah narasi
```

Kalau suara AI diganti rekaman sendiri, taruh file `.mp3` dengan nama yang sama di `video/public/vo/` (misalnya `pembuka_00.mp3`), lalu jalankan `node scripts/measure-vo.mjs` dari folder `video` supaya durasi dan timeline ikut menyesuaikan. Setelah itu render ulang dan jalankan `export-text.mjs`.

## Struktur folder

```
src/
├── App.jsx                 # routing semua halaman
├── main.jsx
├── index.css
├── components/
│   ├── IsoMap.jsx          # peta 3D InfinITS Park / Danau 8 (Three.js)
│   ├── Chart.jsx           # grafik garis dan sparkline (SVG)
│   ├── Shared.jsx          # header, tombol notifikasi, badge simulasi
│   ├── Toast.jsx
│   └── ui/index.jsx        # komponen dasar: Button, StatusPill, FillGauge, dll.
├── data/
│   ├── seed.js             # data dummy: sensor, laporan, setoran, edukasi
│   └── store.jsx           # state global + simulasi pembacaan sensor
├── layouts/                # layout warga dan petugas
├── lib/status.js           # ambang status dan format angka/waktu
└── pages/
    ├── Masuk.jsx
    ├── warga/              # Peta, Lapor, Poin, CatatSetoran, Edukasi, Saya, Notifikasi
    ├── petugas/            # Prioritas, LaporanMasuk, VerifikasiSetoran
    └── pengelola/          # Dasbor
```

## Menyambungkan ke data asli

Semua data berasal dari `src/data/seed.js` dan `src/data/store.jsx`. Untuk memakai data sensor asli dari ThingsBoard:

1. Ganti interval simulasi di `store.jsx` dengan pemanggilan REST API ThingsBoard (endpoint telemetri perangkat) atau koneksi WebSocket.
2. Petakan telemetri `fill` (persen), `battery`, dan `rssi` ke objek sensor dengan bentuk yang sama seperti di `seed.js`.
3. Posisi tiap tempat sampah di peta diatur lewat field `pos: [x, z]` di `seed.js`. Sumbu x menghadap ke timur, z ke selatan.

## Aksesibilitas

- Kontras teks memenuhi WCAG AA.
- Semua kontrol bisa dipakai dengan keyboard dan punya focus ring yang terlihat.
- Target sentuh minimal 44 px.
- Animasi dimatikan saat `prefers-reduced-motion` aktif. Peta tetap tampil, tapi diam.
- Kalau WebGL tidak tersedia, peta otomatis diganti tampilan batang sederhana.

## Lisensi

Dibuat untuk keperluan akademik, mata kuliah Smart City, Institut Teknologi Sepuluh Nopember.
