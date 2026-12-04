import { load, save, reset } from './storage.js';
import { audio } from './audio.js';

const app = document.querySelector('#app');
let S = load();
let lib = [];
const cache = {};

// Ilustrasi: pakai gambar jika ada, kembali ke emoji jika gambar gagal dimuat
const art = (src, emoji) => src ? `<img class="foto" src="${src}" alt="" data-e="${emoji}">` : `<span class="art">${emoji}</span>`;
addEventListener('error', e => {
  const i = e.target;
  if (i.tagName === 'IMG' && i.dataset.e) i.replaceWith(Object.assign(document.createElement('span'), { className: 'art', textContent: i.dataset.e }));
}, true);

const getStory = async id => (cache[id] ??= await (await fetch(`data/stories/${id}.json`)).json());
const found = id => S.progress[id]?.endings?.length ?? 0;
const pips = (n, total) => `<span class="pips" role="img" aria-label="${n} dari ${total} ending">${
  Array.from({ length: total }, (_, i) => `<i class="pip ${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const hero = (tema, judul, teks, info = '') => `<header class="hero ${tema}">
  <svg class="bukit" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 48Q80 8 160 44T320 38T400 28V80H0Z" fill="#2FB57B"/><path d="M0 64Q100 30 200 58T400 54V80H0Z" fill="#3DDC97"/></svg>
  <h1>${judul}</h1><p>${teks}</p>${info ? `<div class="info">${info}</div>` : ''}</header>`;

function applySettings() {
  const s = S.settings;
  document.documentElement.dataset.ukuran = s.ukuran;
  document.documentElement.dataset.tema = s.tema;
  Object.assign(audio.vol, { narasi: +s.narasi, musik: +s.musik, efek: +s.efek });
  audio.setVol();
}

/* ---------- Router ---------- */
async function route() {
  const [page = '', id] = location.hash.replace('#/', '').split('/');
  audio.stop();
  if (page !== 'read') audio.music(null);
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.p === (['story', 'read'].includes(page) ? '' : page)));
  document.body.classList.toggle('reading', page === 'read');
  window.scrollTo(0, 0);
  try {
    if (!lib.length) lib = await (await fetch('data/library.json')).json();
    const pages = { '': library, story: detail, read, koleksi, pengaturan };
    await (pages[page] ?? library)(id);
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="panel"><h2>Cerita belum bisa dimuat</h2>
      <p>Buka aplikasi lewat Live Server di VS Code, jangan klik dua kali berkas index.html.</p></div>`;
  }
}

/* ---------- Perpustakaan ---------- */
function library() {
  const cats = ['Semua', ...new Set(lib.map(b => b.kategori))];
  const got = lib.reduce((n, b) => n + found(b.id), 0), all = lib.reduce((n, b) => n + b.jumlahEnding, 0);
  let kat = 'Semua', q = '';
  app.innerHTML = hero('malam', 'Mau petualangan apa hari ini?', 'Pilih sebuah buku, lalu tentukan sendiri akhir ceritanya.',
      `<span>📚 ${lib.length} cerita</span><span>🏆 ${got} dari ${all} ending</span>`) +
    `<input class="cari" type="search" placeholder="Cari judul cerita" aria-label="Cari judul cerita">
    <div class="chips" role="group" aria-label="Kategori cerita">${cats.map(c => `<button class="chip" data-k="${c}">${c}</button>`).join('')}</div>
    <section class="grid baru"></section>`;
  const grid = app.querySelector('.grid');
  const draw = () => {
    app.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === kat));
    const list = lib.filter(b => (kat === 'Semua' || b.kategori === kat) && b.judul.toLowerCase().includes(q.toLowerCase()));
    grid.innerHTML = list.map((b, i) => `
      <a class="buku" href="#/story/${b.id}" style="--c:${b.warna};--i:${i}">
        <div class="sampul">${art(b.cover, b.emoji)}</div>
        <h3>${b.judul}</h3><p class="meta">${b.kategori}, usia ${b.usia}</p>
        ${pips(found(b.id), b.jumlahEnding)}
      </a>`).join('') || '<p>Tidak ada cerita yang cocok. Coba kata atau kategori lain.</p>';
  };
  draw();
  const stopAnim = () => grid.classList.remove('baru');
  app.querySelector('.cari').oninput = e => { q = e.target.value; stopAnim(); draw(); };
  app.querySelectorAll('.chip').forEach(c => c.onclick = () => { kat = c.dataset.k; audio.sfx(); stopAnim(); draw(); });
}

