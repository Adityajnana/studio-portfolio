// Tiny deterministic timeline: seek(t) places every element for time t (seconds).
const STAGE = document.getElementById('stage');
const TRACKS = [];
const EASE = {
  lin: x => x, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x,
  io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  back: x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
};
function el(html, css = '', parent = STAGE) {
  const d = document.createElement('div'); d.className = 'el'; d.innerHTML = html; d.style.cssText = css; parent.appendChild(d);
  const tr = { el: d, keys: {} }; TRACKS.push(tr); d._tr = tr; return d;
}
// key(el, prop, t, value, ease) — ease applies to the segment arriving at this key
function key(d, prop, t, v, ease = 'out') { (d._tr.keys[prop] = d._tr.keys[prop] || []).push([t, v, ease]); return d; }
function val(keys, t, def) {
  if (!keys) return def; keys.sort((a, b) => a[0] - b[0]);
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i]; return v0 + (v1 - v0) * EASE[e]((t - t0) / (t1 - t0)); }
  return keys[keys.length - 1][1];
}
// entrance / exit helpers
function enter(d, t, kind = 'up', dur = .5) {
  key(d, 'o', t, 0, 'lin'); key(d, 'o', t + dur * .7, 1, 'lin');
  if (kind === 'up') { key(d, 'y', t, 40); key(d, 'y', t + dur, 0); }
  if (kind === 'down') { key(d, 'y', t, -40); key(d, 'y', t + dur, 0); }
  if (kind === 'pop') { key(d, 's', t, .6); key(d, 's', t + dur, 1, 'back'); }
  if (kind === 'left') { key(d, 'x', t, 60); key(d, 'x', t + dur, 0); }
  if (kind === 'right') { key(d, 'x', t, -60); key(d, 'x', t + dur, 0); }
  return d;
}
function exit(d, t, kind = 'fade', dur = .35) {
  key(d, 'o', t, 1, 'lin'); key(d, 'o', t + dur, 0, 'lin');
  if (kind === 'up') { key(d, 'y', t, 0); key(d, 'y', t + dur, -40, 'in'); }
  if (kind === 'down') { key(d, 'y', t, 0); key(d, 'y', t + dur, 60, 'in'); }
  if (kind === 'shrink') { key(d, 's', t, 1); key(d, 's', t + dur, .8, 'in'); }
  return d;
}
function seek(t) {
  for (const tr of TRACKS) {
    const k = tr.keys, o = val(k.o, t, 1), x = val(k.x, t, 0), y = val(k.y, t, 0), s = val(k.s, t, 1), r = val(k.r, t, 0);
    tr.el.style.opacity = o; tr.el.style.visibility = o < .001 ? 'hidden' : 'visible';
    tr.el.style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`;
    if (k.sy) { const img = tr.el.querySelector('.scroll'); if (img) img.style.transform = `translateY(${-val(k.sy, t, 0)}px)`; }
    if (k.w) tr.el.style.width = val(k.w, t, 0) + '%';
    if (k.type) { const n = Math.round(val(k.type, t, 0)); const full = tr.el.dataset.full; tr.el.querySelector('.typed').textContent = full.slice(0, n); }
  }
  document.querySelectorAll('[data-from]').forEach(e => { // number counters
    const a = +e.dataset.from, b = +e.dataset.to, t0 = +e.dataset.t0, t1 = +e.dataset.t1; const p = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    e.textContent = (e.dataset.pre || '') + Math.round(a + (b - a) * EASE.out(p)).toLocaleString('en-IN') + (e.dataset.post || '');
  });
}
// phone with a scrolling real screenshot
function phone(src, css, w = 290) {
  return el(`<div class="phone" style="width:${w}px;height:${Math.round(w * 2.05)}px"><div class="notch"></div><div class="screen"><img class="scroll" src="${src}" style="width:100%"></div></div>`, css);
}
// tap ripple at x,y (stage px) at time t
function tap(x, y, t) {
  const d = el('<div class="tap"></div>', `left:${x - 30}px;top:${y - 30}px`);
  key(d, 'o', t - .01, 0, 'lin'); key(d, 'o', t, .9, 'lin'); key(d, 'o', t + .45, 0, 'lin'); key(d, 's', t, .3); key(d, 's', t + .45, 1.4); return d;
}
window.seek = seek;
