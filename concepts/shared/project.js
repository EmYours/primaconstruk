/* Project page for the concepts: the same content and order as the live
   /projects/<id>/ pages (scripts/pages.mjs), drawn from the real project
   data. Each design styles the pp-* classes in its own stylesheet. */
(function () {
    var C = window.Concept;
    var esc = C.esc;

    C.onReady(function () {
        var root = document.getElementById('project');
        if (!root) return;
        var id = new URLSearchParams(location.search).get('id') || 'l-residence';
        var all = C.projects;
        var index = Math.max(0, all.findIndex(function (p) { return p.id === id; }));
        var p = all[index];
        var soon = !C.hasPhotos(p);
        document.title = p.title + ' | ' + document.title;

        var facts = [
            p.category ? ['Type', p.category] : null,
            p.location ? ['Location', p.location] : null,
            p.year ? ['Year', p.year] : null
        ].concat((p.highlights || []).map(function (h) { return [h.label, h.value]; })).filter(Boolean);

        var gallery = soon ? [] : (p.gallery || []).map(function (g) { return g.src || g; })
            .filter(function (f) { return f !== p.coverImage && f !== p.beforeImage && f !== p.afterImage; });

        var cover = soon
            ? '<figure class="pp-cover pp-soon" data-surface><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><figcaption>Photos coming soon</figcaption></figure>'
            : '<figure class="pp-cover ph" data-wf="Cover photo">' + C.imgTag(p, p.coverImage, p.title, '(max-width: 860px) 100vw, 58vw').replace('loading="lazy"', 'fetchpriority="high"') + '</figure>';

        var before = p.beforeImage && p.afterImage
            ? '<section class="pp-compare" aria-label="Before and after" data-wf-section="Before / after">' +
              '<figure class="ph" data-wf="Before photo">' + C.imgTag(p, p.beforeImage, p.title + ' before the work', '(max-width: 860px) 100vw, 46vw') + '<figcaption>Before</figcaption></figure>' +
              '<figure class="ph" data-wf="After photo">' + C.imgTag(p, p.afterImage, p.title + ' after the work', '(max-width: 860px) 100vw, 46vw') + '<figcaption>After</figcaption></figure>' +
              '</section>'
            : '';

        var shots = gallery.length
            ? '<section class="pp-gallery" aria-label="' + esc(p.title) + ' photos" data-wf-section="Gallery">' + gallery.map(function (f, i) {
                return '<figure class="pp-shot ph js-reveal" data-wf="Photo">' + C.imgTag(p, f, p.title + ', view ' + (i + 1), '(max-width: 860px) 100vw, 46vw') + '</figure>';
            }).join('') + '</section>'
            : (soon ? '<section class="pp-coming"><p>Photos of this project are coming soon.</p></section>' : '');

        var prev = all[(index - 1 + all.length) % all.length];
        var next = all[(index + 1) % all.length];

        root.innerHTML =
            '<nav class="pp-crumbs" aria-label="Breadcrumb"><a href="' + C.link('index.html') + '#projects">Projects</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(p.title) + '</span></nav>' +
            '<header class="pp-hero" data-wf-section="Project header">' +
                '<div class="pp-hero-copy"><h1>' + esc(p.title) + '</h1>' +
                '<p class="pp-meta">' + esc([p.category, p.location].filter(Boolean).join(' · ')) + '</p>' +
                '<p class="pp-summary">' + esc(p.summary || '') + '</p></div>' + cover +
            '</header>' +
            '<section class="pp-story" data-wf-section="Story and facts">' +
                '<div class="pp-description">' + (p.description || '').split(/\n{2,}/).map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</div>' +
                '<dl class="pp-facts">' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
            '</section>' + before + shots +
            '<section class="pp-cta" data-surface data-wf-section="Inquiry">' +
                '<h2>Have a space like this in mind?</h2><p>Tell us about it. An online consultation is free.</p>' +
                '<div class="pp-cta-actions"><a class="btn pp-btn" href="../../start-a-project/">Start your project <svg class="icon" aria-hidden="true"><use href="#arrow-r"/></svg></a>' +
                '<a class="pp-msg" href="https://m.me/Primaconstruk" target="_blank" rel="noopener">Message us</a></div>' +
            '</section>' +
            '<nav class="pp-pager" aria-label="More projects" data-wf-section="Previous / next">' +
                '<a href="' + C.projectHref(prev) + '" rel="prev"><small>Previous project</small><span>' + esc(prev.title) + '</span></a>' +
                '<a href="' + C.projectHref(next) + '" rel="next"><small>Next project</small><span>' + esc(next.title) + '</span></a>' +
            '</nav>';

        C.menu(document.querySelector('.menu-btn'));
        C.reveal();
    });
})();
