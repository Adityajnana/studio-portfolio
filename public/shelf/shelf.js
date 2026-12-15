/* MyWellBeingShelf concept redesign: shared behaviour + page renderers. No dependencies. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: k => { try { return localStorage.getItem('mwbs.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('mwbs.' + k, v); } catch {} } };

  /* ---------- shared vocab ---------- */
  const THEMES = [
    { name: 'Reaching for Help', short: 'Reaching for help', ic: '🤝', c: 'var(--mint)', blurb: 'When and how to talk to someone, and why it is a strong move.' },
    { name: 'Emotions', short: 'Emotions', ic: '🌦️', c: 'var(--sky)', blurb: 'Making sense of moods, anger, breakups and the feelings in between.' },
    { name: 'Mental Health Concerns', short: 'Mental health concerns', ic: '🧠', c: 'var(--lilac)', blurb: 'Anxiety, depression, panic and self-harm, explained clearly.' },
    { name: 'Goals : Motivating myself', short: 'Goals and motivation', ic: '🎯', c: 'var(--peach)', blurb: 'Time, focus, study techniques, careers and getting unstuck.' },
    { name: 'Well-Being', short: 'Everyday well-being', ic: '🌱', c: 'var(--sage)', blurb: 'Sleep, self-compassion, gratitude and small daily habits.' },
    { name: 'Supporting someone', short: 'Supporting someone', ic: '💛', c: 'var(--rose)', blurb: 'What to say and do when a friend is struggling.' },
    { name: 'Self Confidence and Assertiveness', short: 'Confidence', ic: '🦁', c: 'var(--teal)', blurb: 'Peer pressure, bullying and standing up for yourself.' },
    { name: 'General', short: 'About MindNotes', ic: '📱', c: 'var(--paper)', blurb: 'Introductions to the MindNotes app from NIMHANS.' },
  ];
  const themeOf = n => THEMES.find(t => t.name === n) || THEMES[THEMES.length - 1];
  const LANGS = { English: 'English', Hindi: 'हिन्दी', Kannada: 'ಕನ್ನಡ', Marathi: 'मराठी', Malayalam: 'മലയാളം' };
  const ICON = {
    Video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="3"/><path d="M17 10l5-3v10l-5-3"/></svg>',
    Article: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h12l4 4v12H4z"/><path d="M8 12h8M8 16h8M8 8h4"/></svg>',
    Worksheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 13l2 2 4-4"/></svg>',
    Infographic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  };
  const VERB = { Video: 'Watch', Article: 'Read', Worksheet: 'Try', Infographic: 'View' };

  let DATA = null;
  const load = () => DATA ? Promise.resolve(DATA) : fetch('data.json').then(r => r.json()).then(d => (DATA = d));

  function card(it) {
    const t = themeOf(it.th);
    return `<a class="card" href="resource.html?id=${it.id}">
      <div class="pic">${it.img ? `<img src="${it.img}" alt="" loading="lazy" decoding="async" width="425" height="600">` : ''}
        <span class="fmt">${ICON[it.f] || ''}${esc(it.f)}</span>
        ${it.f === 'Video' ? `<span class="play" aria-hidden="true">${ICON.play}</span>` : ''}
      </div>
      <div class="body">
        <span class="theme">${esc(t.short)}</span>
        <h3>${esc(it.t)}</h3>
        <div class="meta">${it.m ? `<span>${it.m} min</span>` : ''}${it.l !== 'English' ? `<span class="lang">${esc(LANGS[it.l] || it.l)}</span>` : ''}<span>${it.v.toLocaleString('en-IN')} views</span></div>
      </div></a>`;
  }

  /* ---------- accessibility settings (persisted) ---------- */
  const root = document.documentElement;
  function applyPrefs() {
    root.style.setProperty('--scale', store.get('scale') || '1');
    const c = store.get('contrast'); if (c && c !== 'normal') root.dataset.contrast = c; else delete root.dataset.contrast;
    if (store.get('motion') === 'off') root.dataset.motion = 'off'; else delete root.dataset.motion;
  }
  applyPrefs();

  function initA11y() {
    const panel = $('#a11y'), btn = $('#a11y-btn');
    if (!panel || !btn) return;
    const sync = () => {
      $$('[data-scale]', panel).forEach(b => b.setAttribute('aria-pressed', String((store.get('scale') || '1') === b.dataset.scale)));
      $$('[data-contrast]', panel).forEach(b => b.setAttribute('aria-pressed', String((store.get('contrast') || 'normal') === b.dataset.contrast)));
      $$('[data-motion]', panel).forEach(b => b.setAttribute('aria-pressed', String((store.get('motion') || 'on') === b.dataset.motion)));
    };
    btn.addEventListener('click', () => { const o = panel.classList.toggle('open'); btn.setAttribute('aria-expanded', o); if (o) panel.querySelector('button').focus(); });
    panel.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.scale) store.set('scale', b.dataset.scale);
      if (b.dataset.contrast) store.set('contrast', b.dataset.contrast);
      if (b.dataset.motion) store.set('motion', b.dataset.motion);
      if (b.id === 'read-aloud') return readAloud(b);
      if (b.id === 'a11y-close') { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); return; }
      applyPrefs(); sync();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
    document.addEventListener('click', e => { if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    sync();
  }

  // Read the page aloud with the browser's own voice, paragraph by paragraph, highlighting as it goes.
  let speaking = false;
  function readAloud(b) {
    const s = window.speechSynthesis;
    if (!s) { toast('Read aloud is not supported in this browser'); return; }
    if (speaking) { s.cancel(); speaking = false; b.textContent = 'Read this page aloud'; $$('.reading').forEach(e => e.classList.remove('reading')); return; }
    const parts = $$('main h1, main h2, main h3, main p, main li, main dd').filter(e => e.offsetParent && e.textContent.trim());
    if (!parts.length) return;
    speaking = true; b.textContent = 'Stop reading';
    let i = 0;
    const next = () => {
      $$('.reading').forEach(e => e.classList.remove('reading'));
      if (!speaking || i >= parts.length) { speaking = false; b.textContent = 'Read this page aloud'; return; }
      const el = parts[i++]; el.classList.add('reading'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const u = new SpeechSynthesisUtterance(el.textContent.trim()); u.lang = 'en-IN'; u.rate = 0.95; u.onend = next; u.onerror = next; s.speak(u);
    };
    next();
  }

  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function initNav() {
    const m = $('#menu-btn'); if (!m) return;
    m.addEventListener('click', () => { const o = document.body.classList.toggle('nav-open'); m.setAttribute('aria-expanded', o); });
    $$('.nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
  }

  function initReveal() {
    const els = $$('.reveal'); if (!els.length) return;
    if (!('IntersectionObserver' in window) || root.dataset.motion === 'off') { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }

  function shelfButtons() {
    $$('[data-shelf]').forEach(nav => {
      const row = document.getElementById(nav.dataset.shelf);
      nav.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; row.scrollBy({ left: (b.dataset.dir === 'next' ? 1 : -1) * row.clientWidth * 0.85, behavior: 'smooth' }); });
    });
  }

  /* ---------- HOME ---------- */
  function home() {
    const rot = $('#rot');
    if (rot) {
      const lines = ['My tools to thrive', 'My safe space for self-care', 'Discovering is empowering', 'Unlocking my full potential', 'Success starts with self-care', 'Feeling fit, mentally too!'];
      let i = 0;
      setInterval(() => { if (document.hidden || root.dataset.motion === 'off') return; i = (i + 1) % lines.length; rot.innerHTML = `<span>${lines[i]}</span>`; }, 3200);
    }
    const f = $('#hero-search');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); const q = $('#q', f).value.trim(); location.href = 'library.html' + (q ? '?q=' + encodeURIComponent(q) : ''); });
    load().then(d => {
      const total = d.reduce((a, b) => a + b.v, 0);
      const st = $('#stat-res'); if (st) st.textContent = d.length;
      const sv = $('#stat-views'); if (sv) sv.textContent = Math.floor(total / 1000) + 'k+';
      const counts = {}; d.forEach(x => counts[x.th] = (counts[x.th] || 0) + 1);
      const doors = $('#doors');
      if (doors) doors.innerHTML = THEMES.filter(t => t.name !== 'General').map(t => `<a class="door reveal" style="--c:${t.c}" href="library.html?theme=${encodeURIComponent(t.name)}"><span class="ic" aria-hidden="true">${t.ic}</span><span><h3>${esc(t.short)}</h3><p>${esc(t.blurb)}</p></span><span class="count">${counts[t.name] || 0} resources</span></a>`).join('');
      const feat = (fmts) => d.filter(x => x.feat != null && fmts.includes(x.f)).sort((a, b) => a.feat - b.feat);
      const put = (id, list) => { const el = document.getElementById(id); if (el) el.innerHTML = list.map(card).join(''); };
      put('row-videos', feat(['Video']));
      put('row-info', feat(['Infographic']));
      put('row-read', feat(['Worksheet', 'Article']));
      const lc = {}; d.forEach(x => lc[x.l] = (lc[x.l] || 0) + 1);
      const langs = $('#langs');
      if (langs) langs.innerHTML = Object.keys(LANGS).map(l => `<a href="library.html?lang=${l}"><span>${LANGS[l]}</span>${l !== LANGS[l] ? l : ''} <small>${lc[l] || 0}</small></a>`).join('');
      initReveal();
    });
  }

  /* ---------- LIBRARY ---------- */
  function library() {
    const P = new URLSearchParams(location.search);
    const state = { q: P.get('q') || '', theme: P.get('theme') || '', f: P.get('format') || '', lang: P.get('lang') || store.get('lang') || '', sort: P.get('sort') || 'popular' };
    const qEl = $('#lq'), grid = $('#grid'), cnt = $('#count');
    qEl.value = state.q;
    load().then(d => {
      const themeChips = $('#theme-chips');
      const counts = {}; d.forEach(x => counts[x.th] = (counts[x.th] || 0) + 1);
      themeChips.innerHTML = `<button class="chip" data-theme="">All topics</button>` + THEMES.filter(t => counts[t.name]).map(t => `<button class="chip" data-theme="${esc(t.name)}"><span aria-hidden="true">${t.ic}</span>${esc(t.short)} <span class="n">${counts[t.name]}</span></button>`).join('');
      const fmtChips = $('#fmt-chips');
      fmtChips.innerHTML = ['', 'Video', 'Article', 'Worksheet', 'Infographic'].map(f => `<button class="chip" data-f="${f}">${f ? ICON[f].replace('<svg', '<svg width="16" height="16"') : ''}${f ? f + 's' : 'All formats'}</button>`).join('');
      const langSel = $('#lang'); langSel.innerHTML = `<option value="">All languages</option>` + Object.keys(LANGS).map(l => `<option value="${l}">${LANGS[l]}${l !== LANGS[l] ? ' · ' + l : ''}</option>`).join('');
      langSel.value = state.lang; $('#sort').value = state.sort;

      const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, ' ');
      const syn = { exam: 'exam anxiety study', sad: 'depression mood emotions', stress: 'worry anxiety', friend: 'supporting friendship peer', sleep: 'sleep', suicide: 'suicidal hold on 600 secs lifeline', angry: 'anger', anger: 'anger', confidence: 'confidence self', breakup: 'breakup', bully: 'bullying', time: 'time procrastination', career: 'career', help: 'help reaching counselling' };
      function render() {
        $$('[data-theme]', themeChips).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === state.theme)));
        $$('[data-f]', fmtChips).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === state.f)));
        const words = norm(state.q).split(/\s+/).filter(Boolean);
        let list = d.filter(x => (!state.theme || x.th === state.theme) && (!state.f || x.f === state.f) && (!state.lang || x.l === state.lang));
        if (words.length) {
          list = list.map(x => {
            const hay = norm(`${x.t} ${x.th} ${x.f} ${x.l} ${themeOf(x.th).short}`);
            let score = 0;
            words.forEach(w => { if (hay.includes(w)) score += 3; else if (syn[w] && syn[w].split(' ').some(s => hay.includes(s))) score += 1; });
            return [x, score];
          }).filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).map(p => p[0]);
        }
        if (!words.length || state.sort !== 'popular') {
          const by = { popular: (a, b) => b.v - a.v, short: (a, b) => (a.m || 99) - (b.m || 99), az: (a, b) => a.t.localeCompare(b.t) }[state.sort];
          list = list.slice().sort(by);
        }
        grid.innerHTML = list.map(card).join('');
        $('#empty').hidden = list.length > 0;
        cnt.textContent = `${list.length} ${list.length === 1 ? 'resource' : 'resources'}`;
        const u = new URLSearchParams();
        if (state.q) u.set('q', state.q); if (state.theme) u.set('theme', state.theme); if (state.f) u.set('format', state.f); if (state.lang) u.set('lang', state.lang); if (state.sort !== 'popular') u.set('sort', state.sort);
        history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
        const parts = [state.theme && themeOf(state.theme).short, state.f && state.f + 's', state.lang && LANGS[state.lang]].filter(Boolean);
        $('#active').textContent = parts.length ? 'Showing ' + parts.join(' · ') : '';
        $('#clear').hidden = !(state.q || state.theme || state.f || state.lang);
      }
      themeChips.addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (b) { state.theme = b.dataset.theme; render(); } });
      fmtChips.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { state.f = b.dataset.f; render(); } });
      langSel.addEventListener('change', () => { state.lang = langSel.value; store.set('lang', state.lang); render(); });
      $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
      let tm; qEl.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { state.q = qEl.value.trim(); render(); }, 120); });
      $('#lib-search').addEventListener('submit', e => e.preventDefault());
      const clear = () => { Object.assign(state, { q: '', theme: '', f: '', lang: '' }); qEl.value = ''; langSel.value = ''; store.set('lang', ''); render(); };
      $('#clear').addEventListener('click', clear); $('#empty-clear').addEventListener('click', clear);
      render();
      $$('.chips [aria-pressed="true"]').forEach(b => { const r = b.parentElement; r.scrollLeft = b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2; });
    });
  }

  /* ---------- RESOURCE ---------- */
  function resource() {
    const id = new URLSearchParams(location.search).get('id');
    load().then(d => {
      const it = d.find(x => x.id === id);
      const main = $('#res');
      if (!it) { main.innerHTML = `<div class="empty"><b>We couldn't find that resource</b>It may have moved. <a href="library.html">Browse the whole library</a>.</div>`; return; }
      const t = themeOf(it.th);
      document.title = `${it.t} · MyWellBeingShelf`;
      $('#crumb-theme').innerHTML = `<a href="library.html?theme=${encodeURIComponent(it.th)}">${esc(t.short)}</a>`;
      $('#crumb-title').textContent = it.t;
      let media;
      if (it.vid) {
        media = `<div class="res-media video" id="player"><button class="facade" id="play" aria-label="Play video: ${esc(it.t)}">
          ${it.img ? `<img src="${it.img}" alt=""><img class="poster" src="${it.img}" alt="">` : ''}
          <span class="pbtn">${ICON.play}</span><span class="hint">Plays from Vimeo · ${it.m ? it.m + ' min' : ''}</span></button></div>`;
      } else {
        media = `<div class="res-media doc">${it.img ? `<img src="${it.img}" alt="Cover of ${esc(it.t)}" width="425" height="600">` : ''}
          <div class="acts"><span class="kicker">${esc(it.f)} · PDF</span><h2 style="font-size:1.4rem">${VERB[it.f] || 'Open'} it now</h2>
          <p style="color:var(--muted);margin:0 0 6px">${it.f === 'Worksheet' ? 'Print it, or fill it in on your phone. Take your time.' : 'Opens in a new tab, so you can come back to this page.'}</p>
          <a class="btn btn-sun" href="${esc(it.pdf)}" target="_blank" rel="noopener">${ICON.Article.replace('<svg', '<svg aria-hidden="true"')}Open the ${esc(it.f.toLowerCase())}</a>
          ${it.dl ? `<a class="btn btn-ghost" href="${esc(it.dl)}" download>Download PDF</a>` : ''}
          <button class="btn btn-ghost" id="preview" type="button">Preview here</button></div></div>`;
      }
      main.innerHTML = `${media}
        <aside><span class="kicker">${t.ic} ${esc(t.short)}</span><h1>${esc(it.t)}</h1>
          <dl class="facts"><dt>Format</dt><dd>${esc(it.f)}</dd>${it.m ? `<dt>Time</dt><dd>About ${it.m} minute${it.m > 1 ? 's' : ''}</dd>` : ''}<dt>Language</dt><dd>${esc(LANGS[it.l])}${it.l !== 'English' ? ' (' + it.l + ')' : ''}</dd><dt>Viewed</dt><dd>${it.v.toLocaleString('en-IN')} times</dd></dl>
          <p style="color:var(--ink-2)">${esc(t.blurb)}</p>
          <div class="share"><button class="btn btn-ink" id="share" type="button">Share with a friend</button><a class="btn btn-ghost" href="library.html?theme=${encodeURIComponent(it.th)}">More on this topic</a></div>
        </aside>`;
      const pb = $('#play');
      if (pb) pb.addEventListener('click', () => {
        $('#player').innerHTML = `<iframe src="https://player.vimeo.com/video/${it.vid.id}?h=${it.vid.h}&autoplay=1&dnt=1&title=0&byline=0&portrait=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(it.t)}"></iframe>`;
      });
      const pv = $('#preview');
      if (pv) pv.addEventListener('click', () => { $('#pdfwrap').innerHTML = `<iframe class="pdf-frame" src="${esc(it.pdf)}#view=FitH" title="${esc(it.t)} (PDF)"></iframe>`; pv.remove(); $('#pdfwrap iframe').scrollIntoView({ behavior: 'smooth' }); });
      $('#share').addEventListener('click', async () => {
        const data = { title: it.t, text: `${it.t} · a free ${it.f.toLowerCase()} from MyWellBeingShelf`, url: location.href };
        if (navigator.share) { try { await navigator.share(data); } catch {} }
        else { try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { toast(location.href); } }
      });
      const same = d.filter(x => x.id !== it.id && x.th === it.th && x.l === it.l).sort((a, b) => b.v - a.v).slice(0, 8);
      const also = same.length ? same : d.filter(x => x.id !== it.id && x.th === it.th).slice(0, 8);
      $('#related').innerHTML = also.map(card).join('');
      $('#related-title').textContent = `More in ${t.short.toLowerCase()}`;
    });
  }

  /* ---------- YOUTH STATION ---------- */
  function youth() {
    fetch('youth.json').then(r => r.json()).then(groups => {
      const all = [];
      const nav = $('#album-nav'), wrap = $('#albums');
      nav.innerHTML = groups.map((g, i) => `<a class="chip" href="#a${i}">${esc(g.title.replace(/Campus Campaigns? by Youth Champions/, 'Campus campaign'))}</a>`).join('');
      wrap.innerHTML = groups.map((g, gi) => `<section class="album" id="a${gi}"><h2>${esc(g.title)} <small>${g.photos.length} photos</small></h2><div class="masonry">${g.photos.map(p => { const i = all.push({ ...p, g: g.title }) - 1; return `<button type="button" data-i="${i}" aria-label="Open photo ${i + 1} from ${esc(g.title)}"><img src="img/youth/${p.n}-s.webp" alt="" loading="lazy" decoding="async" width="520" height="${Math.round(520 * p.h / p.w)}"></button>`; }).join('')}</div></section>`).join('');
      const lb = $('#lightbox'), img = $('#lb-img'), cap = $('#lb-cap'); let cur = 0, last = null;
      const show = i => { cur = (i + all.length) % all.length; const p = all[cur]; img.src = `img/youth/${p.n}.webp`; img.alt = `Photo from ${p.g}`; cap.textContent = `${p.g} · ${cur + 1} of ${all.length}`; };
      const open = i => { last = document.activeElement; show(i); lb.classList.add('open'); $('.lb-close', lb).focus(); document.body.style.overflow = 'hidden'; };
      const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); };
      wrap.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) open(+b.dataset.i); });
      $('.lb-prev', lb).onclick = () => show(cur - 1); $('.lb-next', lb).onclick = () => show(cur + 1); $('.lb-close', lb).onclick = close;
      lb.addEventListener('click', e => { if (e.target === lb) close(); });
      document.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
      let x0 = null; lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
      lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    });
  }

  /* ---------- feedback (concept: nothing is sent) ---------- */
  function feedback() {
    const f = $('#feedback'); if (!f) return;
    f.addEventListener('submit', e => { e.preventDefault(); if (!f.reportValidity()) return; $('.ok', f).style.display = 'block'; f.reset(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initA11y(); initNav(); shelfButtons(); feedback();
    const page = document.body.dataset.page;
    ({ home, library, resource, youth }[page] || initReveal)();
    if (page !== 'home') initReveal();
  });
})();
