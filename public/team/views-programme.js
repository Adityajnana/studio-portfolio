/* Team Portal: programme views (sites, follow-ups, data checks, interviews, activities, numbers, team, data desk). */
(function () {
  'use strict';
  const { esc, ic } = C;
  const role = () => C.session.role;
  const me = () => C.session.id;
  const T = () => C.today();
  const dateS = d => C.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
  const openIssues = sid => C.D.checks[sid].issues.filter(i => i.status === 'open').length;
  function fuList(sid) {
    return C.D.participants.filter(p => p.site === sid).flatMap(p => [['3-month', '3', p.f3, p.f3done, p], ['6-month', '6', p.f6, p.f6done, p]]).map(x => ({ k: x[0], kk: x[1], due: x[2], done: x[3], p: x[4], st: C.fuState(x[2], x[3]) }));
  }

  /* ---------- Sites ---------- */
  C.view('sites', null, () => {
    const D = C.D;
    if (role() === 'member') { C.go('site/' + C.me().site); return ''; }
    return `<div class="grid g2">${D.sites.map(s => { const fu = fuList(s.id); const od = fu.filter(x => x.st === 'overdue').length; const dueN = fu.filter(x => x.st === 'due').length; const n = D.participants.filter(p => p.site === s.id).length; const iss = openIssues(s.id);
      const team = D.people.filter(p => p.site === s.id);
      return `<a class="card" href="#/site/${s.id}" style="text-decoration:none;color:var(--ink);display:block"><div class="card-h"><div><h2>${esc(s.name)}</h2><div class="small muted">${esc(s.type)} · ${s.villages} ${s.type.includes('Urban') ? 'wards' : 'villages'}</div></div><span class="chip">${s.code}</span></div>
        <div class="grid g3" style="gap:8px"><div><div class="small muted">Participants</div><b style="font-size:20px">${n}</b></div><div><div class="small muted">Follow-ups due</div><b style="font-size:20px;color:${od ? 'var(--red-ink)' : 'inherit'}">${dueN + od}</b>${od ? `<span class="small" style="color:var(--red-ink)"> (${od} late)</span>` : ''}</div><div><div class="small muted">Data issues</div><b style="font-size:20px;color:${iss ? 'var(--red-ink)' : 'var(--green-ink)'}">${iss}</b></div></div>
        <div class="divider" style="margin:12px 0"></div><div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex">${team.map(p => `<span style="margin-right:-6px;border:2px solid #fff;border-radius:50%">${C.av(p.id, 'sm')}</span>`).join('')}</div><span class="small muted">Data checked ${C.rel(D.checks[s.id].last).toLowerCase()}</span></div></a>`; }).join('')}</div>`;
  });
  C.view('site', null, (args) => {
    const D = C.D; const s = C.site(args[0]); if (!s || s.id === 'hq') return `<div class="card">${C.empty('Site not found', '')}</div>`;
    const tab = args[1] || 'followups';
    const tabs = [['followups', 'Follow-ups due'], ['checks', `Data checks${openIssues(s.id) ? ' (' + openIssues(s.id) + ')' : ''}`], ['interviews', 'Interviews'], ['contacts', 'Contacts']];
    const head = `${role() !== 'member' ? '<p><a href="#/sites" style="text-decoration:none;font-weight:600">← All sites</a></p>' : ''}
      <div class="hello" style="margin-bottom:12px"><div><h1>${esc(s.name)}</h1><p>${esc(s.type)} · ${D.people.filter(p => p.site === s.id).map(p => esc(p.name)).join(', ')}</p></div></div>
      <div class="filters">${tabs.map(([k, l]) => `<a class="fbtn" style="text-decoration:none" aria-pressed="${tab === k}" href="#/site/${s.id}/${k}">${l}</a>`).join('')}</div>`;
    if (tab === 'checks') return head + checksView(s);
    if (tab === 'interviews') return head + interviewsView(s);
    if (tab === 'contacts') return head + `<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Phone</th></tr></thead><tbody>${(D.contacts[s.id] || []).map(([n, r2, ph]) => `<tr><td><b style="font-weight:600">${esc(n)}</b></td><td>${esc(r2)}</td><td><a href="tel:${esc(ph.replace(/\s/g, ''))}">${esc(ph)}</a></td></tr>`).join('')}</tbody></table></div></div>${role() === 'data' ? '' : `<button class="btn ghost" style="margin-top:12px" data-act="ct-add" data-id="${s.id}">${ic('plus', 'width="16" height="16"')}Add contact</button>`}`;
    const f = C.ui.filters.fu || 'due';
    let list = fuList(s.id); const cnt = k => list.filter(x => k === 'due' ? x.st === 'due' || x.st === 'overdue' : x.st === k).length;
    if (f === 'due') list = list.filter(x => x.st === 'due' || x.st === 'overdue'); else list = list.filter(x => x.st === f);
    list.sort((a, b) => f === 'done' ? b.done.localeCompare(a.done) : a.due.localeCompare(b.due));
    const all = fuList(s.id).filter(x => x.due <= T()); const rate = all.length ? Math.round(all.filter(x => x.done).length / all.length * 100) : 100;
    return head + `<div class="grid g4"><div class="stat"><div class="k">Participants</div><div class="v">${D.participants.filter(p => p.site === s.id).length}</div></div><div class="stat ${cnt('due') ? 'warn' : 'good'}"><div class="k">Due now</div><div class="v">${cnt('due')}</div><div class="d">Window: ±14 days</div></div><div class="stat"><div class="k">Coming up</div><div class="v">${cnt('later')}</div></div><div class="stat ${rate < 85 ? '' : 'good'}"><div class="k">Follow-up rate</div><div class="v">${rate}%</div><div class="d">Of those due so far</div></div></div>
      <div class="filters" style="margin-top:16px">${[['due', 'Due now'], ['later', 'Coming up'], ['done', 'Done']].map(([k, l]) => `<button class="fbtn" aria-pressed="${f === k}" data-act="fu-f" data-v="${k}">${l}</button>`).join('')}<span style="flex:1"></span><button class="btn ghost sm" data-act="fu-csv" data-id="${s.id}">${ic('dl', 'width="16" height="16"')}Due list (CSV)</button></div>
      <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Study ID</th><th>Visit</th><th>Baseline</th><th>Due</th><th>Status</th>${role() === 'member' ? '<th></th>' : ''}</tr></thead><tbody>
      ${list.length ? list.slice(0, 40).map(x => `<tr><td class="num"><b>${x.p.id}</b></td><td>${x.k}</td><td>${C.fmt(x.p.baseline)}</td><td style="white-space:nowrap">${dateS(x.due)}</td><td>${x.st === 'done' ? `<span class="chip green">Done ${C.fmt(x.done)}</span>` : x.st === 'overdue' ? '<span class="chip red">Overdue</span>' : x.st === 'due' ? '<span class="chip gold">Due</span>' : `<span class="chip grey">${C.rel(x.due)}</span>`}</td>${role() === 'member' ? `<td>${x.st === 'due' || x.st === 'overdue' ? `<button class="btn sm ghost" data-act="fu-done" data-id="${x.p.id}" data-k="${x.kk}">Mark done</button>` : ''}</td>` : ''}</tr>`).join('') : `<tr><td colspan="6">${C.empty('Nothing here', '')}</td></tr>`}
      </tbody></table></div></div><p class="small muted">${ic('lock', 'width="13" height="13" style="vertical-align:-2px"')} Study IDs only. Names and phone numbers stay in the secure data system, not in this portal.</p>`;
  });
  Object.assign(C.A, {
    'fu-f': el => { C.ui.filters.fu = el.dataset.v; C.render(); },
    'fu-csv': el => C.download(`followups-due-${el.dataset.id}.csv`, [['Study ID', 'Visit', 'Baseline', 'Due', 'Status'], ...fuList(el.dataset.id).filter(x => x.st === 'due' || x.st === 'overdue').map(x => [x.p.id, x.k, x.p.baseline, x.due, x.st])].map(r => r.join(',')).join('\n'), 'text/csv'),
    'ct-add': el => C.modal('Add contact', `<form data-form="ct" data-id="${el.dataset.id}"><label class="f">Name</label><input class="inp" name="n" required><label class="f">Role</label><input class="inp" name="r" required placeholder="e.g. ASHA supervisor"><label class="f">Phone</label><input class="inp" name="ph" required inputmode="tel"><div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Add</button></div></form>`),
  });
  C.F.ct = (f, d) => { C.D.contacts[f.dataset.id].push([d.n, d.r, d.ph]); C.save(); C.closeModal(); C.render(); };

  /* ---------- Data checks ---------- */
  const SAMPLE = sid => { const s = C.site(sid); const rows = [['record_id', 'consent_date', 'baseline_date', 'age', 'phq9_total', 'gad7_total', 'fu3_date']];
    const base = C.D.participants.filter(p => p.site === sid).slice(0, 12);
    base.forEach((p, i) => { rows.push([p.id, p.baseline, p.baseline, 19 + (i * 7) % 40, (i * 5) % 22, (i * 3) % 17, p.f3done || '']); });
    rows[3][4] = '29'; rows[5][3] = ''; rows[7][1] = window.TeamSeed.iso(window.TeamSeed.addDays(C.toDate(rows[7][2]), 3)); rows.push([...rows[9]]); rows[11][5] = '24';
    return rows.map(r => r.join(',')).join('\n') + `\n# sample export for ${s.name}`; };
  function runChecks(csv) {
    const lines = csv.trim().split(/\r?\n/).filter(l => l && !l.startsWith('#')); const head = lines.shift().split(',').map(h => h.trim()); const ix = k => head.indexOf(k);
    const out = []; const seen = {}; let n = 0;
    lines.forEach(l => { const c = l.split(','); const rec = c[ix('record_id')]; n++;
      if (seen[rec]) out.push([rec, 'record_id', 'Record ID appears twice.']); seen[rec] = 1;
      const num = k => c[ix(k)] === '' || c[ix(k)] == null ? null : Number(c[ix(k)]);
      if (ix('age') >= 0 && num('age') == null) out.push([rec, 'age', 'Age is missing.']); else if (ix('age') >= 0 && num('age') < 18) out.push([rec, 'age', `Age is ${num('age')}; under-18 participants need guardian consent and assent.`]);
      if (ix('phq9_total') >= 0 && num('phq9_total') != null && (num('phq9_total') < 0 || num('phq9_total') > 27)) out.push([rec, 'phq9_total', `PHQ-9 total is ${num('phq9_total')}; it must be between 0 and 27.`]);
      if (ix('gad7_total') >= 0 && num('gad7_total') != null && (num('gad7_total') < 0 || num('gad7_total') > 21)) out.push([rec, 'gad7_total', `GAD-7 total is ${num('gad7_total')}; it must be between 0 and 21.`]);
      const cd = c[ix('consent_date')], bd = c[ix('baseline_date')], fd = c[ix('fu3_date')];
      if (cd && bd && bd < cd) out.push([rec, 'baseline_date', 'Baseline date is before the consent date.']);
      if (bd && fd) { const g = C.daysBetween(bd, fd); if (g < 76 || g > 104) out.push([rec, 'fu3_date', `3-month follow-up recorded ${g} days after baseline (window is 76–104 days).`]); }
    });
    return { rows: n, issues: out };
  }
  function checksView(s) {
    const K = C.D.checks[s.id]; const open = K.issues.filter(i => i.status === 'open');
    return `<div class="split"><div class="card"><div class="card-h"><div><h2>Issues</h2><div class="small muted">Last run ${C.rel(K.last).toLowerCase()} by ${esc(C.nameOf(K.by))} · ${K.rows} records checked</div></div>${open.length ? `<span class="chip red">${open.length} open</span>` : '<span class="chip green">All clear</span>'}</div>
        ${K.issues.length ? `<ul class="list">${K.issues.map(i => `<li class="li" style="${i.status === 'fixed' ? 'opacity:.55' : ''}"><span class="chip ${i.status === 'fixed' ? 'green' : 'red'}" style="flex:none">${i.status === 'fixed' ? 'Fixed' : 'Open'}</span><div class="grow"><b class="num">${esc(i.rec)} · <span style="font-weight:500">${esc(i.field)}</span></b><div class="sub">${esc(i.problem)}</div></div>${i.status === 'open' ? `<button class="btn sm ghost" data-act="iss-fix" data-site="${s.id}" data-id="${i.id}">Mark fixed</button>` : ''}</li>`).join('')}</ul>` : C.empty('No issues found', 'The last export passed every check.')}</div>
      <div class="stack"><div class="card"><h2 style="margin-bottom:4px">Run checks on a new export</h2><p class="small muted" style="margin-top:0">Export from your data system (REDCap, KoboToolbox, ODK or Excel) and paste or upload the CSV. Only study IDs and values are read; nothing is stored except the issue list.</p>
        <form data-form="chk" data-id="${s.id}"><input class="inp" type="file" name="file" accept=".csv,text/csv" style="margin-bottom:8px"><textarea class="inp" name="csv" rows="5" placeholder="record_id,consent_date,baseline_date,age,phq9_total,..." style="font-family:ui-monospace,monospace;font-size:12px"></textarea>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-act="chk-sample" data-id="${s.id}">Use a sample export</button><span style="flex:1"></span><button class="btn">Run checks</button></div></form></div>
        <div class="card small"><b>What gets checked</b><ul class="list small" style="margin-top:4px">${['Duplicate record IDs', 'Missing age; under-18 needs guardian consent', 'PHQ-9 (0–27) and GAD-7 (0–21) totals in range', 'Baseline not before consent', 'Follow-up inside its visit window'].map(x => `<li class="li" style="padding:6px 0">${ic('check', 'width="15" height="15" style="color:var(--green);flex:none"')}<span>${x}</span></li>`).join('')}</ul><p class="muted" style="margin:6px 0 0">Rules are set per project, with your data manager.</p></div></div></div>`;
  }
  Object.assign(C.A, {
    'iss-fix': el => { const i = C.D.checks[el.dataset.site].issues.find(x => x.id === el.dataset.id); i.status = 'fixed'; C.log(`Marked data issue fixed: ${i.rec} ${i.field}.`); C.save(); C.render(); },
    'chk-sample': el => { document.querySelector('[data-form="chk"] textarea').value = SAMPLE(el.dataset.id); },
  });
  C.F.chk = async (f, d) => {
    const file = f.querySelector('[name=file]').files[0]; const csv = file ? await file.text() : d.csv;
    if (!csv || !csv.trim()) { C.toast('Paste a CSV export or use the sample.'); return; }
    let res; try { res = runChecks(csv); } catch (e) { C.toast('Could not read that file. Is it a CSV with a header row?'); return; }
    const K = C.D.checks[f.dataset.id]; K.last = T(); K.by = me(); K.rows = res.rows;
    K.issues = [...K.issues.filter(i => i.status === 'fixed'), ...res.issues.map(([rec, field, problem]) => ({ id: C.uid('i'), rec, field, problem, status: 'open' }))];
    C.log(`Ran data checks on ${C.site(f.dataset.id).name} (${res.rows} records, ${res.issues.length} issues).`); C.save(); C.toast(`${res.rows} records checked, ${C.plural(res.issues.length, 'issue')} found.`); C.render();
  };

  /* ---------- Interviews ---------- */
  function interviewsView(s) {
    const L = C.D.interviews.filter(q => q.site === s.id).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><h2>Qualitative interviews</h2>${role() === 'member' ? `<button class="btn sm" data-act="iv-new" data-id="${s.id}">${ic('mic', 'width="16" height="16"')}Log an interview</button>` : ''}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Code</th><th>Type</th><th>With</th><th>Date</th><th>Audio</th><th>Transcript</th></tr></thead><tbody>
      ${L.length ? L.map(q => `<tr><td class="num"><b>${esc(q.code)}</b></td><td>${esc(q.type)}</td><td>${esc(q.with)}</td><td style="white-space:nowrap">${C.fmt(q.date)}<div class="small muted">${q.mins} min · ${esc(C.nameOf(q.by))}</div></td><td class="small">${esc(q.audio)}</td><td><span class="chip ${q.transcript === 'Translated' ? 'green' : q.transcript === 'Transcribed' ? '' : 'gold'}">${q.transcript}</span></td></tr>`).join('') : `<tr><td colspan="6">${C.empty('No interviews yet', '')}</td></tr>`}</tbody></table></div></div>
      <p class="small muted">Audio is compressed on upload (about 80% smaller) so it uploads on a weak village network. Consent is recorded before the interview starts.</p>`;
  }
  C.A['iv-new'] = el => C.modal('Log an interview', `<form data-form="iv" data-id="${el.dataset.id}"><div class="row2"><div><label class="f">Type</label><select class="inp" name="type"><option>In-depth interview</option><option>Focus group</option><option>Key informant interview</option></select></div><div><label class="f">With</label><input class="inp" name="with" required placeholder="e.g. Caregiver"></div></div>
    <div class="row2"><div><label class="f">Date</label><input class="inp" type="date" name="date" required value="${T()}"></div><div><label class="f">Length (minutes)</label><input class="inp" type="number" name="mins" required min="1" value="45"></div></div>
    <label class="f">Audio recording</label><input class="inp" type="file" name="audio" accept="audio/*"><label class="f">Notes or Word transcript (optional)</label><input class="inp" type="file" name="doc" accept=".doc,.docx,.txt">
    <label class="check"><input type="checkbox" name="consent" required> Consent was taken and recorded</label>
    <div class="modal-f"><button type="button" class="btn ghost" data-act="modal-close">Cancel</button><button class="btn">Save</button></div></form>`);
  C.F.iv = (f, d) => { const s = C.site(f.dataset.id); const n = C.D.interviews.filter(q => q.site === s.id).length + 1; const pre = d.type.startsWith('Focus') ? 'FGD' : d.type.startsWith('Key') ? 'KII' : 'IDI'; const a = f.querySelector('[name=audio]').files[0];
    const mb = a ? Math.max(1, Math.round(a.size / 1048576)) : Math.round(+d.mins * 1.1);
    C.D.interviews.push({ id: C.uid('q'), site: s.id, code: `${pre}-${s.code}-${String(n).padStart(2, '0')}`, type: d.type, with: d.with, date: d.date, by: me(), mins: +d.mins, audio: `Uploaded · ${mb} MB → ${Math.max(1, Math.round(mb / 5.5))} MB`, transcript: 'Pending' });
    C.save(); C.closeModal(); C.toast('Interview logged. Audio compressed and saved.'); C.render(); };

  /* ---------- Activities ---------- */
  C.view('activities', ['member', 'lead'], () => {
    const D = C.D; const sf = C.ui.filters.as || (role() === 'member' ? C.me().site : 'all');
    const L = D.activities.filter(a => sf === 'all' || a.site === sf);
    const tot = L.reduce((a, x) => a + x.participants, 0);
    return `<div class="filters"><button class="fbtn" aria-pressed="${sf === 'all'}" data-act="as-f" data-v="all">All sites</button>${D.sites.map(s => `<button class="fbtn" aria-pressed="${sf === s.id}" data-act="as-f" data-v="${s.id}">${esc(s.name)}</button>`).join('')}</div>
      <div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><div><h2>Community activities</h2><div class="small muted">${C.plural(L.length, 'activity', 'activities')} · ${tot.toLocaleString('en-IN')} people reached</div></div><div style="display:flex;gap:8px"><button class="btn ghost sm" data-act="as-csv">${ic('dl', 'width="16" height="16"')}CSV</button></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Site</th><th>Activity</th><th>Audience</th><th class="r">People</th><th>Photos</th><th>Notes</th></tr></thead><tbody>
        ${role() === 'member' ? `<tr style="background:#F8FAFC"><td colspan="7"><form data-form="act" style="display:grid;grid-template-columns:130px 1.2fr 1fr 80px 1.4fr auto;gap:8px;align-items:center;min-width:820px">
          <input class="inp" type="date" name="date" value="${T()}" required aria-label="Date"><select class="inp" name="type" aria-label="Activity">${['Awareness session', 'Gatekeeper training', 'School session', 'Caregiver support group', 'Community meeting', 'Screening camp'].map(x => `<option>${x}</option>`).join('')}</select>
          <input class="inp" name="audience" placeholder="Audience" required aria-label="Audience"><input class="inp" type="number" name="participants" placeholder="No." min="1" required aria-label="People"><input class="inp" name="notes" placeholder="One line of notes" aria-label="Notes"><button class="btn sm">Add row</button></form></td></tr>` : ''}
        ${L.map(a => `<tr><td style="white-space:nowrap">${C.fmt(a.date)}</td><td>${esc(C.site(a.site).name)}</td><td><b style="font-weight:600">${esc(a.type)}</b><div class="small muted">${esc(C.nameOf(a.by))}</div></td><td>${esc(a.audience)}</td><td class="r">${a.participants}</td>
          <td>${a.photos ? `<div style="display:flex;gap:3px">${Array.from({ length: a.photos }, (_, i) => `<span style="width:30px;height:30px;border-radius:6px;display:inline-block;background:linear-gradient(135deg,${['#E8C07D,#B86B3D', '#9CC5A1,#3E7B5C', '#F2B5A0,#C0574A', '#A7C4E0,#3F6E99'][(i + a.participants) % 4]})" title="Photo ${i + 1}"></span>`).join('')}</div>` : (a.by === me() ? `<button class="linkbtn small" data-act="as-photo" data-id="${a.id}">${ic('camera', 'width="14" height="14" style="vertical-align:-2px"')} Add</button>` : '<span class="soft small">–</span>')}</td><td class="small muted" style="max-width:260px">${esc(a.notes)}</td></tr>`).join('')}
      </tbody></table></div></div><p class="small muted">Laid out like the spreadsheet your team already keeps, so there is nothing new to learn. Photos of minors are only uploaded with consent and without faces.</p>`;
  });
  Object.assign(C.A, {
    'as-f': el => { C.ui.filters.as = el.dataset.v; C.render(); },
    'as-photo': el => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.onchange = () => { const a = C.D.activities.find(x => x.id === el.dataset.id); a.photos = Math.min(4, i.files.length || 1); C.save(); C.toast(`${C.plural(a.photos, 'photo')} added (resized for upload).`); C.render(); }; i.click(); },
    'as-csv': () => C.download('activities.csv', [['Date', 'Site', 'Activity', 'Audience', 'People', 'By', 'Notes'], ...C.D.activities.map(a => [a.date, C.site(a.site).name, a.type, a.audience, a.participants, C.nameOf(a.by), a.notes])].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'),
  });
  C.F.act = (f, d) => { const u = C.me(); C.D.activities.unshift({ id: C.uid('g'), date: d.date, site: u.site, type: d.type, audience: d.audience, participants: +d.participants, by: u.id, notes: d.notes || '', photos: 0 }); C.log(`Logged activity: ${d.type}, ${C.site(u.site).name} (${d.participants} participants).`); C.save(); C.toast('Added. Add photos from the row when you can.'); C.render(); };

  /* ---------- In numbers ---------- */
  C.monthNumbers = (ym, sid) => {
    const U = C.D.updates.filter(u => u.date.startsWith(ym) && (!sid || u.site === sid)); const A = C.D.activities.filter(a => a.date.startsWith(ym) && (!sid || a.site === sid));
    const P = C.D.participants.filter(p => p.baseline.startsWith(ym) && (!sid || p.site === sid));
    return { screened: U.reduce((a, u) => a + u.screened, 0), sessions: U.reduce((a, u) => a + u.sessions, 0), referrals: U.reduce((a, u) => a + u.referrals, 0), followups: U.reduce((a, u) => a + u.followups, 0), activities: A.length, reached: A.reduce((a, x) => a + x.participants, 0), enrolled: P.length };
  };
  C.view('numbers', null, () => {
    const D = C.D; const t = C.toDate(T()); const ym = (o) => { const d = new Date(t.getFullYear(), t.getMonth() - o, 1); return [d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })]; };
    const [cur, curL] = ym(0), [prv, prvL] = ym(1); const N = C.monthNumbers(cur), Pv = C.monthNumbers(prv);
    const dayFrac = t.getDate() / new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    const targets = { screened: 1100, sessions: 520, referrals: 90, followups: 200 };
    const K = [['screened', 'People screened'], ['sessions', 'Counselling sessions'], ['referrals', 'Referrals to care'], ['followups', 'Follow-ups completed'], ['reached', 'People reached in community'], ['activities', 'Community activities']];
    return `<div class="hello" style="margin-bottom:12px"><div><h1>${curL}</h1><p>Month to date, from daily updates and activity logs. No one typed these numbers twice.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-act="nb-csv">${ic('dl', 'width="18" height="18"')}Funder report (CSV)</button><button class="btn ghost" data-act="print">Print</button></div></div>
      <div class="grid g3">${K.map(([k, l]) => { const v = N[k], p = Pv[k]; const tg = targets[k]; return `<div class="stat"><div class="k">${l}</div><div class="v">${v.toLocaleString('en-IN')}</div><div class="d">${prvL.split(' ')[0]}: ${p.toLocaleString('en-IN')}${tg ? ` · target ${tg.toLocaleString('en-IN')}` : ''}</div>${tg ? `<div style="margin-top:8px">${C.pbar(v / tg * 100, v / tg >= dayFrac ? 'green' : 'gold', dayFrac * 100)}</div>` : ''}</div>`; }).join('')}</div>
      <div class="legend"><span><i style="background:var(--ink);opacity:.45;width:2px"></i>Where we should be today, if the month were on track</span></div>
      <div class="card pad0" style="margin-top:16px"><div class="card-h" style="padding:16px 18px 0"><h2>By site, this month</h2></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Site</th><th class="r">Screened</th><th class="r">Sessions</th><th class="r">Referrals</th><th class="r">Follow-ups</th><th class="r">Reached</th></tr></thead><tbody>
        ${D.sites.map(s => { const n = C.monthNumbers(cur, s.id); return `<tr><td><b style="font-weight:600">${esc(s.name)}</b></td><td class="r">${n.screened}</td><td class="r">${n.sessions}</td><td class="r">${n.referrals}</td><td class="r">${n.followups}</td><td class="r">${n.reached}</td></tr>`; }).join('')}
      </tbody></table></div></div>`;
  });
  Object.assign(C.A, {
    print: () => window.print(),
    'nb-csv': () => { const t = C.toDate(T()); const ym = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); const rows = [['Site', 'Screened', 'Counselling sessions', 'Referrals', 'Follow-ups', 'Activities', 'People reached']]; C.D.sites.forEach(s => { const n = C.monthNumbers(ym, s.id); rows.push([s.name, n.screened, n.sessions, n.referrals, n.followups, n.activities, n.reached]); }); const n = C.monthNumbers(ym); rows.push(['Total', n.screened, n.sessions, n.referrals, n.followups, n.activities, n.reached]); C.download(`programme-numbers-${ym}.csv`, rows.map(r => r.join(',')).join('\n'), 'text/csv'); },
  });

  /* ---------- Team ---------- */
  C.view('team', ['member', 'lead'], () => {
    const D = C.D; const lead = role() === 'lead';
    const onLeave = p => D.leaves.find(l => l.by === p.id && l.status === 'approved' && l.from <= T() && l.till >= T());
    return `<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Site</th><th>Today</th><th>This week</th>${lead ? '<th class="r">Open tasks</th><th class="r">Leave left</th><th></th>' : '<th>Phone</th>'}</tr></thead><tbody>
      ${D.people.map(p => { const u = C.updOf(p.id, T()); const lv = onLeave(p); const wk = D.updates.filter(x => x.by === p.id && C.daysBetween(x.date, T()) < 7); const bal = D.balances[p.id]['Casual leave'];
        return `<tr><td><div style="display:flex;gap:10px;align-items:center">${C.av(p.id, 'sm')}<div><b style="font-weight:600">${esc(p.name)}</b><div class="small muted">${esc(p.desig)}</div></div></div></td><td>${esc(C.site(p.site).name)}</td>
          <td>${lv ? `<span class="chip gold">On ${esc(lv.type.toLowerCase())}</span>` : p.site === 'hq' ? '<span class="chip grey">Office</span>' : u ? `<span class="chip green">Posted</span><div class="small muted">${u.sessions} sessions · ${u.screened} screened</div>` : '<span class="chip grey">No update yet</span>'}</td>
          <td class="small">${p.site === 'hq' ? '–' : `${wk.length} of 6 days posted`}</td>
          ${lead ? `<td class="r">${C.myTasks(p.id).length}</td><td class="r">${bal.total - bal.used}</td><td>${!u && !lv && p.site !== 'hq' ? `<button class="btn sm ghost" data-act="nudge" data-id="${p.id}">Nudge</button>` : ''}${lead ? ` <button class="linkbtn small" data-act="pw-reset" data-id="${p.id}">Reset password</button>` : ''}</td>` : `<td><a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${esc(p.phone)}</a></td>`}</tr>`; }).join('')}
    </tbody></table></div></div>
    ${lead ? '<p class="small muted">Accounts: 12 team members, 1 lead, 1 restricted data-entry account. Add or remove people from here on the live portal.</p>' : ''}`;
  });
  Object.assign(C.A, {
    nudge: el => { C.notify(el.dataset.id, 'Gentle reminder: please post today\'s update when you get a minute.', '#/update'); C.save(); C.toast(`Reminder sent to ${C.nameOf(el.dataset.id)} (app + WhatsApp, demo).`); },
    'pw-reset': el => C.toast(`Password reset link sent to ${C.nameOf(el.dataset.id)}'s email (demo).`),
  });

  /* ---------- Data desk (restricted account) ---------- */
  C.view('dash-data', ['data'], () => {
    const D = C.D; const tot = Object.values(D.checks).reduce((n, k) => n + k.issues.filter(i => i.status === 'open').length, 0);
    const e = D.entry.reduce((a, x) => ({ c: a.c + x.collected, e: a.e + x.entered, v: a.v + x.verified }), { c: 0, e: 0, v: 0 });
    return `<div class="alert blue">${ic('lock')}<div>This is a <b>data-entry-only</b> account. It can see sites, follow-up lists and data checks, and update entry status. It cannot see bills, leave, tasks or anyone's personal details.</div></div>
      <div class="grid g3"><div class="stat ${tot ? 'warn' : 'good'}"><div class="k">Open data issues</div><div class="v">${tot}</div><div class="d">Across ${D.sites.length} sites</div></div><div class="stat"><div class="k">Forms entered</div><div class="v">${Math.round(e.e / e.c * 100)}%</div><div class="d">${e.e} of ${e.c} collected</div></div><div class="stat"><div class="k">Double-checked</div><div class="v">${Math.round(e.v / e.e * 100)}%</div><div class="d">${e.v} verified</div></div></div>
      <div class="card pad0" style="margin-top:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Site</th><th>Last checked</th><th class="r">Records</th><th class="r">Open issues</th><th></th></tr></thead><tbody>${D.sites.map(s => `<tr><td><b style="font-weight:600">${esc(s.name)}</b></td><td>${C.rel(D.checks[s.id].last)}</td><td class="r">${D.checks[s.id].rows}</td><td class="r" style="color:${openIssues(s.id) ? 'var(--red-ink)' : 'inherit'};font-weight:600">${openIssues(s.id)}</td><td><a class="btn sm ghost" href="#/site/${s.id}/checks">Open</a></td></tr>`).join('')}</tbody></table></div></div>`;
  });
  C.view('entry', ['data', 'lead'], () => {
    const D = C.D;
    return `<div class="card pad0"><div class="card-h" style="padding:16px 18px 0"><div><h2>Data entry status</h2><div class="small muted">Paper forms collected in the field, entered into the data system, and verified by a second person</div></div></div><form data-form="entry"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Site</th><th class="r">Collected</th><th class="r">Entered</th><th class="r">Verified</th><th style="min-width:160px">Progress</th><th>Updated</th></tr></thead><tbody>
      ${D.entry.map((x, i) => `<tr><td><b style="font-weight:600">${esc(C.site(x.site).name)}</b></td>${['collected', 'entered', 'verified'].map(k => `<td class="r"><input class="mk" type="number" min="0" name="${k}-${i}" value="${x[k]}" aria-label="${k} ${esc(C.site(x.site).name)}" ${role() === 'lead' ? 'disabled' : ''}></td>`).join('')}<td>${C.pbar(x.entered / x.collected * 100, x.entered / x.collected >= .95 ? 'green' : 'gold')}<span class="small muted">${x.collected - x.entered} left to enter</span></td><td class="small">${C.rel(x.updated)}</td></tr>`).join('')}
      </tbody></table></div>${role() === 'data' ? '<div style="padding:12px 18px"><button class="btn">Save</button></div>' : ''}</form></div>`;
  });
  C.F.entry = (f, d) => { C.D.entry.forEach((x, i) => { ['collected', 'entered', 'verified'].forEach(k => { x[k] = Math.max(0, +d[`${k}-${i}`] || 0); }); x.entered = Math.min(x.entered, x.collected); x.verified = Math.min(x.verified, x.entered); x.updated = T(); }); C.log('Updated data entry status.'); C.save(); C.toast('Saved.'); C.render(); };
})();
