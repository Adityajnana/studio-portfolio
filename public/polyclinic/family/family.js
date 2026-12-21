(function () {
  const H = CareKit; H.fillName();
  const s = H.status(), st = document.getElementById('st'); st.textContent = s.text; if (!s.open) st.classList.add('off');
  document.getElementById('clinicL').textContent = 'Walk in or book a time at ' + CLINIC.address + '.';
  const chip = x => `<a class="chip" href="book/?s=${x.id}">${x.icon} ${x.id}</a>`;
  document.getElementById('lc').innerHTML = SERVICES.filter(x => x.modes.includes('clinic')).map(chip).join('');
  document.getElementById('lo').innerHTML = SERVICES.filter(x => x.modes.includes('online')).map(chip).join('');
  // Body spots: each body area points to one service (rename when the client's services are confirmed)
  const SPOTS = [{ id: 'A1', x: 255, y: 88, area: 'Head and mind' }, { id: 'A2', x: 200, y: 235, area: 'Heart and chest' }, { id: 'A3', x: 200, y: 300, area: 'Tummy' }, { id: 'A4', x: 306, y: 318, area: 'Bones and joints' }, { id: 'A5', x: 94, y: 318, area: 'Skin' }];
  const g = document.getElementById('spots'), card = document.getElementById('card');
  g.innerHTML = SPOTS.map((p, i) => `<g class="spot" tabindex="0" role="button" aria-label="${p.area}: service ${p.id}" data-i="${i}"><circle class="r" cx="${p.x}" cy="${p.y}" r="16" style="animation-delay:${i * .35}s"/><circle class="c" cx="${p.x}" cy="${p.y}" r="16"/><text x="${p.x}" y="${p.y}">${p.id}</text></g>`).join('');
  let who = 'me';
  const show = i => {
    const p = SPOTS[i], sv = H.service(p.id);
    g.querySelectorAll('.spot').forEach(x => x.classList.toggle('on', +x.dataset.i === i));
    document.getElementById('ci').textContent = sv.icon; document.getElementById('ct').textContent = p.area + ' · ' + sv.id; document.getElementById('cp').textContent = sv.line;
    document.getElementById('cg').innerHTML = sv.modes.map(m => `<span class="tag">${H.MODES[m]}</span>`).join('');
    document.getElementById('cb').href = `book/?s=${sv.id}&w=${who}`; card.classList.add('on'); document.getElementById('tip').style.opacity = 0;
  };
  g.querySelectorAll('.spot').forEach(x => { x.onclick = () => show(+x.dataset.i); x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(+x.dataset.i); } }; });
  document.getElementById('cx').onclick = () => { card.classList.remove('on'); g.querySelectorAll('.spot').forEach(x => x.classList.remove('on')); };
  // "For me / my child / a parent" reshapes the figure
  const fig = document.getElementById('fig'), hair = document.getElementById('hair'), gl = document.getElementById('gl2');
  document.querySelectorAll('.who button').forEach(b => b.onclick = () => {
    who = b.dataset.w; document.querySelectorAll('.who button').forEach(x => x.setAttribute('aria-pressed', x === b));
    fig.style.transform = who === 'child' ? 'scale(.78)' : 'none';
    hair.setAttribute('fill', who === 'parent' ? '#c9c2cf' : '#3a2b3f'); gl.setAttribute('opacity', who === 'parent' ? 1 : 0);
    document.getElementById('bookFor').href = 'book/?w=' + who; const cb = document.getElementById('cb'); cb.href = cb.href.replace(/w=\w+/, 'w=' + who);
  });
  // gentle hint: the first spot pulses into view if nobody taps within a few seconds
  setTimeout(() => { if (!card.classList.contains('on') && innerWidth > 860 && !H.reduced()) show(1); }, 5000);
})();
