(function () {
    var C = window.Concept;
    var esc = C.esc;

    C.onReady(function () {
        renderGrid();
        renderPeople();
        renderCards();
        C.menu(document.querySelector('.menu-btn'));
        C.compare(document.getElementById('compare'));
        carousel(document.getElementById('feedTrack'), document.getElementById('feedPrev'), document.getElementById('feedNext'), document.getElementById('feedCount'), '.plate');
        carousel(document.getElementById('cards'), document.getElementById('wordsPrev'), document.getElementById('wordsNext'), null, '.card');
        proof();
        C.reveal();
    });

    /* A horizontal track that snaps, with arrows, a counter, and mouse drag. */
    function carousel(track, prev, next, count, itemSel) {
        if (!track) return;
        var items = function () { return Array.prototype.slice.call(track.querySelectorAll(itemSel)); };
        function current() {
            var left = track.scrollLeft, best = 0, bestD = Infinity;
            items().forEach(function (el, i) {
                var d = Math.abs(el.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - left);
                if (d < bestD) { bestD = d; best = i; }
            });
            return best;
        }
        function go(i) {
            var list = items();
            i = Math.max(0, Math.min(list.length - 1, i));
            list[i].scrollIntoView({ behavior: C.reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
        }
        function update() {
            var i = current(), n = items().length;
            if (count) count.textContent = (i + 1) + ' / ' + n;
            if (prev) prev.disabled = track.scrollLeft < 4;
            if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
        }
        if (prev) prev.addEventListener('click', function () { go(current() - 1); });
        if (next) next.addEventListener('click', function () { go(current() + 1); });
        track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
        track.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
        });
        if (C.mode === 'prototype') {
            var startX = 0, startLeft = 0, dragging = false, moved = false;
            track.addEventListener('pointerdown', function (e) {
                if (e.pointerType !== 'mouse') return;
                dragging = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
            });
            window.addEventListener('pointermove', function (e) {
                if (!dragging) return;
                var dx = e.clientX - startX;
                if (Math.abs(dx) > 4) { moved = true; track.classList.add('is-dragging'); }
                track.scrollLeft = startLeft - dx;
            });
            window.addEventListener('pointerup', function () {
                if (!dragging) return;
                dragging = false;
                track.classList.remove('is-dragging');
                if (moved) go(current());
            });
            track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
        }
        update();
        window.addEventListener('resize', update);
    }

    function tile(p) {
        var place = (p.location || '').split(',').slice(-1)[0].trim();
        if (!C.hasPhotos(p)) {
            return '<li class="tile tile-soon" data-cat="' + esc(p.category) + '"><a href="' + C.projectHref(p) + '">' +
                '<svg class="mark" aria-hidden="true"><use href="#mark"/></svg>' +
                '<span class="tile-info"><strong>' + esc(p.title) + '</strong><span>' + esc(place) + '</span></span>' +
                '<em>Photos coming soon</em></a></li>';
        }
        return '<li class="tile" data-cat="' + esc(p.category) + '"><a class="ph" data-wf="Project photo" href="' + C.projectHref(p) + '">' +
            C.imgTag(p, p.coverImage, p.title, '(max-width: 860px) 50vw, 30vw') +
            '<span class="tile-info"><strong>' + esc(p.title) + '</strong><span>' + esc(p.category) + ' · ' + esc(place) + '</span></span></a></li>';
    }

    function renderGrid() {
        var grid = document.getElementById('grid');
        var filters = document.getElementById('filters');
        grid.innerHTML = C.projectsShown.map(tile).join('');
        var cats = ['All'].concat(C.categories());
        filters.innerHTML = cats.map(function (c, i) {
            var n = c === 'All' ? C.projects.length : C.projects.filter(function (p) { return p.category === c; }).length;
            return '<button type="button" class="chip" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + '<small>' + n + '</small></button>';
        }).join('');
        filters.addEventListener('click', function (e) {
            var b = e.target.closest('.chip');
            if (!b) return;
            filters.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            var cat = b.dataset.cat;
            grid.querySelectorAll('.tile').forEach(function (t) { t.hidden = cat !== 'All' && t.dataset.cat !== cat; });
        });
    }

    function renderPeople() {
        var list = document.getElementById('people');
        list.innerHTML = C.team.map(function (m, i) {
            var group = i === C.team.length - 1;
            return '<li class="person js-reveal">' +
                '<div class="person-photo ph' + (group ? ' is-group' : '') + '" data-wf="Portrait">' +
                '<img src="' + C.ROOT + esc(m.image) + '" alt="' + esc(m.alt) + '" loading="lazy"></div>' +
                '<h3>' + esc(m.title) + '</h3>' +
                '<p class="person-role">' + esc(m.meta) + '</p>' +
                (m.bio ? '<p class="person-bio">' + esc(m.bio) + '</p>' : '') +
                (m.bioSample ? '<span class="sample">Sample text, will be replaced</span>' : '') +
                '</li>';
        }).join('');
    }

    function renderCards() {
        var list = document.getElementById('cards');
        list.innerHTML = C.testimonials.map(function (t, i) {
            return '<li class="card">' +
                '<p class="card-top"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><span>Client testimonial</span></p>' +
                '<p class="card-q" aria-hidden="true">“</p>' +
                '<blockquote>' + esc(t.quote) + '</blockquote>' +
                (t.translation ? '<p class="card-tr">' + esc(t.translation) + '</p>' : '') +
                '<div class="card-foot"><strong>' + esc(t.project) + '</strong><span>' + esc(t.detail) + '</span></div>' +
                (t.image ? '<button type="button" class="card-proof" data-proof="' + i + '">See the original message</button>' : '') +
                '</li>';
        }).join('');
    }

    function proof() {
        var dlg = document.getElementById('proof');
        var img = dlg.querySelector('img') || dlg.appendChild(document.createElement('img'));
        document.addEventListener('click', function (e) {
            var b = e.target.closest('[data-proof]');
            if (b) {
                var t = C.testimonials[+b.dataset.proof];
                img.src = C.ROOT + t.image;
                img.alt = t.imageAlt || '';
                dlg.showModal();
            }
            if (e.target.closest('[data-close]') || e.target === dlg) dlg.close();
        });
    }
})();
