# Adding a project

The build supports two project sources:

- Sanity CMS when `SANITY_PROJECT_ID` exists in the build environment
- Local folders when CMS settings are absent or the CMS request fails

Sanity takes priority after you connect it. See `CMS.md` for setup and publishing instructions. The folder workflow below remains available for local development and rollback.

Create one folder inside `assets/`. The folder name becomes the project ID used by the website.

```text
assets/
└── project-name/
    ├── project.json
    ├── cover.jpg
    ├── before.jpg       optional
    ├── after.jpg        optional
    ├── detail1.jpg      optional
    ├── detail2.jpg
    └── detail3.jpg
```

Use JPG, JPEG, PNG, WebP, AVIF, or SVG images. The build finds `cover`, `before`, `after`, and numbered `detail` files regardless of the image extension.

After adding or replacing photos, run `python scripts/optimize-images.py`. It turns each photo into a web-sized WebP (plus a 600px copy in `small/` for phones), updates `project.json` to the new names, and moves the original into `photo-originals/`, which is kept but not published. Pages load several times faster this way.

## `project.json`

```json
{
    "title": "Project Name",
    "location": "Quezon City, Metro Manila",
    "year": "2027",
    "category": "Residential",
    "order": 11,
    "summary": "One sentence used in the project preview.",
    "description": "The longer case-study introduction.",
    "highlights": [
        { "label": "Scope", "value": "Design and Build" },
        { "label": "Status", "value": "Completed" }
    ]
}
```

Supported categories are `Homes`, `Condos`, `Kitchens`, `Extensions`, `Commercial`, and `Hospitality`. The archive's filter buttons are built from the categories in use, so a new category gets its button automatically. `order` controls the position in the archive.

Add `"hidden": true` to keep a project off the website, for example while it is still under construction.

You may set `coverImage`, `beforeImage`, `afterImage`, or `gallery` in the JSON when a project uses custom filenames. If you omit them, the build uses the standard filenames and gathers `detail1`, `detail2`, and later numbered images in order.

## Publish it

Without Sanity configured, commit the folder and push it to GitHub. Vercel runs `npm run build`, scans every folder containing `project.json`, and rebuilds the project registry. You do not need to edit `index.html`, `index.js`, or `assets/projects-data.js`.

Run this command when you want to refresh the registry locally:

```powershell
npm run projects:sync
```

The build stops when a project has no usable cover image or contains invalid JSON. Fix the named folder and run the command again.
