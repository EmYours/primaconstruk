/**
 * Homepage sections: turn each one on (true) or off (false).
 *
 * A section that is off is not shown, and any link pointing to it (the
 * header menu, buttons like "See how we work") is hidden too.
 *
 * To preview everything, including sections that are off, open the site
 * with ?sections=all at the end of the address. Hidden sections then show
 * with a dashed rust outline so you can see which ones visitors won't get.
 *
 * Adding a new section:
 *   1. Give its <section> in index.html a data-section="name" attribute
 *      (and id="name" if menu links should point to it).
 *   2. Add `name: true` or `name: false` below.
 */
window.PRIMA_SECTIONS = {
    manifesto: true,
    projects: true,
    transformation: true,
    services: true,
    roomAssembly: true,
    process: false,  // hidden 2026-12-08 (owner)
    studio: false,   // hidden 2026-12-08 (owner)
    testimonials: true,
    inquire: true,

    // New sections, built for review. Off until the owner approves them.
    oneTeam: false,
    finishes: false,
    coverage: false,
    budget: true,    // price estimator, shown after Services (owner, 2026-12-08)
    timeline: false,

    // Second batch, built for review. Sample content is labelled on the page.
    renderReality: false,
    walkthrough: false,
    styleMatch: false,
    behindWalls: false,
    buildDiary: false
};

(function () {
    var sections = window.PRIMA_SECTIONS || {};
    var previewAll = /[?&]sections=all(?:&|$)/.test(location.search);
    var rules = [];

    Object.keys(sections).forEach(function (name) {
        if (sections[name] !== false || !/^[A-Za-z][\w-]*$/.test(name)) return;
        var section = '[data-section="' + name + '"]';
        if (previewAll) {
            rules.push(section + '{outline:3px dashed #a54e2e;outline-offset:-3px}');
        } else {
            rules.push(section + ',a[href="#' + name + '"],a[href="/#' + name + '"]{display:none!important}');
        }
    });

    if (!rules.length) return;
    var style = document.createElement('style');
    style.id = 'prima-sections';
    style.textContent = rules.join('\n');
    document.head.appendChild(style);
})();
