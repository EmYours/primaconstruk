/**
 * Loading placeholders for photos.
 *
 * Loaded in <head> so it sees every <img> as the page is built (and any
 * added later, like project panels). While a photo downloads, it shows a
 * soft shimmer (an animated background on the image itself, so frames keep
 * their own animations) and the half-drawn photo stays out of view; once it
 * has fully arrived it fades in. Logos, icons and images whose effects depend
 * on their own opacity are left alone (SKIP below).
 */
(function () {
    'use strict';

    var SKIP = [
        '.room-canvas img',          // layered room animation sets its own opacity
        '.reality-stage img',        // spotlight reveal stacks two images
        '.brand img', '.site-header img', '.site-footer img',
        '.finish-ghost', '.proof-dialog img',
        '[data-no-skeleton]', '[data-no-skeleton] img'
    ].join(',');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function done(img) {
        img.classList.remove('img-pending');
        if (!reduceMotion && img.animate && img.naturalWidth) {
            img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
        }
    }

    function watch(img) {
        if (img.dataset.skeleton) return;
        img.dataset.skeleton = '1';
        var source = img.getAttribute('src') || '';
        if (/\.svg(\?|$)/i.test(source)) return;
        if (img.matches(SKIP)) return;
        if (img.complete && img.naturalWidth) return;   // already here (cached)

        img.classList.add('img-pending');
        var finish = function () {
            img.removeEventListener('load', finish);
            img.removeEventListener('error', finish);
            // decode first so the fade starts on a fully painted photo
            if (img.decode && img.naturalWidth) img.decode().catch(function () {}).then(function () { done(img); });
            else done(img);
        };
        img.addEventListener('load', finish);
        img.addEventListener('error', finish);
    }

    function scan(node) {
        if (node.nodeType !== 1) return;
        if (node.tagName === 'IMG') watch(node);
        else if (node.querySelectorAll) node.querySelectorAll('img').forEach(watch);
    }

    new MutationObserver(function (records) {
        records.forEach(function (record) { record.addedNodes.forEach(scan); });
    }).observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener('DOMContentLoaded', function () { scan(document.body); });
}());
