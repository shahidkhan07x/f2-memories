/* ════════════════════════════════════════════
   F2 MEMORIES — ADMIN SCRIPT
   New events are added to the in-memory list,
   then exported as events.json to commit to GitHub.
   ════════════════════════════════════════════ */

F2Data.applyTheme();

/* ── THEME TOGGLE ── */
document.getElementById('theme-btn').addEventListener('click', () => {
  const t = F2Data.toggleTheme();
  document.getElementById('theme-btn').textContent = t === 'dark' ? '☀️' : '🌙';
});
(function () {
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = F2Data.getTheme() === 'dark' ? '☀️' : '🌙';
})();

/* ══════════════════
   STATE
   ══════════════════ */
let events       = [];   // loaded from events.json
let thumbData    = null; // base64 for new event thumb
let pendingDelId = null;

/* ══════════════════
   BACKGROUND SECTION
   ══════════════════ */
function initBgSection() {
  const zone = document.getElementById('bg-drop-zone');
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', async e => {
    e.preventDefault(); zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) await applyBgFile(file);
  });
  // Load existing saved bg
  const saved = localStorage.getItem('f2_bg_data');
  const type  = localStorage.getItem('f2_bg_type');
  if (saved && type) updateBgPreview(type, saved);
}

async function handleBgInput(e) {
  const file = e.target.files[0];
  if (file) await applyBgFile(file);
}

async function applyBgFile(file) {
  F2Data.toast('Loading…');
  try {
    const data = await F2Data.fileToBase64(file);
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    localStorage.setItem('f2_bg_data', data);
    localStorage.setItem('f2_bg_type', type);
    updateBgPreview(type, data);
    F2Data.toast(`${type === 'video' ? 'Video' : 'Image'} background saved!`);
  } catch { F2Data.toast('Upload failed — try a smaller file.'); }
}

function updateBgPreview(type, data) {
  const box = document.getElementById('bg-preview');
  if (!data) {
    box.innerHTML = `<div class="preview-badge">Default canvas</div><div class="preview-empty"><div class="preview-empty-icon">🎨</div><div class="preview-empty-label">Canvas Animation</div></div>`;
    return;
  }
  if (type === 'video') {
    box.innerHTML = `<div class="preview-badge">Video background</div><video src="${data}" autoplay muted loop playsinline></video>`;
  } else {
    box.innerHTML = `<div class="preview-badge">Image background</div><img src="${data}" alt="Background">`;
  }
}

function clearBg() {
  localStorage.removeItem('f2_bg_data');
  localStorage.removeItem('f2_bg_type');
  updateBgPreview(null, null);
  F2Data.toast('Background reset to default canvas.');
}

/* ══════════════════
   THUMBNAIL UPLOAD
   ══════════════════ */
async function handleThumbInput(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    thumbData = await F2Data.fileToBase64(file);
    const zone  = document.getElementById('thumb-drop');
    const inner = document.getElementById('thumb-inner');
    let img = zone.querySelector('img.tp');
    if (!img) { img = document.createElement('img'); img.className = 'tp'; zone.insertBefore(img, inner); }
    img.src = thumbData;
    inner.classList.add('hide');
  } catch { F2Data.toast('Could not load thumbnail.'); }
}

function resetThumb() {
  thumbData = null;
  const zone  = document.getElementById('thumb-drop');
  const inner = document.getElementById('thumb-inner');
  const img   = zone.querySelector('img.tp');
  if (img) img.remove();
  inner.classList.remove('hide');
  document.getElementById('thumb-input').value = '';
}

/* ══════════════════
   ADD EVENT
   ══════════════════ */
function addEvent() {
  const name = document.getElementById('inp-name').value.trim();
  const link = document.getElementById('inp-link').value.trim();

  if (!name) { F2Data.toast('Please enter an event name.'); return; }
  if (!link) { F2Data.toast('Please enter the Telegram link.');  return; }

  const newId = events.length ? Math.max(...events.map(e => e.id || 0)) + 1 : 1;
  const today = new Date().toLocaleDateString('en-IN', {year:'numeric',month:'short',day:'numeric'});

  // thumb: if base64 uploaded, embed inline (for new events not yet committed)
  const thumbnail = thumbData || 'thumbnails/default.svg';

  events.unshift({
    id: newId,
    name,
    link,
    thumbnail,
    date: today
  });

  // Clear form
  document.getElementById('inp-name').value = '';
  document.getElementById('inp-link').value = '';
  resetThumb();

  renderList();
  F2Data.toast('Event added! Download events.json and commit to GitHub.');
  showDownloadHint();
}

function resetForm() {
  document.getElementById('inp-name').value = '';
  document.getElementById('inp-link').value = '';
  resetThumb();
}

