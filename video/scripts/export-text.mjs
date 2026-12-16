// Membuat file SRT dan naskah narasi dari src/timing.mjs.
// Jalankan: node scripts/export-text.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { TIMELINE, TOTAL_FRAMES, FPS, subtitleCues } from '../src/timing.mjs';

mkdirSync('out', { recursive: true });
const ts = (s) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(r).padStart(3, '0')}`;
};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const srt = subtitleCues().map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n');
writeFileSync('out/SmartWaste_FP_Kelompok11.srt', srt);

// Pembagian dubbing: bisa diubah sesuai kesepakatan kelompok.
const VOICE = {
  pembuka: 'Kanafira', masalah: 'Kanafira', lokasi: 'Kanafira', alat: 'Widi', arsitektur: 'Widi',
  warga: 'Farhan', petugas: 'Farhan', skenario: 'Widi', manfaat: 'Kanafira', penutup: 'Kanafira',
};
let md = `# Naskah narasi video SmartWaste\n\nKelompok 11, Final Project Smart City ITS. Durasi ${mmss(TOTAL_FRAMES / FPS)}.\n\n`;
md += 'Narasi di video dibuat dengan ElevenLabs (suara Jessica, model eleven_multilingual_v2), satu file per kalimat di `public/vo/`. ';
md += 'Untuk mengganti dengan rekaman suara anggota, timpa file `public/vo/<bab>_<nomor>.mp3` dengan nama yang sama, ';
md += 'perbarui durasinya di `src/vo-durations.mjs`, lalu render ulang. Kolom pengisi suara di bawah adalah usulan pembagian bila direkam sendiri.\n\n';
md += '| Bab | Mulai | Durasi | Pengisi suara |\n| --- | --- | --- | --- |\n';
TIMELINE.forEach((c, i) => { md += `| ${String(i + 1).padStart(2, '0')} ${c.label} | ${mmss(c.start)} | ${Math.round(c.dur)} dtk | ${VOICE[c.id]} |\n`; });
TIMELINE.forEach((c, i) => {
  md += `\n## ${String(i + 1).padStart(2, '0')}. ${c.label} (${mmss(c.start)}), file \`vo/${String(i + 1).padStart(2, '0')}.wav\`, suara: ${VOICE[c.id]}\n\n`;
  c.cues.forEach((q) => { md += `- **${mmss(c.start + q.start)}** ${q.text}\n`; });
});
writeFileSync('out/Naskah_Narasi_SmartWaste.md', md);
console.log('SRT:', subtitleCues().length, 'baris; naskah ditulis.');
