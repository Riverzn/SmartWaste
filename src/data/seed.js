// Data dummy realistis untuk uji coba di InfinITS Park (Danau 8 ITS), 3 unit sensor.
// Semua angka bersifat simulasi.

const MIN = 60_000;
export const NOW = Date.now();

export const SENSORS = [
  {
    id: 'SW-01', name: 'Plaza InfinITS', place: 'Samping papan infinITS Park, sisi tenggara', fill: 86, battery: 64, rssi: -98,
    online: true, lastSeen: NOW - 2 * MIN, heightCm: 60, pos: [10.8, 8], rate: 2.4,
  },
  {
    id: 'SW-02', name: 'Fitness Outdoor', place: 'Area alat olahraga, sisi timur danau', fill: 63, battery: 81, rssi: -104,
    online: true, lastSeen: NOW - 4 * MIN, heightCm: 60, pos: [10, -2.4], rate: 3.1,
  },
  {
    id: 'SW-03', name: 'Jogging Track Utara', place: 'Dekat Bendungan 8, ujung utara', fill: 24, battery: 18, rssi: -109,
    online: true, lastSeen: NOW - 5 * MIN, heightCm: 60, pos: [-7.2, -11.6], rate: 1.2,
  },
];

export const FACILITIES = [
  { id: 'BS-01', kind: 'bank', name: 'Bank Sampah InfinITS', place: 'Belakang amfiteater, sisi barat danau', hours: 'Senin–Jumat, 09.00–15.00', pos: [-8.5, 11.8] },
];

export const PICKUPS = ['07.00', '15.00'];

// Riwayat 24 jam, tiap 30 menit. Naik bertahap, turun saat diangkut pukul 07.00 & 15.00.
export function makeHistory(sensor) {
  const pts = [];
  const steps = 48;
  let v = sensor.fill;
  // mundur dari nilai sekarang
  for (let i = 0; i < steps; i++) {
    const ts = NOW - i * 30 * MIN;
    pts.unshift({ ts, v: Math.round(Math.max(3, Math.min(100, v))) });
    const h = new Date(ts).getHours() + new Date(ts).getMinutes() / 60;
    const night = h < 6 || h > 21;
    const wiggle = ((i * 37 + sensor.rate * 13) % 7) / 7 - 0.3;
    v -= (night ? 0.2 : sensor.rate) + wiggle;
    // sebelum jam angkut, isi lebih tinggi (diangkut -> turun)
    if (Math.abs(h - 7) < 0.26 || Math.abs(h - 15) < 0.26) v += 55 + (sensor.rate * 4);
    if (v < 4) v = 4;
  }
  return pts;
}

export const REPORTS = [
  { id: 'LPR-0123', sensorId: 'SW-01', category: 'Sampah menumpuk', desc: 'Kantong sampah ditaruh di samping tempat sampah plaza, sudah tidak muat.', by: 'Nadia', mine: true, createdAt: NOW - 38 * MIN, status: 'diproses', photo: 'pile' },
  { id: 'LPR-0121', sensorId: 'SW-02', category: 'Bau menyengat', desc: 'Bau dari tempat sampah tercium sampai ke area alat fitness.', by: 'Bima', mine: false, createdAt: NOW - 3 * 60 * MIN, status: 'baru', photo: 'bin' },
  { id: 'LPR-0119', sensorId: 'SW-03', category: 'Tempat sampah rusak', desc: 'Tutup tempat sampah patah, sensor jadi miring.', by: 'Nadia', mine: true, createdAt: NOW - 26 * 60 * MIN, status: 'selesai', photo: 'broken', resolvedAt: NOW - 20 * 60 * MIN },
];

export const REPORT_CATEGORIES = ['Sampah menumpuk', 'Tempat sampah rusak', 'Bau menyengat', 'Pembuangan liar', 'Lainnya'];

export const WASTE_TYPES = [
  { id: 'pet', name: 'Plastik PET', note: 'Botol minum bening, sudah dibilas', ppk: 50 },
  { id: 'kertas', name: 'Kertas dan kardus', note: 'Kering, dilipat rata', ppk: 20 },
  { id: 'logam', name: 'Kaleng dan logam', note: 'Kaleng minuman, dipipihkan', ppk: 50 },
  { id: 'jelantah', name: 'Minyak jelantah', note: 'Dalam botol tertutup, per liter', ppk: 40 },
];

