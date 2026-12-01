# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Single-page marketing site for Prima Construk, a design-and-build studio. Plain HTML/CSS/JS with a small Node build step, deployed on Vercel (`vercel.json` runs `npm run build` and serves `dist/`). There are no tests or linter.

## Commands

- `npm ci`: install build dependencies
- `npm run build`: regenerate the project registry and copy the site to `dist/`
- `npm run projects:sync`: regenerate the registry only
- `npm run cms:dev` / `cms:build` / `cms:deploy`: Sanity Studio in `studio/` (install with `npm --prefix studio install`)

Preview by serving `dist/` (or the repo root after a sync) with any static server.

## Domain and SEO files

- The site lives at `https://www.primaconstruk.com` (Namecheap DNS → Vercel). `vercel.json` permanently redirects `primaconstruk.vercel.app` to it.
- Absolute URLs in `index.html` (canonical, `og:url`, `og:image`, structured data) use that domain.
- `robots.txt` and `sitemap.xml` sit at the repo root and are copied to `dist/` by the build. Add every new public page to `sitemap.xml`.
- The studio is in Las Piñas (Royal Estates); keep the location consistent in the description, structured data, and footer.

## Maintenance mode (currently ON)

The owner is keeping the site hidden until launch.

- A gate script between the `maintenance-gate:start`/`end` comments at the top of `index.html` (and of `start-a-project/index.html`) sends visitors to `maintenance.html` (an animated "under construction" page), unless the browser has the `prima-preview` flag (localStorage or cookie). The gate also sets `noindex`, and so does `maintenance.html`.
- Owner access: hold the logo on the maintenance page for 3 seconds (works on desktop and mobile). Visiting `/?lock` clears the flag. It is a client-side gate, so bypassing it is possible; the owner accepted that.
- To launch: replace or empty the sample bios in `assets/studio-stories.js`, set `target: 'live'` in `assets/inquiry-form.js`, delete the gate block in `index.html` and `start-a-project/index.html`, and delete `maintenance.html` (the build copies it only if it exists), then rebuild. Remind the owner about the SEO plan at launch.

## Project data

`scripts/build-site.mjs` writes `assets/projects-data.js` (`window.PRIMA_PROJECTS`) and `assets/projects.json`. **Never edit those by hand**; commit the regenerated files.

The source is Sanity CMS when `SANITY_PROJECT_ID` is set (see `CMS.md`), otherwise every `assets/<id>/project.json` folder (see `PROJECTS.md`). A failed CMS request falls back to folders unless `SANITY_STRICT=true`.

- The build fails if a folder with `project.json` has no image.
- A project without photos has only `cover.svg` ("Photos coming soon", showing the Prima mark). For a new project, copy an existing `cover.svg`. `buildProjectDialog()` hides the gallery for that filename. Adding `cover.jpg` (then running the optimize script below) replaces it automatically; delete the SVG too.
- `assets/reusable-logos/` holds the brand files: the gold mark (`prima-construk-mark`), plus the full logo with dark text (`prima-construk-logo`) and with light text for dark backgrounds (`-light`). Each comes as SVG (text converted to outlines) and as a transparent PNG.
- Only real projects belong in the portfolio. The owner had all sample entries removed.
- `"hidden": true` in a `project.json` keeps that project off the site (used for P Residence while it is under construction; the owner does not want in-progress work shown).
- Categories are `Homes`, `Condos`, `Kitchens`, `Extensions` (plus `Commercial`, `Hospitality` for later). Archive filter buttons are generated in `renderProjectFilters()` from the categories in use; keep `categoryOrder` in `index.js` and the list in `studio/schemaTypes/projectType.js` in sync.
- Photos: after adding or replacing any photo, run `python scripts/optimize-images.py` (needs `pip install opencv-python-headless`). It writes `<name>.webp` (≤1200px wide) plus `small/<name>.webp` (600px) for project photos, updates `project.json`, and moves the original into `photo-originals/` (kept in git, never deployed). The build records which photos have a small copy (`smallImages`) and `index.js` serves them with `srcset`. Page images outside project folders are listed in `PAGE_IMAGES` in that script. `assets/og-image.jpg` (1200×630) is the social share image.
- `vercel.json` caches images under `/assets/` for a day (then serves them stale while refreshing for 30 days). To force a changed photo out of caches sooner, give it a new file name.
- Loading states: `index.html` has an inline page skeleton (header + hero outline with the real mark) in a `<style>` block at the top of `<head>`. `index.css` loads without blocking (preload + `primaStylesReady()`), and its `.page-skeleton { display: none }` rule removes the skeleton the moment it applies; `primaStylesReady()` also fires a `resize` so the scroll effects measure the styled page. Photos get a shimmer from `assets/image-skeleton.js` (loaded in `<head>`; opt an image out with `data-no-skeleton`). Fonts and the two section stylesheets load as non-blocking `media="print"` links.
- Loading speed: `www.primaconstruk.com` is a CNAME to Vercel that returns two addresses. From the owner's connection 216.198.79.1 is fast but 64.29.17.1 (and 76.76.21.21) crawl at ~15KB/s, which made first visits take 20 to 60 seconds (measured 2026-12-01). The apex domain already uses only 216.198.79.1.

## Front end

