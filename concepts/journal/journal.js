(function () {
    var C = window.Concept;
    var esc = C.esc;

    C.onReady(function () {
        rooms();
        spreads();
        contents();
        people();
        quotes();
        composed();
        C.menu(document.querySelector('.menu-btn'));
        C.compare(document.getElementById('compare'));
        proof();
        C.reveal();
    });

    /* Signature: choosing a room wipes its photo in over the last one. */
    function rooms() {
        var list = document.getElementById('rooms');
        var frame = document.getElementById('tourFrame');
        var cap = document.getElementById('tourCap');
        var link = document.getElementById('tourLink');
        var busy = null;
        function choose(b) {
            if (b.getAttribute('aria-pressed') === 'true') return;
            list.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            cap.innerHTML = '<strong>' + esc(b.dataset.project) + '</strong> · ' + esc(b.dataset.place);
            link.href = C.link(b.dataset.href);
            var current = frame.querySelector('img:not(.is-next)');
            var next = new Image();
            next.alt = b.dataset.alt;
            next.className = 'is-next';
            next.src = b.dataset.img;
            frame.appendChild(next);
            function settle() {
                frame.querySelectorAll('img').forEach(function (img) { if (img !== next) img.remove(); });
                next.className = '';
            }
            if (C.reduceMotion) { settle(); return; }
            (next.decode ? next.decode() : Promise.resolve()).catch(function () {}).then(function () {
                requestAnimationFrame(function () { next.classList.add('is-in'); });
                clearTimeout(busy);
                busy = setTimeout(settle, 950);
            });
            return current;
        }
        list.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(b); });
        if (window.matchMedia('(hover: hover)').matches) {
            list.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b) choose(b); });
        }
        list.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) choose(b); });
    }

    function find(id) { return C.projects.filter(function (p) { return p.id === id; })[0]; }

    function spreads() {
        var bgc = find('bgc-tower');
        var l = find('l-residence');
        var items = [
            { p: bgc, title: 'Where personality found its place.', text: 'Warm colour, expressive objects, and sculptural lines turn a compact city home into a deeply personal retreat.', cta: 'Explore the project',
              photos: [[C.photo(bgc, 'detail5.webp'), 'Warm living room with an orange sofa and sculptural furniture'], [C.photo(bgc, 'cover.webp'), 'Bedroom with a lit marble arch']] },
            { p: l, title: 'A home, softened.', text: 'Layered light, olive upholstery, and custom details create a calm place for everyday rituals.', cta: 'See the transformation',
              photos: [[C.ROOT + 'assets/comparison/l-residence-after.webp', 'L Residence living room after the renovation'], [C.ROOT + 'assets/comparison/l-residence-before.webp', 'The same room during construction']] }
        ];
        document.getElementById('spreads').innerHTML = items.map(function (s, i) {
            var p = s.p;
            var href = C.projectHref(p);
            return '<article class="spread wrap' + (i % 2 ? ' spread-flip' : '') + ' js-reveal">' +
                '<div class="spread-photos">' + s.photos.map(function (ph, k) {
                    return '<a class="ph" data-wf="' + (k ? 'Second photo' : 'Main photo') + '" href="' + href + '"><img src="' + ph[0] + '" alt="' + esc(ph[1]) + '" loading="lazy"></a>';
                }).join('') + '</div>' +
                '<div class="spread-text"><h3>' + esc(s.title) + '</h3>' +
                '<p class="spread-place">' + esc(p.title) + ' · ' + esc(p.location) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
                '<p>' + esc(s.text) + '</p>' +
                '<dl class="facts">' + (p.highlights || []).slice(0, 4).map(function (h) {
                    return '<div><dt>' + esc(h.label) + '</dt><dd>' + esc(h.value) + '</dd></div>';
                }).join('') + '</dl>' +
                '<a class="arrow" href="' + href + '">' + esc(s.cta) + ' <svg class="icon" aria-hidden="true"><use href="#arrow-r"/></svg></a></div>' +
                '</article>';
        }).join('');
    }

    function contents() {
        var box = document.getElementById('contents');
        box.innerHTML = C.categories().map(function (cat) {
            var list = C.projectsShown.filter(function (p) { return p.category === cat; });
            return '<div class="kind js-reveal"><h3>' + esc(cat) + '<small>' + list.length + '</small></h3><ul>' + list.map(function (p) {
                var place = (p.location || '').split(',').slice(-1)[0].trim();
                var thumb = C.hasPhotos(p)
                    ? '<span class="entry-thumb ph" data-wf="Thumb">' + C.imgTag(p, p.coverImage, '', '80px') + '</span>'
                    : '<span class="entry-thumb is-soon"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg></span>';
                return '<li class="entry"><a href="' + C.projectHref(p) + '">' + thumb +
                    '<span><strong>' + esc(p.title) + '</strong><span>' + esc(place) + (C.hasPhotos(p) ? '' : ' · photos coming soon') + '</span></span></a></li>';
            }).join('') + '</ul></div>';
        }).join('');
    }

    function people() {
        var team = C.team;
        document.getElementById('people').innerHTML = team.map(function (m, i) {
            var group = i === team.length - 1;
            return '<div class="member js-reveal' + (group ? ' is-group' : '') + '">' +
                '<div class="member-photo ph" data-wf="' + (group ? 'Team photo' : 'Portrait') + '"><img src="' + C.ROOT + esc(m.image) + '" alt="' + esc(m.alt) + '" loading="lazy"></div>' +
                '<h3>' + esc(m.title) + '</h3><p class="member-role">' + esc(m.meta) + '</p>' +
                (m.bio ? '<p class="member-bio">' + esc(m.bio) + '</p>' : '') +
                (m.bioSample ? '<span class="sample">Sample text, will be replaced</span>' : '') + '</div>';
        }).join('');
    }

    function quotes() {
        document.getElementById('quotes').innerHTML = C.testimonials.map(function (t, i) {
            return '<figure class="quote js-reveal"><blockquote>' + esc(t.quote) + '</blockquote>' +
                (t.translation ? '<p class="quote-tr">' + esc(t.translation) + '</p>' : '') +
                '<figcaption class="quote-who"><strong>' + esc(t.project) + '</strong><span>' + esc(t.detail) + '</span>' +
                (t.image ? '<button type="button" class="quote-proof" data-proof="' + i + '">See the original message</button>' : '') +
                '</figcaption></figure>';
        }).join('');
    }

    /* The furnished room wipes over the empty shell as you scroll. */
    function composed() {
        var section = document.querySelector('.composed');
        var stage = document.getElementById('composedStage');
        var label = document.getElementById('composedState');
        if (C.mode !== 'prototype' || C.reduceMotion) { stage.style.setProperty('--c', 1); return; }
        function update() {
            var r = section.getBoundingClientRect();
            var total = r.height - window.innerHeight;
            var c = Math.max(0, Math.min(1, (-r.top + window.innerHeight * .1) / (total * .8)));
            stage.style.setProperty('--c', c.toFixed(3));
            label.textContent = c < .5 ? 'The shell' : 'Composed';
        }
        window.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
        window.addEventListener('resize', update);
        update();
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
