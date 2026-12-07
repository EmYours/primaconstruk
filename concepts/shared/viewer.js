/* Presenter for the three designs.
   Address: #<design>/<view>/<size>/<page>, e.g. #forest/prototype/phone/home,
   so any state can be bookmarked or sent as a link. */
(function () {
    var DESIGNS = [
        { id: 'taupe', n: 1, name: 'Taupe', swatches: ['#75685e', '#928479', '#ece9e2', '#d5ad4d'],
          text: 'Your Instagram carousel turned into a website. Taupe cover cards, tall photo frames with room names on them, and thin elegant lettering.',
          from: 'tips posts, testimonial stories, “It’s not what you see at first”' },
        { id: 'forest', n: 2, name: 'Forest & Gold', swatches: ['#142419', '#d5ad4d', '#ece9e2', '#f5f3ee'],
          text: 'Confident, like a project signboard. Deep green and gold, bold wide lettering, and the crew and process shown beside the finished rooms.',
          from: 'green end cards, the crew’s green shirts, Process highlight' },
        { id: 'journal', n: 3, name: 'Journal', swatches: ['#f6f5f2', '#1b1a18', '#67615a', '#d5ad4d'],
          text: 'A light, magazine-style house tour. Visitors browse by room, and every project reads like a feature story.',
          from: 'L Residence room-by-room posts, before/after sets' }
    ];
    var VIEWS = [['wireframe', 'Wireframe', 'W'], ['mockup', 'Mockup', 'M'], ['prototype', 'Prototype', 'P']];
    var SIZES = [['desktop', 'Desktop', 'D'], ['phone', 'Phone', 'S']];
    var PAGES = [['home', 'Home'], ['project', 'Project page']];
    var NOTES = {
        wireframe: 'Wireframe: only the layout and the order of sections. Grey boxes stand for photos.',
        mockup: 'Mockup: the finished look, held still. Scroll to see the whole page.',
        prototype: 'Prototype: works like the real site. Click, swipe and scroll.'
    };

    var state = { design: 'taupe', view: 'mockup', size: 'desktop', page: 'home' };
    var $ = function (id) { return document.getElementById(id); };

    function renderCards() {
        $('cards').innerHTML = DESIGNS.map(function (d) {
            var base = '#' + d.id + '/';
            return '<li class="card">' +
                '<a class="card-shot" href="' + base + 'mockup/desktop/home"><img src="shared/thumbs/' + d.id + '.jpg" alt="First screen of the ' + d.name + ' design" loading="lazy"></a>' +
                '<span class="card-swatches" aria-hidden="true">' + d.swatches.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' +
                '<h2>' + d.name + '<small>Design ' + d.n + '</small></h2>' +
                '<p>' + d.text + '</p>' +
                '<p class="card-from"><strong>Taken from:</strong> ' + d.from + '</p>' +
                '<p class="card-open">' +
                '<a href="' + base + 'wireframe/desktop/home">Wireframe</a>' +
                '<a href="' + base + 'mockup/desktop/home" class="is-main">Mockup</a>' +
                '<a href="' + base + 'prototype/desktop/home">Prototype</a></p>' +
                '</li>';
        }).join('');
    }

    function seg(el, items, key, labelFn) {
        el.innerHTML = items.map(function (it) {
            return '<button type="button" data-key="' + it[0] + '">' + labelFn(it) + '</button>';
        }).join('');
        el.addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (!b) return;
            state[key] = b.dataset.key;
            go();
        });
    }

    function src() {
        var file = state.page === 'project' ? 'project.html?id=l-residence&' : 'index.html?';
        return state.design + '/' + file + 'mode=' + state.view;
    }

    function fit() {
        var stage = $('stage');
        var s = Math.min(1, (stage.clientHeight - 40) / 864, (stage.clientWidth - 40) / 410);
        stage.style.setProperty('--fit', s.toFixed(3));
    }

    function show() {
        var parts = location.hash.slice(1).split('/');
        var known = DESIGNS.some(function (d) { return d.id === parts[0]; });
        $('overview').hidden = known;
        $('viewer').hidden = !known;
        if (!known) { document.title = 'Prima Construk · Website designs'; return; }
        state.design = parts[0];
        if (VIEWS.some(function (v) { return v[0] === parts[1]; })) state.view = parts[1];
        if (SIZES.some(function (v) { return v[0] === parts[2]; })) state.size = parts[2];
        if (PAGES.some(function (v) { return v[0] === parts[3]; })) state.page = parts[3];

        [['segDesign', 'design'], ['segView', 'view'], ['segSize', 'size'], ['segPage', 'page']].forEach(function (pair) {
            $(pair[0]).querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === state[pair[1]])); });
        });
        var d = DESIGNS.filter(function (x) { return x.id === state.design; })[0];
        $('caption').innerHTML = '<strong>Design ' + d.n + ' · ' + d.name + '.</strong> ' + NOTES[state.view];
        $('stage').classList.toggle('is-phone', state.size === 'phone');
        var url = src();
        if ($('frame').getAttribute('src') !== url) $('frame').src = url;
        $('openTab').href = url;
        document.title = d.name + ' · ' + state.view + ' | Prima Construk designs';
        fit();
    }

    function go() {
        location.hash = [state.design, state.view, state.size, state.page].join('/');
    }

    renderCards();
    seg($('segDesign'), DESIGNS.map(function (d) { return [d.id, d.name, d.n]; }), 'design', function (it) { return it[1] + '<kbd>' + it[2] + '</kbd>'; });
    seg($('segView'), VIEWS, 'view', function (it) { return it[1] + '<kbd>' + it[2] + '</kbd>'; });
    seg($('segSize'), SIZES, 'size', function (it) { return it[1] + '<kbd>' + it[2] + '</kbd>'; });
    seg($('segPage'), PAGES, 'page', function (it) { return it[1]; });
    $('back').addEventListener('click', function () { location.hash = ''; });

    document.addEventListener('keydown', function (e) {
        if ($('viewer').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key.toLowerCase();
        var map = { '1': ['design', 'taupe'], '2': ['design', 'forest'], '3': ['design', 'journal'], w: ['view', 'wireframe'], m: ['view', 'mockup'], p: ['view', 'prototype'], d: ['size', 'desktop'], s: ['size', 'phone'] };
        if (map[k]) { state[map[k][0]] = map[k][1]; go(); }
        if (k === 'escape') location.hash = '';
    });
    window.addEventListener('hashchange', show);
    window.addEventListener('resize', fit);
    show();
})();
