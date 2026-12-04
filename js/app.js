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
const endingsFound = id => S.progress[id]?.endings?.length ?? 0;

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
    const pages = { '': library, story: detail, read, koleksi, orangtua, pengaturan };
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
  let kat = 'Semua', q = '';
  app.innerHTML = `<h1>Pustaka Cerita</h1><p>Pilih cerita, lalu tentukan sendiri petualanganmu!</p>
    <input class="cari" type="search" placeholder="Cari judul cerita" aria-label="Cari judul cerita">
    <div class="chips" role="group" aria-label="Kategori cerita">${cats.map(c => `<button class="chip" data-k="${c}">${c}</button>`).join('')}</div>
    <section class="grid"></section>`;
  const grid = app.querySelector('.grid');
  const draw = () => {
    app.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === kat));
    const list = lib.filter(b => (kat === 'Semua' || b.kategori === kat) && b.judul.toLowerCase().includes(q.toLowerCase()));
    grid.innerHTML = list.map(b => `
      <a class="card" href="#/story/${b.id}">
        <div class="cover" style="background:${b.warna}">${art(b.cover, b.emoji)}</div>
        <h3>${b.judul}</h3><p>${b.kategori}, usia ${b.usia}</p>
        <span class="tag">${endingsFound(b.id)} dari ${b.jumlahEnding} ending</span>
      </a>`).join('') || '<p>Tidak ada cerita yang cocok. Coba kata atau kategori lain.</p>';
  };
  draw();
  app.querySelector('.cari').oninput = e => { q = e.target.value; draw(); };
  app.querySelectorAll('.chip').forEach(c => c.onclick = () => { kat = c.dataset.k; audio.sfx(); draw(); });
}

