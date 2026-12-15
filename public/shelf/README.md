# /shelf/: MyWellBeingShelf concept redesign

A concept redesign of https://mywellbeingshelf.in (ICMR multistate project, built by NIMHANS and IIIT Bangalore). It is not linked from the studio home page and carries `noindex`. Every page shows a "concept redesign, not the official site" ribbon.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: search box, 7 topic doors, video / infographic / worksheet shelves (the same featured items as the live home page), languages, Youth Station teaser, partners |
| `library.html` | All 126 resources. Instant search (with a few synonyms such as "sad" → mood), topic and format chips, language and sort. Filters live in the URL, so a filtered view can be shared |
| `resource.html?id=…` | One resource. Videos use a click-to-play cover so Vimeo only loads when asked. PDFs open, download or preview inline. Related items from the same topic and language |
| `youth.html` | Youth Station albums with a lightbox (keyboard, swipe) |
| `about.html` | About the website, the project, NIMHANS, screen reader access, privacy policy, terms |
| `help.html` | Tele-MANAS and 112 first, SOS links, external resources (from the live site's PDF), books, feedback form |

## Data
- `data.json`: one entry per resource. `t` title, `th` theme, `f` format, `m` minutes, `v` view count when crawled, `l` language, `img` local cover, `vid` Vimeo id and hash, `pdf` / `dl` links to the file on mywellbeingshelf.in, `src` the original page, `feat` position in the live home page's featured rows.
- `youth.json`: albums and photos (`src` is the original upload).
- Covers and photos were resized to WebP: covers 425px wide, photos 1400px with 520px thumbnails. PDFs and videos are not copied; they open from the official site.

Crawled on 15 Dec 2026. To refresh the content, re-crawl and regenerate `data.json` in the same shape.

## The feedback form
It sends nothing in this concept. It shows a thank-you note.
