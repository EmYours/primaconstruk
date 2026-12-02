/**
 * Builds the site's secondary pages into dist/: one page per project
 * (dist/projects/<id>/index.html), the privacy notice (from pages/privacy.html),
 * the 404 page (from pages/404.html), and dist/sitemap.xml.
 *
 * All of them share pageShell(): the same header, footer, icons and styles.
 * While maintenance.html exists, each page also gets the maintenance gate and
 * noindex; delete maintenance.html at launch and the gate disappears here too.
 */
import { closeSync, existsSync, openSync, readSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const SITE = 'https://www.primaconstruk.com';

const escapeHTML = (value = '') => String(value)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

const ICON_NE = '<svg class="icon icon-ne" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const ICON_RIGHT = '<svg class="icon icon-right" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ICON_LEFT = '<svg class="icon icon-left" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const FONTS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@400;500;600&display=swap';

export const HOURS = 'Monday to Friday, 9 AM to 6 PM';

const GATE = `
    <!-- maintenance-gate:start | generated while maintenance.html exists (see CLAUDE.md) -->
    <meta name="robots" content="noindex">
    <script>
    (function () {
        var key = 'prima-preview';
        var cookie = new RegExp('(?:^|;\\\\s*)' + key + '=1');
        try {
            if (localStorage.getItem(key) === '1' || cookie.test(document.cookie)) return;
        } catch (e) {
            if (cookie.test(document.cookie)) return;
        }
        location.replace('/maintenance.html');
    })();
    </script>
    <!-- maintenance-gate:end -->`;

export const ICON_LINKS = `
    <link rel="icon" href="/assets/icons/favicon.ico" sizes="48x48">
    <link rel="icon" href="/assets/icons/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
    <link rel="manifest" href="/assets/icons/site.webmanifest">`;

function header() {
    return `
    <header class="site-header" id="siteHeader">
        <a class="brand" href="/" aria-label="Prima Construk home">
            <img class="brand-mark" src="/assets/prima-mark.svg" alt="" aria-hidden="true">
            <span class="brand-wordmark"><strong>PRIMA</strong><small>CONSTRUK</small></span>
        </a>
        <nav class="desktop-nav" aria-label="Primary navigation">
            <a href="/#projects">Projects</a>
            <a href="/#services">Services</a>
            <a href="/#process">Process</a>
            <a href="/#studio">Studio</a>
        </nav>
        <a class="header-cta" href="/start-a-project/">Start a project <span aria-hidden="true">${ICON_NE}</span></a>
        <button class="menu-toggle" id="menuToggle" type="button" aria-expanded="false" aria-controls="mobileNav">
            <span></span><span></span><span class="sr-only">Open menu</span>
        </button>
        <nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation">
            <a href="/#projects">Projects</a>
            <a href="/#services">Services</a>
            <a href="/#process">Process</a>
            <a href="/#studio">Studio</a>
            <a href="/start-a-project/">Start a project</a>
        </nav>
    </header>`;
}

function footer() {
    return `
    <footer class="site-footer">
        <div class="footer-brand">
            <a class="brand brand-light" href="/" aria-label="Prima Construk home">
                <img class="brand-mark" src="/assets/prima-mark.svg" alt="" aria-hidden="true">
                <span class="brand-wordmark"><strong>PRIMA</strong><small>CONSTRUK</small></span>
            </a>
        </div>
        <div class="footer-brandline">Design. Build.<br><em>Transform.</em></div>
        <div class="footer-social">
            <a href="https://www.instagram.com/primaconstruk/" target="_blank" rel="noreferrer">Instagram ${ICON_NE}</a>
            <a href="https://www.facebook.com/Primaconstruk/" target="_blank" rel="noreferrer">Facebook ${ICON_NE}</a>
        </div>
        <div class="footer-bottom">
            <span>Las Piñas · Metro Manila</span>
            <span>${HOURS}</span>
            <a href="/privacy/">Privacy</a>
            <span>© <span id="year">${new Date().getFullYear()}</span> Prima Construk</span>
        </div>
    </footer>`;
}

export function pageShell({ title, description, canonicalPath, image, imageAlt, bodyClass = '', main, extraHead = '', maintenance, noindex = false, jsonLd }) {
    const url = canonicalPath ? `${SITE}${canonicalPath}` : '';
    const ogImage = image || `${SITE}/assets/og-image.jpg`;
    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">${maintenance ? GATE : ''}${!maintenance && noindex ? '\n    <meta name="robots" content="noindex">' : ''}
    <title>${escapeHTML(title)}</title>
    <meta name="description" content="${escapeHTML(description)}">
    <meta name="theme-color" content="#f0ede5">${ICON_LINKS}
    <meta property="og:type" content="website">
    <meta property="og:locale" content="en_PH">
    <meta property="og:site_name" content="Prima Construk">
    <meta property="og:title" content="${escapeHTML(title)}">
    <meta property="og:description" content="${escapeHTML(description)}">
    <meta property="og:image" content="${escapeHTML(ogImage)}">${imageAlt ? `\n    <meta property="og:image:alt" content="${escapeHTML(imageAlt)}">` : ''}${url ? `
    <meta property="og:url" content="${url}">
    <link rel="canonical" href="${url}">` : ''}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="${FONTS}">
    <link rel="stylesheet" href="/index.css">
    <link rel="stylesheet" href="/assets/pages.css">
    <script src="/assets/image-skeleton.js"></script>${extraHead}${jsonLd ? `
    <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 4)}
    </script>` : ''}
</head>
<body class="${bodyClass}">
    <a class="skip-link" href="#main">Skip to content</a>
${header()}
    <main id="main">
${main}
    </main>
${footer()}
    <script src="/assets/site-menu.js"></script>
</body>
</html>
`;
}

/* ---------- Project pages ---------- */

// Width and height of a local WebP, read from its header, so each photo can
// reserve its space (and show its loading shimmer) before it arrives.
let assetsRoot = '';
function webpSize(publicPath) {
    if (!assetsRoot || !/\.webp$/i.test(publicPath) || /^(?:https?:)?\/\//i.test(publicPath)) return null;
    const file = path.join(assetsRoot, publicPath.replace(/^\/assets\//, ''));
    if (!existsSync(file)) return null;
    const buffer = Buffer.alloc(30);
    const handle = openSync(file, 'r');
    readSync(handle, buffer, 0, 30, 0);
    closeSync(handle);
    if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null;
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8 ') return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
        const b = buffer.subarray(21, 25);
        return { width: 1 + (((b[1] & 0x3f) << 8) | b[0]), height: 1 + (((b[3] & 0x0f) << 10) | (b[2] << 2) | ((b[1] & 0xc0) >> 6)) };
    }
    if (chunk === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    return null;
}

function projectImages(project) {
    const base = `/assets/${project.id}/`;
    const small = new Set(project.smallImages || []);
    const isUrl = value => /^(?:https?:)?\/\//i.test(value || '');
    const src = file => (!file ? '' : isUrl(file) ? file : `${base}${file}`);
    const srcset = file => (file && !isUrl(file) && small.has(file) ? `${base}small/${file} 600w, ${base}${file} 1200w` : '');
    const gallery = (project.gallery || []).map(item => {
        const file = typeof item === 'string' ? item : (item.src || item.url || '');
        return { file, src: src(file), srcset: srcset(file), alt: typeof item === 'string' ? '' : (item.alt || '') };
    }).filter(item => item.src);
    return { src, srcset, gallery };
}

function img({ src, srcset, sizes, alt, eager = false, className = '' }) {
    const size = webpSize(src);
    return `<img${className ? ` class="${className}"` : ''} src="${escapeHTML(src)}"${srcset ? ` srcset="${escapeHTML(srcset)}" sizes="${escapeHTML(sizes)}"` : ''}${size ? ` width="${size.width}" height="${size.height}"` : ''} alt="${escapeHTML(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

function projectPage(project, index, all, maintenance) {
    const images = projectImages(project);
    const comingSoon = /cover\.svg$/i.test(project.coverImage || '');
    const coverSrc = images.src(project.coverImage);
    const shareImage = project.shareImage ? `${SITE}/assets/${project.id}/${project.shareImage}` : `${SITE}/assets/og-image.jpg`;
    const facts = [
        project.category ? ['Type', project.category] : null,
        project.location ? ['Location', project.location] : null,
        project.year ? [/progress/i.test(project.category || '') ? 'Expected' : 'Year', project.year] : null,
        ...(project.highlights || []).map(item => [item.label, item.value])
    ].filter(Boolean);
    const before = project.beforeImage && project.afterImage
        ? `
        <section class="pp-compare pp-band" aria-label="Before and after">
            <figure>${img({ src: images.src(project.beforeImage), srcset: images.srcset(project.beforeImage), sizes: '(max-width: 820px) 100vw, 46vw', alt: `${project.title} before the work` })}<figcaption>Before</figcaption></figure>
            <figure>${img({ src: images.src(project.afterImage), srcset: images.srcset(project.afterImage), sizes: '(max-width: 820px) 100vw, 46vw', alt: `${project.title} after the work` })}<figcaption>After</figcaption></figure>
        </section>`
        : '';
    const galleryItems = comingSoon ? [] : images.gallery.filter(item => item.file !== project.coverImage && item.file !== project.beforeImage && item.file !== project.afterImage);
    const gallery = galleryItems.length
        ? `
        <section class="pp-gallery pp-band" aria-label="${escapeHTML(project.title)} photos">
            ${galleryItems.map((item, i) => `<figure class="pp-shot" style="--i:${i}">${img({ src: item.src, srcset: item.srcset, sizes: '(max-width: 820px) 100vw, 46vw', alt: item.alt || `${project.title}, view ${i + 1}` })}</figure>`).join('\n            ')}
        </section>`
        : comingSoon ? `
        <section class="pp-coming pp-band"><p>Photos of this project are coming soon.</p></section>` : '';
    const previous = all[(index - 1 + all.length) % all.length];
    const next = all[(index + 1) % all.length];

    const main = `
        <article class="project-page">
            <nav class="pp-crumbs" aria-label="Breadcrumb"><a href="/#projects">Projects</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHTML(project.title)}</span></nav>
            <header class="pp-hero">
                <div class="pp-hero-copy">
                    <h1>${escapeHTML(project.title)}</h1>
                    <p class="pp-meta">${escapeHTML([project.category, project.location].filter(Boolean).join(' · '))}</p>
                    <p class="pp-summary">${escapeHTML(project.summary || '')}</p>
                </div>
                <figure class="pp-cover${comingSoon ? ' is-coming' : ''}">${img({ src: coverSrc, srcset: images.srcset(project.coverImage), sizes: '(max-width: 820px) 100vw, 58vw', alt: comingSoon ? `${project.title}: photos coming soon` : `${project.title}`, eager: true })}</figure>
            </header>
            <section class="pp-story pp-band">
                <div class="pp-description">${(project.description || '').split(/\n{2,}/).map(part => `<p>${escapeHTML(part)}</p>`).join('')}</div>
                <dl class="pp-facts">${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl>
            </section>${before}${gallery}
            <section class="pp-cta pp-band">
                <h2>Have a space like this in mind?</h2>
                <p>Tell us about it. An online consultation is free.</p>
                <div class="pp-cta-actions">
                    <a class="section-cta" href="/start-a-project/"><span>Start your project</span> ${ICON_RIGHT}</a>
                    <a class="arrow-link" href="https://m.me/Primaconstruk" target="_blank" rel="noopener noreferrer">Message us <span aria-hidden="true">${ICON_NE}</span></a>
                </div>
            </section>
            <nav class="pp-pager" aria-label="More projects">
                <a href="/projects/${previous.id}/" rel="prev">${ICON_LEFT}<span><small>Previous project</small>${escapeHTML(previous.title)}</span></a>
                <a href="/projects/${next.id}/" rel="next"><span><small>Next project</small>${escapeHTML(next.title)}</span>${ICON_RIGHT}</a>
            </nav>
        </article>`;

    return pageShell({
        title: `${project.title}, ${project.location} | Prima Construk`,
        description: project.summary || `${project.title} by Prima Construk, a design-and-build studio in Las Piñas.`,
        canonicalPath: `/projects/${project.id}/`,
        image: shareImage,
        imageAlt: project.title,
        bodyClass: 'project-page-body',
        main,
        maintenance,
        jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'CreativeWork',
                    name: project.title,
                    description: project.summary || '',
                    image: shareImage,
                    locationCreated: project.location || undefined,
                    dateCreated: project.year || undefined,
                    creator: { '@type': 'Organization', name: 'Prima Construk', url: `${SITE}/` }
                },
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Projects', item: `${SITE}/#projects` },
                        { '@type': 'ListItem', position: 2, name: project.title, item: `${SITE}/projects/${project.id}/` }
                    ]
                }
            ]
        }
    });
}

