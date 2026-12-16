// Naskah narasi + timing. Satu sumber untuk adegan, subtitle tertanam, dan file SRT.
// Durasi tiap kalimat dihitung dari jumlah kata (~2,2 kata/detik, tempo dubbing santai).
// Setelah rekaman suara masuk, cukup ganti `at`/durasi di sini dan semuanya ikut bergeser.

import { VO } from './vo-durations.mjs';

export const FPS = 30;
const WPS = 2.2;

export const CHAPTERS = [
  {
    id: 'pembuka', label: 'Pembuka', lead: 1.6, tail: 1.6,
    lines: [
      { t: 'Pernah melihat tempat sampah yang sudah meluap, tapi belum juga diangkut?' },
      { t: 'Di taman kampus yang ramai, hal kecil ini cepat terlihat dan cepat mengganggu.' },
      { t: 'Bagaimana kalau tempat sampah bisa memberi kabar sendiri saat mulai penuh?', gap: 0.9 },
      { t: 'Inilah SmartWaste, sistem pemantauan kepenuhan tempat sampah dan pelaporan masyarakat berbasis Internet of Things.' },
      { t: 'Kami Kelompok 11, Final Project Smart City ITS.' },
    ],
  },
  {
    id: 'masalah', label: 'Masalah', lead: 0.8, tail: 1.4,
    lines: [
      { t: 'Ada tiga masalah yang ingin kami selesaikan.' },
      { t: 'Pertama, kondisi tempat sampah masih dicek secara manual, sehingga informasinya sering terlambat.' },
      { t: 'Kedua, pengangkutan mengikuti jadwal tetap. Tempat sampah yang masih kosong ikut didatangi, yang sudah penuh justru menunggu.' },
      { t: 'Ketiga, masyarakat belum punya cara mudah untuk melapor dan ikut memilah sampah.' },
      { t: 'SmartWaste menjawab ketiganya dalam satu sistem yang terhubung.' },
    ],
  },
  {
    id: 'lokasi', label: 'Rencana penempatan', lead: 1.0, tail: 2.0,
    lines: [
      { t: 'Sebagai rencana penempatan simulasi, kami memilih InfinITS Park, atau Danau 8 ITS.' },
      { t: 'Taman ini ramai dipakai untuk jogging, berolahraga, dan bersantai, sehingga sampahnya bertambah setiap hari.' },
      { t: 'Tiga tempat sampah pintar direncanakan di Plaza InfinITS, area Fitness Outdoor, dan Jogging Track Utara.' },
      { t: 'Bank sampah ditempatkan di belakang amfiteater, di sisi barat danau.' },
      { t: 'Satu gateway LoRaWAN direncanakan di atap Tower 2 ITS untuk menerima data dari ketiga tempat sampah.' },
    ],
  },
  {
    // `at` diselaraskan dengan animasi alat 3D (dimulai pada detik 1,0 bab ini).
    id: 'alat', label: 'Alat di tutup tempat sampah', lead: 1.2, tail: 0.6, min: 68.4,
    lines: [
      { t: 'Mari lihat alatnya. Satu unit sensor dipasang di tutup setiap tempat sampah, tanpa mengubah tempat sampahnya.', at: 1.2 },
      { t: 'Kita buka bagian dalamnya satu per satu.', at: 11.8 },
      { t: 'Casing tahan air melindungi rangkaian dari hujan. Dayanya berasal dari dua baterai 18650 yang disusun seri, lengkap dengan modul pengisi daya.', at: 18.4 },
      { t: 'Buck converter menurunkan tegangan menjadi lima volt untuk ESP32 DevKit V1, otak yang membaca sensor.', at: 28.6 },
      { t: 'Sensor ultrasonik A02YYUW yang tahan air menghadap ke permukaan sampah.', at: 36.2 },
      { t: 'Datanya dikirim oleh modul LoRa RFM95W lewat antena di atas casing. LoRaWAN hemat daya dan menjangkau jauh, jadi tidak bergantung pada Wi-Fi.', at: 43.2 },
      { t: 'Sensor memancarkan gelombang suara dan mengukur waktu pantulnya. Saat kosong, jaraknya sekitar enam puluh sentimeter. Saat penuh, sekitar sepuluh sentimeter.', at: 53.4 },
      { t: 'Dari jarak itu, ESP32 menghitung persentase kepenuhan, lalu mengirimkannya lewat LoRa.', at: 63.9 },
    ],
  },
  {
    id: 'arsitektur', label: 'Arsitektur sistem', lead: 0.8, tail: 1.6,
    lines: [
      { t: 'Data dari alat mengalir melalui empat lapisan.' },
      { t: 'Lapisan perangkat membaca kepenuhan tempat sampah.' },
      { t: 'Lapisan jaringan memakai LoRaWAN. Data dikirim lewat radio ke gateway, lalu network server meneruskannya ke platform, misalnya setiap lima menit.' },
      { t: 'Lapisan platform, ThingsBoard, menyimpan telemetri dan memeriksa ambang batas melalui rule chain.' },
      { t: 'Terakhir, lapisan aplikasi menampilkan informasi kepada warga, petugas kebersihan, dan pengelola.' },
    ],
  },
  {
    id: 'warga', label: 'Aplikasi untuk warga', lead: 0.8, tail: 1.6,
    lines: [
      { t: 'Sekarang kita lihat aplikasinya. SmartWaste adalah Progressive Web App yang dibuka dari browser ponsel.' },      // 0
      { t: 'Pengguna masuk sebagai warga.' },                                                                                // 1
      { t: 'Halaman utama langsung menampilkan peta 3D InfinITS Park dan ringkasan kondisi: satu dari tiga tempat sampah perlu diangkut.' }, // 2
      { t: 'Setiap tempat sampah tampil sebagai pilar. Semakin tinggi pilarnya, semakin penuh isinya.' },                  // 3
      { t: 'Statusnya dibedakan dengan warna, bentuk ikon, dan label: aman, waspada, dan perlu diangkut.' },              // 4
      { t: 'Saat Plaza InfinITS dipilih, peta terbang ke lokasinya dan detailnya muncul.' },                               // 5
      { t: 'Ada persentase isi, waktu pembaruan, status sensor, baterai, jarak ke sampah, dan grafik dua puluh empat jam.' }, // 6
      { t: 'Ada masalah di lapangan? Warga cukup membuka menu Lapor.' },                                                     // 7
      { t: 'Jika ada isian yang terlewat, aplikasi langsung menunjukkannya.' },                                             // 8
      { t: 'Pilih tempat sampah, tambahkan foto, pilih kategori, lalu tulis keterangan singkat.' },                         // 9
      { t: 'Setelah dikirim, laporan diteruskan ke petugas, dan statusnya bisa dipantau sampai selesai.' },                 // 10
      { t: 'Notifikasi memberi tahu saat tempat sampah hampir penuh, saat laporan diproses, dan saat poin masuk.' },        // 11
      { t: 'Di menu Edukasi, warga belajar memilah empat golongan sampah: organik, anorganik, B3, dan residu.' },           // 12
      { t: 'Ada juga kuis singkat untuk menguji pemahaman.' },                                                               // 13
      { t: 'Sampah anorganik yang sudah dipilah bisa disetor ke bank sampah.' },                                             // 14
      { t: 'Warga memilih jenis sampah dan perkiraan berat, lalu mendapat kode setoran.' },                                 // 15
      { t: 'Poin baru masuk setelah petugas bank sampah menimbang dan memverifikasi setoran.' },                            // 16
    ],
  },
  {
    id: 'petugas', label: 'Petugas dan pengelola', lead: 0.8, tail: 1.6,
    lines: [
      { t: 'Di sisi petugas kebersihan, daftar prioritas angkut tersusun otomatis dari isi tertinggi.' },
      { t: 'Alasannya ikut terlihat, misalnya sudah melewati delapan puluh persen, ada laporan warga, atau baterai sensor rendah.' },
      { t: 'Setelah mengangkut, petugas menekan Sudah diangkut, dan pilar di peta langsung turun.' },
      { t: 'Petugas juga menangani laporan warga dan memverifikasi setoran.' },
      { t: 'Untuk pengelola dan Dinas Lingkungan Hidup, dasbor merangkum kondisi seluruh titik.' },
      { t: 'Ada daftar yang perlu perhatian, riwayat kepenuhan, kesehatan perangkat, dan tabel laporan yang bisa diekspor.' },
    ],
  },
  {
    id: 'skenario', label: 'Simulasi alur kerja', lead: 0.8, tail: 1.8,
    lines: [
      { t: 'Mari kita rangkum dalam satu skenario.' },
      { t: 'Pengunjung area fitness terus membuang sampah, dan sensor membaca jarak yang semakin dekat.' },
      { t: 'Kepenuhan naik dari enam puluh dua menjadi delapan puluh lima persen.' },
      { t: 'Data terkirim lewat LoRaWAN ke gateway, lalu rule chain ThingsBoard mendeteksi ambang delapan puluh persen terlewati.' },
      { t: 'Tempat sampah Fitness Outdoor masuk daftar prioritas, dan notifikasi muncul di ponsel warga.' },
      { t: 'Petugas datang dan mengangkut sampahnya. Sensor membaca isi kembali rendah, dan statusnya kembali aman.' },
    ],
  },
  {
    id: 'manfaat', label: 'Manfaat dan pengembangan', lead: 0.8, tail: 1.6,
    lines: [
      { t: 'Bagi warga, SmartWaste memberi informasi, saluran laporan, edukasi, dan poin dari setoran.' },
      { t: 'Bagi petugas, pengangkutan bisa diprioritaskan sesuai kondisi sebenarnya.' },
      { t: 'Bagi pengelola, data riwayat membantu evaluasi dan pengambilan keputusan.' },
      { t: 'Ke depan, kami berencana menambah titik pemantauan, notifikasi push, rekomendasi rute, dan prediksi waktu penuh.' },
    ],
  },
  {
    id: 'penutup', label: 'Penutup', lead: 0.8, tail: 3.4,
    lines: [
      { t: 'Dari satu sensor kecil di tutup tempat sampah, menjadi keputusan yang lebih tepat.' },
      { t: 'SmartWaste. Angkut saat perlu, bukan sekadar sesuai jadwal.' },
      { t: 'Terima kasih.' },
    ],
  },
];

