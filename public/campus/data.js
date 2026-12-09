/* Sample data for the Campus Portal demo.
   Everything here is fictional. Dates are generated relative to today so the
   demo always looks current. In a live deployment this file is replaced by
   API calls to the server (see README). */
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
    const r = rng(20261209);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const T = iso(today);
    const rel = n => iso(addDays(today, n));
    const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }); };
    const nextWeekday = n => { let d = addDays(today, n); while (d.getDay() === 0) d = addDays(d, 1); return iso(d); };

    const college = {
      name: 'Kaveri Valley College', full: 'Kaveri Valley College of Arts, Science & Commerce',
      city: 'Mysuru', year: '2026–27', term: 'Odd semester', short: 'KVC',
    };

    const depts = [
      { id: 'cs', name: 'Computer Science', students: 412, att: 0, below: 0, marks: 0 },
      { id: 'com', name: 'Commerce', students: 538, att: 84, below: 37, marks: 72 },
      { id: 'sci', name: 'Physical Sciences', students: 296, att: 81, below: 29, marks: 64 },
      { id: 'bio', name: 'Life Sciences', students: 248, att: 86, below: 14, marks: 80 },
      { id: 'arts', name: 'Languages & Humanities', students: 331, att: 78, below: 41, marks: 55 },
    ];

    const teachers = [
      { id: 't1', name: 'Dr. Lakshmi Narayan', desig: 'Associate Professor', dept: 'cs', cabin: 'CS Block, Cabin 3', hours: 'Tue & Thu, 2–4 pm', email: 'lakshmi.n@kvc.example' },
      { id: 't2', name: 'Prof. Arjun Menon', desig: 'Assistant Professor', dept: 'cs', cabin: 'CS Block, Cabin 5', hours: 'Mon & Wed, 3–4 pm', email: 'arjun.m@kvc.example' },
      { id: 't3', name: 'Dr. Meenakshi Iyer', desig: 'Associate Professor', dept: 'sci', cabin: 'Maths Dept, Room 3', hours: 'Fri, 2–4 pm', email: 'meenakshi.i@kvc.example' },
      { id: 't4', name: 'Prof. Kiran Patil', desig: 'Assistant Professor', dept: 'sci', cabin: 'Electronics Lab office', hours: 'Wed, 2–3 pm', email: 'kiran.p@kvc.example' },
      { id: 't5', name: "Ms. Rebecca D'Souza", desig: 'Assistant Professor', dept: 'arts', cabin: 'Languages Dept', hours: 'Thu, 11 am–12 pm', email: 'rebecca.d@kvc.example' },
      { id: 't6', name: 'Dr. Mohammed Arif', desig: 'Associate Professor', dept: 'bio', cabin: 'Life Sciences Block', hours: 'Mon, 2–3 pm', email: 'arif.m@kvc.example' },
      { id: 't7', name: 'Prof. Divya Shenoy', desig: 'Assistant Professor', dept: 'com', cabin: 'Commerce Block', hours: 'Tue, 3–4 pm', email: 'divya.s@kvc.example' },
      { id: 't8', name: 'Dr. Ravi Kulkarni', desig: 'Professor', dept: 'com', cabin: 'Commerce Block', hours: 'Fri, 11 am–12 pm', email: 'ravi.k@kvc.example' },
    ];
    const leaders = [
      { id: 'l1', name: 'Dr. Prakash Hegde', title: 'Principal', email: 'principal@kvc.example' },
      { id: 'l2', name: 'Dr. Farah Siddiqui', title: 'Head, Computer Science', email: 'hod.cs@kvc.example' },
    ];
    const counsellor = { name: 'Ms. Neha Kulkarni', title: 'Student Counsellor', room: 'Wellbeing Centre, Library Block (ground floor)', hours: 'Mon–Sat, 10 am–4:30 pm', ext: 'Ext. 214' };

    const classes = [
      { id: 'cs3a', name: 'BSc Computer Science · Sem 3 · A', short: 'BSc CS 3A', dept: 'cs', advisor: 't2' },
      { id: 'bca1', name: 'BCA · Sem 1 · A', short: 'BCA 1A', dept: 'cs', advisor: 't1' },
    ];

    const subjects = [
      { id: 'CS301', name: 'Data Structures', cls: 'cs3a', teacher: 't1', credits: 4, room: 'Room 204' },
      { id: 'CS302', name: 'Database Management Systems', cls: 'cs3a', teacher: 't2', credits: 4, room: 'Room 206' },
      { id: 'MA301', name: 'Discrete Mathematics', cls: 'cs3a', teacher: 't3', credits: 4, room: 'Room 110' },
      { id: 'EL301', name: 'Digital Electronics', cls: 'cs3a', teacher: 't4', credits: 3, room: 'Electronics Lab' },
      { id: 'EN301', name: 'Communication Skills', cls: 'cs3a', teacher: 't5', credits: 2, room: 'Room 112' },
      { id: 'ES301', name: 'Environmental Studies', cls: 'cs3a', teacher: 't6', credits: 2, room: 'Seminar Hall' },
      { id: 'CA101', name: 'Programming in C', cls: 'bca1', teacher: 't1', credits: 4, room: 'Room 201' },
    ];

    const periods = [
      { n: 1, start: '09:00', end: '09:50' }, { n: 2, start: '09:55', end: '10:45' },
      { n: 3, start: '11:05', end: '11:55' }, { n: 4, start: '12:00', end: '12:50' },
      { n: 5, start: '14:00', end: '14:50' }, { n: 6, start: '14:55', end: '15:45' },
    ];
    const timetable = {
      cs3a: {
        Mon: ['CS301', 'MA301', 'EN301', 'CS302', 'EL301', 'ES301'],
        Tue: ['CS302', 'CS301', 'MA301', 'EL301', 'CS302', 'CS302'],
        Wed: ['MA301', 'EL301', 'CS301', 'EN301', 'CS301', 'CS301'],
        Thu: ['EL301', 'CS302', 'MA301', 'CS301', 'ES301', null],
        Fri: ['CS301', 'EN301', 'CS302', 'MA301', 'EL301', null],
        Sat: ['MA301', 'CS302', 'EL301', null, null, null],
      },
      bca1: {
        Mon: [null, null, null, 'CA101', null, null],
        Tue: [null, null, null, null, 'CA101', null],
        Wed: [null, null, null, null, null, null],
        Thu: [null, 'CA101', null, null, null, null],
        Fri: [null, null, 'CA101', null, null, null],
        Sat: ['CA101', null, null, null, null, null],
      },
    };
    const labs = { cs3a: { Tue: [4, 5], Wed: [4, 5] } }; // period indexes that are labs

    const first = ['Aarav', 'Diya', 'Rohan', 'Sneha', 'Vikram', 'Meghana', 'Karthik', 'Pooja', 'Rahul', 'Nisha', 'Siddharth', 'Kavya', 'Imran', 'Ananya', 'Harsha', 'Shreya', 'Varun', 'Bhavana', 'Nikhil', 'Ayesha', 'Tejas', 'Ritu', 'Manoj', 'Sahana', 'Abhishek', 'Lavanya', 'Fahad', 'Divya', 'Pranav', 'Keerthi', 'Joel', 'Spoorthi', 'Chetan', 'Nandini', 'Yash', 'Zoya',
      'Arjun', 'Bindu', 'Gautam', 'Hema', 'Irfan', 'Jyothi', 'Kunal', 'Leela', 'Mohit', 'Nayana', 'Omkar', 'Priya', 'Qasim', 'Rashmi', 'Sameer', 'Tanvi', 'Uday', 'Vidya', 'Wasim', 'Yamini', 'Zubin', 'Anil', 'Deepa', 'Ganesh'];
    const last = ['Rao', 'Shetty', 'Gowda', 'Hegde', 'Nair', 'Reddy', 'Kulkarni', 'Bhat', 'Pai', 'Iyer', 'Khan', 'Joshi', 'Patil', 'Menon', 'Naik', 'Prasad', 'Kamath', 'Fernandes', 'Shaikh', 'Murthy'];

    const students = [];
    for (let i = 0; i < 36; i++) {
      const name = i === 13 ? 'Ananya Gowda' : `${first[i]} ${last[Math.floor(r() * last.length)]}`;
      students.push({
        id: 's' + pad(i + 1), roll: 'KVC23CS' + String(i + 1).padStart(3, '0'), name, cls: 'cs3a',
        mentor: i >= 8 && i <= 19 ? 't1' : 't2',
        phone: '98' + String(Math.floor(10000000 + r() * 89999999)),
        ability: i === 13 ? 0.8 : 0.5 + r() * 0.42,
        absBase: [3, 17, 25, 31].includes(i) ? 0.29 + r() * 0.06 : 0.05 + r() * 0.17,
      });
    }
    for (let i = 0; i < 24; i++) {
      students.push({
        id: 'b' + pad(i + 1), roll: 'KVC26CA' + String(i + 1).padStart(3, '0'), name: `${first[36 + i]} ${last[Math.floor(r() * last.length)]}`, cls: 'bca1',
        mentor: 't1', phone: '97' + String(Math.floor(10000000 + r() * 89999999)), ability: 0.5 + r() * 0.42, absBase: 0.05 + r() * 0.2,
      });
    }
    const ananya = students[13];
    const ananyaAcc = {};
    const ananyaAbs = { CS301: 0.1, CS302: 0.14, MA301: 0.28, EL301: 0.17, EN301: 0.08, ES301: 0.18 };

    // Attendance sessions for the last 11 weeks, up to yesterday.
    const sessions = [];
    const holidays = new Set([rel(-38), rel(-17)]);
    let skippedPending = false;
    for (let back = 1; back <= 77; back++) {
      const d = addDays(today, -back); const day = DAYS[d.getDay()]; const di = iso(d);
      if (day === 'Sun' || holidays.has(di)) continue;
      for (const cls of Object.keys(timetable)) {
        const row = timetable[cls][day] || [];
        row.forEach((sid, p) => {
          if (!sid) return;
          // Leave the most recent Data Structures class unmarked, so the teacher demo has a pending item.
          if (sid === 'CS301' && !skippedPending) { skippedPending = true; return; }
          const roster = students.filter(s => s.cls === cls);
          const absent = roster.filter(s => {
            // Ananya's absences follow a fixed rate so her story is the same on any day.
            if (s === ananya) { ananyaAcc[sid] = (ananyaAcc[sid] || 0.5) + ananyaAbs[sid]; if (ananyaAcc[sid] >= 1) { ananyaAcc[sid] -= 1; return true; } return false; }
            return r() < Math.max(0.01, s.absBase + (r() - 0.5) * 0.08);
          }).map(s => s.id);
          const subj = subjects.find(x => x.id === sid);
          sessions.push({ id: `${sid}-${di}-${p + 1}`, subject: sid, cls, date: di, period: p + 1, absent, by: subj.teacher, at: di + 'T' + periods[p].end });
        });
      }
    }

    // Marks: CIE = IA1 (15) + IA2 (15) + Assignment (10) = 40; end-semester exam (SEE) = 60.
    const comps = [{ key: 'IA1', label: 'Internal test 1', max: 15 }, { key: 'IA2', label: 'Internal test 2', max: 15 }, { key: 'ASG', label: 'Assignment', max: 10 }];
    const status = {
      CS301: { IA1: 'published', IA2: 'draft', ASG: 'not-started' },
      CS302: { IA1: 'published', IA2: 'published', ASG: 'not-started' },
      MA301: { IA1: 'published', IA2: 'not-started', ASG: 'not-started' },
      EL301: { IA1: 'published', IA2: 'published', ASG: 'draft' },
      EN301: { IA1: 'published', IA2: 'published', ASG: 'published' },
      ES301: { IA1: 'published', IA2: 'not-started', ASG: 'published' },
      CA101: { IA1: 'published', IA2: 'not-started', ASG: 'not-started' },
    };
    const marks = {};
    subjects.forEach(sub => {
      marks[sub.id] = {};
      comps.forEach(c => {
        const st = status[sub.id][c.key];
        const scores = {};
        if (st !== 'not-started') {
          students.filter(s => s.cls === sub.cls).forEach((s, idx) => {
            if (st === 'draft' && sub.id === 'CS301' && idx >= 24) return; // partly entered
            let a = s.ability + (r() - 0.5) * 0.25;
            if (s === ananya && sub.id === 'MA301') a = 0.58;
            scores[s.id] = Math.max(0, Math.min(c.max, Math.round(c.max * a * 2) / 2));
          });
        }
        marks[sub.id][c.key] = { status: st, scores, updated: st === 'not-started' ? null : rel(-Math.floor(r() * 20) - 3) };
      });
    });

    // Past semester results.
    const results = {};
    const sem1 = ['Problem Solving with C', 'Mathematics I', 'Basic Electronics', 'English I', 'Kannada I'];
    const sem2 = ['Object Oriented Programming', 'Mathematics II', 'Computer Organisation', 'English II', 'Constitution of India'];
    const gradeOf = p => p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 55 ? 'B' : p >= 50 ? 'C' : p >= 40 ? 'P' : 'F';
    const gp = { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, P: 4, F: 0 };
    students.filter(s => s.cls === 'cs3a').forEach(s => {
      results[s.id] = [sem1, sem2].map((list, k) => {
        const subs = list.map(n => {
          const p = Math.round(Math.min(98, Math.max(38, (s.ability + (r() - 0.45) * 0.22 + k * 0.03) * 100)));
          return { name: n, marks: p, grade: gradeOf(p), credits: n.includes('English') || n.includes('Kannada') || n.includes('Constitution') ? 2 : 4 };
        });
        const cr = subs.reduce((a, x) => a + x.credits, 0);
        const sgpa = Math.round(subs.reduce((a, x) => a + gp[x.grade] * x.credits, 0) / cr * 100) / 100;
        return { sem: k + 1, sgpa, subjects: subs, published: k === 0 ? 'January 2026' : 'July 2026' };
      });
    });

    const exams = [
      { subject: 'CS301', date: nextWeekday(22), time: '10:00 am – 1:00 pm', room: 'Exam Hall A' },
      { subject: 'CS302', date: nextWeekday(24), time: '10:00 am – 1:00 pm', room: 'Exam Hall A' },
      { subject: 'MA301', date: nextWeekday(26), time: '10:00 am – 1:00 pm', room: 'Exam Hall B' },
      { subject: 'EL301', date: nextWeekday(28), time: '10:00 am – 1:00 pm', room: 'Exam Hall A' },
      { subject: 'EN301', date: nextWeekday(30), time: '2:00 pm – 4:00 pm', room: 'Exam Hall C' },
      { subject: 'ES301', date: nextWeekday(31), time: '2:00 pm – 4:00 pm', room: 'Exam Hall C' },
    ];

    const sIds = students.filter(s => s.cls === 'cs3a').map(s => s.id);
    const some = f => sIds.filter(() => r() < f);
    const announcements = [
      { id: 'a1', title: 'End-semester exam timetable released', cat: 'Exams', by: 'l1', date: rel(-2), pinned: true, ack: true, audience: 'all',
        body: 'The timetable for the odd-semester end examinations is now available under Exams. Hall tickets will be issued from the department office one week before the first exam. Students with attendance below 75% in any subject must apply for condonation before the deadline.', reads: some(0.7), acks: some(0.45) },
      { id: 'a2', title: 'Condonation of attendance: applications open', cat: 'Academic', by: 'l2', date: rel(-3), pinned: true, ack: true, audience: 'students',
        body: 'Students short of attendance because of medical reasons or approved college activities (on-duty) may apply for condonation through Requests. Attach a medical certificate or OD approval. Last date: ' + nice(rel(8)) + '.', reads: some(0.6), acks: some(0.35) },
      { id: 'a3', title: 'Kaveri Utsav 2026: volunteers wanted', cat: 'Events', by: 't7', date: rel(-4), pinned: false, ack: false, audience: 'all',
        body: 'The annual cultural fest needs volunteers for stage management, hospitality, design and social media. Volunteers get on-duty attendance for event days. Sign up under Happenings.', reads: some(0.5), acks: [] },
      { id: 'a4', title: 'State merit scholarship: last date to apply', cat: 'Scholarships', by: 'l1', date: rel(-6), pinned: false, ack: false, audience: 'students',
        body: 'Eligible students (family income under ₹2.5 lakh a year, 60% or above in the last exam) can apply on the state scholarship portal. The scholarship cell in Room 101 will help you upload documents every day from 2–4 pm.', reads: some(0.55), acks: [] },
      { id: 'a5', title: 'Campus placement drive: TechNova Solutions (sample)', cat: 'Placements', by: 'l2', date: rel(-7), pinned: false, ack: false, audience: 'students',
        body: 'Final-year students in Computer Science and BCA can register for the on-campus drive. Second-year students are welcome to attend the pre-placement talk to learn about internships.', reads: some(0.4), acks: [] },
      { id: 'a6', title: 'Library open till 9 pm during exams', cat: 'Academic', by: 'l1', date: rel(-9), pinned: false, ack: false, audience: 'all',
        body: 'From next Monday until the last exam, the central library and reading room will stay open until 9 pm on weekdays and 6 pm on Saturdays.', reads: some(0.65), acks: [] },
      { id: 'a7', title: 'Workshop: handling exam stress', cat: 'Wellbeing', by: 'l1', date: rel(-10), pinned: false, ack: false, audience: 'students',
        body: 'The Student Wellbeing Centre is running a 45-minute session on study planning, sleep and managing exam anxiety. Seminar Hall, ' + nice(nextWeekday(4)) + ', 3 pm. No registration needed.', reads: some(0.35), acks: [] },
      { id: 'a8', title: 'Faculty meeting: internal assessment moderation', cat: 'Staff', by: 'l1', date: rel(-1), pinned: false, ack: true, audience: 'teachers',
        body: 'All faculty to meet in the conference room on ' + nice(nextWeekday(3)) + ' at 3:30 pm. Please complete IA2 marks entry before the meeting so moderation can be finalised.', reads: ['t2', 't4', 't5'], acks: ['t2', 't4'] },
    ];

    const events = [
      { id: 'e1', title: 'Morning yoga and mindfulness', club: 'Wellbeing Centre', date: nextWeekday(2), time: '7:00 am', venue: 'College lawn', desc: 'A gentle 40-minute session to start the exam season calm. Mats provided.', going: some(0.15), cap: 60 },
      { id: 'e2', title: 'Code Sprint: 24-hour hackathon', club: 'Coding Club', date: nextWeekday(3), time: '10:00 am', venue: 'CS Block labs', desc: 'Teams of 2–4 build something useful for the campus. Food, mentors and prizes. On-duty attendance for registered participants.', going: some(0.3), cap: 120 },
      { id: 'e3', title: 'Inter-college debate', club: 'Literary Society', date: nextWeekday(6), time: '2:00 pm', venue: 'Seminar Hall', desc: 'Motion: "This house believes attendance should be optional in college." Come and cheer for the KVC team.', going: some(0.2), cap: 200 },
      { id: 'e4', title: 'Blood donation camp', club: 'NSS Unit', date: nextWeekday(9), time: '9:30 am', venue: 'Main auditorium foyer', desc: 'In partnership with the district blood bank. Donors must be 18+ and weigh over 50 kg. Refreshments provided.', going: some(0.12), cap: 150 },
      { id: 'e5', title: 'Kaveri Utsav 2026', club: 'Cultural Committee', date: nextWeekday(14), time: 'All day', venue: 'Whole campus', desc: 'Two days of music, dance, theatre, food stalls and the battle of bands. Volunteer sign-ups are open.', going: some(0.55), cap: 2000 },
    ];

    const channels = [
      { id: 'academics', name: 'Academics', desc: 'Notes, doubts, study groups' },
      { id: 'seniors', name: 'Ask seniors', desc: 'Electives, internships, advice' },
      { id: 'placements', name: 'Internships & jobs', desc: 'Openings and prep' },
      { id: 'clubs', name: 'Clubs & events', desc: 'Find your people' },
      { id: 'hostel', name: 'Hostel & transport', desc: 'Mess, buses, rooms' },
      { id: 'market', name: 'Books & buy/sell', desc: 'Second-hand books, calculators' },
      { id: 'lost', name: 'Lost & found', desc: 'Lost something? Found something?' },
      { id: 'support', name: 'Peer support', desc: 'Talk it out, kindly' },
    ];
    const P = id => students.find(s => s.id === id).id;
    const threads = [
      { id: 'f1', ch: 'academics', title: 'Unit 4 trees and graphs: anyone made short notes?', by: P('s21'), anon: false, date: rel(-1), votes: some(0.3),
        body: 'The exam is in a few weeks and the textbook chapter on graphs is huge. Has anyone made one-page notes for BFS/DFS and spanning trees? Happy to share my notes on heaps in return.',
        replies: [{ by: 's14', anon: false, date: rel(-1), body: 'I have notes on BFS, DFS and Prim/Kruskal. Uploading to the class drive tonight.' }, { by: 't1', anon: false, date: rel(0), body: 'Good initiative. I will also post a solved problem set for Unit 4 by Friday.' }] },
      { id: 'f2', ch: 'support', title: 'How do you all deal with exam anxiety?', by: 's30', anon: true, date: rel(-2), votes: some(0.4),
        body: 'Every time I sit down to study I feel my heart racing and I end up scrolling instead. Does this happen to anyone else? What actually helps?',
        replies: [{ by: 's09', anon: true, date: rel(-2), body: 'Same here. Studying in 25-minute blocks with a timer helped me a lot. Small wins.' }, { by: 's05', anon: false, date: rel(-1), body: 'The counsellor at the Wellbeing Centre is really nice and it is confidential. I went last semester and it helped.' }] },
      { id: 'f3', ch: 'seniors', title: 'Which elective for Sem 4: Python for Data Science or Web Technologies?', by: 's07', anon: false, date: rel(-3), votes: some(0.25),
        body: 'Seniors, which one was more useful for internships? I am leaning towards data science but heard the lab is tough.',
        replies: [{ by: 's33', anon: false, date: rel(-3), body: 'Took Web Tech. Got my internship mainly because of the project in that course. Both are good, pick what you enjoy building.' }] },
      { id: 'f4', ch: 'placements', title: 'Paid summer internship at a Mysuru startup (shared by alumni)', by: 's18', anon: false, date: rel(-4), votes: some(0.35),
        body: 'An alumnus shared an 8-week paid internship for front-end developers, open to 2nd-year students. Stipend ₹8,000/month. DM me for the form link.', replies: [] },
      { id: 'f5', ch: 'hostel', title: 'Bus route 12 timing changed?', by: 's11', anon: false, date: rel(-1), votes: some(0.1),
        body: 'The 8:10 bus from Vijayanagar did not come today. Has the timing changed for the exam season?',
        replies: [{ by: 's16', anon: false, date: rel(0), body: 'Transport office says it leaves at 7:55 from this week.' }] },
      { id: 'f6', ch: 'market', title: 'Selling Sem 2 textbooks (OOP, Maths II) at half price', by: 's26', anon: false, date: rel(-5), votes: some(0.08),
        body: 'Good condition, a few pencil notes. ₹350 for both. Available near the canteen after 1 pm.', replies: [] },
      { id: 'f7', ch: 'lost', title: 'Found: black scientific calculator in Room 110', by: 's04', anon: false, date: rel(-2), votes: [],
        body: 'Casio fx-991, found after the Discrete Maths class on Tuesday. Handed it over to the department office.', replies: [] },
      { id: 'f8', ch: 'clubs', title: 'Photography club walk this Sunday', by: 's23', anon: false, date: rel(-3), votes: some(0.15),
        body: 'Heritage photo walk around Devaraja Market, 7 am. Beginners welcome, phone cameras are fine.', replies: [{ by: 's14', anon: false, date: rel(-2), body: 'Count me in!' }] },
    ];

    const requests = [
      { id: 'r1', type: 'od', by: 's14', to: 't1', from: nextWeekday(3), till: nextWeekday(4), reason: 'Participating in Code Sprint hackathon (registered team "Null Pointers").', status: 'pending', created: rel(-1), notes: [] },
      { id: 'r2', type: 'leave', by: 's11', to: 't1', from: rel(-2), till: rel(-1), reason: 'Fever. Medical certificate attached.', status: 'pending', created: rel(-1), notes: [], attachment: 'medical-certificate.pdf' },
      { id: 'r3', type: 'leave', by: 's16', to: 't1', from: nextWeekday(5), till: nextWeekday(5), reason: "Cousin's wedding in Hassan.", status: 'pending', created: rel(0), notes: [] },
      { id: 'r4', type: 'attendance-fix', by: 's21', to: 't1', subject: 'CS301', date: sessions.filter(s => s.subject === 'CS301' && s.absent.includes('s21')).slice(-1)[0]?.date || rel(-5), reason: 'I was present in the lab session. I signed the lab register.', status: 'pending', created: rel(-1), notes: [] },
      { id: 'r5', type: 'staff-leave', by: 't3', to: 'l1', leaveType: 'Casual leave', from: nextWeekday(2), till: nextWeekday(2), reason: 'Personal work at the bank.', status: 'pending', created: rel(-1), notes: [] },
      { id: 'r6', type: 'staff-leave', by: 't5', to: 'l1', leaveType: 'Earned leave', from: nextWeekday(7), till: nextWeekday(9), reason: 'Family visit to Mangaluru.', status: 'pending', created: rel(0), notes: [] },
      { id: 'r7', type: 'staff-leave', by: 't1', to: 'l1', leaveType: 'Casual leave', from: rel(-20), till: rel(-20), reason: 'Medical appointment.', status: 'approved', created: rel(-24), notes: [{ by: 'l1', text: 'Approved.', date: rel(-23) }] },
      { id: 'r8', type: 'leave', by: 's14', to: 't1', from: rel(-30), till: rel(-29), reason: 'Viral fever.', status: 'approved', created: rel(-31), notes: [{ by: 't1', text: 'Approved. Take care.', date: rel(-30) }] },
    ];

    const leaveBalance = {};
    teachers.forEach((t, i) => { leaveBalance[t.id] = { 'Casual leave': { total: 12, used: 3 + (i % 4) }, 'Earned leave': { total: 15, used: i % 3 }, 'Comp-off': { total: i % 2 ? 0 : 1, used: 0 }, 'On duty': { total: 10, used: 2 } }; });

    const staffAttendance = {};
    teachers.forEach(t => {
      staffAttendance[t.id] = {};
      for (let b = 1; b <= 40; b++) {
        const d = addDays(today, -b); if (d.getDay() === 0) continue; const di = iso(d);
        if (holidays.has(di)) { staffAttendance[t.id][di] = { status: 'holiday' }; continue; }
        if (r() < 0.05) { staffAttendance[t.id][di] = { status: 'leave' }; continue; }
        const m = Math.floor(r() * 25);
        staffAttendance[t.id][di] = { status: 'present', in: `08:${pad(35 + m)}`, out: `16:${pad(5 + Math.floor(r() * 50))}` };
      }
    });
    // A few colleagues have already checked in today.
    ['t2', 't4', 't5', 't6', 't8'].forEach((id, k) => { if (today.getDay() !== 0) staffAttendance[id][T] = { status: 'present', in: `08:${pad(41 + k * 3)}` }; });

    const mentorNotes = [
      { id: 'm1', mentor: 't1', student: 's14', date: rel(-35), mode: 'In person', shared: 'Discussed semester goals. Ananya wants to improve in Discrete Maths and join the Coding Club.', private: 'Confident, organised. Mentioned commute takes 90 minutes each way.', followUp: rel(-5) },
      { id: 'm2', mentor: 't1', student: 's14', date: rel(-12), mode: 'Online', shared: 'Reviewed IA1 results. Agreed to attend the Maths tutorial hour on Fridays.', private: 'Missing early Maths classes because of the bus. Suggested route 12 or the earlier train.', followUp: rel(6) },
      { id: 'm3', mentor: 't1', student: 's18', date: rel(-9), mode: 'In person', shared: 'Attendance is low. Agreed on a plan to attend all classes for the next three weeks.', private: 'Working part-time evenings at a family shop. Check in again in two weeks.', followUp: rel(3) },
      { id: 'm4', mentor: 't1', student: 's10', date: rel(-20), mode: 'In person', shared: 'Doing well. Interested in research internships.', private: '', followUp: null },
    ];

    const grievances = [
      { id: 'g1', ref: 'GRV-2026-118', by: 's14', anon: false, cat: 'Facilities', title: 'Projector in Room 204 not working', body: 'The projector has been flickering for two weeks and slides are unreadable from the back rows.', status: 'Resolved', created: rel(-18),
        history: [{ date: rel(-18), text: 'Received by the grievance cell.' }, { date: rel(-16), text: 'Forwarded to the maintenance department.' }, { date: rel(-11), text: 'Projector replaced. Marked resolved.' }] },
      { id: 'g2', ref: 'GRV-2026-131', by: 's27', anon: true, cat: 'Facilities', title: "Girls' washroom on 2nd floor CS block has no water", body: 'No water supply in the afternoons for the last week.', status: 'In review', created: rel(-3), history: [{ date: rel(-3), text: 'Received by the grievance cell.' }, { date: rel(-2), text: 'Assigned to the estate officer.' }] },
      { id: 'g3', ref: 'GRV-2026-133', by: 's05', anon: false, cat: 'Examination', title: 'IA1 marks for Digital Electronics seem to be totalled wrongly', body: 'My answer script shows 12 but the portal shows 10.5.', status: 'Received', created: rel(-1), history: [{ date: rel(-1), text: 'Received by the grievance cell.' }] },
      { id: 'g4', ref: 'GRV-2026-134', by: 's31', anon: true, cat: 'Ragging or harassment', title: 'Seniors forcing juniors to run errands at the bus stop', body: 'This is happening near the main gate after 4 pm.', status: 'In review', created: rel(-1), history: [{ date: rel(-1), text: 'Received. Escalated to the anti-ragging committee as a priority.' }] },
      { id: 'g5', ref: 'GRV-2026-136', by: 'b07', anon: false, cat: 'Fees', title: 'Fee receipt not generated after online payment', body: 'Paid the second instalment last week but the receipt still shows pending.', status: 'Received', created: rel(0), history: [{ date: rel(0), text: 'Received by the grievance cell.' }] },
    ];

    const slots = [];
    for (let k = 1; slots.length < 12; k++) {
      const d = addDays(today, k); if (d.getDay() === 0) continue;
      ['10:30 am', '12:00 pm', '2:30 pm'].forEach((t, j) => { if (slots.length < 12 && (k + j) % 3 !== 0) slots.push({ id: `w${k}${j}`, date: iso(d), time: t, booked: (k + j) % 4 === 0 }); });
    }
    const wellbeing = {
      slots, bookings: [], moods: { s14: [{ date: rel(-3), mood: 3 }, { date: rel(-2), mood: 2 }, { date: rel(-1), mood: 3 }] },
      questions: [
        { q: 'Is it normal to feel tired all the time even after sleeping 8 hours?', a: 'It can be, especially during stressful weeks, but it is worth checking. Low mood, poor sleep quality, low iron or thyroid issues can all cause tiredness. A short chat with the counsellor or the campus doctor can help you find out which.', date: rel(-6) },
        { q: 'My parents want me to do engineering after this but I want to study psychology. How do I talk to them?', a: 'Many students face this. It helps to come prepared: what draws you to psychology, what the course and career paths look like, and how you will support yourself. You are welcome to book a session to plan the conversation together.', date: rel(-9) },
        { q: 'Will my teachers know if I book a counselling session?', a: 'No. Bookings and what you share are confidential and visible only to the counsellor. The only exception is if someone is at serious risk of harm, and even then we talk to you first.', date: rel(-12) },
      ],
      asked: [],
      stats: { sessionsMonth: 46, firstTime: 19, anonQuestions: 23, workshops: 2, themes: [['Exam stress', 34], ['Sleep', 18], ['Family expectations', 15], ['Relationships', 11], ['Low mood', 9]] },
      referrals: [],
    };

    const notifications = [
      { id: 'n1', to: 's14', text: 'Your Discrete Mathematics attendance is below 75%.', link: '#/attendance', date: rel(0), read: false },
      { id: 'n2', to: 's14', text: 'IA2 marks published for Database Management Systems.', link: '#/marks', date: rel(-2), read: false },
      { id: 'n3', to: 's14', text: 'Dr. Lakshmi Narayan added notes from your mentoring meeting.', link: '#/mentor', date: rel(-12), read: true },
      { id: 'n4', to: 't1', text: '3 student requests are waiting for your approval.', link: '#/approvals', date: rel(0), read: false },
      { id: 'n5', to: 't1', text: 'Reminder: complete IA2 marks for Data Structures before the faculty meeting.', link: '#/marks-entry', date: rel(-1), read: false },
      { id: 'n6', to: 'l1', text: '2 staff leave requests are waiting for approval.', link: '#/approvals', date: rel(0), read: false },
      { id: 'n7', to: 'l1', text: 'A grievance was escalated to the anti-ragging committee.', link: '#/grievances', date: rel(-1), read: false },
    ];

    const audit = [
      { date: rel(-1), who: 't4', text: 'Published IA2 marks for Digital Electronics.' },
      { date: rel(-1), who: 'l1', text: 'Posted announcement "Faculty meeting: internal assessment moderation".' },
      { date: rel(-2), who: 't2', text: 'Published IA2 marks for Database Management Systems.' },
      { date: rel(-2), who: 'l1', text: 'Posted announcement "End-semester exam timetable released".' },
    ];

    students.forEach(s => { delete s.ability; delete s.absBase; });

    return {
      version: 4, created: T, college, depts, teachers, leaders, counsellor, classes, subjects, periods, timetable, labs,
      students, sessions, comps, marks, results, exams, announcements, events, channels, threads, requests,
      leaveBalance, staffAttendance, mentorNotes, grievances, wellbeing, notifications, audit,
    };
  }

  window.CampusSeed = { seedData, iso, addDays, DAYS };
})();