/* ══════════════════
   RENDER LIST
   ══════════════════ */
function renderList(filter = '') {
  const q      = filter.toLowerCase();
  const shown  = q ? events.filter(e => e.name.toLowerCase().includes(q)) : events;
  const list   = document.getElementById('events-list');
  const count  = document.getElementById('manager-count');

  count.innerHTML = `<strong>${events.length}</strong> event${events.length !== 1 ? 's' : ''} total`;

  if (!shown.length) {
    list.innerHTML = `<div class="no-events"><div class="no-events-icon">📭</div><div class="no-events-text">${q ? 'No events match your search.' : 'No events yet.'}</div></div>`;
    return;
  }

  list.innerHTML = shown.map((ev, i) => {
    const thumb = ev.thumbnail && ev.thumbnail.startsWith('data:')
      ? `<img src="${ev.thumbnail}" alt="${ev.name}">`
      : ev.thumbnail
        ? `<img src="${ev.thumbnail}" alt="${ev.name}" onerror="this.parentElement.innerHTML='<div class=\\'row-thumb-ph\\'><span>F2</span></div>'">`
        : `<div class="row-thumb-ph"><span>F2</span></div>`;

    return `
    <div class="event-row" style="animation-delay:${i*.035}s" data-id="${ev.id}">
      <div class="row-thumb">${thumb}</div>
      <div class="row-info">
        <div class="row-name">${ev.name}</div>
        <div class="row-meta">
          <span class="row-date">${ev.date || ''}</span>
          <a class="row-link" href="${ev.link}" target="_blank">${ev.link}</a>
        </div>
      </div>
      <div class="row-actions">
        <button class="btn-icon up" title="Move up" onclick="moveEvent(${ev.id},'up')">
          <svg viewBox="0 0 14 14" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V3M3 7l4-4 4 4"/></svg>
        </button>
        <button class="btn-icon down" title="Move down" onclick="moveEvent(${ev.id},'down')">
          <svg viewBox="0 0 14 14" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8M3 7l4 4 4-4"/></svg>
        </button>
        <button class="btn-icon del" title="Delete" onclick="confirmDel(${ev.id},'${ev.name.replace(/'/g,"\\'")}')">
          <svg viewBox="0 0 14 14" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h10M5 4V2h4v2M6 7v4M8 7v4M3 4l1 8h6l1-8"/></svg>
        </button>
      </div>
    </div>`;
  }).join('');
}

/* ── MOVE ── */
function moveEvent(id, dir) {
  const idx = events.findIndex(e => e.id === id);
  if (idx < 0) return;
  const t = dir === 'up' ? idx - 1 : idx + 1;
  if (t < 0 || t >= events.length) return;
  [events[idx], events[t]] = [events[t], events[idx]];
  renderList(document.getElementById('manager-search').value);
  showDownloadHint();
}

/* ── DELETE ── */
function confirmDel(id, name) {
  pendingDelId = id;
  document.getElementById('confirm-name').textContent = `"${name}"`;
  document.getElementById('confirm-overlay').classList.add('open');
}
function cancelDel() {
  pendingDelId = null;
  document.getElementById('confirm-overlay').classList.remove('open');
}
function executeDel() {
  if (!pendingDelId) return;
  events = events.filter(e => e.id !== pendingDelId);
  pendingDelId = null;
  document.getElementById('confirm-overlay').classList.remove('open');
  renderList(document.getElementById('manager-search').value);
  F2Data.toast('Event removed. Download events.json to save changes.');
  showDownloadHint();
}
document.getElementById('confirm-overlay').addEventListener('click', e => { if (e.target === e.currentTarget) cancelDel(); });

/* ══════════════════
   DOWNLOAD events.json
   ══════════════════ */
function showDownloadHint() {
  document.getElementById('download-hint').style.display = 'flex';
}

function downloadEventsJson() {
  // Strip large base64 thumbnails — new thumb files must be added manually to /thumbnails/
  const exportEvents = events.map(ev => ({
    id:        ev.id,
    name:      ev.name,
    link:      ev.link,
    thumbnail: ev.thumbnail && ev.thumbnail.startsWith('data:') ? `thumbnails/${ev.id}.jpeg` : ev.thumbnail,
    date:      ev.date || ''
  }));

  const json = JSON.stringify({ events: exportEvents }, null, 2);
  const a = document.createElement('a');
  a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(json);
  a.download = 'events.json';
  a.click();
  F2Data.toast('events.json downloaded! Commit it to data/ in your repo.');
}

/* ── SEARCH ── */
document.getElementById('manager-search').addEventListener('input', e => renderList(e.target.value));

/* ── INIT ── */
initBgSection();
(async function () {
  events = await F2Data.loadEvents();
  renderList();
})();
