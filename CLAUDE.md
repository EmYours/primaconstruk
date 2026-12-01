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

- A gate script between the `maintenance-gate:start`/`end` comments at the top of `index.html` sends visitors to `maintenance.html` (an animated "under construction" page), unless the browser has the `prima-preview` flag (localStorage or cookie). The gate also sets `noindex`, and so does `maintenance.html`.
- Owner access: hold the logo on the maintenance page for 3 seconds (works on desktop and mobile). Visiting `/?lock` clears the flag. It is a client-side gate, so bypassing it is possible; the owner accepted that.
- To launch: delete the gate block in `index.html` and delete `maintenance.html` (the build copies it only if it exists), then rebuild. Remind the owner about the SEO plan at launch.

## Project data

`scripts/build-site.mjs` writes `assets/projects-data.js` (`window.PRIMA_PROJECTS`) and `assets/projects.json`. **Never edit those by hand**; commit the regenerated files.

The source is Sanity CMS when `SANITY_PROJECT_ID` is set (see `CMS.md`), otherwise every `assets/<id>/project.json` folder (see `PROJECTS.md`). A failed CMS request falls back to folders unless `SANITY_STRICT=true`.

- The build fails if a folder with `project.json` has no image.
- A project without photos has only `cover.svg` ("Photos coming soon", showing the Prima mark). For a new project, copy an existing `cover.svg`. `buildProjectDialog()` hides the gallery for that filename. Adding `cover.jpg` replaces it automatically; delete the SVG too.
- `assets/reusable-logos/` holds the brand files: the gold mark (`prima-construk-mark`), plus the full logo with dark text (`prima-construk-logo`) and with light text for dark backgrounds (`-light`). Each comes as SVG (text converted to outlines) and as a transparent PNG.
- Only real projects belong in the portfolio. The owner had all sample entries removed.
- `"hidden": true` in a `project.json` keeps that project off the site (used for P Residence while it is under construction; the owner does not want in-progress work shown).
- Categories are `Homes`, `Condos`, `Kitchens`, `Extensions` (plus `Commercial`, `Hospitality` for later). Archive filter buttons are generated in `renderProjectFilters()` from the categories in use; keep `categoryOrder` in `index.js` and the list in `studio/schemaTypes/projectType.js` in sync.
- Prefer resized WebP (or JPEG at ≤2000px) for project photos; `ffmpeg` is installed on the owner's machine.

## Front end

- `index.html` also hardcodes content tied to specific projects: the two featured stories (`bgc-tower`, `l-residence`), the hero image, and the before/after comparison.
- `assets/studio-stories.js` holds the team portrait sequence.
- `index.js` drives several scroll-linked animations (hero, room assembly, studio stories) and has separate behaviour for widths of 820px or less and for `prefers-reduced-motion`.
- Project text reaches `innerHTML` through `escapeHTML()`; keep using it, since data can come from the CMS.
- `assets/testimonials.js` feeds the testimonial carousel. Entries with an empty `quote` render as "coming soon" placeholders; never write invented quotes.
- The inquiry section holds a five-step project brief form (`initBrief()` in `index.js`). With `data-endpoint` empty on `#briefForm`, the review step offers "Send by email" (mailto) and "Send on Messenger" (copies the brief, opens m.me). Setting `data-endpoint` to a form service URL (Formspree-style: POST FormData, `Accept: application/json`) switches it to a single direct send. Answers are kept as a draft in `localStorage` (`prima-brief-draft`).
- The floating Messenger button gets `.is-tucked` while `#inquire` is on screen so it never covers the form. On phones it also gets `.is-away` while scrolling down and returns on scroll up.
- The before/after comparison uses `assets/comparison/l-residence-{before,after}.jpg`, crops of the L Residence photos with the printed "BEFORE/AFTER" text cut off. The originals stay in the project folder for its gallery.
- Mobile (≤820px) has its own motion: the room-assembly photo fills the screen and pans across the wide image (`panRoomCanvas()`; the canvas keeps the photo's 1672×941 shape so the layer clip-paths stay aligned), the hero photo settles in and drifts, project photos settle into view, and taps give a small press (`scale`). The "Mobile polish" block near the end of the mobile CSS holds these; keep labels at 11px or more on phones.
