/* Home page tools: live phone preview, hours-back calculator, instant estimate.
   Set your WhatsApp number once here (country code, no + or spaces), e.g. '919876543210'. */
var WHATSAPP_NUMBER = '';

(function () {
  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var lakh = function (n) { return n >= 100000 ? '₹' + (Math.round(n / 10000) / 10).toString().replace(/\.0$/, '') + ' lakh' : inr(n); };
  var round = function (n, step) { return Math.round(n / step) * step; };
  var $ = function (id) { return document.getElementById(id); };

  /* WhatsApp buttons stay hidden until a number is set, then open a chat with a ready-made enquiry. */
  if (WHATSAPP_NUMBER) document.querySelectorAll('[data-wa]').forEach(function (a) {
    var msg = a.getAttribute('data-wa');
    a.href = 'https://wa.me/' + WHATSAPP_NUMBER + (msg ? '?text=' + encodeURIComponent(msg) : '');
    a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
  });

  /* ---------- live phone preview ---------- */
  var frame = $('previewFrame');
  if (frame) {
    var tabs = document.querySelectorAll('#preview [role="tab"]');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        frame.src = b.dataset.src; $('previewOpen').href = b.dataset.src;
      });
    });
  }

  /* ---------- hours-back calculator ---------- */
  if ($('hStaff')) {
    var ids = ['Staff', 'Min', 'Lead', 'Bills', 'Pay', 'Share'];
    var calc = function () {
      var v = {}; ids.forEach(function (k) { v[k] = +$('h' + k).value; });
      $('oStaff').textContent = v.Staff + ' people';
      $('oMin').textContent = v.Min + ' min';
      $('oLead').textContent = v.Lead + ' h';
      $('oBills').textContent = v.Bills + ' h';
      $('oPay').textContent = inr(v.Pay);
      $('oShare').textContent = v.Share + '%';
      var now = v.Staff * v.Min / 60 * 22 + v.Lead * 4.33 + v.Bills;
      var saved = now * v.Share / 100;
      var rs = saved * v.Pay / 176;
      $('rHours').textContent = Math.round(saved) + ' hours back';
      $('rNow').textContent = Math.round(now) + ' hours (' + Math.round(now / 8) + ' working days)';
      $('rRs').textContent = inr(round(rs, 500)) + ' a month';
      var net = rs - 15000;
      if (net > 0) {
        var m = 200000 / net;
        $('rPay').textContent = m < 1 ? 'under a month' : Math.ceil(m) + (Math.ceil(m) === 1 ? ' month' : ' months');
        $('rNote').textContent = 'Based on 22 working days and 176 working hours a month, after the ₹15,000 monthly support.';
      } else {
        $('rPay').textContent = 'not on time savings alone';
        $('rNote').textContent = 'At this size the time saved costs less than the monthly support. A portal may still be worth it for reliable data and funder reports; a workflow review will tell you honestly.';
      }
    };
    ids.forEach(function (k) { $('h' + k).addEventListener('input', calc); });
    calc();
  }

  /* ---------- instant estimate ---------- */
  var box = $('estOpts');
  if (!box) return;
  var WEB = {
    types: [
      { id: 'portfolio', name: 'Portfolio site', note: 'For freelancers: up to 5 pages and a gallery', price: 12000, days: 7, care: 1000 },
      { id: 'launch', name: 'Startup launch site', note: 'Landing page, waitlist or demo form, team page', price: 25000, days: 10, care: 2500 },
      { id: 'basic', name: 'Small business site', note: '1–5 pages, contact form, WhatsApp, Maps', price: 15000, days: 10, care: 1500 },
      { id: 'corp', name: 'Corporate or export site', note: 'Spec sheets, certificates, buyer enquiries, group companies', price: 150000, days: 30, care: 6000 }
    ],
    extras: [
      { id: 'pages', name: 'More pages (6–12)', price: 12000, days: 3 },
      { id: 'blog', name: 'Blog or project gallery', price: 6000, days: 1 },
      { id: 'booking', name: 'Booking or appointment form', price: 6000, days: 2 },
      { id: 'catalogue', name: 'Product, menu or course catalogue', price: 10000, days: 3 },
      { id: 'pay', name: 'Online payments', price: 15000, days: 4 },
      { id: 'lang', name: 'Second language (for example Kannada)', price: 8000, days: 3 },
      { id: 'logo', name: 'Simple logo design', price: 6000, days: 2 },
      { id: 'gbp', name: 'Google Business Profile set-up', price: 3000, days: 0 },
      { id: 'email', name: 'Business email set-up', price: 2000, days: 0 }
    ]
  };
  var PORTAL = {
    users: [
      { id: 'u15', name: 'Up to 15 users', price: 0 },
      { id: 'u50', name: '16–50 users', price: 50000 },
      { id: 'u150', name: '51–150 users', price: 150000 }
    ],
    sites: [
      { id: 's1', name: 'One office or site', price: 0 },
      { id: 's5', name: '2–5 sites', price: 30000 },
      { id: 's6', name: '6 or more sites', price: 75000 }
    ],
    modules: [
      { id: 'tasks', name: 'Tasks and reminders', on: true },
      { id: 'daily', name: 'Daily updates and WhatsApp digest', on: true },
      { id: 'leave', name: 'Leave and comp-offs', on: true },
      { id: 'bills', name: 'Bills with automatic reading', on: true },
      { id: 'visits', name: 'Field visits and follow-up windows' },
      { id: 'acts', name: 'Activities log with photos' },
      { id: 'numbers', name: 'Monthly numbers and funder reports' },
      { id: 'care', name: 'Staff debrief and wellbeing check-ins' },
      { id: 'checks', name: 'Data discrepancy checks', research: true },
      { id: 'forms', name: 'Interview and assessment forms', research: true }
    ]
  };
  var mode = 'web', state = { type: 'basic', extras: {}, users: 'u15', sites: 's1', modules: {} };
  PORTAL.modules.forEach(function (m) { state.modules[m.id] = !!m.on; });

  var opt = function (type, name, value, checked, title, note, price) {
    return '<label class="opt"><input type="' + type + '" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + '><div><b>' + title + '</b>' + (note ? '<span>' + note + '</span>' : '') + '</div>' + (price ? '<em>' + price + '</em>' : '') + '</label>';
  };
  var draw = function () {
    var h = '';
    if (mode === 'web') {
      h += '<div class="grp-t">Type of site</div>';
      WEB.types.forEach(function (t) { h += opt('radio', 'type', t.id, state.type === t.id, t.name, t.note, 'from ' + inr(t.price)); });
      h += '<div class="grp-t">Add what you need</div>';
      WEB.extras.forEach(function (x) { h += opt('checkbox', 'extra', x.id, state.extras[x.id], x.name, '', '+' + inr(x.price)); });
    } else {
      h += '<div class="grp-t">Team size</div>';
      PORTAL.users.forEach(function (u) { h += opt('radio', 'users', u.id, state.users === u.id, u.name, '', u.price ? '+' + lakh(u.price) : 'included'); });
      h += '<div class="grp-t">Locations</div>';
      PORTAL.sites.forEach(function (u) { h += opt('radio', 'sites', u.id, state.sites === u.id, u.name, '', u.price ? '+' + lakh(u.price) : 'included'); });
      h += '<div class="grp-t">Modules (four are included)</div>';
      PORTAL.modules.forEach(function (m) { h += opt('checkbox', 'module', m.id, state.modules[m.id], m.name, m.research ? 'For research and data-heavy projects' : '', m.research ? '+₹60,000' : ''); });
    }
    box.innerHTML = h; update();
  };
  var summary = '';
  var update = function () {
    var low, days, care, lines = [];
    if (mode === 'web') {
      var t = WEB.types.filter(function (x) { return x.id === state.type; })[0];
      low = t.price; days = t.days; lines.push(t.name);
      WEB.extras.forEach(function (x) { if (state.extras[x.id]) { low += x.price; days += x.days; lines.push(x.name); } });
      care = t.id === 'corp' ? 6000 : t.id === 'portfolio' && low < 20000 ? 1000 : low < 25000 ? 1500 : low < 50000 ? 2500 : 5000;
      $('eTime').textContent = days + ' days';
      $('eCareL').textContent = 'Care plan';
      $('eCare').textContent = 'from ' + inr(care) + ' / month';
    } else {
      low = 200000; var chosen = PORTAL.modules.filter(function (m) { return state.modules[m.id]; });
      var normal = chosen.filter(function (m) { return !m.research; }), research = chosen.filter(function (m) { return m.research; });
      low += Math.max(0, normal.length - 4) * 35000 + research.length * 60000;
      var u = PORTAL.users.filter(function (x) { return x.id === state.users; })[0], st = PORTAL.sites.filter(function (x) { return x.id === state.sites; })[0];
      low += u.price + st.price;
      var weeks = 6 + Math.ceil(Math.max(0, chosen.length - 4) / 2) + (research.length ? 2 : 0);
      care = research.length || state.users !== 'u15' ? 20000 : 15000;
      lines.push(u.name, st.name); chosen.forEach(function (m) { lines.push(m.name); });
      $('eTime').textContent = weeks + ' weeks';
      $('eCareL').textContent = 'Support';
      $('eCare').textContent = (care === 15000 ? '' : 'from ') + inr(care) + ' / month';
    }
    var high = round(low * 1.2, mode === 'web' ? 500 : 10000);
    var fmt = lakh;
    $('eRange').textContent = fmt(low) + ' – ' + fmt(high);
    $('eFound').textContent = 'from ' + fmt(round(low * 0.7, mode === 'web' ? 500 : 5000));
    summary = 'Hi! I used the estimate on your website.\n' + (mode === 'web' ? 'Website' : 'Team portal') + ': ' + lines.join(', ') + '.\nEstimate: ' + fmt(low) + ' – ' + fmt(high) + ', ready in about ' + $('eTime').textContent + '.\nCould we talk?';
  };
  box.addEventListener('change', function (e) {
    var i = e.target;
    if (i.name === 'type') state.type = i.value;
    if (i.name === 'extra') state.extras[i.value] = i.checked;
    if (i.name === 'users') state.users = i.value;
    if (i.name === 'sites') state.sites = i.value;
    if (i.name === 'module') state.modules[i.value] = i.checked;
    update();
  });
  document.querySelectorAll('[data-est]').forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.est;
      document.querySelectorAll('[data-est]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      draw();
    });
  });
  var copy = function (done) {
    var ok = function () { done && done(); };
    if (navigator.clipboard) navigator.clipboard.writeText(summary).then(ok, ok); else ok();
  };
  $('eCopy').addEventListener('click', function () { var b = this; copy(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy summary'; }, 1800); }); });
  $('eSend').addEventListener('click', function () {
    if (WHATSAPP_NUMBER) window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(summary), '_blank', 'noopener');
    else copy(function () { location.hash = '#contact'; });
  });
  draw();
})();
