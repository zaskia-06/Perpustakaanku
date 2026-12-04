// Alat bantu aset (butuh Node.js). Jalankan dari folder proyek:
//   node tools/aset.mjs            cek berkas aset yang sudah/belum ada
//   node tools/aset.mjs --tulis    isi field gambar/suara/video di JSON untuk berkas yang ada
//   node tools/aset.mjs --naskah   buat naskah-narasi.txt untuk direkam
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2];
const EXT = { image: ['webp', 'png', 'jpg', 'jpeg', 'svg'], audio: ['mp3', 'm4a', 'ogg'], video: ['mp4', 'webm'] };
const cari = (dir, nama, jenis) => EXT[jenis].map(e => `assets/${dir}/${nama}.${e}`).find(r => existsSync(join(root, r))) ?? null;
const baca = f => JSON.parse(readFileSync(join(root, f), 'utf8'));
const tulis = (f, d) => writeFileSync(join(root, f), JSON.stringify(d, null, 2) + '\n');
const tanda = r => (r ? '✓' : '✗');

const lib = baca('data/library.json');
let libUbah = false, naskah = '', ada = 0, total = 0;

for (const b of lib) {
  const file = `data/stories/${b.id}.json`, st = baca(file);
  let ubah = false;
  const pasang = (obj, key, rel) => { total++; if (rel) ada++; if (rel && obj[key] !== rel) { obj[key] = rel; return true; } return false; };

  const cover = cari(`images/${b.id}`, 'cover', 'image');
  if (pasang(b, 'cover', cover)) libUbah = true;
  const musik = cari('audio/music', b.id, 'audio');
  if (pasang(st, 'music', musik)) ubah = true;
  console.log(`\n${b.judul}  [sampul ${tanda(cover)}  musik ${tanda(musik)}]`);

  for (const [k, sc] of Object.entries(st.scenes)) {
    const img = cari(`images/${b.id}`, k, 'image');
    const snd = cari(`audio/${b.id}`, k, 'audio');
    const vid = sc.type === 'ending' ? cari(`video/${b.id}`, k, 'video') : null;
    if (pasang(sc, 'image', img)) ubah = true;
    if (pasang(sc, 'narration', snd)) ubah = true;
    if (sc.type === 'ending') { if (pasang(sc, 'video', vid)) ubah = true; }
    console.log(`  ${k.padEnd(5)} gambar ${tanda(img)}  suara ${tanda(snd)}  ${sc.type === 'ending' ? 'video ' + tanda(vid) : ''}`);
    naskah += `[${b.id}/${k}]  simpan sebagai assets/audio/${b.id}/${k}.mp3\n(gambar: ${sc.emoji})\n${sc.text}\n\n`;
  }
  if (mode === '--tulis' && ubah) { tulis(file, st); console.log('  -> JSON cerita diperbarui'); }
}
if (mode === '--tulis' && libUbah) { tulis('data/library.json', lib); console.log('-> library.json diperbarui'); }
if (mode === '--naskah') { writeFileSync(join(root, 'naskah-narasi.txt'), naskah); console.log('\nnaskah-narasi.txt dibuat'); }
console.log(`\nAset ditemukan: ${ada} dari ${total}${mode === '--tulis' ? '' : '  (jalankan dengan --tulis untuk memasangnya)'}`);
