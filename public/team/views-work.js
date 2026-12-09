/* Team Portal: "my work" views (today, tasks, daily update, bills, leave, debrief). */
(function () {
  'use strict';
  const { esc, ic } = C;
  const M = ['member'];
  const role = () => C.session.role;
  const me = () => C.session.id;
  const T = () => C.today();
  const dateS = d => C.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });

  /* ---------- Today (field team) ---------- */
  C.view('dashboard', null, () => C.V['dash-' + role()].render(), () => { const v = C.V['dash-' + role()]; if (v.after) v.after(); });
  C.view('dash-member', M, () => {
    const D = C.D; const u = C.me(); const site = C.site(u.site); const upd = C.updOf(u.id, T());
    const tasks = C.myTasks(u.id).sort((a, b) => a.due.localeCompare(b.due));
    const due = D.participants.filter(p => p.site === u.site).flatMap(p => [['3-month', p.f3, p.f3done, p], ['6-month', p.f6, p.f6done, p]]).filter(x => C.fuState(x[1], x[2]) === 'due' || C.fuState(x[1], x[2]) === 'overdue');
    const myBills = D.bills.filter(b => b.by === u.id && b.status !== 'paid');
    const bal = D.balances[u.id];
    const yest = D.updates.filter(x => x.by === u.id && x.date < T()).sort((a, b) => b.date.localeCompare(a.date))[0];
    const posted = C.field().filter(p => C.updOf(p.id, T())).length;
    return `<div class="hello"><div><h1>${C.greet()}, ${esc(u.name.split(' ')[0])}</h1><p>${C.fmtLong(T())} · ${esc(site.name)} site</p></div></div>
      ${upd ? `<div class="alert green">${ic('check')}<div><b>Today's update is in.</b> ${upd.sessions} sessions, ${upd.screened} screened, ${upd.referrals} referrals. <a href="#/update">Edit</a></div></div>`
        : `<div class="alert gold">${ic('edit')}<div><b>Your daily update is not in yet.</b> It takes a minute${yest ? `, or one tap if today was like ${C.rel(yest.date).toLowerCase()}` : ''}. ${posted} of ${C.field().length} colleagues have posted.
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/update">Post update</a>${yest ? '<button class="btn sm ghost" data-act="same">Same as yesterday</button>' : ''}</div></div></div>`}
      <div class="grid g4">
        <a class="stat ${tasks.some(t => t.due < T()) ? 'warn' : ''}" href="#/tasks"><div class="k">Open tasks</div><div class="v">${tasks.length}</div><div class="d">${tasks.filter(t => t.due < T()).length ? tasks.filter(t => t.due < T()).length + ' overdue' : 'None overdue'}</div></a>
        <a class="stat ${due.some(x => C.fuState(x[1], x[2]) === 'overdue') ? 'warn' : ''}" href="#/site/${u.site}"><div class="k">Follow-ups due</div><div class="v">${due.length}</div><div class="d">At ${esc(site.name)}</div></a>
        <a class="stat" href="#/leave"><div class="k">Leave left</div><div class="v">${bal['Casual leave'].total - bal['Casual leave'].used}</div><div class="d">Casual · ${C.plural(C.compBal(u.id), 'comp-off')}</div></a>
        <a class="stat" href="#/bills"><div class="k">Bills in process</div><div class="v">${C.inr(myBills.reduce((a, b) => a + b.amount, 0))}</div><div class="d">${C.plural(myBills.length, 'bill')}</div></a>
      </div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>My tasks</h2><a class="small" href="#/tasks">All tasks</a></div>
          ${tasks.length ? `<ul class="list">${tasks.slice(0, 5).map(t => taskLi(t)).join('')}</ul>` : C.empty('Nothing pending', 'Nice.')}</div>
        <div class="card"><div class="card-h"><h2>Follow-ups due at ${esc(site.name)}</h2><a class="small" href="#/site/${u.site}">Full list</a></div>
          ${due.length ? `<ul class="list">${due.sort((a, b) => a[1].localeCompare(b[1])).slice(0, 6).map(([k, d, , p]) => `<li class="li"><span class="chip ${C.fuState(d) === 'overdue' ? 'red' : 'gold'}" style="flex:none">${C.fuState(d) === 'overdue' ? 'Overdue' : 'Due'}</span><div class="grow"><b class="num">${p.id}</b><div class="sub">${k} follow-up · window opens ${dateS(d)}</div></div><button class="btn sm ghost" data-act="fu-done" data-id="${p.id}" data-k="${k[0]}">Mark done</button></li>`).join('')}</ul>` : C.empty('All follow-ups up to date', '')}
          <p class="small muted" style="margin:10px 0 0">${ic('lock', 'width="13" height="13" style="vertical-align:-2px"')} Participants are shown by study ID only.</p></div>
      </div><div class="stack">
        <div class="card"><div class="card-h"><h2>Quick add</h2></div><div class="grid g2" style="gap:8px">
          <button class="btn ghost" data-act="bill-new">${ic('upload', 'width="18" height="18"')}Bill</button><a class="btn ghost" href="#/activities">${ic('camera', 'width="18" height="18"')}Activity</a>
          <a class="btn ghost" href="#/leave">${ic('clock', 'width="18" height="18"')}Leave</a><a class="btn ghost" href="#/support">${ic('heart', 'width="18" height="18"')}Debrief</a></div></div>
        <div class="card"><div class="card-h"><h2>Team today</h2><a class="small" href="#/team">Team</a></div>
          <ul class="list">${C.field().filter(p => p.id !== u.id).slice(0, 6).map(p => { const x = C.updOf(p.id, T()); return `<li class="li">${C.av(p.id, 'sm')}<div class="grow"><b class="trunc">${esc(p.name)}</b><div class="sub">${esc(C.site(p.site).name)}${x ? ` · ${x.sessions} sessions, ${x.screened} screened` : ''}</div></div>${x ? '<span class="chip green">Posted</span>' : '<span class="chip grey">Not yet</span>'}</li>`; }).join('')}</ul></div>
        <div class="card" style="background:var(--green-50);border-color:#CDE9D7"><h2 style="margin-bottom:6px">Heavy week?</h2><p class="small" style="margin:0 0 10px">Listening to distress every day takes a toll. Group debrief this week; one-to-one supervision any time.</p><a class="btn ok sm" href="#/support">${ic('heart', 'width="16" height="16"')}Debrief & support</a></div>
      </div></div>`;
  }, () => {
    const D = C.D; const fresh = D.tasks.filter(t => t.to.includes(me()) && !t.seen.includes(me()) && t.status[me()] !== 'done');
    if (fresh.length && !document.getElementById('modal')) {
      C.modal(fresh.length === 1 ? 'New task for you' : `${fresh.length} new tasks for you`, `${fresh.map(t => `<div class="subj"><div class="subj-h"><div><b>${esc(t.title)}</b><div class="small muted">From ${esc(C.nameOf(t.by))} · due ${dateS(t.due)}</div></div>${t.priority === 'high' ? '<span class="chip red">High</span>' : ''}</div><p class="small" style="margin:0">${esc(t.desc)}</p></div>`).join('')}
        <div class="modal-f"><button class="btn" data-act="seen">Got it</button></div>`);
    }
  });
  function taskLi(t) {
    const late = t.due < T();
    return `<li class="li"><span class="chip ${t.priority === 'high' ? 'red' : t.priority === 'low' ? 'grey' : ''}" style="flex:none">${t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Normal'}</span><div class="grow"><a href="#/task/${t.id}" style="color:var(--ink);text-decoration:none"><b class="trunc">${esc(t.title)}</b></a><div class="sub" style="${late ? 'color:var(--red-ink)' : ''}">${late ? 'Overdue · ' : ''}Due ${C.rel(t.due).toLowerCase()} · from ${esc(C.nameOf(t.by))}${t.replies.length ? ' · ' + C.plural(t.replies.length, 'reply', 'replies') : ''}</div></div></li>`;
  }
  Object.assign(C.A, {
    seen: () => { C.D.tasks.forEach(t => { if (t.to.includes(me()) && !t.seen.includes(me())) t.seen.push(me()); }); C.save(); C.closeModal(); },
    'fu-done': el => { const p = C.D.participants.find(x => x.id === el.dataset.id); if (el.dataset.k === '3') p.f3done = T(); else p.f6done = T(); C.log(`Marked ${el.dataset.k}-month follow-up done for ${p.id}.`); C.save(); C.toast(`${p.id}: follow-up recorded.`); C.render(); },
  });

  /* ---------- Tasks ---------- */
  C.view('tasks', ['member', 'lead'], () => {
    const D = C.D; const f = C.ui.filters.tk || (role() === 'lead' ? 'byme' : 'mine');
    let list = D.tasks.slice();
    if (f === 'mine') list = list.filter(t => t.to.includes(me()));
    if (f === 'byme') list = list.filter(t => t.by === me());
    const open = t => role() === 'lead' || f === 'byme' ? t.to.some(p => t.status[p] !== 'done') : t.status[me()] !== 'done';
    list.sort((a, b) => (open(b) - open(a)) || a.due.localeCompare(b.due));
    return `<div class="filters">${(role() === 'lead' ? [['byme', 'Assigned by me'], ['all', 'All tasks']] : [['mine', 'For me'], ['byme', 'Assigned by me'], ['all', 'Team']]).map(([k, l]) => `<button class="fbtn" aria-pressed="${f === k}" data-act="tk-f" data-v="${k}">${l}</button>`).join('')}
      <span style="flex:1"></span><button class="btn" data-act="tk-new">${ic('plus', 'width="18" height="18"')}New task</button></div>
      <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Task</th><th>Assigned to</th><th>Due</th><th>Progress</th></tr></thead><tbody>
      ${list.map(t => { const done = t.to.filter(p => t.status[p] === 'done').length; const isOpen = open(t); return `<tr class="click" data-act="go" data-to="task/${t.id}" tabindex="0" style="${isOpen ? '' : 'opacity:.55'}"><td><b style="font-weight:600">${esc(t.title)}</b><div class="small muted">From ${esc(C.nameOf(t.by))}${t.priority === 'high' ? ' · <span style="color:var(--red-ink);font-weight:600">High priority</span>' : ''}</div></td>
        <td><div style="display:flex">${t.to.slice(0, 5).map(p => `<span style="margin-left:-6px;border:2px solid #fff;border-radius:50%">${C.av(p, 'sm')}</span>`).join('')}${t.to.length > 5 ? `<span class="small muted" style="align-self:center;margin-left:4px">+${t.to.length - 5}</span>` : ''}</div></td>
        <td style="white-space:nowrap;color:${t.due < T() && isOpen ? 'var(--red-ink)' : 'inherit'}">${dateS(t.due)}</td><td style="min-width:120px">${C.pbar(done / t.to.length * 100, done === t.to.length ? 'green' : '')}<span class="small muted">${done} of ${t.to.length} done</span></td></tr>`; }).join('')}
      </tbody></table></div></div>`;
  });
  C.view('task', ['member', 'lead'], (args) => {
    const t = C.D.tasks.find(x => x.id === args[0]); if (!t) return `<div class="card">${C.empty('Task not found', '')}</div>`;
    const mine = t.to.includes(me());
    return `<p><a href="#/tasks" style="text-decoration:none;font-weight:600">← Tasks</a></p>
      <div class="split"><div class="card"><div class="card-h"><div><h2>${esc(t.title)}</h2><div class="small muted">From ${esc(C.nameOf(t.by))} · created ${C.rel(t.created).toLowerCase()} · due ${dateS(t.due)}</div></div>${t.priority === 'high' ? '<span class="chip red">High priority</span>' : ''}</div>
        <p>${esc(t.desc)}</p>
        ${mine ? `<div style="margin:6px 0 4px">${t.status[me()] === 'done' ? `<span class="chip green">${ic('check', 'width="14" height="14"')} You marked this done</span> <button class="linkbtn small" data-act="tk-undo" data-id="${t.id}">Undo</button>` : `<button class="btn ok" data-act="tk-done" data-id="${t.id}">${ic('check', 'width="18" height="18"')}Mark as done</button>`}</div>` : ''}
        <div class="divider"></div><h3>Replies</h3>
        ${t.replies.length ? t.replies.map(rp => `<div class="reply">${C.av(rp.by, 'sm')}<div><div class="meta">${esc(C.nameOf(rp.by))} · ${C.rel(rp.date)}</div><p>${esc(rp.text)}</p>${rp.file ? `<p class="small">📎 ${esc(rp.file)}</p>` : ''}</div></div>`).join('') : '<p class="small muted">No replies yet.</p>'}
        <form data-form="tk-reply" data-id="${t.id}" style="margin-top:12px"><textarea class="inp" name="text" rows="2" required placeholder="Reply, ask a question or share progress"></textarea>
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap"><input type="file" name="file" class="small"><button class="btn">Send</button></div></form></div>
      <div class="card"><h2 style="margin-bottom:8px">Who's on it</h2><ul class="list">${t.to.map(p => `<li class="li">${C.av(p, 'sm')}<div class="grow"><b>${esc(C.nameOf(p))}</b><div class="sub">${t.seen.includes(p) ? 'Seen' : 'Not opened yet'}</div></div>${t.status[p] === 'done' ? '<span class="chip green">Done</span>' : '<span class="chip grey">Open</span>'}</li>`).join('')}</ul>
        ${t.by === me() ? `<button class="btn ghost block sm" style="margin-top:10px" data-act="tk-nudge" data-id="${t.id}">Remind those still open</button>` : ''}</div></div>`;
  });
  Object.assign(C.A, {
    'tk-f': el => { C.ui.filters.tk = el.dataset.v; C.render(); },
    go: el => C.go(el.dataset.to),
    'tk-done': el => { const t = C.D.tasks.find(x => x.id === el.dataset.id); t.status[me()] = 'done'; C.notify(t.by, `${C.nameOf(me())} completed "${t.title}".`, '#/task/' + t.id); C.log(`Completed task "${t.title}".`); C.save(); C.toast('Marked done. ' + C.first(t.by) + ' has been notified.'); C.render(); },
    'tk-undo': el => { const t = C.D.tasks.find(x => x.id === el.dataset.id); delete t.status[me()]; C.save(); C.render(); },
    'tk-nudge': el => { const t = C.D.tasks.find(x => x.id === el.dataset.id); const open = t.to.filter(p => t.status[p] !== 'done'); open.forEach(p => C.notify(p, `Reminder: "${t.title}" is due ${C.rel(t.due).toLowerCase()}.`, '#/task/' + t.id)); C.save(); C.toast(`Reminder sent to ${C.plural(open.length, 'person', 'people')} (app + WhatsApp, demo).`); },
    'tk-new': () => C.modal('New task', `<form data-form="tk-new"><label class="f">Task</label><input class="inp" name="title" required maxlength="120" placeholder="e.g. Submit attendance sheets for the school session">
      <label class="f">Details</label><textarea class="inp" name="desc" rows="3"></textarea>
      <label class="f">Assign to</label><div class="grid g2" style="gap:4px 12px;max-height:180px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px 12px">${C.D.people.filter(p => p.id !== me()).map(p => `<label class="check" style="margin:0"><input type="checkbox" name="to" value="${p.id}"> ${esc(p.name)} <span class="soft small">${esc(C.site(p.site).code)}</span></label>`).join('')}</div>
      <div class="row2"><div><label class="f">Due</label><input class="inp" type="date" name="due" required min="${T()}"></div><div><label class="f">Priority</label><select class="inp" name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option></select></div></div>
      <label class="check"><input type="checkbox" name="wa" checked> Also send a WhatsApp reminder the day before</label>
      <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Assign task</button></div></form>`),
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-act="go"]')) C.go(e.target.dataset.to); });
  Object.assign(C.F, {
    'tk-new': (f) => { const to = [...f.querySelectorAll('[name=to]:checked')].map(x => x.value); if (!to.length) { C.toast('Choose at least one person.'); return; } const d = Object.fromEntries(new FormData(f));
      const t = { id: C.uid('k'), title: d.title, by: me(), to, due: d.due, priority: d.priority, status: {}, created: T(), desc: d.desc || '', replies: [], seen: [] }; C.D.tasks.unshift(t);
      to.forEach(p => C.notify(p, `New task from ${C.nameOf(me())}: ${t.title}.`, '#/task/' + t.id)); C.log(`Assigned "${t.title}" to ${C.plural(to.length, 'person', 'people')}.`); C.save(); C.closeModal(); C.toast('Task assigned. They will see it as a pop-up when they next open the portal.'); C.go('task/' + t.id); },
    'tk-reply': (f, d) => { const t = C.D.tasks.find(x => x.id === f.dataset.id); const file = f.querySelector('[name=file]').files[0]; t.replies.push({ by: me(), date: T(), text: d.text, file: file ? file.name : '' }); if (t.by !== me()) C.notify(t.by, `${C.nameOf(me())} replied on "${t.title}".`, '#/task/' + t.id); C.save(); C.render(); },
  });

  /* ---------- Daily update ---------- */
  const FIELDS = [['screened', 'People screened'], ['sessions', 'Counselling sessions'], ['referrals', 'Referrals made'], ['followups', 'Follow-ups done']];
  C.view('update', M, () => {
    const D = C.D; const u = C.me(); const cur = C.updOf(u.id, T());
    const prev = D.updates.filter(x => x.by === u.id && x.date < T()).sort((a, b) => b.date.localeCompare(a.date));
    const v = cur || {};
    const wk = prev.filter(x => C.daysBetween(x.date, T()) <= 7);
    return `<div class="split"><div class="card"><div class="card-h"><div><h2>${cur ? 'Edit today\'s update' : 'Today\'s update'}</h2><div class="small muted">${C.fmtLong(T())} · ${esc(C.site(u.site).name)}</div></div>${prev[0] && !cur ? '<button class="btn ghost sm" data-act="same">' + ic('copy', 'width="16" height="16"') + 'Same as yesterday</button>' : ''}</div>
        <form data-form="upd"><div class="grid g2" style="gap:10px 14px">${FIELDS.map(([k, l]) => `<div><label class="f" for="u-${k}">${l}</label><div style="display:flex;gap:6px;align-items:center"><button type="button" class="btn ghost sm" data-act="step" data-k="${k}" data-d="-1" aria-label="Less">−</button><input class="inp num" style="text-align:center" id="u-${k}" name="${k}" type="number" min="0" max="99" value="${v[k] != null ? v[k] : 0}" inputmode="numeric"><button type="button" class="btn ghost sm" data-act="step" data-k="${k}" data-d="1" aria-label="More">+</button></div></div>`).join('')}</div>
          <label class="f">What did you do today?</label><textarea class="inp" name="note" rows="2" placeholder="e.g. Home visits in two villages">${esc(v.note || '')}</textarea>
          <label class="f">Anything blocking you? (optional, goes to your lead)</label><textarea class="inp" name="challenge" rows="2">${esc(v.challenge || '')}</textarea>
          <button class="btn block" style="margin-top:14px">${cur ? 'Save changes' : 'Post update'}</button></form></div>
      <div class="stack"><div class="card"><div class="card-h"><h2>Your last 7 days</h2></div>
        <div class="grid g2" style="gap:8px">${FIELDS.map(([k, l]) => `<div class="stat" style="box-shadow:none;padding:10px 12px"><div class="k">${l}</div><div class="v" style="font-size:22px">${wk.reduce((a, x) => a + x[k], 0)}</div></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h2>Recent updates</h2></div><ul class="list">${prev.slice(0, 5).map(x => `<li class="li"><div class="grow"><b>${dateS(x.date)}</b><div class="sub">${x.screened} screened · ${x.sessions} sessions · ${x.referrals} referrals · ${x.followups} follow-ups</div><div class="sub">${esc(x.note)}</div></div></li>`).join('')}</ul></div>
        <div class="card small muted">Your lead gets a short WhatsApp summary of everyone's updates at ${esc(D.digest.time)}, so nobody has to chase anyone.</div></div></div>`;
  });
  function saveUpd(d) {
    const u = C.me(); let x = C.updOf(u.id, T());
    if (!x) { x = { id: `u-${u.id}-${T()}`, by: u.id, date: T(), site: u.site }; C.D.updates.push(x); }
    FIELDS.forEach(([k]) => { x[k] = Math.max(0, +d[k] || 0); }); x.note = d.note || ''; x.challenge = d.challenge || '';
    if (x.challenge) C.notify('L1', `${u.name} flagged: ${x.challenge}`, '#/feed');
    C.save();
  }
  Object.assign(C.A, {
    step: el => { const i = document.getElementById('u-' + el.dataset.k); i.value = Math.max(0, (+i.value || 0) + +el.dataset.d); },
    same: () => { const u = C.me(); const y = C.D.updates.filter(x => x.by === u.id && x.date < T()).sort((a, b) => b.date.localeCompare(a.date))[0];
      saveUpd({ ...y, challenge: '' }); C.toast('Posted: same as ' + C.rel(y.date).toLowerCase() + '. You can still edit it.'); C.render(); },
  });
  C.F.upd = (f, d) => { saveUpd(d); C.toast('Update posted. Thank you.'); C.go('dashboard'); };

  /* ---------- Bills ---------- */
  C.view('bills', ['member', 'lead'], () => {
    const D = C.D; const lead = role() === 'lead'; const f = C.ui.filters.bl || (lead ? 'submitted' : 'all');
    let list = D.bills.filter(b => lead || b.by === me());
    if (f !== 'all') list = list.filter(b => b.status === f);
    list.sort((a, b) => b.created.localeCompare(a.created));
    const pend = D.bills.filter(b => b.status === 'submitted'); const appr = D.bills.filter(b => b.status === 'approved');
    return `<div class="alert blue">${ic('info')}<div>Bills are <b>processed up to ${C.fmt(D.processedUpTo, { day: 'numeric', month: 'long' })}</b>. Anything submitted after that is in the next batch. Reimbursements go out every other Friday.</div></div>
      ${lead ? `<div class="grid g3"><div class="stat warn"><div class="k">Waiting for approval</div><div class="v">${C.inr(pend.reduce((a, b) => a + b.amount, 0))}</div><div class="d">${C.plural(pend.length, 'bill')}</div></div><div class="stat"><div class="k">Approved, to be paid</div><div class="v">${C.inr(appr.reduce((a, b) => a + b.amount, 0))}</div><div class="d">${C.plural(appr.length, 'bill')}</div></div><div class="stat"><div class="k">Possible duplicates</div><div class="v">${D.bills.filter(b => b.dupOf && b.status === 'submitted').length}</div><div class="d">Same vendor, date and amount</div></div></div>` : ''}
      <div class="filters" style="margin-top:${lead ? 16 : 0}px">${[['all', 'All'], ['submitted', 'Waiting'], ['approved', 'Approved'], ['paid', 'Paid']].map(([k, l]) => `<button class="fbtn" aria-pressed="${f === k}" data-act="bl-f" data-v="${k}">${l}</button>`).join('')}
        <span style="flex:1"></span>${lead ? `<button class="btn ghost" data-act="bl-csv">${ic('dl', 'width="18" height="18"')}Export for accounts</button>${pend.filter(b => !b.dupOf).length ? `<button class="btn ok" data-act="bl-all">Approve ${pend.filter(b => !b.dupOf).length} (not duplicates)</button>` : ''}` : `<button class="btn" data-act="bill-new">${ic('upload', 'width="18" height="18"')}Upload a bill</button>`}</div>
      <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Bill</th>${lead ? '<th>By</th>' : ''}<th>Date</th><th>Category</th><th class="r">Amount</th><th>Status</th>${lead ? '<th></th>' : ''}</tr></thead><tbody>
        ${list.length ? list.map(b => `<tr><td><b style="font-weight:600">${esc(b.vendor)}</b><div class="small muted">📎 ${esc(b.file)}${b.dupOf ? ' · <span style="color:var(--red-ink);font-weight:600">Possible duplicate</span>' : ''}</div></td>${lead ? `<td class="small">${esc(C.nameOf(b.by))}<div class="muted">${esc(C.site(b.site).name)}</div></td>` : ''}<td style="white-space:nowrap">${dateS(b.date)}</td><td>${esc(b.category)}</td><td class="r"><b>${C.inr(b.amount)}</b></td><td>${C.chipStatus(b.status)}</td>
          ${lead ? `<td style="white-space:nowrap">${b.status === 'submitted' ? `<button class="btn sm ghost" data-act="bl-no" data-id="${b.id}">Reject</button> <button class="btn sm ok" data-act="bl-yes" data-id="${b.id}">Approve</button>` : b.status === 'approved' ? `<button class="btn sm ghost" data-act="bl-paid" data-id="${b.id}">Mark paid</button>` : ''}</td>` : ''}</tr>`).join('') : `<tr><td colspan="7">${C.empty('No bills here', '')}</td></tr>`}
      </tbody></table></div></div>`;
  });
  let pendingBill = null;
  Object.assign(C.A, {
    'bl-f': el => { C.ui.filters.bl = el.dataset.v; C.render(); },
    'bill-new': () => C.modal('Upload a bill', `<form data-form="bill-read"><p class="small muted">Take a photo or upload a PDF. The portal reads the vendor, date and amount for you; just check and submit.</p>
      <label class="f">Bill photo or PDF</label><input class="inp" type="file" name="file" accept="image/*,.pdf" capture="environment">
      <p class="small muted" style="margin-top:6px">No bill handy? Submit without a file to see a sample reading.</p>
      <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">${ic('upload', 'width="16" height="16"')} Read bill</button></div></form>`),
    'bl-yes': el => { const b = C.D.bills.find(x => x.id === el.dataset.id); b.status = 'approved'; C.notify(b.by, `Bill approved: ${b.vendor}, ${C.inr(b.amount)}.`, '#/bills'); C.log(`Approved bill ${b.vendor} ${C.inr(b.amount)}.`); C.save(); C.render(); },
    'bl-no': el => { const b = C.D.bills.find(x => x.id === el.dataset.id); b.status = 'rejected'; C.notify(b.by, `Bill not approved: ${b.vendor}, ${C.inr(b.amount)}${b.dupOf ? ' (duplicate of an earlier bill)' : ''}.`, '#/bills'); C.log(`Rejected bill ${b.vendor} ${C.inr(b.amount)}.`); C.save(); C.render(); },
    'bl-paid': el => { const b = C.D.bills.find(x => x.id === el.dataset.id); b.status = 'paid'; C.save(); C.render(); },
    'bl-all': () => { const L = C.D.bills.filter(b => b.status === 'submitted' && !b.dupOf); L.forEach(b => { b.status = 'approved'; C.notify(b.by, `Bill approved: ${b.vendor}, ${C.inr(b.amount)}.`, '#/bills'); }); const tot = L.reduce((a, b) => a + b.amount, 0);
      C.D.processedUpTo = T(); C.log(`Approved ${L.length} bills (${C.inr(tot)}). Processed up to ${T()}.`); C.save(); C.toast(`Approved ${L.length} bills (${C.inr(tot)}). Duplicates left for you to check.`); C.render(); },
    'bl-csv': () => C.download('bills-for-accounts.csv', [['Date', 'Vendor', 'Category', 'Amount', 'Submitted by', 'Site', 'Status', 'File'], ...C.D.bills.map(b => [b.date, b.vendor, b.category, b.amount, C.nameOf(b.by), C.site(b.site).name, b.status, b.file])].map(r => r.map(x => `"${x}"`).join(',')).join('\n'), 'text/csv'),
  });
  Object.assign(C.F, {
    'bill-read': (f) => {
      const file = f.querySelector('[name=file]').files[0];
      f.closest('.modal-b').innerHTML = `<div class="empty" style="padding:30px"><b>Reading your bill…</b>Finding the vendor, date and amount</div>`;
      setTimeout(() => {
        const guess = [['Sri Lakshmi Tea Stall', 650, 'Refreshments'], ['KSRTC bus', 180, 'Travel'], ['Sai Xerox & Printing', 420, 'Printing']][Math.floor(Math.random() * 3)];
        pendingBill = { file: file ? file.name : 'sample-bill.jpg' };
        if (!file) { guess[0] = 'Sri Lakshmi Tea Stall'; guess[1] = 650; guess[2] = 'Refreshments'; }
        const date = file ? T() : window.TeamSeed.iso(window.TeamSeed.addDays(C.toDate(T()), -6));
        C.modal('Check and submit', `<form data-form="bill"><div class="alert green" style="margin-top:12px">${ic('check')}<div>Read from <b>${esc(pendingBill.file)}</b>. Please check the details.</div></div>
          <label class="f">Vendor</label><input class="inp" name="vendor" value="${esc(guess[0])}" required>
          <div class="row2"><div><label class="f">Bill date</label><input class="inp" type="date" name="date" value="${date}" required data-change="bl-dup"></div><div><label class="f">Amount (₹)</label><input class="inp" type="number" name="amount" value="${guess[1]}" required min="1" data-input="bl-dup"></div></div>
          <label class="f">Category</label><select class="inp" name="category">${['Travel', 'Refreshments', 'Printing', 'Venue', 'Stationery'].map(c => `<option ${c === guess[2] ? 'selected' : ''}>${c}</option>`).join('')}</select>
          <div id="dupWarn"></div>
          <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Submit bill</button></div></form>`);
        C.A['bl-dup']();
      }, 1100);
    },
    bill: (f, d) => { const u = C.me(); const dup = findDup(d); C.D.bills.unshift({ id: C.uid('b'), by: u.id, vendor: d.vendor, date: d.date, amount: +d.amount, category: d.category, site: u.site, file: pendingBill ? pendingBill.file : 'bill.jpg', status: 'submitted', created: T(), read: true, dupOf: dup ? dup.id : undefined });
      if (dup) C.notify('L1', `Possible duplicate bill: ${d.vendor}, ${C.inr(d.amount)}.`, '#/bills'); C.save(); C.closeModal(); C.toast(dup ? 'Submitted, marked as a possible duplicate for your lead to check.' : 'Bill submitted.'); C.go('bills'); C.render(); },
  });
  function findDup(d) { return C.D.bills.find(b => b.vendor.toLowerCase() === String(d.vendor).toLowerCase() && b.date === d.date && b.amount === +d.amount); }
  C.A['bl-dup'] = () => { const f = document.querySelector('[data-form="bill"]'); if (!f) return; const dup = findDup({ vendor: f.vendor.value, date: f.date.value, amount: f.amount.value }); document.getElementById('dupWarn').innerHTML = dup ? `<div class="alert red" style="margin:12px 0 0">${ic('alert')}<div><b>This looks like a bill already submitted</b> by ${esc(C.nameOf(dup.by))} on ${C.fmt(dup.created)} (same vendor, date and amount). Submit only if it is a different bill.</div></div>` : ''; };

  /* ---------- Leave & comp-off ---------- */
  C.view('leave', M, () => {
    const D = C.D; const u = C.me(); const bal = D.balances[u.id]; const mine = D.leaves.filter(l => l.by === u.id).sort((a, b) => b.created.localeCompare(a.created)); const comps = D.compoffs.filter(c => c.by === u.id);
    return `<div class="grid g3">${Object.entries(bal).map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v.total - v.used}<span class="soft" style="font-size:15px;font-weight:600"> / ${v.total}</span></div><div class="d">${v.used} used this year</div></div>`).join('')}<div class="stat good"><div class="k">Comp-offs</div><div class="v">${C.compBal(u.id)}</div><div class="d">Earned for weekend or holiday work</div></div></div>
      <div class="split" style="margin-top:16px"><div class="stack">
        <div class="card"><div class="card-h"><h2>Apply for leave</h2></div><form data-form="lv"><label class="f">Type</label><select class="inp" name="type">${Object.keys(bal).map(k => `<option>${k}</option>`).join('')}${C.compBal(u.id) ? '<option>Comp-off</option>' : ''}</select>
          <div class="row2"><div><label class="f">From</label><input class="inp" type="date" name="from" required></div><div><label class="f">Till</label><input class="inp" type="date" name="till" required></div></div>
          <label class="f">Reason</label><textarea class="inp" name="reason" rows="2" required></textarea><label class="f">Attachment (optional)</label><input class="inp" type="file" name="doc">
          <p class="small muted">Your lead is alerted straight away. If you have tasks or follow-ups due on those days, they are listed with the request.</p><button class="btn block">Send request</button></form></div>
        <div class="card"><div class="card-h"><h2>Worked on a Sunday or holiday?</h2></div><form data-form="co"><div class="row2"><div><label class="f">Date worked</label><input class="inp" type="date" name="date" required max="${T()}"></div><div><label class="f">What for</label><input class="inp" name="reason" required placeholder="e.g. Screening camp at the santhe"></div></div><button class="btn ghost block" style="margin-top:12px">Claim a comp-off</button></form></div>
      </div><div class="card"><div class="card-h"><h2>History</h2></div><ul class="list">
        ${[...mine.map(l => ({ d: l.created, h: `<li class="li"><div class="grow"><b>${esc(l.type)} · ${l.from === l.till ? dateS(l.from) : C.fmt(l.from) + ' – ' + C.fmt(l.till)}</b><div class="sub">${esc(l.reason)}</div>${l.notes.map(n => `<div class="sub">“${esc(n.text)}” — ${esc(C.nameOf(n.by))}</div>`).join('')}</div>${C.chipStatus(l.status)}</li>` })), ...comps.map(c => ({ d: c.date, h: `<li class="li"><div class="grow"><b>Comp-off earned · ${dateS(c.date)}</b><div class="sub">${esc(c.reason)}${c.used ? ' · used' : ''}</div></div>${C.chipStatus(c.status)}</li>` }))].sort((a, b) => b.d.localeCompare(a.d)).map(x => x.h).join('') || C.empty('Nothing yet', '')}</ul></div></div>`;
  });
  Object.assign(C.F, {
    lv: (f, d) => { if (d.till < d.from) { C.toast('The "till" date is before the "from" date.'); return; } const u = C.me(); const days = C.workdays(d.from, d.till);
      if (d.type === 'Comp-off' && days > C.compBal(u.id)) { C.toast(`You have ${C.compBal(u.id)} comp-off days.`); return; }
      if (d.type !== 'Comp-off') { const b = C.D.balances[u.id][d.type]; if (b.total - b.used < days) { C.toast(`Only ${b.total - b.used} days of ${d.type.toLowerCase()} left.`); return; } }
      const file = f.querySelector('[name=doc]').files[0];
      C.D.leaves.unshift({ id: C.uid('v'), by: u.id, type: d.type, from: d.from, till: d.till, reason: d.reason, status: 'pending', created: T(), notes: [], attachment: file ? file.name : '' });
      C.notify('L1', `${u.name} applied for ${d.type.toLowerCase()} (${C.plural(days, 'day')}).`, '#/approvals'); C.save(); C.toast('Sent to your lead.'); C.render(); },
    co: (f, d) => { const u = C.me(); C.D.compoffs.push({ id: C.uid('c'), by: u.id, date: d.date, reason: d.reason, status: 'pending', used: false }); C.notify('L1', `${u.name} claimed a comp-off for ${C.fmt(d.date)}.`, '#/approvals'); C.save(); C.toast('Comp-off claim sent.'); C.render(); },
  });

  /* ---------- Debrief & support (for staff) ---------- */
  const FEEL = [[5, 'Steady'], [4, 'Okay'], [3, 'Tired'], [2, 'Stretched'], [1, 'Overwhelmed']];
  C.view('support', M, () => {
    const D = C.D; const S = D.supervision; const mine = S.checkins[me()] || []; const today = mine.find(x => x.date === T());
    return `<section class="wb-hero"><div><h1>Caring for the people who care</h1><p>Listening to distress every day takes a toll. Debriefs and supervision are part of the work, not a sign of weakness.</p><span class="lock">${ic('lock', 'width="15" height="15"')} Your check-ins are private. Your lead sees only team totals.</span></div>
      <div class="help-now"><div class="small muted">If a session left you shaken</div><b style="font-size:20px">Talk to a supervisor today</b><div class="small">Call Dr. Meera Iyer, ${esc(D.leads[0].phone)}, or the clinical supervisor on the team line. For your own crisis support: Tele-MANAS <b style="display:inline;font-size:14px">14416</b>, free and 24 hours.</div></div></section>
      <div class="grid g2"><div class="card"><div class="card-h"><h2>How are you holding up this week?</h2><span class="chip green">Private</span></div>
        <div class="moods">${FEEL.map(([v, l]) => `<button class="mood" data-act="feel" data-v="${v}" aria-pressed="${today && today.v === v}"><b style="font-size:20px">${v}</b>${l}</button>`).join('')}</div>
        ${today && today.v <= 2 ? `<div class="alert green" style="margin:14px 0 0">${ic('heart')}<div>Thank you for saying so. Consider booking a one-to-one supervision slot below, or ask your lead to lighten this week's caseload. <button class="linkbtn" data-act="ask-help">Ask for a quick call</button></div></div>` : ''}</div>
        <div class="card"><div class="card-h"><h2>Supervision & group debrief</h2></div><ul class="list">${S.slots.map(s => { const b = s.booked.includes(me()); const full = s.booked.length >= s.seats; return `<li class="li"><div class="grow"><b>${esc(s.kind)}</b><div class="sub">${dateS(s.date)}, ${esc(s.time)} · ${s.seats - s.booked.length} of ${s.seats} places left</div></div>${b ? `<button class="btn sm ghost" data-act="sv" data-id="${s.id}">Cancel</button>` : `<button class="btn sm" data-act="sv" data-id="${s.id}" ${full ? 'disabled' : ''}>${full ? 'Full' : 'Book'}</button>`}</li>`; }).join('')}</ul></div></div>
      <div class="grid g3" style="margin-top:16px">${[['After a hard session', 'Take ten minutes before the next visit. Write down what stayed with you, then close the notebook.'], ['Boundaries', 'Share your work phone number, not your personal one. Switch it off after 7 pm unless you are on call.'], ['Notice the signs', 'Poor sleep, dreading visits, feeling numb or irritable for more than two weeks: talk to your supervisor.']].map(([h, p]) => `<div class="card"><h2 style="margin-bottom:6px">${h}</h2><p class="small muted" style="margin:0">${p}</p></div>`).join('')}</div>`;
  });
  Object.assign(C.A, {
    feel: el => { const S = C.D.supervision; S.checkins[me()] = (S.checkins[me()] || []).filter(x => x.date !== T()); S.checkins[me()].push({ date: T(), v: +el.dataset.v }); C.save(); C.render(); },
    sv: el => { const s = C.D.supervision.slots.find(x => x.id === el.dataset.id); const i = s.booked.indexOf(me()); if (i >= 0) s.booked.splice(i, 1); else { s.booked.push(me()); C.toast('Booked. A calendar invite is on its way.'); } C.save(); C.render(); },
    'ask-help': () => { C.notify('L1', `${C.me().name} would like a quick call this week.`, '#/team'); C.save(); C.toast('Your lead will call you. Only the request is shared, not your check-in.'); },
  });
})();
