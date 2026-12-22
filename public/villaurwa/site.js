/* Shared details for every Villa Urwa page. Confirm the ⚠ items with the owner. */
window.VU = {
  name: 'Villa Urwa', sub: 'Cafe & Lounge',
  address: '1-S-28-1293, Urwa Market Road, next to Garden Manor, Ladyhill, Mangaluru 575006', // ⚠ door number: S-28 (Google) or S-18 (Zomato)
  phone: '+91 96334 90616', tel: '+919633490616',
  whatsapp: '919633490616',   // ⚠ confirm this number takes WhatsApp bookings
  email: '',                  // ⚠ add the café email to show "Send by email"
  open: [9, 30], close: [21, 30], // ⚠ Google: daily 9:30 am – 9:30 pm
  maps: 'https://www.google.com/maps/place/villa+urwa+mangalore/data=!4m2!3m1!1s0x3ba35b1e452d407b:0x4dfbdae8e67a80e3',
  instagram: 'https://www.instagram.com/villaurwamangalore/',
  zomato: 'https://www.zomato.com/mangalore/villa-urwa-cafe-lounge-1-lalbagh',
  district: 'https://www.district.in/dining/mangalore/villa-urwa-cafe-lounge-1-lalbagh',
  fssai: '21224204000996',
  rating: { score: '4.0', count: 267, source: 'Google' },
};
(function () {
  const base = document.currentScript.src.replace(/site\.js.*$/, '');
  const here = location.pathname.replace(/index\.html$/, '');
  const L = [['', 'Home'], ['menu/', 'Menu'], ['riders/', 'Riders'], ['visit/', 'Visit & contact']];
  const cur = p => here.endsWith('/villaurwa/' + p) || (p === '' && /\/villaurwa\/?$/.test(here));
  const fmt = (h, m) => ((h + 11) % 12 + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm');
  VU.hours = fmt(...VU.open) + ' – ' + fmt(...VU.close); VU.fmt = fmt;
  const hd = document.createElement('header'); hd.className = 'hd' + (document.body.dataset.light ? ' light' : '');
  hd.innerHTML = `<div class="wrap in"><a class="logo" href="${base}"><b>Villa Urwa</b><small>Cafe &amp; Lounge</small></a>
    <nav class="nav" id="nav">${L.map(([p, t]) => `<a href="${base + p}" ${cur(p) ? 'aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" style="justify-content:center;margin-top:8px" href="${base}reserve/">Reserve a table</a></nav>
    
    <button class="burger" aria-label="Menu" aria-expanded="false" id="bg">☰</button></div>`;
  document.body.prepend(hd);
  const nav = hd.querySelector('#nav'), bg = hd.querySelector('#bg');
  // on desktop the Reserve button sits at the end of the nav
  const mq = matchMedia('(max-width:900px)'); const rb = nav.querySelector('.btn');
  const setR = () => { rb.style.marginTop = mq.matches ? '8px' : '0'; }; setR(); mq.addEventListener('change', setR);
  bg.onclick = () => { const o = nav.classList.toggle('open'); bg.setAttribute('aria-expanded', o); bg.textContent = o ? '✕' : '☰'; hd.classList.toggle('solid', o || scrollY > 40); };
  const onS = () => hd.classList.toggle('solid', scrollY > 40 || nav.classList.contains('open')); addEventListener('scroll', onS, { passive: true }); onS();
  const ft = document.createElement('footer'); ft.className = 'ft';
  ft.innerHTML = `<div class="wrap"><div class="g">
    <div><div class="logo" style="color:#fff"><b>Villa Urwa</b><small>Cafe &amp; Lounge</small></div><p style="margin:16px 0 0;max-width:300px">An old Mangalore home, slow mornings, ghee roast with a twist. Ring the bell to order.</p></div>
    <div><h4>Visit</h4><p style="margin:0">${VU.address}</p><p style="margin:8px 0 0">Open daily, ${VU.hours}</p></div>
    <div><h4>Talk to us</h4><ul><li><a href="tel:${VU.tel}">${VU.phone}</a></li><li><a href="https://wa.me/${VU.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${VU.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
    <div><h4>Also on</h4><ul><li><a href="${VU.zomato}" target="_blank" rel="noopener">Zomato (delivery)</a></li><li><a href="${VU.district}" target="_blank" rel="noopener">District (tables)</a></li><li><a href="${VU.maps}" target="_blank" rel="noopener">Google Maps</a></li></ul></div></div>
    <div class="bot"><span>FSSAI Lic. No. ${VU.fssai} · Photos: guest photos from Google Maps, Zomato and EazyDiner (demo use)</span><span>Website concept by <a href="/">Navanta Studio</a></span></div></div>`;
  document.body.append(ft);
  // scroll reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));
  // is the café open now (India time)?
  VU.status = () => { const n = new Date(Date.now() + 330 * 60e3), m = n.getUTCHours() * 60 + n.getUTCMinutes(), o = VU.open[0] * 60 + VU.open[1], c = VU.close[0] * 60 + VU.close[1];
    return m >= o && m < c ? { open: true, text: 'Open now · till ' + fmt(...VU.close) } : { open: false, text: 'Closed now · opens ' + fmt(...VU.open) }; };
})();
