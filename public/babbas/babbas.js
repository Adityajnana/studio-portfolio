/* Babbas concept redesign · shared config, header, footer, WhatsApp hand-off */
window.BB = {
  // Until the owner agrees, bookings must NOT reach the real shop. Leave empty to show a preview instead
  // of opening WhatsApp; set to a number with country code (e.g. '9198xxxxxxxx') to open WhatsApp.
  BOOKING_WHATSAPP: '',
  name: 'Babbas Cafe & Ice Cream Parlour',
  phone: '+91 87626 53456', tel: '+918762653456',
  address: 'A1–A3, Shivadhama Arindam Building, opposite Bhujanga Park, Ajjarkad, Brahmagiri, Udupi 576101',
  landmark: 'Opposite Bhujanga Park, Ajjarkad',
  instagram: 'https://www.instagram.com/babbascafe/',
  maps: 'https://maps.google.com/maps?cid=10539995216875678830',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=13.3304621,74.7446673',
  lat: 13.3304621, lng: 74.7446673,
  open: [10, 30], close: [23, 0],       // [CONFIRM] Google/Zomato say 11 pm, Justdial 11:30 pm
  chaat: [[12, 30], [22, 30]],
  hoursText: '10:30 AM – 11 PM daily',
  parcel: 10
};
(() => {
  const B = window.BB;
  const ist = () => { const d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000); return d.getHours() * 60 + d.getMinutes(); };
  const m = ([h, mm]) => h * 60 + mm;
  B.now = ist;
  B.isOpen = () => { const t = ist(); return t >= m(B.open) && t < m(B.close); };
  B.chaatOn = () => { const t = ist(); return t >= m(B.chaat[0]) && t < m(B.chaat[1]); };
  B.rs = n => '₹' + n.toLocaleString('en-IN');
  if (ist() >= 18 * 60 || ist() < 6 * 60) document.body.classList.add('night');

  const here = location.pathname.includes('/menu') ? 'menu' : 'home';
  const ico = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  };
  const H = here === 'menu' ? '../' : '';
  document.body.insertAdjacentHTML('afterbegin',
    `<div class="concept"><b>Concept redesign by Navanta.</b> Not the official Babbas website. Prices and hours shown are to be confirmed.</div>
     <header class="hd"><div class="wrap"><a class="brand" href="${H || './'}" aria-label="Babbas home"><img src="${H}img/logo.png" alt="Babbas" width="71" height="52"></a>
     <nav class="nav" aria-label="Main"><a href="${H}menu/" ${here === 'menu' ? 'aria-current="page"' : ''}>Menu</a><a href="${H}#lab">Scoop Lab</a><a href="${H}#celebrate">Celebrations</a><a href="${H}#visit">Visit</a>
     <a class="btn p" href="${H}#book">Book a table</a></nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend',
    `<footer class="ft"><div class="wrap">
      <div><img src="${H}img/logo.png" alt="Babbas" style="height:70px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.25));background:#fff6e5;border-radius:16px;padding:6px 10px"><p style="margin-top:14px;max-width:340px">${B.name}. ${B.landmark}, Udupi.</p></div>
      <div><h4>Visit</h4><p>${B.address}</p><p style="margin-top:8px"><a href="${B.directions}" target="_blank" rel="noopener">Get directions</a></p></div>
      <div><h4>Talk to Babba</h4><p><a href="tel:${B.tel}">${B.phone}</a></p><p><a href="${B.instagram}" target="_blank" rel="noopener">Instagram · @babbascafe</a></p><p style="margin-top:8px">Hours: ${B.hoursText} <small>(to be confirmed)</small></p></div>
      <p class="fine">Concept redesign by <a href="https://www.navantastudio.in">Navanta Studio</a> to show what's possible. Not the official Babbas website. Logo, mascot and photos belong to Babbas and are used only for this concept.</p>
     </div></footer>
     <nav class="mbar" aria-label="Quick actions"><a href="${H}menu/">${ico.menu}Menu</a><a class="b" href="${H}#book">${ico.book}Book</a><a href="#" data-wa="Hi Babbas! I have a question.">${ico.wa}WhatsApp</a><a href="${B.directions}" target="_blank" rel="noopener">${ico.pin}Directions</a></nav>
     <div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="in"><h3 id="shT">Request ready</h3><p id="shP"></p><pre id="shM"></pre><div class="note" id="shN"></div>
      <div class="row"><a class="btn w" id="shGo" target="_blank" rel="noopener">${ico.wa.replace('<svg', '<svg width="20" height="20"')} Send on WhatsApp</a><button class="btn o" id="shCopy">Copy message</button><button class="btn o" id="shX">Close</button></div></div></div>
     <div class="toast" id="toast" role="status"></div>`);

  B.toast = t => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2200); };
  // Hand a pre-written message to WhatsApp (or show it, while no demo number is set)
  B.send = (msg, title = 'Request ready', sub = 'Your table is confirmed once Babbas replies.') => {
    const s = document.getElementById('sheet'), go = document.getElementById('shGo');
    document.getElementById('shT').textContent = title; document.getElementById('shP').textContent = sub; document.getElementById('shM').textContent = msg;
    const n = document.getElementById('shN');
    if (B.BOOKING_WHATSAPP) { go.href = `https://wa.me/${B.BOOKING_WHATSAPP}?text=${encodeURIComponent(msg)}`; go.style.display = ''; n.style.display = 'none'; }
    else { go.style.display = 'none'; n.style.display = ''; n.innerHTML = '<b>Demo:</b> the WhatsApp number isn\'t connected yet. On the live site, this button opens WhatsApp with the message above already typed.'; }
    s.classList.add('show'); (B.BOOKING_WHATSAPP ? go : document.getElementById('shCopy')).focus();
  };
  const close = () => document.getElementById('sheet').classList.remove('show');
  document.getElementById('shX').onclick = close;
  document.getElementById('sheet').onclick = e => { if (e.target.id === 'sheet') close(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.getElementById('shCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(document.getElementById('shM').textContent).then(() => B.toast('Message copied'), () => B.toast('Copy not allowed here')); };
  document.addEventListener('click', e => { const a = e.target.closest('[data-wa]'); if (a) { e.preventDefault(); B.send(a.dataset.wa, 'Message Babbas', 'Opens WhatsApp with this message ready to send.'); } });

  // open-now badges
  document.querySelectorAll('[data-open]').forEach(el => { const o = B.isOpen(); el.classList.toggle('shut', !o);
    el.innerHTML = `<i></i>${o ? 'Open now' : 'Closed now · opens 10:30 AM'} <small>· hours to be confirmed</small>`; });
  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));
})();
