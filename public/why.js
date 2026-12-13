/* Interactive "Why bother?" section: four small toys. No numbers are invented; each toy shows what happens, not how often. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toy 1: the 24-hour shop ---------- */
  var MOMENTS = [
    { h: 0, who: 'Can\'t sleep, scrolling', what: 'Someone remembers you from a friend\'s story and looks you up. Your photos are what they remember tomorrow.', does: 'Gallery and reviews' },
    { h: 6, who: 'A parent before the school run', what: 'They check your opening time instead of calling, then plan their day around it.', does: 'Timings and address' },
    { h: 9, who: 'You open the shutter', what: 'The usual questions are already answered online, so the phone rings with real customers.', does: 'Prices and services' },
    { h: 11, who: 'A friend recommends you', what: 'They search your name. Your own site comes up, not a directory page with an old phone number.', does: 'Found on Google' },
    { h: 13, who: 'Lunch-break comparison', what: 'Someone compares three options. Yours shows prices and photos; the others say "call for details".', does: 'Clear prices' },
    { h: 17, who: 'Stuck in traffic', what: 'They tap Directions on your site and arrive without a single phone call.', does: 'Google Maps button' },
    { h: 21, who: 'Shutter down', what: 'An enquiry comes in through the form anyway. You reply in the morning with a fresh coffee.', does: 'Enquiry form' },
    { h: 23, who: 'A customer abroad', what: 'Someone living in Dubai books for their visit home, in their own time zone.', does: 'Booking on WhatsApp' }
  ];
  var hour = $('hour');
  if (hour) {
    var pick = function (h) { var m = MOMENTS[0]; MOMENTS.forEach(function (x) { if (h >= x.h) m = x; }); return m; };
    var sky = function (h) {
      if (h < 5 || h >= 21) return '#1d2540';
      if (h < 7) return '#f3b27a';
      if (h < 17) return '#9fd3e8';
      if (h < 19) return '#f2a07a';
      return '#4a3f6b';
    };
    var draw = function () {
      var h = +hour.value, open = h >= 9 && h < 21, day = h >= 6 && h < 19;
      $('scene').style.background = sky(h);
      var t = day ? (h - 6) / 13 : ((h + 24 - 19) % 24) / 11;
      var x = 20 + t * 280, y = 70 - Math.sin(t * Math.PI) * 50;
      var orb = $('orb'); orb.setAttribute('transform', 'translate(' + x + ' ' + y + ')'); orb.setAttribute('fill', day ? '#ffd56b' : '#f4f1e6');
      $('shutter').style.transform = open ? 'scaleY(0.04)' : 'scaleY(1)';
      $('glow').style.opacity = open ? 1 : 0;
      var s = $('shopState'); s.className = open ? '' : 'off'; s.lastChild.textContent = open ? 'Shop: open' : 'Shop: closed';
      var m = pick(h);
      $('mTime').textContent = (h < 10 ? '0' : '') + h + ':00';
      $('mWho').textContent = m.who; $('mWhat').textContent = m.what; $('mDoes').textContent = 'On the website: ' + m.does;
    };
    hour.addEventListener('input', function () { stop(); draw(); });
    var timer = null;
    var stop = function () { if (timer) { clearInterval(timer); timer = null; $('clockPlay').textContent = '▶ Play the day'; } };
    $('clockPlay').addEventListener('click', function () {
      if (timer) return stop();
      $('clockPlay').textContent = '❚❚ Pause';
      timer = setInterval(function () { hour.value = (+hour.value + 1) % 24; draw(); }, reduce ? 1600 : 900);
    });
    draw();
  }

  /* ---------- Toy 2: with / without ---------- */
  var CARDS = [
    { ico: '🗣️', t: 'A friend recommends you', no: 'They search your name and find a directory listing with an old number, or a competitor.', yes: 'They find your own page: what you do, your prices, and a WhatsApp button to ask.' },
    { ico: '₹', t: 'Someone wants your prices', no: 'They have to call or message, and many people simply don\'t.', yes: 'Prices and packages are on the page. The people who call are ready to buy.' },
    { ico: '📣', t: 'You run an ad or print a flyer', no: 'The QR code leads to an Instagram profile, and they scroll away.', yes: 'It leads to one clear page with one button: book, order or enquire.' },
    { ico: '🔒', t: 'Your Instagram gets hacked', no: 'You lose your shop window overnight, along with every way customers found you.', yes: 'Your site and domain are yours. Customers still find you while you sort it out.' },
    { ico: '🏢', t: 'A big client checks you out', no: 'A Gmail address and no website. They wonder if you\'ll be around next year.', yes: 'A proper site and info@yourname.in. You look like the safe choice.' },
    { ico: '🤝', t: 'You need to hire someone', no: 'Good candidates search for you, find nothing and accept another offer.', yes: 'They see your work, your team and your values before the interview.' }
  ];
  var flips = $('flips');
  if (flips) {
    flips.innerHTML = CARDS.map(function (c, i) {
      return '<button class="flip" type="button" aria-pressed="false" data-i="' + i + '"><div class="in">' +
        '<div class="face no"><span class="ico">' + c.ico + '</span><h4>' + c.t + '</h4><p>' + c.no + '</p><span class="tap">Without a website · tap to flip</span></div>' +
        '<div class="face yes"><span class="ico">' + c.ico + '</span><h4>' + c.t + '</h4><p>' + c.yes + '</p><span class="tap">With a website · tap to flip back</span></div>' +
        '</div></button>';
    }).join('');
    var set = function (el, on) { el.classList.toggle('with', on); el.setAttribute('aria-pressed', on); };
    flips.addEventListener('click', function (e) { var f = e.target.closest('.flip'); if (f) set(f, !f.classList.contains('with')); });
    document.querySelectorAll('#toyFlip [data-all]').forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.dataset.all === 'yes';
        document.querySelectorAll('#toyFlip [data-all]').forEach(function (x) { x.classList.toggle('on', x === b); });
        flips.querySelectorAll('.flip').forEach(function (f, i) { setTimeout(function () { set(f, on); }, reduce ? 0 : i * 90); });
      });
    });
  }

  /* ---------- Toy 3: group chat to portal ---------- */
  var MSGS = [
    { who: 'Ravi', t: 'Sir I am on leave tomorrow, my sister\'s wedding 🙏', k: 'leave' },
    { who: 'Priya', t: '[photo] Auto bill ₹340 for Hosur visit', k: 'bill' },
    { who: 'You', t: 'Who is going to Tumakuru on Thursday?', k: 'task', me: 1 },
    { who: 'Kiran', t: 'Reached Kolar PHC. 12 people attended today', k: 'field' },
    { who: 'Meena', t: 'Pls send the March report by Friday', k: 'task' },
    { who: 'Anil', t: '[photo] Lunch bill for training, ₹1,850', k: 'bill' },
    { who: 'Sunita', t: 'Can I take comp-off on Monday for Saturday\'s camp?', k: 'leave' },
    { who: 'Kiran', t: 'Follow-up visit at Malur pending since 2 weeks', k: 'field' },
    { who: 'Priya', t: 'Good morning all 🌸', k: null },
    { who: 'Meena', t: 'Reminder: upload consent forms before audit', k: 'task' }
  ];
  var chat = $('chat');
  if (chat) {
    var build = function () {
      chat.querySelectorAll('.msg').forEach(function (m) { m.remove(); });
      document.querySelectorAll('#sorter .slot').forEach(function (s) { s.innerHTML = ''; });
      MSGS.forEach(function (m, i) {
        var d = document.createElement('div');
        d.className = 'msg' + (m.me ? ' me' : ''); d.dataset.k = m.k || ''; d.dataset.i = i;
        d.innerHTML = '<b>' + m.who + '</b>' + m.t;
        chat.insertBefore(d, chat.querySelector('.empty'));
      });
      chat.classList.remove('done'); $('sorter').classList.remove('sorted');
      counts();
      $('sortCount').textContent = MSGS.length + ' messages to scroll through';
    };
    var counts = function () {
      document.querySelectorAll('#sorter .tray').forEach(function (t) { t.querySelector('h4 span').textContent = t.querySelectorAll('.msg').length; });
    };
    var move = function (el, target) {
      var a = el.getBoundingClientRect();
      target.appendChild(el);
      var b = el.getBoundingClientRect();
      if (reduce || !el.animate) return;
      el.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.7,.3,1)' });
    };
    $('sortBtn').addEventListener('click', function () {
      $('sortBtn').disabled = true;
      var list = Array.prototype.slice.call(chat.querySelectorAll('.msg'));
      list.forEach(function (el, i) {
        setTimeout(function () {
          if (el.dataset.k) {
            var tray = document.querySelector('#sorter .tray[data-tray="' + el.dataset.k + '"] .slot');
            el.classList.remove('me');
            el.querySelector('b').textContent = el.querySelector('b').textContent + (el.dataset.k === 'leave' ? ' · pending approval' : el.dataset.k === 'bill' ? ' · to verify' : el.dataset.k === 'task' ? ' · owner set' : ' · logged');
            move(el, tray); counts();
          }
          if (i === list.length - 1) {
            setTimeout(function () {
              chat.classList.add('done'); $('sorter').classList.add('sorted');
              $('sortCount').textContent = 'Nothing left to scroll through. Only "Good morning" stays in the chat, where it belongs.';
              $('sortBtn').hidden = true; $('sortReset').hidden = false; $('sortBtn').disabled = false;
            }, 700);
          }
        }, reduce ? 0 : i * 220);
      });
    });
    $('sortReset').addEventListener('click', function () { build(); $('sortBtn').hidden = false; $('sortReset').hidden = true; });
    build();
  }

  /* ---------- Toy 4: Monday questions ---------- */
  var QS = [
    { q: 'Who is on leave today?', old: ['Scroll back through the weekend\'s messages', 'Find two requests, unsure if they were approved', 'Message the team lead to confirm', 'Wait for a reply'], neu: 'Open the Leave page. Today\'s list is on top, with who approved each request.' },
    { q: 'Which bills are still unpaid?', old: ['Search the chat for "bill"', 'Download photos one by one', 'Match them against a spreadsheet', 'Ask accounts what has been paid'], neu: 'Filter Bills by "pending". Each one has its photo, amount, project and who submitted it.' },
    { q: 'When was Malur last visited?', old: ['Ask in the group', 'Someone thinks it was "around two weeks back"', 'Nobody is sure who went'], neu: 'Open Malur on the Field visits page: every visit with date, person and notes, and a flag when a follow-up is overdue.' },
    { q: 'Is the March report done?', old: ['Ask who is writing it', 'Collect numbers from five people', 'Paste them into a document by hand'], neu: 'The numbers are already in. Download the March report, then add your comments.' }
  ];
  var qs = $('qs');
  if (qs) {
    qs.innerHTML = QS.map(function (q, i) { return '<button type="button" data-i="' + i + '">' + q.q + '</button>'; }).join('');
    var show = function (i) {
      qs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); });
      $('aOld').innerHTML = QS[i].old.map(function (s, j) { return '<li style="animation-delay:' + (j * 0.35) + 's">' + s + '</li>'; }).join('');
      var p = $('aNew'); p.textContent = QS[i].neu; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    };
    qs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    show(0);
  }
})();