function detail(id) {
  const b = lib.find(x => x.id === id);
  const p = S.progress[id];
  const resume = p && p.scene && !p.finished;
  app.innerHTML = `<a class="btn putih" href="#/">Kembali</a>
    <div class="stage" style="background:${b.warna};margin-top:1rem">${art(b.cover, b.emoji)}</div>
    <div class="panel"><h1>${b.judul}</h1><p>${b.sinopsis}</p>
      <p><span class="tag">${endingsFound(id)} dari ${b.jumlahEnding} ending ditemukan</span></p>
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
async function read(id) {
  const st = await getStory(id);
  const p = (S.progress[id] ??= { scene: st.startScene, history: [], endings: [], finished: false });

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
    if (ending) {
      p.finished = true;
      if (!p.endings.includes(sc.endingId)) p.endings.push(sc.endingId);
    }
    if (sc.model3d) S.models[sc.model3d.src] = sc.model3d.nama;
    if (!(p.visited ??= []).includes(p.scene)) p.visited.push(p.scene);
    save(S);
    audio.music(sc.music ?? st.music);
    audio.narrate(sc, hl);

    app.innerHTML = `
      <div class="stage" style="background:${sc.warna || st.warna}">${art(sc.image, sc.emoji)}</div>
      ${sc.video ? `<video id="vid" src="${sc.video}" controls playsinline></video>` : ''}
      ${sc.model3d ? `<model-viewer src="${sc.model3d.src}" alt="${sc.model3d.nama}" camera-controls auto-rotate touch-action="pan-y"></model-viewer>
        <p class="cap">Putar dan perbesar ${sc.model3d.nama} dengan jarimu.</p>` : ''}
      <div class="panel">
        ${ending ? `<h2>Ending: ${sc.title}</h2>` : ''}
        <p class="teks">${kata(sc.text)}</p>
        ${ending ? `<p class="moral">${sc.moral}</p>` : ''}
        ${(sc.choices || []).map((c, i) => `<button class="btn blok" data-go="${c.goto}" ${i ? 'style="background:var(--daun)"' : ''}>${c.label}</button>`).join('')}
      </div>
      <div class="bar">
        <button class="btn putih" id="b-back" ${p.history.length ? '' : 'hidden'}>Kembali</button>
        <button class="btn putih" id="b-snd">Dengar lagi</button>
        <button class="btn putih" id="b-peta">Peta</button>
        ${sc.next ? `<button class="btn hijau" data-go="${sc.next}">Lanjut</button>` : ''}
        ${ending && st.kuis ? `<button class="btn hijau" id="b-kuis">Kuis kecil</button>` : ''}
        ${ending ? `<button class="btn" id="b-again">Main lagi</button><a class="btn beri" href="#/story/${id}">Selesai</a>` : ''}
      </div>
      <div id="peta-box"></div><div id="kuis-box"></div>`;

    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    app.querySelector('#b-back').onclick = back;
    app.querySelector('#b-snd').onclick = () => { audio.sfx(); audio.narrate(sc, hl); };
    app.querySelector('#b-peta').onclick = () => {
      const box = app.querySelector('#peta-box');
      box.innerHTML = box.innerHTML ? '' : peta(st, p);
      box.scrollIntoView({ behavior: 'smooth' });
    };
    app.querySelector('#b-kuis')?.addEventListener('click', e => {
      e.currentTarget.hidden = true;
      const box = app.querySelector('#kuis-box');
      kuis(st, id, box); box.scrollIntoView({ behavior: 'smooth' });
    });
    app.querySelector('#b-again')?.addEventListener('click', restart);
    const vid = app.querySelector('#vid');
    if (vid) {
      vid.onplay = () => { audio.stop(); audio.music(null); };       // jeda suara lain saat video berputar
      vid.onerror = () => vid.remove();                              // video belum ada -> lewati
    }
  }
  show();
}

/* ---------- Sorot kata, Peta Jalur, Kuis ---------- */
const kata = t => t.replace(/\S+/g, (w, i) => `<span class="w" data-i="${i}">${w}</span>`);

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
  return `<div class="panel peta"><h2>Peta Jalur</h2>
    ${rows.map(r => `<div class="row">${r.map(node).join('')}</div>`).join('<div class="turun" aria-hidden="true">⬇️</div>')}
    <p class="cap">Tanda ? belum kamu kunjungi. Tanda 🔒 adalah ending yang belum ditemukan.</p></div>`;
}

function kuis(st, id, box) {
  const qs = st.kuis || [];
  let i = 0, benar = 0;
  const tampil = () => {
    if (i >= qs.length) {
      S.kuis[id] = Math.max(S.kuis[id] || 0, benar); save(S);
      box.innerHTML = `<div class="panel"><h2>Kuis selesai</h2><p class="teks">Kamu menjawab ${benar} dari ${qs.length} soal dengan benar.</p></div>`;
      return;
    }
    const q = qs[i];
    box.innerHTML = `<div class="panel"><h2>Kuis kecil ${i + 1} dari ${qs.length}</h2><p class="teks">${q.tanya}</p>
      ${q.opsi.map((o, j) => `<button class="btn blok" data-j="${j}">${o}</button>`).join('')}<div id="fb"></div></div>`;
    box.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.j === q.benar;
      if (ok) benar++;
      audio.sfx();
      box.querySelectorAll('[data-j]').forEach(x => x.disabled = true);
      b.classList.add(ok ? 'hijau' : 'beri');
      box.querySelector('#fb').innerHTML = `<p class="moral">${ok ? 'Benar!' : 'Hampir!'} ${q.penjelasan}</p>
        <button class="btn blok" id="nx">${i + 1 < qs.length ? 'Soal berikutnya' : 'Lihat hasil'}</button>`;
      box.querySelector('#nx').onclick = () => { i++; tampil(); };
    });
  };
  tampil();
}

/* ---------- Koleksi ---------- */
async function koleksi() {
  const stories = await Promise.all(lib.map(b => getStory(b.id)));
  const rows = stories.map(st => {
    const found = S.progress[st.id]?.endings ?? [];
    const ends = Object.values(st.scenes).filter(s => s.type === 'ending');
    return `<div class="panel"><h3>${st.judul}</h3>${ends.map(e =>
      found.includes(e.endingId) ? `<span class="ending ok">${e.title}</span>` : `<span class="ending x">???</span>`).join('')}</div>`;
  }).join('');
  const total = Object.values(S.progress).reduce((n, p) => n + (p.endings?.length ?? 0), 0);
  const badges = [];
  if (total) badges.push('🌱 Petualang Pertama');
  stories.forEach(st => {
    const all = Object.values(st.scenes).filter(x => x.type === 'ending').length;
    if (endingsFound(st.id) >= all) badges.push(`🏆 Penjelajah ${st.judul}`);
  });
  if (stories.some(st => st.kuis && S.kuis[st.id] === st.kuis.length)) badges.push('🧠 Juara Kuis');
  if (Object.keys(S.models).length) badges.push('🔮 Kolektor Benda 3D');
  const models = Object.entries(S.models);
  app.innerHTML = `<h1>Koleksiku</h1><h2>Lencana</h2><div class="panel">${badges.length ? badges.map(b => `<span class="ending ok">${b}</span>`).join('') : '<p>Temukan ending pertamamu untuk mendapat lencana!</p>'}</div>
    <h2>Ending yang ditemukan</h2>${rows}
    <h2>Benda 3D</h2>${models.length ? models.map(([src, nama]) => `<div class="panel"><h3>${nama}</h3>
      <model-viewer src="${src}" alt="${nama}" camera-controls auto-rotate touch-action="pan-y"></model-viewer></div>`).join('')
      : '<p>Belum ada benda. Temukan benda ajaib di dalam cerita!</p>'}`;
}

/* ---------- Untuk orang tua ---------- */
function orangtua() {
  const a = 2 + Math.floor(Math.random() * 8), b = 3 + Math.floor(Math.random() * 7);
  app.innerHTML = `<h1>Untuk Orang Tua</h1><div class="panel"><p>Jawab dulu soal ini untuk membuka halaman:</p>
    <div class="baris"><label for="jwb">${a} + ${b} =</label>
    <input id="jwb" class="cari" inputmode="numeric" style="max-width:8rem;margin:0"></div>
    <button class="btn blok" id="cek">Buka halaman</button><p class="salah" id="err"></p></div>`;
  const cek = () => {
    if (+app.querySelector('#jwb').value !== a + b) { app.querySelector('#err').textContent = 'Jawabannya belum tepat. Coba lagi.'; return; }
    app.innerHTML = `<h1>Untuk Orang Tua</h1>${lib.map(x => `<div class="panel"><h3>${x.judul}</h3>
      <p><b>Nilai yang dilatih:</b> ${x.nilai}</p><p>Progres anak: ${endingsFound(x.id)} dari ${x.jumlahEnding} ending.</p></div>`).join('')}
      <div class="panel"><p>Aplikasi ini tanpa iklan dan tanpa tautan keluar. Progres hanya disimpan di perangkat ini.</p></div>`;
  };
  app.querySelector('#cek').onclick = cek;
  app.querySelector('#jwb').onkeydown = e => e.key === 'Enter' && cek();
}

/* ---------- Pengaturan ---------- */
function pengaturan() {
  const s = S.settings;
  const slider = (k, label) => `<div class="baris"><label for="${k}">${label}</label>
    <input id="${k}" type="range" min="0" max="1" step="0.1" value="${s[k]}"></div>`;
  app.innerHTML = `<h1>Pengaturan</h1><div class="panel">
    ${slider('narasi', 'Suara narasi')}${slider('musik', 'Musik latar')}${slider('efek', 'Efek suara')}
    <div class="baris"><label for="ukuran">Ukuran tulisan</label><select id="ukuran">
      ${[['normal', 'Normal'], ['besar', 'Besar'], ['sangat-besar', 'Sangat besar']].map(([v, t]) => `<option value="${v}" ${s.ukuran === v ? 'selected' : ''}>${t}</option>`).join('')}
    </select></div>
    <div class="baris"><label for="tema">Tampilan</label><select id="tema">
      <option value="terang" ${s.tema === 'terang' ? 'selected' : ''}>Terang</option>
      <option value="gelap" ${s.tema === 'gelap' ? 'selected' : ''}>Gelap</option></select></div>
    <button class="btn beri blok" id="hapus">Hapus semua progres</button></div>`;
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
