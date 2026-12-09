# Team portal demo: Manasa Mitra Trust

A demo internal portal for a fictional mental-health NGO running a community programme across five sites. It shows what we build for NGOs and research teams. All names, places and numbers are made up.

Open it at `/team/`. Any password works. The login page has three tabs:

| Tab | Signs in as | What they see |
|---|---|---|
| Field team | Kavya Rao, Field Counsellor, Nandipura | Today page, tasks, daily update, bills, leave, own site, activities, numbers, debrief and support |
| Programme lead | Dr. Meera Iyer | Overview with KPIs, approvals, bills, team, all sites, daily-update feed, WhatsApp digest, activity log |
| Data entry | Data entry desk | Restricted account: data-entry status only, no names |

"Switch role (demo)" in the menu changes role without signing out. "Reset demo" in the top bar restores the sample data.

## Modules

- **Tasks:** assign to one or many people, pop-up on next login, replies with files, progress per person, nudges.
- **Daily update:** one minute with steppers, or one tap with "Same as yesterday". The lead gets a WhatsApp-ready digest each evening.
- **Leave and comp-offs:** balances, requests checked against balance, clash warnings for the lead (others away, tasks due).
- **Bills:** photo or PDF upload, the portal reads vendor, date and amount, warns on duplicates. The lead approves in bulk, duplicates are held back, and the "processed up to" date moves forward. CSV for accounts.
- **Sites:** follow-ups due by visit window, data checks on a CSV export (IDs only: duplicate IDs, missing age, score ranges, dates out of order, visits outside the window), interviews log, local contacts.
- **Activities:** a spreadsheet-like log of community sessions with photos.
- **In numbers:** monthly totals against targets, by site, with a funder CSV.
- **Debrief and support:** private check-ins (only totals are shown to the lead), supervision slots, "ask for a call".
- **Activity log and backups.**

## How it is built

Plain HTML, CSS and JavaScript with no build step. Data lives in the browser (`localStorage`), seeded from `data.js` with dates relative to today, so the demo always looks current. In a client build the same screens sit on a real database with sign-in, role permissions, nightly backups and hosting in India.

Files: `index.html`, `styles.css`, `core.js` (storage, shell, helpers), `views-work.js` (today, tasks, updates, bills, leave, support), `views-programme.js` (sites, activities, numbers, team, data desk), `views-lead.js` (overview, approvals, feed, digest, log), `data.js` (sample data).
