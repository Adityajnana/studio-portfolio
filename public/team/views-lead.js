/* Team Portal: programme lead views (overview, approvals, update feed, digest, activity log). */
(function () {
  'use strict';
  const { esc, ic } = C;
  const L = ['lead'];
  const T = () => C.today();
  const dateS = d => C.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });

  C.view('dash-lead', L, () => {
    const D = C.D; const field = C.field(); const posted = field.filter(p => C.updOf(p.id, T()));
    const pendLeave = D.leaves.filter(l => l.status === 'pending').length + D.compoffs.filter(c => c.status === 'pending').length;
    const pendBills = D.bills.filter(b => b.status === 'submitted'); const dups = pendBills.filter(b => b.dupOf).length;
    const overdueTasks = D.tasks.filter(t => t.due < T() && t.to.some(p => t.status[p] !== 'done'));
    const fu = D.participants.flatMap(p => [[p.f3, p.f3done], [p.f6, p.f6done]]).map(([d, dn]) => C.fuState(d, dn));
    const issues = Object.values(D.checks).reduce((n, k) => n + k.issues.filter(i => i.status === 'open').length, 0);
    const flagged = D.updates.filter(u => u.challenge && C.daysBetween(u.date, T()) <= 2).sort((a, b) => b.date.localeCompare(a.date));
    const t = C.toDate(T()); const ym = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); const N = C.monthNumbers(ym);
    const week = []; for (let b = 6; b >= 0; b--) { const d = window.TeamSeed.iso(window.TeamSeed.addDays(t, -b)); if (C.toDate(d).getDay() === 0) continue; const U = D.updates.filter(u => u.date === d); week.push({ d, screened: U.reduce((a, u) => a + u.screened, 0), sessions: U.reduce((a, u) => a + u.sessions, 0), n: U.length }); }
    const mx = Math.max(...week.map(w => w.screened + w.sessions), 1);
    const wb = Object.values(D.supervision.checkins).map(a => a[a.length - 1]).filter(x => x && C.daysBetween(x.date, T()) <= 7);
    return `<div class="hello"><div><h1>${C.greet()}, ${esc(C.first('L1'))}</h1><p>${C.fmtLong(T())} · ${esc(D.org.programme)}</p></div><a class="btn ghost" href="#/digest">${ic('msg', 'width="18" height="18"')}Tonight's WhatsApp digest</a></div>
      <div class="grid g4">
        <a class="stat ${posted.length < field.length ? '' : 'good'}" href="#/feed"><div class="k">Updates posted today</div><div class="v">${posted.length}<span class="soft" style="font-size:15px;font-weight:600"> / ${field.length}</span></div><div class="d">${field.length - posted.length ? field.length - posted.length + ' still to come' : 'Everyone is in'}</div></a>
        <a class="stat ${pendLeave ? 'warn' : ''}" href="#/approvals"><div class="k">Leave & comp-offs</div><div class="v">${pendLeave}</div><div class="d">Waiting for you</div></a>
        <a class="stat ${pendBills.length ? 'warn' : ''}" href="#/bills"><div class="k">Bills to approve</div><div class="v">${C.inr(pendBills.reduce((a, b) => a + b.amount, 0))}</div><div class="d">${C.plural(pendBills.length, 'bill')}${dups ? ` · ${dups} possible duplicate` : ''}</div></a>
        <a class="stat ${overdueTasks.length ? 'warn' : 'good'}" href="#/tasks"><div class="k">Overdue tasks</div><div class="v">${overdueTasks.length}</div><div class="d">${D.tasks.length} tasks in all</div></a>
        <a class="stat ${fu.filter(x => x === 'overdue').length ? 'warn' : ''}" href="#/sites"><div class="k">Follow-ups due now</div><div class="v">${fu.filter(x => x === 'due' || x === 'overdue').length}</div><div class="d">${fu.filter(x => x === 'overdue').length} past their window</div></a>
        <a class="stat ${issues ? 'warn' : 'good'}" href="#/sites"><div class="k">Open data issues</div><div class="v">${issues}</div><div class="d">From automatic checks</div></a>
        <a class="stat" href="#/numbers"><div class="k">Screened this month</div><div class="v">${N.screened.toLocaleString('en-IN')}</div><div class="d">${N.referrals} referred to care</div></a>
        <a class="stat" href="#/activities"><div class="k">Reached this month</div><div class="v">${N.reached.toLocaleString('en-IN')}</div><div class="d">${C.plural(N.activities, 'community activity', 'community activities')}</div></a>
      </div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>This week</h2><span class="small muted">People screened + counselling sessions, all sites</span></div>
          <div style="display:flex;gap:10px;align-items:flex-end;height:150px;padding-top:10px">${week.map(w => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><span class="small num" style="font-weight:700">${w.screened + w.sessions}</span><div style="width:100%;max-width:46px;display:flex;flex-direction:column;border-radius:6px 6px 2px 2px;overflow:hidden"><div style="height:${w.sessions / mx * 100}px;background:var(--river-2)"></div><div style="height:${w.screened / mx * 100}px;background:#9CCFC8"></div></div><span class="small muted">${C.fmt(w.d, { weekday: 'short' })}</span></div>`).join('')}</div>
          <div class="legend"><span><i style="background:#9CCFC8"></i>Screened</span><span><i style="background:var(--river-2)"></i>Sessions</span></div></div>
        <div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><h2>Sites</h2><a class="small" href="#/sites">Open sites</a></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Site</th><th class="r">Updates today</th><th class="r">Follow-ups due</th><th class="r">Data issues</th><th class="r">Screened (month)</th></tr></thead><tbody>
          ${D.sites.map(s => { const team = field.filter(p => p.site === s.id); const f = D.participants.filter(p => p.site === s.id).flatMap(p => [C.fuState(p.f3, p.f3done), C.fuState(p.f6, p.f6done)]); const iss = D.checks[s.id].issues.filter(i => i.status === 'open').length;
            return `<tr class="click" data-act="go" data-to="site/${s.id}" tabindex="0"><td><b style="font-weight:600">${esc(s.name)}</b><div class="small muted">${esc(s.type)}</div></td><td class="r">${team.filter(p => C.updOf(p.id, T())).length}/${team.length}</td><td class="r" style="color:${f.includes('overdue') ? 'var(--red-ink)' : 'inherit'}">${f.filter(x => x === 'due' || x === 'overdue').length}</td><td class="r" style="color:${iss ? 'var(--red-ink)' : 'inherit'};font-weight:${iss ? 700 : 400}">${iss}</td><td class="r">${C.monthNumbers(ym, s.id).screened}</td></tr>`; }).join('')}
          </tbody></table></div></div>
      </div><div class="stack">
        <div class="card"><div class="card-h"><h2>Flagged by the team</h2><a class="small" href="#/feed">All updates</a></div>
          ${flagged.length ? `<ul class="list">${flagged.slice(0, 5).map(u => `<li class="li" style="align-items:flex-start">${C.av(u.by, 'sm')}<div class="grow"><b>${esc(C.nameOf(u.by))}</b><div class="sub">${esc(u.challenge)}</div><div class="sub">${esc(C.site(u.site).name)} · ${C.rel(u.date)}</div></div></li>`).join('')}</ul>` : C.empty('Nothing flagged', 'Blockers from daily updates appear here.')}</div>
        <div class="card"><div class="card-h"><h2>Team wellbeing</h2><span class="chip green">Totals only</span></div><p class="small" style="margin-top:0">${wb.length} check-ins this week · ${wb.filter(x => x.v <= 2).length} feeling stretched or overwhelmed. Group debrief: ${D.supervision.slots[0].booked.length} booked for ${dateS(D.supervision.slots[0].date)}.</p><p class="small muted" style="margin:0">Names are never shown. Consider lighter caseloads in weeks with many referrals.</p></div>
        <div class="card"><div class="card-h"><h2>Recent activity</h2><a class="small" href="#/audit">Log</a></div><ul class="list small">${D.audit.slice(0, 5).map(a => `<li class="li"><div class="grow"><span>${esc(a.text)}</span><div class="sub">${esc(C.nameOf(a.who))} · ${C.rel(a.date)}</div></div></li>`).join('')}</ul></div>
        <div class="card small muted">${ic('shield', 'width="15" height="15" style="vertical-align:-3px"')} Nightly backup to Google Drive: done at 2:00 am. Data stays in India.</div>
      </div></div>`;
  });

  /* ---------- Approvals ---------- */
  C.view('approvals', L, () => {
    const D = C.D; const tab = C.ui.aptab || 'pending';
    const leaves = D.leaves.filter(l => tab === 'pending' ? l.status === 'pending' : l.status !== 'pending').sort((a, b) => b.created.localeCompare(a.created));
    const comps = D.compoffs.filter(c => tab === 'pending' ? c.status === 'pending' : c.status !== 'pending');
    const clash = l => { const t = D.tasks.filter(k => k.to.includes(l.by) && k.status[l.by] !== 'done' && k.due >= l.from && k.due <= l.till); return t; };
    return `<div class="filters">${[['pending', 'Waiting'], ['done', 'Decided']].map(([k, l]) => `<button class="fbtn" aria-pressed="${tab === k}" data-act="ap-tab" data-v="${k}">${l}</button>`).join('')}<span style="flex:1"></span><a class="btn ghost" href="#/bills">Bills →</a></div>
      <div class="stack">${leaves.map(l => { const b = D.balances[l.by][l.type]; const days = C.workdays(l.from, l.till); const cl = clash(l); const others = D.leaves.filter(x => x !== l && x.status === 'approved' && C.site(C.user(x.by).site).id === C.user(l.by).site && x.from <= l.till && x.till >= l.from);
        return `<div class="card"><div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">${C.av(l.by)}<div style="flex:1;min-width:220px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${esc(C.nameOf(l.by))}</b><span class="chip">${esc(l.type)}</span>${tab === 'done' ? C.chipStatus(l.status) : ''}<span class="small muted">${C.rel(l.created)}</span></div>
          <div style="margin-top:6px;font-weight:600">${l.from === l.till ? dateS(l.from) : `${C.fmt(l.from)} – ${C.fmt(l.till)}`} · ${C.plural(days, 'working day')}</div><p style="margin:4px 0 0">${esc(l.reason)}</p>${l.attachment ? `<p class="small" style="margin:4px 0 0">📎 ${esc(l.attachment)}</p>` : ''}
          <div class="small muted" style="margin-top:6px">${b ? `${b.total - b.used} of ${b.total} days left` : `${C.compBal(l.by)} comp-offs available`} · ${esc(C.site(C.user(l.by).site).name)}${others.length ? ` · <b style="display:inline;color:var(--gold-ink)">${others.map(x => esc(C.first(x.by))).join(', ')} also away then</b>` : ''}${cl.length ? ` · <b style="display:inline;color:var(--gold-ink)">${C.plural(cl.length, 'task')} due during leave</b>` : ''}</div></div>
          ${l.status === 'pending' ? `<div style="display:flex;gap:8px"><button class="btn ghost sm" data-act="lv-no" data-id="${l.id}">Decline</button><button class="btn ok sm" data-act="lv-yes" data-id="${l.id}">Approve</button></div>` : ''}</div></div>`; }).join('')}
      ${comps.map(c => `<div class="card"><div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">${C.av(c.by)}<div style="flex:1;min-width:220px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${esc(C.nameOf(c.by))}</b><span class="chip green">Comp-off claim</span>${tab === 'done' ? C.chipStatus(c.status) : ''}</div><div style="margin-top:6px;font-weight:600">Worked on ${dateS(c.date)}</div><p style="margin:4px 0 0">${esc(c.reason)}</p>${C.updOf(c.by, c.date) ? `<p class="small muted" style="margin:4px 0 0">${ic('check', 'width="13" height="13" style="vertical-align:-2px;color:var(--green)"')} Daily update exists for that day</p>` : ''}</div>
        ${c.status === 'pending' ? `<div style="display:flex;gap:8px"><button class="btn ghost sm" data-act="co-no" data-id="${c.id}">Decline</button><button class="btn ok sm" data-act="co-yes" data-id="${c.id}">Approve</button></div>` : ''}</div></div>`).join('')}
      ${!leaves.length && !comps.length ? `<div class="card">${C.empty(tab === 'pending' ? 'Nothing waiting' : 'No decisions yet', '')}</div>` : ''}</div>`;
  });
  function decideLeave(l, ok, note) {
    l.status = ok ? 'approved' : 'rejected'; if (note) l.notes.push({ by: 'L1', text: note, date: T() });
    if (ok) { const days = C.workdays(l.from, l.till); if (l.type === 'Comp-off') { C.D.compoffs.filter(c => c.by === l.by && c.status === 'approved' && !c.used).slice(0, days).forEach(c => { c.used = true; }); } else C.D.balances[l.by][l.type].used += days; }
    C.notify(l.by, `Your ${l.type.toLowerCase()} for ${C.fmt(l.from)} was ${ok ? 'approved' : 'declined'}${note ? ': ' + note : '.'}`, '#/leave'); C.log(`${ok ? 'Approved' : 'Declined'} ${l.type.toLowerCase()} for ${C.nameOf(l.by)}.`);
  }
  Object.assign(C.A, {
    'ap-tab': el => { C.ui.aptab = el.dataset.v; C.render(); },
    'lv-yes': el => { decideLeave(C.D.leaves.find(x => x.id === el.dataset.id), true, ''); C.save(); C.toast('Approved. Balance updated and they have been told.'); C.render(); },
    'lv-no': el => C.modal('Decline leave', `<form data-form="lvno" data-id="${el.dataset.id}"><label class="f">Reason (shared with them)</label><textarea class="inp" name="note" rows="3" required placeholder="e.g. Two follow-up camps that week; can we move it to the following Monday?"></textarea><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn danger">Decline</button></div></form>`),
    'co-yes': el => { const c = C.D.compoffs.find(x => x.id === el.dataset.id); c.status = 'approved'; C.notify(c.by, `Comp-off approved for ${C.fmt(c.date)}.`, '#/leave'); C.save(); C.render(); },
    'co-no': el => { const c = C.D.compoffs.find(x => x.id === el.dataset.id); c.status = 'rejected'; C.notify(c.by, `Comp-off claim for ${C.fmt(c.date)} was not approved.`, '#/leave'); C.save(); C.render(); },
  });
  C.F.lvno = (f, d) => { decideLeave(C.D.leaves.find(x => x.id === f.dataset.id), false, d.note); C.save(); C.closeModal(); C.render(); };

  /* ---------- Daily update feed ---------- */
  C.view('feed', L, () => {
    const D = C.D; const day = C.ui.feedDay || T(); const U = D.updates.filter(u => u.date === day);
    const missing = C.field().filter(p => !U.some(u => u.by === p.id));
    const days = []; for (let b = 0; b < 6; b++) { let d = window.TeamSeed.iso(window.TeamSeed.addDays(C.toDate(T()), -b)); if (C.toDate(d).getDay() !== 0) days.push(d); }
    return `<div class="filters">${days.map(d => `<button class="fbtn" aria-pressed="${d === day}" data-act="fd-d" data-v="${d}">${d === T() ? 'Today' : C.fmt(d, { weekday: 'short', day: 'numeric' })}</button>`).join('')}</div>
      <div class="grid g4">${[['screened', 'Screened'], ['sessions', 'Sessions'], ['referrals', 'Referrals'], ['followups', 'Follow-ups']].map(([k, l]) => `<div class="stat"><div class="k">${l}</div><div class="v">${U.reduce((a, u) => a + u[k], 0)}</div></div>`).join('')}</div>
      ${missing.length ? `<div class="alert gold" style="margin-top:16px">${ic('clock')}<div><b>${C.plural(missing.length, 'update')} not in yet:</b> ${missing.map(p => esc(p.name)).join(', ')}. ${day === T() ? '<button class="linkbtn" data-act="nudge-all">Nudge them all</button>' : ''}</div></div>` : ''}
      <div class="card pad0" style="margin-top:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Team member</th><th>Site</th><th class="r">Screened</th><th class="r">Sessions</th><th class="r">Referrals</th><th class="r">Follow-ups</th><th>Notes</th></tr></thead><tbody>
        ${U.map(u => `<tr><td><div style="display:flex;gap:8px;align-items:center">${C.av(u.by, 'sm')}<b style="font-weight:600">${esc(C.nameOf(u.by))}</b></div></td><td>${esc(C.site(u.site).name)}</td><td class="r">${u.screened}</td><td class="r">${u.sessions}</td><td class="r">${u.referrals}</td><td class="r">${u.followups}</td><td class="small" style="max-width:280px">${esc(u.note)}${u.challenge ? `<div style="color:var(--red-ink)">⚑ ${esc(u.challenge)}</div>` : ''}</td></tr>`).join('') || `<tr><td colspan="7">${C.empty('No updates for this day', '')}</td></tr>`}
      </tbody></table></div></div>`;
  });
  Object.assign(C.A, {
    'fd-d': el => { C.ui.feedDay = el.dataset.v; C.render(); },
    'nudge-all': () => { const m = C.field().filter(p => !C.updOf(p.id, T())); m.forEach(p => C.notify(p.id, 'Gentle reminder: please post today\'s update.', '#/update')); C.save(); C.toast(`Reminder sent to ${C.plural(m.length, 'person', 'people')}.`); },
  });

  /* ---------- WhatsApp digest ---------- */
  C.view('digest', L, () => {
    const D = C.D; const U = D.updates.filter(u => u.date === T()); const f = C.field(); const missing = f.filter(p => !U.some(u => u.by === p.id));
    const sum = k => U.reduce((a, u) => a + u[k], 0); const iss = Object.values(D.checks).reduce((n, k) => n + k.issues.filter(i => i.status === 'open').length, 0);
    const pend = D.leaves.filter(l => l.status === 'pending').length + D.compoffs.filter(c => c.status === 'pending').length; const pb = D.bills.filter(b => b.status === 'submitted');
    const flagged = U.filter(u => u.challenge);
    const text = `*${D.org.short} · daily digest · ${C.fmt(T(), { weekday: 'short', day: 'numeric', month: 'short' })}*

✅ Updates: ${U.length}/${f.length} posted${missing.length ? ` (waiting: ${missing.map(p => p.name.split(' ')[0]).join(', ')})` : ''}
🧑‍⚕️ Today: ${sum('screened')} screened · ${sum('sessions')} sessions · ${sum('referrals')} referrals · ${sum('followups')} follow-ups
${flagged.length ? `⚑ Flagged: ${flagged.map(u => `${C.first(u.by)}: ${u.challenge}`).join(' | ')}\n` : ''}📋 Waiting for you: ${pend} leave/comp-off · ${pb.length} bills (${C.inr(pb.reduce((a, b) => a + b.amount, 0))})
🔎 Data issues open: ${iss}
📅 Tomorrow: ${D.tasks.filter(t => t.due === window.TeamSeed.iso(window.TeamSeed.addDays(C.toDate(T()), 1))).map(t => t.title).join('; ') || 'no task deadlines'}

Open the portal for details.`;
    return `<div class="alert blue">${ic('info')}<div><b>Leads don't need another app to check.</b> One message at a fixed time sums up the day, so nobody has to chase anybody on WhatsApp groups.</div></div>
      <div class="grid g2"><div class="card"><div class="card-h"><h2>Tonight's digest</h2><span class="chip green">WhatsApp · email</span></div><div class="digest" id="dg1">${esc(text)}</div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn ghost sm" data-act="copy" data-id="dg1">Copy text</button><button class="btn sm ok" data-act="dg-test">Send a test to my WhatsApp</button></div></div>
      <div class="card"><h2 style="margin-bottom:8px">Settings</h2><form data-form="dg"><label class="f">Send at</label><select class="inp" name="t">${['6:30 pm', '7:30 pm', '9:00 pm'].map(x => `<option ${x === D.digest.time ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <label class="f">Who gets it</label><label class="check"><input type="checkbox" checked> Programme lead</label><label class="check"><input type="checkbox"> Principal investigator / director</label><label class="check"><input type="checkbox"> Site supervisors (their own site only)</label>
        <label class="f">Also send to each team member</label><label class="check"><input type="checkbox" checked> A 7 pm reminder if their update is not in</label><button class="btn" style="margin-top:12px">Save</button></form></div></div>`;
  });
  Object.assign(C.A, {
    copy: el => { const t = document.getElementById(el.dataset.id).textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => C.toast('Copied.'), () => C.toast('Select the text and copy it.')); },
    'dg-test': () => C.toast('Test digest sent to your WhatsApp (demo).'),
  });
  C.F.dg = (f, d) => { C.D.digest.time = d.t; C.save(); C.toast(`Saved. The digest goes out every day at ${d.t}.`); };

  /* ---------- Activity log ---------- */
  C.view('audit', L, () => `<div class="card"><div class="card-h"><h2>Activity log</h2><span class="small muted">Who did what, when. Kept for 3 years.</span></div><ul class="list">${C.D.audit.slice(0, 60).map(a => `<li class="li">${a.who === 'system' ? '<span class="avatar sm" style="background:#8796A8">⚙</span>' : C.av(a.who, 'sm')}<div class="grow"><span>${esc(a.text)}</span><div class="sub">${esc(C.nameOf(a.who))} · ${C.rel(a.date)}</div></div></li>`).join('')}</ul></div>`);
})();