/* ---------- Writing everything ---------- */

export async function writePages({ projects, projectRoot, outputDirectory }) {
    const maintenance = existsSync(path.join(projectRoot, 'maintenance.html'));
    assetsRoot = path.join(projectRoot, 'assets');
    const written = [];

    for (const [index, project] of projects.entries()) {
        const folder = path.join(outputDirectory, 'projects', project.id);
        await mkdir(folder, { recursive: true });
        await writeFile(path.join(folder, 'index.html'), projectPage(project, index, projects, maintenance), 'utf8');
        written.push(`/projects/${project.id}/`);
    }

    const privacyBody = await readFile(path.join(projectRoot, 'pages', 'privacy.html'), 'utf8');
    await mkdir(path.join(outputDirectory, 'privacy'), { recursive: true });
    await writeFile(path.join(outputDirectory, 'privacy', 'index.html'), pageShell({
        title: 'Privacy notice | Prima Construk',
        description: 'How Prima Construk collects, uses and protects the personal information you share with us, under the Data Privacy Act of 2012.',
        canonicalPath: '/privacy/',
        bodyClass: 'privacy-page-body',
        main: privacyBody,
        maintenance
    }), 'utf8');
    written.push('/privacy/');

    const notFoundBody = await readFile(path.join(projectRoot, 'pages', '404.html'), 'utf8');
    await writeFile(path.join(outputDirectory, '404.html'), pageShell({
        title: 'Page not found | Prima Construk',
        description: 'This page isn’t on the plans. Head back to Prima Construk’s homepage, projects or inquiry form.',
        bodyClass: 'not-found-body',
        main: notFoundBody,
        maintenance,
        noindex: true,
        extraHead: '\n    <script src="/assets/not-found.js" defer></script>'
    }), 'utf8');

    // Sitemap: the static pages plus every project page
    const today = new Date().toISOString().slice(0, 10);
    const urls = ['/', '/start-a-project/', '/privacy/', ...written.filter(url => url.startsWith('/projects/'))];
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `    <url>
        <loc>${SITE}${url}</loc>
        <lastmod>${today}</lastmod>
    </url>`).join('\n')}
</urlset>
`;
    await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemap, 'utf8');
    return { pages: written.length + 1, maintenance };
}
