(function () {
    var C = window.Concept;
    var esc = C.esc;

    C.onReady(function () {
        renderRegister();
        renderTeam();
        voices();
        composed();
        track();
        C.menu(document.querySelector('.menu-btn'));
        C.compare(document.getElementById('compare'));
        proof();
        C.reveal();
    });

    function renderRegister() {
        var rows = document.getElementById('rows');
        var filters = document.getElementById('filters');
        rows.innerHTML = C.projectsShown.map(function (p) {
            var photo = C.hasPhotos(p);
            var place = (p.location || '').split(',').slice(-2).join(',').trim();
            return '<a class="row" role="row" href="' + C.projectHref(p) + '" data-cat="' + esc(p.category) + '"' +
                (photo ? ' data-peek="' + C.photo(p, p.coverImage) + '"' : '') + '>' +
                (photo
                    ? '<span class="r-thumb ph" data-wf="Thumb">' + C.imgTag(p, p.coverImage, '', '80px') + '</span>'
                    : '<span class="r-thumb is-soon"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg></span>') +
                '<span class="r-title" role="cell">' + esc(p.title) + '</span>' +
                '<span class="r-cell r-type" role="cell">' + esc(p.category) + '</span>' +
                '<span class="r-cell r-loc" role="cell">' + esc(place) + '</span>' +
                '<span class="r-cell r-year" role="cell">' + esc(p.year || '·') + '</span>' +
                (photo
                    ? '<span class="r-go" role="cell">View <svg class="icon" aria-hidden="true"><use href="#arrow-r"/></svg></span>'
                    : '<span class="r-go r-soon" role="cell">Photos soon</span>') +
                '</a>';
        }).join('');

        var cats = ['All'].concat(C.categories());
        filters.innerHTML = cats.map(function (c, i) {
            var n = c === 'All' ? C.projects.length : C.projects.filter(function (p) { return p.category === c; }).length;
            return '<button type="button" class="tab" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + '<small>' + n + '</small></button>';
        }).join('');
        filters.addEventListener('click', function (e) {
            var b = e.target.closest('.tab');
            if (!b) return;
            filters.querySelectorAll('.tab').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            rows.querySelectorAll('.row').forEach(function (r) { r.hidden = b.dataset.cat !== 'All' && r.dataset.cat !== b.dataset.cat; });
        });

        /* Hover preview that follows the pointer (desktop prototype). */
        var peek = document.getElementById('peek');
        var peekImg = peek.querySelector('img') || peek.appendChild(document.createElement('img'));
        peekImg.alt = '';
        var box = peek.parentElement;
        if (C.mode !== 'prototype' || !window.matchMedia('(hover: hover)').matches) return;
        rows.addEventListener('pointermove', function (e) {
            var row = e.target.closest('.row');
            if (!row || !row.dataset.peek) { peek.classList.remove('is-on'); return; }
            if (peekImg.getAttribute('src') !== row.dataset.peek) peekImg.src = row.dataset.peek;
            var r = box.getBoundingClientRect();
            peek.style.left = (e.clientX - r.left + 24) + 'px';
            peek.style.top = (e.clientY - r.top - 140) + 'px';
            peek.classList.add('is-on');
        });
        rows.addEventListener('pointerleave', function () { peek.classList.remove('is-on'); });
    }

    function renderTeam() {
        var team = C.team;
        var group = team[team.length - 1];
        var crew = document.getElementById('crew');
        crew.className += ' ph';
        crew.setAttribute('data-wf', 'Crew photo');
        crew.innerHTML = '<img src="' + C.ROOT + esc(group.image) + '" alt="' + esc(group.alt) + '" loading="lazy">' +
            '<figcaption>' + esc(group.title) + '</figcaption>';
        document.getElementById('leads').innerHTML = team.slice(0, -1).map(function (m) {
            return '<li class="lead js-reveal">' +
                '<div class="lead-photo ph" data-wf="Portrait"><img src="' + C.ROOT + esc(m.image) + '" alt="' + esc(m.alt) + '" loading="lazy"></div>' +
                '<div><h3>' + esc(m.title) + '</h3><p class="lead-role">' + esc(m.meta) + '</p>' +
                (m.bio ? '<p class="lead-bio">' + esc(m.bio) + '</p>' : '') +
                (m.bioSample ? '<span class="sample">Sample text, will be replaced</span>' : '') + '</div></li>';
        }).join('');
        document.getElementById('crewNote').innerHTML = '<p>' + esc(group.meta) + '</p>' + (group.bio ? '<p>' + esc(group.bio) + '</p>' : '') +
            (group.bioSample ? '<span class="sample">Sample text, will be replaced</span>' : '');
    }

    function voices() {
        var list = C.testimonials;
        var box = document.getElementById('voice');
        var count = document.getElementById('voiceCount');
        var i = 0;
        function show(n) {
            i = (n + list.length) % list.length;
            var t = list[i];
            box.innerHTML = '<blockquote>' + esc(t.quote) + '</blockquote>' +
                (t.translation ? '<p class="voice-tr">' + esc(t.translation) + '</p>' : '') +
                '<p class="voice-who"><strong>' + esc(t.project) + '</strong><span>' + esc(t.detail) + '</span>' +
                (t.image ? '<button type="button" class="voice-proof" data-proof="' + i + '">See the original message</button>' : '') + '</p>';
            count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
            if (C.mode === 'prototype' && !C.reduceMotion) {
                box.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
            }
        }
        document.getElementById('voicePrev').addEventListener('click', function () { show(i - 1); });
        document.getElementById('voiceNext').addEventListener('click', function () { show(i + 1); });
        show(0);
    }

    function composed() {
        var stage = document.getElementById('composedStage');
        document.querySelectorAll('.toggle button').forEach(function (b, _, all) {
            b.addEventListener('click', function () {
                all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
                stage.dataset.state = b.dataset.state;
            });
        });
    }

    /* The gold line fills as the process section passes through the viewport. */
    function track() {
        var el = document.getElementById('track');
        var steps = el.querySelectorAll('.track-steps li');
        function paint(p) {
            el.style.setProperty('--p', p.toFixed(3));
            steps.forEach(function (s, k) { s.classList.toggle('is-on', p >= k / (steps.length - 1) - .02 || p >= .999); });
        }
        if (C.mode !== 'prototype' || C.reduceMotion) { paint(1); return; }
        function update() {
            var r = el.getBoundingClientRect();
            var vh = window.innerHeight;
            var p = (vh * .78 - r.top) / (r.height + vh * .3);
            paint(Math.max(0, Math.min(1, p)));
        }
        window.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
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
