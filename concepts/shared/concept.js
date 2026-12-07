/* Shared helpers for the three design concepts.
   Loaded after the site's real data files (projects, team, testimonials),
   so every concept shows exactly the same content as the live site. */
(function () {
    var params = new URLSearchParams(location.search);
    var mode = params.get('mode');
    if (['wireframe', 'mockup', 'prototype'].indexOf(mode) < 0) mode = 'prototype';
    document.documentElement.dataset.mode = mode;

    var ROOT = '../../';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    var projects = (window.PRIMA_PROJECTS || []).slice().sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
    /* Projects with photos first, so the grid never opens on empty tiles. */
    var projectsShown = projects.filter(hasPhotos).concat(projects.filter(function (p) { return !hasPhotos(p); }));

    function hasPhotos(p) {
        return p && p.coverImage && !/\.svg$/i.test(p.coverImage);
    }

    function photo(p, file) {
        return ROOT + 'assets/' + p.id + '/' + file;
    }

    function srcset(p, file) {
        if (p.smallImages && p.smallImages.indexOf(file) > -1) {
            return ROOT + 'assets/' + p.id + '/small/' + file + ' 600w, ' + photo(p, file) + ' 1200w';
        }
        return '';
    }

    function imgTag(p, file, alt, sizes, extra) {
        var set = srcset(p, file);
        return '<img src="' + photo(p, file) + '"' + (set ? ' srcset="' + set + '" sizes="' + (sizes || '50vw') + '"' : '') +
            ' alt="' + esc(alt) + '" loading="lazy" decoding="async"' + (extra || '') + '>';
    }

    function categories() {
        var order = ['Homes', 'Condos', 'Kitchens', 'Extensions', 'Commercial', 'Hospitality'];
        var used = {};
        projects.forEach(function (p) { used[p.category] = true; });
        return order.filter(function (c) { return used[c]; });
    }

    /* Keep the current view when moving between concept pages. */
    function link(href) {
        var hash = '';
        var h = href.indexOf('#');
        if (h > -1) { hash = href.slice(h); href = href.slice(0, h); }
        var sep = href.indexOf('?') > -1 ? '&' : '?';
        return href + sep + 'mode=' + mode + hash;
    }

    function projectHref(p) {
        return link('project.html?id=' + encodeURIComponent(p.id));
    }

    function onReady(fn) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
        else fn();
    }

    /* Entrance motion, prototype only. */
    function reveal() {
        if (mode !== 'prototype' || reduceMotion || !('IntersectionObserver' in window)) {
            document.querySelectorAll('.js-reveal').forEach(function (el) { el.classList.add('is-in'); });
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
        document.querySelectorAll('.js-reveal').forEach(function (el) { io.observe(el); });
    }

    /* Mobile menu: a button with aria-controls pointing at the menu. */
    function menu(button) {
        if (!button) return;
        var panel = document.getElementById(button.getAttribute('aria-controls'));
        function set(open) {
            button.setAttribute('aria-expanded', String(open));
            document.documentElement.classList.toggle('menu-open', open);
        }
        button.addEventListener('click', function () { set(button.getAttribute('aria-expanded') !== 'true'); });
        if (panel) panel.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    }

    /* Before/after comparison driven by a range input. */
    function compare(root) {
        if (!root) return;
        var range = root.querySelector('input[type="range"]');
        function update() { root.style.setProperty('--split', range.value + '%'); }
        range.addEventListener('input', update);
        update();
    }

    window.Concept = {
        mode: mode,
        ROOT: ROOT,
        reduceMotion: reduceMotion,
        esc: esc,
        projects: projects,
        projectsShown: projectsShown,
        hasPhotos: hasPhotos,
        photo: photo,
        srcset: srcset,
        imgTag: imgTag,
        categories: categories,
        link: link,
        projectHref: projectHref,
        onReady: onReady,
        reveal: reveal,
        menu: menu,
        compare: compare,
        team: window.PRIMA_STUDIO_STORIES || [],
        testimonials: (window.PRIMA_TESTIMONIALS || []).filter(function (t) { return t.quote; })
    };

    onReady(function () {
        document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
        /* Internal concept links carry the current view. */
        document.querySelectorAll('a[data-concept-link]').forEach(function (a) { a.href = link(a.getAttribute('href')); });
        tuckFloat();
    });

    function tuckFloat() {
        var btn = document.querySelector('.float');
        var zones = Array.prototype.slice.call(document.querySelectorAll('.feed, .hero, .tour, #inquire'));
        if (!btn || !zones.length || !('IntersectionObserver' in window)) return;
        var seen = new Set();
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
            btn.classList.toggle('is-away', seen.size > 0);
        }, { threshold: .15 });
        zones.forEach(function (z) { io.observe(z); });
    }
})();
