(function () {
  var TO = 'contact@navantastudio.in';
  // Paste the Google Calendar appointment schedule link here to switch step 3 to live booking.
  var BOOKING_URL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1OTexU8mnr0Q8_agbFN7cKhdxvUj1TA5tZ7jvv92aZdzy8n4YFvYMZQ530xMjgd1ZC1ZI5xayB';
  var DRAFTS = {
    'Website': 'Hello Navanta team,\n\nI am interested in a website for my business / practice.\n\nA little about us:\n- What we do:\n- Where we are based:\n- Who our customers or patients are:\n\nWhat I would like the website to do (for example: show services and fees, take bookings or enquiries, appear on Google and Maps):\n\nDo we already have a domain or an existing website? \n\nTimeline I have in mind:\nBudget range (if known):\n\nLooking forward to hearing from you.',
    'Portal': 'Hello Navanta team,\n\nWe are looking for a team portal for our organisation / project.\n\nAbout our team:\n- Organisation or project:\n- Number of people who would use it:\n- Do they work in an office, in the field, or both?\n\nWhat we would like to manage in the portal (for example: tasks, schedules, attendance, reports, records, approvals):\n\nHow we manage this today (spreadsheets, WhatsApp groups, paper, another tool):\n\nAnything sensitive we need to keep private (for example: personal or health data):\n\nTimeline I have in mind:\n\nLooking forward to hearing from you.',
    'IT service': 'Hello Navanta team,\n\nI would like help with an IT service / custom project.\n\nWhat I need (for example: an interactive 3D model, a custom tool or calculator, a dashboard, fixing or updating an existing website, domain and email setup):\n\nWhat it is for and who will use it:\n\nAnything I already have (files, links, an existing site or system):\n\nTimeline I have in mind:\n\nLooking forward to hearing from you.'
  };
  var ORG = { 'Website': 'Business or practice name', 'Portal': 'Organisation or project', 'IT service': 'Organisation (if any)' };
  var $ = function (id) { return document.getElementById(id); };
  var body = $('body'), subj = $('subj'), form = $('enq');
  var type = 'Website', edited = false, slot = null;

  function setType(t) {
    if (edited && body.value.trim() !== DRAFTS[type].trim() && !confirm('Replace your edited message with the ' + t + ' draft?')) {
      form.querySelector('input[value="' + type + '"]').checked = true; return;
    }
    type = t; edited = false;
    subj.textContent = 'Enquiry for ' + t;
    body.value = DRAFTS[t];
    $('orgl').textContent = ORG[t];
  }
  form.querySelectorAll('input[name="type"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) setType(r.value); });
  });
  body.addEventListener('input', function () { edited = true; });
  var q = (location.search.match(/type=(\w+)/) || [])[1], pre = { website: 'Website', portal: 'Portal', it: 'IT service' }[q] || 'Website';
  form.querySelector('input[value="' + pre + '"]').checked = true;
  setType(pre);

  // ---- slots: Mon-Fri, 5:30-7:00 pm IST, 15 minutes each ----
  var IST = 330 * 60e3, NOTICE = 2 * 3600e3;
  var TIMES = [[17, 30], [17, 45], [18, 0], [18, 15], [18, 30], [18, 45]];
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function utcOf(y, m, d, h, mi) { return Date.UTC(y, m, d, h, mi) - IST; }
  function fmt12(h, mi) { return ((h + 11) % 12 + 1) + ':' + (mi < 10 ? '0' : '') + mi + (h < 12 ? ' am' : ' pm'); }
  var now = Date.now(), ist = new Date(now + IST), days = [];
  for (var i = 0; days.length < 10 && i < 20; i++) {
    var d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + i));
    var wd = d.getUTCDay(); if (wd === 0 || wd === 6) continue;
    var y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate();
    var open = TIMES.map(function (t) { return utcOf(y, m, dd, t[0], t[1]) - now > NOTICE; });
    if (i === 0 && open.indexOf(true) < 0) continue;
    days.push({ y: y, m: m, d: dd, wd: wd, open: open });
  }
  var dayBox = $('days'), slotBox = $('slots'), cur = 0;
  function label(day) { return DN[day.wd] + ', ' + day.d + ' ' + MN[day.m]; }
  function drawDays() {
    dayBox.innerHTML = days.map(function (day, k) {
      return '<button type="button" role="option" aria-selected="' + (k === cur) + '" data-k="' + k + '"><small>' + DN[day.wd] + '</small><big>' + day.d + '</big><small>' + MN[day.m] + '</small></button>';
    }).join('');
  }
  function drawSlots() {
    var day = days[cur];
    slotBox.innerHTML = TIMES.map(function (t, j) {
      var sel = slot && slot.k === cur && slot.j === j;
      return '<button type="button" role="option" data-j="' + j + '" aria-selected="' + !!sel + '"' + (day.open[j] ? '' : ' disabled title="Too soon to book"') + '>' + fmt12(t[0], t[1]) + '</button>';
    }).join('');
  }
  function slotText() {
    if (!slot) return '';
    var day = days[slot.k], t = TIMES[slot.j], e = slot.j < 5 ? TIMES[slot.j + 1] : [19, 0];
    return label(day) + ', ' + fmt12(t[0], t[1]) + ' to ' + fmt12(e[0], e[1]) + ' (India time)';
  }
  function drawChosen() {
    var c = $('chosen');
    if (!slot) { c.className = 'chosen'; c.textContent = 'No call chosen. You can still send the enquiry by email.'; $('tz').hidden = true; return; }
    c.className = 'chosen on';
    c.innerHTML = '✓ Google Meet call requested for <b>' + slotText() + '</b><button type="button" id="clear">Remove</button>';
    $('clear').onclick = function () { slot = null; drawSlots(); drawChosen(); };
    var day = days[slot.k], t = TIMES[slot.j], at = new Date(utcOf(day.y, day.m, day.d, t[0], t[1]));
    if (new Date().getTimezoneOffset() !== -330) {
      $('tz').hidden = false;
      $('tz').textContent = 'In your time zone, that is ' + at.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + '.';
    } else $('tz').hidden = true;
  }
  dayBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; cur = +b.dataset.k; drawDays(); drawSlots(); });
  slotBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; slot = { k: cur, j: +b.dataset.j }; drawSlots(); drawChosen(); });
  drawDays(); drawSlots(); drawChosen();
  if (BOOKING_URL) {
    ['days', 'slots', 'chosen', 'tz'].forEach(function (id) { $(id).hidden = true; });
    $('gcal').hidden = false;
    $('gcalo').href = BOOKING_URL;
    if (/\/appointments\/schedules\//.test(BOOKING_URL)) {
      $('gcalf').hidden = false;
      $('gcalf').src = BOOKING_URL + (BOOKING_URL.indexOf('?') < 0 ? '?' : '&') + 'gv=true';
    } else {
      $('gbtn').hidden = false; $('gbtn').href = BOOKING_URL; $('gcalo').parentNode.querySelector('#gcalo').hidden = true;
      $('gbtn').addEventListener('click', function () { if (window.gtag) gtag('event', 'book_call_click'); });
    }
    var sub = document.querySelector('.sub'); if (sub) sub.textContent = 'Monday to Friday evenings, 5:30 to 7:00 pm (India time). Pick a free time on our calendar; it books instantly and sends you a Google Meet link.';
  }

  // ---- compose and send ----
  function compose() {
    var v = function (id) { return $(id).value.trim(); };
    var lines = ['', '', '—', 'Name: ' + v('name'), 'Email: ' + v('email')];
    if (v('phone')) lines.push('Phone / WhatsApp: ' + v('phone'));
    if (v('org')) lines.push($('orgl').textContent + ': ' + v('org'));
    if (!BOOKING_URL) lines.push('Preferred Google Meet call: ' + (slot ? slotText() : 'no call booked, email is fine'));
    return { subject: 'Enquiry for ' + type + (slot ? ' · call request' : ''), body: body.value.trim() + lines.join('\n') };
  }
  function check() {
    var bad = [];
    ['name', 'email'].forEach(function (id) {
      var el = $(id), ok = id === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : !!el.value.trim();
      el.setAttribute('aria-invalid', !ok); if (!ok) bad.push(el);
    });
    var err = $('err');
    if (bad.length) { err.hidden = false; err.textContent = 'Please add your name and a valid email, so we can reply.'; bad[0].focus(); return false; }
    err.hidden = true; return true;
  }
  ['name', 'email'].forEach(function (id) { $(id).addEventListener('input', function () { $(id).removeAttribute('aria-invalid'); }); });
  function track(how) { if (window.gtag) gtag('event', 'generate_lead', { method: how, enquiry_type: type, call_booked: !!slot }); }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (!check()) return;
    var c = compose();
    location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.body);
    $('done').hidden = false; track('email_app');
  });
  $('gmail').addEventListener('click', function (e) {
    if (!check()) { e.preventDefault(); return; }
    var c = compose();
    this.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + TO + '&su=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.body);
    $('done').hidden = false; track('gmail');
  });
  $('copy').addEventListener('click', function () {
    if (!check()) return;
    var c = compose(), txt = 'To: ' + TO + '\nSubject: ' + c.subject + '\n\n' + c.body, btn = this;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
      btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = 'Copy email'; }, 2500);
    }, function () { prompt('Copy this email:', txt); });
    $('done').hidden = false; track('copy');
  });
})();