function detail(id) {
  const b = lib.find(x => x.id === id);
  const p = S.progress[id];
  const resume = p && p.scene && !p.finished;
  app.innerHTML = `<a class="btn putih kecil" href="#/">Kembali ke pustaka</a>
    <div class="stage" style="--c:${b.warna};margin-top:1.1rem">${art(b.cover, b.emoji)}</div>
    <div class="panel"><h1>${b.judul}</h1>
      <span class="tag">${b.kategori}</span><span class="tag">Usia ${b.usia}</span>
      <p>${b.sinopsis}</p>
      <p>${pips(found(id), b.jumlahEnding)} ${found(id)} dari ${b.jumlahEnding} ending ditemukan</p>
      ${resume ? `<button class="btn hijau blok" id="lanjut">Lanjutkan membaca</button>` : ''}
      <button class="btn blok" id="mulai">${resume ? 'Mulai dari awal' : 'Mulai membaca'}</button></div>`;
  app.querySelector('#mulai').onclick = async () => {
    const st = await getStory(id);
    S.progress[id] = { scene: st.startScene, history: [], endings: p?.endings ?? [], visited: p?.visited ?? [], finished: false };
    save(S); audio.sfx(); location.hash = `#/read/${id}`;
  };
  app.querySelector('#lanjut')?.addEventListener('click', () => { audio.sfx(); location.hash = `#/read/${id}`; });
}

/* ---------- Pembaca cerita ---------- */
const kata = t => t.replace(/\S+/g, (w, i) => `<span class="w" data-i="${i}">${w}</span>`);

function confetti() {
  const box = document.createElement('div');
  box.className = 'konfeti-box'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 28 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${['#FFD23F', '#FF7BAC', '#3DDC97', '#6EC8FF', '#FF8A3D'][i % 5]};animation-delay:${(Math.random() * 0.7).toFixed(2)}s"></i>`).join('');
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}

