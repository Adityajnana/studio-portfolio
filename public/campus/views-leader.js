/* Campus Portal: leadership views (overview, reports, staff, grievances, digest). */
(function () {
  'use strict';
  const { esc, ic } = C;
  const L = ['leader'];

  // Live figures for the demo class, blended with the sample figures for other departments.
  function csFigures() {
    const D = C.D; const st = C.studentsOf('cs3a'); const all = st.map(s => C.attAll(s.id));
    const att = Math.round(all.reduce((a, x) => a + x.pct, 0) / all.length);
    const short = st.filter((s, i) => all[i].low.length);
    const comps = D.subjects.flatMap(s => D.comps.map(c => D.marks[s.id][c.key].status));
    const marks = Math.round(comps.filter(x => x === 'published').length / comps.length * 100);
    return { att, short, below: Math.round(short.length / st.length * 412), marks };
  }
  function depts() { const cs = csFigures(); return C.D.depts.map(d => d.id === 'cs' ? { ...d, att: cs.att, below: cs.below, marks: cs.marks } : d); }

  /* ---------- Overview ---------- */
  C.view('dash-leader', L, () => {
    const D = C.D; const T = C.today(); const dp = depts(); const cs = csFigures();
    const total = dp.reduce((a, d) => a + d.students, 0); const avgAtt = Math.round(dp.reduce((a, d) => a + d.att * d.students, 0) / total);
    const below = dp.reduce((a, d) => a + d.below, 0); const marks = Math.round(dp.reduce((a, d) => a + d.marks * d.students, 0) / total);
    const inToday = D.teachers.filter(t => (D.staffAttendance[t.id][T] || {}).in).length; const onLeave = D.teachers.filter(t => (D.staffAttendance[t.id][T] || {}).status === 'leave').length;
    const appr = D.requests.filter(r => r.to === C.session.id && r.status === 'pending'); const open = D.grievances.filter(g => g.status !== 'Resolved'); const urgent = open.filter(g => g.cat === 'Ragging or harassment');
    const a1 = D.announcements.find(a => a.id === 'a1'); const ackPct = a1 ? Math.round(a1.acks.length / C.studentsOf('cs3a').length * 100) : 0;
    const risk = C.studentsOf('cs3a').map(s => ({ s, a: C.attAll(s.id) })).filter(x => x.a.low.length).sort((x, y) => x.a.pct - y.a.pct);
    const unmarked = D.teachers.reduce((a, t) => a + C.unmarked(t.id).length, 0);
    return `<div class="hello"><div><h1>${C.greet()}, ${esc(C.first(C.session.id))}</h1><p>${C.fmtLong(T)} · ${esc(D.college.name)} at a glance</p></div><a class="btn ghost" href="#/digest">${ic('msg', 'width="18" height="18"')}Today's WhatsApp digest</a></div>
      ${urgent.length ? `<div class="alert red">${ic('alert')}<div><b>${C.plural(urgent.length, 'ragging or harassment complaint')} open.</b> These need action from the anti-ragging committee within 24 hours. <a href="#/grievances">Review now</a></div></div>` : ''}
      <div class="grid g4">
        <div class="stat"><div class="k">Students</div><div class="v">${total.toLocaleString('en-IN')}</div><div class="d">${dp.length} departments</div></div>
        <a class="stat ${avgAtt < 80 ? '' : 'good'}" href="#/reports"><div class="k">Average attendance</div><div class="v">${avgAtt}%</div><div class="d">This term</div></a>
        <a class="stat warn" href="#/reports"><div class="k">Below 75% in a subject</div><div class="v">${below}</div><div class="d">Hall tickets at risk</div></a>
        <a class="stat" href="#/reports"><div class="k">Internal marks published</div><div class="v">${marks}%</div><div class="d">Moderation needs 100%</div></a>
        <a class="stat" href="#/staff"><div class="k">Staff checked in today</div><div class="v">${inToday}<span class="soft" style="font-size:15px;font-weight:600"> / ${D.teachers.length}</span></div><div class="d">${onLeave ? onLeave + ' on leave' : 'None on leave'}</div></a>
        <a class="stat ${unmarked ? 'warn' : 'good'}" href="#/staff"><div class="k">Classes not marked</div><div class="v">${unmarked}</div><div class="d">Last 14 days</div></a>
        <a class="stat ${appr.length ? 'warn' : ''}" href="#/approvals"><div class="k">Waiting for you</div><div class="v">${appr.length}</div><div class="d">Leave and certificates</div></a>
        <a class="stat ${open.length ? 'warn' : 'good'}" href="#/grievances"><div class="k">Open grievances</div><div class="v">${open.length}</div><div class="d">${D.grievances.filter(g => g.status === 'Resolved').length} resolved this term</div></a>
      </div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>Attendance by department</h2><a class="small" href="#/reports">Reports</a></div>
          ${dp.map(d => `<div class="hrow"><span class="trunc">${esc(d.name)}</span>${C.pbar(d.att, d.att < 80 ? 'gold' : 'green', 75)}<span class="num r" style="font-weight:700">${d.att}%</span></div>`).join('')}
          <div class="legend"><span><i style="background:var(--green)"></i>80% and above</span><span><i style="background:var(--gold)"></i>Below 80%</span><span><i style="background:var(--ink);opacity:.45;width:2px"></i>75% minimum</span></div></div>
        <div class="card"><div class="card-h"><h2>Internal marks status</h2><span class="small muted">BSc CS 3A</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th>Teacher</th>${D.comps.map(c => `<th class="c">${c.key}</th>`).join('')}</tr></thead><tbody>
          ${D.subjects.filter(s => s.cls === 'cs3a').map(s => `<tr><td>${esc(s.name)}</td><td class="small">${esc(C.nameOf(s.teacher))}</td>${D.comps.map(c => { const st = D.marks[s.id][c.key].status; return `<td class="c"><span class="chip ${st === 'published' ? 'green' : st === 'draft' ? 'gold' : 'grey'}">${st === 'published' ? 'Done' : st === 'draft' ? 'Draft' : 'Not started'}</span></td>`; }).join('')}</tr>`).join('')}
          </tbody></table></div><button class="btn ghost sm" data-act="remind-marks" style="margin-top:10px">Remind teachers with pending marks</button></div>
      </div><div class="stack">
        <div class="card"><div class="card-h"><h2>Students at risk</h2><span class="small muted">BSc CS 3A</span></div>
          ${risk.length ? `<ul class="list">${risk.slice(0, 6).map(({ s, a }) => `<li class="li">${C.av(s.id, 'sm')}<div class="grow"><a href="#/mentee/${s.id}" style="color:var(--ink);text-decoration:none"><b class="trunc">${esc(s.name)}</b></a><div class="sub">${a.low.length > 2 ? C.plural(a.low.length, 'subject') + ' below 75% · overall ' + a.pct + '%' : a.low.map(l => esc(l.subject.name.split(' ')[0]) + ' ' + Math.round(l.pct) + '%').join(' · ')} · Mentor ${esc(C.first(s.mentor))}</div></div></li>`).join('')}</ul>${risk.length > 6 ? `<a class="small" href="#/reports">+ ${risk.length - 6} more in Reports</a>` : ''}` : C.empty('No one at risk', '')}</div>
        <div class="card"><div class="card-h"><h2>Notice reach</h2></div><p class="small" style="margin-top:0">"${esc(a1 ? a1.title : '')}"</p>${C.pbar(ackPct, ackPct < 60 ? 'gold' : 'green')}<p class="small muted" style="margin-bottom:0">${ackPct}% of students have confirmed they read it. <a href="#/announcements">Send a reminder</a></p></div>
        <div class="card"><div class="card-h"><h2>Wellbeing (no names)</h2><a class="small" href="#/wellbeing">Details</a></div><dl class="kv"><dt>Counselling this month</dt><dd>${D.wellbeing.stats.sessionsMonth + D.wellbeing.bookings.length} sessions</dd><dt>Top theme</dt><dd>${esc(D.wellbeing.stats.themes[0][0])}</dd></dl></div>
        <div class="card"><div class="card-h"><h2>Recent activity</h2></div><ul class="list small">${D.audit.slice(0, 6).map(a => `<li class="li"><div class="grow"><span>${esc(a.text)}</span><div class="sub">${esc(C.nameOf(a.who))} · ${C.rel(a.date)}</div></div></li>`).join('')}</ul></div>
      </div></div>`;
  });
  C.A['remind-marks'] = () => { const D = C.D; const who = new Set(); D.subjects.forEach(s => D.comps.forEach(c => { if (D.marks[s.id][c.key].status !== 'published') who.add(s.teacher); })); who.forEach(t => C.notify(t, 'Reminder from the Principal: please complete pending internal marks.', '#/marks-entry')); C.save(); C.toast(`Reminder sent to ${who.size} teachers.`); };

  /* ---------- Reports ---------- */
  C.view('reports', L, () => {
    const D = C.D; const st = C.studentsOf('cs3a'); const subs = D.subjects.filter(s => s.cls === 'cs3a'); const dp = depts();
    const per = subs.map(s => { const v = st.map(x => C.att(x.id, s.id)); return { s, avg: Math.round(v.reduce((a, x) => a + x.pct, 0) / v.length), below: v.filter(x => x.pct < 75).length, held: v[0].held }; });
    const short = st.map(s => ({ s, a: C.attAll(s.id) })).filter(x => x.a.low.length).sort((x, y) => x.a.pct - y.a.pct);
    return `<div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><h2>Departments</h2><button class="btn ghost sm" data-act="csv-dept">${ic('dl', 'width="16" height="16"')}CSV</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Department</th><th class="r">Students</th><th class="r">Attendance</th><th class="r">Below 75%</th><th class="r">Marks published</th></tr></thead><tbody>
        ${dp.map(d => `<tr><td><b style="font-weight:600">${esc(d.name)}</b></td><td class="r">${d.students}</td><td class="r">${d.att}%</td><td class="r" style="color:var(--red-ink);font-weight:600">${d.below}</td><td class="r">${d.marks}%</td></tr>`).join('')}</tbody></table></div></div>
      <div class="grid g2" style="margin-top:16px">
        <div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><h2>BSc CS 3A: attendance by subject</h2></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th class="r">Classes</th><th class="r">Average</th><th class="r">Below 75%</th></tr></thead><tbody>
          ${per.map(p => `<tr><td>${esc(p.s.name)}<div class="small muted">${esc(C.nameOf(p.s.teacher))}</div></td><td class="r">${p.held}</td><td class="r">${p.avg}%</td><td class="r" style="color:${p.below ? 'var(--red-ink)' : 'inherit'};font-weight:600">${p.below}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><h2>BSc CS 3A: internal marks</h2></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th>${D.comps.map(c => `<th class="r">${c.key} avg</th>`).join('')}</tr></thead><tbody>
          ${subs.map(s => `<tr><td>${esc(s.name)}</td>${D.comps.map(c => { const m = D.marks[s.id][c.key]; const a = m.status === 'published' ? C.classAvg(s.id, c.key) : null; return `<td class="r">${a != null ? `${a}<span class="soft">/${c.max}</span>` : `<span class="soft small">${m.status === 'draft' ? 'Draft' : '–'}</span>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>
      </div>
      <div class="card pad0" style="margin-top:16px"><div class="card-h" style="padding:16px 18px 0"><div><h2>Attendance shortage list</h2><div class="small muted">BSc CS 3A · students below 75% in at least one subject · for hall-ticket and condonation decisions</div></div><button class="btn ghost sm" data-act="csv-short">${ic('dl', 'width="16" height="16"')}Download CSV</button></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Subjects short</th><th class="r">Overall</th><th>Mentor</th><th>Condonation</th></tr></thead><tbody>
        ${short.map(({ s, a }) => { const c = D.requests.find(r => r.by === s.id && r.type === 'condonation'); return `<tr class="click" data-act="go" data-to="mentee/${s.id}" tabindex="0"><td><b style="font-weight:600">${esc(s.name)}</b><div class="small muted">${esc(s.roll)}</div></td><td>${a.low.map(l => `<span class="chip red" style="margin:2px">${esc(l.subject.id)} ${Math.round(l.pct)}%</span>`).join('')}</td><td class="r">${a.pct}%</td><td class="small">${esc(C.nameOf(s.mentor))}</td><td>${c ? C.statusChip(c.status) : '<span class="soft small">Not applied</span>'}</td></tr>`; }).join('')}</tbody></table></div></div>`;
  });
  Object.assign(C.A, {
    'csv-dept': () => C.download('departments.csv', [['Department', 'Students', 'Attendance %', 'Below 75%', 'Marks published %'], ...depts().map(d => [d.name, d.students, d.att, d.below, d.marks])].map(r => r.join(',')).join('\n'), 'text/csv'),
    'csv-short': () => C.download('attendance-shortage-cs3a.csv', [['Roll', 'Name', 'Overall %', 'Subjects below 75%', 'Mentor'], ...C.studentsOf('cs3a').map(s => ({ s, a: C.attAll(s.id) })).filter(x => x.a.low.length).map(({ s, a }) => [s.roll, s.name, a.pct, a.low.map(l => l.subject.id + ' ' + l.pct + '%').join('; '), C.nameOf(s.mentor)])].map(r => r.map(x => `"${x}"`).join(',')).join('\n'), 'text/csv'),
  });

  /* ---------- Staff ---------- */
  C.view('staff', L, () => {
    const D = C.D; const T = C.today(); const mon = T.slice(0, 7);
    return `<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Today</th><th class="r">Days present this month</th><th class="r">Casual leave left</th><th class="r">Attendance not marked</th><th class="r">Marks pending</th><th></th></tr></thead><tbody>
      ${D.teachers.map(t => { const a = D.staffAttendance[t.id]; const td = a[T]; const pres = Object.entries(a).filter(([d, r]) => d.startsWith(mon) && r.status === 'present').length; const cl = D.leaveBalance[t.id]['Casual leave']; const un = C.unmarked(t.id).length;
        const mp = D.subjects.filter(s => s.teacher === t.id).reduce((n, s) => n + D.comps.filter(c => D.marks[s.id][c.key].status !== 'published').length, 0);
        return `<tr><td><div style="display:flex;gap:10px;align-items:center">${C.av(t.id, 'sm')}<div><b style="font-weight:600">${esc(t.name)}</b><div class="small muted">${esc(t.desig)} · ${esc(D.depts.find(d => d.id === t.dept).name)}</div></div></div></td>
          <td>${td && td.in ? `<span class="chip green">In ${C.time12(td.in)}</span>` : td && td.status === 'leave' ? '<span class="chip gold">On leave</span>' : '<span class="chip grey">Not yet</span>'}</td>
          <td class="r">${pres}</td><td class="r">${cl.total - cl.used}</td><td class="r" style="color:${un ? 'var(--red-ink)' : 'inherit'};font-weight:${un ? 700 : 400}">${un}</td><td class="r">${mp}</td>
          <td>${un || mp ? `<button class="btn ghost sm" data-act="nudge" data-id="${t.id}">Remind</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div></div>
    <p class="small muted">Check-in uses campus Wi-Fi or location on the live portal. Leave balances update automatically when you approve a request.</p>`;
  });
  C.A.nudge = el => { C.notify(el.dataset.id, 'Reminder from the Principal: please update pending attendance and marks.', '#/dashboard'); C.save(); C.toast(`Reminder sent to ${C.nameOf(el.dataset.id)}.`); };

  /* ---------- Grievances ---------- */
  C.view('grievances', L, () => {
    const D = C.D; const f = C.ui.filters.gv || 'open'; const T = C.today();
    let list = D.grievances.slice().sort((a, b) => (b.cat === 'Ragging or harassment') - (a.cat === 'Ragging or harassment') || b.created.localeCompare(a.created));
    list = list.filter(g => f === 'all' || (f === 'open' ? g.status !== 'Resolved' : g.status === 'Resolved'));
    const res = D.grievances.filter(g => g.status === 'Resolved'); const avg = res.length ? Math.round(res.reduce((a, g) => a + C.daysBetween(g.created, g.history[g.history.length - 1].date), 0) / res.length) : 0;
    return `<div class="grid g4"><div class="stat"><div class="k">Received</div><div class="v">${D.grievances.filter(g => g.status === 'Received').length}</div><div class="d">To acknowledge</div></div><div class="stat"><div class="k">In review</div><div class="v">${D.grievances.filter(g => g.status === 'In review').length}</div><div class="d">Being handled</div></div><div class="stat good"><div class="k">Resolved</div><div class="v">${res.length}</div><div class="d">This term</div></div><div class="stat"><div class="k">Average time to resolve</div><div class="v">${avg}<span style="font-size:15px;font-weight:600"> days</span></div><div class="d">Target: within 15 days</div></div></div>
      <div class="filters" style="margin-top:16px">${[['open', 'Open'], ['done', 'Resolved'], ['all', 'All']].map(([k, l]) => `<button class="fbtn" aria-pressed="${f === k}" data-act="gv-f" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="stack">${list.length ? list.map(g => { const age = C.daysBetween(g.created, T); return `<div class="card" ${g.cat === 'Ragging or harassment' && g.status !== 'Resolved' ? 'style="border-color:#F3C5C0"' : ''}><div class="card-h"><div><div class="small muted">${esc(g.ref)} · ${C.rel(g.created)}${g.status !== 'Resolved' ? ` · <span style="color:${age > 10 ? 'var(--red-ink)' : 'inherit'}">open ${C.plural(age, 'day')}</span>` : ''}</div><h2 style="margin-top:2px">${esc(g.title)}</h2></div><div style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip ${g.cat === 'Ragging or harassment' ? 'red' : 'grey'}">${esc(g.cat)}</span><span class="chip ${g.status === 'Resolved' ? 'green' : g.status === 'In review' ? 'gold' : ''}">${g.status}</span></div></div>
        <p style="margin:0">${esc(g.body)}</p><p class="small muted" style="margin:6px 0 0">Raised by ${g.anon ? 'a student who asked to stay anonymous (identity held by the grievance cell coordinator)' : esc(C.nameOf(g.by)) + ', ' + esc(C.user(g.by).roll)}</p>
        <ul class="steps">${g.history.map(h => `<li>${esc(h.text)} <span>· ${C.fmt(h.date)}</span></li>`).join('')}</ul>
        ${g.status !== 'Resolved' ? `<form data-form="gv" data-id="${g.id}" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><input class="inp" name="note" required placeholder="Add an update for the student" style="flex:1;min-width:200px"><select class="inp" name="st" style="width:auto">${g.status === 'Received' ? '<option>In review</option>' : '<option value="In review">Update only</option>'}<option>Resolved</option></select><button class="btn sm">Update</button></form>` : ''}</div>`; }).join('') : `<div class="card">${C.empty('Nothing here', '')}</div>`}</div>`;
  });
  C.A['gv-f'] = el => { C.ui.filters.gv = el.dataset.v; C.render(); };
  C.F.gv = (f, d) => { const g = C.D.grievances.find(x => x.id === f.dataset.id); g.status = d.st; g.history.push({ date: C.today(), text: d.note + (d.st === 'Resolved' ? ' Marked resolved.' : '') }); C.notify(g.by, `Update on your concern ${g.ref}: ${d.st}.`, '#/helpdesk'); C.log(`Updated grievance ${g.ref} to ${d.st}.`); C.save(); C.toast('Updated. The student has been notified.'); C.render(); };

  /* ---------- Daily digest ---------- */
  C.view('digest', L, () => {
    const D = C.D; const T = C.today(); const y = window.CampusSeed.iso(window.CampusSeed.addDays(C.toDate(T), -1));
    const ys = D.sessions.filter(s => s.date === y); const yAvg = ys.length ? Math.round(ys.reduce((a, s) => a + (1 - s.absent.length / C.studentsOf(s.cls).length), 0) / ys.length * 100) : null;
    const unm = D.teachers.map(t => [t, C.unmarked(t.id).length]).filter(x => x[1]);
    const lv = D.teachers.filter(t => (D.staffAttendance[t.id][T] || {}).status === 'leave');
    const appr = D.requests.filter(r => r.to === 'l1' && r.status === 'pending').length; const gNew = D.grievances.filter(g => g.status === 'Received').length; const urg = D.grievances.filter(g => g.status !== 'Resolved' && g.cat === 'Ragging or harassment').length;
    const ev = D.events.filter(e => C.daysBetween(T, e.date) >= 0 && C.daysBetween(T, e.date) <= 3);
    const cs = csFigures();
    const text = `*KVC daily digest · ${C.fmt(T, { weekday: 'short', day: 'numeric', month: 'short' })}*

📊 Attendance yesterday: ${yAvg != null ? yAvg + '%' : 'no classes'} (${ys.length} classes)
⚠️ ${cs.short.length} students in BSc CS 3A are below 75% in a subject
📝 Classes not marked: ${unm.length ? unm.map(([t, n]) => `${t.name.replace(/^(Dr\.|Prof\.|Ms\.)\s*/, '')} (${n})`).join(', ') : 'none'}
👩‍🏫 Staff on leave today: ${lv.length ? lv.map(t => t.name).join(', ') : 'none'}
✅ Waiting for your approval: ${appr}
📮 New grievances: ${gNew}${urg ? ` · 🚨 ${urg} ragging/harassment open` : ''}
🎉 Next 3 days: ${ev.length ? ev.map(e => `${e.title} (${C.rel(e.date)})`).join('; ') : 'no events'}

Open the portal: campus.kvc.example`;
    const me = C.studentsOf('cs3a').find(s => s.id === 's14'); const a = C.attAll(me.id);
    const parent = `*Weekly update for Ananya's family · KVC*

Attendance this term: ${a.pct}%${a.low.length ? `\n⚠️ Below 75% in ${a.low.map(l => l.subject.name).join(', ')}. Please encourage regular attendance; exams start ${C.fmt(D.exams[0].date)}.` : ' ✅'}
New marks: Database Management Systems, Internal test 2
Upcoming: ${D.events[0].title} (${C.fmt(D.events[0].date)})
Mentor: ${C.nameOf(me.mentor)}, ${C.user(me.mentor).hours}

Reply STOP to unsubscribe.`;
    return `<div class="alert blue">${ic('info')}<div>The college's lessons from running staff portals: <b>leaders don't log in every day, but they read WhatsApp</b>. A short digest at a fixed time keeps everyone informed without another app to check.</div></div>
      <div class="grid g2"><div class="card"><div class="card-h"><h2>Leadership digest</h2><span class="chip green">WhatsApp</span></div><div class="digest" id="dg1">${esc(text)}</div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn ghost sm" data-act="copy" data-id="dg1">Copy text</button><button class="btn sm ok" data-act="dg-test">Send a test to my WhatsApp</button></div></div>
        <div class="card"><div class="card-h"><h2>Parent weekly summary</h2><span class="chip green">WhatsApp · SMS</span></div><div class="digest" id="dg2">${esc(parent)}</div>
          <p class="small muted" style="margin-bottom:0">Sent to guardians on Saturday evenings, in English or Kannada. Families stay informed about attendance before it becomes a hall-ticket problem.</p></div></div>
      <div class="card" style="margin-top:16px"><h2 style="margin-bottom:8px">Schedule</h2><form data-form="dg" class="row2"><div><label class="f">Send the leadership digest at</label><select class="inp" name="t"><option>7:30 am</option><option selected>8:00 am</option><option>6:00 pm</option></select></div>
        <div><label class="f">Recipients</label><label class="check"><input type="checkbox" checked> Principal</label><label class="check"><input type="checkbox" checked> Heads of department</label><label class="check"><input type="checkbox"> College office</label></div>
        <div><button class="btn">Save schedule</button></div></form></div>`;
  });
  Object.assign(C.A, {
    copy: el => { const t = document.getElementById(el.dataset.id).textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => C.toast('Copied.'), () => C.toast('Select the text and copy it.')); },
    'dg-test': () => C.toast('Test digest sent to your WhatsApp (demo).'),
  });
  C.F.dg = (f, d) => C.toast(`Saved. The digest goes out every day at ${d.t}.`);
})();
