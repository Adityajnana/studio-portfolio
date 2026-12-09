/* Team Portal (NGO demo): core (state, helpers, shell, router, events). */
(function () {
  'use strict';
  const C = (window.C = { V: {}, A: {}, F: {}, after: {} });
  const Seed = window.TeamSeed;
  const KEY = 'mmt-team-demo-v1', SKEY = 'mmt-team-session';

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
        if (d.version === 1 && daysBetween(d.created, today()) <= 2) return d;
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

  C.user = id => C.D.people.find(p => p.id === id) || C.D.leads.find(p => p.id === id) || C.D.dataUsers.find(p => p.id === id) || (id === 'system' ? { id, name: 'System' } : null);
  C.roleOf = id => id[0] === 'p' ? 'member' : id[0] === 'L' ? 'lead' : id[0] === 'd' ? 'data' : 'other';
  C.nameOf = id => (C.user(id) || { name: 'Unknown' }).name;
  C.first = id => { const n = C.nameOf(id).replace(/^(Dr\.|Prof\.|Ms\.|Mr\.)\s*/, ''); return n.split(' ')[0]; };
  C.initials = id => C.nameOf(id).replace(/^(Dr\.|Prof\.|Ms\.|Mr\.)\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('');
  const PALETTE = ['#0B4F6C', '#6D4BD6', '#2A9D5C', '#C2410C', '#0E7490', '#9D174D', '#4D7C0F', '#B45309', '#1D4ED8', '#7C2D12'];
  C.color = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };
  C.av = (id, cls) => `<span class="avatar ${cls || ''}" style="background:${C.color(id)}" aria-hidden="true">${esc(C.initials(id))}</span>`;
  C.me = () => C.session && C.user(C.session.id);

  C.site = id => id === 'hq' ? { id: 'hq', name: 'Head office', code: 'HQ' } : C.D.sites.find(s => s.id === id);
  C.field = () => C.D.people.filter(p => p.site !== 'hq');
  C.inr = n => '₹' + Number(n).toLocaleString('en-IN');
  C.workdays = (a, b) => { let n = 0; for (let d = toDate(a); d <= toDate(b); d = Seed.addDays(d, 1)) if (d.getDay() !== 0) n++; return n; };
  C.updOf = (pid, date) => C.D.updates.find(u => u.by === pid && u.date === date);
  C.myTasks = pid => C.D.tasks.filter(t => t.to.includes(pid) && t.status[pid] !== 'done');
  C.fuState = (due, done) => { if (done) return 'done'; const n = daysBetween(today(), due); return n < -14 ? 'overdue' : n <= 7 ? 'due' : 'later'; };
  C.compBal = pid => C.D.compoffs.filter(c => c.by === pid && c.status === 'approved' && !c.used).length;
  C.notify = (to, text, link) => { C.D.notifications.unshift({ id: C.uid('n'), to, text, link: link || '', date: today(), read: false }); };
  C.log = text => { C.D.audit.unshift({ date: today(), who: C.session.id, text }); };
  C.myNotifs = () => C.D.notifications.filter(n => n.to === C.session.id);
  C.pbar = (pct, cls, mark) => `<div class="bar ${cls || ''}" role="img" aria-label="${Math.round(pct)}%"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i>${mark ? `<span class="mark" style="left:${mark}%"></span>` : ''}</div>`;
  C.download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  C.greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  C.chipStatus = s => `<span class="chip ${s === 'approved' || s === 'paid' || s === 'done' ? 'green' : s === 'rejected' ? 'red' : 'gold'}">${s === 'pending' || s === 'submitted' ? 'Waiting' : s[0].toUpperCase() + s.slice(1)}</span>`;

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
    pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    upload: 'M12 16V5M7 10l5-5 5 5M5 20h14',
    copy: 'M8 8h12v12H8zM4 16V4h12',
    mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  };
  C.ic = (n, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ''}><path d="${I[n]}"/></svg>`;

  // Logo: a banyan tree, shelter with many roots.
  const LOGO = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M16 4c-6 0-11 3.6-11 8.2 0 3 2.3 5.4 5.6 6.4H21.4c3.3-1 5.6-3.4 5.6-6.4C27 7.6 22 4 16 4z" fill="#13302E"/><path d="M14.6 18.6V27M17.4 18.6V27M11 18.6c0 3-1.2 6.2-2.6 8.4M21 18.6c0 3 1.2 6.2 2.6 8.4M8.5 27h15" stroke="#13302E" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  C.LOGO = LOGO;

  /* ---------- Navigation per role ---------- */
  const NAV = {
    member: [
      [null, [['home', 'Today', 'dashboard']]],
      ['My work', [['tick', 'Tasks', 'tasks'], ['edit', 'Daily update', 'update'], ['file', 'Bills', 'bills'], ['clock', 'Leave & comp-off', 'leave']]],
      ['Programme', [['pin', 'My site', 'sites'], ['star', 'Activities', 'activities'], ['chart', 'In numbers', 'numbers'], ['users', 'Team', 'team']]],
      ['For you', [['heart', 'Debrief & support', 'support']]],
    ],
    lead: [
      [null, [['grid', 'Overview', 'dashboard']]],
      ['Manage', [['tick', 'Tasks', 'tasks'], ['inbox', 'Approvals', 'approvals'], ['file', 'Bills', 'bills'], ['users', 'Team', 'team']]],
      ['Programme', [['pin', 'Sites', 'sites'], ['star', 'Activities', 'activities'], ['chart', 'In numbers', 'numbers'], ['edit', 'Daily updates', 'feed']]],
      ['Updates', [['msg', 'WhatsApp digest', 'digest'], ['shield', 'Activity log', 'audit']]],
    ],
    data: [
      [null, [['home', 'Data desk', 'dashboard']]],
      ['Data', [['pin', 'Sites & checks', 'sites'], ['check', 'Data entry status', 'entry'], ['chart', 'In numbers', 'numbers']]],
    ],
  };
  const BNAV = {
    member: [['home', 'Today', 'dashboard'], ['tick', 'Tasks', 'tasks'], ['edit', 'Update', 'update'], ['file', 'Bills', 'bills']],
    lead: [['grid', 'Overview', 'dashboard'], ['inbox', 'Approvals', 'approvals'], ['tick', 'Tasks', 'tasks'], ['pin', 'Sites', 'sites']],
    data: [['home', 'Desk', 'dashboard'], ['pin', 'Sites', 'sites'], ['check', 'Entry', 'entry'], ['chart', 'Numbers', 'numbers']],
  };
  C.TITLES = {
    dashboard: 'Today', tasks: 'Tasks', task: 'Task', update: 'Daily update', bills: 'Bills', leave: 'Leave & comp-off', sites: 'Sites', site: 'Site',
    activities: 'Activities', numbers: 'In numbers', team: 'Team', support: 'Debrief & support', approvals: 'Approvals', feed: 'Daily updates',
    digest: 'WhatsApp digest', audit: 'Activity log', entry: 'Data entry status',
  };
  function counts() {
    const D = C.D, me = C.session.id, c = {};
    if (C.session.role === 'member') { c.tasks = C.myTasks(me).length; c.update = C.updOf(me, today()) ? 0 : 1; }
    else if (C.session.role === 'lead') { c.approvals = D.leaves.filter(l => l.status === 'pending').length + D.compoffs.filter(x => x.status === 'pending').length; c.bills = D.bills.filter(b => b.status === 'submitted').length; }
    else { c.sites = Object.values(D.checks).reduce((n, k) => n + k.issues.filter(i => i.status === 'open').length, 0); }
    return c;
  }

  /* ---------- Shell ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [name, ...args] = h.split('/');
    return { name: name || 'dashboard', args };
  }
  C.route = route;
  C.go = (r) => { location.hash = '#/' + r; };

  function whoLine(u) {
    if (C.session.role === 'member') return `${esc(u.desig)} · ${esc(C.site(u.site).name)}`;
    return esc(u.title);
  }

  function shell(r, body) {
    const u = C.me(); const role = C.session.role; const cnt = counts();
    const navHtml = NAV[role].map(([g, items]) => `${g ? `<div class="nav-group">${g}</div>` : ''}<div class="nav">${items.map(([ic, label, to]) =>
      `<a href="#/${to}" class="${r.name === to || (to === 'tasks' && r.name === 'task') || (to === 'sites' && r.name === 'site') ? 'on' : ''}">${C.ic(ic)}<span>${label}</span>${cnt[to] ? `<span class="count">${cnt[to]}</span>` : ''}</a>`).join('')}</div>`).join('');
    const nUnread = C.myNotifs().filter(n => !n.read).length;
    const bn = BNAV[role].map(([ic, label, to]) => `<a href="#/${to}" class="${r.name === to ? 'on' : ''}">${C.ic(ic)}${label}${cnt[to] ? `<span class="count">${cnt[to]}</span>` : ''}</a>`).join('');
    const inPath = location.pathname.startsWith('/team');
    return `
    <div class="demo-strip">Demo portal for a fictional NGO, with sample data. Changes are saved only in this browser. <button data-act="reset">Reset demo</button>${inPath ? ' · <a href="/">Back to studio</a>' : ''}</div>
    <div class="shell">
      ${C.ui.side ? '<div class="scrim" data-act="side-close"></div>' : ''}
      <aside class="side ${C.ui.side ? 'open' : ''}" aria-label="Main navigation">
        <div class="brand"><div class="crest">${LOGO}</div><div><b>${esc(C.D.org.short)}</b><span>Team Portal · ${esc(C.D.org.year)}</span></div></div>
        <div class="who">${C.av(u.id)}<div><b>${esc(u.name)}</b><span>${whoLine(u)}</span></div></div>
        ${navHtml}
        <div class="nav-group">Account</div>
        <div class="nav"><a href="#" data-act="switch">${C.ic('swap')}<span>Switch role (demo)</span></a><a href="#" data-act="logout">${C.ic('out')}<span>Sign out</span></a></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn mtop-brand" data-act="side-open" aria-label="Open menu">${C.ic('menu')}</button>
          <h1>${esc(r.name === 'dashboard' ? (role === 'lead' ? 'Overview' : role === 'data' ? 'Data desk' : 'Today') : C.TITLES[r.name] || 'Today')}</h1>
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
  C.loginTab = 'member';
  function loginView() {
    const tab = C.loginTab;
    const ids = { member: 'kavya.rao', lead: 'meera.iyer', data: 'dataentry' };
    const hints = {
      member: 'Signs you in as <b>Kavya Rao</b>, Field Counsellor at the Nandipura site.',
      lead: 'Signs you in as <b>Dr. Meera Iyer</b>, Programme Lead, with every site at a glance.',
      data: 'A restricted <b>data-entry-only</b> account: sites, data checks and entry status, nothing else.',
    };
    return `
    <div class="demo-strip">Demo portal for a fictional NGO. Sign-in is open: any password works.${location.pathname.startsWith('/team') ? ' <a href="/">Back to studio</a>' : ''}</div>
    <div class="login">
      <section class="login-art">
        <div class="brand"><div class="crest">${LOGO}</div><div><b>${esc(C.D.org.name)}</b><span>${esc(C.D.org.programme)}</span></div></div>
        <div>
          <h1>Less time on paperwork. More time with people.</h1>
          <p>One place for your field team's tasks, daily updates, leave, bills, follow-ups and data checks. Built for programmes that run on WhatsApp and spreadsheets today.</p>
          <div class="login-feats"><span>Daily updates in a minute</span><span>Tasks & reminders</span><span>Leave & comp-offs</span><span>Bills read automatically</span><span>Follow-up due lists</span><span>Data checks</span><span>WhatsApp digest</span></div>
        </div>
        <svg class="river" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 210C120 170 230 250 360 210S600 120 800 170V300H0z" fill="#2B7A74" opacity=".55"/>
          <path d="M0 250C150 215 260 280 420 245S650 190 800 225V300H0z" fill="#13302E" opacity=".55"/>
          <path d="M0 232C140 200 250 262 390 228S620 158 800 198" fill="none" stroke="#F2A541" stroke-width="2" opacity=".7"/>
        </svg>
      </section>
      <section class="login-main">
        <form class="login-card" data-form="login" autocomplete="off">
          <h2>Sign in</h2>
          <p class="muted">Use the username your programme lead gave you.</p>
          <div class="tabs" role="tablist">${[['member', 'Field team'], ['lead', 'Programme lead'], ['data', 'Data entry']].map(([t, l]) => `<button type="button" role="tab" aria-selected="${t === tab}" data-act="login-tab" data-tab="${t}">${l}</button>`).join('')}</div>
          <label class="f" for="lid">Username</label>
          <input class="inp" id="lid" name="id" value="${ids[tab]}" required autocapitalize="none">
          <label class="f" for="lpw">Password</label>
          <input class="inp" id="lpw" name="pw" type="password" value="demo1234" required>
          <p class="small" style="margin:10px 0 16px;text-align:right"><button type="button" class="linkbtn" data-act="forgot">Forgot password?</button></p>
          <button class="btn block gold" type="submit" style="min-height:48px;font-size:15px">Sign in</button>
          <div class="role-hint">${hints[tab]}</div>
        </form>
      </section>
    </div>`;
  }

  /* ---------- Render ---------- */
  C.render = () => {
    const root = document.getElementById('app');
    if (!C.session || !C.me()) { root.innerHTML = loginView(); document.title = 'Sign in · Team Portal'; return; }
    const r = route();
    let view = C.V[r.name];
    if (!view || (view.roles && !view.roles.includes(C.session.role))) { r.name = 'dashboard'; view = C.V.dashboard; }
    let body;
    try { body = view.render(r.args); } catch (e) { console.error(e); body = `<div class="card empty"><b>Something went wrong on this page.</b>${esc(e.message)}</div>`; }
    root.innerHTML = shell(r, body);
    document.title = `${C.TITLES[r.name] || 'Home'} · Team Portal`;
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
    forgot: () => C.modal('Reset your password', `<p>On the live portal, enter your username and we email you a link to set a new password. The link works once and expires in 30 minutes.</p><p class="muted small">No access to your email? Ask your programme lead to reset it from the Team page.</p><div class="modal-f"><button class="btn" data-act="modal-close">Got it</button></div>`),
    'modal-close': () => C.closeModal(),
    'side-open': () => { C.ui.side = true; C.ui.pop = null; C.render(); },
    'side-close': () => { C.ui.side = false; C.render(); },
    pop: el => { C.ui.pop = C.ui.pop === el.dataset.pop ? null : el.dataset.pop; C.render(); },
    'notif-all': () => { C.myNotifs().forEach(n => { n.read = true; }); C.save(); C.render(); },
    'notif-open': el => { const n = C.D.notifications.find(x => x.id === el.dataset.id); if (n) n.read = true; C.ui.pop = null; C.save(); setTimeout(C.render, 0); },
    logout: (el, e) => { e.preventDefault(); C.session = null; store.del(SKEY); C.ui.pop = null; C.ui.side = false; location.hash = ''; C.render(); },
    switch: (el, e) => { e.preventDefault(); C.ui.pop = null; C.ui.side = false;
      C.modal('Switch role (demo)', `<p class="muted">See the same portal from another point of view.</p>
        <div class="stack">${[['member', 'p1', 'Field team member', 'Kavya Rao · Field Counsellor, Nandipura'], ['lead', 'L1', 'Programme lead', 'Dr. Meera Iyer'], ['data', 'd1', 'Data-entry-only account', 'Restricted access']].map(([r, id, t, s]) =>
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
      const tab = C.loginTab; const sess = tab === 'member' ? { role: 'member', id: 'p1' } : tab === 'lead' ? { role: 'lead', id: 'L1' } : { role: 'data', id: 'd1' };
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