- Homepage sections can be switched on or off in `assets/site-sections.js` (`name: true/false`); each `<section>` carries a matching `data-section`. Off hides the section and links to `#name`. `?sections=all` previews everything with hidden sections outlined. The owner wants to build extra sections and decide later whether to show them: add new ones the same way.
- The services section ("One studio. The whole journey.") lists the form's eleven services under Design / Build / Transform as plain text. The owner wants choosing services to happen only on `/start-a-project/`, so keep this list non-interactive.
- Five sections built for review sit in `assets/sections/` (`sections.css`, `sections.js`, `coverage-map.js`) and are off in `site-sections.js`: `oneTeam` (scroll-drawn "hiring separately vs one team"), `finishes` (pin up to three material close-ups from `assets/finishes/`, cropped from project photos; sends them to the form's notes), `coverage` (map of Metro Manila from faeldon/philippines-json-maps, MIT; project positions live in `PROJECT_PLACES` in `sections.js`, add one per new project), `budget` and `timeline` (planners whose rates and durations are SAMPLE values flagged on the page; replace them in `sections.js` before switching either on). Sections hand answers to `/start-a-project/` by merging into the `prima-inquiry-draft` localStorage draft.
- A second batch of review sections lives in `assets/sections/sections-2.js` / `sections-2.css`, also off in `site-sections.js`: `renderReality` (spotlight reveals a finished photo under a drawing; the drawing is a SAMPLE made from an L Residence photo until the studio sends real render + photo pairs), `walkthrough` (L Residence rooms on a SAMPLE floor plan, `WALK_FLOORS`; replace the rectangles with the real plan), `styleMatch` (five picks between real project photos, `STYLES`/`ROUNDS`; result can go into the inquiry notes), `behindWalls` (lens over the L Residence living room showing an illustrated framing/power/lighting/data drawing, labelled as an illustration), `buildDiary` (scroll-through stages; only the first and last have real photos, `DIARY` entries with `photo: null` are placeholders). Every sample is labelled on the page; keep those labels until real material replaces it.
- `index.html` also hardcodes content tied to specific projects: the two featured stories (`bgc-tower`, `l-residence`), the hero image, and the before/after comparison.
- `assets/studio-stories.js` holds the team portrait sequence. The panel beside the photo (kicker, name, role, counter, `bio`) follows whichever portrait is on screen. The current bios are SAMPLE text the owner asked for, flagged `bioSample: true`, which shows a "Sample text, will be replaced" label; replace them with the studio's words (and drop `bioSample`) or empty them before launch. The photos are `-clean.jpg` copies with the printed names removed (rebuilt from the surrounding wall, shade and curtain); the originals stay beside them. Swap in real clean portraits if the studio supplies them.
- `index.js` drives several scroll-linked animations (hero, room assembly, studio stories) and has separate behaviour for widths of 820px or less and for `prefers-reduced-motion`.
- Project text reaches `innerHTML` through `escapeHTML()`; keep using it, since data can come from the CMS.
- `assets/testimonials.js` feeds the testimonial carousel. Entries with an empty `quote` render as "coming soon" placeholders; never write invented quotes.
- The homepage inquiry section is an invitation (process steps, fees, contact links) linking to `/start-a-project/`.
- `/start-a-project/` (`start-a-project/index.html`, `start.js`, `start.css`; copied by the build) holds the client inquiry form. It mirrors the studio's Google Form "CLIENT INQUIRY FORM" and posts answers to its `formResponse` URL (`mode: 'no-cors'`, so success can't be confirmed; email and Messenger stay offered as fallbacks). The questions, Google entry IDs and exact option values live in `assets/inquiry-form.js`: when the owner edits the Google Form, update that file to match (option `value`s must equal the Google option text exactly, typos included; `googleRequired` + `fallback` cover questions Google requires but the page hides or leaves optional). Drafts are kept in `localStorage` (`prima-inquiry-draft`). `target` in that file picks where answers go: `'test'` (a private copy of the form made with `scripts/google-form-test-copy.gs` in the developer's own Google account; fill `targets.test.action` and `targets.test.entries` from the copy's respondent link) or `'live'` (the studio's form). With no address set, the page sends nothing. Keep `'test'` until launch; never send test submissions to the real form without the owner's OK. Playwright tests can also intercept `**/formResponse`. To check that Google accepted a test submission, forward it with `route.fetch()` and read the status: 200 means recorded, 400 means a required answer was missing (the page text is no proof, since both replies embed the confirmation message).
- The consultation and site assessment fees shown on the homepage and `/start-a-project/` (online free, face to face ₱2,500, site assessment ₱3,500 within Metro Manila, credited on project award) come from the owner's posters (confirmed current 2026-12-01).
- The floating Messenger button gets `.is-tucked` while `#inquire` is on screen so it never covers the form. On phones it also gets `.is-away` while scrolling down and returns on scroll up.
- The before/after comparison uses `assets/comparison/l-residence-{before,after}.jpg`, crops of the L Residence photos with the printed "BEFORE/AFTER" text cut off. The originals stay in the project folder for its gallery.
- Mobile (≤820px) has its own motion: the room-assembly photo fills the screen and pans across the wide image (`panRoomCanvas()`; the canvas keeps the photo's 1672×941 shape so the layer clip-paths stay aligned), the hero photo settles in and drifts, project photos settle into view, and taps give a small press (`scale`). The "Mobile polish" block near the end of the mobile CSS holds these; keep labels at 11px or more on phones.
