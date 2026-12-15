# Studio portfolio

The studio's home page plus three sample client websites, all served by one tiny Node server with no dependencies.

| Path | What it is |
|---|---|
| `/` | Studio home page: services, sample work, portal case study, pricing, contact |
| `/clinic/` | Sample site: Hasiru Dental Care (fictional dental clinic) |
| `/cafe/` | Sample site: Kaapi Katte (fictional café) |
| `/coaching/` | Sample site: Prayatna Learning Centre (fictional coaching centre) |
| `/mindcare/` | Sample site: Sahana Mind Care (fictional clinic, "calm premium" style) |
| `/campus/` | Demo portal: Kaveri Valley College campus portal for students, teachers and leaders (see `public/campus/README.md`) |
| `/team/` | Demo portal: Manasa Mitra Trust team portal for a mental-health NGO's field team, programme lead and data desk (see `public/team/README.md`) |
| `/yezdi/` | Interactive 3D Yezdi D250 workshop: fix guides with animated close-ups, labelled parts, wiring, symptom finder, engine sound, community feedback |
| `/roadking/` | The same workshop for the Yezdi Roadking, with figures from the Roadking/Oilking owner's manual |
| `/brain/` | The Living Brain: interactive 3D brain map. Pick a psychological function (memory, hearing, speech and 10 more) and the responsible region lights up, with an explanation panel, X-ray view and a self-running tour for event kiosks. It is a prebuilt bundle; see "Updating the 3D brain" below |
| `/shelf/` | Concept redesign of MyWellBeingShelf (mywellbeingshelf.in), the ICMR/NIMHANS self-help library for students: all 126 resources with instant search and filters, video and PDF pages, Youth Station gallery, help page with Tele-MANAS always on top, reading settings (text size, contrast, dark, read aloud). Not linked from the home page; hidden from search engines. See `public/shelf/README.md` |
| `/house/` | 3D model of a client's ground-floor house plan on its site, full-screen, ground floor plus a first-floor hall and room, with orbit controls, room jumps, walk-through mode, furniture toggle and WPC window finishes (not linked from the home page; hidden from search engines) |
| `/yezdi/feedback.html` | Private reader for the workshop's community feedback (needs `FEEDBACK_KEY`); covers both workshop pages |

Every sample site shows a "fictional business" ribbon at the top.

Advert videos (30 seconds, with music) are in `public/videos/`: wide versions play on the home page, vertical versions are for Reels, WhatsApp Status and LinkedIn. Strategy, captions, sources and how to re-make them: `marketing/README.md`.

## Run it on your computer

```
npm start
```

Then open http://localhost:3000.

## Deploy on Railway

1. In Railway, click **New Project → Deploy from GitHub repo** and pick this repository.
2. Railway detects Node and runs `npm start`. No settings or variables are needed.
3. Under **Settings → Networking**, click **Generate Domain** to get a public link.

### Community feedback for the Yezdi workshop

Visitors' notes and "Helpful" votes are saved by the server to `yezdi-feedback.jsonl`. To keep them and read them:

1. In Railway, open the service, then **+ New → Volume** (or right-click the service → Attach volume) and mount it at `/data`.
2. Under **Variables**, add `FEEDBACK_DIR` = `/data` and `FEEDBACK_KEY` = a long password only you know.
3. Read the feedback at `/yezdi/feedback.html` with that key. It can also be downloaded as CSV.
4. The same page lists mechanics and parts shops that riders suggest for the directory. Nothing appears publicly until you press **Approve and publish**; **Remove** takes a listing down.

Without the volume, feedback is still accepted but is wiped on every redeploy.

### Custom domain and subdomains (later)

Once you own a domain, add these in Railway under **Settings → Networking → Custom Domain**, and add the DNS records Railway shows you at your domain registrar:

- `yourstudio.in` → the studio home page
- `clinic.yourstudio.in`, `cafe.yourstudio.in`, `coaching.yourstudio.in`, `mindcare.yourstudio.in` → each sample site
- `campus.yourstudio.in`, or a second Railway domain such as `campus-portal.up.railway.app` → the campus portal (any host whose first label is `campus` or starts with `campus-`)
- `team.yourstudio.in`, or a host such as `team-portal.up.railway.app` → the NGO team portal (first label `team` or starting with `team-`)

The server routes each subdomain to the right sample automatically.

## Updating the 3D brain

The source for `/brain/` lives in the `convosesh-mind` repository (`src/brain/`). To publish changes, run this there:

```
npm run build:brain
```

Then replace this repository's `public/brain/` folder with the contents of `dist-brain/`.

## Things to change before showing clients

- Studio name: **Navanta**, tagline "Websites that welcome. Portals that connect." The advert videos carry the logo and tagline; they still point to the Railway address until a domain is connected.
- `public/index.html`: replace the WhatsApp number (`91XXXXXXXXXX`) and `hello@example.com`.
- Check the case study wording and figures are ones you are happy to share publicly.

## Turning a sample into a real client site

Copy the folder (e.g. `public/clinic/`) into a new repository for the client, replace the text, colours and photos, and connect the contact form to email or WhatsApp. Remove the demo ribbon by deleting the `/assets/demo.js` line and adding the form and menu code directly.
