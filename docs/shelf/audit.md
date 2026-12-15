# mywellbeingshelf.in: audit of the current site (15 Dec 2026)

Crawled with a script and a headless browser at 1440×900 and 390×844 (phone). Before and after screenshots are next to this file.

## What is there
- 10 pages: Home, About (project), About NIMHANS, Self-Help Library, Youth Station, Screen reader, Feedback, Privacy policy, Terms and conditions, plus "External resources", which is a 3-page PDF rather than a page.
- 126 resources: 74 English, 21 Hindi, 20 Marathi, 10 Kannada, 1 Malayalam. 46 articles, 28 videos (all Vimeo), 28 worksheets, 24 infographics. 97 are PDFs.
- 7 themes (plus 4 resources with no theme), 42 Youth Station photos in 6 albums.

## Navigation
1. **Most of the library is hidden.** /Resources shows only 3 cards per theme (21 of 126). There is no "see all", no search, and non-English resources (52) only appear after you pick a language radio button and press "Apply Filters".
2. **Filters reload the page** and combine into more than 1,300 near-duplicate URLs (`?filter_format=…&filter_theme3=…`), which wastes crawl budget and confuses search engines.
3. **Orphan pages.** "About NIMHANS" is not linked from the nav or footer. "Screen reader" is only inside the accessibility dropdown. External resources is a footer link to a PDF that opens in a new tab.
4. **Dead ends.** A resource page has no breadcrumb, no related items, and its theme tag links to the generic library rather than that theme. Pagination is a commented-out fake (01–04).
5. **Format filter offers "Audio"** (0 items) and language filter offers Tamil and Assamese (0 items). The keyword list repeats "Time management".

## Clutter
1. **The header is 100px of logos** (ICMR + a scrolling marquee of 7 partner logos + Tele-MANAS image). On a phone, logos and the A+/A/A- bar take 290px before the page starts, and the library filters take two more screens before the first resource.
2. **Tele-MANAS is an image only.** The number 14416 is not shown as text and can't be tapped to call, on a site whose terms say it is "not equipped to provide crisis support".
3. Leftovers in the HTML: commented-out language and region pop-ups, a placeholder phone `tel:12345678910 / +1 234 567 8910`, and an unused `fashion-store.css` from the theme template.

## Slow or dated
| Page | Requests | Transferred |
|---|---|---|
| Home | 84 | 8.4 MB |
| Youth Station | 77 | 11.6 MB |
| Library | 57 | 0.9 MB |

- Card thumbnails are full-size uploads: the two "MindNotes" cards are 2.9 MB and 3.7 MB JPEGs (one is 4960×7456 px) shown at about 220px wide. Youth Station loads 42 full-size photos (12 MB) at once.
- 9 stylesheets and 7–11 scripts per page, including Cloudflare Insights and ShareThis.
- The Vimeo player loads on every video page whether or not you press play. Worksheet pages load pdf.js, with a Google Docs viewer fallback.
- Layout bugs: the pages scroll sideways on desktop (1445px wide in a 1440px window), and worksheet pages are 795px wide on a 390px phone.
- Typography: italic, underlined wordmark; logo marquee animation; no `prefers-reduced-motion` support.

## Content errors found
- In the External resources PDF, **"It's OK to Talk" links to `file:///E:/DPIMH - NIMHANS/About PUSH-D + .pdf`**, a file on someone's computer. The redesign links to itsoktotalk.in instead; **to confirm** with the project team.
- "How to build resilience | White Swan Foundation" actually links to helpguide.org. The redesign keeps the link and drops the White Swan label; **to confirm**.
- About says the project runs at "eight sites" but lists seven; the privacy policy's list adds Kerala. The redesign lists all eight.
- About says content is in "English, Hindi, Kannada, Marathi, and Malayalam"; there is 1 Malayalam item.
- The home "views" counter is a hard-coded number (39,735 in the HTML, 39,934 after animation) and disagrees with the per-resource view counts (38,630 in total).

## What works and is kept
- The content itself: clear titles, short durations, good illustrated covers.
- Accessibility intent: text size, dark contrast and voice reading. The redesign keeps all three and adds high contrast and reduced motion.
- The Tele-MANAS link and the "I Dare to Care For My Mental Well Being" line.