export const DEPOSITS = [
  { id: 'STR-0457', type: 'kertas', kg: 3.0, points: 60, at: NOW - 25 * MIN, status: 'menunggu', by: 'Bima' },
  { id: 'STR-0458', type: 'pet', kg: 1.2, points: 60, at: NOW - 22 * 60 * MIN, status: 'terverifikasi' },
  { id: 'STR-0441', type: 'kertas', kg: 2.5, points: 50, at: NOW - 4 * 24 * 60 * MIN, status: 'terverifikasi' },
  { id: 'STR-0430', type: 'logam', kg: 0.8, points: 40, at: NOW - 8 * 24 * 60 * MIN, status: 'terverifikasi' },
  { id: 'STR-0417', type: 'pet', kg: 1.6, points: 80, at: NOW - 13 * 24 * 60 * MIN, status: 'terverifikasi' },
];
export const POINTS_START = 1240;

export const NOTIFICATIONS = [
  { id: 'n1', kind: 'full', title: 'Plaza InfinITS hampir penuh', body: 'Terisi 86%. Petugas sudah menerima peringatan.', at: NOW - 3 * MIN, read: false, to: '/peta/SW-01' },
  { id: 'n2', kind: 'report', title: 'Laporan LPR-0123 sedang diproses', body: 'Petugas menuju Plaza InfinITS.', at: NOW - 20 * MIN, read: false, to: '/saya' },
  { id: 'n3', kind: 'points', title: '+60 poin dari setoran plastik', body: 'Setoran 1,2 kg plastik PET sudah diverifikasi.', at: NOW - 22 * 60 * MIN, read: true, to: '/poin' },
  { id: 'n4', kind: 'done', title: 'Laporan LPR-0119 selesai', body: 'Tutup tempat sampah Jogging Track Utara sudah diganti.', at: NOW - 20 * 60 * MIN, read: true, to: '/saya' },
];

export const GUIDE = [
  {
    id: 'organik', name: 'Organik', bin: 'Hijau', shape: 'leaf',
    lead: 'Sisa yang bisa membusuk dan dijadikan kompos.',
    yes: ['Sisa nasi dan lauk', 'Kulit buah', 'Ampas kopi dan teh', 'Daun kering'],
    no: ['Tisu berminyak banyak', 'Tulang besar'],
  },
  {
    id: 'anorganik', name: 'Anorganik', bin: 'Kuning', shape: 'cycle',
    lead: 'Bahan yang bisa didaur ulang. Bilas dan keringkan dulu, lalu bisa disetor ke bank sampah.',
    yes: ['Botol plastik', 'Kardus dan kertas', 'Kaleng minuman', 'Gelas plastik bersih'],
    no: ['Plastik berminyak', 'Kertas basah'],
  },
  {
    id: 'b3', name: 'B3 (Bahan Berbahaya dan Beracun)', bin: 'Merah', shape: 'warn',
    lead: 'Jangan dicampur. Kumpulkan terpisah dan serahkan ke petugas.',
    yes: ['Baterai', 'Lampu', 'Kemasan obat nyamuk semprot', 'Obat kedaluwarsa'],
    no: ['Dibuang ke tempat sampah biasa'],
  },
  {
    id: 'residu', name: 'Residu', bin: 'Abu-abu', shape: 'dot',
    lead: 'Yang tidak bisa didaur ulang atau dikompos. Usahakan sesedikit mungkin.',
    yes: ['Popok', 'Bungkus mi instan', 'Puntung rokok', 'Styrofoam kotor'],
    no: ['Botol plastik yang masih bisa disetor'],
  },
];

export const QUIZ = [
  { q: 'Botol air mineral yang sudah dibilas masuk ke mana?', options: ['organik', 'anorganik', 'residu'], a: 'anorganik' },
  { q: 'Baterai bekas dari remote AC masuk ke mana?', options: ['anorganik', 'b3', 'residu'], a: 'b3' },
  { q: 'Ampas kopi dari kantin masuk ke mana?', options: ['organik', 'anorganik', 'b3'], a: 'organik' },
];

export const USERS = {
  warga: { name: 'Nadia', role: 'Warga', sub: 'Mahasiswa ITS' },
  petugas: { name: 'Pak Slamet', role: 'Petugas kebersihan', sub: 'Shift pagi, InfinITS Park' },
  pengelola: { name: 'Bu Ratna', role: 'Pengelola', sub: 'Pengelola fasilitas / DLH' },
};
