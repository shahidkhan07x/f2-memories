/* ════════════════════════════════════════════
   F2 MEMORIES — DATA LAYER
   GitHub Pages: events.json is the source of truth.
   Admin generates a new events.json to download & commit.
   ════════════════════════════════════════════ */

const F2Data = (() => {

  const THEME_KEY = 'f2_theme';

  /* ── THEME ── */
  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'dark';
  }
  function setTheme(t) {
    localStorage.setItem(THEME_KEY, t);
    document.documentElement.setAttribute('data-theme', t);
  }
  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    return getTheme();
  }
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', getTheme());
  }

  /* ── LOAD EVENTS FROM JSON ── */
  async function loadEvents() {
    try {
      const res = await fetch('data/events.json?v=' + Date.now());
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();
      return Array.isArray(data) ? data : (data.events || []);
    } catch (e) {
      console.warn('Could not load events.json', e);
      return [];
    }
  }

  /* ── FILE → BASE64 ── */
  function fileToBase64(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload  = e => res(e.target.result);
      r.onerror = () => rej(new Error('Read failed'));
      r.readAsDataURL(file);
    });
  }

  /* ── DOWNLOAD TEXT FILE ── */
  function downloadText(filename, text) {
    const a = document.createElement('a');
    a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
    a.download = filename;
    a.click();
  }

  /* ── TOAST ── */
  function toast(msg, dur = 2800) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), dur);
  }

  return { getTheme, setTheme, toggleTheme, applyTheme, loadEvents, fileToBase64, downloadText, toast };

})();
