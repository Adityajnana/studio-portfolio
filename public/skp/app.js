/* SKP Group concept site: interactions */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KERNEL = 'M44 6C14 12 2 44 10 70c9 28 46 36 74 26 22-8 36-24 38-40 2-12-10-18-19-12-9 7-14 18-30 18-15 0-21-14-18-28 3-14-1-30-11-28z';
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 3200); }
  function fmt(n) { return Math.round(n).toLocaleString('en-IN'); }

  /* nav */
  $('#burger').addEventListener('click', function () { var o = $('#links').classList.toggle('open'); this.setAttribute('aria-expanded', o); });
  $$('#links a').forEach(function (a) { a.addEventListener('click', function () { $('#links').classList.remove('open'); }); });

  /* reveal + count-up */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.sec-head, .num-grid, .terms, .certs, .q-cols, .pillars, .markets, .f-in, .step-panel').forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  function countUp(el) {
    var to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = null, dur = reduce ? 1 : 1600;
    function f(t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = dec ? v.toFixed(dec) : (el.dataset.sep ? fmt(v) : Math.round(v));
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  var start = Date.now();
  setInterval(function () { $('#liveKg').textContent = ((Date.now() - start) / 1000 * 20000 / 86400).toFixed(1) + ' kg'; }, 200);

  /* ---------- factory line ---------- */
  var STEPS = [
    { t: 'Receive and test', s: 'Receive', ico: 'M-12 14h24l-3-22h-18zM-7-8c0-6 14-6 14 0', d: 'Raw cashew nuts arrive in jute bags from farms and traders. Each lot is sampled for moisture and for how much kernel it will yield.', w: 'Testing on arrival sets the price fairly and keeps poor lots off the line.' },
    { t: 'Dry and store', s: 'Dry', ico: 'M0-6a6 6 0 1 0 .1 0M0-16v4M0 12v4M-16 0h4M12 0h4M-11-11l3 3M8 8l3 3M-11 11l3-3M8-8l3-3', d: 'Nuts are dried to a safe moisture level and stored in dry, airy godowns until they are needed.', w: 'Dry nuts keep for months without mould, so the factory can run all year.' },
    { t: 'Calibrate', s: 'Calibrate', ico: 'M-16-8h32M-16 2h32M-16 12h32M-8-12v4M8-2v4M0 8v4', d: 'Drum sizers sort the nuts by size before they are cut.', w: 'Each cutter is set for one size, so more kernels come out whole.' },
    { t: 'Steam', s: 'Steam', ico: 'M-8 14c-6-6 6-10 0-16s6-10 0-14M4 14c-6-6 6-10 0-16s6-10 0-14', d: 'Nuts are cooked in steam under pressure for a few minutes.', w: 'Steam makes the hard shell brittle and holds back the caustic shell oil, so the kernel stays clean.' },
    { t: 'Shell', s: 'Shell', ico: 'M-14 6c4-14 24-14 28 0M-14 6l28 0M0-14v8', d: 'Automated cutters split each shell, and the kernel is separated from the shell pieces.', w: 'Careful cutting decides how many kernels stay whole, and wholes fetch the best price.' },
    { t: 'Dry the kernels', s: 'Kernel dry', ico: 'M-3-14h6v18a7 7 0 1 1-6 0zM0 0v6', d: 'Kernels, still in their thin brown skin, are dried in hot-air ovens to about 3 to 5 percent moisture.', w: 'Drying loosens the skin and gives the kernel its crisp bite and long shelf life.' },
    { t: 'Peel', s: 'Peel', ico: 'M-16-8h18M-16 0h22M-16 8h18M6-10l8 6M8 6l6 6', d: 'Air jets and gentle rollers lift off the skin, and skilled hands finish any kernels the machines missed.', w: 'A clean, ivory kernel without skin is what buyers pay for.' },
    { t: 'Grade and sort', s: 'Grade', ico: 'M-14 14v-10M-4 14v-18M6 14v-24M16 14v-14', d: 'Kernels are sorted by size, colour and wholeness into W180 to W450, splits, butts and pieces. Colour sorters reject marked kernels.', w: 'Consistent grading means every carton matches the spec sheet.' },
    { t: 'Pack and ship', s: 'Pack', ico: 'M-12-10h24v24h-24zM-14-14h28v4h-28zM-6 2h12', d: 'Graded kernels are vacuum-packed or gas-flushed in tins and pouches, checked, sealed and loaded into containers.', w: 'Removing air keeps kernels fresh and crunchy through a long sea voyage.' }
  ];
  var stG = $('#stations'), flowG = $('#flow'), cur = 0, playing = null;
  var X = function (i) { return 76 + i * 131; };
  STEPS.forEach(function (s, i) {
    var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'station'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.t);
    var x = X(i);
    g.innerHTML = '<text class="num" x="' + x + '" y="62">0' + (i + 1) + '</text>' +
      '<line class="leg" x1="' + (x - 30) + '" y1="190" x2="' + (x - 30) + '" y2="226"/><line class="leg" x1="' + (x + 30) + '" y1="190" x2="' + (x + 30) + '" y2="226"/>' +
      '<rect class="bodyr" x="' + (x - 48) + '" y="74" width="96" height="120" rx="16"/>' +
      '<g transform="translate(' + x + ' 128)"><path class="ico" d="' + s.ico + '"/></g>' +
      '<text class="lbl" x="' + x + '" y="270">' + s.s + '</text>';
    g.addEventListener('click', function () { stop(); go(i); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stop(); go(i); } });
    stG.appendChild(g);
  });
  var nuts = [];
  for (var n = 0; n < 16; n++) {
    var u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#nut'); flowG.appendChild(u); nuts.push({ el: u, x: 20 + n * 72.5 });
  }
  function drawNuts() {
    nuts.forEach(function (o) {
      o.el.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' 210)');
      o.el.setAttribute('class', o.x > X(4) ? 'k' : '');
    });
  }
  var last = 0;
  function tick(t) {
    var dt = last ? Math.min(50, t - last) : 0; last = t;
    nuts.forEach(function (o) { o.x += dt * 0.045; if (o.x > 1170) o.x -= 1160; });
    drawNuts(); requestAnimationFrame(tick);
  }
  drawNuts();
  if (!reduce) requestAnimationFrame(tick);

  var SHELL = '<path d="' + KERNEL + '" transform="translate(30 40) scale(1.15)" fill="#8C7552" stroke="#5E4C33" stroke-width="3"/>';
  var KER = function (fill, skin) { return '<path d="' + KERNEL + '" transform="translate(40 50)" fill="' + fill + '"' + (skin ? ' stroke="#6E3E22" stroke-width="2"' : '') + '/>'; };
  var ART = [
    '<svg viewBox="0 0 200 200"><path d="M50 170h100l-12-110H62z" fill="#C9AE7E"/><path d="M62 60c0-20 76-20 76 0" stroke="#8C7552" stroke-width="6" fill="none"/><g transform="translate(70 95) scale(.45)">' + SHELL + '</g><g transform="translate(100 120) scale(.38)">' + SHELL + '</g></svg>',
    '<svg viewBox="0 0 200 200"><circle cx="150" cy="48" r="20" fill="#DDA63F"/>' + SHELL + '</svg>',
    '<svg viewBox="0 0 200 200"><g transform="translate(10 30) scale(.5)">' + SHELL + '</g><g transform="translate(90 40) scale(.4)">' + SHELL + '</g><g transform="translate(40 110) scale(.32)">' + SHELL + '</g><g transform="translate(115 120) scale(.26)">' + SHELL + '</g></svg>',
    '<svg viewBox="0 0 200 200">' + SHELL + '<path d="M70 40c-8-10 8-16 0-26M100 36c-8-10 8-16 0-26M130 40c-8-10 8-16 0-26" stroke="#9DB8A3" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 200 200"><path d="M20 130c10-40 40-60 60-50" stroke="#5E4C33" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M180 130c-10-40-40-60-60-50" stroke="#5E4C33" stroke-width="10" fill="none" stroke-linecap="round"/>' + KER('#9C6A43', 1) + '</svg>',
    '<svg viewBox="0 0 200 200">' + KER('#A87A4E', 1) + '<path d="M50 180c6-8-6-12 0-20M100 184c6-8-6-12 0-20M150 180c6-8-6-12 0-20" stroke="#DDA63F" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 200 200">' + KER('#EED7AA', 0) + '<path d="M160 50l12-6M168 72l14 0M160 92l12 6" stroke="#9C6A43" stroke-width="5" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 200 200"><g transform="translate(-10 0) scale(.85)">' + KER('#EED7AA', 0) + '</g><g transform="translate(110 110) scale(.5)">' + KER('#EED7AA', 0) + '</g><g transform="translate(20 130) scale(.38)">' + KER('#E2C796', 0) + '</g></svg>',
    '<svg viewBox="0 0 200 200"><rect x="50" y="50" width="100" height="120" rx="8" fill="#BFC5BF"/><rect x="44" y="40" width="112" height="18" rx="6" fill="#9AA29B"/><rect x="60" y="86" width="80" height="50" rx="4" fill="#23412F"/><text x="100" y="118" text-anchor="middle" font-family="Georgia" font-size="22" fill="#E9D3AA">W240</text></svg>'
  ];
  var PHOTOS = { 3: ['boiler.jpg', 'Steam boiler at the Vandaru factory'], 4: ['nuts-on-line.jpg', 'Cashews moving through a machine on the line'], 5: ['kernel-trays.jpg', 'A worker loading trays of kernels'], 7: ['grading-machine.jpg', 'Grading machine sorting kernels into crates'], 8: ['packed-cartons.jpg', 'Packed cartons stacked in the store'] };
  function go(i) {
    cur = (i + STEPS.length) % STEPS.length;
    $$('.station', stG).forEach(function (g, k) { g.classList.toggle('on', k === cur); });
    var s = STEPS[cur];
    $('#stepNo').textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
    $('#stepTitle').textContent = s.t; $('#stepText').textContent = s.d; $('#stepWhy').textContent = s.w;
    var ph = PHOTOS[cur];
    $('#stepArt').innerHTML = ph ? '<img class="ph" src="img/photos/' + ph[0] + '" alt="' + ph[1] + '"><span class="cap">At Vandaru</span><div class="badge">' + ART[cur] + '</div>' : ART[cur];
  }
  function stop() { if (playing) { clearInterval(playing); playing = null; $('#play').textContent = '▶ Play the line'; } }
  $('#play').addEventListener('click', function () {
    if (playing) return stop();
    this.textContent = '❚❚ Pause'; go(cur + 1);
    playing = setInterval(function () { if (cur === STEPS.length - 1) stop(); else go(cur + 1); }, 3200);
  });
  $('#prev').addEventListener('click', function () { stop(); go(cur - 1); });
  $('#next').addEventListener('click', function () { stop(); go(cur + 1); });
  go(0);

  /* ---------- grades ---------- */
  var G = {
    whole: [
      { c: 'W180', lb: [170, 180], nick: 'The king of cashews', d: 'The largest whole kernel and the most prized.', u: 'Premium gifting, festive boxes, luxury retail', col: 'White to pale ivory' },
      { c: 'W210', lb: [200, 210], nick: 'Jumbo', d: 'Very large, even whole kernels.', u: 'Premium retail and gift packs', col: 'White to pale ivory' },
      { c: 'W240', lb: [220, 240], nick: 'Premium favourite', d: 'A large, uniform kernel and a favourite for premium retail and roasting.', u: 'Premium retail, roasted and salted snacks', col: 'White to pale ivory' },
      { c: 'W320', lb: [300, 320], nick: 'Most traded', d: 'The most widely traded grade in the world: good size at a good price.', u: 'Retail packs, snacks, cooking', col: 'White to pale ivory' },
      { c: 'W450', lb: [400, 450], nick: 'Best value whole', d: 'The smallest whole kernel, and the most economical.', u: 'Cooking, snack mixes, food service', col: 'White to pale ivory' }
    ],
    scorched: [
      { c: 'SW240', lb: [220, 240], nick: 'Scorched whole', d: 'Whole kernels with a light brown tint from longer roasting. Same size as W240, at a lower price.', u: 'Roasted snacks, cooking, confectionery', col: 'Light brown', sc: 1 },
      { c: 'SW320', lb: [300, 320], nick: 'Scorched whole', d: 'Whole kernels with a light brown tint from longer roasting. Same size as W320, at a lower price.', u: 'Roasted snacks, cooking, confectionery', col: 'Light brown', sc: 1 }
    ],
    pieces: [
      { c: 'B', name: 'Butts', nick: 'Butts', d: 'Kernels broken across the width, with the two halves still naturally joined.', u: 'Sweets, cooking, bakery', col: 'White to pale ivory', cell: 20, shape: 'butt' },
      { c: 'S', name: 'Splits', nick: 'Splits', d: 'Kernels split naturally along their length into two halves.', u: 'Sweets, confectionery, cooking', col: 'White to pale ivory', cell: 20, shape: 'split' },
      { c: 'LWP', name: 'Large white pieces', nick: 'Large pieces', d: 'Pieces that do not pass through a 4.75 mm sieve.', u: 'Bakery, ice cream, sweets', col: 'White to pale ivory', cell: 14, sieve: 'Held on 4.75 mm' },
      { c: 'SWP', name: 'Small white pieces', nick: 'Small pieces', d: 'Pieces that pass a 4.75 mm sieve but not a 2.80 mm sieve.', u: 'Bakery, confectionery, chocolate', col: 'White to pale ivory', cell: 10, sieve: '4.75 mm to 2.80 mm' },
      { c: 'BB', name: 'Baby bits', nick: 'Baby bits', d: 'Fine pieces that pass a 2.80 mm sieve but not a 1.70 mm sieve.', u: 'Bakery toppings, cashew paste, sauces', col: 'White to pale ivory', cell: 7, sieve: '2.80 mm to 1.70 mm' }
    ]
  };
  var fam = 'whole', grade = G.whole[2], wanted = { W240: 1, W320: 1 };
  var all = G.whole.concat(G.scorched, G.pieces);
  function perKg(g) { return Math.round(g.lb[0] * 2.2046) + '–' + Math.round(g.lb[1] * 2.2046); }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function drawChips() {
    $('#gChips').innerHTML = G[fam].map(function (g) {
      return '<button aria-pressed="' + (g === grade) + '" data-c="' + g.c + '">' + g.c + '<small>' + g.nick + '</small></button>';
    }).join('');
  }
  function drawGrid(g) {
    var svg = $('#gGrid'), W = 400, H = 260, h = '<defs><path id="gk" d="' + KERNEL + '"/><path id="gs" d="M44 6C14 12 2 44 10 70c9 28 46 36 74 26 6-2 4-10-4-12-20-4-40-16-46-40-4-14 10-46 10-44z"/></defs>';
    if (g.lb) {
      var n = Math.round((g.lb[0] + g.lb[1]) / 2), cols = Math.ceil(Math.sqrt(n * W / H));
      while (Math.ceil(n / cols) * W / cols > H) cols++;
      var cell = W / cols, rows = Math.ceil(n / cols), sc = cell / 140, i = 0;
      var offY = (H - rows * cell) / 2;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols && i < n; c++, i++) {
        var rot = ((r * 7 + c * 13) % 40) - 20;
        h += '<use href="#gk" class="' + (g.sc ? 'sc' : '') + '" style="animation-delay:' + Math.min(600, i * 2) + 'ms" transform="translate(' + (c * cell + cell * .1).toFixed(1) + ' ' + (offY + r * cell + cell * .12).toFixed(1) + ') rotate(' + rot + ' ' + (cell * .4).toFixed(1) + ' ' + (cell * .35).toFixed(1) + ') scale(' + sc.toFixed(3) + ')"/>';
      }
    } else {
      var R = rnd(g.cell * 31), cs = g.cell;
      for (var y = 0; y < H - cs * .6; y += cs * .9) for (var x = 0; x < W - cs * .6; x += cs) {
        var jx = x + R() * cs * .3, jy = y + R() * cs * .3, rot2 = Math.round(R() * 360);
        if (g.shape) h += '<use href="#' + (g.shape === 'split' ? 'gs' : 'gk') + '" style="animation-delay:' + Math.round(R() * 500) + 'ms" transform="translate(' + jx.toFixed(1) + ' ' + jy.toFixed(1) + ') rotate(' + rot2 + ' 9 7) scale(' + (cs / 150).toFixed(3) + ')"/>';
        else h += '<polygon style="animation-delay:' + Math.round(R() * 500) + 'ms;fill:#E9D3AA" points="' + [0, 1, 2, 3, 4].map(function (k) { var a = k / 5 * 6.283 + R() * .8, rr = cs * (.22 + R() * .2); return (jx + cs / 2 + Math.cos(a) * rr).toFixed(1) + ',' + (jy + cs / 2 + Math.sin(a) * rr).toFixed(1); }).join(' ') + '"/>';
      }
    }
    svg.innerHTML = h;
  }
  function drawScale() {
    $('#gScale').innerHTML = G.whole.map(function (g) {
      var s = Math.cbrt(175 / ((g.lb[0] + g.lb[1]) / 2)) * 40;
      var on = grade.c.replace('SW', 'W') === g.c;
      return '<div class="' + (on ? 'on' : '') + '" data-c="' + g.c + '"><svg width="' + s.toFixed(0) + '" height="' + (s * .8).toFixed(0) + '" viewBox="0 0 126 100"><path d="' + KERNEL + '"/></svg>' + g.c + '</div>';
    }).join('');
  }
  function showGrade() {
    var g = grade;
    $('#gBig').textContent = g.c;
    $('#gPer').textContent = g.lb ? g.lb[0] + '–' + g.lb[1] + ' kernels in one pound (454 g)' : g.name + (g.sieve ? ' · ' + g.sieve : '');
    $('#gName').textContent = g.c + (g.name ? ' · ' + g.name : ' · ' + g.nick);
    $('#gDesc').textContent = g.d;
    var rows = [];
    if (g.lb) rows.push(['Kernels per pound', g.lb[0] + '–' + g.lb[1]], ['Kernels per kg', perKg(g)]);
    if (g.sieve) rows.push(['Sieve size', g.sieve]);
    rows.push(['Colour', g.col], ['Moisture', '5% max (typical)'], ['Typical use', g.u], ['Availability', '<span class="tc">to confirm</span>']);
    $('#gSpec').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    $('#gAdd').textContent = wanted[g.c] ? '✓ In your enquiry' : '+ Add to enquiry';
    drawChips(); drawGrid(g); drawScale();
  }
  $('#gTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    fam = b.dataset.fam; $$('#gTabs button').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
    grade = G[fam][fam === 'whole' ? 2 : 0]; showGrade();
  });
  $('#gChips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    grade = all.filter(function (g) { return g.c === b.dataset.c; })[0]; showGrade();
  });
  $('#gScale').addEventListener('click', function (e) {
    var d = e.target.closest('[data-c]'); if (!d) return;
    if (fam !== 'whole') { fam = 'whole'; $$('#gTabs button').forEach(function (x) { x.setAttribute('aria-selected', x.dataset.fam === 'whole'); }); }
    grade = all.filter(function (g) { return g.c === d.dataset.c; })[0]; showGrade();
  });
  $('#gAdd').addEventListener('click', function () {
    if (wanted[grade.c]) delete wanted[grade.c]; else { wanted[grade.c] = 1; toast(grade.c + ' added to your enquiry.'); }
    showGrade(); drawPick(); writeEnquiry();
  });
  $('#printBody').innerHTML = all.map(function (g) {
    return '<tr><td>' + g.c + (g.name ? ' (' + g.name + ')' : '') + '</td><td>' + (g.lb ? g.lb[0] + '–' + g.lb[1] : '—') + '</td><td>' + (g.lb ? perKg(g) : (g.sieve || '—')) + '</td><td>' + g.d + '</td><td>' + g.u + '</td></tr>';
  }).join('');
  $('#gPrint').addEventListener('click', function () { window.print(); });
  showGrade();

  /* ---------- enquiry ---------- */
  function drawPick() {
    $('#eGrades').innerHTML = all.map(function (g) { return '<button type="button" aria-pressed="' + !!wanted[g.c] + '" data-c="' + g.c + '">' + g.c + '</button>'; }).join('');
  }
  function writeEnquiry() {
    var list = all.filter(function (g) { return wanted[g.c]; }).map(function (g) { return g.c; });
    var co = $('#eCo').value.trim() || '[your company]', mail = $('#eMail').value.trim() || '[your email]', port = $('#ePort').value.trim() || '[destination port]';
    var term = $('#eTerm').value;
    $('#eOut').textContent =
      'To: SKP Group export desk\nFrom: ' + co + ' <' + mail + '>\n\nPlease quote for:\n' +
      '• Grades: ' + (list.length ? list.join(', ') : '[choose grades]') + '\n' +
      '• Quantity: ' + ($('#eQty').value || 1) + ' ' + $('#eUnit').value + '\n' +
      '• Packing: ' + $('#ePack').value + '\n' +
      '• Terms: ' + term + (term === 'FOB' ? ' Indian port, for shipment to ' : ' ') + port + '\n\n' +
      'Please include price, lead time and the documents you provide.\nThank you.';
  }
  $('#eGrades').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (wanted[b.dataset.c]) delete wanted[b.dataset.c]; else wanted[b.dataset.c] = 1;
    drawPick(); writeEnquiry(); showGrade();
  });
  $$('.enq-form input, .enq-form select').forEach(function (i) { i.addEventListener('input', writeEnquiry); });
  $('#eCopy').addEventListener('click', function () {
    var t = $('#eOut').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Enquiry copied.'); }, function () { toast('Select the text to copy it.'); });
  });
  $('#eSend').addEventListener('click', function () { toast('Concept only: on the live site this enquiry goes to the export desk. Nothing was sent.'); });
  drawPick(); writeEnquiry();

  /* ---------- export map (dot matrix, approximate) ---------- */
  var POLYS = [
    [[68.2, 23.7], [70.5, 20.8], [72.8, 19], [73.5, 16], [74.8, 12.8], [76.3, 9.5], [77.5, 8], [78.2, 9], [79.9, 10.3], [80.3, 13], [80.5, 30.5], [74, 30.5], [71, 28], [69.5, 26.5]],
    [[44.5, 12.8], [48, 14], [52, 16], [55, 17.5], [57, 18.9], [58.5, 20.5], [59.8, 22.5], [58.5, 23.7], [56.4, 24.8], [56.2, 26.2], [55.5, 25.5], [54, 24.2], [52, 24], [51.6, 25.9], [51.2, 26.1], [50.8, 24.7], [50.2, 26.5], [48.5, 28], [47.7, 30.5], [44.5, 30.5]],
    [[48.5, 30.5], [50, 29.8], [51, 28], [54, 26.7], [56.3, 27.1], [57.3, 25.8], [61.5, 25.2], [66.5, 25.4], [67.4, 24], [68.2, 23.7], [69.5, 26.5], [71, 28], [74, 30.5]],
    [[44.5, 7.5], [44.5, 10.5], [48, 11.2], [51.2, 11.8], [50.5, 10], [49, 7.5]]
  ];
  function inside(p, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if (((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
    }
    return c;
  }
  var P = function (lon, lat) { return [(lon - 45) * 20, (30 - lat) * 20]; };
  var m = '';
  for (var lon = 45.25; lon < 80; lon += .5) for (var lat = 8.25; lat < 30; lat += .5) {
    if (POLYS.some(function (pl) { return inside([lon, lat], pl); })) { var q = P(lon, lat); m += '<circle class="dot" cx="' + q[0] + '" cy="' + q[1] + '" r="3.4"/>'; }
  }
  var U = P(74.75, 13.34), D = P(55.27, 25.2), Q = P(51.53, 25.29);
  function arc(a, b, lift) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - lift; return 'M' + a[0] + ' ' + a[1] + 'Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1]; }
  m += '<text class="sea" x="300" y="300">ARABIAN SEA</text>';
  m += '<path class="route" d="' + arc(U, D, 120) + '"/><path class="route" d="' + arc(U, Q, 170) + '" style="animation-delay:-1.2s"/>';
  [[U, 'Vandaru, Udupi', -112, 30], [D, 'UAE', -10, -16], [Q, 'Qatar', -40, -16]].forEach(function (p) {
    m += '<circle class="pulse" cx="' + p[0][0] + '" cy="' + p[0][1] + '" r="10"/><circle class="pin" cx="' + p[0][0] + '" cy="' + p[0][1] + '" r="6"/><text x="' + (p[0][0] + p[2]) + '" y="' + (p[0][1] + p[3]) + '">' + p[1] + '</text>';
  });
  m += '<text class="sm" x="20" y="424">Approximate map · not to scale for navigation</text>';
  $('#map').innerHTML = m;

  /* ---------- journey progress ---------- */
  var ol = $('#tl ol');
  function tlFill() {
    var r = ol.getBoundingClientRect(), vh = window.innerHeight;
    var p = ol.scrollWidth > ol.clientWidth + 4 ? (ol.scrollLeft + ol.clientWidth) / ol.scrollWidth : Math.min(1, Math.max(0, (vh - r.top) / (vh * .8)));
    $('#tlFill').style.width = (p * 100).toFixed(1) + '%';
  }
  window.addEventListener('scroll', tlFill, { passive: true }); ol.addEventListener('scroll', tlFill, { passive: true }); tlFill();

  /* ---------- group ---------- */
  var CO = [
    { img: 'co-cashews.jpg', m: 'Ca', n: 'Shree Krishnaprasad Cashews Pvt. Ltd.', tag: 'Cashew processing and export', d: 'The founding business, started in 2012. Processes and exports every grade of cashew kernel from a fully automated factory in Vandaru.', p: ['All grades of wholes, splits and pieces', 'Five automated lines, 20,000 kg a day', 'Exporting since 2016'], ct: '<a href="tel:+919535676976">+91 95356 76976</a> · <a href="mailto:info@skpcashews.com">info@skpcashews.com</a> · skpcashews.com' },
    { img: 'co-agro.jpg', m: 'Ag', n: 'Shree Krishnaprasad Agro Pvt. Ltd.', tag: 'Agro processing and machinery', d: 'Processes cashews and vegetable and edible oils at Haradi, Brahmavara, and builds and repairs machinery for the cashew industry.', p: ['Cashews, vegetable oils and edible oils', 'Machinery and spares for cashew and shell-oil processing', 'Consultancy for setting up cashew units'], ct: '<a href="tel:+919972619789">+91 99726 19789</a> · <a href="mailto:skpagropvtltd@gmail.com">skpagropvtltd@gmail.com</a>' },
    { m: 'Kn', n: 'Shree Krishnanugraha Agro Pvt. Ltd.', tag: 'Agricultural trading', d: 'Buys, sells, imports and exports farm produce, and offers brokerage, advisory and training.', p: ['Dry fruits, tea, coffee, cocoa and pepper', 'Millets, rice, wheat and other cereals', 'Market-making, brokerage and training'], ct: '<a href="tel:+919535676976">+91 95356 76976</a> · <a href="mailto:skaagropvtltd@gmail.com">skaagropvtltd@gmail.com</a>' },
    { m: 'In', n: 'Shree Krishnaprasad Infrastructures Pvt. Ltd.', tag: 'Infrastructure and real estate', d: 'Builds residential, commercial and industrial projects, and buys and sells land for clients.', p: ['Infrastructure development', 'Residential and commercial property', 'Land acquisition and sales'], ct: '<a href="tel:+919535676976">+91 95356 76976</a> · <a href="mailto:skpinfrasltd@gmail.com">skpinfrasltd@gmail.com</a>' },
    { img: 'co-steel.jpg', m: 'St', n: 'Shree Krishnaprasad Steel Pvt. Ltd.', tag: 'Steel trading and supply', d: 'The group\'s newest company supplies steel for homes, industry and infrastructure, for standard and custom orders.', p: ['TMT bars: Fe500, Fe550, Fe500D, ISI certified', 'Steel rods and square tubes', 'Hot- and cold-rolled sheets and plates'], ct: '<a href="tel:+916364933900">+91 63649 33900</a> · <a href="mailto:info@skpsteel.com">info@skpsteel.com</a> · skpsteel.com' },
    { m: 'Ab', n: 'M/s Abhimanyu Imports & Exports', tag: 'International trade', d: 'Trades fresh produce and commodities between India and overseas markets, and supplies Indian retail.', p: ['Fresh fruit, vegetables and mushrooms', 'Pulses, aloe vera and seaweed', 'Nuts and seeds'], ct: '<a href="tel:+919535676976">+91 95356 76976</a> · <a href="mailto:skpcashews@gmail.com">skpcashews@gmail.com</a>' },
    { img: 'co-foundation.jpg', m: 'Fd', n: 'Shree Krishnaprasad Foundation', tag: 'Charity and CSR', d: 'Hope. Help. Happiness. The group\'s charitable arm supports education, healthcare and livelihoods in rural Udupi.', p: ['Rural education', 'Healthcare support', 'Livelihood programmes'], ct: '<a href="tel:+919535676976">+91 95356 76976</a> · <a href="mailto:skpcashews@gmail.com">skpcashews@gmail.com</a>' }
  ];
  $('#coList').innerHTML = CO.map(function (c, i) { return '<button role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '"><i>' + c.m + '</i><span>' + c.n + '<small>' + c.tag + '</small></span></button>'; }).join('');
  function showCo(i) {
    var c = CO[i];
    $$('#coList button').forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
    $('#coCard').innerHTML = (c.img ? '<div class="co-img"><img src="img/photos/' + c.img + '" alt="' + c.n + '"></div>' : '') + '<span class="tag">' + c.tag + '</span><h3>' + c.n + '</h3><p>' + c.d + '</p><ul>' + c.p.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="ct">' + c.ct + '</div>';
  }
  $('#coList').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showCo(+b.dataset.i); });
  showCo(0);

  /* ---------- films: load YouTube only on click ---------- */
  function play(el) {
    el.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + el.dataset.video + '?autoplay=1&rel=0" title="SKP Group video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  }
  $$('.video').forEach(function (v) { v.addEventListener('click', function (e) { if (e.target.closest('button')) play(v); }); });
  var filmPoster = $('#mainFilm').innerHTML;
  $$('.film-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.film-tabs button').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      var f = $('#mainFilm'); f.dataset.video = b.dataset.v; f.innerHTML = filmPoster;
      f.querySelector('button').setAttribute('aria-label', 'Play ' + b.textContent);
    });
  });

  /* ---------- gallery + lightbox ---------- */
  var GAL = [];
  for (var gi = 1; gi <= 13; gi++) GAL.push(['factory-' + (gi < 10 ? '0' : '') + gi + '.jpg', 'factory', 'Inside the Vandaru cashew factory']);
  ['people-team.jpg', 'people-15.jpg', 'people-14.jpg', 'people-16.jpg'].forEach(function (f) { GAL.push([f, 'people', 'The SKP team']); });
  for (var fi = 17; fi <= 25; fi++) GAL.push(['foundation-' + fi + '.jpg', 'foundation', 'A Shree Krishnaprasad Foundation event']);
  var shown = GAL, lbI = 0;
  function drawGal(cat) {
    shown = GAL.filter(function (g) { return cat === 'all' || g[1] === cat; });
    $('#gal').innerHTML = shown.map(function (g, i) { return '<button data-i="' + i + '" aria-label="Open photo: ' + g[2] + '"><img src="img/gallery/' + g[0] + '" alt="' + g[2] + '" loading="lazy" width="1000" height="667"></button>'; }).join('');
  }
  $('#galTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('#galTabs button').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); drawGal(b.dataset.cat);
  });
  function lbShow(i) { lbI = (i + shown.length) % shown.length; $('#lbImg').src = 'img/gallery/' + shown[lbI][0]; $('#lbImg').alt = shown[lbI][2]; }
  $('#gal').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; lbShow(+b.dataset.i); $('#lb').hidden = false; $('.lb-x').focus(); });
  $('.lb-x').addEventListener('click', function () { $('#lb').hidden = true; });
  $('.lb-p').addEventListener('click', function () { lbShow(lbI - 1); });
  $('.lb-n').addEventListener('click', function () { lbShow(lbI + 1); });
  $('#lb').addEventListener('click', function (e) { if (e.target.id === 'lb') this.hidden = true; });
  document.addEventListener('keydown', function (e) {
    if ($('#lb').hidden) return;
    if (e.key === 'Escape') $('#lb').hidden = true;
    if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    if (e.key === 'ArrowRight') lbShow(lbI + 1);
  });
  drawGal('all');
})();
