# Campus Portal (demo template)

A phone-first portal for a college: one sign-in page for **students, teachers and leaders**.
Fictional college: Kaveri Valley College, Mysuru. All data is sample data, generated
relative to today so the demo always looks current. Changes are saved only in the
visitor's browser (localStorage). "Reset demo" restores the sample data.

Open it at `/campus/` on the studio site, or on any host whose first label starts with
`campus` (for example `campus.yourdomain.in` or a Railway domain like
`campus-portal.up.railway.app`). `server.js` routes those to this folder.

## Demo sign-in (open: any password works)

| Role | ID | Who |
|---|---|---|
| Student | `KVC23CS014` (or any KVC23CS001–036) | Ananya Gowda, BSc CS Sem 3 |
| Teacher | any staff ID | Dr. Lakshmi Narayan, teaches Data Structures, mentors 36 students |
| Leadership | any username | Dr. Prakash Hegde, Principal |

"Switch role" in the menu jumps between the three views.

## What each role gets

**Students:** today's classes; timetable (grid on desktop, day list on phones); attendance
per subject with a 75% planner ("you can miss 3 more" / "attend the next 6 in a row") and
a what-if simulator; report an attendance mistake; marks for this semester, past results,
SGPA/CGPA and a grade planner (marks needed in the final exam for each grade); exam
timetable with hall-ticket eligibility, condonation request and a calendar (.ics) download;
announcements with acknowledgement; happenings with RSVP; student forum with channels,
anonymous posts, upvotes and reporting; mentor notes and meeting requests; leave, on-duty
and certificate requests; confidential wellbeing (helplines, mood check-in, breathing
exercise, counsellor booking, anonymous questions); help desk for grievances with a
reference number and status trail.

**Teachers:** check-in/out; today's classes with one-tap attendance; roster marking
(everyone starts present, "copy absentees from last class", search); marks entry with
live checks (blanks, out-of-range, big jumps from IA1, class average), paste from Excel,
CSV export, draft/publish, logged corrections; mentee list with risk flags and a profile
(shared and private notes, guardian contact, counsellor referral); approvals (leave,
on-duty, corrections, condonation, meetings); own attendance calendar, leave balances and
leave requests that list the classes needing a substitute.

**Leaders:** institution overview (attendance by department, students below 75%, marks
publishing status, staff present, approvals, grievances, notice read-rate, wellbeing totals
without names, activity log); reports with CSV downloads (shortage list for hall tickets);
staff table with reminders; grievance queue with status updates; daily WhatsApp digest and
a sample weekly parent summary.

## Why it is designed this way

- **The 75% rule is the biggest source of student anxiety** in Indian colleges (hall tickets
  withheld, condonation fees, disputes over wrongly marked absences). Hence the planner,
  the simulator and the "marked absent by mistake?" flow.
- **Most students use the portal on a phone**, and the timetable is the most-used feature.
  Hence the bottom navigation and the day-list timetable.
- **Notices get lost in WhatsApp groups.** Announcements here have categories, pinning,
  read counts and "I have read this" acknowledgement for important ones.
- **Stigma and confidentiality stop students from seeking help.** Wellbeing data is never
  shown to teachers or leaders. Leaders see totals only.
- **Grievance redressal is a UGC requirement** (UGC Redressal of Grievances of Students
  Regulations, 2023), so the help desk gives a reference number and a visible status trail.

Lessons carried over from the team portal built for the research project: a pending-items
list on the home page, "same as last time" shortcuts, leave balances, checks before
publishing data, a WhatsApp digest for leaders who don't log in daily, an audit log and
CSV exports.

## Files

`index.html` loads `data.js` (sample data), `core.js` (state, sign-in, navigation,
notifications, shared helpers), then `views-shared.js`, `views-student.js`,
`views-teacher.js` and `views-leader.js`. No build step or dependencies.

## Turning the demo into a live portal

1. Replace `data.js` with API calls to a small server (Node/Express with PostgreSQL or
   SQLite), keeping the same data shapes.
2. Real sign-in: hashed passwords, OTP reset by SMS/email, sessions, role checks on the server.
3. Import students, staff, subjects and timetables from the college's spreadsheets.
4. SMS/WhatsApp notifications through an approved provider.
5. Privacy under India's DPDP Act 2023: consent, data minimisation, access logs, guardian
   consent for minors, wellbeing data stored separately and visible only to the counsellor.
6. Daily backups, and hosting in India if the college requires it.
