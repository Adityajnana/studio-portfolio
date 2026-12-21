(function () {
  const H = CareKit; H.fillName();
  const s = H.status(), st = document.getElementById('st'); st.querySelector('span').textContent = s.text; if (!s.open) st.classList.add('off');
  const hd = document.getElementById('hd'); addEventListener('scroll', () => hd.classList.toggle('solid', scrollY > 40), { passive: true });
  // ECG hero: the line draws itself, then keeps beating; the pointer raises the pulse
  const c = document.getElementById('ecg'), x = c.getContext('2d'); let W, Hh, dpr, t0 = performance.now(), rate = 1, mx = -1;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = c.width = innerWidth * dpr; Hh = c.height = c.offsetHeight * dpr; };
  size(); addEventListener('resize', size);
  c.parentElement.addEventListener('pointermove', e => { mx = e.clientX * dpr; rate = Math.min(1.8, rate + .02); });
  const beat = p => { // one heartbeat shape over p in [0,1)
    if (p < .1) return Math.sin(p / .1 * Math.PI) * .08; if (p < .16) return 0; if (p < .18) return -.12;
    if (p < .21) return 1; if (p < .24) return -.3; if (p < .28) return 0; if (p < .42) return Math.sin((p - .28) / .14 * Math.PI) * .18; return 0;
  };
  const red = H.reduced();
  function frame(now) {
    const el = (now - t0) / 1000; rate += (1 - rate) * .01;
    x.clearRect(0, 0, W, Hh);
    const mob = innerWidth < 860, base = Hh * (mob ? .93 : .7), amp = Hh * (mob ? .06 : .13), period = W / 3.2, speed = W * .18 * rate;
    const head = red ? W : Math.min(W, el * W * .55); // first draw across the screen
    const off = red ? 0 : el * speed;
    x.lineWidth = 2.2 * dpr; x.lineJoin = 'round';
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(62,240,195,0)'); g.addColorStop(mob ? .1 : .42, 'rgba(62,240,195,0)'); g.addColorStop(mob ? .5 : .62, 'rgba(62,240,195,.55)'); g.addColorStop(1, 'rgba(122,167,255,.9)');
    x.strokeStyle = g; x.shadowColor = 'rgba(62,240,195,.6)'; x.shadowBlur = 14 * dpr; x.beginPath();
    for (let px = 0; px <= head; px += 2 * dpr) {
      const ph = (((px + off) / period) % 1 + 1) % 1; const near = mx > 0 ? Math.max(0, 1 - Math.abs(px - mx) / (W * .15)) : 0;
      const y = base - beat(ph) * amp * (1 + near * .6); px ? x.lineTo(px, y) : x.moveTo(px, y);
    }
    x.stroke(); x.shadowBlur = 0;
    if (head < W && (!mob || head > W * .1)) { x.fillStyle = '#3ef0c3'; x.beginPath(); x.arc(head, base, 4 * dpr, 0, 7); x.fill(); }
    if (!red) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Scroll story: four steps pinned in place, with a progress ring
  const story = document.getElementById('story'), sts = [...story.querySelectorAll('.st')], dots = [...story.querySelectorAll('.dots i')], vp = document.getElementById('vp'), vi = document.getElementById('vi');
  const ICONS = [['?', 'Notice'], ['◉', 'Talk'], ['✚', 'See'], ['↻', 'Follow up']]; let cur = -1;
  function onScroll() {
    const r = story.getBoundingClientRect(), p = Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight))), i = Math.floor(p * 4);
    vp.style.strokeDashoffset = 1068 * (1 - (i + 1) / 4);
    if (i !== cur) { cur = i; sts.forEach((e, k) => e.classList.toggle('on', k === i)); dots.forEach((e, k) => e.classList.toggle('on', k <= i));
      vi.innerHTML = `<text x="200" y="215" font-size="96" fill="#3ef0c3">${ICONS[i][0]}</text><text x="200" y="275" font-size="18" fill="#93a1bd" letter-spacing="4">${ICONS[i][1].toUpperCase()}</text>`; }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // Services with one filter
  const grid = document.getElementById('grid');
  grid.innerHTML = SERVICES.map(v => `<a class="svc" href="book/?s=${v.id}" data-m="${v.modes.join(' ')}"><span class="go">↗</span><div class="id">${v.id}</div><p>${v.line}</p><div class="m">${v.modes.map(m => `<span>${H.MODES[m]}</span>`).join('')}</div></a>`).join('');
  grid.querySelectorAll('.svc').forEach(a => a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(); a.style.setProperty('--x', e.clientX - r.left + 'px'); a.style.setProperty('--y', e.clientY - r.top + 'px'); }));
  document.querySelectorAll('.filter button').forEach(b => b.onclick = () => { document.querySelectorAll('.filter button').forEach(y => y.setAttribute('aria-pressed', y === b)); grid.querySelectorAll('.svc').forEach(a => a.classList.toggle('hide', b.dataset.f !== 'all' && !a.dataset.m.includes(b.dataset.f))); });
  // Next free time + today's open hours bar
  const e = H.earliest(); if (e) { document.getElementById('next').textContent = e.slot.label; document.getElementById('nextd').textContent = H.dayLabel(e.day) + ' · in clinic or online'; document.getElementById('nextb').href = `book/?d=${e.day.iso}&t=${encodeURIComponent(e.slot.label)}`; }
  const o = CLINIC.open[0] * 60 + CLINIC.open[1], cl = CLINIC.close[0] * 60 + CLINIC.close[1], bo = document.getElementById('bo');
  bo.style.left = o / 1440 * 100 + '%'; bo.style.width = (cl - o) / 1440 * 100 + '%';
  const n = new Date(Date.now() + 330 * 60e3); document.getElementById('bn').style.left = (n.getUTCHours() * 60 + n.getUTCMinutes()) / 1440 * 100 + '%';
})();
