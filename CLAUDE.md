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

## Project data

`scripts/build-site.mjs` writes `assets/projects-data.js` (`window.PRIMA_PROJECTS`) and `assets/projects.json`. **Never edit those by hand**; commit the regenerated files.

The source is Sanity CMS when `SANITY_PROJECT_ID` is set (see `CMS.md`), otherwise every `assets/<id>/project.json` folder (see `PROJECTS.md`). A failed CMS request falls back to folders unless `SANITY_STRICT=true`.

- The build fails if a folder with `project.json` has no image.
- A project without photos has only `cover.svg` ("Photos coming soon"). `buildProjectDialog()` hides the gallery for that filename. Adding `cover.jpg` replaces it automatically; delete the SVG too.
- Only real projects belong in the portfolio. The owner had all sample entries removed.
- Filter buttons are hardcoded in `index.html`. Only categories with projects are listed, so add the button back when the first `Commercial` or `Hospitality` project arrives.

## Front end

- `index.html` also hardcodes content tied to specific projects: the two featured stories (`bgc-tower`, `l-residence`), the hero image, and the before/after comparison.
- `assets/studio-stories.js` holds the team portrait sequence.
- `index.js` drives several scroll-linked animations (hero, room assembly, studio stories) and has separate behaviour for widths of 820px or less and for `prefers-reduced-motion`.
- Project text reaches `innerHTML` through `escapeHTML()`; keep using it, since data can come from the CMS.
- The inquiry section links to Messenger and Instagram; there is no form.
