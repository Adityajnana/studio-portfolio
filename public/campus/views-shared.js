/* Campus Portal: views shared by all roles (timetable, announcements, happenings, forum, wellbeing). */
(function () {
  'use strict';
  const { esc, ic } = C;
  const role = () => C.session.role;
  const staff = () => role() !== 'student';

  C.pbar = (pct, cls, mark) => `<div class="bar ${cls || ''}" role="img" aria-label="${pct}%"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i>${mark ? `<span class="mark" style="left:${mark}%"></span>` : ''}</div>`;
  C.attCls = p => p < 75 ? 'red' : p < 80 ? 'gold' : 'green';

  /* ---------- Timetable ---------- */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAYNAME = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
  function slotsFor(day) {
    const D = C.D;
    if (role() === 'student') {
      const cls = C.me().cls; const labs = (D.labs[cls] || {})[day] || [];
      return (D.timetable[cls][day] || []).map((s, p) => s ? { subject: s, cls, lab: labs.includes(p) } : null);
    }
    const out = [null, null, null, null, null, null];
    if (role() === 'teacher') C.teacherDay(C.session.id, dateOfDay(day)).forEach(x => { out[x.period - 1] = x; });
    return out;
  }
  function dateOfDay(day) {
    const t = C.toDate(C.today()); const cur = t.getDay(); const want = DAYS.indexOf(day) + 1;
    return window.CampusSeed.iso(window.CampusSeed.addDays(t, want - (cur === 0 ? 7 : cur)));
  }
  function cellInfo(x) {
    if (!x) return '';
    const s = C.subject(x.subject);
    return role() === 'student' ? `<b>${esc(s.name)}</b><span>${esc(s.room)} · ${esc(C.first(s.teacher) === 'Lakshmi' ? 'Dr. Lakshmi' : C.nameOf(s.teacher).split(' ').slice(0, 2).join(' '))}</span>`
      : `<b>${esc(s.name)}</b><span>${esc(C.cls(x.cls).short)} · ${esc(s.room)}</span>`;
  }
  C.view('timetable', null, () => {
    const D = C.D; const todayKey = C.dayKey(C.today()); const now = C.nowMins();
    const curP = D.periods.findIndex(p => now >= C.mins(p.start) && now <= C.mins(p.end));
    if (!C.ui.ttDay) C.ui.ttDay = DAYS.includes(todayKey) ? todayKey : 'Mon';
    if (role() === 'leader') {
      return `<div class="card"><h2>Class timetables</h2><p class="muted">Leaders see every class timetable. In this demo, the BSc Computer Science Sem 3 A timetable is shown.</p></div>` + ttGrid('cs3a', todayKey, curP);
    }
    const head = role() === 'student' ? `${esc(C.cls(C.me().cls).name)}` : 'Your teaching week';
    const grid = `<div class="card tt-wrap"><div class="card-h"><h2>${head}</h2><span class="chip">${esc(D.college.term)}</span></div><div class="tbl-wrap"><table class="tt">
      <thead><tr><th class="day"></th>${D.periods.map(p => `<th>P${p.n}<br><span class="soft" style="font-weight:500">${C.time12(p.start)}</span></th>`).join('')}</tr></thead>
      <tbody>${DAYS.map(d => `<tr class="${d === todayKey ? 'today' : ''}"><th class="day">${d}${d === todayKey ? '<br><span class="chip" style="font-size:10px;padding:1px 6px">Today</span>' : ''}</th>${slotsFor(d).map((x, p) =>
        `<td class="${x ? '' : 'empty'} ${x && x.lab ? 'lab' : ''} ${d === todayKey && p === curP && x ? 'now' : ''}">${cellInfo(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="small muted" style="margin:10px 0 0">Short break 10:45–11:05 · Lunch 12:50–2:00 pm. Room changes appear here and as a notification.</p></div>`;
    const sel = C.ui.ttDay;
    const list = `<div class="daylist"><div class="filters" role="tablist">${DAYS.map(d => `<button class="fbtn" role="tab" aria-pressed="${d === sel}" data-act="tt-day" data-day="${d}">${d}</button>`).join('')}</div>
      <div class="card"><div class="card-h"><h2>${DAYNAME[sel]}${sel === todayKey ? ' (today)' : ''}</h2></div><ul class="tl">${slotsFor(sel).map((x, p) => {
        const per = D.periods[p]; if (!x) return `<li class="done"><div class="t"><b>${C.time12(per.start)}</b></div><div class="soft">Free period</div><div></div></li>`;
        const live = sel === todayKey && p === curP;
        return `<li class="${live ? 'now' : ''}"><div class="t"><b>${C.time12(per.start)}</b>${C.time12(per.end)}</div><div>${cellInfo(x).replace('<span>', '<div class="small muted">').replace('</span>', '</div>')}</div><div>${x.lab ? '<span class="chip violet">Lab</span>' : ''}${live ? ' <span class="chip">Now</span>' : ''}</div></li>`;
      }).join('')}</ul></div></div>`;
    return grid + list;
  });
  function ttGrid(cls, todayKey, curP) {
    const D = C.D; const labs = D.labs[cls] || {};
    return `<div class="card" style="margin-top:16px"><div class="tbl-wrap"><table class="tt"><thead><tr><th class="day"></th>${D.periods.map(p => `<th>P${p.n} · ${C.time12(p.start)}</th>`).join('')}</tr></thead><tbody>
      ${DAYS.map(d => `<tr class="${d === todayKey ? 'today' : ''}"><th class="day">${d}</th>${D.timetable[cls][d].map((s, p) => s ? `<td class="${(labs[d] || []).includes(p) ? 'lab' : ''} ${d === todayKey && p === curP ? 'now' : ''}"><b>${esc(C.subject(s).name)}</b><span>${esc(C.nameOf(C.subject(s).teacher))}</span></td>` : '<td class="empty"></td>').join('')}</tr>`).join('')}
    </tbody></table></div></div>`;
  }
  C.A['tt-day'] = el => { C.ui.ttDay = el.dataset.day; C.render(); };

  /* ---------- Announcements ---------- */
  const CATS = ['Academic', 'Exams', 'Events', 'Placements', 'Scholarships', 'Wellbeing', 'Staff'];
  const catChip = c => ({ Exams: 'red', Academic: '', Events: 'violet', Placements: 'green', Scholarships: 'gold', Wellbeing: 'green', Staff: 'grey' }[c] || '');
  function audienceSize(a) {
    const D = C.D;
    if (a.audience === 'teachers') return D.teachers.length;
    if (a.audience === 'students') return D.students.length;
    if (a.audience.startsWith('cls:')) return C.studentsOf(a.audience.slice(4)).length;
    return D.students.length + D.teachers.length;
  }
  const audLabel = a => a === 'all' ? 'Everyone' : a === 'students' ? 'All students' : a === 'teachers' ? 'Teachers only' : C.cls(a.slice(4)).short;
  C.view('announcements', null, () => {
    const D = C.D; const me = C.session.id; const f = C.ui.filters.ann || 'All'; const q = (C.ui.filters.annq || '').toLowerCase();
    const cats = role() === 'student' ? CATS.filter(c => c !== 'Staff') : CATS;
    let list = D.announcements.filter(C.canSee).filter(a => role() !== 'student' || a.audience !== 'teachers');
    if (f === 'Unread') list = list.filter(a => !a.reads.includes(me));
    else if (f !== 'All') list = list.filter(a => a.cat === f);
    if (q) list = list.filter(a => (a.title + ' ' + a.body).toLowerCase().includes(q));
    list.sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date));
    const toAck = D.announcements.filter(C.canSee).filter(a => a.ack && !a.acks.includes(me) && (role() === 'student' ? a.audience !== 'teachers' : a.audience === 'teachers'));
    return `${toAck.length ? `<div class="alert gold">${ic('alert')}<div><b>${C.plural(toAck.length, 'notice needs', 'notices need')} your acknowledgement.</b> Important notices ask you to confirm you have read them.</div></div>` : ''}
      <div class="filters">
        ${['All', 'Unread', ...cats].map(c => `<button class="fbtn" aria-pressed="${f === c}" data-act="ann-f" data-v="${c}">${c}</button>`).join('')}
      </div>
      <div class="filters"><label class="search">${ic('search')}<input class="inp" type="search" placeholder="Search notices" value="${esc(C.ui.filters.annq || '')}" data-input="ann-q" aria-label="Search notices"></label>
      ${staff() ? `<button class="btn" data-act="ann-new">${ic('plus', 'width="18" height="18"')}New announcement</button>` : ''}</div>
      <div class="card pad0" id="annlist">${list.length ? list.map(a => annCard(a, me)).join('') : C.empty('No notices here', 'Try another filter.')}</div>`;
  }, () => {
    const me = C.session.id; let changed = false;
    C.D.announcements.filter(C.canSee).forEach(a => { if (!a.reads.includes(me)) { a.reads.push(me); changed = true; } });
    if (changed) C.save();
  });
  function annCard(a, me) {
    const size = audienceSize(a);
    return `<article class="ann ${a.reads.includes(me) ? '' : 'unread'}">
      <div class="ann-h">${a.pinned ? '<span class="pin">Pinned</span> ·' : ''}<span class="chip ${catChip(a.cat)}">${esc(a.cat)}</span><span>${C.rel(a.date)}</span><span>· ${esc(C.nameOf(a.by))}</span>${staff() ? `<span>· To: ${audLabel(a.audience)}</span>` : ''}</div>
      <h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>
      <div class="ann-f">
        ${a.ack ? (a.acks.includes(me) ? `<span class="chip green">${ic('check', 'width="14" height="14"')} Acknowledged</span>` : (role() === 'student' ? a.audience !== 'teachers' : a.audience === 'teachers') ? `<button class="btn sm gold" data-act="ack" data-id="${a.id}">I have read this</button>` : '') : ''}
        ${staff() ? `<span>Seen by ${Math.min(size, a.reads.length)} of ${size}</span>${a.ack ? `<span>· Acknowledged ${Math.round(a.acks.length / size * 100)}%</span>` : ''}` : ''}
        ${staff() && (a.by === C.session.id || role() === 'leader') ? `<button class="linkbtn small" data-act="ann-pin" data-id="${a.id}">${a.pinned ? 'Unpin' : 'Pin'}</button>${a.ack && a.acks.length < size ? `<button class="linkbtn small" data-act="ann-remind" data-id="${a.id}">Remind those who haven't read</button>` : ''}` : ''}
      </div></article>`;
  }
  Object.assign(C.A, {
    'ann-f': el => { C.ui.filters.ann = el.dataset.v; C.render(); },
    'ann-q': el => { C.ui.filters.annq = el.value; const pos = el.selectionStart; C.render(); const n = document.querySelector('[data-input="ann-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } },
    ack: el => { const a = C.D.announcements.find(x => x.id === el.dataset.id); a.acks.push(C.session.id); C.save(); C.toast('Thanks. Your acknowledgement is recorded.'); C.render(); },
    'ann-pin': el => { const a = C.D.announcements.find(x => x.id === el.dataset.id); a.pinned = !a.pinned; C.save(); C.render(); },
    'ann-remind': el => { const a = C.D.announcements.find(x => x.id === el.dataset.id); const n = audienceSize(a) - a.acks.length; C.toast(`Reminder sent to ${n} people by app notification and WhatsApp (demo).`); },
    'ann-new': () => C.modal('New announcement', `<form data-form="ann">
      <label class="f">Title</label><input class="inp" name="title" required maxlength="120" placeholder="e.g. Lab exam schedule">
      <div class="row2"><div><label class="f">Category</label><select class="inp" name="cat">${CATS.map(c => `<option>${c}</option>`).join('')}</select></div>
      <div><label class="f">Send to</label><select class="inp" name="audience"><option value="all">Everyone</option><option value="students">All students</option><option value="cls:cs3a">BSc CS 3A only</option><option value="cls:bca1">BCA 1A only</option><option value="teachers">Teachers only</option></select></div></div>
      <label class="f">Message</label><textarea class="inp" name="body" required rows="5"></textarea>
      <label class="check"><input type="checkbox" name="pinned"> Pin to the top</label>
      <label class="check"><input type="checkbox" name="ack"> Ask readers to confirm they have read it</label>
      <label class="check"><input type="checkbox" name="wa" checked> Also send a short WhatsApp alert</label>
      <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Post announcement</button></div></form>`),
  });
  C.F.ann = (form, d) => {
    C.D.announcements.unshift({ id: C.uid('a'), title: d.title.trim(), body: d.body.trim(), cat: d.cat, by: C.session.id, date: C.today(), pinned: !!d.pinned, ack: !!d.ack, audience: d.audience, reads: [C.session.id], acks: [] });
    C.log(`Posted announcement "${d.title.trim()}".`);
    if (d.audience !== 'teachers') C.notify('s14', 'New notice: ' + d.title.trim(), '#/announcements');
    C.save(); C.closeModal(); C.ui.filters.ann = 'All'; C.toast(d.wa ? 'Posted. WhatsApp alert queued (demo).' : 'Announcement posted.'); C.render();
  };

  /* ---------- Happenings ---------- */
  C.view('events', null, () => {
    const D = C.D; const me = C.session.id; const f = C.ui.filters.ev || 'All';
    let list = D.events.slice().sort((a, b) => a.date.localeCompare(b.date));
    if (f === 'Going') list = list.filter(e => e.going.includes(me));
    const clubs = ['All', 'Going'];
    return `<div class="filters">${clubs.map(c => `<button class="fbtn" aria-pressed="${f === c}" data-act="ev-f" data-v="${c}">${c === 'Going' ? "I'm going" : 'All events'}</button>`).join('')}
      ${staff() ? `<span style="flex:1"></span><button class="btn" data-act="ev-new">${ic('plus', 'width="18" height="18"')}Add event</button>` : ''}</div>
      <div class="grid g2">${list.length ? list.map(e => {
        const d = C.toDate(e.date); const going = e.going.includes(me);
        return `<article class="card ev"><div class="ev-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString('en-IN', { month: 'short' })}</span></div>
          <div><div class="meta">${esc(e.club)} · ${C.rel(e.date)}</div><h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p>
          <div class="ev-f"><span>${esc(e.time)} · ${esc(e.venue)}</span></div>
          <div class="ev-f" style="margin-top:10px">${role() !== 'leader' || true ? `<button class="btn sm ${going ? 'ok' : 'ghost'}" data-act="ev-go" data-id="${e.id}" aria-pressed="${going}">${going ? ic('check', 'width="16" height="16"') + " I'm going" : "I'm interested"}</button>` : ''}<span>${e.going.length} going${e.cap < 500 ? ` · ${Math.max(0, e.cap - e.going.length)} places left` : ''}</span></div></div></article>`;
      }).join('') : `<div class="card">${C.empty('Nothing here yet', 'Mark events you are going to and they will show up here.')}</div>`}</div>`;
  });
  Object.assign(C.A, {
    'ev-f': el => { C.ui.filters.ev = el.dataset.v; C.render(); },
    'ev-go': el => { const e = C.D.events.find(x => x.id === el.dataset.id); const me = C.session.id; const i = e.going.indexOf(me); if (i >= 0) e.going.splice(i, 1); else { e.going.push(me); C.toast("Added to your calendar. We'll remind you the day before."); } C.save(); C.render(); },
    'ev-new': () => C.modal('Add an event', `<form data-form="ev"><label class="f">Event name</label><input class="inp" name="title" required>
      <div class="row2"><div><label class="f">Date</label><input class="inp" type="date" name="date" required min="${C.today()}"></div><div><label class="f">Time</label><input class="inp" name="time" placeholder="e.g. 3:00 pm" required></div></div>
      <div class="row2"><div><label class="f">Venue</label><input class="inp" name="venue" required></div><div><label class="f">Organised by</label><input class="inp" name="club" placeholder="Club or department" required></div></div>
      <label class="f">Description</label><textarea class="inp" name="desc" rows="3" required></textarea>
      <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Add event</button></div></form>`),
  });
  C.F.ev = (f, d) => { C.D.events.push({ id: C.uid('e'), title: d.title, club: d.club, date: d.date, time: d.time, venue: d.venue, desc: d.desc, going: [], cap: 200 }); C.log(`Added event "${d.title}".`); C.save(); C.closeModal(); C.toast('Event added to Happenings.'); C.render(); };

  /* ---------- Forum ---------- */
  function author(t) {
    const me = C.session.id;
    if (t.anon) {
      if (t.by === me) return 'You (anonymous)';
      return staff() ? `Anonymous <span class="soft">(${esc(C.nameOf(t.by))}, visible to moderators)</span>` : 'Anonymous student';
    }
    if (t.by === me) return 'You';
    const u = C.user(t.by); const r = C.roleOf(t.by);
    return esc(u.name) + (r === 'teacher' ? ' <span class="chip violet" style="font-size:10px">Faculty</span>' : r === 'leader' ? ' <span class="chip gold" style="font-size:10px">Principal</span>' : '');
  }
  C.view('forum', null, (args) => {
    const D = C.D; const ch = args[0] || 'all'; const q = (C.ui.filters.fq || '').toLowerCase(); const sort = C.ui.filters.fsort || 'latest'; const me = C.session.id;
    let list = D.threads.filter(t => ch === 'all' || t.ch === ch);
    if (ch === 'reported') list = D.threads.filter(t => t.reports);
    if (!staff()) list = list.filter(t => !t.hidden);
    if (q) list = list.filter(t => (t.title + ' ' + t.body).toLowerCase().includes(q));
    list.sort((a, b) => sort === 'top' ? b.votes.length - a.votes.length : (b.date.localeCompare(a.date) || b.replies.length - a.replies.length));
    const chans = [{ id: 'all', name: 'All posts', desc: 'Everything, newest first' }, ...D.channels];
    if (staff()) chans.push({ id: 'reported', name: 'Reported', desc: 'Needs a moderator' });
    return `<div class="fwrap"><nav class="chlist card" style="padding:8px" aria-label="Forum channels">${chans.map(c => `<a href="#/forum/${c.id}" class="${ch === c.id ? 'on' : ''}">${esc(c.name)}${c.id === 'reported' && D.threads.some(t => t.reports) ? ` <span class="chip red">${D.threads.filter(t => t.reports).length}</span>` : ''}<small>${esc(c.desc)}</small></a>`).join('')}</nav>
      <div class="stack">
        ${ch === 'support' ? `<div class="alert green">${ic('heart')}<div>This is a space to support each other, kindly. If you or a friend is in crisis, <a href="#/wellbeing">talk to someone now</a>: Tele-MANAS 14416 (free, 24 hours).</div></div>` : ''}
        <div class="filters" style="margin:0"><label class="search">${ic('search')}<input class="inp" type="search" placeholder="Search the forum" value="${esc(C.ui.filters.fq || '')}" data-input="f-q" aria-label="Search the forum"></label>
          <button class="fbtn" aria-pressed="${sort === 'latest'}" data-act="f-sort" data-v="latest">Latest</button><button class="fbtn" aria-pressed="${sort === 'top'}" data-act="f-sort" data-v="top">Most helpful</button>
          <span style="flex:1"></span><button class="btn" data-act="f-new" data-ch="${ch}">${ic('plus', 'width="18" height="18"')}New post</button></div>
        <div class="card pad0">${list.length ? list.map(t => `<a class="thread ${t.hidden ? 'hiddenpost' : ''}" href="#/thread/${t.id}">
          <div class="vote ${t.votes.includes(me) ? 'on' : ''}" aria-label="${t.votes.length} upvotes">${ic('up')}${t.votes.length}</div>
          <div><h3>${esc(t.title)}</h3><div class="meta"><span class="chip grey">${esc((D.channels.find(c => c.id === t.ch) || {}).name || '')}</span><span>${author(t)}</span><span>· ${C.rel(t.date)}</span><span>· ${C.plural(t.replies.length, 'reply', 'replies')}</span>${t.hidden ? '<span class="chip red">Hidden</span>' : ''}${staff() && t.reports ? `<span class="chip red">${C.plural(t.reports, 'report')}</span>` : ''}</div></div></a>`).join('') : C.empty('No posts yet', 'Start the conversation.')}</div>
        <div class="card small muted"><b style="color:var(--ink)">Forum guidelines.</b> Be kind and specific. No personal attacks, no sharing others' private details, no exam papers. Anonymous posts hide your name from other students, but moderators can see it to keep everyone safe. Report anything that worries you.</div>
      </div></div>`;
  });
  C.TITLES.thread = 'Student forum';
  C.view('thread', null, (args) => {
    const D = C.D; const t = D.threads.find(x => x.id === args[0]); const me = C.session.id;
    if (!t || (t.hidden && !staff())) return `<div class="card">${C.empty('Post not found', 'It may have been removed by a moderator.')}<p style="text-align:center"><a href="#/forum">Back to the forum</a></p></div>`;
    const chn = D.channels.find(c => c.id === t.ch);
    return `<p><a href="#/forum/${t.ch}" style="text-decoration:none;font-weight:600">← ${esc(chn.name)}</a></p>
      <div class="card"><div class="thread" style="padding:0;border:0">
        <button class="vote ${t.votes.includes(me) ? 'on' : ''}" data-act="f-vote" data-id="${t.id}" aria-pressed="${t.votes.includes(me)}" aria-label="Upvote, ${t.votes.length} so far">${ic('up')}${t.votes.length}</button>
        <div><h2 style="font-size:20px;margin-bottom:6px">${esc(t.title)}</h2><div class="meta">${author(t)} · ${C.rel(t.date)}${t.hidden ? ' · <span class="chip red">Hidden by a moderator</span>' : ''}</div>
        <p style="margin-top:12px;font-size:15px">${esc(t.body)}</p>
        <div class="ann-f"><button class="linkbtn small" data-act="f-report" data-id="${t.id}">${ic('flag', 'width="14" height="14" style="vertical-align:-2px"')} Report</button>
        ${staff() ? `<button class="linkbtn small" data-act="f-hide" data-id="${t.id}">${t.hidden ? 'Restore post' : 'Hide post'}</button>${t.reports ? `<button class="linkbtn small" data-act="f-clear" data-id="${t.id}">Clear reports</button>` : ''}` : ''}</div></div></div>
        <div class="divider"></div>
        <h3 style="margin-bottom:4px">${C.plural(t.replies.length, 'reply', 'replies')}</h3>
        ${t.replies.map(r => `<div class="reply">${r.anon ? '<span class="avatar sm" style="background:#8796A8">?</span>' : C.av(r.by, 'sm')}<div><div class="meta">${author(r)} · ${C.rel(r.date)}</div><p>${esc(r.body)}</p></div></div>`).join('')}
        <form data-form="reply" data-id="${t.id}" style="margin-top:14px"><label class="f" for="rbody">Add a reply</label><textarea class="inp" id="rbody" name="body" rows="3" required placeholder="Be helpful and kind"></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px">${role() === 'student' ? '<label class="check" style="margin:0"><input type="checkbox" name="anon"> Reply anonymously</label>' : '<span></span>'}<button class="btn">Post reply</button></div></form>
      </div>`;
  });
  Object.assign(C.A, {
    'f-sort': el => { C.ui.filters.fsort = el.dataset.v; C.render(); },
    'f-q': el => { C.ui.filters.fq = el.value; const pos = el.selectionStart; C.render(); const n = document.querySelector('[data-input="f-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } },
    'f-vote': el => { const t = C.D.threads.find(x => x.id === el.dataset.id); const me = C.session.id; const i = t.votes.indexOf(me); if (i >= 0) t.votes.splice(i, 1); else t.votes.push(me); C.save(); C.render(); },
    'f-report': el => C.modal('Report this post', `<form data-form="report" data-id="${el.dataset.id}"><p class="muted">Reports go to the forum moderators (faculty). The person who posted will not know who reported it.</p>
      <label class="f">What is the problem?</label><select class="inp" name="why"><option>Bullying or harassment</option><option>Sharing private information</option><option>Spam or advertising</option><option>Someone may be at risk</option><option>Something else</option></select>
      <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn danger">Send report</button></div></form>`),
    'f-hide': el => { const t = C.D.threads.find(x => x.id === el.dataset.id); t.hidden = !t.hidden; C.log(`${t.hidden ? 'Hid' : 'Restored'} forum post "${t.title}".`); C.save(); C.toast(t.hidden ? 'Post hidden from students.' : 'Post restored.'); C.render(); },
    'f-clear': el => { const t = C.D.threads.find(x => x.id === el.dataset.id); t.reports = 0; C.save(); C.render(); },
    'f-new': el => {
      const ch = el.dataset.ch && C.D.channels.some(c => c.id === el.dataset.ch) ? el.dataset.ch : 'academics';
      C.modal('New post', `<form data-form="post"><label class="f">Channel</label><select class="inp" name="ch">${C.D.channels.map(c => `<option value="${c.id}" ${c.id === ch ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <label class="f">Title</label><input class="inp" name="title" required maxlength="140" placeholder="Ask a clear question or share something useful">
        <label class="f">Details</label><textarea class="inp" name="body" rows="5" required></textarea>
        ${role() === 'student' ? `<label class="check"><input type="checkbox" name="anon"> <span>Post anonymously<br><span class="small muted">Other students won't see your name. Moderators can, to keep the forum safe.</span></span></label>` : ''}
        <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Post</button></div></form>`);
    },
  });
  Object.assign(C.F, {
    post: (f, d) => { const t = { id: C.uid('f'), ch: d.ch, title: d.title.trim(), body: d.body.trim(), by: C.session.id, anon: !!d.anon, date: C.today(), votes: [], replies: [], reports: 0 }; C.D.threads.unshift(t); C.save(); C.closeModal(); C.go('thread/' + t.id); },
    reply: (f, d) => { const t = C.D.threads.find(x => x.id === f.dataset.id); t.replies.push({ by: C.session.id, anon: !!d.anon, date: C.today(), body: d.body.trim() }); if (t.by !== C.session.id) C.notify(t.by, `New reply on your post "${t.title}".`, '#/thread/' + t.id); C.save(); C.render(); },
    report: (f, d) => { const t = C.D.threads.find(x => x.id === f.dataset.id); t.reports = (t.reports || 0) + 1; C.save(); C.closeModal(); C.toast(d.why === 'Someone may be at risk' ? 'Reported. The counsellor has been alerted as a priority.' : 'Thanks. A moderator will review it.'); },
  });

  /* ---------- Wellbeing ---------- */
  const MOODS = [[5, 'Great', 'M8 14s1.5 2 4 2 4-2 4-2'], [4, 'Good', 'M8.5 14.5s1.2 1 3.5 1 3.5-1 3.5-1'], [3, 'Okay', 'M8.5 15h7'], [2, 'Low', 'M8.5 16s1.2-1 3.5-1 3.5 1 3.5 1'], [1, 'Struggling', 'M8 17s1.5-2 4-2 4 2 4 2']];
  const face = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9 9.5h.01M15 9.5h.01"/><path d="${d}"/></svg>`;
  const helpNow = () => `<div class="help-now"><div class="small muted">Talk to someone now</div><b>14416</b><div class="small">Tele-MANAS: free, confidential, 24 hours, in many Indian languages. Also 1-800-891-4416.</div><div class="divider" style="margin:10px 0"></div><div class="small"><b style="font-size:14px;display:inline">Emergency:</b> call 112.<br><b style="font-size:14px;display:inline">Campus counsellor:</b> ${esc(C.D.counsellor.name)}, ${esc(C.D.counsellor.hours)}, ${esc(C.D.counsellor.ext)}</div></div>`;
  C.view('wellbeing', null, () => role() === 'student' ? wbStudent() : role() === 'teacher' ? wbTeacher() : wbLeader());
  function wbStudent() {
    const D = C.D; const me = C.session.id; const W = D.wellbeing; const moods = W.moods[me] || []; const todayMood = moods.find(m => m.date === C.today());
    const myBooking = W.bookings.find(b => b.sid === me);
    return `<section class="wb-hero"><div><h1>You don't have to figure it out alone.</h1><p>Exams, family expectations, friendships, sleep, the future: it's a lot. Talking helps, and it's confidential.</p>
      <span class="lock">${ic('lock', 'width="15" height="15"')} Private: nothing on this page is visible to your teachers or mentor</span></div>${helpNow()}</section>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h2>How are you feeling today?</h2><span class="chip green">Only you see this</span></div>
          <div class="moods">${MOODS.map(([v, l, d]) => `<button class="mood" data-act="mood" data-v="${v}" aria-pressed="${todayMood && todayMood.mood === v}">${face(d)}${l}</button>`).join('')}</div>
          ${todayMood && todayMood.mood <= 2 ? `<div class="alert green" style="margin:14px 0 0">${ic('heart')}<div>Thanks for checking in. Low days happen. If it has been like this for a while, a short chat with the counsellor can help. <a href="#" data-act="wb-scroll">Book a confidential session</a>.</div></div>` : ''}
          ${moods.length ? `<p class="small muted" style="margin:14px 0 6px">Your last ${Math.min(7, moods.length)} check-ins</p><div style="display:flex;gap:6px;align-items:flex-end;height:54px">${moods.slice(-7).map(m => `<div title="${C.fmt(m.date)}: ${MOODS.find(x => x[0] === m.mood)[1]}" style="flex:1;max-width:36px;height:${m.mood * 20}%;background:${m.mood >= 4 ? 'var(--green)' : m.mood === 3 ? 'var(--gold)' : '#E59A94'};border-radius:6px 6px 2px 2px"></div>`).join('')}</div>` : ''}
        </div>
        <div class="card"><div class="card-h"><h2>One-minute breathing</h2><span class="small muted">Before an exam or a hard conversation</span></div>
          <div class="breathe-box"><div class="breathe-c" id="bc">Ready</div></div>
          <div style="text-align:center"><button class="btn ghost" data-act="breathe" id="bbtn">Start</button></div></div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card" id="book"><div class="card-h"><h2>Book a confidential session</h2><span class="chip">50 minutes · free</span></div>
          ${myBooking ? `<div class="alert green">${ic('check')}<div><b>You're booked</b> for ${C.fmtLong(myBooking.date)} at ${esc(myBooking.time)} with ${esc(D.counsellor.name)}. ${esc(D.counsellor.room)}. <button class="linkbtn" data-act="wb-cancel">Cancel booking</button></div></div>` :
          `<p class="small muted">With ${esc(D.counsellor.name)}, ${esc(D.counsellor.room)}. Pick a time; you'll get a private reminder.</p>
          <div class="slots">${W.slots.map(s => `<button class="slot" data-act="wb-book" data-id="${s.id}" ${s.booked ? 'disabled' : ''}>${C.fmt(s.date, { weekday: 'short', day: 'numeric', month: 'short' })}<small>${esc(s.time)}</small></button>`).join('')}</div>
          <p class="small muted" style="margin-top:12px">Prefer online? Choose a time and tick "video call" when you confirm.</p>`}
        </div>
        <div class="card"><div class="card-h"><h2>Ask the counsellor anonymously</h2></div>
          <form data-form="wbq"><textarea class="inp" name="q" rows="3" required placeholder="Anything on your mind. Your name is not attached."></textarea><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:10px;flex-wrap:wrap"><span class="small muted">Answers are posted below, without names.</span><button class="btn">Send question</button></div></form>
          ${W.asked.filter(a => a.by === me).map(a => `<div class="alert blue" style="margin:12px 0 0">${ic('info')}<div>Your question from ${C.rel(a.date)} is with the counsellor. Answers usually appear within 2 working days.</div></div>`).join('')}
          <div class="divider"></div>${W.questions.map(x => `<div class="qa"><b>"${esc(x.q)}"</b><p>${esc(x.a)}</p></div>`).join('')}
        </div>
      </div>
      <div class="grid g3" style="margin-top:16px">
        <div class="card"><h2 style="margin-bottom:8px">Exam-season toolkit</h2><ul class="list small">${['Study in 25-minute blocks with 5-minute breaks', 'Sleep 7–8 hours, especially the night before', 'Eat breakfast on exam days', 'Phone in another room while studying', 'Plan the week on paper, one subject a day'].map(x => `<li class="li">${ic('check', 'width="16" height="16" style="color:var(--green);flex:none"')}<span>${x}</span></li>`).join('')}</ul></div>
        <div class="card"><h2 style="margin-bottom:8px">Peer support circle</h2><p class="small muted">Trained student volunteers, every Wednesday 4–5 pm in the Wellbeing Centre. Drop in, no sign-up, no pressure to talk.</p><p class="small muted">Prefer to write? The <a href="#/forum/support">Peer support</a> channel in the forum lets you post anonymously.</p></div>
        <div class="card"><h2 style="margin-bottom:8px">When to reach out</h2><p class="small muted">If you have felt low, anxious or unable to cope for more than two weeks, if sleep or appetite have changed a lot, or if you have thoughts of harming yourself, please talk to someone today. You deserve support.</p></div>
      </div>`;
  }
  function wbTeacher() {
    const mentees = C.D.students.filter(s => s.mentor === C.session.id && s.cls === 'cs3a');
    return `<section class="wb-hero"><div><h1>Supporting a student who is struggling</h1><p>You are often the first adult a student trusts. You don't need to be a counsellor: notice, listen, and connect them to help.</p>
      <span class="lock">${ic('lock', 'width="15" height="15"')} Students' wellbeing check-ins and bookings are never shown to staff</span></div>${helpNow()}</section>
      <div class="grid g3">
        <div class="card"><h2 style="margin-bottom:8px">Signs to notice</h2><ul class="list small">${['Sudden drop in attendance or marks', 'Withdrawn, tearful or irritable in class', 'Talking about feeling hopeless or a burden', 'Big changes in sleep, eating or appearance', 'Giving away belongings or saying goodbye'].map(x => `<li class="li">${ic('info', 'width="16" height="16" style="color:var(--river-2);flex:none"')}<span>${x}</span></li>`).join('')}</ul></div>
        <div class="card"><h2 style="margin-bottom:8px">What helps</h2><ul class="list small">${['Find a private moment and ask, "How are you really doing?"', 'Listen more than you speak; don\'t rush to fix', 'Say it\'s okay to get help, and offer to walk them to the counsellor', 'Follow up a few days later', 'If there is immediate risk, stay with them and call 112'].map(x => `<li class="li">${ic('check', 'width="16" height="16" style="color:var(--green);flex:none"')}<span>${x}</span></li>`).join('')}</ul></div>
        <div class="card"><h2 style="margin-bottom:8px">Refer to the counsellor</h2><p class="small muted">The counsellor will reach out to the student gently. The student is not told who referred them unless you choose to tell them.</p>
          <form data-form="refer"><label class="f">Student</label><select class="inp" name="sid">${mentees.map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.roll)})</option>`).join('')}</select>
          <label class="f">What have you noticed?</label><textarea class="inp" name="note" rows="3" required></textarea>
          <label class="check"><input type="checkbox" name="urgent"> This is urgent (risk of harm)</label>
          <button class="btn block" style="margin-top:12px">Send referral</button></form></div>
      </div>`;
  }
  function wbLeader() {
    const s = C.D.wellbeing.stats; const max = Math.max(...s.themes.map(t => t[1]));
    return `<div class="alert blue">${ic('lock')}<div><b>Privacy by design.</b> Leaders see totals only. No names, bookings or check-ins are ever shown, so students can trust the service.</div></div>
      <div class="grid g4">
        <div class="stat"><div class="k">Counselling sessions this month</div><div class="v">${s.sessionsMonth + C.D.wellbeing.bookings.length}</div><div class="d">${s.firstTime} first-time visitors</div></div>
        <div class="stat"><div class="k">Anonymous questions</div><div class="v">${s.anonQuestions + C.D.wellbeing.asked.length}</div><div class="d">Answered within 2 days</div></div>
        <div class="stat"><div class="k">Staff referrals</div><div class="v">${3 + C.D.wellbeing.referrals.length}</div><div class="d">This month</div></div>
        <div class="stat"><div class="k">Workshops held</div><div class="v">${s.workshops}</div><div class="d">Next: exam stress</div></div>
      </div>
      <div class="grid g2" style="margin-top:16px"><div class="card"><h2 style="margin-bottom:10px">What students come in for</h2>${s.themes.map(([t, n]) => `<div class="hrow"><span>${esc(t)}</span>${C.pbar(n / max * 100, 'green')}<span class="num r">${n}</span></div>`).join('')}<p class="small muted" style="margin-top:8px">Themes recorded by the counsellor, without names.</p></div>
      <div class="card"><h2 style="margin-bottom:10px">Helplines shown to every student</h2>${helpNow()}<p class="small muted" style="margin-top:10px">Peer support circle: Wednesdays 4–5 pm. Counsellor-to-student ratio: 1 : ${C.D.depts.reduce((a, d) => a + d.students, 0)}. Consider a second counsellor during exam months.</p></div></div>`;
  }
  let bTimer = null;
  Object.assign(C.A, {
    mood: el => { const me = C.session.id; const W = C.D.wellbeing; W.moods[me] = (W.moods[me] || []).filter(m => m.date !== C.today()); W.moods[me].push({ date: C.today(), mood: +el.dataset.v }); C.save(); C.render(); },
    'wb-scroll': (el, e) => { e.preventDefault(); document.getElementById('book').scrollIntoView({ behavior: 'smooth' }); },
    'wb-book': el => { const s = C.D.wellbeing.slots.find(x => x.id === el.dataset.id);
      C.modal('Confirm your session', `<form data-form="wbbook" data-id="${s.id}"><p><b>${C.fmtLong(s.date)}, ${esc(s.time)}</b><br>with ${esc(C.D.counsellor.name)}</p>
        <label class="check"><input type="checkbox" name="video"> Video call instead of in person</label>
        <label class="f">Anything you'd like the counsellor to know first? (optional)</label><textarea class="inp" name="note" rows="3"></textarea>
        <p class="small muted" style="margin-top:10px">${ic('lock', 'width="14" height="14" style="vertical-align:-2px"')} Only you and the counsellor can see this booking.</p>
        <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn ok">Confirm booking</button></div></form>`); },
    'wb-cancel': () => { const W = C.D.wellbeing; const b = W.bookings.find(x => x.sid === C.session.id); const s = W.slots.find(x => x.id === b.slot); if (s) s.booked = false; W.bookings = W.bookings.filter(x => x !== b); C.save(); C.render(); },
    breathe: () => {
      const c = document.getElementById('bc'), btn = document.getElementById('bbtn');
      if (bTimer) { clearTimeout(bTimer); bTimer = null; c.className = 'breathe-c'; c.textContent = 'Ready'; btn.textContent = 'Start'; return; }
      btn.textContent = 'Stop'; let rounds = 0;
      const cycle = () => {
        if (!document.getElementById('bc')) { bTimer = null; return; }
        c.className = 'breathe-c in'; c.textContent = 'Breathe in';
        bTimer = setTimeout(() => { c.textContent = 'Hold'; bTimer = setTimeout(() => { c.className = 'breathe-c out'; c.textContent = 'Breathe out';
          bTimer = setTimeout(() => { rounds++; if (rounds < 4) cycle(); else { c.className = 'breathe-c'; c.textContent = 'Well done'; btn.textContent = 'Again'; bTimer = null; } }, 6000); }, 4000); }, 4000);
      };
      cycle();
    },
  });
  Object.assign(C.F, {
    wbbook: (f, d) => { const W = C.D.wellbeing; const s = W.slots.find(x => x.id === f.dataset.id); s.booked = true; W.bookings.push({ sid: C.session.id, slot: s.id, date: s.date, time: s.time, video: !!d.video }); C.save(); C.closeModal(); C.toast('Booked. Only you and the counsellor can see this.'); C.render(); },
    wbq: (f, d) => { C.D.wellbeing.asked.push({ by: C.session.id, q: d.q, date: C.today() }); C.save(); C.toast('Sent anonymously to the counsellor.'); C.render(); },
    refer: (f, d) => { C.D.wellbeing.referrals.push({ by: C.session.id, sid: d.sid, note: d.note, urgent: !!d.urgent, date: C.today() }); C.save(); f.reset(); C.toast(d.urgent ? 'Urgent referral sent. The counsellor will call you within the hour.' : 'Referral sent. The counsellor will reach out to the student.'); },
  });
})();
