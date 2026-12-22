(function () {
  const $ = id => document.getElementById(id);
  const s = VU.status(), st = $('st'); st.querySelector('span').textContent = s.text; if (!s.open) st.classList.add('off');
  $('hrs').textContent = VU.hours; $('mp').href = VU.maps; $('zm').href = VU.zomato; $('gr').href = VU.maps;
  // Welcome in the languages of Mangaluru
  const G = [['ಸ್ವಾಗತ', 'Swagata · welcome, in Kannada', 1], ['Bale', 'come in, in Tulu', 0], ['Welcome', 'to an old Mangalore home', 0]]; let gi = 0;
  setInterval(() => { gi = (gi + 1) % G.length; const w = $('gw'), m = $('gm'); w.style.opacity = m.style.opacity = 0;
    setTimeout(() => { w.textContent = G[gi][0]; w.classList.toggle('kn', !!G[gi][2]); m.textContent = G[gi][1]; w.style.opacity = m.style.opacity = 1; }, 500); }, 3600);
  // The brass bell: rings with a synthesised bell tone
  let ac; const bell = $('bell'), toast = $('toast'); let tt;
  bell.onclick = () => {
    bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring');
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
      [[880, .5], [1320, .25], [2210, .12], [2960, .06]].forEach(([f, g]) => { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; o.type = 'sine';
        v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * .5, t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + 2.2); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + 2.3); });
    } catch (e) {}
    toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 5200);
  };
  // A day at the villa
  const D = [
    { t: '9:30 am', k: 'Morning', img: 'breakfast', h: 'Slow start, strong Kahwah.', p: 'The house is quiet and the light comes in low through the jaali. A good hour for breakfast and the newspaper.', o: [['Kochi Kahwah', 150], ['English breakfast', 320], ['Irani omelette', 300]], sun: [40, 82] },
    { t: '12:30 pm', k: 'Lunch', img: 'burger-garden', h: 'Lunch, the Mangalore way.', p: 'Ghee roast masala in a burger, with something cold and sour to cut through it. Kokum is the coast\'s answer to the heat.', o: [['Ghee roast burger', 240], ['Kokum mint cooler', 240], ['Sweet potato fries', 200]], sun: [200, 18] },
    { t: '4:00 pm', k: 'Verandah hour', img: 'tiramisu-lime', h: 'Verandah hour.', p: 'Find a chair by the pillars, order something sweet and let the afternoon stretch out.', o: [['Tiramisu', 250], ['Hazelnut filter coffee', 150], ['Lemon mint cooler', 200]], sun: [320, 55] },
    { t: '7:30 pm', k: 'Lamps on', img: 'night', h: 'When the lamps come on.', p: 'The tiled roof glows, the garden goes dark, and dinner turns into one more round of iced tea.', o: [['Ghee roast momos', 240], ['Hibiscus iced tea', 240], ['Creamy butter garlic pasta', 280]], sun: [380, 104] },
  ];
  const fr = $('frame'); fr.innerHTML = D.map((d, i) => `<img src="img/${d.img}.jpg" alt="" ${i ? 'loading="lazy"' : ''}>`).join('');
  $('slots').innerHTML = D.map((d, i) => `<button class="slot" data-i="${i}" aria-pressed="false"><b>${d.t}</b>${d.k}</button>`).join('');
  function pick(i) { const d = D[i];
    document.querySelectorAll('.slot').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
    fr.querySelectorAll('img').forEach((m, k) => m.classList.toggle('on', k === i));
    const sun = $('sun'); sun.setAttribute('cx', d.sun[0]); sun.setAttribute('cy', d.sun[1]); sun.setAttribute('fill', i === 3 ? '#e8e3d6' : '#f4c784');
    $('dtext').innerHTML = `<div class="eyebrow" style="color:#f4c784">${d.t}</div><h3>${d.h}</h3><p>${d.p}</p><div class="order">${d.o.map(([n, p]) => `<span>${n}<b>₹${p}</b></span>`).join('')}</div>
      <p style="margin-top:20px"><a class="btn" href="reserve/?time=${encodeURIComponent(d.t)}">Book for ${d.t}</a></p>`; }
  document.querySelectorAll('.slot').forEach(b => b.onclick = () => pick(+b.dataset.i));
  // start at whatever part of the day it is in Mangaluru
  const h = new Date(Date.now() + 330 * 60e3).getUTCHours(); pick(h < 12 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3);
  // gallery with lightbox
  const P = ['front', 'pillars', 'flatlay', 'hall', 'matcha', 'window', 'pancakes', 'verandah2', 'lime', 'corridor', 'sourdough', 'shelf', 'duo', 'dusk', 'cappuccino', 'steps'];
  $('gal').innerHTML = P.map((p, i) => `<button data-i="${i}" aria-label="Open photo ${i + 1}"><img src="img/${p}.jpg" alt="" loading="lazy"></button>`).join('');
  let li = 0; const lb = $('lb'), lbi = $('lbi'); const show = i => { li = (i + P.length) % P.length; lbi.src = `img/${P[li]}.jpg`; lb.classList.add('on'); };
  $('gal').querySelectorAll('button').forEach(b => b.onclick = () => show(+b.dataset.i));
  $('lbx').onclick = () => lb.classList.remove('on'); $('lbp').onclick = () => show(li - 1); $('lbn').onclick = () => show(li + 1);
  lb.onclick = e => { if (e.target === lb) lb.classList.remove('on'); };
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowLeft') show(li - 1); if (e.key === 'ArrowRight') show(li + 1); });
})();
