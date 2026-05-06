/* ════════════════════════════════════════════
   F2 MEMORIES — MAIN PAGE SCRIPT
   ════════════════════════════════════════════ */

/* ── THEME ── */
F2Data.applyTheme();

/* ── SPLASH PARTICLES ── */
(function () {
  const c = document.getElementById('sparticles');
  if (!c) return;
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('div');
    s.className = 'sp';
    const sz = Math.random() * 5 + 2;
    s.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;
      animation-duration:${Math.random()*7+4}s;animation-delay:${Math.random()*4}s;`;
    c.appendChild(s);
  }
})();

/* ── CANVAS HERO ANIMATION ── */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, frame = 0;
  const bokeh = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function mkBokeh() {
    return {
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 90 + 18,
      vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .18,
      opacity: Math.random() * .11 + .025,
      warm: Math.random() < .55
    };
  }

  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 18; i++) bokeh.push(mkBokeh());

  const waves = Array.from({length: 5}, (_, i) => ({
    yi: i, speed: .18 + Math.random() * .28, phase: Math.random() * 900, opacity: .035 + Math.random() * .04
  }));

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

    // bg
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isDark) {
      bg.addColorStop(0, '#05040e'); bg.addColorStop(.5, '#0c0b1a'); bg.addColorStop(1, '#100818');
    } else {
      bg.addColorStop(0, '#e8e4dd'); bg.addColorStop(.5, '#ddd8d0'); bg.addColorStop(1, '#d6d0c7');
    }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // bokeh
    bokeh.forEach(p => {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      if (p.warm) {
        g.addColorStop(0, `rgba(232,185,106,${p.opacity})`);
        g.addColorStop(.45, `rgba(200,140,60,${p.opacity * .35})`);
      } else {
        g.addColorStop(0, `rgba(110,85,195,${p.opacity})`);
        g.addColorStop(.45, `rgba(75,55,150,${p.opacity * .3})`);
      }
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < -p.r || p.x > W+p.r || p.y < -p.r || p.y > H+p.r) Object.assign(p, mkBokeh());
    });

    // waves
    waves.forEach(w => {
      const y0 = H * (.18 + w.yi * .15);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(232,185,106,${w.opacity})`;
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 4) {
        const y = y0 + Math.sin((x / W) * Math.PI * 3 + w.phase + frame * w.speed * .01) * 38
                     + Math.sin((x / W) * Math.PI * 7 + w.phase * 1.4 + frame * w.speed * .007) * 14;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // grain
    if (frame % 3 === 0) {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,.007)' : 'rgba(0,0,0,.005)';
      for (let i = 0; i < 70; i++) ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
    }

    frame++;
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ── SPLASH DISMISS ── */
setTimeout(() => {
  const splash = document.getElementById('splash');
  const app    = document.getElementById('app');
  splash.style.transition = 'opacity .85s ease';
  splash.style.opacity = '0';
  app.classList.add('visible');
  setTimeout(() => splash.style.display = 'none', 900);
}, 4700);

/* ── NAVBAR SCROLL ── */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 55);
});

function scrollToContent() {
  document.getElementById('main-content').scrollIntoView({behavior: 'smooth'});
}

/* ── THEME TOGGLE ── */
document.getElementById('theme-btn').addEventListener('click', () => {
  const t = F2Data.toggleTheme();
  document.getElementById('theme-btn').textContent = t === 'dark' ? '☀️' : '🌙';
});
// set initial icon
(function () {
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = F2Data.getTheme() === 'dark' ? '☀️' : '🌙';
})();

/* ── RENDER CARDS ── */
let allEvents = [];

function renderCards(events) {
  const grid  = document.getElementById('events-grid');
  const count = document.getElementById('event-count');

  count.textContent = events.length ? `${events.length} event${events.length > 1 ? 's' : ''}` : '';

  if (!events.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎞</div>
        <p class="empty-text">No events found.</p>
      </div>`;
    return;
  }

  grid.innerHTML = events.map((ev, i) => {
    const thumb = ev.thumbnail
      ? `<img src="${ev.thumbnail}" alt="${ev.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'card-thumb-ph\\'><span class=\\'ph-text\\'>F2</span></div>'">`
      : `<div class="card-thumb-ph"><span class="ph-text">F2</span></div>`;

    return `
    <div class="event-card" style="animation-delay:${i * .055}s"
         onclick="window.open('${ev.link}','_blank')">
      <div class="card-thumb">
        ${thumb}
        <div class="card-overlay">
          <div class="play-ring">
            <svg viewBox="0 0 16 16"><path d="M3 2l11 6-11 6V2z"/></svg>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-name">${ev.name}</div>
        <div class="card-foot">
          <span class="card-date">${ev.date || ''}</span>
          <span class="card-arrow">Open <svg viewBox="0 0 12 12" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6h8M6 2l4 4-4 4"/></svg></span>
        </div>
      </div>
    </div>`;
  }).join('');
}

/* ── SEARCH ── */
function filterAndRender(query) {
  const q = query.trim().toLowerCase();
  renderCards(q ? allEvents.filter(e => e.name.toLowerCase().includes(q)) : allEvents);
}

document.getElementById('main-search').addEventListener('input', e => filterAndRender(e.target.value));

/* ── INIT ── */
(async function () {
  allEvents = await F2Data.loadEvents();
  renderCards(allEvents);
})();
