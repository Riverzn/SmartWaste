# SmartWaste — Design System (arah B "Kota Mini")

Tema: **lokasi nyata, terbaca sekilas, hidup**. Peta isometrik 3D InfinITS Park (Danau 8 ITS) jadi pusat aplikasi; tiap tempat sampah berdiri sebagai pilar yang tingginya = tingkat isi. Semua konten lain naik sebagai lembar (sheet) di atas peta.

Satu-satunya elemen "berani" adalah peta 3D. Selebihnya tenang: latar langit, teks aspal, warna status hanya untuk status.

## Warna

| Token | Hex | Peran |
|---|---|---|
| asphalt-900 | #1F2933 | Teks utama, navigasi aktif |
| asphalt-600 | #52606D | Teks sekunder (6,5:1 di putih) |
| asphalt-500 | #616E7C | Teks meta minimum (5,2:1) |
| asphalt-400 | #7B8794 | Border input/kontrol (3,7:1, lolos 3:1 UI) |
| asphalt-200 | #CBD2D9 | Garis pemisah dekoratif |
| sky-100 | #EAF3FB | Latar aplikasi |
| grass-500 | #2F9E5B | Isian non-teks: rumput peta, bar status aman |
| grass-600 | #26844B | Tombol primer, link (4,7:1) |
| grass-700 | #1E6B3D | Hover tombol primer, teks status aman di grass-50 |
| bin-400 | #F2B705 | Status waspada (selalu dengan teks aspal, 8,1:1) |
| bin-700 | #7A5A00 | Teks waspada di bin-100 (5,8:1) |
| brick-600 | #C9431C | Status perlu diangkut, tombol bahaya (4,9:1) |
| brick-700 | #A3361A | Teks perlu diangkut di brick-50 (6,0:1) |

Ambang status (proposal §5.1): **aman < 55%**, **waspada 55–79%**, **perlu diangkut ≥ 80%**. Status tidak pernah hanya warna: selalu ada label teks dan ikon bentuk berbeda (lingkaran / segitiga / belah ketupat).

## Tipografi

Plus Jakarta Sans Variable (satu keluarga). Skala 1,25 dari 16 px, angka memakai `tabular-nums`.

| Token | px | Peran | Berat |
|---|---|---|---|
| xs | 12 | caption, label pilar | 600 |
| sm | 14 | meta, nav | 500 |
| base | 16 | isi | 400/500 |
| md | 20 | judul bagian | 700 |
| lg | 24 | judul layar | 750 |
| xl | 30 | judul besar | 800 |
| 2xl | 40 | angka utama | 800 |

## Spasi, radius, bayangan

- Spasi kelipatan 8 (4 hanya untuk jarak ikon–teks): 8, 12, 16, 24, 32, 48, 64.
- Radius mengikuti hierarki: sheet 28, panel 16, kontrol 12, chip/pill penuh, thumbnail 8.
- Bayangan bertinta aspal: `sheet` (lembar di atas peta), `raise` (tombol mengambang), `float` (popover). Daftar tidak diberi bayangan; dipisah garis.

## Komponen dasar

Button (primary/secondary/ghost/danger; sm/md/lg; loading), IconButton, StatusPill, FillGauge (bar + angka), Sheet, Chip (pilihan), Field (label, hint, error), Skeleton, EmptyState, ErrorState, Toast, SegmentedTabs.

Semua kontrol: target sentuh ≥ 44 px, focus ring 3 px grass-600 dengan offset 2 px, hover menggelapkan satu langkah.

## Motion

- Pilar naik/turun ke nilai baru (600 ms, ease-out). Peta berayun pelan ±12°.
- Ping di pilar ≥ 80%.
- Lembar naik saat dibuka (350 ms).
- `prefers-reduced-motion`: peta diam, transisi jadi instan, tidak ada ping.
