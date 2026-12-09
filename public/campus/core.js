/* Campus Portal: core (state, helpers, shell, router, events). */
(function () {
  'use strict';
  const C = (window.C = { V: {}, A: {}, F: {}, after: {} });
  const Seed = window.CampusSeed;
  const KEY = 'kvc-campus-demo-v3', SKEY = 'kvc-campus-session';

  /* ---------- Storage ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: keep in memory */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const pad = n => String(n).padStart(2, '0');
  const today = () => Seed.iso(new Date());
  const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
  C.today = today; C.toDate = toDate; C.daysBetween = daysBetween;

  function load() {
    const raw = store.get(KEY);
    if (raw) {
      try {
        const d = JSON.parse(raw);
        if (d.version === 4 && daysBetween(d.created, today()) <= 2) return d;
      } catch (e) {}
    }
    const d = Seed.seedData(); store.set(KEY, JSON.stringify(d)); return d;
  }
  C.D = load();
  C.save = () => store.set(KEY, JSON.stringify(C.D));
  C.session = (() => { try { return JSON.parse(store.get(SKEY)) || null; } catch (e) { return null; } })();
  C.ui = { pop: null, side: false, filters: {} };

  /* ---------- Helpers ---------- */
  C.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = C.esc;
  C.fmt = (s, o) => toDate(s).toLocaleDateString('en-IN', o || { day: 'numeric', month: 'short' });
  C.fmtLong = s => toDate(s).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  C.rel = s => {
    const n = daysBetween(today(), s);
    if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
    if (n > 1 && n < 7) return `In ${n} days`; if (n < -1 && n > -7) return `${-n} days ago`;
    return C.fmt(s);
  };
  C.dayKey = s => Seed.DAYS[toDate(s).getDay()];
  C.nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  C.mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  C.time12 = t => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${pad(m)} ${ap}`; };
  C.uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  C.plural = (n, w, ws) => `${n} ${n === 1 ? w : (ws || w + 's')}`;

  C.user = id => {
    const D = C.D;
    return D.students.find(s => s.id === id) || D.teachers.find(t => t.id === id) || D.leaders.find(l => l.id === id) || null;
  };
  C.roleOf = id => id[0] === 's' || id[0] === 'b' ? 'student' : id[0] === 't' ? 'teacher' : id[0] === 'l' ? 'leader' : 'other';
  C.nameOf = id => (C.user(id) || { name: 'Unknown' }).name;
  C.first = id => { const n = C.nameOf(id).replace(/^(Dr\.|Prof\.|Ms\.|Mr\.)\s*/, ''); return n.split(' ')[0]; };
  C.initials = id => C.nameOf(id).replace(/^(Dr\.|Prof\.|Ms\.|Mr\.)\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('');
  const PALETTE = ['#0B4F6C', '#6D4BD6', '#2A9D5C', '#C2410C', '#0E7490', '#9D174D', '#4D7C0F', '#B45309', '#1D4ED8', '#7C2D12'];
  C.color = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };
  C.av = (id, cls) => `<span class="avatar ${cls || ''}" style="background:${C.color(id)}" aria-hidden="true">${esc(C.initials(id))}</span>`;
  C.subject = id => C.D.subjects.find(s => s.id === id);
  C.cls = id => C.D.classes.find(c => c.id === id);
  C.me = () => C.session && C.user(C.session.id);

  /* ---------- Academic calculations ---------- */
  C.att = (sid, subj) => {
    const s = C.user(sid);
    const list = C.D.sessions.filter(x => x.subject === subj && x.cls === s.cls);
    const absDates = list.filter(x => x.absent.includes(sid)).map(x => x.date);
    const held = list.length, attended = held - absDates.length;
    const pct = held ? Math.round(attended / held * 1000) / 10 : 100;
    return { held, attended, pct, absDates };
  };
  C.attAll = sid => {
    const s = C.user(sid);
    const subs = C.D.subjects.filter(x => x.cls === s.cls);
    let held = 0, attended = 0;
    const per = subs.map(x => { const a = C.att(sid, x.id); held += a.held; attended += a.attended; return { ...a, subject: x }; });
    return { per, held, attended, pct: held ? Math.round(attended / held * 1000) / 10 : 100, low: per.filter(p => p.pct < 75) };
  };
  C.plan = (attended, held, min = 0.75) => {
    const pct = held ? attended / held : 1;
    if (pct >= min) return { ok: true, canMiss: Math.max(0, Math.floor(attended / min - held)) };
    return { ok: false, need: Math.ceil((min * held - attended) / (1 - min)) };
  };
  C.cie = (sid, subj) => {
    const m = C.D.marks[subj]; let got = 0, max = 0;
    const parts = C.D.comps.map(c => {
      const comp = m[c.key]; const pub = comp.status === 'published';
      const v = pub ? comp.scores[sid] : undefined;
      if (pub && v != null) { got += typeof v === 'number' ? v : 0; max += c.max; }
      return { ...c, status: comp.status, value: v };
    });
    return { parts, got, max, pct: max ? got / max * 100 : null, projected: max ? Math.round(got / max * 40 * 10) / 10 : null };
  };
  C.gradeOf = p => p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 55 ? 'B' : p >= 50 ? 'C' : p >= 40 ? 'P' : 'F';
  C.cgpa = sid => { const r = C.D.results[sid]; if (!r) return null; return Math.round(r.reduce((a, x) => a + x.sgpa, 0) / r.length * 100) / 100; };
  C.classAvg = (subj, key) => {
    const sc = Object.values(C.D.marks[subj][key].scores).filter(v => typeof v === 'number'); if (!sc.length) return null;
    return Math.round(sc.reduce((a, b) => a + b, 0) / sc.length * 10) / 10;
  };
  C.studentsOf = cls => C.D.students.filter(s => s.cls === cls);

  // Timetable slots of a teacher on a given date.
  C.teacherDay = (tid, date) => {
    const day = C.dayKey(date); const out = [];
    for (const cls of Object.keys(C.D.timetable)) {
      (C.D.timetable[cls][day] || []).forEach((sid, p) => {
        if (!sid) return; const sub = C.subject(sid);
        if (sub.teacher === tid) out.push({ cls, subject: sid, period: p + 1, date, lab: ((C.D.labs[cls] || {})[day] || []).includes(p) });
      });
    }
    return out.sort((a, b) => a.period - b.period);
  };
  C.sessionFor = (subj, date, period) => C.D.sessions.find(x => x.subject === subj && x.date === date && x.period === period);
  // Classes the teacher has taught (or is teaching now) that have no attendance yet. Looks back 14 days.
  C.unmarked = tid => {
    const out = []; const T = today(); const now = C.nowMins();
    for (let b = 0; b <= 14; b++) {
      const d = Seed.iso(Seed.addDays(toDate(T), -b));
      C.teacherDay(tid, d).forEach(slot => {
        const per = C.D.periods[slot.period - 1];
        if (b === 0 && C.mins(per.start) > now) return;
        if (!C.sessionFor(slot.subject, d, slot.period)) out.push(slot);
      });
    }
    return out;
  };
  C.flags = sid => {
    const a = C.attAll(sid); const f = [];
    if (a.pct < 75) f.push(['red', 'Attendance ' + a.pct + '%']);
    else if (a.low.length) f.push(['gold', a.low.length === 1 ? a.low[0].subject.name.split(' ')[0] + ' below 75%' : a.low.length + ' subjects below 75%']);
    const s = C.user(sid);
    const cies = C.D.subjects.filter(x => x.cls === s.cls).map(x => C.cie(sid, x.id).pct).filter(x => x != null);
    const avg = cies.length ? cies.reduce((p, q) => p + q, 0) / cies.length : null;
    if (avg != null && avg < 50) f.push(['red', 'Internal marks low']);
    const last = C.D.mentorNotes.filter(n => n.student === sid).map(n => n.date).sort().pop();
    if (!last || daysBetween(last, today()) > 45) f.push(['grey', 'No meeting in 45 days']);
    return f;
  };

  C.notify = (to, text, link) => { C.D.notifications.unshift({ id: C.uid('n'), to, text, link: link || '', date: today(), read: false }); };
  C.log = text => { C.D.audit.unshift({ date: today(), who: C.session.id, text }); };
  C.myNotifs = () => C.D.notifications.filter(n => n.to === C.session.id || n.to === 'role:' + C.session.role);

  /* ---------- Icons ---------- */
  const I = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    check: 'M4 12.5 9 17.5 20 6.5',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    file: 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h8M9 17h6',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
    mega: 'M3 10v4h4l7 5V5L7 10zM17 9a4 4 0 0 1 0 6',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    chat: 'M4 5h16v11H9l-5 4z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7',
    inbox: 'M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5',
    heart: 'M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    tick: 'M4 4h16v16H4zM8 12l3 3 5-6',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    brief: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
    msg: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
    menu: 'M4 7h16M4 12h16M4 17h16',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    out: 'M15 4h4v16h-4M10 16l4-4-4-4M14 12H4',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    up: 'M6 15l6-6 6 6',
    lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
    plus: 'M12 5v14M5 12h14',
    x: 'M6 6l12 12M18 6 6 18',
    dl: 'M12 4v11M7 10l5 5 5-5M5 20h14',
    alert: 'M12 3 2 20h20zM12 10v4M12 17h.01',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
    swap: 'M7 7h13l-3-3M17 17H4l3 3',
    flag: 'M5 21V4h11l-2 4 2 4H5',
  };
  C.ic = (n, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ''}><path d="${I[n]}"/></svg>`;

  /* ---------- Navigation per role ---------- */
  const NAV = {
    student: [
      [null, [['home', 'Home', 'dashboard']]],
      ['Academics', [['cal', 'Timetable', 'timetable'], ['check', 'Attendance', 'attendance'], ['chart', 'Marks & results', 'marks'], ['file', 'Exams', 'exams']]],
      ['Campus', [['mega', 'Announcements', 'announcements'], ['star', 'Happenings', 'events'], ['chat', 'Student forum', 'forum']]],
      ['Support', [['user', 'My mentor', 'mentor'], ['inbox', 'Leave & on-duty', 'requests'], ['heart', 'Wellbeing', 'wellbeing'], ['shield', 'Help desk', 'helpdesk']]],
    ],
    teacher: [
      [null, [['home', 'Home', 'dashboard']]],
      ['Teaching', [['cal', 'My timetable', 'timetable'], ['check', 'Mark attendance', 'mark'], ['edit', 'Marks entry', 'marks-entry'], ['users', 'My mentees', 'mentees']]],
      ['Work', [['tick', 'Approvals', 'approvals'], ['clock', 'My attendance & leave', 'my-leave']]],
      ['Campus', [['mega', 'Announcements', 'announcements'], ['star', 'Happenings', 'events'], ['chat', 'Student forum', 'forum'], ['heart', 'Student wellbeing', 'wellbeing']]],
    ],
    leader: [
      [null, [['grid', 'Overview', 'dashboard']]],
      ['Institution', [['chart', 'Reports', 'reports'], ['tick', 'Approvals', 'approvals'], ['brief', 'Staff', 'staff'], ['shield', 'Grievances', 'grievances']]],
      ['Campus', [['mega', 'Announcements', 'announcements'], ['star', 'Happenings', 'events'], ['chat', 'Student forum', 'forum'], ['heart', 'Wellbeing', 'wellbeing']]],
      ['Updates', [['msg', 'Daily digest', 'digest']]],
    ],
  };
  const BNAV = {
    student: [['home', 'Home', 'dashboard'], ['cal', 'Timetable', 'timetable'], ['check', 'Attendance', 'attendance'], ['chat', 'Forum', 'forum']],
    teacher: [['home', 'Home', 'dashboard'], ['check', 'Attendance', 'mark'], ['edit', 'Marks', 'marks-entry'], ['users', 'Mentees', 'mentees']],
    leader: [['grid', 'Overview', 'dashboard'], ['chart', 'Reports', 'reports'], ['tick', 'Approvals', 'approvals'], ['mega', 'Notices', 'announcements']],
  };
  C.TITLES = {
    dashboard: 'Home', timetable: 'Timetable', attendance: 'Attendance', marks: 'Marks & results', exams: 'Exams', announcements: 'Announcements',
    events: 'Happenings', forum: 'Student forum', mentor: 'My mentor', requests: 'Leave & on-duty', wellbeing: 'Wellbeing', helpdesk: 'Help desk',
    mark: 'Mark attendance', 'marks-entry': 'Marks entry', mentees: 'My mentees', mentee: 'Mentee', approvals: 'Approvals', 'my-leave': 'My attendance & leave',
    reports: 'Reports', staff: 'Staff', grievances: 'Grievances', digest: 'Daily digest', thread: 'Student forum',
  };

  function counts() {
    const D = C.D, me = C.session.id, c = {};
    if (C.session.role === 'student') {
      c.announcements = D.announcements.filter(a => C.canSee(a) && !a.reads.includes(me)).length;
    } else if (C.session.role === 'teacher') {
      c.approvals = D.requests.filter(r => r.to === me && r.status === 'pending').length;
      c.mark = C.unmarked(me).length;
    } else {
      c.approvals = D.requests.filter(r => r.to === me && r.status === 'pending').length;
      c.grievances = D.grievances.filter(g => g.status !== 'Resolved').length;
    }
    return c;
  }
  C.canSee = a => {
    const r = C.session.role;
    if (a.audience === 'all') return true;
    if (a.audience === 'students') return r === 'student' || r !== 'student';
    if (a.audience === 'teachers') return r !== 'student';
    if (a.audience.startsWith('cls:')) return r !== 'student' || C.me().cls === a.audience.slice(4);
    return true;
  };

  /* ---------- Shell ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [name, ...args] = h.split('/');
    return { name: name || 'dashboard', args };
  }
  C.route = route;
  C.go = (r) => { location.hash = '#/' + r; };

  function whoLine(u) {
    if (C.session.role === 'student') return `${esc(u.roll)} · ${esc(C.cls(u.cls).short)}`;
    if (C.session.role === 'teacher') return esc(u.desig);
    return esc(u.title);
  }

  function shell(r, body) {
    const u = C.me(); const role = C.session.role; const cnt = counts();
    const navHtml = NAV[role].map(([g, items]) => `${g ? `<div class="nav-group">${g}</div>` : ''}<div class="nav">${items.map(([ic, label, to]) =>
      `<a href="#/${to}" class="${r.name === to || (to === 'forum' && r.name === 'thread') || (to === 'mentees' && r.name === 'mentee') ? 'on' : ''}">${C.ic(ic)}<span>${label}</span>${cnt[to] ? `<span class="count">${cnt[to]}</span>` : ''}</a>`).join('')}</div>`).join('');
    const nUnread = C.myNotifs().filter(n => !n.read).length;
    const bn = BNAV[role].map(([ic, label, to]) => `<a href="#/${to}" class="${r.name === to ? 'on' : ''}">${C.ic(ic)}${label}${cnt[to] ? `<span class="count">${cnt[to]}</span>` : ''}</a>`).join('');
    const inPath = location.pathname.startsWith('/campus');
    return `
    <div class="demo-strip">Demo portal for a fictional college, with sample data. Changes are saved only in this browser. <button data-act="reset">Reset demo</button>${inPath ? ' · <a href="/">Back to studio</a>' : ''}</div>
    <div class="shell">
      ${C.ui.side ? '<div class="scrim" data-act="side-close"></div>' : ''}
      <aside class="side ${C.ui.side ? 'open' : ''}" aria-label="Main navigation">
        <div class="brand"><div class="crest">KV</div><div><b>${esc(C.D.college.name)}</b><span>Campus Portal · ${esc(C.D.college.year)}</span></div></div>
        <div class="who">${C.av(u.id)}<div><b>${esc(u.name)}</b><span>${whoLine(u)}</span></div></div>
        ${navHtml}
        <div class="nav-group">Account</div>
        <div class="nav"><a href="#" data-act="switch">${C.ic('swap')}<span>Switch role (demo)</span></a><a href="#" data-act="logout">${C.ic('out')}<span>Sign out</span></a></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn mtop-brand" data-act="side-open" aria-label="Open menu">${C.ic('menu')}</button>
          <h1>${esc(r.name === 'dashboard' && role === 'leader' ? 'Overview' : C.TITLES[r.name] || 'Home')}</h1>
          <button class="icon-btn" data-act="pop" data-pop="notif" aria-label="Notifications${nUnread ? ', ' + nUnread + ' unread' : ''}" aria-expanded="${C.ui.pop === 'notif'}">${C.ic('bell')}${nUnread ? '<span class="dot"></span>' : ''}</button>
          <button class="avbtn" data-act="pop" data-pop="menu" aria-label="Account menu" aria-expanded="${C.ui.pop === 'menu'}">${C.av(u.id)}</button>
          ${C.ui.pop === 'notif' ? notifPop() : ''}${C.ui.pop === 'menu' ? menuPop(u) : ''}
        </header>
        <main class="content" id="view">${body}</main>
      </div>
    </div>
    <nav class="bnav" aria-label="Quick navigation">${bn}<button data-act="side-open">${C.ic('menu')}More</button></nav>`;
  }
  function notifPop() {
    const list = C.myNotifs();
    return `<div class="pop" role="dialog" aria-label="Notifications"><div class="pop-head"><b>Notifications</b>${list.some(n => !n.read) ? '<button class="linkbtn small" data-act="notif-all">Mark all read</button>' : ''}</div>
      <div class="pop-list">${list.length ? list.slice(0, 15).map(n => `<a class="pop-item ${n.read ? '' : 'unread'}" href="${esc(n.link || '#/dashboard')}" data-act="notif-open" data-id="${n.id}">${esc(n.text)}<div class="small muted">${C.rel(n.date)}</div></a>`).join('') : '<div class="empty"><b>All caught up</b>No notifications yet.</div>'}</div></div>`;
  }
  function menuPop(u) {
    return `<div class="pop" role="menu" style="width:280px"><div class="pop-head"><div><b>${esc(u.name)}</b><div class="small muted">${whoLine(u)}</div></div></div>
      <button class="menu-item" data-act="password">${C.ic('lock', 'width="18" height="18"')}Change password</button>
      <button class="menu-item" data-act="switch">${C.ic('swap', 'width="18" height="18"')}Switch role (demo)</button>
      <button class="menu-item" data-act="reset">${C.ic('alert', 'width="18" height="18"')}Reset demo data</button>
      <button class="menu-item" data-act="logout">${C.ic('out', 'width="18" height="18"')}Sign out</button></div>`;
  }

  /* ---------- Login ---------- */
  C.loginTab = 'student';
  function loginView() {
    const tab = C.loginTab;
    const ids = { student: 'KVC23CS014', teacher: 'KVC-F-021', leader: 'principal' };
    const hints = {
      student: 'Signs you in as <b>Ananya Gowda</b>, BSc Computer Science, Sem 3. Try any roll number from KVC23CS001 to KVC23CS036 to see another student.',
      teacher: 'Signs you in as <b>Dr. Lakshmi Narayan</b>, who teaches Data Structures and mentors 12 students.',
      leader: 'Signs you in as <b>Dr. Prakash Hegde</b>, Principal, with the institution-wide view.',
    };
    return `
    <div class="demo-strip">Demo portal for a fictional college. Sign-in is open: any password works.${location.pathname.startsWith('/campus') ? ' <a href="/">Back to studio</a>' : ''}</div>
    <div class="login">
      <section class="login-art">
        <div class="brand"><div class="crest">KV</div><div><b>${esc(C.D.college.full)}</b><span>${esc(C.D.college.city)} · Campus Portal</span></div></div>
        <div>
          <h1>Everything your campus day needs, in one place.</h1>
          <p>Timetables, attendance, marks, notices, mentoring and support, for students, teachers and college leaders. Works on any phone.</p>
          <div class="login-feats"><span>Attendance planner</span><span>Marks & results</span><span>Mentoring</span><span>Student forum</span><span>Confidential wellbeing</span><span>Leave & approvals</span></div>
        </div>
        <svg class="river" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 210C120 170 230 250 360 210S600 120 800 170V300H0z" fill="#0E6587" opacity=".55"/>
          <path d="M0 250C150 215 260 280 420 245S650 190 800 225V300H0z" fill="#0A2A3B" opacity=".55"/>
          <path d="M0 232C140 200 250 262 390 228S620 158 800 198" fill="none" stroke="#F2A541" stroke-width="2" opacity=".7"/>
        </svg>
      </section>
      <section class="login-main">
        <form class="login-card" data-form="login" autocomplete="off">
          <h2>Sign in</h2>
          <p class="muted">Use the ID and password the college gave you.</p>
          <div class="tabs" role="tablist">${['student', 'teacher', 'leader'].map(t => `<button type="button" role="tab" aria-selected="${t === tab}" data-act="login-tab" data-tab="${t}">${t === 'leader' ? 'Leadership' : t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
          <label class="f" for="lid">${tab === 'student' ? 'Student ID (roll number)' : tab === 'teacher' ? 'Staff ID' : 'Username'}</label>
          <input class="inp" id="lid" name="id" value="${ids[tab]}" required autocapitalize="characters">
          <label class="f" for="lpw">Password</label>
          <input class="inp" id="lpw" name="pw" type="password" value="demo1234" required>
          <p class="small" style="margin:10px 0 16px;text-align:right"><button type="button" class="linkbtn" data-act="forgot">Forgot password?</button></p>
          <button class="btn block gold" type="submit" style="min-height:48px;font-size:15px">Sign in</button>
          <p class="small muted" id="lerr" role="alert" style="color:var(--red-ink);margin-top:10px"></p>
          <div class="role-hint">${hints[tab]}</div>
        </form>
      </section>
    </div>`;
  }

  /* ---------- Render ---------- */
  C.render = () => {
    const root = document.getElementById('app');
    if (!C.session || !C.me()) { root.innerHTML = loginView(); document.title = 'Sign in · Campus Portal'; return; }
    const r = route();
    let view = C.V[r.name];
    if (!view || (view.roles && !view.roles.includes(C.session.role))) { r.name = 'dashboard'; view = C.V.dashboard; }
    let body;
    try { body = view.render(r.args); } catch (e) { console.error(e); body = `<div class="card empty"><b>Something went wrong on this page.</b>${esc(e.message)}</div>`; }
    root.innerHTML = shell(r, body);
    document.title = `${C.TITLES[r.name] || 'Home'} · Campus Portal`;
    if (view.after) view.after(r.args);
  };
  C.view = (name, roles, render, after) => { C.V[name] = { roles, render, after }; };

  /* ---------- Modal & toast ---------- */
  C.modal = (title, html) => {
    C.closeModal();
    const el = document.createElement('div'); el.className = 'modal-back'; el.id = 'modal';
    el.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><h2>${esc(title)}</h2><button class="icon-btn" data-act="modal-close" aria-label="Close">${C.ic('x')}</button></div><div class="modal-b">${html}</div></div>`;
    el.addEventListener('click', e => { if (e.target === el) C.closeModal(); });
    document.body.appendChild(el);
    const f = el.querySelector('input,select,textarea,button:not([data-act="modal-close"])'); if (f) f.focus();
  };
  C.closeModal = () => { const m = document.getElementById('modal'); if (m) m.remove(); };
  let tt;
  C.toast = msg => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200);
  };
  C.empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text || '')}</div>`;

  /* ---------- Core actions ---------- */
  Object.assign(C.A, {
    'login-tab': el => { C.loginTab = el.dataset.tab; C.render(); },
    forgot: () => C.modal('Reset your password', `<p>On the live portal, enter your ID and we send a one-time code to the mobile number and email registered with the college office.</p><p class="muted small">Students who no longer have access to their registered number can reset it at the admin office with their college ID card.</p><div class="modal-f"><button class="btn" data-act="modal-close">Got it</button></div>`),
    'modal-close': () => C.closeModal(),
    'side-open': () => { C.ui.side = true; C.ui.pop = null; C.render(); },
    'side-close': () => { C.ui.side = false; C.render(); },
    pop: el => { C.ui.pop = C.ui.pop === el.dataset.pop ? null : el.dataset.pop; C.render(); },
    'notif-all': () => { C.myNotifs().forEach(n => { n.read = true; }); C.save(); C.render(); },
    'notif-open': el => { const n = C.D.notifications.find(x => x.id === el.dataset.id); if (n) n.read = true; C.ui.pop = null; C.save(); setTimeout(C.render, 0); },
    logout: (el, e) => { e.preventDefault(); C.session = null; store.del(SKEY); C.ui.pop = null; C.ui.side = false; location.hash = ''; C.render(); },
    switch: (el, e) => { e.preventDefault(); C.ui.pop = null; C.ui.side = false;
      C.modal('Switch role (demo)', `<p class="muted">See the same portal from another point of view.</p>
        <div class="stack">${[['student', 's14', 'Student', 'Ananya Gowda · BSc CS Sem 3'], ['teacher', 't1', 'Teacher and mentor', 'Dr. Lakshmi Narayan'], ['leader', 'l1', 'Principal', 'Dr. Prakash Hegde']].map(([r, id, t, s]) =>
          `<button class="btn ghost block" style="justify-content:flex-start;padding:12px 14px;min-height:56px" data-act="as" data-role="${r}" data-id="${id}">${C.av(id, 'sm')}<span style="text-align:left"><b style="display:block">${t}</b><span class="small muted">${s}</span></span></button>`).join('')}</div>`); },
    as: el => { C.session = { role: el.dataset.role, id: el.dataset.id }; store.set(SKEY, JSON.stringify(C.session)); C.closeModal(); location.hash = '#/dashboard'; C.render(); window.scrollTo(0, 0); },
    reset: () => { if (!confirmBox()) return; },
    password: () => { C.ui.pop = null; C.render(); C.modal('Change password', `<form data-form="password"><label class="f">Current password</label><input class="inp" type="password" required><label class="f">New password</label><input class="inp" type="password" minlength="8" required><label class="f">Confirm new password</label><input class="inp" type="password" minlength="8" required><p class="small muted" style="margin-top:10px">At least 8 characters. Avoid your roll number or date of birth.</p><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Update password</button></div></form>`); },
  });
  function confirmBox() {
    C.ui.pop = null; C.render();
    C.modal('Reset the demo?', `<p>This restores all sample data (attendance, marks, posts, requests) to how it started. Anything you changed in this browser will be cleared.</p><div class="modal-f"><button class="btn ghost" data-act="modal-close">Cancel</button><button class="btn danger" data-act="reset-yes">Reset demo</button></div>`);
    return false;
  }
  C.A['reset-yes'] = () => { C.D = Seed.seedData(); C.save(); C.closeModal(); C.toast('Demo data reset.'); C.render(); };
  Object.assign(C.F, {
    login: (form, d) => {
      const id = d.id.trim().toUpperCase(); const tab = C.loginTab; let sess = null;
      if (tab === 'student') { const s = C.D.students.find(x => x.roll === id); if (s) sess = { role: 'student', id: s.id }; }
      else if (tab === 'teacher') sess = { role: 'teacher', id: 't1' };
      else sess = { role: 'leader', id: 'l1' };
      if (!sess) { document.getElementById('lerr').textContent = 'We could not find that roll number. Try KVC23CS014.'; return; }
      C.session = sess; store.set(SKEY, JSON.stringify(sess)); location.hash = '#/dashboard'; C.render(); window.scrollTo(0, 0);
    },
    password: () => { C.closeModal(); C.toast('Password updated (demo).'); },
  });

  /* ---------- Event delegation ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) {
      if (C.ui.pop && !e.target.closest('.pop')) { C.ui.pop = null; C.render(); }
      return;
    }
    const fn = C.A[el.dataset.act];
    if (fn) { if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault();
    const fn = C.F[f.dataset.form]; if (!fn) return;
    const fd = new FormData(f); const d = {};
    for (const [k, v] of fd.entries()) d[k] = v;
    fn(f, d);
  });
  document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && C.A[el.dataset.input]) C.A[el.dataset.input](el, e); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && C.A[el.dataset.change]) C.A[el.dataset.change](el, e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.getElementById('modal')) C.closeModal(); else if (C.ui.pop || C.ui.side) { C.ui.pop = null; C.ui.side = false; C.render(); } } });
  window.addEventListener('hashchange', () => { C.ui.pop = null; C.ui.side = false; C.render(); window.scrollTo(0, 0); });
  C.boot = () => C.render();
})();