async function read(id) {
  const st = await getStory(id);
  const p = (S.progress[id] ??= { scene: st.startScene, history: [], endings: [], finished: false });
  const totalEnd = Object.values(st.scenes).filter(x => x.type === 'ending').length;

  const go = next => { p.history.push(p.scene); p.scene = next; p.finished = false; audio.sfx(); show(); };
  const back = () => { p.scene = p.history.pop(); p.finished = false; audio.sfx(); show(); };
  const hl = i => {
    const ws = [...app.querySelectorAll('.w')];
    ws.forEach(w => w.classList.remove('now'));
    ws.filter(w => +w.dataset.i <= i).pop()?.classList.add('now');
  };
  const restart = () => { Object.assign(p, { scene: st.startScene, history: [], finished: false }); audio.sfx(); show(); };

  function show() {
    const sc = st.scenes[p.scene];
    const ending = sc.type === 'ending';
    const baru = ending && !p.endings.includes(sc.endingId);
    if (ending) { p.finished = true; if (baru) p.endings.push(sc.endingId); }
    if (sc.model3d) S.models[sc.model3d.src] = sc.model3d.nama;
    if (!(p.visited ??= []).includes(p.scene)) p.visited.push(p.scene);
    save(S);
    audio.music(sc.music ?? st.music);
    audio.narrate(sc, hl);
    if (baru) confetti();

    app.innerHTML = `
      <div class="atas"><a class="btn putih kecil" href="#/story/${id}">Keluar</a>
        <strong class="judul">${st.judul}</strong>${pips(p.endings.length, totalEnd)}</div>
      <div class="stage" style="--c:${sc.warna || st.warna}">${art(sc.image, sc.emoji)}</div>
      ${sc.video ? `<video id="vid" src="${sc.video}" controls playsinline></video>` : ''}
      ${sc.model3d ? `<model-viewer src="${sc.model3d.src}" alt="${sc.model3d.nama}" camera-controls auto-rotate touch-action="pan-y"></model-viewer>
        <p class="cap">Putar dan perbesar ${sc.model3d.nama} dengan jarimu.</p>` : ''}
      <div class="panel">
        <span class="label">${ending ? (baru ? 'Ending baru!' : 'Ending') : 'Halaman ' + (p.history.length + 1)}</span>
        ${ending ? `<h2>${sc.title}</h2>` : ''}
        <p class="teks">${kata(sc.text)}</p>
        ${ending ? `<p class="moral">${sc.moral}</p>` : ''}
        ${(sc.choices || []).map((c, i) => `<button class="btn blok c${i}" data-go="${c.goto}"><b class="huruf">${'ABC'[i]}</b>${c.label}</button>`).join('')}
      </div>
      <div class="bar">
        <button class="btn putih" id="b-back" ${p.history.length ? '' : 'hidden'}>Kembali</button>
        <button class="btn putih" id="b-snd">Dengar lagi</button>
        <button class="btn putih" id="b-peta">Peta</button>
        ${sc.next ? `<button class="btn hijau" data-go="${sc.next}">Lanjut</button>` : ''}
        ${ending ? `<button class="btn" id="b-again">Main lagi</button><a class="btn beri" href="#/story/${id}">Selesai</a>` : ''}
      </div>
      <div id="peta-box"></div>`;

    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    app.querySelector('#b-back').onclick = back;
    app.querySelector('#b-snd').onclick = () => { audio.sfx(); audio.narrate(sc, hl); };
    app.querySelector('#b-peta').onclick = () => {
      const box = app.querySelector('#peta-box');
      box.innerHTML = box.innerHTML ? '' : peta(st, p);
      box.scrollIntoView({ behavior: 'smooth' });
    };
    app.querySelector('#b-again')?.addEventListener('click', restart);
    const vid = app.querySelector('#vid');
    if (vid) {
      vid.onplay = () => { audio.stop(); audio.music(null); };       // jeda suara lain saat video berputar
      vid.onerror = () => vid.remove();                              // video belum ada -> lewati
    }
  }
  show();
}

function peta(st, p) {
  const lv = { [st.startScene]: 0 }, q = [st.startScene];
  while (q.length) {
    const k = q.shift(), x = st.scenes[k];
    [x.next, ...(x.choices || []).map(c => c.goto)].filter(Boolean).forEach(n => { if (!(n in lv)) { lv[n] = lv[k] + 1; q.push(n); } });
  }
  const rows = [];
  Object.entries(lv).forEach(([k, d]) => (rows[d] ??= []).push(k));
  const seen = new Set([...(p.visited || []), ...p.history, p.scene]);
  const node = k => {
    const x = st.scenes[k], end = x.type === 'ending';
    const ok = end ? p.endings.includes(x.endingId) : seen.has(k);
    const icon = ok ? Array.from(x.emoji)[0] : (end ? '🔒' : '?');
    return `<span class="node ${ok ? 'ok' : 'x'} ${k === p.scene ? 'now' : ''}">${icon}
      ${end && ok ? `<small>${x.title}</small>` : ''}${k === p.scene ? '<small>Kamu di sini</small>' : ''}</span>`;
  };
  return `<div class="panel peta"><span class="label">Peta Jalur</span>
    ${rows.map(r => `<div class="row">${r.map(node).join('')}</div>`).join('<div class="turun" aria-hidden="true">⬇️</div>')}
    <p class="cap">Tanda ? belum kamu kunjungi. Tanda 🔒 adalah ending yang belum ditemukan.</p></div>`;
}

