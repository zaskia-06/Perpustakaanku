const KEY = 'pustaka-cerita-v1';
const DEF = { settings: { narasi: 1, musik: 0.4, efek: 0.8, ukuran: 'normal', tema: 'terang' }, progress: {}, models: {}, kuis: {} };

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    return { ...DEF, ...d, settings: { ...DEF.settings, ...d.settings } };
  } catch { return structuredClone(DEF); }
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* penyimpanan penuh / diblokir */ }
}
export function reset() {
  try { localStorage.removeItem(KEY); } catch {}
  return structuredClone(DEF);
}
