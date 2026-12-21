(function () {
  const H = CareKit; H.fillName(); document.getElementById('yr').textContent = new Date().getFullYear();
  const st = H.status(), se = document.getElementById('st'); se.querySelector('span').textContent = st.text; if (!st.open) se.classList.add('off');
  const hd = document.getElementById('hd'); addEventListener('scroll', () => hd.classList.toggle('solid', scrollY > 40), { passive: true });
  // services: one row each, details revealed on demand (progressive disclosure)
  const svc = document.getElementById('svc');
  svc.innerHTML = SERVICES.map((s, i) => `<div class="row reveal"><button aria-expanded="false" aria-controls="m${i}"><span class="id">${s.id}</span><span class="t">${s.line}</span><span class="modes">${Object.keys(H.MODES).map(m => `<span class="${s.modes.includes(m) ? 'on' : ''}">${H.MODES[m]}</span>`).join('')}</span><span class="pl" aria-hidden="true">+</span></button>
    <div class="more" id="m${i}"><div><div class="in"><span>Longer description of ${s.id}: who it is for, what to expect, how long it takes.</span><a class="btn" href="book/?s=${s.id}">Book ${s.id}</a></div></div></div></div>`).join('');
  svc.querySelectorAll('.row button').forEach(b => b.addEventListener('click', () => { const r = b.parentNode, o = !r.classList.contains('open'); svc.querySelectorAll('.row').forEach(x => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); }); if (o) { r.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }));
  // week strip
  const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today = new Date(Date.now() + 330 * 60e3).getUTCDay();
  document.getElementById('week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<div class="${CLINIC.days.includes(d) ? 'on' : ''} ${d === today ? 'today' : ''}">${DN[d]}<b>${CLINIC.days.includes(d) ? '10–7' : '—'}</b></div>`).join('');
  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));

  // ---- the living pulse: a slow breathing light (4 s in, 6 s out) that follows you, then settles ----
  const cv = document.getElementById('pulse'), cx = cv.getContext('2d'), br = document.getElementById('breath');
  let W, Hh, dpr, ox, oy, tx, ty, energy = 0, rings = [], ripples = [], last = 0;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); const mob = W < 820; tx = ox = W * (mob ? .5 : .72); ty = oy = Hh * (mob ? .32 : .5); }
  size(); addEventListener('resize', size);
  const home = () => ({ x: W * (W < 820 ? .5 : .72), y: Hh * (W < 820 ? .32 : .5) });
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); if (e.clientY > r.bottom) return; tx = e.clientX - r.left; ty = e.clientY - r.top; energy = Math.min(1, energy + .04); if (Math.random() < .25) ripples.push({ x: tx, y: ty, r: 4, a: .35 }); }, { passive: true });
  const CYCLE = 10; // seconds: 4 in, 6 out
  function breath(t) { const p = (t % CYCLE); return p < 4 ? .5 - .5 * Math.cos(Math.PI * p / 4) : .5 + .5 * Math.cos(Math.PI * (p - 4) / 6); }
  let phaseIn = null;
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    energy *= .985; // settles when you stop moving
    const h = home(); const ax = energy > .05 ? tx : h.x, ay = energy > .05 ? ty : h.y;
    ox += (ax - ox) * .03; oy += (ay - oy) * .03;
    const b = breath(t), R = Math.min(W, Hh) * (.16 + .06 * b) * (W < 820 ? .9 : 1);
    cx.clearRect(0, 0, W, Hh);
    // soft halo
    const g = cx.createRadialGradient(ox, oy, 0, ox, oy, R * 3.2); g.addColorStop(0, 'rgba(143,174,156,' + (.32 + .1 * b) + ')'); g.addColorStop(1, 'rgba(143,174,156,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(ox, oy, R * 3.2, 0, 7); cx.fill();
    // orb
    const g2 = cx.createRadialGradient(ox - R * .35, oy - R * .4, R * .1, ox, oy, R); g2.addColorStop(0, '#f4f8f3'); g2.addColorStop(.55, '#bcd3c5'); g2.addColorStop(1, '#5e8a77'); cx.fillStyle = g2; cx.beginPath(); cx.arc(ox, oy, R, 0, 7); cx.fill();
    // ring released at the top of each breath
    const ph = (t % CYCLE) < 4; if (ph !== phaseIn) { phaseIn = ph; if (!ph) rings.push({ r: R, a: .5 }); br.textContent = ph ? 'Breathe in' : 'Breathe out'; }
    rings = rings.filter(r => r.a > .01); rings.forEach(r => { r.r += 60 * dt * (1 + energy); r.a *= .985; cx.strokeStyle = 'rgba(36,69,59,' + r.a + ')'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(ox, oy, r.r, 0, 7); cx.stroke(); });
    ripples = ripples.filter(r => r.a > .01); ripples.forEach(r => { r.r += 40 * dt; r.a *= .95; cx.strokeStyle = 'rgba(185,143,69,' + r.a + ')'; cx.lineWidth = 1; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 7); cx.stroke(); });
    br.style.left = ox + 'px'; br.style.top = (oy + R + 26) + 'px'; br.style.opacity = energy > .4 ? .3 : 1;
    if (!H.reduced()) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
