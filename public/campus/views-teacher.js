/* Campus Portal: teacher views, and the approvals inbox shared with leaders. */
(function () {
  'use strict';
  const { esc, ic } = C;
  const T_ = ['teacher'];
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const slotKey = s => `${s.subject}/${s.date}/${s.period}`;
  const mySubjects = () => C.D.subjects.filter(s => s.teacher === C.session.id);
  const mentees = () => C.D.students.filter(s => s.mentor === C.session.id);

  /* ---------- Dashboard ---------- */
  C.view('dash-teacher', T_, () => {
    const D = C.D; const me = C.me(); const T = C.today(); const now = C.nowMins();
    const att = (D.staffAttendance[me.id] || {})[T];
    const day = C.teacherDay(me.id, T); const pending = C.unmarked(me.id);
    const appr = D.requests.filter(r => r.to === me.id && r.status === 'pending');
    const flagged = mentees().map(s => ({ s, f: C.flags(s.id) })).filter(x => x.f.some(f => f[0] === 'red' || f[0] === 'gold'));
    const drafts = mySubjects().flatMap(s => D.comps.filter(c => D.marks[s.id][c.key].status === 'draft').map(c => ({ s, c, n: Object.keys(D.marks[s.id][c.key].scores).length, tot: C.studentsOf(s.cls).length })));
    const ackMe = D.announcements.filter(a => a.audience === 'teachers' && a.ack && !a.acks.includes(me.id));
    return `<div class="hello"><div><h1>${C.greet()}, ${esc(C.first(me.id))}</h1><p>${C.fmtLong(T)}</p></div>
        <div class="card" style="padding:10px 14px;display:flex;gap:12px;align-items:center">${ic('clock', 'width="22" height="22" style="color:var(--river)"')}
          ${att && att.in ? `<div><b style="display:block">Checked in at ${C.time12(att.in)}</b><span class="small muted">${att.out ? 'Checked out at ' + C.time12(att.out) : 'Have a good day'}</span></div>${att.out ? '' : '<button class="btn ghost sm" data-act="checkout">Check out</button>'}`
          : `<div><b style="display:block">Not checked in</b><span class="small muted">Campus Wi-Fi or location confirms it</span></div><button class="btn sm" data-act="checkin">Check in</button>`}</div></div>
      ${ackMe.map(a => `<div class="alert gold">${ic('mega')}<div><b>${esc(a.title)}.</b> ${esc(a.body)} <button class="btn sm gold" data-act="ack" data-id="${a.id}" style="margin-left:6px">I have read this</button></div></div>`).join('')}
      <div class="grid g4">
        <a class="stat" href="#/timetable"><div class="k">Classes today</div><div class="v">${day.length}</div><div class="d">${day.length ? 'Next: ' + (day.find(s => C.mins(D.periods[s.period - 1].end) >= now) ? C.time12(D.periods[day.find(s => C.mins(D.periods[s.period - 1].end) >= now).period - 1].start) : 'done for today') : 'No teaching'}</div></a>
        <a class="stat ${pending.length ? 'warn' : 'good'}" href="#/mark"><div class="k">Attendance to mark</div><div class="v">${pending.length}</div><div class="d">${pending.length ? 'Students see gaps as "not updated"' : 'All up to date'}</div></a>
        <a class="stat ${appr.length ? 'warn' : ''}" href="#/approvals"><div class="k">Waiting for you</div><div class="v">${appr.length}</div><div class="d">Leave, on-duty and corrections</div></a>
        <a class="stat" href="#/mentees"><div class="k">Mentees to check on</div><div class="v">${flagged.length}</div><div class="d">Of ${mentees().length} mentees</div></a>
      </div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>Today's classes</h2><a href="#/timetable" class="small">Week view</a></div>
          ${day.length ? `<ul class="tl">${day.map(s => { const per = D.periods[s.period - 1]; const sub = C.subject(s.subject); const done = !!C.sessionFor(s.subject, T, s.period); const st = now > C.mins(per.end) ? 'done' : now >= C.mins(per.start) ? 'now' : '';
            return `<li class="${st === 'now' ? 'now' : ''}"><div class="t"><b>${C.time12(per.start)}</b>${C.time12(per.end)}</div><div><b>${esc(sub.name)}</b><div class="small muted">${esc(C.cls(s.cls).short)} · ${esc(sub.room)}${s.lab ? ' · Lab' : ''}</div></div><div>${done ? '<span class="chip green">Marked</span>' : now >= C.mins(per.start) ? `<a class="btn sm" href="#/mark/${slotKey(s)}">Mark</a>` : '<span class="small soft">Later</span>'}</div></li>`; }).join('')}</ul>` : C.empty('No classes today', '')}</div>
        <div class="card"><div class="card-h"><h2>To do</h2></div><ul class="list">
          ${pending.slice(0, 4).map(s => `<li class="li">${ic('check', 'width="18" height="18" style="color:var(--red);flex:none"')}<div class="grow"><b>Mark attendance: ${esc(C.subject(s.subject).name)}</b><div class="sub">${esc(C.cls(s.cls).short)} · ${C.rel(s.date)}, period ${s.period}</div></div><a class="btn sm ghost" href="#/mark/${slotKey(s)}">Mark</a></li>`).join('')}
          ${drafts.map(x => `<li class="li">${ic('edit', 'width="18" height="18" style="color:var(--gold);flex:none"')}<div class="grow"><b>Finish ${esc(x.c.label)}: ${esc(x.s.name)}</b><div class="sub">${x.n} of ${x.tot} entered · draft, not visible to students</div></div><a class="btn sm ghost" href="#/marks-entry/${x.s.id}/${x.c.key}">Continue</a></li>`).join('')}
          ${appr.length ? `<li class="li">${ic('tick', 'width="18" height="18" style="color:var(--river);flex:none"')}<div class="grow"><b>${C.plural(appr.length, 'request')} to review</b><div class="sub">${[...new Set(appr.map(r => C.REQ[r.type][0]))].join(', ')}</div></div><a class="btn sm ghost" href="#/approvals">Review</a></li>` : ''}
          ${!pending.length && !drafts.length && !appr.length ? '<li class="li">All done. Nice work.</li>' : ''}</ul></div>
      </div><div class="stack">
        <div class="card"><div class="card-h"><h2>Mentees who need a check-in</h2><a href="#/mentees" class="small">All mentees</a></div>
          ${flagged.length ? `<ul class="list">${flagged.slice(0, 6).map(({ s, f }) => `<li class="li">${C.av(s.id, 'sm')}<div class="grow"><a href="#/mentee/${s.id}" style="color:var(--ink);text-decoration:none"><b class="trunc">${esc(s.name)}</b></a><div class="sub">${f.filter(x => x[0] !== 'grey').map(x => x[1]).join(' · ')}</div></div></li>`).join('')}</ul>` : C.empty('Everyone is on track', '')}</div>
        <div class="card"><div class="card-h"><h2>Latest for staff</h2><a href="#/announcements" class="small">All</a></div><ul class="list">${D.announcements.filter(C.canSee).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map(a => `<li class="li"><div class="grow"><b class="trunc">${esc(a.title)}</b><div class="sub">${C.rel(a.date)} · ${esc(C.nameOf(a.by))}</div></div></li>`).join('')}</ul></div>
      </div></div>`;
  });
  Object.assign(C.A, {
    checkin: () => { const T = C.today(); C.D.staffAttendance[C.session.id][T] = { status: 'present', in: nowHM() }; C.log('Checked in.'); C.save(); C.toast('Checked in. Have a good day.'); C.render(); },
    checkout: () => { const r = C.D.staffAttendance[C.session.id][C.today()]; r.out = nowHM(); C.save(); C.toast('Checked out.'); C.render(); },
  });

  /* ---------- Mark attendance ---------- */
  let markState = null;
  C.view('mark', T_, (args) => {
    const D = C.D; const me = C.session.id; const T = C.today();
    if (args.length < 3) {
      const pending = C.unmarked(me); const day = C.teacherDay(me, T);
      const recent = D.sessions.filter(s => s.by === me).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
      return `<div class="split"><div class="stack">
        <div class="card"><div class="card-h"><h2>Not marked yet</h2><span class="small muted">Last 14 days</span></div>
          ${pending.length ? `<ul class="list">${pending.map(s => `<li class="li"><div class="grow"><b>${esc(C.subject(s.subject).name)}</b><div class="sub">${esc(C.cls(s.cls).short)} · ${C.fmt(s.date, { weekday: 'short', day: 'numeric', month: 'short' })}, period ${s.period} (${C.time12(D.periods[s.period - 1].start)})</div></div><a class="btn sm" href="#/mark/${slotKey(s)}">Mark now</a></li>`).join('')}</ul>` : C.empty('All caught up', 'Every class you have taught is marked.')}</div>
        <div class="card"><div class="card-h"><h2>Today</h2></div>${day.length ? `<ul class="list">${day.map(s => { const done = C.sessionFor(s.subject, T, s.period); return `<li class="li"><div class="grow"><b>${esc(C.subject(s.subject).name)}</b><div class="sub">${esc(C.cls(s.cls).short)} · period ${s.period}, ${C.time12(D.periods[s.period - 1].start)}</div></div><a class="btn sm ${done ? 'ghost' : ''}" href="#/mark/${slotKey(s)}">${done ? 'Edit' : 'Mark'}</a></li>`; }).join('')}</ul>` : C.empty('No classes today', '')}</div>
        </div><div class="card"><div class="card-h"><h2>Recently marked</h2></div><ul class="list">${recent.map(s => `<li class="li"><div class="grow"><b>${esc(C.subject(s.subject).name)}</b><div class="sub">${C.fmt(s.date, { weekday: 'short', day: 'numeric', month: 'short' })} · P${s.period} · ${s.absent.length} absent</div></div><a class="linkbtn small" href="#/mark/${slotKey(s)}">Edit</a></li>`).join('')}</ul>
          <p class="small muted" style="margin-bottom:0">Corrections after 48 hours are logged for the HOD.</p></div></div>`;
    }
    const [subj, date, per] = [args[0], args[1], +args[2]]; const sub = C.subject(subj);
    if (!sub || sub.teacher !== me) return `<div class="card">${C.empty('Class not found', '')}</div>`;
    const roster = C.studentsOf(sub.cls); const existing = C.sessionFor(subj, date, per);
    const key = `${subj}/${date}/${per}`;
    if (!markState || markState.key !== key) markState = { key, absent: new Set(existing ? existing.absent : []) };
    const prev = D.sessions.filter(s => s.cls === sub.cls && (s.date < date || (s.date === date && s.period < per))).sort((a, b) => (b.date + b.period).localeCompare(a.date + a.period))[0];
    const n = markState.absent.size;
    return `<p><a href="#/mark" style="text-decoration:none;font-weight:600">← All classes</a></p>
      <div class="card"><div class="card-h"><div><h2>${esc(sub.name)} · ${esc(C.cls(sub.cls).short)}</h2><div class="small muted">${C.fmtLong(date)} · Period ${per}, ${C.time12(D.periods[per - 1].start)} · ${esc(sub.room)}</div></div>${existing ? '<span class="chip green">Already marked: editing</span>' : ''}</div>
        <div class="filters" style="margin:4px 0 8px"><button class="btn ghost sm" data-act="mk-allp">${ic('check', 'width="16" height="16"')}Everyone present</button>
          ${prev ? `<button class="btn ghost sm" data-act="mk-copy" data-id="${prev.id}" title="${esc(C.subject(prev.subject).name)}, ${C.fmt(prev.date)} P${prev.period}">Copy absentees from last class (${prev.absent.length})</button>` : ''}
          <label class="search" style="max-width:220px">${ic('search')}<input class="inp" type="search" placeholder="Find a student" data-input="mk-find" aria-label="Find a student"></label></div>
        <p class="small muted" style="margin:0 0 6px">Everyone starts as present. Tap <b>A</b> for students who are absent.</p>
        <ul class="roster" id="roster">${roster.map((s, i) => { const ab = markState.absent.has(s.id); const pct = C.att(s.id, subj).pct; return `<li class="${ab ? 'abs' : ''}" data-sid="${s.id}" data-name="${esc((s.name + ' ' + s.roll).toLowerCase())}">
          <span class="small soft num">${String(i + 1).padStart(2, '0')}</span><div style="min-width:0"><b class="trunc" style="display:block">${esc(s.name)}</b><span class="small muted">${esc(s.roll)} · <span style="color:${pct < 75 ? 'var(--red-ink)' : 'inherit'}">${pct}%</span></span></div>
          <div class="pa" role="group" aria-label="${esc(s.name)}"><button class="p" data-act="mk" data-v="p" aria-pressed="${!ab}">P</button><button class="a" data-act="mk" data-v="a" aria-pressed="${ab}">A</button></div></li>`; }).join('')}</ul>
        <div class="sticky-bar"><span id="mkSum"><b>${roster.length - n}</b> present · <b style="color:var(--red-ink)">${n}</b> absent</span>
          <span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="check" style="margin:0"><input type="checkbox" id="mkNotify" checked> Notify absent students' guardians</label><button class="btn" data-act="mk-save">${existing ? 'Update attendance' : 'Save attendance'}</button></span></div>
      </div>`;
  });
  function mkSum() { const el = document.getElementById('mkSum'); if (!el) return; const tot = document.querySelectorAll('#roster li').length; const n = markState.absent.size; el.innerHTML = `<b>${tot - n}</b> present · <b style="color:var(--red-ink)">${n}</b> absent`; }
  function mkPaint() { document.querySelectorAll('#roster li').forEach(li => { const ab = markState.absent.has(li.dataset.sid); li.classList.toggle('abs', ab); li.querySelector('.p').setAttribute('aria-pressed', !ab); li.querySelector('.a').setAttribute('aria-pressed', ab); }); mkSum(); }
  Object.assign(C.A, {
    mk: el => { const sid = el.closest('li').dataset.sid; if (el.dataset.v === 'a') markState.absent.add(sid); else markState.absent.delete(sid); mkPaint(); },
    'mk-allp': () => { markState.absent.clear(); mkPaint(); },
    'mk-copy': el => { const s = C.D.sessions.find(x => x.id === el.dataset.id); markState.absent = new Set(s.absent); mkPaint(); C.toast(`Copied ${s.absent.length} absentees. Check before saving.`); },
    'mk-find': el => { const q = el.value.toLowerCase(); document.querySelectorAll('#roster li').forEach(li => { li.style.display = li.dataset.name.includes(q) ? '' : 'none'; }); },
    'mk-save': () => {
      const [subj, date, per] = markState.key.split('/'); const sub = C.subject(subj); const D = C.D;
      let s = C.sessionFor(subj, date, +per); const abs = [...markState.absent];
      if (s) { s.absent = abs; s.at = C.today() + 'T' + nowHM(); C.log(`Updated attendance for ${sub.name} on ${C.fmt(date)}, P${per}.`); }
      else { s = { id: `${subj}-${date}-${per}`, subject: subj, cls: sub.cls, date, period: +per, absent: abs, by: C.session.id, at: C.today() + 'T' + nowHM() }; D.sessions.push(s); C.log(`Marked attendance for ${sub.name} on ${C.fmt(date)}, P${per}.`); }
      abs.forEach(id => { const a = C.att(id, subj); if (a.pct < 75) C.notify(id, `You were marked absent in ${sub.name} on ${C.fmt(date)}. Your attendance is now ${a.pct}%.`, '#/attendance'); });
      const wa = document.getElementById('mkNotify') && document.getElementById('mkNotify').checked;
      C.save(); markState = null; C.toast(`Saved. ${abs.length} absent${wa && abs.length ? '; guardians notified by SMS (demo)' : ''}.`); C.go('mark');
    },
  });

  /* ---------- Marks entry ---------- */
  C.view('marks-entry', T_, (args) => {
    const D = C.D; const subs = mySubjects();
    const subj = subs.find(s => s.id === args[0]) || subs[0]; const comp = D.comps.find(c => c.key === args[1]) || D.comps.find(c => D.marks[subj.id][c.key].status !== 'published') || D.comps[0];
    const M = D.marks[subj.id][comp.key]; const roster = C.studentsOf(subj.cls); const locked = M.status === 'published';
    const head = `<div class="filters">${subs.map(s => `<a class="fbtn" aria-pressed="${s.id === subj.id}" href="#/marks-entry/${s.id}" style="text-decoration:none">${esc(s.name)} · ${esc(C.cls(s.cls).short)}</a>`).join('')}</div>
      <div class="tabs" role="tablist" style="max-width:560px;margin-top:0">${D.comps.map(c => { const st = D.marks[subj.id][c.key].status; return `<a role="tab" aria-selected="${c.key === comp.key}" href="#/marks-entry/${subj.id}/${c.key}" style="flex:1;text-align:center;text-decoration:none;padding:9px 6px;border-radius:9px;font-weight:600;color:${c.key === comp.key ? 'var(--river)' : 'var(--muted)'};background:${c.key === comp.key ? '#fff' : 'none'};box-shadow:${c.key === comp.key ? 'var(--shadow)' : 'none'}">${esc(c.label)}<br><span class="small" style="font-weight:500;color:${st === 'published' ? 'var(--green-ink)' : st === 'draft' ? 'var(--gold-ink)' : 'var(--soft)'}">${st === 'published' ? 'Published' : st === 'draft' ? 'Draft' : 'Not started'}</span></a>`; }).join('')}</div>`;
    return head + `<div class="split"><div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><div><h2>${esc(comp.label)} · out of ${comp.max}</h2><div class="small muted">${esc(subj.name)}, ${esc(C.cls(subj.cls).name)} · ${roster.length} students</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${locked ? '' : '<button class="btn ghost sm" data-act="me-paste">Paste from Excel</button>'}<button class="btn ghost sm" data-act="me-csv">${ic('dl', 'width="16" height="16"')}CSV</button></div></div>
      ${locked ? `<div class="alert green" style="margin:12px 18px 0">${ic('check')}<div>Published ${C.rel(M.updated)}. Students can see these marks. <button class="linkbtn" data-act="me-unlock">Correct a mark</button> (logged for the HOD)</div></div>` : ''}
      <div class="tbl-wrap"><table class="tbl" id="mtbl"><thead><tr><th>#</th><th>Student</th>${comp.key === 'IA1' ? '' : `<th class="r">IA1</th>`}<th class="r">Marks /${comp.max}</th></tr></thead><tbody>
        ${roster.map((s, i) => { const v = M.scores[s.id]; const ia1 = D.marks[subj.id].IA1.scores[s.id]; return `<tr><td class="soft num">${i + 1}</td><td><b style="font-weight:600">${esc(s.name)}</b><div class="small muted">${esc(s.roll)}</div></td>${comp.key === 'IA1' ? '' : `<td class="r soft">${ia1 != null ? ia1 : '–'}</td>`}
          <td class="r"><input class="mk ${v == null ? 'empty' : ''}" inputmode="decimal" data-sid="${s.id}" data-input="mk-in" value="${v != null ? v : ''}" ${locked ? 'disabled' : ''} aria-label="Marks for ${esc(s.name)}" placeholder="–"></td></tr>`; }).join('')}
      </tbody></table></div></div>
      <div class="stack" style="position:sticky;top:76px"><div class="card"><h2 style="margin-bottom:8px">Checks before publishing</h2><div id="mcheck"></div>
        ${locked ? '' : `<div class="stack-sm" style="margin-top:14px"><button class="btn ghost block" data-act="me-save">Save draft</button><button class="btn block" data-act="me-pub">Publish to students</button></div><p class="small muted" style="margin-bottom:0">Type <b>AB</b> for absent. Drafts are only visible to you.</p>`}</div>
        <div class="card small muted">Moderation: the HOD can review published marks. Every change after publishing is recorded with who, when and why.</div></div></div>`;
  }, () => checks());
  function curME() { const r = C.route(); const subs = mySubjects(); const subj = subs.find(s => s.id === r.args[0]) || subs[0]; const comp = C.D.comps.find(c => c.key === r.args[1]) || C.D.comps.find(c => C.D.marks[subj.id][c.key].status !== 'published') || C.D.comps[0]; return { subj, comp, M: C.D.marks[subj.id][comp.key] }; }
  function checks() {
    const box = document.getElementById('mcheck'); if (!box) return;
    const { subj, comp, M } = curME(); const roster = C.studentsOf(subj.cls); const I1 = C.D.marks[subj.id].IA1.scores;
    const vals = roster.map(s => M.scores[s.id]).filter(v => v != null && v !== 'AB');
    const blank = roster.filter(s => M.scores[s.id] == null).length;
    const bad = [...document.querySelectorAll('#mtbl input.bad')].length;
    const jumps = comp.key === 'IA1' ? [] : roster.filter(s => typeof M.scores[s.id] === 'number' && I1[s.id] != null && Math.abs(M.scores[s.id] - I1[s.id]) >= comp.max * 0.5);
    const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10 : null;
    const fail = vals.filter(v => v < comp.max * 0.4).length;
    box.innerHTML = `<ul class="list small">
      <li class="li">${ic(blank ? 'alert' : 'check', `width="18" height="18" style="flex:none;color:var(--${blank ? 'gold' : 'green'})"`)}<span class="grow">${blank ? `<b style="display:inline">${blank} blank</b>: enter a mark or AB` : 'Every student has a mark'}</span></li>
      <li class="li">${ic(bad ? 'alert' : 'check', `width="18" height="18" style="flex:none;color:var(--${bad ? 'red' : 'green'})"`)}<span class="grow">${bad ? `<b style="display:inline">${bad} invalid</b>: must be 0–${comp.max}, in steps of 0.5` : 'All marks within 0–' + comp.max}</span></li>
      ${comp.key !== 'IA1' ? `<li class="li">${ic(jumps.length ? 'info' : 'check', `width="18" height="18" style="flex:none;color:var(--${jumps.length ? 'river-2' : 'green'})"`)}<span class="grow">${jumps.length ? `<b style="display:inline">${jumps.length} big change${jumps.length > 1 ? 's' : ''}</b> from IA1 (${jumps.slice(0, 3).map(s => esc(s.name.split(' ')[0])).join(', ')}${jumps.length > 3 ? '…' : ''}). Worth a second look.` : 'No unusual jumps from IA1'}</span></li>` : ''}
      <li class="li">${ic('chart', 'width="18" height="18" style="flex:none;color:var(--river-2)"')}<span class="grow">Class average <b style="display:inline">${avg != null ? avg : '–'}</b>/${comp.max} · ${fail} below 40%</span></li></ul>`;
    return { blank, bad };
  }
  function parseMark(v, max) { v = String(v).trim().toUpperCase(); if (v === '') return { ok: true, val: null }; if (v === 'AB' || v === 'A') return { ok: true, val: 'AB' }; const n = Number(v); if (isNaN(n) || n < 0 || n > max || Math.round(n * 2) !== n * 2) return { ok: false }; return { ok: true, val: n }; }
  Object.assign(C.A, {
    'mk-in': el => { const { comp, M } = curME(); const p = parseMark(el.value, comp.max); el.classList.toggle('bad', !p.ok); el.classList.toggle('empty', p.ok && p.val == null); if (p.ok) { if (p.val == null) delete M.scores[el.dataset.sid]; else M.scores[el.dataset.sid] = p.val; } checks(); },
    'me-save': () => { const { M, subj, comp } = curME(); if (M.status === 'not-started') M.status = 'draft'; M.updated = C.today(); C.save(); C.toast(`Draft saved for ${comp.label}, ${subj.name}.`); C.render(); },
    'me-pub': () => {
      const r = checks(); const { subj, comp } = curME();
      if (r.bad) { C.toast('Fix the invalid marks first (shown in red).'); return; }
      C.modal('Publish marks?', `<p>Students in ${esc(C.cls(subj.cls).short)} will see their <b>${esc(comp.label)}</b> marks for ${esc(subj.name)} and get a notification.</p>${r.blank ? `<div class="alert gold">${ic('alert')}<div>${r.blank} students have no mark. They will be shown as "not entered" until you add one.</div></div>` : ''}<div class="modal-f"><button class="btn ghost" data-act="modal-close">Not yet</button><button class="btn" data-act="me-pub-yes">Publish</button></div>`);
    },
    'me-pub-yes': () => { const { M, subj, comp } = curME(); M.status = 'published'; M.updated = C.today(); C.studentsOf(subj.cls).forEach(s => C.notify(s.id, `${comp.label} marks published for ${subj.name}.`, '#/marks')); C.log(`Published ${comp.label} marks for ${subj.name}.`); C.save(); C.closeModal(); C.toast('Published. Students have been notified.'); C.render(); },
    'me-unlock': () => C.modal('Correct a published mark', `<form data-form="unlock"><p class="small muted">The marks go back to draft so you can edit them, then publish again. The reason is recorded in the audit log.</p><label class="f">Reason</label><input class="inp" name="why" required placeholder="e.g. Totalling error found during script review"><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Unlock for correction</button></div></form>`),
    'me-csv': () => { const { subj, comp, M } = curME(); const rows = [['Roll', 'Name', comp.label + ' (/' + comp.max + ')'], ...C.studentsOf(subj.cls).map(s => [s.roll, s.name, M.scores[s.id] != null ? M.scores[s.id] : ''])]; C.download(`${subj.id}-${comp.key}.csv`, rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'); },
    'me-paste': () => C.modal('Paste marks from Excel', `<form data-form="paste"><p class="small muted">Copy the marks column from your spreadsheet (one mark per line, in roll-number order) and paste it below. Use AB for absent.</p><textarea class="inp" name="t" rows="10" required placeholder="12&#10;13.5&#10;AB&#10;9"></textarea><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Fill marks</button></div></form>`),
  });
  Object.assign(C.F, {
    unlock: (f, d) => { const { M, subj, comp } = curME(); M.status = 'draft'; C.log(`Unlocked ${comp.label} marks for ${subj.name} for correction: ${d.why}`); C.save(); C.closeModal(); C.render(); },
    paste: (f, d) => { const { M, subj, comp } = curME(); const lines = d.t.split(/\r?\n/).map(x => x.split('\t').pop()).filter(x => x.trim() !== ''); const roster = C.studentsOf(subj.cls); let n = 0, bad = 0;
      lines.slice(0, roster.length).forEach((v, i) => { const p = parseMark(v, comp.max); if (p.ok && p.val != null) { M.scores[roster[i].id] = p.val; n++; } else bad++; });
      if (M.status === 'not-started') M.status = 'draft'; C.closeModal(); C.render(); C.toast(`Filled ${n} marks${bad ? `, ${bad} skipped as invalid` : ''}. Saved as draft.`); C.save(); },
  });

  /* ---------- Mentees ---------- */
  C.view('mentees', T_, () => {
    const f = C.ui.filters.mt || 'cs3a'; const q = (C.ui.filters.mtq || '').toLowerCase();
    let list = mentees().filter(s => s.cls === f); if (q) list = list.filter(s => (s.name + s.roll).toLowerCase().includes(q));
    const rows = list.map(s => { const a = C.attAll(s.id); const subs = C.D.subjects.filter(x => x.cls === s.cls); const c = subs.map(x => C.cie(s.id, x.id).pct).filter(x => x != null); const last = C.D.mentorNotes.filter(n => n.student === s.id).map(n => n.date).sort().pop(); return { s, a, cie: c.length ? Math.round(c.reduce((p, q2) => p + q2, 0) / c.length) : null, last, f: C.flags(s.id) }; })
      .sort((x, y) => y.f.filter(z => z[0] !== 'grey').length - x.f.filter(z => z[0] !== 'grey').length || x.a.pct - y.a.pct);
    return `<div class="filters">${[['cs3a', 'BSc CS 3A'], ['bca1', 'BCA 1A']].map(([k, l]) => `<button class="fbtn" aria-pressed="${f === k}" data-act="mt-f" data-v="${k}">${l} (${mentees().filter(s => s.cls === k).length})</button>`).join('')}
        <label class="search">${ic('search')}<input class="inp" type="search" placeholder="Search mentees" value="${esc(C.ui.filters.mtq || '')}" data-input="mt-q" aria-label="Search mentees"></label></div>
      <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Student</th><th class="r">Attendance</th><th class="r">Internal avg</th><th>Last meeting</th><th>Needs attention</th></tr></thead><tbody>
        ${rows.map(({ s, a, cie, last, f: fl }) => `<tr class="click" data-act="go" data-to="mentee/${s.id}" tabindex="0"><td><div style="display:flex;gap:10px;align-items:center">${C.av(s.id, 'sm')}<div><b style="font-weight:600">${esc(s.name)}</b><div class="small muted">${esc(s.roll)}</div></div></div></td>
          <td class="r" style="color:${a.pct < 75 ? 'var(--red-ink)' : 'inherit'};font-weight:600">${a.pct}%</td><td class="r">${cie != null ? cie + '%' : '–'}</td><td>${last ? C.rel(last) : '<span class="soft">Never</span>'}</td>
          <td>${fl.map(x => `<span class="chip ${x[0]}" style="margin:2px">${esc(x[1])}</span>`).join('') || '<span class="chip green">On track</span>'}</td></tr>`).join('')}
      </tbody></table></div></div>`;
  });
  Object.assign(C.A, {
    'mt-f': el => { C.ui.filters.mt = el.dataset.v; C.render(); },
    'mt-q': el => { C.ui.filters.mtq = el.value; const pos = el.selectionStart; C.render(); const n = document.querySelector('[data-input="mt-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } },
    go: el => C.go(el.dataset.to),
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-act="go"]')) C.go(e.target.dataset.to); });

  C.view('mentee', ['teacher', 'leader'], (args) => {
    const D = C.D; const s = C.user(args[0]); if (!s || !s.roll) return `<div class="card">${C.empty('Student not found', '')}</div>`;
    const a = C.attAll(s.id); const notes = D.mentorNotes.filter(n => n.student === s.id).sort((x, y) => y.date.localeCompare(x.date)); const R = D.results[s.id];
    const subs = D.subjects.filter(x => x.cls === s.cls); const fl = C.flags(s.id);
    return `<p>${C.session.role === 'leader' ? '<a href="#/reports" style="text-decoration:none;font-weight:600">← Reports</a>' : '<a href="#/mentees" style="text-decoration:none;font-weight:600">← My mentees</a>'}</p>
      <div class="card"><div class="li" style="border:0;padding:0;flex-wrap:wrap">${C.av(s.id, 'lg')}<div class="grow"><h2>${esc(s.name)}</h2><div class="sub">${esc(s.roll)} · ${esc(C.cls(s.cls).name)}</div><div style="margin-top:6px">${fl.map(x => `<span class="chip ${x[0]}" style="margin:2px 4px 2px 0">${esc(x[1])}</span>`).join('') || '<span class="chip green">On track</span>'}</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-act="call" data-id="${s.id}">${ic('phone', 'width="16" height="16"')}Contact guardian</button><button class="btn ghost sm" data-act="refer-one" data-id="${s.id}">${ic('heart', 'width="16" height="16"')}Refer to counsellor</button></div></div></div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>Meeting notes</h2><span class="small muted">${C.plural(notes.length, 'meeting')}</span></div>
          <form data-form="mnote" data-sid="${s.id}" style="background:#F8FAFC;border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:14px">
            <div class="row2"><div><label class="f" style="margin-top:0">Date</label><input class="inp" type="date" name="date" value="${C.today()}" required></div><div><label class="f" style="margin-top:0">Mode</label><select class="inp" name="mode"><option>In person</option><option>Online</option><option>Phone</option><option>With parent</option></select></div></div>
            <label class="f">Shared with the student</label><textarea class="inp" name="shared" rows="2" required placeholder="What you discussed and agreed"></textarea>
            <label class="f">${ic('lock', 'width="13" height="13" style="vertical-align:-1px"')} Private note (only mentors and the HOD)</label><textarea class="inp" name="private" rows="2" placeholder="Context to remember"></textarea>
            <div class="row2"><div><label class="f">Follow up on</label><input class="inp" type="date" name="followUp"></div><div style="display:flex;align-items:flex-end"><button class="btn block">Save note</button></div></div></form>
          ${notes.length ? `<ul class="steps">${notes.map(n => `<li><b>${C.fmt(n.date, { day: 'numeric', month: 'long' })}</b> <span>· ${esc(n.mode)}</span><p style="margin:4px 0 0">${esc(n.shared)}</p>${n.private ? `<p class="small" style="margin:4px 0 0;color:var(--violet)">${ic('lock', 'width="12" height="12" style="vertical-align:-1px"')} ${esc(n.private)}</p>` : ''}${n.followUp ? `<span class="small">Follow-up: ${C.fmt(n.followUp)}</span>` : ''}</li>`).join('')}</ul>` : C.empty('No meetings yet', 'Start with a short introductory chat.')}</div>
      </div><div class="stack">
        <div class="card"><div class="card-h"><h2>Attendance</h2><b class="num" style="color:${a.pct < 75 ? 'var(--red-ink)' : 'inherit'}">${a.pct}%</b></div>${a.per.map(p => `<div class="hrow"><span class="trunc">${esc(p.subject.name)}</span>${C.pbar(p.pct, C.attCls(p.pct), 75)}<span class="num r">${Math.round(p.pct)}%</span></div>`).join('')}</div>
        <div class="card"><div class="card-h"><h2>Internal marks</h2></div><ul class="list">${subs.map(x => { const c = C.cie(s.id, x.id); return `<li class="li"><span class="grow trunc">${esc(x.name)}</span><b class="num">${c.max ? c.got + '<span class="soft" style="font-weight:500">/' + c.max + '</span>' : '<span class="soft">–</span>'}</b></li>`; }).join('')}</ul>
          ${R ? `<p class="small muted" style="margin-bottom:0">SGPA: ${R.map(r => `Sem ${r.sem} <b>${r.sgpa.toFixed(2)}</b>`).join(' · ')}</p>` : ''}</div>
        <div class="card small muted">${ic('lock', 'width="14" height="14" style="vertical-align:-2px"')} Wellbeing check-ins and counselling bookings are private to the student and counsellor and never appear here.</div>
      </div></div>`;
  });
  Object.assign(C.A, {
    call: el => { const s = C.user(el.dataset.id); C.modal('Contact guardian', `<p>Guardian of <b>${esc(s.name)}</b></p><dl class="kv"><dt>Phone</dt><dd>+91 ${esc(s.phone.slice(0, 5))} ${esc(s.phone.slice(5))}</dd><dt>Preferred</dt><dd>Call after 6 pm, Kannada or English</dd></dl><p class="small muted" style="margin-top:12px">Calls are logged as a mentoring contact. Talk to the student before calling home, unless it is urgent.</p><div class="modal-f"><button class="btn ghost" data-act="modal-close">Close</button><a class="btn" href="tel:+91${esc(s.phone)}">${ic('phone', 'width="16" height="16"')}Call</a></div>`); },
    'refer-one': el => { const s = C.user(el.dataset.id); C.modal('Refer to the counsellor', `<form data-form="refer"><input type="hidden" name="sid" value="${s.id}"><p class="small muted">${esc(C.D.counsellor.name)} will reach out to ${esc(s.name.split(' ')[0])} gently. The student is not told who referred them unless you choose to.</p><label class="f">What have you noticed?</label><textarea class="inp" name="note" rows="3" required></textarea><label class="check"><input type="checkbox" name="urgent"> This is urgent (risk of harm)</label><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn ok">Send referral</button></div></form>`); },
  });
  const baseRefer = C.F.refer;
  C.F.refer = (f, d) => { baseRefer(f, d); C.closeModal(); };
  C.F.mnote = (f, d) => {
    const s = C.user(f.dataset.sid);
    C.D.mentorNotes.push({ id: C.uid('m'), mentor: C.session.id, student: s.id, date: d.date, mode: d.mode, shared: d.shared, private: d.private, followUp: d.followUp || null });
    C.notify(s.id, `${C.nameOf(C.session.id)} added notes from your mentoring meeting.`, '#/mentor'); C.save(); C.toast('Note saved. The shared part is visible to the student.'); C.render();
  };

  /* ---------- My attendance & leave ---------- */
  C.view('my-leave', T_, () => {
    const D = C.D; const me = C.session.id; const A = D.staffAttendance[me]; const T = C.today(); const bal = D.leaveBalance[me];
    const t = C.toDate(T); const y = t.getFullYear(), m = t.getMonth(); const first = new Date(y, m, 1); const days = new Date(y, m + 1, 0).getDate(); const off = (first.getDay() + 6) % 7;
    const cells = []; for (let i = 0; i < off; i++) cells.push('<div style="background:none"></div>');
    let pres = 0, lv = 0;
    for (let d = 1; d <= days; d++) { const di = window.CampusSeed.iso(new Date(y, m, d)); const r = A[di]; const sun = new Date(y, m, d).getDay() === 0; if (r && r.status === 'present') pres++; if (r && r.status === 'leave') lv++;
      cells.push(`<div class="${r ? r.status : ''} ${di === T ? 'today' : ''}" title="${r && r.in ? `In ${C.time12(r.in)}${r.out ? ', out ' + C.time12(r.out) : ''}` : r ? r.status : sun ? 'Sunday' : ''}" style="${sun ? 'opacity:.45' : ''}">${d}</div>`); }
    const mine = D.requests.filter(r => r.by === me).sort((a, b) => b.created.localeCompare(a.created));
    const tr = A[T];
    return `<div class="grid g4">${Object.entries(bal).map(([k, v]) => `<div class="stat"><div class="k">${esc(k)}</div><div class="v">${v.total - v.used}<span style="font-size:15px;font-weight:600" class="soft"> / ${v.total}</span></div><div class="d">${v.used} used this year</div></div>`).join('')}</div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>${first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><span class="small muted">${pres} days present · ${lv} on leave</span></div>
          <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<div class="h">${x}</div>`).join('')}${cells.join('')}</div>
          <div class="legend"><span><i style="background:var(--green-50);border:1px solid #BFE3CC"></i>Present</span><span><i style="background:var(--gold-50);border:1px solid #F0D199"></i>Leave</span><span><i style="background:#EEF1F5"></i>Holiday</span></div>
          <div class="divider"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span class="small">${tr && tr.in ? `Today: in at <b style="display:inline">${C.time12(tr.in)}</b>${tr.out ? `, out at <b style="display:inline">${C.time12(tr.out)}</b>` : ''}` : 'You have not checked in today.'}</span>${tr && tr.in ? (tr.out ? '' : '<button class="btn ghost sm" data-act="checkout">Check out</button>') : '<button class="btn sm" data-act="checkin">Check in</button>'}</div></div>
        <div class="card"><div class="card-h"><h2>My leave requests</h2></div>${mine.length ? `<ul class="list">${mine.map(r => `<li class="li"><div class="grow"><b>${C.reqTitle(r)}</b><div class="sub">${C.reqDates(r)} · ${esc(r.reason)}</div></div>${C.statusChip(r.status)}</li>`).join('')}</ul>` : C.empty('No requests', '')}</div>
      </div>
      <div class="card"><h2 style="margin-bottom:4px">Apply for leave</h2><p class="small muted" style="margin-top:0">Goes to the Principal. Your classes on those days are listed so a substitute can be arranged.</p>
        <form data-form="sleave"><label class="f">Type</label><select class="inp" name="type">${Object.entries(bal).map(([k, v]) => `<option ${v.total - v.used <= 0 ? 'disabled' : ''}>${esc(k)}</option>`).join('')}</select>
          <div class="row2"><div><label class="f">From</label><input class="inp" type="date" name="from" required min="${T}" data-change="sl-dates"></div><div><label class="f">Till</label><input class="inp" type="date" name="till" required min="${T}" data-change="sl-dates"></div></div>
          <div id="slClasses" class="small muted" style="margin-top:8px"></div>
          <label class="f">Reason</label><textarea class="inp" name="reason" rows="3" required></textarea>
          <label class="f">Suggested substitute (optional)</label><select class="inp" name="sub"><option value="">Leave it to the HOD</option>${D.teachers.filter(t => t.id !== me && t.dept === C.me().dept).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select>
          <button class="btn block" style="margin-top:14px">Submit</button></form></div></div>`;
  });
  function classesBetween(tid, a, b) { const out = []; if (!a || !b || b < a) return out; for (let d = C.toDate(a); d <= C.toDate(b); d = window.CampusSeed.addDays(d, 1)) out.push(...C.teacherDay(tid, window.CampusSeed.iso(d))); return out; }
  C.A['sl-dates'] = () => { const f = document.querySelector('[data-form="sleave"]'); const a = f.from.value, b = f.till.value || f.from.value; const cl = classesBetween(C.session.id, a, b); document.getElementById('slClasses').innerHTML = a ? (cl.length ? `${ic('info', 'width="14" height="14" style="vertical-align:-2px"')} You have <b>${C.plural(cl.length, 'class', 'classes')}</b> in this period: ${[...new Set(cl.map(c => C.subject(c.subject).name + ' (' + C.cls(c.cls).short + ')'))].join(', ')}.` : 'No classes in this period.') : ''; };
  C.F.sleave = (f, d) => {
    if (d.till < d.from) { C.toast('The "till" date is before the "from" date.'); return; }
    const days = C.daysBetween(d.from, d.till) + 1; const b = C.D.leaveBalance[C.session.id][d.type]; if (b.total - b.used < days) { C.toast(`Only ${b.total - b.used} days of ${d.type} left.`); return; }
    const cl = classesBetween(C.session.id, d.from, d.till).length;
    C.D.requests.unshift({ id: C.uid('r'), type: 'staff-leave', by: C.session.id, to: 'l1', leaveType: d.type, from: d.from, till: d.till, reason: d.reason, status: 'pending', created: C.today(), notes: [], classes: cl, sub: d.sub });
    C.notify('l1', `${C.nameOf(C.session.id)} applied for ${d.type.toLowerCase()}.`, '#/approvals'); C.save(); C.toast('Leave request sent to the Principal.'); C.render();
  };

  /* ---------- Approvals (teacher and leader) ---------- */
  C.view('approvals', ['teacher', 'leader'], () => {
    const D = C.D; const me = C.session.id; const tab = C.ui.aptab || 'pending';
    const mine = D.requests.filter(r => r.to === me); const list = mine.filter(r => tab === 'pending' ? r.status === 'pending' : r.status !== 'pending').sort((a, b) => b.created.localeCompare(a.created));
    const ctx = r => {
      if (r.type === 'staff-leave') { const b = D.leaveBalance[r.by][r.leaveType]; const cl = r.classes != null ? r.classes : classesBetween(r.by, r.from, r.till).length; return `${esc(r.leaveType)}: ${b.total - b.used} of ${b.total} days left · ${cl ? `<b style="display:inline;color:var(--gold-ink)">${C.plural(cl, 'class', 'classes')} need a substitute</b>` : 'No classes affected'}${r.sub ? ` · suggests ${esc(C.nameOf(r.sub))}` : ''}`; }
      if (C.roleOf(r.by) === 'student') { const a = C.attAll(r.by); return `${esc(C.user(r.by).roll)} · attendance ${a.pct < 75 ? `<b style="display:inline;color:var(--red-ink)">${a.pct}%</b>` : a.pct + '%'}${r.type === 'attendance-fix' ? ` · marked absent by ${esc(C.nameOf((C.D.sessions.find(s => s.subject === r.subject && s.date === r.date) || {}).by || C.subject(r.subject).teacher))}` : ''}`; }
      return '';
    };
    return `<div class="filters">${[['pending', `Waiting (${mine.filter(r => r.status === 'pending').length})`], ['done', 'Decided']].map(([k, l]) => `<button class="fbtn" aria-pressed="${tab === k}" data-act="ap-tab" data-v="${k}">${l}</button>`).join('')}
        ${tab === 'pending' && list.filter(r => r.type === 'leave' && r.attachment).length > 1 ? '<button class="btn ghost sm" data-act="ap-bulk">Approve all medical leave</button>' : ''}</div>
      ${list.length ? `<div class="stack">${list.map(r => `<div class="card"><div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">${C.av(r.by)}<div style="flex:1;min-width:220px">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${esc(C.nameOf(r.by))}</b><span class="chip ${C.REQ[r.type][1]}">${C.REQ[r.type][0]}</span>${tab === 'done' ? C.statusChip(r.status) : ''}<span class="small muted">${C.rel(r.created)}</span></div>
          <div style="margin-top:6px;font-weight:600">${C.reqTitle(r) !== C.REQ[r.type][0] ? C.reqTitle(r) + ' · ' : ''}${C.reqDates(r)}</div>
          <p style="margin:4px 0 0">${esc(r.reason)}</p>${r.attachment ? `<p class="small" style="margin:6px 0 0">📎 <a href="#" data-act="ap-file">${esc(r.attachment)}</a></p>` : ''}
          <div class="small muted" style="margin-top:6px">${ctx(r)}</div>${r.notes.map(n => `<div class="small" style="margin-top:6px">“${esc(n.text)}” — ${esc(C.nameOf(n.by))}</div>`).join('')}</div>
          ${r.status === 'pending' ? `<div style="display:flex;gap:8px"><button class="btn ghost sm" data-act="ap-no" data-id="${r.id}">Decline</button><button class="btn ok sm" data-act="ap-yes" data-id="${r.id}">Approve</button></div>` : ''}</div></div>`).join('')}</div>`
      : `<div class="card">${C.empty(tab === 'pending' ? 'Nothing waiting' : 'No decisions yet', tab === 'pending' ? 'New requests will appear here and in your notifications.' : '')}</div>`}`;
  });
  function decide(r, ok, note) {
    r.status = ok ? 'approved' : 'rejected'; if (note) r.notes.push({ by: C.session.id, text: note, date: C.today() });
    if (ok && r.type === 'attendance-fix') { const s = C.D.sessions.find(x => x.subject === r.subject && x.date === r.date && x.absent.includes(r.by)); if (s) s.absent = s.absent.filter(id => id !== r.by); }
    if (ok && r.type === 'staff-leave') { const b = C.D.leaveBalance[r.by][r.leaveType]; b.used += C.daysBetween(r.from, r.till) + 1; for (let d = C.toDate(r.from); d <= C.toDate(r.till); d = window.CampusSeed.addDays(d, 1)) C.D.staffAttendance[r.by][window.CampusSeed.iso(d)] = { status: 'leave' }; }
    C.notify(r.by, `Your ${C.REQ[r.type][0].toLowerCase()} request was ${ok ? 'approved' : 'declined'}${note ? ': ' + note : '.'}`, C.roleOf(r.by) === 'student' ? (r.type === 'attendance-fix' ? '#/attendance' : '#/requests') : '#/my-leave');
    C.log(`${ok ? 'Approved' : 'Declined'} ${C.REQ[r.type][0].toLowerCase()} request from ${C.nameOf(r.by)}.`);
  }
  Object.assign(C.A, {
    'ap-tab': el => { C.ui.aptab = el.dataset.v; C.render(); },
    'ap-file': () => C.toast('Opens the attached document (demo).'),
    'ap-yes': el => { const r = C.D.requests.find(x => x.id === el.dataset.id); decide(r, true, ''); C.save(); C.toast(r.type === 'attendance-fix' ? 'Approved. The attendance has been corrected.' : 'Approved. They have been notified.'); C.render(); },
    'ap-no': el => C.modal('Decline request', `<form data-form="apno" data-id="${el.dataset.id}"><label class="f">Reason (shared with them)</label><textarea class="inp" name="note" rows="3" required placeholder="e.g. Please attach the medical certificate and apply again."></textarea><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn danger">Decline</button></div></form>`),
    'ap-bulk': () => { const L = C.D.requests.filter(r => r.to === C.session.id && r.status === 'pending' && r.type === 'leave' && r.attachment); L.forEach(r => decide(r, true, '')); C.save(); C.toast(`Approved ${L.length} requests.`); C.render(); },
  });
  C.F.apno = (f, d) => { const r = C.D.requests.find(x => x.id === f.dataset.id); decide(r, false, d.note); C.save(); C.closeModal(); C.toast('Declined. They have been told why.'); C.render(); };
})();
