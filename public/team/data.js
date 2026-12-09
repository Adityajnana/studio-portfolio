/* Sample data for the Team Portal demo: a fictional mental-health NGO.
   Everything is invented. Dates are generated relative to today so the demo
   always looks current. Participants appear only as study IDs, never names. */
(function () {
  'use strict';
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function seedData() {
    const r = rng(7311);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const T = iso(today);
    const rel = n => iso(addDays(today, n));
    const pick = a => a[Math.floor(r() * a.length)];
    const work = n => { let d = addDays(today, n); while (d.getDay() === 0) d = addDays(d, n < 0 ? -1 : 1); return iso(d); };

    const org = { name: 'Manasa Mitra Trust', short: 'Manasa Mitra', programme: 'Mind Matters Community Programme', region: 'Karnataka', year: '2026–27' };

    const sites = [
      { id: 'nd', name: 'Nandipura', type: 'Rural PHC cluster', code: 'ND', target: 30, villages: 14 },
      { id: 'sp', name: 'Sompura', type: 'Rural block', code: 'SP', target: 28, villages: 11 },
      { id: 'kn', name: 'Kalyani Nagar', type: 'Urban wards', code: 'KN', target: 36, villages: 6 },
      { id: 'bh', name: 'Bettadahalli', type: 'Hill villages', code: 'BH', target: 20, villages: 9 },
      { id: 'hk', name: 'Hosakere', type: 'Peri-urban', code: 'HK', target: 26, villages: 7 },
    ];

    const people = [
      { id: 'p1', name: 'Kavya Rao', desig: 'Field Counsellor', site: 'nd', phone: '98450 11201' },
      { id: 'p2', name: 'Suresh Naik', desig: 'Community Health Worker', site: 'nd', phone: '98450 11202' },
      { id: 'p3', name: 'Fathima Banu', desig: 'Field Counsellor', site: 'sp', phone: '98450 11203' },
      { id: 'p4', name: 'Manjunath Gowda', desig: 'Community Health Worker', site: 'sp', phone: '98450 11204' },
      { id: 'p5', name: 'Shalini D\'Costa', desig: 'Field Counsellor', site: 'kn', phone: '98450 11205' },
      { id: 'p6', name: 'Arif Pasha', desig: 'Research Assistant', site: 'kn', phone: '98450 11206' },
      { id: 'p7', name: 'Lakshmi Bhat', desig: 'Field Counsellor', site: 'bh', phone: '98450 11207' },
      { id: 'p8', name: 'Ravi Kumar', desig: 'Community Health Worker', site: 'bh', phone: '98450 11208' },
      { id: 'p9', name: 'Divya Hegde', desig: 'Field Counsellor', site: 'hk', phone: '98450 11209' },
      { id: 'p10', name: 'Prakash Shetty', desig: 'Research Assistant', site: 'hk', phone: '98450 11210' },
      { id: 'p11', name: 'Neha Kulkarni', desig: 'Data Officer', site: 'hq', phone: '98450 11211' },
      { id: 'p12', name: 'Imran Sheikh', desig: 'Admin & Accounts', site: 'hq', phone: '98450 11212' },
    ];
    const leads = [{ id: 'L1', name: 'Dr. Meera Iyer', title: 'Programme Lead', phone: '98450 11200' }];
    const dataUsers = [{ id: 'd1', name: 'Data entry desk', title: 'Data-entry-only account', site: 'hq' }];

    // Daily outcome updates for the last 30 days.
    const updates = [];
    const field = people.filter(p => p.site !== 'hq');
    for (let b = 30; b >= 0; b--) {
      const d = addDays(today, -b); if (d.getDay() === 0) continue; const di = iso(d);
      field.forEach(p => {
        if (b === 0 && ['p1', 'p4', 'p8', 'p10'].includes(p.id)) return; // not posted yet today
        if (b > 0 && r() < 0.05) return; // missed a day
        const cw = p.desig.includes('Health Worker');
        updates.push({
          id: `u-${p.id}-${di}`, by: p.id, date: di, site: p.site,
          screened: cw ? 4 + Math.floor(r() * 9) : 1 + Math.floor(r() * 4),
          sessions: cw ? Math.floor(r() * 2) : 2 + Math.floor(r() * 4),
          referrals: Math.floor(r() * (cw ? 3 : 2)),
          followups: Math.floor(r() * 4),
          note: pick(['Home visits in two villages.', 'Counselling sessions at the PHC.', 'Follow-up calls and one home visit.', 'Screening camp with ASHA workers.', 'Group session for caregivers.', 'School awareness session in the morning.']),
          challenge: r() < 0.25 ? pick(['Two participants not reachable by phone.', 'Bus did not run; reached late.', 'Rain disrupted the village visit.', 'PHC room was not available.']) : '',
        });
      });
    }

    const tasks = [
      { id: 'k1', title: 'Submit November travel bills before the 5th', by: 'L1', to: ['p1', 'p2', 'p3', 'p4', 'p5', 'p7', 'p9'], due: work(2), priority: 'normal', status: {}, created: rel(-3), desc: 'Upload all travel and refreshment bills for November in the Bills section. Bills after the 5th go into next month\'s claim.', replies: [{ by: 'p3', date: rel(-2), text: 'Uploaded mine. One receipt is faded; attached a photo of the ticket instead.' }], seen: ['p3', 'p5'] },
      { id: 'k2', title: 'Complete 3-month follow-ups due this week (Nandipura)', by: 'L1', to: ['p1', 'p2'], due: work(4), priority: 'high', status: {}, created: rel(-1), desc: 'Seven participants are due for their 3-month follow-up. Please finish phone or home visits and mark them in Sites → Follow-ups.', replies: [], seen: [] },
      { id: 'k3', title: 'Upload consent forms scan for October', by: 'p11', to: ['p1', 'p3', 'p5', 'p7', 'p9'], due: rel(-1), priority: 'high', status: { p3: 'done', p5: 'done', p9: 'done' }, created: rel(-8), desc: 'Scan signed consent forms (PDF, one file per site) and attach here.', replies: [{ by: 'p5', date: rel(-3), text: 'Done.', file: 'KN-consents-Oct.pdf' }], seen: ['p1', 'p3', 'p5', 'p7', 'p9'] },
      { id: 'k4', title: 'Plan gatekeeper training with the Sompura panchayat', by: 'L1', to: ['p3', 'p4'], due: work(9), priority: 'normal', status: {}, created: rel(-2), desc: 'Fix a date with the panchayat secretary. Aim for 25–30 participants (SHG leaders, teachers, ASHAs).', replies: [], seen: ['p3'] },
      { id: 'k5', title: 'Share photos from the school session', by: 'L1', to: ['p1'], due: work(1), priority: 'normal', status: {}, created: rel(0), desc: 'Please add 3–4 photos (no faces of students without consent) to the Activities log for the funder report.', replies: [], seen: [] },
      { id: 'k6', title: 'Translate the caregiver leaflet into Kannada', by: 'L1', to: ['p7'], due: work(6), priority: 'normal', status: {}, created: rel(-5), desc: 'Draft in English is attached. Keep the language simple.', replies: [{ by: 'p7', date: rel(-1), text: 'Half done. Will share by Thursday.' }], seen: ['p7'] },
      { id: 'k7', title: 'Fix data issues flagged in the Kalyani Nagar export', by: 'p11', to: ['p6'], due: work(3), priority: 'high', status: {}, created: rel(-1), desc: 'Four issues in the latest export: one PHQ-9 out of range, one missing age, two date mismatches. See Sites → Data checks.', replies: [], seen: ['p6'] },
      { id: 'k8', title: 'Book the hall for the quarterly review meeting', by: 'L1', to: ['p12'], due: work(10), priority: 'low', status: {}, created: rel(-4), desc: 'For about 20 people, with projector and lunch.', replies: [], seen: ['p12'] },
      { id: 'k9', title: 'Send monthly numbers to the funder', by: 'L1', to: ['p11'], due: work(5), priority: 'normal', status: {}, created: rel(-2), desc: 'Use the "In numbers" page export. I will review before it goes out.', replies: [], seen: ['p11'] },
    ];

    const balances = {};
    people.forEach((p, i) => { balances[p.id] = { 'Casual leave': { total: 12, used: 2 + (i % 5) }, 'Sick leave': { total: 8, used: i % 3 } }; });
    const compoffs = [
      { id: 'c1', by: 'p1', date: rel(-10), reason: 'Sunday screening camp at Nandipura santhe (weekly market)', status: 'approved', used: false },
      { id: 'c2', by: 'p2', date: rel(-10), reason: 'Sunday screening camp at Nandipura santhe', status: 'approved', used: false },
      { id: 'c3', by: 'p7', date: rel(-3), reason: 'Village meeting on a public holiday', status: 'pending', used: false },
    ];
    const leaves = [
      { id: 'v1', by: 'p5', type: 'Casual leave', from: work(3), till: work(4), reason: 'Family function in Mysuru.', status: 'pending', created: rel(-1), notes: [] },
      { id: 'v2', by: 'p8', type: 'Sick leave', from: rel(-2), till: rel(-1), reason: 'Fever. Doctor\'s note attached.', status: 'pending', created: rel(-1), notes: [], attachment: 'doctor-note.jpg' },
      { id: 'v3', by: 'p1', type: 'Casual leave', from: rel(-24), till: rel(-24), reason: 'Personal work.', status: 'approved', created: rel(-27), notes: [{ by: 'L1', text: 'Approved.', date: rel(-26) }] },
      { id: 'v4', by: 'p9', type: 'Comp-off', from: rel(0), till: rel(0), reason: 'Using comp-off from the October camp.', status: 'approved', created: rel(-4), notes: [] },
    ];

    const cats = ['Travel', 'Refreshments', 'Printing', 'Venue', 'Stationery'];
    const vendors = { Travel: ['KSRTC bus', 'Auto fare', 'Shared jeep'], Refreshments: ['Sri Lakshmi Tea Stall', 'Annapoorna Hotel', 'Udupi Grand'], Printing: ['Sai Xerox & Printing', 'Sri Ganesh Printers'], Venue: ['Gram Panchayat Hall', 'Community Hall'], Stationery: ['Vidya Stationers', 'Book Point'] };
    const bills = [];
    for (let i = 0; i < 26; i++) {
      const cat = pick(cats); const by = pick(field).id; const d = rel(-Math.floor(r() * 40) - 1);
      const amt = cat === 'Travel' ? 40 + Math.floor(r() * 30) * 10 : cat === 'Refreshments' ? 300 + Math.floor(r() * 20) * 50 : cat === 'Venue' ? 1500 + Math.floor(r() * 4) * 500 : 150 + Math.floor(r() * 25) * 20;
      const age = Math.round((today - new Date(d)) / 864e5);
      bills.push({ id: 'b' + (i + 1), by, vendor: pick(vendors[cat]), date: d, amount: amt, category: cat, site: people.find(p => p.id === by).site, file: `bill-${i + 1}.jpg`, status: age > 25 ? 'paid' : age > 12 ? 'approved' : 'submitted', created: d, read: true });
    }
    bills.push({ id: 'b90', by: 'p1', vendor: 'Sri Lakshmi Tea Stall', date: rel(-6), amount: 650, category: 'Refreshments', site: 'nd', file: 'tea-stall.jpg', status: 'submitted', created: rel(-5), read: true });
    bills.push({ id: 'b91', by: 'p2', vendor: 'Sri Lakshmi Tea Stall', date: rel(-6), amount: 650, category: 'Refreshments', site: 'nd', file: 'IMG_2231.jpg', status: 'submitted', created: rel(-4), read: true, dupOf: 'b90' });
    const processedUpTo = rel(-13);

    // Participants (IDs only) with baseline and follow-up schedule.
    const participants = [];
    sites.forEach(s => {
      const n = 24 + Math.floor(r() * 10);
      for (let i = 0; i < n; i++) {
        const base = -Math.floor(r() * 200) - 5;
        const f3 = base + 90, f6 = base + 180;
        const p = { id: `${s.code}-${String(101 + i).padStart(4, '0')}`, site: s.id, baseline: rel(base), f3: rel(f3), f6: rel(f6), f3done: null, f6done: null };
        if (f3 < -10 && r() < 0.88) p.f3done = rel(f3 + Math.floor(r() * 10) - 3);
        if (f6 < -10 && r() < 0.85) p.f6done = rel(f6 + Math.floor(r() * 10) - 3);
        participants.push(p);
      }
    });
    // Make sure Nandipura has some due this week, so the demo has work to do.
    participants.filter(p => p.site === 'nd').slice(0, 7).forEach((p, i) => { p.baseline = rel(-90 + i - 2); p.f3 = rel(i - 2); p.f6 = rel(90 + i - 2); p.f3done = null; p.f6done = null; });

    const checks = {
      kn: { last: rel(-1), by: 'p11', rows: 212, issues: [
        { id: 'i1', rec: 'KN-0117', field: 'phq9_total', problem: 'PHQ-9 total is 31; it must be between 0 and 27.', status: 'open' },
        { id: 'i2', rec: 'KN-0124', field: 'age', problem: 'Age is missing.', status: 'open' },
        { id: 'i3', rec: 'KN-0131', field: 'baseline_date', problem: 'Baseline date is before the consent date.', status: 'open' },
        { id: 'i4', rec: 'KN-0109', field: 'fu3_date', problem: '3-month follow-up recorded 41 days after baseline (window is 76–104 days).', status: 'open' },
      ] },
      nd: { last: rel(-6), by: 'p11', rows: 188, issues: [{ id: 'i5', rec: 'ND-0112', field: 'gad7_total', problem: 'GAD-7 total is 23; it must be between 0 and 21.', status: 'fixed' }] },
      sp: { last: rel(-4), by: 'p11', rows: 167, issues: [] },
      bh: { last: rel(-12), by: 'p11', rows: 121, issues: [{ id: 'i6', rec: 'BH-0105', field: 'record_id', problem: 'Record ID appears twice.', status: 'open' }] },
      hk: { last: rel(-3), by: 'p11', rows: 149, issues: [] },
    };

    const interviews = [
      { id: 'q1', site: 'nd', code: 'IDI-ND-04', type: 'In-depth interview', with: 'Caregiver', date: rel(-9), by: 'p1', mins: 48, audio: 'Uploaded · 52 MB → 9 MB', transcript: 'Translated' },
      { id: 'q2', site: 'nd', code: 'FGD-ND-02', type: 'Focus group', with: 'ASHA workers (8)', date: rel(-5), by: 'p1', mins: 71, audio: 'Uploaded · 80 MB → 14 MB', transcript: 'Transcribed' },
      { id: 'q3', site: 'sp', code: 'IDI-SP-03', type: 'In-depth interview', with: 'Participant', date: rel(-12), by: 'p3', mins: 39, audio: 'Uploaded · 41 MB → 7 MB', transcript: 'Translated' },
      { id: 'q4', site: 'kn', code: 'KII-KN-01', type: 'Key informant interview', with: 'Medical officer', date: rel(-3), by: 'p6', mins: 32, audio: 'Uploaded · 35 MB → 6 MB', transcript: 'Pending' },
      { id: 'q5', site: 'bh', code: 'FGD-BH-01', type: 'Focus group', with: 'SHG members (10)', date: rel(-2), by: 'p7', mins: 64, audio: 'Uploaded · 70 MB → 12 MB', transcript: 'Pending' },
    ];

    const contacts = {
      nd: [['Dr. Ramesh B.', 'Medical Officer, Nandipura PHC', '08221 240115'], ['Smt. Gowramma', 'ASHA supervisor', '94481 33210'], ['Sri Basavaraj', 'Panchayat secretary', '94481 33287']],
      sp: [['Dr. Asha N.', 'Medical Officer, Sompura CHC', '08221 250310'], ['Sri Mahesh', 'Headmaster, Govt. High School', '94481 44102']],
      kn: [['Dr. Sunil Rao', 'Urban PHC, Ward 12', '0821 2412210'], ['Ms. Roopa', 'Anganwadi supervisor', '94481 55091']],
      bh: [['Dr. Pallavi', 'Medical Officer, Bettadahalli PHC', '08222 260144'], ['Sri Kencha', 'Village leader', '94481 66320']],
      hk: [['Dr. Iqbal', 'Medical Officer, Hosakere PHC', '08221 270032'], ['Smt. Lalitha', 'SHG federation lead', '94481 77015']],
    };

    const types = ['Awareness session', 'Gatekeeper training', 'School session', 'Caregiver support group', 'Community meeting', 'Screening camp'];
    const activities = [];
    for (let i = 0; i < 22; i++) {
      const s = pick(sites); const team = field.filter(p => p.site === s.id); const t = pick(types);
      activities.push({ id: 'g' + (i + 1), date: rel(-Math.floor(r() * 50) - 1), site: s.id, type: t, audience: { 'Awareness session': 'Women\'s SHG', 'Gatekeeper training': 'Teachers and ASHAs', 'School session': 'Class 9–10 students', 'Caregiver support group': 'Family caregivers', 'Community meeting': 'Panchayat members', 'Screening camp': 'Adults at the weekly market' }[t], participants: 12 + Math.floor(r() * 40), by: pick(team).id, notes: pick(['Good turnout; many questions on sleep and stress.', 'Two people asked for a follow-up visit.', 'Used the Kannada flipchart.', 'Teachers want a second session.', 'Held with the PHC team.']), photos: Math.floor(r() * 4) });
    }
    activities.sort((a, b) => b.date.localeCompare(a.date));
    activities.unshift({ id: 'g0', date: rel(-1), site: 'nd', type: 'School session', audience: 'Class 9–10 students', participants: 46, by: 'p1', notes: 'Session on exam stress and asking for help. Headmaster requested one for parents.', photos: 0 });

    const entry = sites.map(s => ({ site: s.id, collected: 120 + Math.floor(r() * 90), entered: 0, verified: 0, updated: rel(-Math.floor(r() * 6)) }));
    entry.forEach(e => { e.entered = e.collected - Math.floor(r() * 14); e.verified = e.entered - Math.floor(r() * 20); });

    const supervision = { slots: [
      { id: 'sv1', date: work(2), time: '4:00 pm', kind: 'Group debrief (online)', seats: 8, booked: ['p3', 'p5', 'p9'] },
      { id: 'sv2', date: work(5), time: '11:00 am', kind: 'One-to-one supervision', seats: 1, booked: [] },
      { id: 'sv3', date: work(7), time: '3:30 pm', kind: 'Group debrief (in person, office)', seats: 10, booked: ['p2'] },
    ], checkins: { p1: [{ date: rel(-7), v: 3 }, { date: rel(-1), v: 2 }] } };

    const notifications = [
      { id: 'n1', to: 'p1', text: 'New task from Dr. Meera Iyer: Complete 3-month follow-ups due this week.', link: '#/task/k2', date: rel(-1), read: false },
      { id: 'n2', to: 'p1', text: 'New task: Share photos from the school session.', link: '#/task/k5', date: rel(0), read: false },
      { id: 'n3', to: 'p1', text: 'Your comp-off for the Sunday screening camp was approved.', link: '#/leave', date: rel(-8), read: true },
      { id: 'n4', to: 'L1', text: '2 leave requests and 1 comp-off claim are waiting.', link: '#/approvals', date: rel(0), read: false },
      { id: 'n5', to: 'L1', text: 'Possible duplicate bill: Sri Lakshmi Tea Stall, ₹650, submitted twice.', link: '#/bills', date: rel(-4), read: false },
      { id: 'n6', to: 'd1', text: '4 data issues open in Kalyani Nagar.', link: '#/site/kn/checks', date: rel(-1), read: false },
    ];
    const audit = [
      { date: rel(-1), who: 'p11', text: 'Ran data checks on the Kalyani Nagar export (212 records, 4 issues).' },
      { date: rel(-1), who: 'L1', text: 'Approved 9 bills (₹6,480). Processed up to ' + processedUpTo + '.' },
      { date: rel(-2), who: 'p1', text: 'Logged activity: School session, Nandipura (46 participants).' },
      { date: rel(-3), who: 'L1', text: 'Assigned "Plan gatekeeper training with the Sompura panchayat".' },
      { date: rel(-4), who: 'system', text: 'Nightly backup to Google Drive completed.' },
    ];

    return { version: 1, created: T, org, sites, people, leads, dataUsers, updates, tasks, balances, compoffs, leaves, bills, processedUpTo, participants, checks, interviews, contacts, activities, entry, supervision, notifications, audit, digest: { time: '7:30 pm' } };
  }

  window.TeamSeed = { seedData, iso, addDays, DAYS };
})();