/* ---------- Koleksi ---------- */
async function koleksi() {
  const stories = await Promise.all(lib.map(b => getStory(b.id)));
  const total = Object.values(S.progress).reduce((n, p) => n + (p.endings?.length ?? 0), 0);
  const medals = [
    ['🌱', 'Petualang Pertama', 'Temukan ending pertamamu', total > 0],
    ...stories.map(st => ['🏆', 'Penjelajah', `Temukan semua ending ${st.judul}`,
      found(st.id) >= Object.values(st.scenes).filter(x => x.type === 'ending').length]),
    ['🔮', 'Kolektor Benda 3D', 'Temukan benda ajaib di cerita', Object.keys(S.models).length > 0]
  ];
  const rows = stories.map((st, i) => {
    const got = S.progress[st.id]?.endings ?? [];
    const ends = Object.values(st.scenes).filter(s => s.type === 'ending');
    return `<div class="panel" style="border-top:1.1rem solid ${lib[i].warna}"><h3>${lib[i].emoji} ${st.judul}</h3>
      ${ends.map(e => got.includes(e.endingId) ? `<span class="ending ok">${e.title}</span>` : `<span class="ending x">???</span>`).join('')}</div>`;
  }).join('');
  const models = Object.entries(S.models);
  app.innerHTML = hero('senja', 'Koleksiku', 'Semua yang sudah kamu temukan ada di sini.',
      `<span>🏅 ${medals.filter(m => m[3]).length} dari ${medals.length} lencana</span><span>🔮 ${models.length} benda 3D</span>`) +
    `<div class="kolek"><h2 class="sub">Lencana</h2>
    <div class="medali">${medals.map(([e, n, d, ok]) => `<div class="medal ${ok ? '' : 'kunci'}"><b>${ok ? e : '🔒'}</b><strong>${n}</strong><small>${d}</small></div>`).join('')}</div>
    <h2 class="sub">Ending yang ditemukan</h2>${rows}
    <h2 class="sub">Benda 3D</h2>${models.length ? models.map(([src, nama]) => `<div class="panel"><h3>${nama}</h3>
      <model-viewer src="${src}" alt="${nama}" camera-controls auto-rotate touch-action="pan-y"></model-viewer></div>`).join('')
      : '<p>Belum ada benda. Temukan benda ajaib di dalam cerita!</p>'}</div>`;
}

/* ---------- Pengaturan ---------- */
function pengaturan() {
  const s = S.settings;
  const slider = (k, label) => `<div class="baris"><label for="${k}">${label}</label>
    <input id="${k}" type="range" min="0" max="1" step="0.1" value="${s[k]}"></div>`;
  const opsi = (id, daftar) => `<select id="${id}">${daftar.map(([v, t]) => `<option value="${v}" ${s[id] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  app.innerHTML = hero('laut', 'Pengaturan', 'Atur suara dan tampilan supaya nyaman dibaca.') +
    `<section class="panel"><span class="label">🔊 Suara</span>
      ${slider('narasi', 'Suara narasi')}${slider('musik', 'Musik latar')}${slider('efek', 'Efek suara')}</section>
    <section class="panel"><span class="label">🎨 Tampilan</span>
      <div class="baris"><label for="ukuran">Ukuran tulisan</label>${opsi('ukuran', [['normal', 'Normal'], ['besar', 'Besar'], ['sangat-besar', 'Sangat besar']])}</div>
      <div class="baris"><label for="tema">Tema</label>${opsi('tema', [['terang', 'Terang'], ['gelap', 'Gelap']])}</div></section>
    <section class="panel"><span class="label">🗑️ Data</span>
      <p>Hapus semua progres, ending, dan koleksi yang tersimpan di perangkat ini.</p>
      <button class="btn beri blok" id="hapus">Hapus semua progres</button></section>`;
  app.querySelectorAll('input,select').forEach(el => el.oninput = () => {
    S.settings[el.id] = el.value; save(S); applySettings();
    if (el.type === 'range') audio.sfx();
  });
  app.querySelector('#hapus').onclick = () => {
    if (confirm('Semua progres dan koleksi akan dihapus. Lanjutkan?')) { S = reset(); applySettings(); pengaturan(); }
  };
}

/* ---------- Mulai ---------- */
applySettings();
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(() => {});
