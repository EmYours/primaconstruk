/**
 * Header behaviour for the smaller pages (privacy, 404, project pages):
 * the header tightens on scroll, the phone menu opens and closes, and the
 * footer year stays current. The homepage and /start-a-project/ have their
 * own copies of this in index.js and start.js.
 */
(function () {
    'use strict';

    var header = document.getElementById('siteHeader');
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mobileNav');
    var year = document.getElementById('year');

    if (year) year.textContent = String(new Date().getFullYear());

    function onScroll() {
        if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    function setOpen(open) {
        if (!toggle || !nav) return;
        toggle.setAttribute('aria-expanded', String(open));
        var label = toggle.querySelector('.sr-only');
        if (label) label.textContent = open ? 'Close menu' : 'Open menu';
        nav.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });
    }
    if (nav) {
        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setOpen(false); });
        });
    }
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') setOpen(false);
    });
}());
