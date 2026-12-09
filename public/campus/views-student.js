/* Campus Portal: student views, plus request helpers used by teachers and leaders. */
(function () {
  'use strict';
  const { esc, ic } = C;
  const S = ['student'];

  /* ---------- Request helpers (shared) ---------- */
  C.REQ = {
    leave: ['Leave', ''], od: ['On-duty', 'violet'], 'attendance-fix': ['Attendance correction', 'gold'], condonation: ['Condonation', 'red'],
    certificate: ['Certificate', 'green'], meeting: ['Mentor meeting', ''], 'staff-leave': ['Staff leave', 'grey'],
  };
  C.statusChip = s => `<span class="chip ${s === 'approved' ? 'green' : s === 'rejected' ? 'red' : 'gold'}">${s === 'pending' ? 'Waiting' : s[0].toUpperCase() + s.slice(1)}</span>`;
  C.reqDates = r => r.type === 'attendance-fix' ? `${esc(C.subject(r.subject).name)}, class on ${C.fmt(r.date)}`
    : r.from ? (r.from === r.till || !r.till ? C.fmt(r.from, { weekday: 'short', day: 'numeric', month: 'short' }) : `${C.fmt(r.from)} – ${C.fmt(r.till)}`) + (r.till ? ` · ${C.plural(C.daysBetween(r.from, r.till) + 1, 'day')}` : '') : '';
  C.reqTitle = r => r.type === 'staff-leave' ? esc(r.leaveType) : r.type === 'certificate' ? esc(r.cert || 'Certificate') : C.REQ[r.type][0];

  /* ---------- Dashboard ---------- */
  function greet() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
  C.greet = greet;
  C.view('dashboard', null, () => C.V['dash-' + C.session.role].render());
  C.view('dash-student', S, () => {
    const D = C.D; const me = C.me(); const a = C.attAll(me.id); const T = C.today(); const day = C.dayKey(T);
    const row = (D.timetable[me.cls][day] || []); const labs = (D.labs[me.cls] || {})[day] || []; const now = C.nowMins();
    const nextExam = D.exams.slice().sort((x, y) => x.date.localeCompare(y.date)).find(x => x.date >= T);
    const unread = D.announcements.filter(x => C.canSee(x) && x.audience !== 'teachers' && !x.reads.includes(me.id));
    const cg = C.cgpa(me.id);
    const notes = D.mentorNotes.filter(n => n.student === me.id).sort((x, y) => y.date.localeCompare(x.date));
    const follow = notes.find(n => n.followUp && n.followUp >= T);
    const recentPub = D.subjects.filter(s => s.cls === me.cls).flatMap(s => D.comps.filter(c => D.marks[s.id][c.key].status === 'published' && C.daysBetween(D.marks[s.id][c.key].updated, T) <= 7).map(c => ({ s, c })));
    const myReq = D.requests.filter(r => r.by === me.id && r.status === 'pending');
    const timeline = row.some(Boolean) ? `<ul class="tl">${row.map((sid, p) => {
      if (!sid) return ''; const per = D.periods[p]; const s = C.subject(sid);
      const st = now > C.mins(per.end) ? 'done' : now >= C.mins(per.start) ? 'now' : '';
      return `<li class="${st}"><div class="t"><b>${C.time12(per.start)}</b>${C.time12(per.end)}</div><div><b>${esc(s.name)}</b><div class="small muted">${esc(s.room)} · ${esc(C.nameOf(s.teacher))}</div></div><div>${labs.includes(p) ? '<span class="chip violet">Lab</span>' : ''}${st === 'now' ? ' <span class="chip">Now</span>' : ''}</div></li>`;
    }).join('')}</ul>` : C.empty('No classes today', day === 'Sun' ? 'Enjoy your Sunday.' : 'Nothing scheduled.');
    return `<div class="hello"><div><h1>${greet()}, ${esc(me.name.split(' ')[0])}</h1><p>${C.fmtLong(T)} · ${esc(C.cls(me.cls).name)}</p></div>
        <a class="btn ghost" href="#/timetable">${ic('cal', 'width="18" height="18"')}Full timetable</a></div>
      ${a.low.length ? `<div class="alert red">${ic('alert')}<div><b>${a.low.map(l => esc(l.subject.name)).join(', ')} ${a.low.length === 1 ? 'is' : 'are'} below 75%.</b> ${a.low.map(l => { const p = C.plan(l.attended, l.held); return `Attend the next ${p.need} ${esc(l.subject.name)} classes in a row to get back to 75%.`; }).join(' ')} <a href="#/attendance">See your plan</a></div></div>` : ''}
      <div class="grid g4">
        <a class="stat ${a.pct < 75 ? 'warn' : a.low.length ? '' : 'good'}" href="#/attendance"><div class="k">Overall attendance</div><div class="v">${a.pct}%</div><div class="d">${a.attended} of ${a.held} classes</div></a>
        <a class="stat" href="#/marks"><div class="k">CGPA (Sem 1–2)</div><div class="v">${cg != null ? cg.toFixed(2) : '–'}</div><div class="d">Out of 10</div></a>
        <a class="stat" href="#/exams"><div class="k">End-semester exams</div><div class="v">${nextExam ? C.daysBetween(T, nextExam.date) : '–'}<span style="font-size:15px;font-weight:600"> days</span></div><div class="d">${nextExam ? 'First: ' + esc(C.subject(nextExam.subject).name) : 'No exams scheduled'}</div></a>
        <a class="stat" href="#/announcements"><div class="k">New notices</div><div class="v">${unread.length}</div><div class="d">${unread.filter(x => x.ack).length ? unread.filter(x => x.ack).length + ' need acknowledgement' : 'All important ones read'}</div></a>
      </div>
      <div class="split" style="margin-top:16px">
        <div class="stack">
          <div class="card"><div class="card-h"><h2>Today</h2><span class="small muted">${esc(day === 'Sun' ? 'Sunday' : C.fmtLong(T).split(',')[0])}</span></div>${timeline}</div>
          <div class="card"><div class="card-h"><h2>Attendance by subject</h2><a href="#/attendance" class="small">Details</a></div>
            ${a.per.slice().sort((x, y) => x.pct - y.pct).map(p => `<div class="hrow"><span class="trunc">${esc(p.subject.name)}</span>${C.pbar(p.pct, C.attCls(p.pct), 75)}<span class="num r" style="font-weight:700;color:${p.pct < 75 ? 'var(--red-ink)' : 'inherit'}">${Math.round(p.pct)}%</span></div>`).join('')}
            <div class="legend"><span><i style="background:var(--ink);opacity:.45;width:2px"></i>75% minimum for exams</span></div></div>
          <div class="card"><div class="card-h"><h2>Latest notices</h2><a href="#/announcements" class="small">All notices</a></div>
            <ul class="list">${D.announcements.filter(x => C.canSee(x) && x.audience !== 'teachers').sort((x, y) => (y.pinned - x.pinned) || y.date.localeCompare(x.date)).slice(0, 4).map(x => `<li class="li"><span class="chip ${x.cat === 'Exams' ? 'red' : x.cat === 'Events' ? 'violet' : ''}" style="flex:none">${esc(x.cat)}</span><div class="grow"><a href="#/announcements" style="color:var(--ink);text-decoration:none"><b class="trunc">${esc(x.title)}</b></a><div class="sub">${C.rel(x.date)}${x.reads.includes(me.id) ? '' : ' · <b style="display:inline;color:var(--river)">New</b>'}</div></div></li>`).join('')}</ul></div>
        </div>
        <div class="stack">
          ${recentPub.length ? `<div class="card"><div class="card-h"><h2>New marks</h2></div><ul class="list">${recentPub.map(({ s, c }) => { const v = D.marks[s.id][c.key].scores[me.id]; return `<li class="li"><div class="grow"><b>${esc(s.name)}</b><div class="sub">${esc(c.label)}</div></div><b class="num">${v != null ? v : '–'}<span class="soft" style="font-weight:500">/${c.max}</span></b></li>`; }).join('')}</ul><a href="#/marks" class="btn ghost block sm" style="margin-top:10px">View all marks</a></div>` : ''}
          <div class="card"><div class="card-h"><h2>Coming up</h2><a href="#/events" class="small">Happenings</a></div>
            <ul class="list">${D.events.slice().sort((x, y) => x.date.localeCompare(y.date)).slice(0, 3).map(e => `<li class="li"><div class="ev-date" style="width:48px;padding:6px 2px"><b style="font-size:18px">${C.toDate(e.date).getDate()}</b><span style="font-size:10px">${C.fmt(e.date, { month: 'short' })}</span></div><div class="grow"><b>${esc(e.title)}</b><div class="sub">${esc(e.time)} · ${esc(e.venue)}</div></div></li>`).join('')}</ul></div>
          <div class="card"><div class="card-h"><h2>My mentor</h2></div>
            <div class="li" style="border:0;padding-top:0">${C.av(me.mentor)}<div class="grow"><b>${esc(C.nameOf(me.mentor))}</b><div class="sub">${esc(C.user(me.mentor).hours)}</div></div></div>
            ${follow ? `<p class="small" style="margin:0">Next check-in planned for <b>${C.fmt(follow.followUp, { weekday: 'short', day: 'numeric', month: 'short' })}</b>.</p>` : '<p class="small muted" style="margin:0">No meeting planned. You can request one any time.</p>'}
            <a href="#/mentor" class="btn ghost block sm" style="margin-top:10px">Open mentoring</a></div>
          ${myReq.length ? `<div class="card"><div class="card-h"><h2>Your requests</h2><a href="#/requests" class="small">All</a></div><ul class="list">${myReq.map(r => `<li class="li"><div class="grow"><b>${C.reqTitle(r)}</b><div class="sub">${C.reqDates(r)}</div></div>${C.statusChip(r.status)}</li>`).join('')}</ul></div>` : ''}
          <div class="card" style="background:var(--green-50);border-color:#CDE9D7"><h2 style="margin-bottom:6px">Exam season can be heavy</h2><p class="small" style="margin:0 0 10px">Free, confidential counselling on campus. Your teachers will not know.</p><a class="btn ok sm" href="#/wellbeing">${ic('heart', 'width="16" height="16"')}Wellbeing support</a></div>
        </div>
      </div>`;
  });

  /* ---------- Attendance ---------- */
  C.view('attendance', S, () => {
    const D = C.D; const me = C.me(); const a = C.attAll(me.id); const p = C.plan(a.attended, a.held);
    const open = C.ui.attOpen || {};
    return `<div class="grid g3">
        <div class="stat ${a.pct < 75 ? 'warn' : 'good'}"><div class="k">Overall</div><div class="v">${a.pct}%</div><div class="d">${a.attended} of ${a.held} classes attended</div></div>
        <div class="stat ${a.low.length ? 'warn' : 'good'}"><div class="k">Subjects below 75%</div><div class="v">${a.low.length}</div><div class="d">${a.low.length ? 'Hall ticket at risk for these' : 'You are eligible in every subject'}</div></div>
        <div class="stat"><div class="k">Overall buffer</div><div class="v">${p.ok ? p.canMiss : '–' + p.need}</div><div class="d">${p.ok ? 'Classes you could still miss overall' : 'Classes to attend to recover'}</div></div>
      </div>
      <div class="alert blue" style="margin-top:16px">${ic('info')}<div>You need <b>75% in each subject</b> to sit the end-semester exam. Approved on-duty (college events, sports, NSS) and medical leave can be condoned. Attendance updates the same day your teacher marks it.</div></div>
      <div class="split">
        <div class="card"><div class="card-h"><h2>Subject by subject</h2><span class="small muted">Since the start of term</span></div>
          ${a.per.map(x => { const pl = C.plan(x.attended, x.held); const s = x.subject; return `<div class="subj">
            <div class="subj-h"><div><b>${esc(s.name)}</b><div class="small muted">${esc(s.id)} · ${esc(C.nameOf(s.teacher))}</div></div><span class="pct" style="color:${x.pct < 75 ? 'var(--red-ink)' : x.pct < 80 ? 'var(--gold-ink)' : 'var(--green-ink)'}">${x.pct}%</span></div>
            ${C.pbar(x.pct, C.attCls(x.pct), 75)}
            <div class="subj-f"><span>${x.attended} of ${x.held} attended · ${x.absDates.length} missed</span>
              <span>${pl.ok ? (pl.canMiss ? `<b style="color:var(--green-ink)">You can miss ${C.plural(pl.canMiss, 'more class', 'more classes')}</b>` : '<b style="color:var(--gold-ink)">No margin left: attend every class</b>') : `<b style="color:var(--red-ink)">Attend the next ${pl.need} in a row to reach 75%</b>`}</span></div>
            <div class="subj-f" style="margin-top:6px"><button class="linkbtn small" data-act="att-dates" data-id="${s.id}" aria-expanded="${!!open[s.id]}">${open[s.id] ? 'Hide' : 'Show'} missed dates</button><button class="linkbtn small" data-act="att-fix" data-id="${s.id}">Marked absent by mistake?</button></div>
            ${open[s.id] ? `<div class="dates">${x.absDates.length ? x.absDates.slice().reverse().map(d => `<span>${C.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}</span>`).join('') : '<span style="background:var(--green-50);color:var(--green-ink)">No absences</span>'}</div>` : ''}
          </div>`; }).join('')}
        </div>
        <div class="stack">
          <div class="card"><h2 style="margin-bottom:4px">What if I miss…?</h2><p class="small muted" style="margin-top:0">Plan a trip, a wedding or a sick day without surprises.</p>
            <label class="f" for="simS">Subject</label><select class="inp" id="simS" data-change="att-sim">${a.per.map(x => `<option value="${x.subject.id}">${esc(x.subject.name)}</option>`).join('')}</select>
            <label class="f" for="simN">Classes I might miss: <b id="simNv">2</b></label><input type="range" id="simN" min="0" max="12" value="2" data-input="att-sim" style="width:100%">
            <label class="f" for="simU">Classes left before exams (estimate)</label><input class="inp" type="number" id="simU" min="0" max="60" value="12" data-input="att-sim">
            <div id="simOut" style="margin-top:14px"></div></div>
          <div class="card"><h2 style="margin-bottom:8px">Need on-duty or leave?</h2><p class="small muted" style="margin-top:0">For college events, sports, medical reasons or family emergencies. Your mentor approves it and the attendance is adjusted.</p>
            <a class="btn block" href="#/requests">${ic('plus', 'width="18" height="18"')}Apply for leave or on-duty</a></div>
        </div>
      </div>`;
  }, () => sim());
  function sim() {
    const out = document.getElementById('simOut'); if (!out) return;
    const sid = document.getElementById('simS').value; const n = +document.getElementById('simN').value; const left = Math.max(n, +document.getElementById('simU').value || 0);
    document.getElementById('simNv').textContent = n;
    const x = C.att(C.session.id, sid);
    const held = x.held + left, att = x.attended + left - n; const pct = Math.round(att / held * 1000) / 10;
    out.innerHTML = `<div class="alert ${pct >= 75 ? 'green' : 'red'}" style="margin:0">${ic(pct >= 75 ? 'check' : 'alert')}<div>If you miss ${C.plural(n, 'class', 'classes')} out of the next ${left}, you will end the term at <b>${pct}%</b> in ${esc(C.subject(sid).name)}. ${pct >= 75 ? 'You stay eligible for the exam.' : 'That is below 75%, so you would need condonation to write the exam.'}</div></div>`;
  }
  Object.assign(C.A, {
    'att-sim': () => sim(),
    'att-dates': el => { C.ui.attOpen = C.ui.attOpen || {}; C.ui.attOpen[el.dataset.id] = !C.ui.attOpen[el.dataset.id]; C.render(); },
    'att-fix': el => {
      const x = C.att(C.session.id, el.dataset.id); const s = C.subject(el.dataset.id);
      if (!x.absDates.length) { C.toast('You have no absences in this subject.'); return; }
      C.modal('Report an attendance mistake', `<form data-form="attfix" data-subj="${s.id}"><p class="muted small">Your request goes to ${esc(C.nameOf(s.teacher))}, who teaches ${esc(s.name)}. If it is approved, your attendance updates automatically.</p>
        <label class="f">Which class?</label><select class="inp" name="date">${x.absDates.slice().reverse().map(d => `<option value="${d}">${C.fmt(d, { weekday: 'long', day: 'numeric', month: 'short' })}</option>`).join('')}</select>
        <label class="f">What happened?</label><textarea class="inp" name="reason" rows="3" required placeholder="e.g. I was present and answered the roll call; I sat in the second row."></textarea>
        <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Send to teacher</button></div></form>`);
    },
  });
  C.F.attfix = (f, d) => {
    const s = C.subject(f.dataset.subj);
    C.D.requests.unshift({ id: C.uid('r'), type: 'attendance-fix', by: C.session.id, to: s.teacher, subject: s.id, date: d.date, reason: d.reason, status: 'pending', created: C.today(), notes: [] });
    C.notify(s.teacher, `${C.nameOf(C.session.id)} reported an attendance mistake in ${s.name}.`, '#/approvals');
    C.save(); C.closeModal(); C.toast('Sent. You can track it under Leave & on-duty.');
  };

  /* ---------- Marks & results ---------- */
  const GP = { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, P: 4, F: 0 };
  C.view('marks', S, () => {
    const D = C.D; const me = C.me(); const tab = C.ui.mtab || 'now';
    const tabs = `<div class="tabs" role="tablist" style="max-width:420px;margin-top:0">${[['now', 'This semester'], ['past', 'Past results'], ['plan', 'Grade planner']].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="mtab" data-v="${k}">${l}</button>`).join('')}</div>`;
    if (tab === 'past') {
      const R = D.results[me.id] || [];
      return tabs + `<div class="grid g3"><div class="stat good"><div class="k">CGPA</div><div class="v">${C.cgpa(me.id).toFixed(2)}</div><div class="d">Across ${R.length} semesters</div></div>${R.map(r => `<div class="stat"><div class="k">Semester ${r.sem} SGPA</div><div class="v">${r.sgpa.toFixed(2)}</div><div class="d">Published ${esc(r.published)}</div></div>`).join('')}</div>
        ${R.slice().reverse().map(r => `<div class="card" style="margin-top:16px"><div class="card-h"><h2>Semester ${r.sem}</h2><button class="btn ghost sm" data-act="print">${ic('dl', 'width="16" height="16"')}Download marks card</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th class="r">Credits</th><th class="r">Marks /100</th><th class="c">Grade</th><th class="r">Grade points</th></tr></thead><tbody>
          ${r.subjects.map(s => `<tr><td>${esc(s.name)}</td><td class="r">${s.credits}</td><td class="r">${s.marks}</td><td class="c"><span class="chip ${s.grade === 'F' ? 'red' : s.grade === 'O' || s.grade === 'A+' ? 'green' : ''}">${s.grade}</span></td><td class="r">${GP[s.grade]}</td></tr>`).join('')}
          </tbody></table></div><p class="small muted" style="margin:10px 0 0">SGPA ${r.sgpa.toFixed(2)} · Grade scale O (90+), A+ (80+), A (70+), B+ (60+), B (55+), C (50+), P (40+). Think a mark is wrong? <a href="#/helpdesk">Ask for a re-check</a>.</p></div>`).join('')}`;
    }
    const subs = D.subjects.filter(s => s.cls === me.cls);
    if (tab === 'plan') {
      return tabs + `<div class="alert blue">${ic('info')}<div>Each subject has <b>40 internal marks</b> (two tests of 15 and an assignment of 10) and a <b>60-mark end-semester exam</b>. This shows what you need in the final exam for each grade, based on internal marks published so far.</div></div>
        <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th class="r">Internal (projected /40)</th>${['O', 'A+', 'A', 'B+'].map(g => `<th class="c">For ${g}</th>`).join('')}</tr></thead><tbody>
        ${subs.map(s => { const c = C.cie(me.id, s.id); if (c.projected == null) return `<tr><td>${esc(s.name)}</td><td class="r soft">No marks yet</td><td colspan="4" class="soft">Available once internal marks are published</td></tr>`;
          return `<tr><td><b>${esc(s.name)}</b></td><td class="r"><b>${c.projected}</b> <span class="soft small">from ${c.max} marks so far</span></td>${[90, 80, 70, 60].map(t => { const need = Math.ceil(t - c.projected); return `<td class="c">${need > 60 ? '<span class="soft small">Out of reach</span>' : `<b class="num">${Math.max(need, 24)}</b><span class="soft small">/60</span>`}</td>`; }).join('')}</tr>`; }).join('')}
        </tbody></table></div></div><p class="small muted">You also need at least 24 of 60 (40%) in the end-semester exam to pass, whatever your internal marks. Estimates only; final grades follow university rules.</p>`;
    }
    return tabs + `<div class="grid g2">${subs.map(s => {
      const c = C.cie(me.id, s.id);
      return `<div class="card"><div class="card-h"><div><h2>${esc(s.name)}</h2><div class="small muted">${esc(s.id)} · ${esc(C.nameOf(s.teacher))}</div></div>${c.max ? `<div style="text-align:right"><b style="font-size:20px" class="num">${c.got}</b><span class="soft">/${c.max}</span></div>` : '<span class="chip grey">No marks yet</span>'}</div>
        <ul class="list">${c.parts.map(p => { const avg = p.status === 'published' ? C.classAvg(s.id, p.key) : null; return `<li class="li"><div class="grow"><b>${esc(p.label)}</b><div class="sub">${p.status === 'published' ? `Class average ${avg} · published ${C.rel(C.D.marks[s.id][p.key].updated)}` : p.status === 'draft' ? 'Being entered by your teacher' : 'Not held yet'}</div></div>${p.status === 'published' ? `<b class="num">${p.value === 'AB' ? 'Absent' : p.value != null ? p.value : 'Not entered'}<span class="soft" style="font-weight:500">/${p.max}</span></b>` : '<span class="chip grey">Pending</span>'}</li>`; }).join('')}</ul>
        ${c.max ? `<div class="subj-f"><span>Projected internal: <b style="color:var(--ink)">${c.projected}/40</b></span>${C.pbar(c.pct, c.pct < 50 ? 'red' : c.pct < 70 ? 'gold' : 'green')}</div>` : ''}</div>`; }).join('')}</div>
      <p class="small muted">Marks appear here as soon as your teacher publishes them. If a mark looks wrong, talk to your teacher first, or <a href="#/helpdesk">raise a request for a re-check</a>.</p>`;
  });
  Object.assign(C.A, { mtab: el => { C.ui.mtab = el.dataset.v; C.render(); }, print: () => window.print() });

  /* ---------- Exams ---------- */
  C.view('exams', S, () => {
    const D = C.D; const me = C.me(); const T = C.today();
    const list = D.exams.slice().sort((a, b) => a.date.localeCompare(b.date));
    const rows = list.map(e => ({ e, a: C.att(me.id, e.subject) }));
    const short = rows.filter(r => r.a.pct < 75);
    const applied = D.requests.filter(r => r.by === me.id && r.type === 'condonation');
    const first = list[0];
    return `<div class="grid g3">
        <div class="stat"><div class="k">First exam</div><div class="v">${first ? C.daysBetween(T, first.date) : '–'}<span style="font-size:15px;font-weight:600"> days</span></div><div class="d">${first ? C.fmtLong(first.date) : ''}</div></div>
        <div class="stat ${short.length ? 'warn' : 'good'}"><div class="k">Hall ticket</div><div class="v" style="font-size:22px;margin-top:6px">${short.length ? 'On hold' : 'Eligible'}</div><div class="d">${short.length ? C.plural(short.length, 'subject') + ' below 75% attendance' : 'Collect from the department office'}</div></div>
        <div class="stat"><div class="k">Exams</div><div class="v">${list.length}</div><div class="d">Over ${first ? C.daysBetween(first.date, list[list.length - 1].date) + 1 : 0} days</div></div></div>
      ${short.length ? `<div class="alert red" style="margin-top:16px">${ic('alert')}<div><b>Your hall ticket is on hold for ${short.map(r => esc(C.subject(r.e.subject).name)).join(', ')}.</b> You can still recover by attending every remaining class, or apply for condonation if you missed classes for medical reasons or approved college activities.
        <div style="margin-top:10px">${applied.length ? `<span class="chip gold">Condonation request ${applied[0].status === 'pending' ? 'sent, waiting for approval' : applied[0].status}</span>` : `<button class="btn sm danger" data-act="condone">Apply for condonation</button>`}</div></div></div>` : ''}
      <div class="card pad0" style="margin-top:16px"><div class="card-h" style="padding:16px 18px 0"><h2>End-semester timetable</h2><button class="btn ghost sm" data-act="ics">${ic('cal', 'width="16" height="16"')}Add to my calendar</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Subject</th><th>Time</th><th>Hall</th><th>Eligibility</th></tr></thead><tbody>
        ${rows.map(({ e, a }) => `<tr><td><b>${C.fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b><div class="small muted">${C.rel(e.date)}</div></td><td>${esc(C.subject(e.subject).name)}<div class="small muted">${e.subject}</div></td><td>${esc(e.time)}</td><td>${esc(e.room)}</td><td>${a.pct >= 75 ? `<span class="chip green">${a.pct}% · Eligible</span>` : `<span class="chip red">${a.pct}% · Needs condonation</span>`}</td></tr>`).join('')}
      </tbody></table></div></div>
      <div class="grid g3" style="margin-top:16px">
        <div class="card"><h2 style="margin-bottom:8px">On exam day</h2><ul class="list small">${['Reach the hall 20 minutes early', 'Bring your hall ticket and college ID card', 'Only transparent pouches and non-programmable calculators', 'Phones and smartwatches stay outside'].map(x => `<li class="li">${ic('check', 'width="16" height="16" style="color:var(--green);flex:none"')}<span>${x}</span></li>`).join('')}</ul></div>
        <div class="card"><h2 style="margin-bottom:8px">Your revision plan</h2><p class="small muted" style="margin-top:0">${first ? C.plural(C.daysBetween(T, first.date), 'day') : ''} until the first exam. A simple split:</p><ul class="list small">${rows.map(({ e }) => { const c = C.cie(me.id, e.subject); return `<li class="li"><span class="grow trunc">${esc(C.subject(e.subject).name)}</span><span class="chip ${c.pct != null && c.pct < 60 ? 'gold' : 'grey'}">${c.pct != null && c.pct < 60 ? 'Extra time' : 'Regular'}</span></li>`; }).join('')}</ul></div>
        <div class="card" style="background:var(--green-50);border-color:#CDE9D7"><h2 style="margin-bottom:8px">Feeling the pressure?</h2><p class="small" style="margin-top:0">Try the one-minute breathing exercise, or book a confidential chat with the counsellor. Exam stress is the most common reason students visit, so you're not alone.</p><a class="btn ok sm" href="#/wellbeing">Wellbeing support</a></div>
      </div>`;
  });
  Object.assign(C.A, {
    ics: () => {
      const D = C.D; const ev = D.exams.map(e => { const d = e.date.replace(/-/g, ''); const t = e.time.startsWith('10') ? ['100000', '130000'] : ['140000', '160000']; return `BEGIN:VEVENT\r\nUID:${e.subject}-${d}@kvc.example\r\nDTSTAMP:${d}T000000\r\nDTSTART:${d}T${t[0]}\r\nDTEND:${d}T${t[1]}\r\nSUMMARY:Exam: ${C.subject(e.subject).name}\r\nLOCATION:${e.room}\r\nEND:VEVENT`; }).join('\r\n');
      C.download('exam-timetable.ics', `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KVC//Campus Portal//EN\r\n${ev}\r\nEND:VCALENDAR`, 'text/calendar');
      C.toast('Calendar file downloaded. Open it to add all exams.');
    },
    condone: () => {
      const me = C.me(); const short = C.D.exams.map(e => C.att(me.id, e.subject)).length;
      C.modal('Apply for condonation', `<form data-form="condone"><p class="small muted">Condonation lets you write the exam if your attendance is short for a valid reason. Your mentor reviews it first, then the Principal.</p>
        <label class="f">Reason</label><select class="inp" name="why"><option>Medical reasons</option><option>Approved college activity (on-duty)</option><option>Family emergency</option><option>Other</option></select>
        <label class="f">Details</label><textarea class="inp" name="reason" rows="3" required></textarea>
        <label class="f">Supporting document</label><input class="inp" type="file" name="doc" accept=".pdf,.jpg,.png">
        <p class="small muted" style="margin-top:8px">Most colleges charge a condonation fee. The office will tell you if it applies.</p>
        <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Submit request</button></div></form>`);
      return short;
    },
  });
  C.F.condone = (f, d) => {
    const me = C.me(); const file = f.querySelector('[name=doc]').files[0];
    C.D.requests.unshift({ id: C.uid('r'), type: 'condonation', by: me.id, to: me.mentor, from: C.today(), reason: d.why + ': ' + d.reason, status: 'pending', created: C.today(), notes: [], attachment: file ? file.name : '' });
    C.notify(me.mentor, `${me.name} applied for condonation of attendance.`, '#/approvals'); C.save(); C.closeModal(); C.toast('Condonation request sent to your mentor.'); C.render();
  };
  C.download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };

  /* ---------- Mentor ---------- */
  C.view('mentor', S, () => {
    const D = C.D; const me = C.me(); const m = C.user(me.mentor);
    const notes = D.mentorNotes.filter(n => n.student === me.id).sort((a, b) => b.date.localeCompare(a.date));
    const pend = D.requests.find(r => r.by === me.id && r.type === 'meeting' && r.status === 'pending');
    return `<div class="split"><div class="stack">
        <div class="card"><div class="li" style="border:0;padding:0">${C.av(m.id, 'lg')}<div class="grow"><h2>${esc(m.name)}</h2><div class="sub">${esc(m.desig)}, ${esc(D.depts.find(d => d.id === m.dept).name)} · Your mentor for this year</div></div></div>
          <dl class="kv" style="margin-top:14px"><dt>Cabin</dt><dd>${esc(m.cabin)}</dd><dt>Open hours</dt><dd>${esc(m.hours)}</dd><dt>Email</dt><dd>${esc(m.email)}</dd></dl></div>
        <div class="card"><div class="card-h"><h2>Meeting notes</h2><span class="small muted">What you and your mentor agreed</span></div>
          ${notes.length ? `<ul class="steps">${notes.map(n => `<li><b>${C.fmt(n.date, { day: 'numeric', month: 'long' })}</b> <span>· ${esc(n.mode)}</span><p style="margin:4px 0 0">${esc(n.shared)}</p>${n.followUp ? `<span class="small">Follow-up: ${C.fmt(n.followUp)}</span>` : ''}</li>`).join('')}</ul>` : C.empty('No meetings yet', 'Your mentor will add notes after you meet.')}</div>
      </div><div class="stack">
        <div class="card"><h2 style="margin-bottom:8px">Request a meeting</h2>
          ${pend ? `<div class="alert green" style="margin:0">${ic('check')}<div>Request sent for <b>${C.fmt(pend.from, { weekday: 'short', day: 'numeric', month: 'short' })}</b>. ${esc(C.first(m.id))} will confirm the time.</div></div>` :
          `<form data-form="meet"><label class="f">What would you like to talk about?</label><select class="inp" name="topic"><option>Studies and marks</option><option>Attendance</option><option>Career or higher studies</option><option>Something personal</option><option>Other</option></select>
          <div class="row2"><div><label class="f">Preferred day</label><input class="inp" type="date" name="from" required min="${C.today()}"></div><div><label class="f">Mode</label><select class="inp" name="mode"><option>In person</option><option>Online</option></select></div></div>
          <label class="f">A line or two (optional)</label><textarea class="inp" name="reason" rows="2"></textarea>
          <button class="btn block" style="margin-top:12px">Send request</button></form>`}</div>
        <div class="card small"><b>What is mentoring for?</b><p class="muted" style="margin:6px 0 0">Every student has a faculty mentor for academic guidance, attendance, career questions and anything that's getting in the way. For confidential emotional support, the <a href="#/wellbeing">counsellor</a> is the right person: mentors can't see your wellbeing check-ins.</p></div>
      </div></div>`;
  });
  C.F.meet = (f, d) => { const me = C.me(); C.D.requests.unshift({ id: C.uid('r'), type: 'meeting', by: me.id, to: me.mentor, from: d.from, reason: d.topic + (d.reason ? ': ' + d.reason : '') + ' (' + d.mode + ')', status: 'pending', created: C.today(), notes: [] }); C.notify(me.mentor, `${me.name} requested a mentoring meeting.`, '#/approvals'); C.save(); C.toast('Request sent to your mentor.'); C.render(); };

  /* ---------- Requests ---------- */
  C.view('requests', S, () => {
    const D = C.D; const me = C.me(); const mine = D.requests.filter(r => r.by === me.id).sort((a, b) => b.created.localeCompare(a.created));
    const t = C.ui.reqType || 'leave';
    return `<div class="split"><div class="card"><div class="card-h"><h2>My requests</h2><span class="small muted">${mine.filter(r => r.status === 'pending').length} waiting</span></div>
        ${mine.length ? `<ul class="list">${mine.map(r => `<li class="li" style="align-items:flex-start"><span class="chip ${C.REQ[r.type][1]}" style="flex:none;margin-top:2px">${C.reqTitle(r)}</span><div class="grow"><b>${C.reqDates(r) || esc(r.reason)}</b><div class="sub">${esc(r.reason)}${r.attachment ? ` · 📎 ${esc(r.attachment)}` : ''}</div>
          <div class="sub">Sent ${C.rel(r.created)} to ${esc(C.nameOf(r.to))}</div>${r.notes.map(n => `<div class="sub" style="color:var(--ink)">“${esc(n.text)}” — ${esc(C.nameOf(n.by))}</div>`).join('')}</div>${C.statusChip(r.status)}</li>`).join('')}</ul>` : C.empty('No requests yet', 'Anything you apply for shows up here with its status.')}</div>
      <div class="card"><h2 style="margin-bottom:4px">New request</h2>
        <div class="filters" style="margin:10px 0 4px">${[['leave', 'Leave'], ['od', 'On-duty'], ['certificate', 'Certificate']].map(([k, l]) => `<button class="fbtn" aria-pressed="${t === k}" data-act="req-type" data-v="${k}">${l}</button>`).join('')}</div>
        <form data-form="req" data-type="${t}">
          ${t === 'certificate' ? `<label class="f">Certificate</label><select class="inp" name="cert"><option>Bonafide certificate</option><option>Study certificate (for scholarship)</option><option>Character certificate</option><option>Fee structure letter (for bank loan)</option><option>Duplicate ID card</option></select>
            <label class="f">Purpose</label><input class="inp" name="reason" required placeholder="e.g. Passport application"><p class="small muted">Ready in 2 working days. Collect from the college office, or download a signed PDF if your college enables it.</p>`
          : `<div class="row2"><div><label class="f">From</label><input class="inp" type="date" name="from" required></div><div><label class="f">Till</label><input class="inp" type="date" name="till" required></div></div>
            <label class="f">${t === 'od' ? 'Event or activity' : 'Reason'}</label><textarea class="inp" name="reason" rows="3" required placeholder="${t === 'od' ? 'e.g. Representing the college at the inter-university athletics meet' : 'e.g. Fever, doctor advised rest'}"></textarea>
            <label class="f">Attach a document ${t === 'leave' ? '(medical certificate, if any)' : '(invitation or approval letter)'}</label><input class="inp" type="file" name="doc" accept=".pdf,.jpg,.png">
            <p class="small muted">Goes to your mentor, ${esc(C.nameOf(me.mentor))}. ${t === 'od' ? 'Approved on-duty days count as present.' : 'Approved medical leave can be used for condonation.'}</p>`}
          <button class="btn block" style="margin-top:8px">Submit</button></form></div></div>`;
  });
  C.A['req-type'] = el => { C.ui.reqType = el.dataset.v; C.render(); };
  C.F.req = (f, d) => {
    const me = C.me(); const type = f.dataset.type; const file = f.querySelector('[name=doc]'); const fname = file && file.files[0] ? file.files[0].name : '';
    if (type !== 'certificate' && d.till < d.from) { C.toast('The "till" date is before the "from" date.'); return; }
    const to = type === 'certificate' ? 'l1' : me.mentor;
    C.D.requests.unshift({ id: C.uid('r'), type, by: me.id, to, from: type === 'certificate' ? '' : d.from, till: type === 'certificate' ? '' : d.till, cert: d.cert, reason: d.reason, status: 'pending', created: C.today(), notes: [], attachment: fname });
    C.notify(to, `New ${C.REQ[type][0].toLowerCase()} request from ${me.name}.`, '#/approvals'); C.save(); C.toast('Request submitted.'); C.render();
  };

  /* ---------- Help desk (grievances) ---------- */
  const GCATS = ['Academic', 'Examination', 'Facilities', 'Fees', 'Hostel or transport', 'Ragging or harassment', 'Discrimination', 'Other'];
  C.view('helpdesk', S, () => {
    const D = C.D; const me = C.me(); const mine = D.grievances.filter(g => g.by === me.id).sort((a, b) => b.created.localeCompare(a.created));
    return `<div class="split"><div class="stack">
        <div class="card"><h2 style="margin-bottom:4px">Raise a concern</h2><p class="small muted" style="margin-top:0">Goes to the college grievance committee. You'll get a reference number and can follow every step here.</p>
          <form data-form="grv"><div class="row2"><div><label class="f">Category</label><select class="inp" name="cat">${GCATS.map(c => `<option>${c}</option>`).join('')}</select></div><div><label class="f">Short title</label><input class="inp" name="title" required maxlength="100"></div></div>
            <label class="f">What happened?</label><textarea class="inp" name="body" rows="4" required placeholder="Include where and when, if relevant."></textarea>
            <label class="check"><input type="checkbox" name="anon"> <span>Hide my name from staff handling this<br><span class="small muted">The grievance cell coordinator can still see it, so they can update you.</span></span></label>
            <button class="btn block" style="margin-top:12px">Submit</button></form></div>
        <div class="card"><div class="card-h"><h2>My concerns</h2></div>
          ${mine.length ? mine.map(g => `<div class="subj"><div class="subj-h"><div><b>${esc(g.title)}</b><div class="small muted">${esc(g.ref)} · ${esc(g.cat)} · ${C.rel(g.created)}</div></div><span class="chip ${g.status === 'Resolved' ? 'green' : g.status === 'In review' ? 'gold' : ''}">${g.status}</span></div>
            <ul class="steps">${g.history.map(h => `<li>${esc(h.text)} <span>· ${C.fmt(h.date)}</span></li>`).join('')}</ul></div>`).join('') : C.empty('Nothing raised yet', '')}</div>
      </div><div class="stack">
        <div class="card" style="border-color:#F3C5C0"><h2 style="margin-bottom:8px">Ragging is a crime</h2><p class="small" style="margin-top:0">If you are being ragged or harassed, report it here (choose "Ragging or harassment"), or call the <b>national anti-ragging helpline 1800-180-5522</b> (free, 24 hours). Your identity is protected.</p></div>
        <div class="card"><h2 style="margin-bottom:8px">Quick answers</h2>
          ${[['When will my fee receipt show?', 'Online payments reflect within 2 working days. If not, raise a concern under Fees with your transaction ID.'], ['I lost my ID card.', 'Apply for a duplicate under Leave & on-duty → Certificate. Fee ₹100, ready in 2 days.'], ['How do I get my answer script re-checked?', 'Internal tests: ask your teacher first, then raise a concern under Examination. End-semester exams: apply through the university portal within 10 days of results.'], ['Who sees what I post here?', 'Only the grievance committee. Your teachers and classmates do not.']].map(([q, a]) => `<details class="qa"><summary><b style="display:inline">${q}</b></summary><p>${a}</p></details>`).join('')}</div>
        <div class="card small muted">Every college must have a Students' Grievance Redressal Committee under the UGC (Redressal of Grievances of Students) Regulations, 2023. Concerns are acknowledged within 2 working days and aimed to be resolved within 15 days.</div>
      </div></div>`;
  });
  C.F.grv = (f, d) => {
    const n = 137 + C.D.grievances.filter(g => g.created === C.today()).length; const ref = 'GRV-2026-' + n;
    C.D.grievances.unshift({ id: C.uid('g'), ref, by: C.session.id, anon: !!d.anon, cat: d.cat, title: d.title, body: d.body, status: 'Received', created: C.today(), history: [{ date: C.today(), text: 'Received by the grievance cell.' + (d.cat === 'Ragging or harassment' ? ' Escalated to the anti-ragging committee as a priority.' : '') }] });
    C.notify('l1', `New grievance ${ref} (${d.cat}).`, '#/grievances'); C.save(); C.toast(`Submitted. Your reference is ${ref}.`); C.render();
  };
})();
