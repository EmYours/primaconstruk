/**
 * Colour palette switch (owner review, 2026-12-08).
 *
 * "Current" is the site's original palette. The others are built from the
 * studio's brand kit (Obsidian Pine, Forest Facade, Charcoal Black, BTC Gold,
 * Champagne Gold, White Cement); their values are the "Brand palettes" block
 * at the end of index.css.
 *
 * The choice is remembered on the device. A link can set it too, e.g.
 *   https://www.primaconstruk.com/?palette=champagne
 * (current, brand, champagne, charcoal, forest; "brand" is the Pine palette).
 *
 * Loaded in <head> so the page never flashes the wrong palette. When the
 * owner settles on one, make it the default in index.css and remove this
 * file, its <script> tags and the switch styles.
 */
(function () {
    var KEY = 'prima-palette';
    var PALETTES = [
        { value: 'current', name: 'Current', theme: '#f0ede5' },
        { value: 'brand', name: 'Pine', theme: '#ededeb' },
        { value: 'champagne', name: 'Champagne', theme: '#f3ecdc' },
        { value: 'charcoal', name: 'Charcoal', theme: '#e6e6e4' },
        { value: 'forest', name: 'Forest', theme: '#e7ebe4' }
    ];
    var root = document.documentElement;
    var known = function (v) { return PALETTES.some(function (p) { return p.value === v; }); };
    var asked = new URLSearchParams(location.search).get('palette');
    var value = 'current';
    try {
        if (known(asked)) localStorage.setItem(KEY, asked);
        var saved = localStorage.getItem(KEY);
        if (known(saved)) value = saved;
    } catch (error) {
        if (known(asked)) value = asked;
    }

    function apply(name) {
        var palette = PALETTES.filter(function (p) { return p.value === name; })[0] || PALETTES[0];
        if (palette.value === 'current') root.removeAttribute('data-palette');
        else root.setAttribute('data-palette', palette.value);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', palette.theme);
    }

    apply(value);

    document.addEventListener('DOMContentLoaded', function () {
        apply(value);
        var box = document.createElement('div');
        box.className = 'palette-toggle';
        box.innerHTML = '<label for="paletteSelect">Colours</label><select id="paletteSelect">' +
            PALETTES.map(function (p) {
                return '<option value="' + p.value + '"' + (p.value === value ? ' selected' : '') + '>' + p.name + '</option>';
            }).join('') + '</select>';
        box.querySelector('select').addEventListener('change', function (event) {
            value = event.target.value;
            try { localStorage.setItem(KEY, value); } catch (error) { /* this visit only */ }
            apply(value);
        });
        document.body.appendChild(box);
    });
})();