const words = (s) => s.trim().split(/\s+/).length;
export const lineDur = (s) => Math.max(1.6, words(s) / WPS + 0.45);

// Hitung waktu lokal (detik) tiap kalimat dan durasi bab.
let globalStart = 0;
export const TIMELINE = CHAPTERS.map((ch) => {
  let cur = ch.lead;
  const cues = ch.lines.map((l, i) => {
    const start = Math.max(l.at ?? 0, cur);
    const vo = VO[`${ch.id}_${i}`];
    const dur = vo != null ? vo + 0.1 : lineDur(l.t);
    cur = start + dur + (l.gap ?? 0.4);
    return { text: l.t, start, end: start + dur, audio: vo != null ? `vo/${ch.id}_${String(i).padStart(2, '0')}.mp3` : null };
  });
  const dur = Math.max(ch.min ?? 0, cur + ch.tail);
  const frames = Math.round(dur * FPS);
  const out = { ...ch, cues, dur: frames / FPS, frames, startFrame: Math.round(globalStart * FPS), start: globalStart };
  globalStart += frames / FPS;
  return out;
});
export const TOTAL_FRAMES = TIMELINE.reduce((a, c) => a + c.frames, 0);
export const chapter = (id) => TIMELINE.find((c) => c.id === id);

// Subtitle: kalimat panjang dipecah jadi dua tampilan di koma/titik terdekat dari tengah.
export function subtitleCues() {
  const out = [];
  TIMELINE.forEach((ch) => ch.cues.forEach((c) => {
    const parts = splitLine(c.text);
    const total = parts.reduce((a, p) => a + p.length, 0);
    let t = c.start;
    parts.forEach((p) => {
      const d = (c.end - c.start) * (p.length / total);
      out.push({ text: p, start: ch.start + t, end: ch.start + t + d });
      t += d;
    });
  }));
  return out;
}
function splitLine(s) {
  if (s.length <= 92) return [s];
  const mid = s.length / 2; let best = -1;
  for (let i = 0; i < s.length - 1; i++) {
    if ((s[i] === ',' || s[i] === '.' || s[i] === ':' || s[i] === '?') && s[i + 1] === ' ') {
      if (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)) best = i;
    }
  }
  if (best < 0 || best < 25 || s.length - best < 25) return [s];
  return [s.slice(0, best + 1), ...splitLine(s.slice(best + 2))];
}
