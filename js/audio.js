// Pengelola audio: narasi (file / suara bawaan browser), musik latar dengan efek pudar, efek suara.
let ctx, narr, musicSrc, idx = 0;
const bgm = [new Audio(), new Audio()];
bgm.forEach(a => (a.loop = true));

// Mengubah volume secara bertahap
function fade(a, to, ms, done) {
  clearInterval(a._t);
  const from = a.volume, t0 = performance.now();
  a._t = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k === 1) { clearInterval(a._t); done?.(); }
  }, 50);
}

export const audio = {
  vol: { narasi: 1, musik: 0.4, efek: 0.8 },

  setVol() { clearInterval(bgm[idx]._t); bgm[idx].volume = this.vol.musik; },

  sfx() {
    if (!this.vol.efek) return;
    try {
      ctx ??= new AudioContext();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(980, t + 0.12);
      g.gain.setValueAtTime(this.vol.efek * 0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.22);
    } catch {}
  },

  narrate(scene, onWord) {
    this.stop();
    if (!this.vol.narasi) return;
    if (scene.narration) {
      narr = new Audio(scene.narration);
      narr.volume = this.vol.narasi;
      narr.onerror = () => this.tts(scene.text, onWord); // file belum ada -> pakai suara browser
      narr.play().catch(() => {});
    } else this.tts(scene.text, onWord);
  },

  tts(text, onWord) {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID'; u.rate = 0.9; u.volume = this.vol.narasi;
    u.onboundary = e => { if (e.name === 'word') onWord?.(e.charIndex); }; // sorot kata yang dibaca
    speechSynthesis.speak(u);
  },

  stop() {
    narr?.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  },

  // Musik: lagu yang sama diteruskan, lagu berbeda dipudarkan silang (crossfade) 1 detik
  music(src) {
    const cur = bgm[idx];
    if (!src) { fade(cur, 0, 600, () => cur.pause()); musicSrc = null; return; }
    if (src === musicSrc) { if (cur.paused) cur.play().catch(() => {}); fade(cur, this.vol.musik, 300); return; }
    const next = bgm[1 - idx];
    fade(cur, 0, 1000, () => cur.pause());
    next.src = src; next.volume = 0;
    next.play().then(() => fade(next, this.vol.musik, 1000)).catch(() => {});
    idx = 1 - idx; musicSrc = src;
  }
};
